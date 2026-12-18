import { en, t, connectionMessage, probeMessage } from './language.mjs'
import { DEFAULT_OPENAI_MODEL } from '../src/openai-models.mjs'
import { migrateAskPolicy } from '../src/safety-floor.mjs'
import { paint } from './art.mjs'
import { openMic, endMic } from './media.mjs'

const $ = (id) => document.getElementById(id)
const providerButtons = { launchOpenAI: 'openai', launchDeepSeek: 'deepseek', launchCustom: 'proxy' }

export function preferredBrain() {
  return localStorage.getItem('brain') === 'dual' ? 'dual' : 'single'
}

export function askPolicyPreference(storage = localStorage) {
  return migrateAskPolicy(storage)
}

export function preferredAskPolicy(storage = localStorage) {
  return migrateAskPolicy(storage).policy
}

export function saveAskPolicy(policy, storage = localStorage) {
  // Never persist Turbo across sessions.
  if (policy !== 'always' && policy !== 'smart') return
  try {
    storage.setItem('askPolicy', policy)
  } catch {}
}

export function askPolicyNote(policy, { dual = false, migrated = false } = {}) {
  const base =
    policy === 'turbo'
      ? 'Turbo 仅本次会话生效（切换共享范围、结束控制或重启即清除）：可加速已验证的连续编辑、导航与非敏感拖动；发送消息、终端、密码字段、删除、支付、发布、授权及高风险操作仍逐次确认。'
      : policy === 'smart'
        ? dual
          ? '智能审批（双脑）：仅在独立定位同意、当前动作获低风险票且画面与焦点仍有效时自动执行；复核失败绝不降级，发送与高风险操作始终确认。'
          : '智能审批（推荐）：仅自动执行控件与后果可判定的低风险操作；无标签图标、发送、删除、支付、发布、授权、终端及密码字段始终确认。'
        : '每次询问：每次真实点击、拖动、键入和按键都需明确确认，禁用自动倒计时与合并批准。'
  if (!migrated) return t(base)
  const prefix = en
    ? 'Migrated from your previous approval setting. '
    : '已按原有确认习惯迁移当前档位，可随时切换。'
  return prefix + t(base)
}

export function preferredMoveTakeover() {
  return localStorage.getItem('moveTakeover') === 'on'
}

export function formatDisplayOption(display, index, isEn = en) {
  const base = display.primary
    ? isEn
      ? 'Primary display'
      : '主屏幕'
    : display.label || (isEn ? `Display ${index + 1}` : `显示器 ${index + 1}`)
  const pos = []
  if (!display.primary && display.bounds) {
    if (display.bounds.x < 0) pos.push(isEn ? 'Left' : '左侧')
    if (display.bounds.y < 0) pos.push(isEn ? 'Top' : '上方')
  }
  const size = display.bounds ? `${display.bounds.width}×${display.bounds.height}` : ''
  const scale = display.scaleFactor && display.scaleFactor !== 1 ? ` · ${display.scaleFactor}x` : ''
  const detail = [...pos, size].filter(Boolean).join(' · ') + scale
  return detail ? `${base} (${detail})` : base
}

// null selects the initial primary display. An empty selection after unplugging
// stays empty until the user explicitly chooses a screen, even on reconnect.
export function syncDisplayOptions(select, displays, id) {
  if (!Array.isArray(displays)) return id
  const selected = displays.find(d => id == null ? d.primary : String(d.id) === String(id))
  select.replaceChildren(...displays.map((d, i) => new Option(formatDisplayOption(d, i), String(d.id))))
  if (!selected) {
    const prompt = new Option(en ? 'Select a display' : '请重新选择屏幕', '')
    prompt.disabled = true
    select.prepend(prompt)
  }
  select.value = selected ? String(selected.id) : ''
  return selected?.id ?? ''
}

export function revokeScopeConsent(ax, policy, prelocate) {
  ax.checked = prelocate.checked = false
  if (policy.value === 'turbo') policy.value = preferredAskPolicy()
}

