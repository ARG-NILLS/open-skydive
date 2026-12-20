import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildTrayMenuTemplate } from '../desktop/tray.mjs'
import { voiceIntent, voiceLabel, voicePreview, cancelled, unfinished } from '../desktop/voice-intent.mjs'
import { pendingRepair } from '../desktop/speech.mjs'
import { shortcut, withdrawn } from '../src/local.mjs'
import { detectTextLanguage, pickOfflineVoice } from '../desktop/tts.mjs'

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
  const enMatch = src.match(/const translations = \{([\s\S]*?)\r?\n\}/)
  const esMatch = src.match(/const spanishTranslations = \{([\s\S]*?)\r?\n\}/)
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

test('Spanish voice intents, safety filters, local shortcuts, repairs, and TTS work across regional variants', () => {
  // Neutral LatAm, Argentine voseo, and Spain phrasings
  assert.equal(voiceIntent('haz clic en Favorito')?.target, 'star')
  assert.equal(voiceIntent('hacé clic en Favorito')?.target, 'star')
  assert.equal(voiceIntent('pincha en Favorito')?.target, 'star')
  assert.equal(voiceIntent('encierra Favorito')?.gesture, 'mark')
  assert.equal(voiceIntent('encerrá Favorito')?.gesture, 'mark')
  assert.equal(voiceIntent('poné atardecer')?.target, 'dusk')
  assert.equal(voiceIntent('cambia el tema a bosque')?.target, 'forest')
  assert.equal(voiceIntent('usa cielo')?.target, 'sea')
  assert.equal(voiceLabel('clic en Configuración')?.label, 'Configuración')
  assert.equal(voicePreview('haz clic en Favorito y luego en Configuración')?.key.startsWith('sequence:'), true)

  // Sensitive Spanish terms must never bypass review via localOnly
  for (const risky of ['clic en Contraseña', 'hacé clic en Pagar', 'pincha en Eliminar cuenta', 'pulsa Enviar', 'tocá Borrar', 'clic en Dirección', 'clic en Código']) {
    assert.equal(voiceLabel(risky), null, 'Expected safety block for: ' + risky)
  }

  // Shortcuts, Unicode word boundaries, and repair cues
  assert.deepEqual(shortcut('nueva pestaña'), { name: 'key', key: 'primary+t' })
  assert.deepEqual(shortcut('deshacer'), { name: 'key', key: 'primary+z' })
  assert.deepEqual(shortcut('bajá un poco'), { name: 'scroll', dy: 200 })
  assert.deepEqual(shortcut('sube'), { name: 'scroll', dy: -380 })
  assert.deepEqual(shortcut('limpiar marcas'), { name: 'clear' })
  assert.equal(withdrawn('pará'), true)
  assert.equal(withdrawn('esperá'), true)
  assert.equal(withdrawn('cancelá'), true)
  assert.equal(withdrawn('mejor no'), true)
  assert.equal(cancelled('esperá'), true)
  assert.equal(unfinished('hacé clic en'), true)
  assert.equal(pendingRepair('en realidad', 1000, 0), true)
  assert.equal(pendingRepair('perdón', 1000, 0), true)

  // TTS offline Spanish selection
  assert.equal(detectTextLanguage('Acción completada', 'en'), 'es')
  assert.equal(detectTextLanguage('Listo', 'es-AR'), 'es')
  const voices = [
    { name: 'en-US', locale: 'en-US', lang: 'en', novelty: false },
    { name: 'es-ES', locale: 'es-ES', lang: 'es', novelty: false },
    { name: 'es-AR', locale: 'es-AR', lang: 'es', novelty: false },
  ]
  assert.equal(pickOfflineVoice(voices, 'es')?.locale, 'es-AR')
})
