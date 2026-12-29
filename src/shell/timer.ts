/** Focus timer. Stores the moment it ends, not a countdown, so it stays right across pages, reloads and sleeping tabs. */
import { useEffect, useState } from 'react'
import { db, userId } from '@/data/db'
import type { Profile } from '@/data/types'
import { toDay } from '@/lib/dates'
import { ESPRESSO } from '@/config/studio'
import { local, store } from '@/ui/store'
import { toast } from '@/ui/toast'
export type Kind = 'focus' | 'short' | 'long'
export interface Timer { kind: Kind; planned: number; endsAt: number | null; left: number; started: number | null; task: string | null; round: number; mode?: 'espresso' }
const key = () => `tle:u:${userId()}:timer`
export const idle = (kind: Kind, p: Profile, o?: Partial<Timer>): Timer => { const s = (kind === 'focus' ? p.focus_minutes : kind === 'short' ? p.short_break : p.long_break) * 60; return { kind, planned: s, endsAt: null, left: s, started: null, task: null, round: 0, ...o } }
/** One fifteen-minute sprint. It is logged like any focus session but does not count as a Pomodoro round. */
export const espresso = (p: Profile, o?: Partial<Timer>): Timer => idle('focus', p, { planned: ESPRESSO, left: ESPRESSO, mode: 'espresso', ...o })
export const timer = store<Timer | null>(null)
const put = (t: Timer | null) => { timer.set(t); if (t) local.set(key(), t); else local.del(key()) }
export const leftOf = (t: Timer) => (t.endsAt ? Math.max(0, Math.ceil((t.endsAt - Date.now()) / 1000)) : t.left)
export const actions = {
  set: put, start: (t: Timer) => put({ ...t, endsAt: Date.now() + t.left * 1000, started: t.started ?? Date.now() }), pause: (t: Timer) => put({ ...t, left: leftOf(t), endsAt: null }), reset: (p: Profile, t: Timer) => put((t.mode ? espresso(p, { task: t.task, round: t.round }) : idle(t.kind, p, { task: t.task, round: t.round }))),
}
function chime() { try { const c = new AudioContext(); [659, 784, 988].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0.0001, c.currentTime + i * 0.16); g.gain.exponentialRampToValueAtTime(0.18, c.currentTime + i * 0.16 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + i * 0.16 + 0.7); o.connect(g).connect(c.destination); o.start(c.currentTime + i * 0.16); o.stop(c.currentTime + i * 0.16 + 0.75) }) } catch { /* sound is a bonus */ } }
function finish(t: Timer, p: Profile) {
  // Another tab may have recorded this one already.
  const saved = local.get<Timer | null>(key(), null); if (saved && saved.endsAt !== t.endsAt) { timer.set(saved); return }
  const round = t.kind === 'focus' && !t.mode ? t.round + 1 : t.round, next: Kind = t.kind === 'focus' ? (round % p.long_every === 0 ? 'long' : 'short') : 'focus'
  put(t.mode ? espresso(p, { task: t.task, round }) : idle(next, p, { task: t.task, round })); chime()
  const end = new Date(t.endsAt!), started = new Date(t.started ?? t.endsAt! - t.planned * 1000)
  void db.insert('focus_sessions', { kind: t.kind, day: toDay(end), started_at: started.toISOString(), seconds: t.planned, planned_seconds: t.planned, task_id: t.task }).catch(() => {})
  const text = t.mode ? 'Espresso shot done. That counts.' : t.kind === 'focus' ? `Focus session done. ${next === 'long' ? 'Take a long break.' : 'Take a short break.'}` : 'Break over. Ready when you are.'; toast({ text, art: 'clock' })
  if (p.browser_notifications && document.hidden) notify(text)
}
export function notify(text: string, body?: string) { try { if ('Notification' in window && Notification.permission === 'granted') new Notification(text, { body, icon: '/icon.svg' }) } catch { /* some mobile browsers only allow this from a service worker */ } }
/** Runs once in the shell. */
export function useTimerEngine(p: Profile) {
  useEffect(() => { timer.set(local.get<Timer | null>(key(), null)); const f = (e: StorageEvent) => { if (e.key === key()) timer.set(local.get<Timer | null>(key(), null)) }; addEventListener('storage', f); return () => { removeEventListener('storage', f); timer.set(null) } }, [p.user_id])
  useEffect(() => { const f = () => { const t = timer.get(); if (t?.endsAt && t.endsAt <= Date.now()) finish(t, p) }; const i = setInterval(f, 500); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [p])
}
export function useTick(on: boolean, ms = 500) { const [, set] = useState(0); useEffect(() => { if (!on) return; const i = setInterval(() => set((n) => n + 1), ms); return () => clearInterval(i) }, [on, ms]) }
export const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
