/** My Life in Chapters. A chapter points at things that already exist, so nothing is copied; only photos added in an earlier version belong to the chapter itself. */
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { db, peek, useRows } from '@/data/db'
import type { Insert, Row } from '@/data/types'
import { fmt, fmtFull, fmtMonth, today } from '@/lib/dates'
import { ask, Btn, cx, Dialog, Empty, IconBtn, Page, Tabs, Tick, tint } from '@/ui/kit'
import { edit } from '@/ui/editor'
import { deleteMedia, Img } from '@/ui/image'
import { isScene, Scene, ScenePick } from '@/ui/scenes'
import { Peek } from '@/premium/Premium'
import { Pixel, type Art } from '@/ui/pixel'
import { toast } from '@/ui/toast'
import { useAdd } from './Today'
type C = Row<'chapters'>; type Item = Row<'chapter_items'>
const kinds = [['journal_entry_id', 'Journal'], ['memory_id', 'Memories'], ['quest_id', 'Side quests'], ['milestone_id', 'Milestones']] as const
type Key = (typeof kinds)[number][0]
interface Thing { key: Key; id: string; day: string; title: string; text: string; label: string; to: string; art: Art; color: string; photo?: string; more?: number }
const tables = ['chapters', 'chapter_items', 'journal_entries', 'memories', 'quests', 'milestones', 'goals', 'learning', 'media', 'media_links'] as const
/** Everything that can go in a chapter, in one shape. Milestones carry no date of their own, so they use the day they were added. */
function useThings(): Thing[] {
  const links = useRows('media_links'), goals = useRows('goals'), learning = useRows('learning'), pics = (k: 'memory_id' | 'journal_entry_id', id: string) => { const l = links.filter((x) => x[k] === id).sort((a, b) => a.sort - b.sort); return { photo: l[0]?.media_id, more: l.length } }
  return [
    ...useRows('journal_entries').map((e): Thing => ({ key: 'journal_entry_id', id: e.id, day: e.day, title: e.title || e.prompt || e.body.slice(0, 60) || 'Untitled entry', text: e.body, label: 'Journal', to: `/memoir/journal?open=${e.id}`, art: 'letter', color: 'yellow', ...pics('journal_entry_id', e.id) })),
    ...useRows('memories').map((m): Thing => ({ key: 'memory_id', id: m.id, day: m.day, title: m.caption, text: m.reflection, label: m.location || 'Memory', to: `/memoir/museum?open=${m.id}`, art: 'camera', color: 'pink', ...pics('memory_id', m.id) })),
    ...useRows('quests').filter((q) => q.status === 'done').map((q): Thing => ({ key: 'quest_id', id: q.id, day: q.done_on ?? '', title: q.title, text: q.reflection, label: 'Side quest', to: `/memoir/quests?open=${q.id}`, art: 'crown', color: 'green' })),
    ...useRows('milestones').filter((m) => m.done).map((m): Thing => { const g = goals.find((x) => x.id === m.goal_id), l = learning.find((x) => x.id === m.learning_id); return { key: 'milestone_id', id: m.id, day: '', title: m.title, text: '', label: g?.title ?? l?.title ?? 'Milestone', to: g ? `/blueprint/goals?open=${g.id}` : '/blueprint/learning', art: 'star', color: 'lilac' } }),
  ]
}
const editC = (row?: C, saved?: (c: C) => void) => edit<'chapters'>({ table: 'chapters', noun: 'chapter', row, wide: true, saved, remove: false, defaults: { starts_on: today(), color: 'lilac', cover: '' }, check: (v) => (v.ends_on && String(v.ends_on) < String(v.starts_on) ? 'A chapter cannot end before it begins.' : undefined), fields: [{ name: 'title', label: 'Title', required: true, placeholder: 'The year I moved to the sea' }, { name: 'starts_on', label: 'Begins', type: 'date', half: true, required: true }, { name: 'ends_on', label: 'Ends (leave empty if you are still in it)', type: 'date', half: true }, { name: 'note', label: 'What is this chapter about? (optional)', type: 'area', max: 5000 }, { name: 'color', label: 'Colour', type: 'color' }, { name: 'cover', label: 'Cover', type: 'custom', draw: (v: string, set, id) => <ScenePick id={id} value={v ?? ''} onChange={set} none={row?.media_id ? 'My photo' : 'Plain'} /> }, { name: 'media_id', label: 'Cover photo', type: 'image' }] })
const words = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'], nth = (i: number) => `Chapter ${words[i] ?? i + 1}`, inOrder = (l: C[]) => [...l].sort((a, b) => a.starts_on.localeCompare(b.starts_on) || a.created_at.localeCompare(b.created_at)), span = (c: C) => (c.ends_on ? (c.starts_on.slice(0, 7) === c.ends_on.slice(0, 7) ? fmtMonth(c.starts_on) : `${fmt(c.starts_on, { month: 'short', year: 'numeric' })} to ${fmt(c.ends_on, { month: 'short', year: 'numeric' })}`) : `Since ${fmtMonth(c.starts_on)}`)
export function Chapters() {
  const all = inOrder(useRows('chapters')), items = useRows('chapter_items'), go = useNavigate(), add = () => editC(undefined, (c) => void go(`/memoir/chapters/${c.id}`)); useAdd(add)
  return <Page title="My Life in Chapters" note="Give a season of your life a name, then keep what belongs to it together." tables={['chapters', 'chapter_items', 'media']} action={<Btn kind="main" onClick={add}><Plus size={16} />Chapter</Btn>}>
    {all.length ? <div className="chapters">{all.map((c, i) => { const n = items.filter((x) => x.chapter_id === c.id).length; return <Link key={c.id} to={`/memoir/chapters/${c.id}`} className="chapter" style={tint(c.color)}><div className="chapter-cover">{isScene(c.cover) ? <Scene id={c.cover} /> : c.media_id ? <Img id={c.media_id} alt="" /> : <Pixel name="book" size={52} />}</div><div><small>{nth(i)}</small><h2>{c.title}</h2><p>{span(c)}</p><p className="muted">{n ? `${n} ${n === 1 ? 'page' : 'pages'} kept` : 'Nothing kept yet'}</p></div></Link> })}</div>
      : <Empty art="book" title="What would you call the part you are living now?" text="The new city. The quiet year. After the exams. You can change the name as often as you like." action={<Btn kind="main" onClick={add}>Name your first chapter</Btn>} />}<Peek place="memoir" /></Page>
}
export function Chapter() {
  const { id } = useParams(), all = inOrder(useRows('chapters')), c = all.find((x) => x.id === id), items = useRows('chapter_items').filter((x) => x.chapter_id === id), things = useThings(), go = useNavigate(), [picking, setPicking] = useState(false)
  const pages = items.map((i) => { const t = things.find((x) => i[x.key] === x.id); return { i, t, day: t?.day || i.day } }).filter((x) => x.t || x.i.media_id).sort((a, b) => a.day.localeCompare(b.day) || a.i.created_at.localeCompare(b.i.created_at))
  const out = async (i: Item) => { try { if (i.media_id) { if (await ask({ title: 'Delete this photo?', body: 'It was added to this chapter, so it is deleted for good.', action: 'Delete photo' })) await deleteMedia([i.media_id]) } else await db.remove('chapter_items', i.id) } catch { /* toast offers retry */ } }
  const del = async () => { if (!c || !(await ask({ title: 'Delete this chapter?', body: 'Your entries, memories, quests and milestones stay where they are. ' + (c.media_id || items.some((i) => i.media_id) ? 'Photos added straight to the chapter are deleted.' : ''), action: 'Delete chapter' }))) return; try { const m = [c.media_id, ...peek('chapter_items').filter((x) => x.chapter_id === c.id).map((x) => x.media_id)]; await db.remove('chapters', c.id); void deleteMedia(m).catch(() => {}); void go('/memoir/chapters'); toast('Chapter deleted') } catch { /* toast offers retry */ } }
  if (!c) return <Page title="My Life in Chapters" tables={[...tables]}><Empty art="book" title="This chapter is not here" text="It may have been deleted." action={<Link className="btn main" to="/memoir/chapters">See all chapters</Link>} /></Page>
  return <Page title={c.title} note={`${nth(all.indexOf(c))}. ${span(c)}`} tables={[...tables]} className="chapter-page" action={<><IconBtn label="Edit chapter" onClick={() => editC(c)}><Pencil size={17} /></IconBtn><IconBtn label="Delete chapter" onClick={() => void del()}><Trash2 size={17} /></IconBtn><Btn kind="main" onClick={() => setPicking(true)}><Plus size={16} />Add pages</Btn></>}>
    <Link to="/memoir/chapters" className="small back">All chapters</Link>
    {(c.note || c.media_id || isScene(c.cover)) && <section className="chapter-head" style={tint(c.color)}>{isScene(c.cover) ? <Scene id={c.cover} /> : c.media_id && <Img id={c.media_id} alt="" />}{c.note && <p className="hand big">{c.note}</p>}</section>}
    {pages.length ? <div className="chapter-pages">{pages.map(({ i, t, day }) => <article key={i.id} className={cx(!t && 'only-photo')} style={tint(t?.color ?? 'milk')}>{(t?.photo || i.media_id) && <Img id={t?.photo ?? i.media_id} alt="" />}{t && <div><small><Pixel name={t.art} size={15} />{t.label}</small><h3><Link to={t.to}>{t.title}</Link></h3>{t.text && t.text !== t.title && <p>{t.text.length > 260 ? `${t.text.slice(0, 260).trimEnd()}…` : t.text}</p>}</div>}<footer><time>{fmtFull(day)}</time><IconBtn className="sm" label={t ? `Take out of this chapter: ${t.title}` : 'Delete photo'} onClick={() => void out(i)}><X size={14} /></IconBtn></footer></article>)}</div>
      : <Empty art="letter" title="A chapter with blank pages" text="Add journal entries, memories, milestones and finished side quests." action={<Btn kind="main" onClick={() => setPicking(true)}>Add pages</Btn>} />}
    {picking && <Pick c={c} items={items} things={things} close={() => setPicking(false)} />}</Page>
}
function Pick({ c, items, things, close }: { c: C; items: Item[]; things: Thing[]; close: () => void }) {
  const [k, setK] = useState<Key>('journal_entry_id'), [q, setQ] = useState(''), [on, setOn] = useState<string[]>([]), [busy, setBusy] = useState(false), w = q.toLowerCase().trim(), within = (t: Thing) => !!t.day && t.day >= c.starts_on && t.day <= (c.ends_on ?? '9'), free = things.filter((t) => !items.some((i) => i[t.key] === t.id)), l = free.filter((t) => t.key === k && `${t.title} ${t.text} ${t.label}`.toLowerCase().includes(w)).sort((a, b) => +within(b) - +within(a) || b.day.localeCompare(a.day))
  const save = async () => { setBusy(true); try { await db.insertMany('chapter_items', free.filter((t) => on.includes(t.id)).map((t) => ({ chapter_id: c.id, [t.key]: t.id, day: t.day || today() })) as Insert<'chapter_items'>[]); close() } catch { setBusy(false) } }
  const none = { journal_entry_id: 'No journal entries to add yet.', memory_id: 'No memories to add yet.', quest_id: 'Finish a side quest and it can go here.', milestone_id: 'Tick off a goal milestone and it can go here.' }[k]
  return <Dialog title="Add pages" onClose={close} wide><div className="form"><Tabs label="Kind" value={k} onChange={setK} options={kinds.map(([a, b]) => [a, b])} /><input type="search" aria-label="Search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
    <ul className="pick-pages">{l.slice(0, 80).map((t) => <li key={t.id}><Tick on={on.includes(t.id)} label={t.title} onChange={(v) => setOn(v ? [...on, t.id] : on.filter((x) => x !== t.id))} /><span><b>{t.title}</b><small>{[t.day && fmtFull(t.day), t.key === 'milestone_id' && t.label, within(t) && 'during this chapter'].filter(Boolean).join(', ')}</small></span></li>)}</ul>{!l.length && <p className="muted">{w ? 'Nothing matches.' : none}</p>}
    <footer><Btn onClick={close}>Cancel</Btn><Btn kind="main" busy={busy} disabled={!on.length} onClick={() => void save()}>{on.length ? `Add ${on.length} to chapter` : 'Add to chapter'}</Btn></footer></div></Dialog>
}
