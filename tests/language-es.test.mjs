import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildTrayMenuTemplate } from '../desktop/tray.mjs'

async function loadLanguage(searchLang, navLang = 'en-US') {
  const prev = {
    location: Object.getOwnPropertyDescriptor(globalThis, 'location'),
    localStorage: Object.getOwnPropertyDescriptor(globalThis, 'localStorage'),
    navigator: Object.getOwnPropertyDescriptor(globalThis, 'navigator'),
  }
  const restore = (name, desc) => {
    if (desc) Object.defineProperty(globalThis, name, desc)
    else delete globalThis[name]
  }
  try {
    Object.defineProperty(globalThis, 'location', {
      configurable: true,
      value: { search: searchLang ? '?lang=' + searchLang : '' },
    })
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { getItem: () => null },
    })
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { language: navLang },
    })
    return await import(`../ui/language.mjs?es-test=${searchLang}-${navLang}-${Math.random()}`)
  } finally {
    restore('location', prev.location)
    restore('localStorage', prev.localStorage)
    restore('navigator', prev.navigator)
  }
}

test('es-419 locale detection supports es, es-419, es-AR and navigator fallback', async () => {
  const esExplicit = await loadLanguage('es')
  assert.equal(esExplicit.lang, 'es')
  assert.equal(esExplicit.es, true)
  assert.equal(esExplicit.en, true)

  const esLatam = await loadLanguage('es-419')
  assert.equal(esLatam.lang, 'es')
  assert.equal(esLatam.es, true)

  const esNav = await loadLanguage('', 'es-AR')
  assert.equal(esNav.lang, 'es')
  assert.equal(esNav.es, true)

  const enMod = await loadLanguage('en', 'en-US')
  assert.equal(enMod.lang, 'en')
  assert.equal(enMod.es, false)
  assert.equal(enMod.en, true)

  const zhMod = await loadLanguage('zh-CN', 'es-MX')
  assert.equal(zhMod.lang, 'zh')
  assert.equal(zhMod.es, false)
  assert.equal(zhMod.en, false)
})

test('es-419 translates core UI copy, dynamic messages, and falls back without leaking Chinese', async () => {
  const es = await loadLanguage('es-419')
  assert.equal(es.t('欢迎使用'), 'Bienvenido a')
  assert.equal(es.t('一键体验'), 'Probar la demo')
  assert.equal(es.t('正在聆听…'), 'Escuchando…')
  assert.equal(es.t('DeepSeek 请求失败 (HTTP 401)'), 'Falló la solicitud a DeepSeek (HTTP 401). Revisa la clave de API, acceso y cuota.')
  assert.equal(es.t('点击 100,200'), 'Clic 100,200')
  assert.equal(es.connectionMessage('Enter a valid API key.'), 'Ingresa una clave de API válida.')
  assert.equal(es.probeMessage('key'), 'El proveedor rechazó esta clave. Pega una clave de API válida.')
  assert.equal(es.pick('EN', 'ZH', 'ES'), 'ES')
})

test('es-419 covers every English translation entry in ui/language.mjs', () => {
  const src = readFileSync(new URL('../ui/language.mjs', import.meta.url), 'utf8')
  const enMatch = src.match(/const translations = \{([\s\S]*?)\n\}/)
  const esMatch = src.match(/const spanishTranslations = \{([\s\S]*?)\n\}/)
  assert.ok(enMatch, 'translations block missing')
  assert.ok(esMatch, 'spanishTranslations block missing')
  const enMap = new Function('return {' + enMatch[1] + '\n}')()
  const esMap = new Function('return {' + esMatch[1] + '\n}')()
  const missing = [...new Set(Object.values(enMap))].filter((val) => !Object.hasOwn(esMap, val))
  assert.deepEqual(missing, [])
})

test('tray menu renders Spanish labels when language is es', () => {
  const items = buildTrayMenuTemplate({ en: 'es', visible: true, listening: false })
  assert.ok(items.some((i) => i.label === 'Ocultar en la bandeja'))
  assert.ok(items.some((i) => i.label === 'Empezar a escuchar'))
  assert.ok(items.some((i) => i.label === 'Parada de emergencia'))
  assert.ok(items.some((i) => i.label === 'Salir de Open Skydive'))
})
