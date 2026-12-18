import test from 'node:test'
import assert from 'node:assert/strict'
import {
  POWER_STOP_EVENTS,
  bindPowerStop,
  isScreenLocked,
  sameWindowUrl,
  shortcutCandidates,
  shouldMinimizeOnClose,
} from '../desktop/window-policy.mjs'

test('sameWindowUrl matches Windows file URLs regardless of drive letter or path casing', () => {
  const expected = 'file:///c:/Users/dev/open-skydive/ui/index.html'
  assert.equal(sameWindowUrl('file:///C:/Users/dev/open-skydive/ui/index.html', expected, 'win32'), true)
  assert.equal(sameWindowUrl('file:///c:/users/dev/open-skydive/ui/index.html', expected, 'win32'), true)
  assert.equal(sameWindowUrl('file:///C:/Users/dev/open-skydive/ui/index.html?x=1', expected, 'win32'), false)
  assert.equal(sameWindowUrl('file:///C:/Users/dev/open-skydive/ui/index.html#hash', expected, 'win32'), false)
  assert.equal(sameWindowUrl('file://evil/c:/Users/dev/open-skydive/ui/index.html', expected, 'win32'), false)
  assert.equal(sameWindowUrl('https://example.com/ui/index.html', expected, 'win32'), false)
  assert.equal(sameWindowUrl('not a url', expected, 'win32'), false)
  assert.equal(sameWindowUrl(null, expected, 'win32'), false)
})

test('sameWindowUrl enforces exact matching on POSIX platforms', () => {
  const expected = 'file:///Users/dev/open-skydive/ui/index.html'
  assert.equal(sameWindowUrl(expected, expected, 'darwin'), true)
  assert.equal(sameWindowUrl(expected, expected, 'linux'), true)
  assert.equal(sameWindowUrl('file:///Users/dev/open-skydive/ui/Index.html', expected, 'darwin'), false)
  assert.equal(sameWindowUrl('file:///Users/dev/open-skydive/ui/Index.html', expected, 'linux'), false)
})

test('shortcutCandidates avoids Windows IME and system-menu shortcuts while preserving macOS/Linux defaults', () => {
  const win = shortcutCandidates('win32')
  assert.equal(win.toggle.includes('Control+Space'), false)
  assert.equal(win.voice.includes('Alt+Space'), false)
  assert.deepEqual(win.toggle, ['Control+Shift+Space', 'Control+Alt+Space'])
  assert.deepEqual(win.voice, ['Alt+Shift+Space', 'Control+Alt+V'])

  for (const os of ['darwin', 'linux']) {
    const posix = shortcutCandidates(os)
    assert.deepEqual(posix.toggle, ['Control+Space', 'Control+Shift+Space'])
    assert.deepEqual(posix.voice, ['Alt+Space', 'Alt+Shift+Space'])
  }
})

test('shouldMinimizeOnClose only minimizes on non-macOS when no global shortcut is registered', () => {
  assert.equal(shouldMinimizeOnClose('win32', '', ''), true)
  assert.equal(shouldMinimizeOnClose('linux', '', ''), true)
  assert.equal(shouldMinimizeOnClose('win32', 'Control+Shift+Space', ''), false)
  assert.equal(shouldMinimizeOnClose('win32', '', 'Alt+Shift+Space'), false)
  assert.equal(shouldMinimizeOnClose('darwin', '', ''), false)
})

test('bindPowerStop registers both suspend and lock-screen handlers and isScreenLocked fails safe', () => {
  const listeners = new Map()
  const monitor = {
    on(event, fn) {
      listeners.set(event, fn)
    },
    getSystemIdleState(threshold) {
      assert.equal(threshold, 1)
      return this.state
    },
    state: 'active',
  }
  let stopped = 0
  bindPowerStop(monitor, () => stopped++)
  assert.deepEqual([...listeners.keys()], [...POWER_STOP_EVENTS])
  assert.deepEqual([...POWER_STOP_EVENTS], ['suspend', 'lock-screen'])
  listeners.get('suspend')()
  listeners.get('lock-screen')()
  assert.equal(stopped, 2)

  assert.equal(isScreenLocked(monitor), false)
  assert.equal(isScreenLocked(monitor, { screenLocked: () => true }), true)
  assert.equal(isScreenLocked(monitor, { screenLocked: () => false }), false)
  monitor.state = 'locked'
  assert.equal(isScreenLocked(monitor), true)
  assert.equal(isScreenLocked({ getSystemIdleState() { throw Error('unsupported') } }), false)
  assert.equal(isScreenLocked(null, { screenLocked() { throw Error('boom') } }), false)
  assert.equal(isScreenLocked(null), false)
})
