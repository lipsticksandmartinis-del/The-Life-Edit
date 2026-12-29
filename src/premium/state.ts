/** Everything Premium buttons share. Nothing here unlocks, charges or limits anything. */
import { saveProfile } from '@/auth/session'
import { backend, isPreview, useLoad, useRows } from '@/data/db'
import type { Profile } from '@/data/types'
import { addDays, today, toDay } from '@/lib/dates'
import { local, store } from '@/ui/store'
/** Counts a press or an interest in our own database: a fixed code for where and what, never anything written in the planner. Best effort, so it can never get in the way. */
export function track(kind: 'click' | 'interest' | 'invite' | 'join', place: string, item = '') { if (!isPreview) void backend.insert('premium_events', [{ kind, place, item }]).catch(() => {}) }
export interface Ask { place: string; name?: string; item?: string; invited?: boolean }
export const asking = store<Ask | null>(null)
/** Opens the waitlist window. Pass what was pressed so the window can talk about it. */
export function ask(place: string, item = '', name?: string) { track('click', place, item); if (item) track('interest', place, item); asking.set({ place, item, name }) }
export function useWaitlist() { const row = useRows('premium_waitlist')[0], { loading, error } = useLoad(['premium_waitlist']); return { joined: !!row, known: !loading && !error } }
/** The invitation is shown at most once per account, on any device. */
export const markAsked = (p: Profile) => { if (!p.premium?.asked) void saveProfile(p, { premium: { ...p.premium, asked: today() } }).catch(() => {}) }
const PAGES = 6, MINUTES = 10
/** Counts different pages opened on this device; the invitation waits until someone has had a proper look around. */
export function explored(p: Profile, path: string) {
  const k = `tle:u:${p.user_id}:pages`, seen = local.get<string[]>(k, []); if (!seen.includes(path) && seen.length < PAGES) { seen.push(path); local.set(k, seen) }
  return seen.length >= PAGES && !!p.onboarded_at && Date.now() - +new Date(p.onboarded_at) > MINUTES * 60_000
}
/** A hidden Home banner comes back after a month. */
export const bannerHidden = (p: Profile) => !!p.premium?.hid && p.premium.hid > addDays(toDay(new Date()), -30)
