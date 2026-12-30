/** Journal writing that has not reached the server yet. Every keystroke lands here first, with the version of the entry it was based on, so writing from two devices is noticed instead of overwritten. */
import { local } from '@/ui/store'
import { db, isPreview, userId } from './db'
import { unreachable } from './outbox'
import type { Row } from './types'
type Entry = Row<'journal_entries'>
export type Words = Pick<Entry, 'title' | 'body' | 'day' | 'kind'>
/** `seen` is the server's own time stamp on the version this writing started from. */
export type Draft = Words & { at: number; seen?: string }
const prefix = () => `tle:u:${userId()}:entry:`
export const draftKey = (id: string) => prefix() + id
export const words = (e: Words): Words => ({ title: e.title, body: e.body, day: e.day, kind: e.kind })
export const same = (a: Words, b: Words) => a.title === b.title && a.body === b.body && a.day === b.day && a.kind === b.kind
export const draftIds = () => { try { const p = prefix(); return Object.keys(localStorage).filter((k) => k.startsWith(p)).map((k) => k.slice(p.length)) } catch { return [] } }
/** Entries open in this tab look after their own draft. */
export const openDrafts = new Set<string>()
/** One entry holding both versions, the other device's first. */
export const both = (theirs: Words, mine: Words): Words => ({ ...mine, title: mine.title || theirs.title, body: `${theirs.body.trimEnd()}\n\n— Written on this device —\n\n${mine.body.trimStart()}`.slice(0, 200000) })
/** Sends drafts left behind by a closed tab. Anything that would overwrite newer writing is left for its owner to decide in the journal. */
export async function sendDrafts() {
  if (isPreview || !userId()) return
  for (const id of draftIds()) {
    const k = draftKey(id), d = local.get<Draft | null>(k, null); if (openDrafts.has(id) || !d?.seen || Date.now() - d.at < 30_000) continue
    try { const r = await db.updateSeen('journal_entries', id, words(d), d.seen); if (('saved' in r || (r.now && same(r.now, d))) && local.get<Draft | null>(k, null)?.at === d.at) local.del(k) } catch (e) { if (unreachable(e)) return }
  }
}
