import { createDecider } from './dual-brain.mjs'
import { createGoalVerifier, nativeGoalVerifier } from './goal-check.mjs'
import { isJevModel, officialJev, queryJev } from './jev-decision.mjs'
import { executionSettings } from './native-route.mjs'
import { queryValen } from './valen-decision.mjs'

// The source-only bindings are absent from every installer. Treat an
// unspecified runtime as packaged, even when inherited shell variables
// request a development profile.
export async function developmentDecisions(config, packaged = true) {
  if (packaged !== false || !config.usesProxy || !config.token) return
  if (config.goalDecider !== 'jev-proxy' && !['jev-proxy', 'proxy'].includes(config.dualDecider)) return
  const { internalDecisions } = await import(new URL('../tools/internal-decisions.mjs', import.meta.url))
  return internalDecisions(config)
}

// Only normalized responses cross this boundary. The renderer receives
// the model and origin, never a request function or credential.
export function jevProvider(client) {
  if (!client) return null
  const { name, model, endpoint } = client
  return { name, model, endpoint, query: (request, signal, send) => queryJev(client, request, signal, send) }
}

export function decisionsProvider(name, url, key, model) {
  if (!url || !model || isJevModel(model)) return null
  const provider = { valenUrl: url, valenKey: key, model }
  return {
    name, model, endpoint: url.origin,
    query: (request, signal, send) => queryValen(provider, request, signal, send),
  }
}

export function decisionProvider(config, development) {
  switch (config.dualDecider) {
    case 'valen':
      return decisionsProvider('Valen', config.valenUrl, config.valenKey, config.valenDualModel)
    case 'decisions':
      return decisionsProvider('Decisions', config.decisionUrl, config.decisionKey, config.decisionModel)
    case 'jev':
      return jevProvider(officialJev(config))
    case 'proxy':
    case 'jev-proxy':
      return development?.dual ?? null
    default:
      return null
  }
}

export function buildDeciders(config, { development, send = fetch, timing } = {}) {
  const dev = development && {
    goal: config.goalDecider === 'jev-proxy' ? development.goal : null,
    dual: ['proxy', 'jev-proxy'].includes(config.dualDecider) ? development.dual : null,
  }
  const goalVerifier = createGoalVerifier(config, dev)
  const fastProvider = decisionProvider(config, dev)
  const fastDecider = fastProvider && createDecider(fastProvider, send, timing)
  const fastGoalVerifier = fastProvider && nativeGoalVerifier(fastProvider)
  return { goalVerifier, fastProvider, fastDecider, fastGoalVerifier }
}

export function configureExecution(options, config, deciders, packaged = true) {
  const settings = executionSettings(options, config, !!deciders?.goalVerifier, !!deciders?.fastDecider)
  if (packaged && ((settings.brain === 'dual' && ['proxy', 'jev-proxy'].includes(config.dualDecider)) ||
      (options.verifyGoal && config.goalDecider === 'jev-proxy')))
    throw Error('安装版不支持内部决策代理。使用 Jev 请选择 jev 并设置 TYPESAFE_API_KEY')
  if (settings.brain === 'dual' && config.dualDecider === 'jev' && !deciders?.fastProvider)
    throw Error('请设置 TypeSafe 官方密钥 TYPESAFE_API_KEY 或 JEV_API_KEY 后重启')
  if (settings.brain === 'dual' && !settings.guide && !deciders?.fastProvider && config.dualDecider !== 'planner' &&
      !(config.dualDecider === 'valen' && !config.valenUrl))
    throw Error('双脑决策服务配置不完整，请检查 SKYDIVE_DUAL_DECIDER、模型地址和密钥')
  return settings
}
