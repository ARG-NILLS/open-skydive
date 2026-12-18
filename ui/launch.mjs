import { en, t, connectionMessage, probeMessage } from './language.mjs'
import { DEFAULT_OPENAI_MODEL } from '../src/openai-models.mjs'
import { inspectApiKey, providerHost, requiresProviderConfirmation } from '../src/key-detect.mjs'
import { paint } from './art.mjs'
import { openMic, endMic } from './media.mjs'

const $ = (id) => document.getElementById(id)
const providerButtons = {
  launchOpenAI: 'openai',
  launchDeepSeek: 'deepseek',
  launchGemini: 'gemini',
  launchLocal: 'local',
  launchCustom: 'proxy',
}
const LAUNCH_MODELS = {
  openai: DEFAULT_OPENAI_MODEL,
  gemini: 'gemini-2.5-flash',
  anthropic: 'claude-sonnet-4-5',
  openrouter: 'anthropic/claude-sonnet-4.5',
}
const PROVIDER_LABELS = {
  openai: 'OpenAI',
  deepseek: 'DeepSeek',
  gemini: 'Gemini',
  anthropic: 'Anthropic',
  openrouter: 'OpenRouter',
}

function isLoopbackOrigin(url) {
  return /^https?:\/\/(?:localhost|127(?:\.\d{1,3}){3}|\[::1\])(?::\d+)?(?:\/|$)/i.test(String(url || ''))
}

export function preferredBrain() {
  return localStorage.getItem('brain') === 'dual' ? 'dual' : 'single'
}

export function preferredTaskReview() {
  return localStorage.getItem('groupKeyboardApproval') === 'on'
}

export function preferredAutoOrdinary() {
  return localStorage.getItem('autoOrdinary') === 'on'
}

export function dualDisclosure(fast, localPlanner = false) {
  if (!fast) {
    return localPlanner
      ? t('同一本机模型独立核对点击位置，数据留在本机，不回退云端。')
      : t('同一模型独立核对点击位置，共用密钥，可能额外计费。')
  }
  const name = [fast.name, fast.model].filter(Boolean).join(' · ')
  const remoteFast = !isLoopbackOrigin(fast.endpoint)
  const notice =
    localPlanner && remoteFast
      ? en
        ? `Note: Dual-brain review is enabled. Even though planning runs locally, screenshots and speech transcripts are still sent to remote verifier ${name} (${fast.endpoint}). Switch to Single mode to keep all data local.`
        : `注意：已开启双脑复核，尽管规划模型在本机运行，截图和语音转写仍会发往远端核验服务 ${name}（${fast.endpoint}）。切换为单脑可保持纯本机运行。`
      : en
        ? `${name} (${fast.endpoint}) also receives screenshots and speech transcripts to check actions.`
        : `快脑 ${name}（${fast.endpoint}）也会收到截图和语音转写，用于核对指令和动作。`
  return fast.endpoint?.startsWith('http:') ? notice + ' ' + t('当前连接使用明文 HTTP。') : notice
}

export function axSlotSupported(slot, model) {
  return (
    ['primary', 'alternate', 'deepseek', 'gemini', 'anthropic', 'chat'].includes(slot) &&
    !!model &&
    !model.textOnly
  )
}

