/** Everything Premium buttons share. Nothing here unlocks, charges or limits anything. */
import { backend, isPreview, useLoad, useRows } from '@/data/db'
import type { Profile } from '@/data/types'
import { addDays, toDay } from '@/lib/dates'
import { store } from '@/ui/store'
/** Counts a press or an interest in our own database: a fixed code for where and what, never anything written in the planner. Best effort, so it can never get in the way. */
export function track(kind: 'click' | 'interest' | 'join', place: string, item = '') { if (!isPreview) void backend.insert('premium_events', [{ kind, place, item }]).catch(() => {}) }
export interface Ask { place: string; name?: string; item?: string }
export const asking = store<Ask | null>(null)
/** Opens the waitlist window. Pass what was pressed so the window can talk about it. */
export function ask(place: string, item = '', name?: string) { track('click', place, item); if (item) track('interest', place, item); asking.set({ place, item, name }) }
export function useWaitlist() { const row = useRows('premium_waitlist')[0], { loading, error } = useLoad(['premium_waitlist']); return { joined: !!row, known: !loading && !error } }
/** A hidden Home banner comes back after a month. */
export const bannerHidden = (p: Profile) => !!p.premium?.hid && p.premium.hid > addDays(toDay(new Date()), -30)