export function displayShortName(displays, displayId, isEn = en) {
  const list = Array.isArray(displays) ? displays : []
  const idx =
    displayId != null ? list.findIndex((d) => d && String(d.id) === String(displayId)) : list.findIndex((d) => d?.primary)
  const found = idx >= 0 ? list[idx] : null
  if (!found || found.primary) return isEn ? 'Primary screen' : '主屏幕'
  return found.label || (isEn ? `Display ${idx + 1}` : `副屏 ${idx}`)
}

export function dualDisclosure(fast) {
  if (!fast) return t('同一模型独立核对点击位置，共用密钥，可能额外计费。')
  const name = [fast.name, fast.model].filter(Boolean).join(' · ')
  const notice = en
    ? `${name} (${fast.endpoint}) also receives screenshots and speech transcripts to check actions.`
    : `快脑 ${name}（${fast.endpoint}）也会收到截图和语音转写，用于核对指令和动作。`
  return fast.endpoint?.startsWith('http:') ? notice + ' ' + t('当前连接使用明文 HTTP。') : notice
}

export function axSlotSupported(slot, model) {
  return (
    ['primary', 'alternate', 'deepseek', 'anthropic', 'chat'].includes(slot) &&
    !!model &&
    !model.textOnly
  )
}

export function axDisclosure(caps, { modelName, endpoint, area, dual = false } = {}) {
  if (dual) {
    return en
      ? 'Accessibility control sharing is currently single-brain only. Dual + AX remains unavailable until independent verification is isolated from AX bindings and protected regions.'
      : '共享可见控件信息目前仅支持单脑模式。双脑 + AX 需进一步确保核验侧不接触 AX 绑定与受保护内容，暂保持不可选。'
  }
  const target = [modelName, endpoint].filter(Boolean).join(' · ') || endpoint || 'model'
  const base = en
    ? `In addition to screenshots, sends visible control names, parent context, roles, states and geometry in ${area} to ${target}. Speech fragments are matched locally. Each continuous step uses a fresh screen and control snapshot instead of numbered landmarks. AX clicks require a target lock, screen recheck and live hit-test.`
    : `除截图外，还会向 ${target} 发送${area}内可见控件的名称、父级上下文、角色、状态与几何位置。语音片段先在本机匹配。连续语音的每一步都重新获取画面和控件信息，不复用提前定位的编号。AX 点击须通过控件锁定、画面复核与实时命中检查。`
  if (caps?.axTree?.trusted === false) {
    return (
      base +
      ' ' +
      (en
        ? 'Accessibility permission is currently unavailable; sessions fall back to vision-only without prompting.'
        : '当前未授予辅助功能权限，将自动降级为纯视觉模式，不会反复弹窗。')
    )
  }
  return base
}

