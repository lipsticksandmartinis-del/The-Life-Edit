/** Everything Premium buttons share. Nothing here unlocks, charges or limits anything. */
import { useEffect, useRef } from 'react'
import { saveProfile } from '@/auth/session'
import { backend, isPreview, useLoad, useRows } from '@/data/db'
import type { Profile } from '@/data/types'
import { addDays, toDay } from '@/lib/dates'
import { local, store } from '@/ui/store'
/** Counts a press or an interest in our own database: a fixed code for where and what, never anything written in the planner. Best effort, so it can never get in the way. */
export function track(kind: 'click' | 'interest' | 'join', place: string, item = '') { if (!isPreview) void backend.insert('premium_events', [{ kind, place, item }]).catch(() => {}) }
export interface Ask { place: string; name?: string; item?: string }
export const asking = store<Ask | null>(null)
/** Opens the waitlist window. Pass what was pressed so the window can talk about it. */
export function ask(place: string, item = '', name?: string) { track('click', place, item); if (item) track('interest', place, item); asking.set({ place, item, name }) }
export function useWaitlist() { const row = useRows('premium_waitlist')[0], { loading, error } = useLoad(['premium_waitlist']); return { joined: !!row, known: !loading && !error } }
/** The Home banner waits until someone is on about their third visit. */
export const VISITS = 3
/** Counts visits up to that number and then stops. A visit starts with the first press or key after half an hour away. */
export function useVisits(p: Profile) {
  const now = useRef(p); useEffect(() => { now.current = p })
  useEffect(() => {
    if (!p.id) return; const k = `tle:u:${p.user_id}:here`
    const f = () => { const t = Date.now(), last = local.get<number>(k, 0); if (t - last < 60_000) return; const away = t - last > 30 * 60_000, q = now.current, n = q.premium?.visits ?? 0; local.set(k, t); if (away && n < VISITS) void saveProfile(q, { premium: { ...q.premium, visits: n + 1 } }).catch(() => {}) }
    addEventListener('pointerdown', f); addEventListener('keydown', f); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', f) }
  }, [p.id, p.user_id])
}
/** A hidden Home banner comes back after a month. */
export const bannerHidden = (p: Profile) => !!p.premium?.hid && p.premium.hid > addDays(toDay(new Date()), -30)
