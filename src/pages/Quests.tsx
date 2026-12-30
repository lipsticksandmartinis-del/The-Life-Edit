import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { saveProfile, useProfile } from '@/auth/session'
import { archetype } from '@/config/archetypes'
import { library, themes } from '@/config/quests'
import { db, useRows } from '@/data/db'
import type { Row } from '@/data/types'
import { addDays, fmtFull, relDay, today } from '@/lib/dates'
import { Btn, Card, Dialog, Empty, IconBtn, Page, tint } from '@/ui/kit'
import { edit } from '@/ui/editor'
import { Peek } from '@/premium/Premium'
import { Pixel } from '@/ui/pixel'
import { toast } from '@/ui/toast'
import { useAdd, useOpen } from './Today'
type Q = Row<'quests'>
/** Ideas not yet taken or dismissed, starting with the ones that suit the chosen archetype. */
const arcQuests = (arc: string) => { const a = archetype(arc); return a?.quests.map((t, i) => ({ id: `${a.id}:${i}`, t })) ?? [] }
export function questsFor(arc: string, taken: Pick<Q, 'suggestion'>[]) { return [...arcQuests(arc), ...library].filter((q) => !taken.some((x) => x.suggestion === q.id)) }
const editQ = (row?: Q) => edit<'quests'>({ table: 'quests', noun: 'side quest', row, fields: [{ name: 'title', label: 'Quest', required: true }, { name: 'scheduled_on', label: 'When? (optional)', type: 'date', half: true }, ...(row?.status === 'done' ? [{ name: 'done_on', label: 'Done on', type: 'date' as const, half: true, required: true }, { name: 'reflection', label: 'What happened?', type: 'area' as const }] : [])] })
export const saveQuest = (title: string, suggestion: string) => db.insert('quests', { title, suggestion })
export const scheduleQuest = (title: string, suggestion: string, row?: Q) => edit<'quests'>({ table: 'quests', noun: 'side quest', row, defaults: { title, suggestion, scheduled_on: addDays(today(), 1) }, fields: [{ name: 'title', label: 'Quest', required: true }, { name: 'scheduled_on', label: 'When?', type: 'date', required: true }] })
const lib = new Map(library.map((q) => [q.id, q]))
export function Quests() {
  const p = useProfile(), all = useRows('quests'), [sp, set] = useSearchParams(), act = all.filter((q) => q.status === 'active').sort((a, b) => (a.scheduled_on ?? '9').localeCompare(b.scheduled_on ?? '9')), done = all.filter((q) => q.status === 'done').sort((a, b) => (b.done_on ?? '').localeCompare(a.done_on ?? '')), fin = act.find((q) => q.id === sp.get('done')), hidden = all.filter((q) => q.status === 'dismissed'), [theme, setTheme] = useState(''), [more, setMore] = useState(false); useAdd(() => editQ()); useOpen('quests', editQ)
  const away = (id: string) => hidden.some((q) => q.suggestion === id), mine = arcQuests(p.archetype).filter((q) => !all.some((x) => x.suggestion === q.id)), pool = library.filter((q) => (!theme || q.theme === theme) && !away(q.id)), shown = theme || more ? pool : pool.slice(0, 12)
  const drop = (q: { id: string; t: string }) => void db.insert('quests', { title: q.t, suggestion: q.id, status: 'dismissed' }).catch(() => {}), keep = (q: { id: string; t: string }) => void saveQuest(q.t, q.id).then(() => toast('Saved to your quests')).catch(() => {})
  return <Page title="Side Quests" note="Small adventures for an ordinary week. Completely optional; that is the point." tables={['quests']} action={<Btn kind="main" onClick={() => editQ()}><Plus size={16} />Quest</Btn>}>
    <Card shape="window" color="yellow" art="key" title="On the go">{act.length ? <ul className="rows quest-rows">{act.map((q) => { const l = lib.get(q.suggestion); return <li key={q.id} className="row between"><button type="button" className="row-btn" style={tint('yellow')} onClick={() => editQ(q)}><i className="rule" /><span><b>{q.title}</b><small>{q.scheduled_on ? relDay(q.scheduled_on) : 'Saved for whenever'}{l && `, ${l.time.toLowerCase()}`}</small></span></button><span className="row"><Btn className="sm" onClick={() => scheduleQuest(q.title, q.suggestion, { ...q, scheduled_on: q.scheduled_on ?? addDays(today(), 1) })}>{q.scheduled_on ? 'Move' : 'Schedule'}</Btn><Btn className="sm" kind="main" onClick={() => set({ done: q.id })}>Did it</Btn></span></li> })}</ul> : <Empty small art="key" title="Nothing saved yet" text="Save one from the library, or invent your own." />}</Card>
    <Peek place="quests" />
    {p.show_quest_ideas ? <>
      {mine.length > 0 && <Card shape="folder" color="pink" art="crown" title={`For ${archetype(p.archetype)!.title}`}><ul className="ideas-list">{mine.map((q) => <li key={q.id}><span>{q.t}</span><Btn className="sm" onClick={() => keep(q)}>Save</Btn><IconBtn className="sm" label={`Dismiss: ${q.t}`} onClick={() => drop(q)}><X size={14} /></IconBtn></li>)}</ul></Card>}
      <section className="lib" aria-labelledby="lib-h"><div className="lib-top"><h2 id="lib-h">The library</h2><Btn className="sm" onClick={() => void saveProfile(p, { show_quest_ideas: false }).catch(() => {})}>Hide ideas</Btn></div>
        <div className="lib-themes" role="group" aria-label="Theme"><button type="button" aria-pressed={!theme} onClick={() => setTheme('')}>All</button>{themes.map((t) => <button type="button" key={t.id} aria-pressed={theme === t.id} style={tint(t.color)} onClick={() => setTheme(t.id)}><Pixel name={t.art} size={15} />{t.name}</button>)}</div>
        <div className="lib-grid">{shown.map((q) => { const t = themes.find((x) => x.id === q.theme)!, has = act.some((x) => x.suggestion === q.id), did = done.some((x) => x.suggestion === q.id); return <article key={q.id} style={tint(t.color)}><small className="lib-theme"><Pixel name={t.art} size={16} />{t.name}</small><h3>{q.t}</h3><p>{q.d}</p><ul className="lib-facts"><li>{q.time}</li><li>{q.budget}</li><li>{q.place}</li></ul><footer>{has ? <b className="lib-on">On your list</b> : <><Btn className="sm" kind="main" onClick={() => keep(q)}>{did ? 'Do it again' : 'Save'}</Btn><Btn className="sm" onClick={() => scheduleQuest(q.t, q.id)}>Schedule</Btn>{did ? <b className="lib-on">Done before</b> : <IconBtn className="sm" label={`Dismiss: ${q.t}`} onClick={() => drop(q)}><X size={14} /></IconBtn>}</>}</footer></article> })}</div>
        {!pool.length && <p className="muted">You have dismissed all of these.</p>}
        <div className="row wrap">{!theme && !more && pool.length > shown.length && <Btn onClick={() => setMore(true)}>Show all {pool.length}</Btn>}{hidden.length > 0 && <button type="button" className="link small" onClick={() => void db.remove('quests', hidden.map((q) => q.id)).catch(() => {})}>Bring back {hidden.length} dismissed</button>}</div></section></>
      : <div className="row wrap"><p className="muted">Ideas are hidden here and on your home page.</p><Btn className="sm" onClick={() => void saveProfile(p, { show_quest_ideas: true }).catch(() => {})}>Show ideas</Btn></div>}
    {done.length > 0 && <Card color="milk" art="crown" title={`${done.length} completed`}><div className="badges">{done.map((q) => <button type="button" key={q.id} onClick={() => editQ(q)}><Pixel name="crown" size={24} /><b>{q.title}</b>{q.reflection && <span className="hand">{q.reflection}</span>}<small>{q.done_on && fmtFull(q.done_on)}{q.memory_id && ', in your museum'}</small></button>)}</div></Card>}
    {fin && <Done q={fin} close={() => set({})} />}</Page>
}
export function Done({ q, close }: { q: Q; close: () => void }) {
  const [r, setR] = useState(''), go = useNavigate(), save = async (mem: boolean) => { try { const m = mem ? await db.insert('memories', { caption: q.title, day: today(), reflection: r }) : null; await db.update('quests', q.id, { status: 'done', done_on: today(), reflection: r, memory_id: m?.id ?? null }); close(); if (m) void go(`/memoir/museum?open=${m.id}`) } catch { /* toast offers retry */ } }
  return <Dialog title="Quest complete" onClose={close}><div className="form"><p className="hand big">{q.title}</p><div className="field"><label htmlFor="qr">What happened? (optional)</label><textarea id="qr" rows={4} value={r} maxLength={5000} onChange={(e) => setR(e.target.value)} /></div><footer><Btn onClick={() => void save(true)}>Save and write the memory</Btn><Btn kind="main" onClick={() => void save(false)}>Save</Btn></footer></div></Dialog>
}
