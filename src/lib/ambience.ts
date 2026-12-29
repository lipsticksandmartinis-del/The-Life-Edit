/** Background sounds, made here from filtered noise, so there is nothing to download or license. Each is a short loop whose end is blended into its start. */
import { store } from '@/ui/store'
export const sounds = [['rain', 'Rain on the window'], ['cafe', 'Café hum'], ['fire', 'Fireplace']] as const
export type Sound = (typeof sounds)[number][0]
export type Levels = Record<Sound, number>
export const defaultLevels: Levels = { rain: 0.6, cafe: 0.35, fire: 0 }
/** Repeatable random numbers, so a loop sounds the same every visit. */
const dice = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const low = (x: Float32Array, hz: number, sr: number) => { const k = 1 - Math.exp((-2 * Math.PI * hz) / sr); let y = 0; for (let i = 0; i < x.length; i++) { y += k * (x[i] - y); x[i] = y } return x }
const high = (x: Float32Array, hz: number, sr: number) => { const l = low(x.slice(), hz, sr); for (let i = 0; i < x.length; i++) x[i] -= l[i]; return x }
export function render(kind: Sound, sr: number, seconds = 9): Float32Array<ArrayBuffer> {
  const n = Math.floor(sr * seconds), fade = Math.floor(sr * 1), N = n + fade, out = new Float32Array(N), r = dice(kind.length * 977 + 11), noise = () => Float32Array.from({ length: N }, () => r() * 2 - 1), add = (x: Float32Array, g: number | ((i: number) => number)) => { for (let i = 0; i < N; i++) out[i] += x[i] * (typeof g === 'number' ? g : g(i)) }
  const ping = (at: number, hz: number, g: number, decay: number) => { const len = Math.min(N - at, Math.floor(sr * decay * 5)); for (let i = 0; i < len; i++) out[at + i] += Math.sin((2 * Math.PI * hz * i) / sr) * g * Math.exp(-i / (sr * decay)) * Math.min(1, i / (sr * 0.002)) }
  if (kind === 'rain') { add(high(low(noise(), 5200, sr), 500, sr), 0.42); add(low(noise(), 260, sr), 0.7); for (let i = 0; i < seconds * 26; i++) ping(Math.floor(r() * N), 900 + r() * 2200, 0.03 + r() * 0.06, 0.004 + r() * 0.008) }
  if (kind === 'cafe') {
    // Several soft bands that swell at speaking pace, like conversation two tables away.
    for (const [hz, speed] of [[240, 2.3], [420, 3.1], [650, 3.7], [950, 4.3]]) { const a = r() * 6, b = r() * 6; add(high(low(low(noise(), hz * 1.35, sr), hz * 1.35, sr), hz * 0.7, sr), (i) => { const t = i / sr; return 1.1 * (0.45 + 0.35 * Math.sin(t * speed + a) * Math.sin(t * speed * 0.37 + b) + 0.2 * Math.sin(t * speed * 1.9 + b)) }) }
    add(low(noise(), 150, sr), 0.6); for (let i = 0; i < 7; i++) { const at = Math.floor(r() * N * 0.95), hz = 1900 + r() * 1700; ping(at, hz, 0.05, 0.05); ping(at, hz * 2.7, 0.02, 0.03) }
  }
  if (kind === 'fire') { add(low(low(noise(), 170, sr), 170, sr), (i) => 1.9 * (0.75 + 0.25 * Math.sin((i / sr) * 1.7))); add(high(low(noise(), 2400, sr), 700, sr), 0.05); for (let i = 0; i < seconds * 9; i++) { const at = Math.floor(r() * N), g = 0.06 + r() ** 3 * 0.4, len = Math.floor(sr * (0.003 + r() * 0.012)); for (let k = 0; k < len && at + k < N; k++) out[at + k] += (r() * 2 - 1) * g * (1 - k / len) } }
  const loop = out.slice(0, n); for (let i = 0; i < fade; i++) { const k = i / fade; loop[i] = out[i] * Math.sqrt(k) + out[n + i] * Math.sqrt(1 - k) }
  let sum = 0, peak = 0; for (const x of loop) { sum += x * x; peak = Math.max(peak, Math.abs(x)) } const gain = Math.min(0.12 / Math.sqrt(sum / n), 0.95 / peak); for (let i = 0; i < n; i++) loop[i] *= gain
  return loop
}
export const playing = store(false)
let ctx: AudioContext | null = null, master: GainNode | null = null; const gains = new Map<Sound, GainNode>()
const curve = (v: number) => v * v
/** Must be called from a tap or key press; browsers refuse sound otherwise. */
export function play(levels: Levels) {
  try {
    if (!ctx) { ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination) }
    void ctx.resume(); for (const [k] of sounds) setLevel(k, levels[k]); master!.gain.cancelScheduledValues(ctx.currentTime); master!.gain.setTargetAtTime(1, ctx.currentTime, 0.4); playing.set(true); return true
  } catch { return false }
}
export function setLevel(k: Sound, v: number) {
  if (!ctx || !master) return; let g = gains.get(k)
  if (!g) { if (!v) return; const data = render(k, ctx.sampleRate), b = ctx.createBuffer(1, data.length, ctx.sampleRate), s = ctx.createBufferSource(); b.copyToChannel(data, 0); s.buffer = b; s.loop = true; g = ctx.createGain(); g.gain.value = 0; s.connect(g).connect(master); s.start(); gains.set(k, g) }
  g.gain.setTargetAtTime(curve(v), ctx.currentTime, 0.08)
}
export function hush() { playing.set(false); if (!ctx || !master) return; master.gain.setTargetAtTime(0, ctx.currentTime, 0.15); const c = ctx; setTimeout(() => { if (!playing.get()) void c.suspend().catch(() => {}) }, 900) }
