import { compareEvidence, inspectTarget } from './capture.mjs'

// Watch a single acquisition, never a moving baseline. Slow transitions
// accumulate against the frame the planner actually saw. Only the existing
// local sampler reads pixels and no watch tick issues a model request.
export function watchPlanning({
  signal,
  read,
  focus,
  initialFocus,
  baseline,
  evidence,
  action,
  invalidate,
  intervalMs = 100,
  captureTimeoutMs = 4000,
}) {
  const controller = new AbortController()
  const active = controller.signal
  let timer, timeout, flight, lastFrame, lastEvidence
  function stop() {
    clearTimeout(timer)
    clearTimeout(timeout)
    signal.removeEventListener('abort', stop)
    controller.abort()
    lastFrame = lastEvidence = undefined
  }
  function stale(reason) {
    if (active.aborted) return
    stop()
    invalidate(reason)
  }
  function schedule() {
    if (active.aborted) return
    timer = setTimeout(sample, intervalMs)
    timer.unref?.()
  }
  async function inspect() {
    if (active.aborted) return
    if (initialFocus !== focus()) return stale('focus')
    const frame = await read(active)
    if (active.aborted) return
    if (initialFocus !== focus()) return stale('focus')
    if (frame == null) return stale('capture')
    if (lastFrame !== frame) {
      lastFrame = frame
      lastEvidence = evidence(frame)
    }
    const current = lastEvidence
    if (!current || !baseline) return stale('capture')
    if (current.sourceWidth !== baseline.sourceWidth || current.sourceHeight !== baseline.sourceHeight)
      return stale('display')
    const candidate = action()
    const sensitive = Boolean(candidate?.review || candidate?.messageReview)
    // Tolerate minor distant activity (incoming chat items, auto-hiding dock,
    // side-window output) unless a large transition occurs or the action is sensitive.
    const change = compareEvidence(baseline, current, candidate, { bodyFraction: sensitive ? 0.03 : 0.08 })
    if (change.body) return stale('body')
    if (change.target) return stale('target')
    // Compare fine details of a click only when it was originally legible.
    // A clock tick elsewhere or a blinking caret in a text field must not
    // invalidate an ordinary click whose target did not move.
    if (
      change.changed &&
      ['click', 'doubleClick', 'rightClick'].includes(candidate?.name) &&
      inspectTarget(baseline, baseline, candidate) &&
      !inspectTarget(baseline, current, candidate, { tolerateCaret: !sensitive })
    )
      return stale('target')
  }
  function sample() {
    if (active.aborted) return
    if (flight) return flight
    clearTimeout(timer)
    timeout = setTimeout(() => stale('capture'), captureTimeoutMs)
    timeout.unref?.()
    flight = inspect()
      .catch(() => stale('capture'))
      .finally(() => {
        clearTimeout(timeout)
        flight = null
        schedule()
      })
    return flight
  }
  async function check() {
    // A model proposal can arrive during capture. Discard that earlier
    // acquisition as a final barrier, then check the newly known target.
    if (flight) await flight
    await sample()
  }
  signal.addEventListener('abort', stop, { once: true })
  if (signal.aborted) stop()
  else schedule()
  return { stop, check }
}
