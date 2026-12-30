import { ArrowLeft, Plus, Shuffle, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useProfile } from '@/auth/session'
import { archetype } from '@/config/archetypes'
import { journalPrompts, monthlyPrompts } from '@/config/prompts'
import { db, peek, useLoad, useRows } from '@/data/db'
import type { Row } from '@/data/types'
import { fmt, fmtMonth, relDay, today, lowDay } from '@/lib/dates'
import { ask, Btn, cx, Empty, IconBtn, Page } from '@/ui/kit'
import { draftIds, draftKey, both, openDrafts, same, words, type Draft, type Words } from '@/data/drafts'
import { deleteMedia, dropPhoto, Img } from '@/ui/image'
import { StickerSpot } from '@/ui/StickerSpot'
import { local } from '@/ui/store'
import { useAdd } from './Today'
type Entry = Row<'journal_entries'>
const kinds: Record<string, string> = { free: 'Free writing', prompt: 'Guided prompt', gratitude: 'Gratitude', monthly: 'Monthly reflection', learning: 'Things I’m learning', idea: 'Worth remembering', affirmation: 'Affirmation' }
const place: Record<string, string> = { gratitude: 'Three things, however small', learning: 'Lately I am learning that…', idea: 'I never want to forget…', affirmation: 'I am…', monthly: monthlyPrompts.join('\n\n') }
export function JournalPage() {
  const p = useProfile(), [q, set] = useSearchParams(), all = useRows('journal_entries'), [find, setFind] = useState(''), [kind, setKind] = useState(''), cur = all.find((e) => e.id === q.get('open')), pool = [...(archetype(p.archetype)?.prompts ?? []), ...journalPrompts], w = find.toLowerCase().trim(), l = all.filter((e) => (!kind || e.kind === kind) && `${e.title} ${e.body} ${e.prompt}`.toLowerCase().includes(w)).sort((a, b) => b.day.localeCompare(a.day) || b.created_at.localeCompare(a.created_at)), [n, setN] = useState(() => Math.floor(Date.now() / 864e5))
  const mk = async (x: Partial<Entry> = {}) => { try { const e = await db.insert('journal_entries', { day: today(), ...x }); set({ open: e.id }) } catch { /* toast offers retry */ } }; useAdd(() => void mk())
  const { loading, error } = useLoad(['journal_entries']), kept = draftIds(), lost = loading || error ? [] : kept.filter((id) => !all.some((e) => e.id === id))
  return <Page title="Journal" className={cx('journal-page', cur && 'writing')} tables={['journal_entries', 'media_links', 'media', 'sticker_placements']} action={<Btn kind="main" onClick={() => void mk()}><Plus size={16} />Entry</Btn>}><div className="jr"><aside className="jr-list" aria-label="Entries">
    {lost.length > 0 && <Rescued ids={lost} />}
    <div className="prompt-card"><small>Today’s question</small><p className="hand big">{pool[n % pool.length]}</p><div className="row"><Btn className="sm" kind="main" onClick={() => void mk({ kind: 'prompt', prompt: pool[n % pool.length] })}>Write about it</Btn><IconBtn label="Another question" onClick={() => setN(n + 1)}><Shuffle size={15} /></IconBtn></div></div>
    <div className="row wrap starts">{(['gratitude', 'learning', 'idea', 'affirmation'] as const).map((k) => <Btn key={k} className="sm" onClick={() => void mk({ kind: k })}>{kinds[k]}</Btn>)}<Btn className="sm" onClick={() => void mk({ kind: 'monthly', title: fmtMonth(today()) })}>{kinds.monthly}</Btn></div>
    {all.length > 0 && <div className="filters"><input type="search" aria-label="Search entries" placeholder="Search entries" value={find} onChange={(e) => setFind(e.target.value)} /><select aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All kinds</option>{Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>}
    <ul>{l.map((e) => <li key={e.id}><button type="button" aria-current={e.id === cur?.id ? 'true' : undefined} onClick={() => set({ open: e.id })}><time><b>{+e.day.slice(8)}</b>{fmt(e.day, { month: 'short' })}</time><span><b>{e.title || e.prompt || kinds[e.kind]}</b><small>{e.id !== cur?.id && kept.includes(e.id) && <em>Not synced yet. </em>}{e.body.slice(0, 70) || 'Not written yet'}</small></span></button></li>)}</ul>{all.length > 0 && !l.length && <p className="muted small">No entries match.</p>}</aside>
    <div className="jr-main">{cur ? <Editor key={cur.id} e={cur} back={() => set({})} /> : <Empty art="letter" title={all.length ? 'Pick an entry, or start a new one' : 'The first page is always the hardest'} text={all.length ? undefined : 'So make it a bad one and get it over with.'} action={<Btn kind="main" onClick={() => void mk()}>Start writing</Btn>} />}</div></div></Page>
}
/** Every keystroke is kept on this device first and cleared once the server confirms, so leaving, crashing or going offline cannot lose words. If the entry changed somewhere else in the meantime, saving stops and the writer decides. */
export function Editor({ e, back }: { e: Entry; back: () => void }) {
  const key = draftKey(e.id), [saved] = useState(() => local.get<Draft | null>(key, null)), [v, setV] = useState<Draft>(saved ?? { ...words(e), at: 0 }), [st, setSt] = useState<'saved' | 'saving' | 'dirty' | 'error'>(saved ? 'dirty' : 'saved'), [clash, setClash] = useState<Entry | null>(null), t = useRef<ReturnType<typeof setTimeout>>(undefined), latest = useRef(v), dirty = useRef(!!saved), alive = useRef(true), busy = useRef(false), stuck = useRef(false)
  /** The version this writing started from, and what was last sent, in case the answer got lost on the way. */
  const seen = useRef(saved ? (saved.seen ?? '') : e.updated_at), from = useRef<Words | null>(saved ? null : words(e)), sent = useRef<Words | null>(null)
  const links = useRows('media_links').filter((l) => l.journal_entry_id === e.id).sort((a, b) => a.sort - b.sort)
  const settle = (r: Entry, x: Draft) => { seen.current = r.updated_at; from.current = words(r); if (same(latest.current, x)) { dirty.current = false; local.del(key); if (alive.current) setSt('saved') } else { local.set(key, { ...latest.current, seen: r.updated_at }); again(alive.current ? 700 : 0) } }
  const again = (ms: number) => { clearTimeout(t.current); t.current = setTimeout(() => void push(), ms) }
  const push = useCallback(async () => {
    clearTimeout(t.current); if (!dirty.current || busy.current || stuck.current) return; const x = latest.current; busy.current = true; if (alive.current) setSt('saving')
    try {
      const r = await db.updateSeen('journal_entries', e.id, words(x), seen.current || '1970-01-01T00:00:00Z'); busy.current = false
      if ('saved' in r) settle(r.saved, x)
      else if (r.now && same(r.now, x)) settle(r.now, x)
      else if (r.now && ((sent.current && same(r.now, sent.current)) || (from.current && same(r.now, from.current)))) { seen.current = r.now.updated_at; void push() }
      else if (r.now) { stuck.current = true; if (alive.current) { setClash(r.now); setSt('error') } }
    } catch { busy.current = false; sent.current = words(x); if (alive.current) { setSt('error'); again(6000) } }
  }, [e.id])
  const put = (x: Partial<Draft>) => { const n = { ...latest.current, ...x, at: Date.now(), seen: seen.current }; latest.current = n; dirty.current = true; setV(n); if (!stuck.current) setSt('dirty'); local.set(key, n); again(800) }
  useEffect(() => { alive.current = true; openDrafts.add(e.id); if (dirty.current) void push(); const f = () => { if (document.hidden) void push() }, on = () => void push(), warn = (ev: BeforeUnloadEvent) => { if (dirty.current && !local.get(key, null)) ev.preventDefault() }; document.addEventListener('visibilitychange', f); addEventListener('pagehide', on); addEventListener('online', on); addEventListener('beforeunload', warn); return () => { alive.current = false; openDrafts.delete(e.id); document.removeEventListener('visibilitychange', f); removeEventListener('pagehide', on); removeEventListener('online', on); removeEventListener('beforeunload', warn); void push() } }, [push])
  // Nothing unsaved here and a newer version arrived: show it, so the next word is added to the right text.
  useEffect(() => { if (dirty.current || busy.current || Date.parse(e.updated_at) <= Date.parse(seen.current || '1970-01-01')) return; seen.current = e.updated_at; from.current = words(e); latest.current = { ...words(e), at: 0 }; setV(latest.current) }, [e.updated_at])
  const choose = (w: Words) => { if (!clash) return; seen.current = clash.updated_at; from.current = words(clash); stuck.current = false; setClash(null); if (same(w, clash)) { dirty.current = false; clearTimeout(t.current); local.del(key); latest.current = { ...words(clash), at: 0 }; setV(latest.current); setSt('saved') } else put(w) }
  const del = async () => { if (!(await ask({ title: 'Delete this entry?', body: links.length ? 'The writing and its photos go for good.' : 'The writing goes for good.', action: 'Delete entry' }))) return; dirty.current = false; clearTimeout(t.current); local.del(key); try { const m = links.map((l) => l.media_id), s = peek('sticker_placements').filter((x) => x.surface === `entry:${e.id}`).map((x) => x.id); await db.remove('journal_entries', e.id); if (s.length) await db.remove('sticker_placements', s); await deleteMedia(m); back() } catch { /* toast offers retry */ } }
  const count = v.body.trim() ? v.body.trim().split(/\s+/).length : 0
  return <article className="paper"><header><IconBtn className="only-sm" label="Back to entries" onClick={back}><ArrowLeft size={18} /></IconBtn><input type="date" aria-label="Entry date" value={v.day} onChange={(x) => x.target.value && put({ day: x.target.value })} /><select aria-label="Kind of entry" value={v.kind} onChange={(x) => put({ kind: x.target.value })}>{Object.entries(kinds).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select><span className={cx('save-state', st)} role="status">{clash ? 'Waiting for you to choose' : st === 'saved' ? 'Saved' : st === 'error' ? 'Not synced. Kept on this device, retrying' : 'Saving'}</span><IconBtn label="Delete entry" onClick={del}><Trash2 size={16} /></IconBtn></header>
    {clash && <section className="clash" role="alert"><b>This entry was also changed on another device.</b><p>Both versions are safe. Nothing is replaced until you choose.</p><details><summary>Read the other version</summary><p className="pre">{clash.title && <strong>{clash.title}{'\n'}</strong>}{clash.body || 'It is empty.'}</p></details><div className="row wrap"><Btn kind="main" className="sm" onClick={() => choose(both(clash, latest.current))}>Keep both</Btn><Btn className="sm" onClick={() => choose(words(latest.current))}>Keep this one</Btn><Btn className="sm" onClick={() => choose(words(clash))}>Use the other one</Btn></div></section>}
    <StickerSpot surface={`entry:${e.id}`} />{e.prompt && <p className="paper-q">{e.prompt}</p>}<input className="paper-title" aria-label="Title" placeholder="Title" maxLength={200} value={v.title} onChange={(x) => put({ title: x.target.value })} /><Grow value={v.body} placeholder={place[v.kind] ?? 'Start anywhere.'} onChange={(body) => put({ body })} />
    {links.length > 0 && <div className="polaroids">{links.map((l) => <figure key={l.id}><Img id={l.media_id} alt="Photo in this entry" /><IconBtn className="sm" label="Delete photo" onClick={() => void dropPhoto(l.media_id)}><X size={13} /></IconBtn></figure>)}</div>}
    <footer><small className="muted">{count} word{count === 1 ? '' : 's'}, {lowDay(relDay(v.day))}</small></footer></article>
}
/** Writing kept on this device for an entry that is gone from the account. */
function Rescued({ ids }: { ids: string[] }) {
  const [, redraw] = useState(0), l = ids.map((id) => ({ id, d: local.get<Draft | null>(draftKey(id), null) })).filter((x) => x.d)
  const back = async (id: string, d: Draft) => { try { await db.insert('journal_entries', { ...words(d) }); local.del(draftKey(id)); redraw((n) => n + 1) } catch { /* toast offers retry */ } }
  return <>{l.map(({ id, d }) => <section key={id} className="clash" role="alert"><b>Writing from a deleted entry</b><p>{(d!.title || d!.body).slice(0, 90) || 'An empty page'}</p><p className="small">The entry was deleted on another device before this was saved.</p><div className="row wrap"><Btn kind="main" className="sm" onClick={() => void back(id, d!)}>Keep as a new entry</Btn><Btn className="sm" onClick={() => { local.del(draftKey(id)); redraw((n) => n + 1) }}>Let it go</Btn></div></section>)}</>
}
export function Grow({ value, onChange, placeholder, label = 'Entry', max = 200000 }: { value: string; onChange: (v: string) => void; placeholder?: string; label?: string; max?: number }) { return <div className="grow" data-v={value + '\n'}><textarea aria-label={label} placeholder={placeholder} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} /></div> }
