import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { saveProfile, useProfile } from '@/auth/session'
import { archetype } from '@/config/archetypes'
import { questIdeas } from '@/config/prompts'
import { db, useRows } from '@/data/db'
import type { Row } from '@/data/types'
import { fmtFull, relDay, today } from '@/lib/dates'
import { Btn, Card, Dialog, Empty, IconBtn, Page, tint } from '@/ui/kit'
import { edit } from '@/ui/editor'
import { Pixel } from '@/ui/pixel'
import { useAdd } from './Today'
type Q = Row<'quests'>
/** Ideas not yet taken or dismissed, starting with the ones that suit the chosen character arc. */
export function questsFor(arc: string, taken: Pick<Q, 'suggestion'>[]) { const a = archetype(arc); return [...(a?.quests.map((t, i) => ({ id: `${a.id}:${i}`, t })) ?? []), ...questIdeas].filter((q) => !taken.some((x) => x.suggestion === q.id)) }
const editQ = (row?: Q) => edit<'quests'>({ table: 'quests', noun: 'side quest', row, fields: [{ name: 'title', label: 'Quest', required: true }, { name: 'scheduled_on', label: 'When? (optional)', type: 'date', half: true }, ...(row?.status === 'done' ? [{ name: 'done_on', label: 'Done on', type: 'date' as const, half: true, required: true }, { name: 'reflection', label: 'What happened?', type: 'area' as const }] : [])] })
export function Quests() {
  const p = useProfile(), all = useRows('quests'), [sp, set] = useSearchParams(), act = all.filter((q) => q.status === 'active').sort((a, b) => (a.scheduled_on ?? '9').localeCompare(b.scheduled_on ?? '9')), done = all.filter((q) => q.status === 'done').sort((a, b) => (b.done_on ?? '').localeCompare(a.done_on ?? '')), ideas = questsFor(p.archetype, all), fin = act.find((q) => q.id === sp.get('done')), hidden = all.filter((q) => q.status === 'dismissed'); useAdd(() => editQ())
  return <Page title="Side quests" note="Completely optional. That is the point." tables={['quests']} action={<Btn kind="main" onClick={() => editQ()}><Plus size={16} />Quest</Btn>}>
    <div className="cols-2"><Card shape="window" color="yellow" art="key" title="On the go">{act.length ? <ul className="rows">{act.map((q) => <li key={q.id} className="row between"><button type="button" className="row-btn" style={tint('yellow')} onClick={() => editQ(q)}><i className="rule" /><span><b>{q.title}</b><small>{q.scheduled_on ? relDay(q.scheduled_on) : 'Whenever'}</small></span></button><Btn className="sm" kind="main" onClick={() => set({ done: q.id })}>Did it</Btn></li>)}</ul> : <Empty small art="key" title="No quests accepted" text="Take one from the board, or invent your own." />}</Card>
      <Card shape="folder" color="pink" art="sparkle" title="Quest board" action={<Btn className="sm" onClick={() => void saveProfile(p, { show_quest_ideas: !p.show_quest_ideas }).catch(() => {})}>{p.show_quest_ideas ? 'Hide ideas' : 'Show ideas'}</Btn>}>{p.show_quest_ideas ? <ul className="ideas-list">{ideas.slice(0, 7).map((q) => <li key={q.id}><span>{q.t}</span><Btn className="sm" onClick={() => void db.insert('quests', { title: q.t, suggestion: q.id }).catch(() => {})}>Accept</Btn><IconBtn className="sm" label={`Dismiss: ${q.t}`} onClick={() => void db.insert('quests', { title: q.t, suggestion: q.id, status: 'dismissed' }).catch(() => {})}><X size={14} /></IconBtn></li>)}{!ideas.length && <li className="muted">You have been through them all.</li>}</ul> : <p className="muted small">Ideas are hidden here and on your home page.</p>}{hidden.length > 0 && p.show_quest_ideas && <button type="button" className="link small" onClick={() => void db.remove('quests', hidden.map((q) => q.id)).catch(() => {})}>Bring back {hidden.length} dismissed</button>}</Card></div>
    {done.length > 0 && <Card color="milk" art="crown" title={`${done.length} completed`}><div className="badges">{done.map((q) => <button type="button" key={q.id} onClick={() => editQ(q)}><Pixel name="crown" size={24} /><b>{q.title}</b>{q.reflection && <span className="hand">{q.reflection}</span>}<small>{q.done_on && fmtFull(q.done_on)}{q.memory_id && ', in your museum'}</small></button>)}</div></Card>}
    {fin && <Done q={fin} close={() => set({})} />}</Page>
}
function Done({ q, close }: { q: Q; close: () => void }) {
  const [r, setR] = useState(''), go = useNavigate(), save = async (mem: boolean) => { try { const m = mem ? await db.insert('memories', { caption: q.title, day: today(), reflection: r }) : null; await db.update('quests', q.id, { status: 'done', done_on: today(), reflection: r, memory_id: m?.id ?? null }); close(); if (m) void go(`/memoir/museum?open=${m.id}`) } catch { /* toast offers retry */ } }
  return <Dialog title="Quest complete" onClose={close}><div className="form"><p className="hand big">{q.title}</p><div className="field"><label htmlFor="qr">What happened?</label><textarea id="qr" rows={4} value={r} onChange={(e) => setR(e.target.value)} /></div><footer><Btn onClick={() => void save(true)}>Save and add photos</Btn><Btn kind="main" onClick={() => void save(false)}>Save</Btn></footer></div></Dialog>
}