// Keep setup separate from the active desktop. Editing the draft, unlocking
// a key and installing speech must never open a mic or start screen sharing.
export function createLaunch({ call, connected, settings, practice, micDevice }) {
  let caps,
    brain,
    provider,
    compact = false,
    micCheck,
    busy = false,
    selectedDisplayId = null,
    launchRegion = null

  function stopCheck(message = '') {
    if (!micCheck) return
    clearTimeout(micCheck.timer)
    micCheck = null
    endMic()
    call('testMic', false)
    $('micLevel').value = 0
    $('checkMicLabel').textContent = t('开始检测')
    $('micResult').textContent = message || t('点击检测后，请允许麦克风访问并说几句话。只检测音量，6 秒后自动停止。')
  }
  $('checkMic').onclick = async () => {
    if (micCheck) return stopCheck()
    const check = (micCheck = {})
    $('checkMicLabel').textContent = t('停止检测')
    $('micPermission').hidden = true
    $('micResult').textContent = t('请允许使用麦克风…')
    try {
      const allowed = await call('testMic', true)
      if (check !== micCheck) return
      if (!allowed) throw Error()
      await openMic(16000, {
        deviceId: micDevice(),
        onSamples(samples) {
          let peak = 0
          for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
          if (peak > 0.015) check.heard = true
          $('micLevel').value = Math.max($('micLevel').value * 0.93, Math.sqrt(peak))
        },
        onEnded: () => stopCheck(t('麦克风已断开，请重新检测。')),
      })
      if (check !== micCheck) return
      $('micResult').textContent = t('请说几句话，看看音量条是否移动。')
      check.timer = setTimeout(() => stopCheck(t(check.heard ? '已检测到声音，麦克风可用。' : '未检测到声音，请检查静音开关或更换输入设备。')), 6000)
    } catch (error) {
      if (check !== micCheck) return
      const denied = error.name === 'NotAllowedError'
      stopCheck(t(denied ? '请在系统隐私设置中允许麦克风访问，然后重试。' : '无法使用麦克风，请检查设备连接后重试。'))
      $('micPermission').hidden = !denied || !['darwin', 'win32'].includes(caps.platform)
    }
  }
  $('micPermission').onclick = () => call('openSettings', 'microphone')
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCheck() })
  window.addEventListener('pagehide', () => stopCheck())
  window.addEventListener('blur', () => { if (micCheck?.timer) stopCheck() })

  async function permissions() {
    if (!caps?.platform || $('launchDesktop').hidden || compact) return
    const box = $('launchPermissions')
    if (caps.platform !== 'darwin') {
      box.textContent = caps.platform === 'linux'
        ? t('桌面控制需要 X11 会话。Wayland 下仍可使用练习画布。')
        : t('请让 Open Skydive 与目标应用使用相同的权限级别。')
      return
    }
    const access = await call('permissions')
    box.replaceChildren()
    for (const [name, label] of [['accessibility', '辅助功能'], ['screen', '屏幕录制']]) {
      const item = document.createElement(access?.[name] ? 'span' : 'button')
      item.textContent = access?.[name] ? '✓ ' + t(label) : t(label) + ' ↗'
      if (!access?.[name]) item.onclick = () => call('openSettings', name)
      box.append(item)
    }
    if (!access?.screen || !access?.accessibility) box.prepend(t('请在系统设置中授权，按提示重启应用。'))
  }
  window.addEventListener('focus', permissions)

  function step(name) {
    stopCheck()
    if (compact && name !== 'compact') call('expand')
    compact = name === 'compact'
    document.body.classList.toggle('standby', compact)
    $('welcome').hidden = name !== 'welcome'
    $('launchAudio').hidden = name !== 'voice'
    $('launchDesktop').hidden = !compact && name !== 'desktop'
    $('launchBack').hidden = name === 'welcome'
    $('launchBack').title = t('返回首页')
    $('launchPractice').hidden = name === 'voice'
    $('launchKey').value = $('quickCommand').value = ''
    $('launchError').hidden = true
    $('launchOptions').open = !compact && brain === 'dual'
    resetTest()
    if (!compact && name && !$('launchLandscape').dataset.drawn) {
      paint($('launchLandscape'), 'sea')
      $('launchLandscape').dataset.drawn = 'yes'
    }
    $('launch').scrollTop = document.querySelector('.launchPane').scrollTop = 0
    if (name) {
      update()
      permissions()
    }
  }
  $('launchBack').onclick = () => show(true)
  $('welcomeVoice').onclick = () => step('voice')
  $('welcomeDesktop').onclick = $('voiceDesktop').onclick = () => step('desktop')

  const draft = () => ({
    provider, token: $('launchKey').value.trim(),
    ...(provider === 'openai' && { model: DEFAULT_OPENAI_MODEL }),
  })

  function setBrain(value) {
    brain = value
    const dual = value === 'dual'
    $('brainSingle').setAttribute('aria-pressed', String(!dual))
    $('brainDual').setAttribute('aria-pressed', String(dual))
    $('brainHint').textContent = dual ? dualDisclosure(caps?.fastDecider) : t('一个视觉模型直接定位目标，响应更快。')
    update()
  }
  $('brainSingle').onclick = () => setBrain('single')
  $('brainDual').onclick = () => setBrain('dual')

  function update(voiceState) {
    const slot = caps.defaultVisionSlot
    const { source, unreadable, canPersist } = caps.connection
    const locked = source === 'locked'
    const needsKey = !slot && source === 'default' && !unreadable
    const ready = !!slot && !locked && !unreadable
    $('modelIntro').hidden = !needsKey
    $('launchStart').hidden = $('launchOptions').hidden = !ready && !needsKey
    $('quickCommand').hidden = !compact || !ready
    $('launchKeyLabel').textContent = t(provider === 'deepseek' ? 'DeepSeek API 密钥' : 'OpenAI API 密钥')
    $('launchCreateKey').textContent = t(provider === 'deepseek' ? '创建 DeepSeek API 密钥' : '创建 OpenAI API 密钥')
    $('launchKeyHint').textContent = provider === 'deepseek'
      ? t('默认使用 DeepSeek V4.1 Flash。粘贴 DeepSeek 开放平台创建的 API 密钥。')
      : 'OpenAI · ' + DEFAULT_OPENAI_MODEL
    for (const [id, name] of Object.entries(providerButtons))
      $(id).setAttribute('aria-pressed', String(needsKey && provider === name))
    $('launchCredentials').hidden = !needsKey
    $('rememberRow').hidden = !canPersist
    if (caps.platform === 'darwin')
      $('rememberRow').title = $('launchUnlock').title = t('保存或解锁可能需要允许访问钥匙串。')
    $('launchConnected').hidden = needsKey
    $('launchReady').hidden = !ready
    $('launchUnlock').hidden = !locked
    const model = slot === 'primary' ? caps : caps[slot]
    $('launchModel').textContent = locked
      ? t('连接已锁定')
      : ready
        ? slot === 'deepseek'
          ? t('DeepSeek 视觉')
          : model.model
        : t('请选择视觉模型')
    const endpoint = ['primary', 'alternate'].includes(slot) ? caps.endpoint : model?.endpoint
    const recipient = needsKey
      ? provider === 'openai' ? 'OpenAI' : 'DeepSeek'
      : slot === 'deepseek' ? 'DeepSeek (' + endpoint + ')' : endpoint
    const canGuide = needsKey || ready
    const displays = Array.isArray(caps.displays) ? caps.displays : []
    selectedDisplayId = syncDisplayOptions($('launchDisplay'), caps.displays, selectedDisplayId)
    const missingDisplay = selectedDisplayId === ''
    if (missingDisplay) {
      launchRegion = null
      revokeScopeConsent($('launchAx'), $('launchAskPolicy'), $('launchPrelocate'))
    }
    $('launchDisplayRow').hidden = !canGuide || (compact && !missingDisplay) || !Array.isArray(caps.displays)
    $('launchRegionRow').hidden = !canGuide || compact || missingDisplay
    const screenName = displayShortName(displays, selectedDisplayId)
    const launchArea = launchRegion
      ? en
        ? `the selected area on ${screenName}`
        : `${screenName}所选区域`
      : en
        ? `the ${selectedDisplayId != null && displays.find((d) => String(d.id) === String(selectedDisplayId))?.primary === false ? screenName : 'main screen'}`
        : `整个${screenName}`
    $('launchFullScreen').hidden = !launchRegion
    $('launchRegionLabel').textContent = launchRegion
      ? `${launchRegion.width} × ${launchRegion.height}`
      : en
        ? `Full ${screenName}`
        : `整个${screenName}`
    $('launchGuideRow').hidden = !canGuide
    if (!canGuide) $('launchGuide').checked = false
    const guideEnabled = canGuide && $('launchGuide').checked
    const axPlatformReady =
      !!caps?.axTree?.supported && (needsKey || (ready && axSlotSupported(slot, model)))
    const canAx = axPlatformReady && brain === 'single' && !missingDisplay
    $('launchAxRow').hidden = !axPlatformReady
    if (!canAx) $('launchAx').checked = false
    $('launchAxNote').hidden = !axPlatformReady || brain !== 'dual'
    $('launchAxNote').textContent = axPlatformReady && brain === 'dual' ? axDisclosure(caps, { dual: true }) : ''
    const axEnabled = canAx && $('launchAx').checked
    const canPolicy = !guideEnabled && (needsKey || ready)
    $('launchAskPolicyRow').hidden = !canPolicy
    const turboOpt = $('launchAskPolicy').querySelector('[value=turbo]')
    if (turboOpt) turboOpt.disabled = brain === 'dual'
    if (brain === 'dual' && $('launchAskPolicy').value === 'turbo') $('launchAskPolicy').value = 'smart'
    const askPolicy = canPolicy ? $('launchAskPolicy').value : 'always'
    const pref = askPolicyPreference()
    $('launchPolicyHint').textContent = canPolicy
      ? askPolicyNote(askPolicy, { dual: brain === 'dual', migrated: pref.migrated && askPolicy === pref.policy })
      : ''
    $('launchDisclosure').hidden = !ready && !needsKey
    const modelLabel = ready ? model?.model || recipient : recipient
    const clickFocusNote = en
      ? 'Actual clicks briefly borrow the cursor and may switch the foreground window.'
      : '实际点击会短暂借用光标并可能切换目标前台窗口。'
    const shared = en
      ? `Audio stays local. ${recipient} receives ${axEnabled ? '' : 'partial transcripts, '}commands, recent actions and images of ${launchArea}. API fees may apply.`
      : `语音在本机识别。${recipient} 接收${axEnabled ? '' : '转写片段、'}指令、近期操作和${launchArea}截图，可能计费。`
    const controlNote = guideEnabled
      ? en
        ? 'Open Skydive will only draw annotations on screen without clicking or typing.'
        : 'Open Skydive 只会在屏幕上绘制标注，不会点击或输入。'
      : (en ? 'Steps can run as you speak. ' : '边说边执行。') + clickFocusNote
    $('launchDisclosure').textContent = [
      shared,
      controlNote,
      en ? 'Press Esc twice to exit.' : '双按 Esc 退出。',
      !guideEnabled && askPolicyNote(askPolicy, { dual: brain === 'dual' }),
      axEnabled && axDisclosure(caps, { modelName: modelLabel, endpoint: recipient, area: launchArea }),
    ].filter(Boolean).join(' ')
    if (endpoint?.startsWith('http:')) $('launchDisclosure').textContent += ' ' + t('当前连接使用明文 HTTP。')
    $('launchStartLabel').textContent = t(
      guideEnabled ? '允许截图并仅绘制标注（不点击或输入）' : '允许截图并开启桌面控制',
    )
    if (brain === 'dual' && !$('launchOptions').open) $('launchDisclosure').textContent += ' ' + dualDisclosure(caps.fastDecider)
    $('launchPrelocateRow').hidden = guideEnabled || axEnabled || (needsKey ? provider !== 'deepseek' : slot !== 'deepseek')
    if ($('launchPrelocateRow').hidden) $('launchPrelocate').checked = false
    const hasKey = !!$('launchKey').value.trim()
    if (missingDisplay) $('launchDisclosure').textContent = en
      ? 'Select a display to continue. Screen sharing is paused.'
      : '请重新选择要共享的屏幕。'
    $('launchStart').disabled = busy || missingDisplay || (!ready && !(needsKey && hasKey))
    $('launchTest').disabled = busy || !hasKey
    for (const id of [
      'launchKey',
      ...Object.keys(providerButtons),
      'launchCreateKey',
      'launchPersist',
      'launchUnlock',
      'brainSingle',
      'brainDual',
      'launchGuide',
      'launchDisplay',
      'launchCrop',
      'launchFullScreen',
      'launchPrelocate',
      'launchAskPolicy',
      'launchSettings',
      'launchPractice',
      'launchBack',
      'quickCommand',
      'language',
    ])
      $(id).disabled = busy
    $('launchAx').disabled = busy || !canAx
    $('launchAskPolicy').disabled = busy || missingDisplay
    if (!voiceState) return
    const loading = voiceState === 'loading'
    const failed = voiceState === 'failed'
    $('launchVoice').hidden = caps.voice || loading || !caps.canInstallVoice
    $('launchVoice').textContent = failed ? t('重新下载') : (en ? 'Download' : t('下载语音包')) + ' · 134 MB'
    $('launchVoice').title = t('从 GitHub 下载，仅用文字可跳过')
    $('launchVoiceState').hidden = !$('launchVoice').hidden && !failed
    $('launchVoiceState').textContent = t(
      caps.voice ? '已就绪' : loading ? '正在下载并校验语音包…' : failed ? '下载失败' : '请检查语音包路径',
    )
    $('launchVoiceState').dataset.ready = String(!!caps.voice)
  }

  function resetTest() {
    $('launchTestResult').hidden = true
    $('launchTestResult').textContent = ''
  }

  function show(visible, page = 'welcome') {
    document.body.classList.toggle('starting', visible)
    $('launchSettings').hidden = $('launch').hidden = !visible
    $('home').hidden = visible
    provider = 'openai'
    $('launchPersist').checked =
      $('launchGuide').checked =
      $('launchPrelocate').checked =
      $('launchAx').checked =
        false
    $('launchAskPolicy').value = preferredAskPolicy()
    $('launchError').hidden = true
    resetTest()
    if (visible) setBrain(preferredBrain())
    step(visible && page)
  }

  async function begin(unlock) {
    if (busy) return
    busy = true
    const guide = !$('launchGuideRow').hidden && $('launchGuide').checked
    const prelocate = !guide && !$('launchPrelocateRow').hidden && $('launchPrelocate').checked
    const axTree = !$('launchAxRow').hidden && !$('launchAx').disabled && $('launchAx').checked
    const selectedPolicy =
      !guide && !$('launchAskPolicyRow').hidden ? $('launchAskPolicy').value : 'always'
    const askPolicy = brain === 'dual' && selectedPolicy === 'turbo' ? 'smart' : selectedPolicy
    const savePolicy = !guide && !$('launchAskPolicyRow').hidden && (askPolicy === 'always' || askPolicy === 'smart')
    const command = compact && !unlock && $('quickCommand').value.trim()
    $('launchError').hidden = true
    update()
    try {
      if (unlock || !$('launchCredentials').hidden) {
        const next = unlock
          ? await call('unlockConnection')
          : await call('saveConnection', {
              ...draft(),
              persist: $('launchPersist').checked,
            })
        $('launchKey').value = ''
        $('launchGuide').checked = false
        $('launchAx').checked = false
        $('launchAskPolicy').value = preferredAskPolicy()
        connected(next)
        // Unlocking can reveal a different endpoint. Get fresh consent.
        if (unlock || next.defaultVisionSlot !== (provider === 'deepseek' ? 'deepseek' : 'primary')) return
      }
      const modelSlot = caps.defaultVisionSlot
      if (!modelSlot || selectedDisplayId === '') return
      await call('configure', {
        desktop: true,
        mode: 'vision',
        modelSlot,
        brain,
        displayId: selectedDisplayId,
        region: launchRegion,
        moveTakeover: preferredMoveTakeover(),
        speed: 'fast',
        guide,
        axTree,
        incremental: true,
        continuous: true,
        prelocate: !guide && !axTree && modelSlot === 'deepseek' && prelocate,
        quick: true,
        askPolicy,
        countdown: false,
      })
      if (savePolicy) saveAskPolicy(askPolicy)
      if (command) await call('submit', command)
    } catch (e) {
      if (compact) step('desktop')
      $('launchError').textContent = connectionMessage(e.message)
      $('launchError').hidden = false
    } finally {
      busy = false
      update()
    }
  }
  $('launchGuide').onchange = () => update()
  function changeLaunchScope(id, region = null) {
    selectedDisplayId = id
    launchRegion = region
    revokeScopeConsent($('launchAx'), $('launchAskPolicy'), $('launchPrelocate'))
    update()
  }
  $('launchDisplay').onchange = () => changeLaunchScope($('launchDisplay').value)
  $('launchCrop').onclick = async () => {
    if (busy) return
    $('launchCrop').disabled = true
    try {
      const label = displayShortName(caps?.displays, selectedDisplayId)
      const selected = await call('selectRegion', {
        language: en ? 'en' : 'zh',
        displayId: selectedDisplayId,
        label,
      })
      if (selected) changeLaunchScope(selected.displayId ?? selectedDisplayId, selected)
    } catch (e) {
      $('launchError').textContent = connectionMessage(e.message)
      $('launchError').hidden = false
    } finally {
      $('launchCrop').disabled = false
    }
  }
  $('launchFullScreen').onclick = () => changeLaunchScope(selectedDisplayId)
  $('launchOptions').ontoggle = () => update()
  $('launchAx').onchange = () => update()
  $('launchAskPolicy').onchange = () => update()
  $('launchKey').oninput = () => {
    $('launchError').hidden = true
    resetTest()
    update()
  }
  $('launchCreateKey').onclick = async () => {
    try {
      await call('openApiKeys', provider)
    } catch (e) {
      $('launchError').textContent = connectionMessage(e.message)
      $('launchError').hidden = false
    }
  }
  $('launchTest').onclick = async () => {
    const token = $('launchKey').value.trim()
    if (busy || !token) return
    busy = true
    $('launchError').hidden = true
    const result = $('launchTestResult')
    result.dataset.error = 'no'
    result.textContent = t('正在测试连接…')
    result.hidden = false
    update()
    try {
      const code = await call('testConnection', draft())
      result.dataset.error = code === 'vision' ? 'no' : 'yes'
      result.textContent = code === 'vision' ? t('图片测试通过。可以开启桌面控制。') : probeMessage(code, provider)
    } catch (e) {
      result.dataset.error = 'yes'
      result.textContent = connectionMessage(e.message)
    } finally {
      busy = false
      update()
    }
  }
  $('launchUnlock').onclick = () => begin(true)
  $('launchStart').onclick = () => begin(false)
  $('launchDemo').onclick = $('voiceTry').onclick = $('launchPractice').onclick = (event) => {
    show(false)
    practice(event.currentTarget === $('launchDemo'))
  }
  function openSettings(slot, provider) {
    stopCheck()
    if (compact) step('desktop')
    $('launchKey').value = ''
    $('launchGuide').checked =
      $('launchPrelocate').checked =
      $('launchAx').checked =
        false
    if ($('launchAskPolicy').value === 'turbo') $('launchAskPolicy').value = preferredAskPolicy()
    resetTest()
    update()
    settings(slot, brain, provider)
  }
  for (const [id, name] of Object.entries(providerButtons)) {
    $(id).onclick = () => {
      if (name === 'proxy' || $('launchCredentials').hidden) return openSettings(null, name)
      if (provider !== name) {
        provider = name
        $('launchKey').value = ''
        $('launchError').hidden = true
        resetTest()
        update()
      }
      $('launchKey').focus()
    }
  }
  $('launchSettings').onclick = () => openSettings($('launchReady').hidden ? null : caps.defaultVisionSlot, $('launchCredentials').hidden ? null : provider)
  return {
    show,
    stopCheck,
    refresh(next, voiceState) {
      if (caps !== next) {
        $('launchGuide').checked =
          $('launchPrelocate').checked =
          $('launchAx').checked =
            false
        $('launchAskPolicy').value = preferredAskPolicy()
      }
      caps = next
      update(voiceState)
    },
  }
}
