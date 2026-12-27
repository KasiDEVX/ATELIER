import { strict as assert } from 'node:assert'
import { build } from 'esbuild'

const bundled = await build({
  entryPoints: ['src/lib/soundEffects.ts'],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  plugins: [{
    name: 'fixture-manifest',
    setup: (b) => {
      b.onResolve({filter: /^\.\/soundAssetUrls$/}, () => ({path: 'fixture', namespace: 'audio-fixture'}))
      b.onLoad({filter: /.*/, namespace: 'audio-fixture'}, () => ({
        contents: 'export const soundAssetUrls = {"../assets/sounds/correct.mp3":"/correct.mp3","../assets/sounds/achievement.mp3":"/achievement.mp3"}',
      }))
    },
  }],
})
const svc = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64'))

const preferences = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: key => preferences.get(key) ?? null,
    setItem: (key, value) => preferences.set(key, value),
  },
})
assert.doesNotThrow(() => svc.playSound('correct'), 'SSR/browser unavailable must be harmless')

const instances = []
let rejectPlayback = false
class FakeAudio {
  listeners = new Map()
  constructor(url) { this.url = url; instances.push(this) }
  addEventListener(kind, listener) { this.listeners.set(kind, listener) }
  pause() { this.paused = true }
  async play() { if (rejectPlayback) throw new Error('Autoplay denied'); this.played = true }
}
globalThis.Audio = FakeAudio

assert.equal(svc.hasSoundAssets, true)
assert.equal(svc.getSoundMuted(), false)
svc.playSound('wrong-file')
svc.playSound('incorrect')
assert.equal(instances.length, 0, 'missing clips must not initiate a request')

svc.playSound('correct')
assert.equal(instances.length, 1)
assert.equal(instances[0].played, true)
assert.equal(instances[0].url, '/correct.mp3')
assert.equal(instances[0].volume, 1.0)
svc.playSound('achievement')
assert.equal(instances[0].paused, true)
assert.equal(instances[1].url, '/achievement.mp3')
assert.equal(instances[1].volume, 0.85)

let changes = 0
const unsubscribe = svc.subscribeSoundMute(() => { changes++ })
svc.setSoundMuted(true)
assert.equal(instances[1].paused, true)
assert.equal(svc.getSoundMuted(), true)
assert.equal(preferences.get('atelier:sound-muted'), 'true')
assert.equal(changes, 1)
svc.playSound('correct')
assert.equal(instances.length, 2)
svc.setSoundMuted(false)
assert.equal(changes, 2)
unsubscribe()

rejectPlayback = true
svc.playSound('correct')
await Promise.resolve()
rejectPlayback = false
svc.playSound('correct')
assert.equal(instances.length, 4, 'autoplay rejection never permanently disables clips')
instances[3].listeners.get('error')()
svc.playSound('correct')
assert.equal(instances.length, 4, 'failed asset should not be retried repeatedly')
svc.setSoundMuted(true)
assert.equal(changes, 2)

// A browser may allow reading a preference but reject writes (quota/privacy).
preferences.set('atelier:sound-muted', 'false')
globalThis.localStorage.setItem = () => { throw new Error('storage blocked') }
svc.setSoundMuted(true)
assert.equal(svc.getSoundMuted(), true, 'in-memory setting wins when persistent write fails')
console.log('Sound service: missing assets, SSR, mute, persistence, subscription, overlap, and playback rejection passed.')