export function axDisclosure(caps, { modelName, endpoint, area }) {
  const target = [modelName, endpoint].filter(Boolean).join(' · ') || endpoint || 'model'
  const base = en
    ? `In addition to screenshots, sends visible control names, parent context, roles, states and geometry in ${area} to ${target}. Uses single-brain standard planning (speculative speech, continuous steps and prelocate off); every control click requires confirmation.`
    : `除截图外，还会向 ${target} 发送${area}内可见控件的名称、父级上下文、角色、状态与几何位置。启用后使用单脑普通规划（关闭边说边规划、逐句执行和提前定位），每次控件点击均需确认。`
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
    confirmedKeyProvider = null,
    localScan = null,
    localScanning = false,
    localScanVersion = 0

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
    confirmedKeyProvider = null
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
    provider,
    token: $('launchKey').value.trim(),
    ...(LAUNCH_MODELS[provider] && { model: LAUNCH_MODELS[provider] }),
  })

  function keyNeedsConfirmation() {
    const det = inspectApiKey($('launchKey').value)
    return requiresProviderConfirmation(det, provider, confirmedKeyProvider)
  }

  function renderKeyDetect(active) {
    const box = $('launchKeyDetect')
    if (!active) {
      box.hidden = true
      box.replaceChildren()
      return false
    }
    const det = inspectApiKey($('launchKey').value)
    const needsConfirm = requiresProviderConfirmation(det, provider, confirmedKeyProvider)
    box.replaceChildren()
    if (det.kind === 'ambiguous' && needsConfirm) {
      box.hidden = false
      box.dataset.state = 'warn'
      const text = document.createElement('p')
      text.textContent = en
        ? 'This sk- prefix is shared by multiple providers. Choose a destination before testing or connecting (nothing is sent until you confirm):'
        : '此 sk- 前缀可能属于多个服务商。请先确认目标服务商（确认前不会发送密钥）：'
      const actions = document.createElement('div')
      actions.className = 'keyDetectActions'
      for (const candidate of det.candidates) {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.disabled = busy
        if (candidate === 'proxy') {
          btn.textContent = t('自定义服务')
          btn.onclick = () => {
            $('launchKey').value = ''
            confirmedKeyProvider = null
            openSettings(null, 'proxy')
          }
        } else {
          const host = providerHost(candidate).replace(/^https?:\/\//, '')
          btn.textContent = `${PROVIDER_LABELS[candidate]} (${host})`
          btn.onclick = () => {
            provider = candidate
            confirmedKeyProvider = candidate
            resetTest()
            update()
          }
        }
        actions.append(btn)
      }
      box.append(text, actions)
      return true
    }
    if (det.kind === 'suggested' && needsConfirm) {
      box.hidden = false
      box.dataset.state = 'warn'
      const suggestedLabel = PROVIDER_LABELS[det.provider] || det.provider
      const suggestedHost = det.endpoint.replace(/^https?:\/\//, '')
      const curLabel = PROVIDER_LABELS[provider] || provider
      const curHost = providerHost(provider).replace(/^https?:\/\//, '')
      const text = document.createElement('p')
      text.textContent = en
        ? `Locally recognized as a ${suggestedLabel} key (${suggestedHost}). Confirm destination before sending:`
        : `本地识别为 ${suggestedLabel} 密钥（将发往 ${suggestedHost}）。请先确认目标服务商：`
      const actions = document.createElement('div')
      actions.className = 'keyDetectActions'
      const useSuggested = document.createElement('button')
      useSuggested.type = 'button'
      useSuggested.disabled = busy
      useSuggested.textContent = en
        ? `Use ${suggestedLabel} (${suggestedHost})`
        : `使用 ${suggestedLabel}（${suggestedHost}）`
      useSuggested.onclick = () => {
        provider = det.provider
        confirmedKeyProvider = det.provider
        resetTest()
        update()
      }
      const keepCurrent = document.createElement('button')
      keepCurrent.type = 'button'
      keepCurrent.disabled = busy
      keepCurrent.textContent = en
        ? `Keep ${curLabel} (${curHost})`
        : `仍发往 ${curLabel}（${curHost}）`
      keepCurrent.onclick = () => {
        confirmedKeyProvider = provider
        resetTest()
        update()
      }
      actions.append(useSuggested, keepCurrent)
      box.append(text, actions)
      return true
    }
    if (det.kind === 'suggested' && det.provider === provider) {
      box.hidden = false
      box.dataset.state = 'ok'
      const label = PROVIDER_LABELS[det.provider] || det.provider
      const host = det.endpoint.replace(/^https?:\/\//, '')
      box.textContent = en
        ? `Locally recognized as ${label} key · Destination: ${host}`
        : `本地识别为 ${label} 密钥 · 将发往 ${host}`
      return false
    }
    if (det.kind === 'ambiguous' && confirmedKeyProvider === provider) {
      box.hidden = false
      box.dataset.state = 'ok'
      const label = PROVIDER_LABELS[provider] || provider
      const host = providerHost(provider).replace(/^https?:\/\//, '')
      box.textContent = en
        ? `Destination confirmed: ${label} (${host})`
        : `已确认目标服务商：${label}（${host}）`
      return false
    }
    box.hidden = true
    return false
  }

  function renderLocalModels(active) {
    $('launchLocalPanel').hidden = !active
    if (!active) return
    $('launchLocalRememberRow').hidden = !caps?.connection?.canPersist
    $('launchLocalScan').disabled = busy || localScanning
    $('launchLocalPersist').disabled = busy
    $('launchLocalManual').disabled = busy
    const list = $('launchLocalList')
    const status = $('launchLocalStatus')
    list.replaceChildren()
    if (localScanning) {
      status.hidden = false
      status.dataset.error = 'no'
      status.textContent = t('正在检测本机 Ollama 与 LM Studio…')
      return
    }
    const items = []
    for (const svc of localScan?.services ?? []) {
      for (const model of svc.models ?? []) items.push({ svc, model })
    }
    if (!items.length) {
      status.hidden = false
      if (status.dataset.error !== 'yes') {
        status.dataset.error = 'no'
        status.textContent = t('未检测到运行中的本机服务，或尚未拉取模型。可手动填写地址，或先进入练习画布。')
      }
      return
    }
    if (status.dataset.error !== 'yes' && !status.textContent) status.hidden = true
    for (const { svc, model } of items) {
      const row = document.createElement('div')
      row.className = 'localModelRow'
      const meta = document.createElement('div')
      meta.className = 'localModelMeta'
      const title = document.createElement('strong')
      title.textContent = model.id
      title.title = model.id
      const sub = document.createElement('small')
      const origin = document.createElement('span')
      origin.textContent = (svc.provider === 'ollama' ? 'Ollama' : 'LM Studio') + ' · ' + svc.endpoint
      sub.append(origin)
      if (model.visionLikely) {
        const badge = document.createElement('span')
        badge.className = 'localBadge'
        badge.textContent = t('视觉推荐')
        sub.append(badge)
      }
      meta.append(title, sub)
      const use = document.createElement('button')
      use.type = 'button'
      use.className = 'outline'
      use.disabled = busy
      use.textContent = t('验证并选用')
      use.onclick = () => selectLocalModel(svc, model.id)
      row.append(meta, use)
      list.append(row)
    }
  }

  async function scanLocal() {
    if (localScanning) return
    const version = ++localScanVersion
    localScanning = true
    const status = $('launchLocalStatus')
    status.dataset.error = 'no'
    status.textContent = t('正在检测本机 Ollama 与 LM Studio…')
    status.hidden = false
    update()
    try {
      const found = await call('discoverLocalModels')
      if (version !== localScanVersion) return
      localScan = found
      status.dataset.error = 'no'
      status.textContent = ''
      status.hidden = true
    } catch (e) {
      if (version !== localScanVersion) return
      localScan = { services: [] }
      status.dataset.error = 'yes'
      status.textContent = connectionMessage(e.message)
      status.hidden = false
    } finally {
      if (version === localScanVersion) {
        localScanning = false
        update()
      }
    }
  }

  async function selectLocalModel(svc, modelId) {
    if (busy) return
    busy = true
    $('launchError').hidden = true
    const status = $('launchLocalStatus')
    status.dataset.error = 'no'
    status.textContent = t('正在用内置蓝方块图片验证视觉能力…')
    status.hidden = false
    update()
    try {
      const payload = { provider: svc.provider, model: modelId, baseUrl: svc.baseUrl, token: '' }
      const code = await call('testConnection', payload)
      if (code !== 'vision') {
        status.dataset.error = 'yes'
        status.textContent = probeMessage(code, svc.provider)
        status.hidden = false
        return
      }
      const next = await call('saveConnection', {
        ...payload,
        persist: !$('launchLocalRememberRow').hidden && $('launchLocalPersist').checked,
      })
      status.dataset.error = 'no'
      status.textContent = ''
      status.hidden = true
      connected(next)
    } catch (e) {
      status.dataset.error = 'yes'
      status.textContent = connectionMessage(e.message)
      status.hidden = false
    } finally {
      busy = false
      update()
    }
  }

  function setBrain(value) {
    brain = value
    const dual = value === 'dual'
    $('brainSingle').setAttribute('aria-pressed', String(!dual))
    $('brainDual').setAttribute('aria-pressed', String(dual))
    const slot = caps?.defaultVisionSlot
    const currentModel = slot === 'primary' ? caps : caps?.[slot]
    const localPlanner = Boolean(slot === 'chat' && currentModel?.local)
    $('brainHint').textContent = dual
      ? dualDisclosure(caps?.fastDecider, localPlanner)
      : t('一个视觉模型直接定位目标，响应更快。')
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
    const localMode = needsKey && provider === 'local'
    const keyMode = needsKey && !localMode
    $('modelIntro').hidden = !needsKey
    $('launchStart').hidden = !ready && !keyMode
    $('launchOptions').hidden = !ready && !keyMode
    $('quickCommand').hidden = !compact || !ready
    const keyLabels = {
      openai: 'OpenAI API 密钥',
      deepseek: 'DeepSeek API 密钥',
      gemini: 'Gemini API 密钥',
      anthropic: 'Anthropic API 密钥',
      openrouter: 'OpenRouter API 密钥',
    }
    const createKeyLabels = {
      openai: '创建 OpenAI API 密钥',
      deepseek: '创建 DeepSeek API 密钥',
      gemini: '创建 Gemini API 密钥',
      anthropic: '创建 Anthropic API 密钥',
      openrouter: '创建 OpenRouter API 密钥',
    }
    const keyHints = {
      openai: 'OpenAI · ' + DEFAULT_OPENAI_MODEL + ' · api.openai.com',
      deepseek: t('默认使用 DeepSeek V4.1 Flash。粘贴 DeepSeek 开放平台创建的 API 密钥。'),
      gemini: 'Gemini · ' + LAUNCH_MODELS.gemini + ' · generativelanguage.googleapis.com',
      anthropic: 'Anthropic · ' + LAUNCH_MODELS.anthropic + ' · api.anthropic.com',
      openrouter: 'OpenRouter · ' + LAUNCH_MODELS.openrouter + ' · openrouter.ai',
    }
    $('launchKeyLabel').textContent = t(keyLabels[provider] || 'OpenAI API 密钥')
    $('launchCreateKey').textContent = t(createKeyLabels[provider] || '创建 OpenAI API 密钥')
    $('launchKeyHint').textContent = keyHints[provider] || keyHints.openai
    $('launchTestNote').textContent =
      provider === 'anthropic' || provider === 'openrouter'
        ? t('测试会给主模型发送固定短文本，不含画面或声音。可能产生费用。')
        : t('测试只发送内置图片和固定短文本，可能产生 API 费用。')
    for (const [id, name] of Object.entries(providerButtons))
      $(id).setAttribute('aria-pressed', String(needsKey && provider === name))
    $('launchCredentials').hidden = !keyMode
    const needsKeyConfirm = renderKeyDetect(keyMode)
    renderLocalModels(localMode)
    $('rememberRow').hidden = !canPersist
    if (caps.platform === 'darwin')
      $('rememberRow').title =
        $('launchLocalRememberRow').title =
        $('launchUnlock').title =
          t('保存或解锁可能需要允许访问钥匙串。')
    $('launchConnected').hidden = needsKey
    $('launchReady').hidden = !ready
    $('launchUnlock').hidden = !locked
    const model = slot === 'primary' ? caps : caps[slot]
    const localPlanner = ready && slot === 'chat' && !!model?.local
    $('brainHint').textContent =
      brain === 'dual'
        ? dualDisclosure(caps?.fastDecider, localPlanner)
        : t('一个视觉模型直接定位目标，响应更快。')
    $('launchModel').textContent = locked
      ? t('连接已锁定')
      : ready
        ? slot === 'deepseek'
          ? t('DeepSeek 视觉')
          : slot === 'gemini'
            ? 'Gemini · ' + model.model
            : localPlanner
              ? (en ? 'Local · ' : '本地 · ') + model.model
              : model.model
        : t('请选择视觉模型')
    const endpoint = ['primary', 'alternate'].includes(slot) ? caps.endpoint : model?.endpoint
    const recipient = needsKey
      ? PROVIDER_LABELS[provider] || 'OpenAI'
      : slot === 'deepseek'
        ? 'DeepSeek (' + endpoint + ')'
        : slot === 'gemini'
          ? 'Gemini (' + endpoint + ')'
          : endpoint
    const canGuide = keyMode || ready
    $('launchGuideRow').hidden = !canGuide
    if (!canGuide) $('launchGuide').checked = false
    const guideEnabled = canGuide && $('launchGuide').checked
    const canAx =
      !!caps?.axTree?.supported &&
      brain === 'single' &&
      (keyMode || (ready && axSlotSupported(slot, model)))
    $('launchAxRow').hidden = !canAx
    if (!canAx) $('launchAx').checked = false
    const axEnabled = canAx && $('launchAx').checked
    const canAutoOrdinary = !guideEnabled && brain === 'single' && (keyMode || ready)
    $('launchAutoOrdinaryRow').hidden = !canAutoOrdinary
    if (!canAutoOrdinary) $('launchAutoOrdinary').checked = false
    const autoOrdinaryEnabled = canAutoOrdinary && $('launchAutoOrdinary').checked
    $('launchTurboRow').hidden = !canAutoOrdinary
    if (!canAutoOrdinary) $('launchTurbo').checked = false
    const turboEnabled = canAutoOrdinary && $('launchTurbo').checked
    $('launchDisclosure').hidden = !ready && !keyMode
    const modelLabel = ready ? model?.model || recipient : recipient
    if (localPlanner) {
      const payloadDesc = axEnabled
        ? en
          ? 'commands, recent actions and main screen images'
          : '指令、近期操作和主屏截图'
        : en
          ? 'partial transcripts, commands, recent actions and main screen images'
          : '转写片段、指令、近期操作和主屏截图'
      if (guideEnabled) {
        $('launchDisclosure').textContent = en
          ? `Audio stays local. Local planner ${recipient} receives ${payloadDesc} with no API key and never falls back to cloud services. Open Skydive will only draw annotations on screen without clicking or typing. Press Esc twice to exit.`
          : `语音在本机识别。本机规划模型 ${recipient} 接收${payloadDesc}，无需 API 密钥，失败时不回退到云端。Open Skydive 只会在屏幕上绘制标注，不会点击或输入。双按 Esc 退出。`
      } else {
        $('launchDisclosure').textContent = en
          ? `Audio stays local. Local planner ${recipient} receives ${payloadDesc} with no API key and never falls back to cloud services. Press Esc twice to exit.`
          : `语音在本机识别。本机规划模型 ${recipient} 接收${payloadDesc}，无需 API 密钥，失败时不回退到云端。双按 Esc 退出。`
      }
      if (axEnabled) {
        $('launchDisclosure').textContent +=
          ' ' +
          axDisclosure(caps, {
            modelName: modelLabel,
            endpoint: recipient,
            area: en ? 'the main screen' : '整个主屏',
          })
      }
      if (!guideEnabled) {
        if (brain === 'dual') {
          $('launchDisclosure').textContent += ' ' + dualDisclosure(caps.fastDecider, true)
        } else {
          $('launchDisclosure').textContent += ' ' + t('当前为纯本机单脑，截图与转写不发往云端。')
        }
      }
    } else if (guideEnabled) {
      $('launchDisclosure').textContent = en
        ? `Audio stays local. ${recipient} receives ${axEnabled ? 'commands, recent actions and main screen images' : 'partial transcripts, commands, recent actions and main screen images'}. API fees may apply. Open Skydive will only draw annotations on screen without clicking or typing. Press Esc twice to exit.`
        : `语音在本机识别。${recipient} 接收${axEnabled ? '指令、近期操作和主屏截图' : '转写片段、指令、近期操作和主屏截图'}，可能计费。Open Skydive 只会在屏幕上绘制标注，不会点击或输入。双按 Esc 退出。`
      if (axEnabled) {
        $('launchDisclosure').textContent +=
          ' ' +
          axDisclosure(caps, {
            modelName: modelLabel,
            endpoint: recipient,
            area: en ? 'the main screen' : '整个主屏',
          })
      }
    } else if (axEnabled) {
      $('launchDisclosure').textContent =
        (en
          ? `Audio stays local. ${recipient} receives commands, recent actions and main screen images. API fees may apply. Press Esc twice to exit. `
          : `语音在本机识别。${recipient} 接收指令、近期操作和主屏截图，可能计费。双按 Esc 退出。`) +
        axDisclosure(caps, {
          modelName: modelLabel,
          endpoint: recipient,
          area: en ? 'the main screen' : '整个主屏',
        })
    } else {
      $('launchDisclosure').textContent = en
        ? `Audio stays local. ${recipient} receives partial transcripts, commands, recent actions and main screen images. API fees may apply. Steps can run as you speak. Press Esc twice to exit.`
        : `语音在本机识别。${recipient} 接收转写片段、指令、近期操作和主屏截图，可能计费。边说边执行。双按 Esc 退出。`
      const reviewNote = turboEnabled
        ? 'Turbo 全自动已开启（仅本次生效）：文字指令的点击、输入、拖拽、Enter 与发送消息将直接执行；仅高风险与受保护控件仍需确认。'
        : autoOrdinaryEnabled
          ? '文字指令的点击、输入和常规快捷键将自动执行；发送、Enter、拖拽、无障碍控件和高风险操作仍需确认。'
          : preferredTaskReview()
            ? '文字指令可合并确认连续输入。每次点击都需确认。'
            : '核对后确认点击。'
      $('launchDisclosure').textContent += ' ' + t(reviewNote)
    }
    if (!guideEnabled && axEnabled && (turboEnabled || autoOrdinaryEnabled)) {
      $('launchDisclosure').textContent +=
        ' ' +
        t(
          turboEnabled
            ? 'Turbo 全自动已开启（仅本次生效）：文字指令的点击、输入、拖拽、Enter 与发送消息将直接执行；仅高风险与受保护控件仍需确认。'
            : '文字指令的点击、输入和常规快捷键将自动执行；发送、Enter、拖拽、无障碍控件和高风险操作仍需确认。',
        )
    }
    if (endpoint?.startsWith('http:')) $('launchDisclosure').textContent += ' ' + t('当前连接使用明文 HTTP。')
    $('launchStartLabel').textContent = t(
      guideEnabled ? '允许截图并仅绘制标注（不点击或输入）' : '允许截图并开启桌面控制',
    )
    if (!localPlanner && brain === 'dual' && !$('launchOptions').open)
      $('launchDisclosure').textContent += ' ' + dualDisclosure(caps.fastDecider, false)
    $('launchPrelocateRow').hidden = guideEnabled || axEnabled || (needsKey ? provider !== 'deepseek' : slot !== 'deepseek')
    if ($('launchPrelocateRow').hidden) $('launchPrelocate').checked = false
    const hasKey = !!$('launchKey').value.trim()
    $('launchStart').disabled = busy || (!ready && !(keyMode && hasKey && !needsKeyConfirm))
    $('launchTest').disabled = busy || !hasKey || needsKeyConfirm
    for (const id of [
      'launchKey',
      ...Object.keys(providerButtons),
      'launchCreateKey',
      'launchPersist',
      'launchLocalPersist',
      'launchLocalManual',
      'launchUnlock',
      'brainSingle',
      'brainDual',
      'launchGuide',
      'launchPrelocate',
      'launchAx',
      'launchAutoOrdinary',
      'launchTurbo',
      'launchSettings',
      'launchPractice',
      'launchBack',
      'quickCommand',
      'language',
    ])
      $(id).disabled = busy
    $('launchLocalScan').disabled = busy || localScanning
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
    confirmedKeyProvider = null
    $('launchPersist').checked =
      $('launchLocalPersist').checked =
      $('launchGuide').checked =
      $('launchPrelocate').checked =
      $('launchAx').checked =
      $('launchTurbo').checked =
        false
    $('launchAutoOrdinary').checked = preferredAutoOrdinary()
    $('launchError').hidden = true
    resetTest()
    if (visible) setBrain(preferredBrain())
    step(visible && page)
  }

  async function begin(unlock) {
    if (busy) return
    if (!unlock && !$('launchCredentials').hidden && keyNeedsConfirmation()) return
    busy = true
    const guide = !$('launchGuideRow').hidden && $('launchGuide').checked
    const prelocate = !guide && !$('launchPrelocateRow').hidden && $('launchPrelocate').checked
    const axTree = !$('launchAxRow').hidden && $('launchAx').checked
    const saveAutoOrdinary = !guide && !$('launchAutoOrdinaryRow').hidden && !$('launchTurbo').checked
    const turbo = !$('launchTurboRow').hidden && $('launchTurbo').checked
    const autoOrdinary = !turbo && !$('launchAutoOrdinaryRow').hidden && $('launchAutoOrdinary').checked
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
        confirmedKeyProvider = null
        $('launchGuide').checked = false
        $('launchAx').checked = false
        $('launchAutoOrdinary').checked = false
        $('launchTurbo').checked = false
        connected(next)
        // Unlocking can reveal a different endpoint. Get fresh consent.
        const expectedSlot =
          provider === 'deepseek'
            ? 'deepseek'
            : provider === 'gemini'
              ? 'gemini'
              : provider === 'anthropic'
                ? 'anthropic'
                : provider === 'openrouter'
                  ? 'chat'
                  : 'primary'
        if (unlock || next.defaultVisionSlot !== expectedSlot) return
      }
      const modelSlot = caps.defaultVisionSlot
      if (!modelSlot) return
      await call('configure', {
        desktop: true,
        mode: 'vision',
        modelSlot,
        brain,
        region: null,
        speed: 'fast',
        guide,
        axTree,
        incremental: !axTree,
        continuous: !axTree,
        prelocate: !guide && !axTree && modelSlot === 'deepseek' && prelocate,
        quick: true,
        fastClicks: false,
        taskReview: !guide && preferredTaskReview(),
        autoOrdinary,
        turbo,
        countdown: false,
      })
      if (saveAutoOrdinary) localStorage.setItem('autoOrdinary', autoOrdinary ? 'on' : 'off')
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
  $('launchOptions').ontoggle = () => update()
  $('launchAx').onchange = () => update()
  $('launchAutoOrdinary').onchange = () => {
    if ($('launchAutoOrdinary').checked) $('launchTurbo').checked = false
    update()
  }
  $('launchTurbo').onchange = () => {
    if ($('launchTurbo').checked) $('launchAutoOrdinary').checked = false
    update()
  }
  $('launchKey').oninput = () => {
    confirmedKeyProvider = null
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
    if (busy || !token || keyNeedsConfirmation()) return
    busy = true
    $('launchError').hidden = true
    const result = $('launchTestResult')
    result.dataset.error = 'no'
    result.textContent = t('正在测试连接…')
    result.hidden = false
    update()
    try {
      const code = await call('testConnection', draft())
      const ok = code === 'vision' || (code === 'text' && (provider === 'anthropic' || provider === 'openrouter'))
      result.dataset.error = ok ? 'no' : 'yes'
      result.textContent =
        code === 'vision'
          ? t('图片测试通过。可以开启桌面控制。')
          : ok
            ? t('主模型已回复。点“应用连接”继续。')
            : probeMessage(code, provider)
    } catch (e) {
      result.dataset.error = 'yes'
      result.textContent = connectionMessage(e.message)
    } finally {
      busy = false
      update()
    }
  }
  $('launchLocalScan').onclick = () => scanLocal()
  $('launchLocalManual').onclick = () => openSettings(null, 'ollama')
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
    confirmedKeyProvider = null
    $('launchGuide').checked =
      $('launchPrelocate').checked =
      $('launchAx').checked =
      $('launchTurbo').checked =
        false
    resetTest()
    update()
    settings(slot, brain, provider)
  }
  for (const [id, name] of Object.entries(providerButtons)) {
    $(id).onclick = () => {
      const configured = $('launchCredentials').hidden && $('launchLocalPanel').hidden
      if (name === 'proxy' || configured) return openSettings(null, name === 'local' ? 'ollama' : name)
      if (provider !== name) {
        provider = name
        $('launchKey').value = ''
        confirmedKeyProvider = null
        $('launchError').hidden = true
        resetTest()
        update()
      }
      if (name === 'local') {
        scanLocal()
      } else {
        $('launchKey').focus()
      }
    }
  }
  $('launchSettings').onclick = () =>
    openSettings(
      $('launchReady').hidden ? null : caps.defaultVisionSlot,
      $('launchCredentials').hidden ? ($('launchLocalPanel').hidden ? null : 'ollama') : provider,
    )
  return {
    show,
    stopCheck,
    refresh(next, voiceState) {
      if (caps !== next)
        $('launchGuide').checked =
          $('launchPrelocate').checked =
          $('launchAx').checked =
          $('launchTurbo').checked =
            false
      caps = next
      update(voiceState)
    },
  }
}
