import { delay, isAxClick, ocrTarget, toPoint, tween, visibleOnly } from '../src/actions.mjs'
import { untilAbort } from '../src/planning-turn.mjs'
import { verifyOcrClick } from './ocr.mjs'
import { viewport } from '../src/viewport.mjs'
import { openX11 } from './x11.mjs'
import { openMac } from './macos.mjs'
import { openWindows } from './windows.mjs'

function contains(rect, p) {
  return (
    Boolean(rect && p) &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x >= rect.x &&
    p.x < rect.x + rect.width &&
    p.y >= rect.y &&
    p.y < rect.y + rect.height
  )
}
function sameRect(a, b) {
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

export const DEFAULT_DRIVER_CAPABILITIES = Object.freeze({
  backend: 'native',
  mode: 'full',
  captureSource: 'electron',
  pointerSample: true,
  pointerButtons: true,
  keyState: true,
  emergencyStop: true,
  takeoverDetection: true,
  pointerBorrowReturn: true,
  focusTracking: true,
  windowActivation: true,
  pointerInject: true,
  keyboardInject: true,
  warnings: Object.freeze([]),
})

export function normalizeCapabilities(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_DRIVER_CAPABILITIES
  const pointerSample = raw.pointerSample !== false
  const pointerButtons = raw.pointerButtons !== false
  const keyState = raw.keyState !== false
  const focusTracking = raw.focusTracking !== false
  const emergencyStop = raw.emergencyStop !== false
  const pointerBorrowReturn = Boolean(pointerSample && raw.pointerBorrowReturn !== false)
  const windowActivation = Boolean(focusTracking && raw.windowActivation !== false)
  let mode = raw.mode ?? 'full'
  if (!emergencyStop && mode !== 'unavailable') mode = 'guide-only'
  const pointerInject = mode === 'guide-only' || mode === 'unavailable' ? false : raw.pointerInject !== false
  const keyboardInject =
    mode === 'guide-only' || mode === 'unavailable' || !focusTracking ? false : raw.keyboardInject !== false
  if (mode === 'full' && (!keyboardInject || !focusTracking)) mode = pointerInject ? 'pointer-only' : 'guide-only'
  return Object.freeze({
    ...DEFAULT_DRIVER_CAPABILITIES,
    ...raw,
    mode,
    pointerSample,
    pointerButtons,
    keyState,
    emergencyStop,
    takeoverDetection: Boolean(pointerSample && keyState && raw.takeoverDetection !== false),
    pointerBorrowReturn,
    focusTracking,
    windowActivation,
    pointerInject,
    keyboardInject,
    warnings: Object.freeze(Array.isArray(raw.warnings) ? [...raw.warnings] : []),
  })
}

export function applyControlCapabilitiesToSettings(settings, capabilities) {
  if (!settings || capabilities?.mode !== 'guide-only') return settings
  return {
    ...settings,
    guide: true,
    fastClicks: false,
    autoOrdinary: false,
    turbo: false,
    continuous: false,
  }
}

export class Control {
  constructor(platform, panel, callbacks, adapter, os = process.platform) {
    this.panel = panel
    this.events = callbacks
    this.os = os
    this.display = platform.screen.getPrimaryDisplay()
    this.screen = platform.screen
    this.region = callbacks.region
    this.area = viewport(this.display.bounds, callbacks.region)
    this.abortController = new AbortController()
    this.lastPoint = null
    const open = adapter ?? { darwin: openMac, linux: openX11, win32: openWindows }[os]
    if (!open) throw Error('此系统暂不支持控制桌面')
    this.driver = open(platform, this.display)
    this.capabilities = normalizeCapabilities(this.driver.capabilities)
    if (this.driver.display?.bounds) {
      this.display = this.driver.display
      this.area = viewport(this.display.bounds, callbacks.region)
    }
    try {
      this.sample = this.driver.sample()
      this.target = this.capabilities.focusTracking ? this.driver.foreground() : null
    } catch (e) {
      this.driver.close()
      throw e
    }
    this.unsubscribeRevoked = this.driver.onRevoked?.((reason) => {
      if (this.closed) return
      const message = reason || 'Wayland Portal 授权已撤销，已停止控制'
      this.abortController.abort(Error(message))
      this.close()
      callbacks.fault?.(message)
    })
    this.timer = setInterval(() => {
      try {
        this.observe()
      } catch (e) {
        const message = this.driver.capabilities ? e?.message || '无法监测本机输入，已停止控制' : '无法监测本机输入，已停止控制'
        callbacks.fault(message)
      }
    }, 16)
  }

  observe() {
    if (this.closed) return
    const current = this.driver.sample()
    const prior = this.sample
    this.sample = current
    if (this.capabilities.keyState) {
      if (current?.esc && !prior?.esc) {
        this.events.escape()
        return
      }
      if (current?.esc) return
    }
    const hasPointer =
      this.capabilities.pointerSample &&
      Number.isFinite(current?.x) &&
      Number.isFinite(current?.y) &&
      Number.isFinite(prior?.x) &&
      Number.isFinite(prior?.y)
    const onPanel = hasPointer ? contains(this.panel.getBounds(), current) : false
    if (this.capabilities.focusTracking && !this.panel.isFocused()) {
      const id = this.driver.foreground()
      if (id) this.target = id
      this.events.focus?.(id)
    }
    const moved = hasPointer ? distance(current, prior) : 0
    const unexpected =
      hasPointer &&
      moved > 1 &&
      !this.synthetic?.some((p) => performance.now() - p.time < 100 && distance(p, current) <= 2)
    const down = this.capabilities.pointerButtons && Boolean(current?.buttons) && !prior?.buttons && !this.held
    const typing = this.capabilities.keyState && Boolean(current?.typing) && !this.panel.isFocused()
    if (unexpected || (down && !onPanel) || typing) {
      this.events.user({ onPanel, changedFocus: (down && !onPanel) || typing, moved })
    }
  }

  assertDisplay() {
    if (this.closed) throw Error('显示器已变化，请重新打开电脑控制')
    this.driver.assertActive?.()
    if (typeof this.display.id === 'string' && this.display.id.startsWith('portal:')) return
    const all = typeof this.screen.getAllDisplays === 'function' ? this.screen.getAllDisplays() : null
    const d = Array.isArray(all)
      ? all.find((item) => item?.id === this.display.id)
      : this.screen.getPrimaryDisplay?.()
    if (
      !d ||
      d.id !== this.display.id ||
      d.scaleFactor !== this.display.scaleFactor ||
      !sameRect(d.bounds, this.display.bounds)
    ) {
      throw Error('显示器已变化，请重新打开电脑控制')
    }
  }

  async restore(signal) {
    if (!this.capabilities.focusTracking || !this.capabilities.windowActivation) {
      throw Error('Wayland 会话无法确认目标窗口焦点归属，已禁用键盘输入与快捷键注入')
    }
    if (!this.panel.isFocused()) return
    const target = this.target
    if (!target) throw Error('请先切换到需要操作的窗口')
    if (this.os === 'win32') {
      // Activate while the panel still holds Win32 foreground rights; calling
      // blur() first triggers the foreground lock and rejects SetForegroundWindow.
      this.driver.activate(target)
      if (this.panel.isFocused()) this.panel.blur()
    } else {
      this.panel.blur()
      this.driver.activate(target)
    }
    for (let i = 0; i < 20; i++) {
      await delay(25, signal)
      if (!this.panel.isFocused() && this.driver.foreground() === target) return
    }
    throw Error('无法确认目标窗口，已取消输入')
  }

  release() {
    const { held } = this
    if (held) {
      this.held = null
      const point = this.capabilities.pointerSample ? this.sample : this.lastPoint
      const result = this.driver.button(held.button, false, point, held.count)
      if (result && typeof result.catch === 'function') result.catch(() => {})
    }
  }

  async perform(a, cfg, signal, assertFocus, beforePress, verifyAx) {
    const opSignal = signal ? AbortSignal.any([signal, this.abortController.signal]) : this.abortController.signal
    opSignal.throwIfAborted()
    this.assertDisplay()
    if (visibleOnly.has(a.name)) {
      this.events.overlay(a)
      return
    }
    if (cfg.guide) throw Error('仅标注模式不能控制鼠标和键盘')
    if (this.capabilities.mode === 'guide-only') {
      throw Error('当前 Wayland 会话无法保证紧急停止或输入接管，已降级为仅标注模式，禁止鼠标和键盘控制')
    }
    if (a.name === 'key' || a.name === 'type') {
      if (!this.capabilities.focusTracking || !this.capabilities.keyboardInject) {
        throw Error('Wayland 会话无法确认目标窗口焦点归属，已禁用键盘输入与快捷键注入')
      }
      await this.restore(opSignal)
      opSignal.throwIfAborted()
      if (this.panel.isFocused() || !this.driver.foreground()) throw Error('无法确认输入焦点')
      assertFocus?.()
      if (a.name === 'key') {
        const res = this.driver.key(a.key)
        if (res && typeof res.then === 'function') await res
      } else await this.driver.type(a.text, opSignal, assertFocus)
      return
    }
    if (!this.capabilities.pointerInject) {
      throw Error('当前 Wayland 会话未获鼠标输入授权，已禁止指针控制')
    }
    const axClick = isAxClick(a)
    const axArea = axClick && (verifyAx?.scope?.area ?? { ...this.area })
    const axPanel = axClick && (verifyAx?.scope?.panels?.at(-1) ?? { ...this.panel.getBounds() })
    const guard = (p) => {
      const panel = this.panel.getBounds()
      // A moved panel can cover the control without covering the pointer.
      if (axClick && (!sameRect(this.area, axArea) || !sameRect(panel, axPanel)))
        throw Error('工作区或控制条位置已变化，已取消点击')
      if (contains(panel, p)) throw Error('操作位置被控制条遮挡，请拖动控制条后重试')
      if (!contains(this.area, p)) throw Error('请将鼠标移回工作区')
    }
    const targetPoint = a.x != null ? toPoint(a, this.area) : null
    const ownerAtTarget =
      this.os === 'darwin' && targetPoint ? (this.driver.windowOwnerAt?.(targetPoint) ?? null) : null
    if (this.os === 'darwin' && a.messageReview && ownerAtTarget && this.target && ownerAtTarget !== this.target) {
      throw Error('无法确认目标窗口，已取消输入')
    }
    // On macOS, inactive windows (such as Electron/Qt apps) often swallow the
    // first synthetic click to activate the window instead of firing the control.
    // Restore focus to the target app before moving/clicking when the panel holds
    // focus and the target app owns the click location (or owner lookup is absent).
    if (
      this.os === 'darwin' &&
      this.panel.isFocused() &&
      this.target &&
      (!ownerAtTarget || ownerAtTarget === this.target)
    ) {
      await this.restore(opSignal)
      opSignal.throwIfAborted()
      await delay(25, opSignal)
    }
    const fastSingle =
      this.os === 'linux' && cfg.speed === 'fast' && a.name === 'click' && !a[ocrTarget] && !axClick
    const move = async (dest, dragging) => {
      const end = toPoint(dest, this.area)
      guard(end)
      const emit = (p) => {
        this.observe()
        opSignal.throwIfAborted()
        if (dragging) guard(p)
        this.lastPoint = p
        this.synthetic = [...(this.synthetic ?? []).slice(-5), { ...p, time: performance.now() }]
        return this.driver.move(p, dragging)
      }
      const direct = !this.capabilities.pointerSample || (cfg.speed === 'fast' && a.name !== 'drag')
      if (direct) {
        const res = emit(end)
        if (res && typeof res.then === 'function') await res
      } else {
        await tween(this.sample, end, cfg.speed, opSignal, (p) => {
          emit(p)
        })
      }
      // Fast X11 single clicks still verify actual pointer position before mouse-down.
      await delay(fastSingle ? 8 : direct && !a[ocrTarget] ? 18 : 36, opSignal)
      this.observe()
      opSignal.throwIfAborted()
      if (this.capabilities.pointerSample && distance(end, this.sample) > 3) throw Error('指针偏离目标，已停止')
    }
    if (a.x != null) await move(a, false)
    if (a.name === 'move') return
    if (a.name === 'click' && beforePress) {
      await beforePress()
      opSignal.throwIfAborted()
      this.observe()
      if (this.capabilities.pointerSample && distance(toPoint(a, this.area), this.sample) > 3)
        throw Error('指针偏离目标，已停止')
    }
    if (a[ocrTarget]) {
      // The preview was cleared before the pointer animation. Re-read after
      // hover and settling, then check for takeover during the OCR pass.
      await verifyOcrClick(a, this.events.locate, opSignal)
      this.observe()
      opSignal.throwIfAborted()
      if (this.capabilities.pointerSample && distance(toPoint(a, this.area), this.sample) > 3)
        throw Error('指针偏离目标，已停止')
    }
    let checkedPoint = null
    if (axClick) {
      this.observe()
      opSignal.throwIfAborted()
      this.assertDisplay()
      if (!this.capabilities.pointerSample) throw Error('缺少全局指针位置采样，已取消无障碍点击')
      guard(this.sample)
      verifyAx?.assertBinding?.()
      const hitTestFn =
        verifyAx?.hitTest ??
        (typeof this.events.hitTest === 'function' && verifyAx?.binding
          ? (req, sig) => this.events.hitTest({ binding: verifyAx.binding, ...req }, sig)
          : null)
      if (!hitTestFn) throw Error('缺少无障碍命中复检能力，已取消点击')
      checkedPoint = { x: this.sample.x, y: this.sample.y }
      const hit = await untilAbort(
        hitTestFn({ point: checkedPoint, area: { ...this.area }, panels: [this.panel.getBounds()] }, opSignal),
        opSignal,
      )
      // Re-sample synchronously after the final await; no further async wait before mouse-down.
      // This narrows the check-to-press window without claiming OS-level atomicity.
      opSignal.throwIfAborted()
      this.observe()
      opSignal.throwIfAborted()
      this.assertDisplay()
      guard(this.sample)
      verifyAx?.assertBinding?.()
      if (!hit || hit.ok !== true || hit.matched !== true) {
        throw Error('目标实时复检未通过 (' + (hit?.reason || 'rejected') + ')')
      }
      if (this.sample.x !== checkedPoint.x || this.sample.y !== checkedPoint.y) {
        throw Error('指针已偏移，已取消点击')
      }
    }
    // Pointer travel, OCR and a second click can outlive the approved
    // foreground window. Recheck immediately before sending each event.
    if (a.name === 'scroll') {
      opSignal.throwIfAborted()
      this.assertDisplay()
      if (!this.capabilities.pointerSample && !targetPoint) {
        throw Error('Wayland 会话无法读取当前指针位置，滚动动作必须提供明确目标坐标')
      }
      const scrollPt = this.capabilities.pointerSample ? this.sample : targetPoint
      guard(scrollPt)
      if (this.capabilities.focusTracking) assertFocus?.()
      const res = a.dx ? this.driver.wheel(a.dy ?? 0, a.dx) : this.driver.wheel(a.dy)
      if (res && typeof res.then === 'function') await res
      return
    }
    const button = a.name === 'rightClick' ? 'right' : 'left'
    let activatedOwner = null
    for (let count = 1; count <= (a.name === 'doubleClick' ? 2 : 1); count++) {
      if (count > 1) await delay(55, opSignal)
      if (count > 1 || verifyAx?.checkProtected) this.observe()
      opSignal.throwIfAborted()
      this.assertDisplay()
      const activePoint = this.capabilities.pointerSample ? this.sample : (targetPoint ?? this.lastPoint)
      if (!activePoint) throw Error('缺少目标指针坐标，已停止')
      guard(activePoint)
      if (verifyAx?.checkProtected?.(activePoint)) throw Error('落点位于受保护区域，已取消点击')
      if (this.capabilities.pointerButtons && this.sample?.buttons) throw Error('请先松开鼠标按键')
      if (activatedOwner) {
        if (this.driver.foreground() !== activatedOwner) throw Error('无法确认目标窗口，已取消输入')
      } else if (this.capabilities.focusTracking) {
        assertFocus?.()
      }
      if (
        count === 1 &&
        this.os === 'darwin' &&
        !axClick &&
        !a.messageReview &&
        ownerAtTarget &&
        (this.panel.isFocused() || this.driver.foreground() !== ownerAtTarget)
      ) {
        if (this.panel.isFocused()) this.panel.blur()
        try {
          this.driver.activate(ownerAtTarget)
          for (let i = 0; i < 16; i++) {
            await delay(25, opSignal)
            if (!this.panel.isFocused() && this.driver.foreground() === ownerAtTarget) {
              activatedOwner = ownerAtTarget
              break
            }
          }
        } catch {
          opSignal.throwIfAborted()
        }
        if (activatedOwner) await delay(30, opSignal)
        opSignal.throwIfAborted()
        this.observe()
        opSignal.throwIfAborted()
        this.assertDisplay()
        guard(this.sample)
        if (verifyAx?.checkProtected?.(this.sample)) throw Error('落点位于受保护区域，已取消点击')
        if (this.sample.buttons) throw Error('请先松开鼠标按键')
        if (targetPoint && distance(targetPoint, this.sample) > 3) throw Error('指针偏离目标，已停止')
        if (activatedOwner && this.driver.foreground() !== activatedOwner) {
          throw Error('无法确认目标窗口，已取消输入')
        }
      }
      this.held = { button, count }
      try {
        const downRes = this.driver.button(button, true, activePoint, count)
        if (downRes && typeof downRes.then === 'function') await downRes
        if (a.name === 'drag') await move({ x: a.x2, y: a.y2 }, true)
        else await delay(fastSingle ? 16 : 38, opSignal)
      } finally {
        this.release()
      }
    }
  }

  close() {
    if (this.closed) return
    this.closed = true
    if (!this.abortController.signal.aborted) {
      this.abortController.abort(Error('桌面控制已关闭'))
    }
    this.unsubscribeRevoked?.()
    clearInterval(this.timer)
    try {
      this.release()
    } finally {
      this.driver.close()
    }
  }
}
