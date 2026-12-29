/** The two Home widgets that bring something new: Plot Twist, once a day, and the Monthly Edit. Anything you keep becomes an ordinary side quest. */
import { twistOpened } from '@/shell/companion-state'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useProfile } from '@/auth/session'
import { withNew } from '@/config/widgets'
import { editionFor } from '@/config/monthly'
import { twistFor } from '@/config/quests'
import { db, useRows, userId } from '@/data/db'
import { diff, fmt, relDay, today } from '@/lib/dates'
import { Btn, Card } from '@/ui/kit'
import { Hint } from '@/premium/Premium'
import { track } from '@/premium/state'
import { Pixel } from '@/ui/pixel'
import { local } from '@/ui/store'
import { toast } from '@/ui/toast'
import { Done, saveQuest, scheduleQuest } from './Quests'
/** Today's twist: a button until it is opened, then the twist and what you can do with it. */
function Twist() {
  const t = today(), tw = twistFor(userId(), diff(t, '2027-01-01') + 100_000), sug = `twist:${tw.id}:${t}`, row = useRows('quests').find((q) => q.suggestion === sug), key = `tle:u:${userId()}:twist`, [seen, setSeen] = useState(() => local.get(key, '')), [fin, setFin] = useState<string | null>(null), told = twistOpened.use(), open = seen === t || told === t || !!row, finishing = useRows('quests').find((q) => q.id === fin && q.status === 'active')
  const did = async () => { try { setFin((row ?? (await saveQuest(tw.t, sug))).id) } catch { /* toast offers retry */ } }
  return <>{!open ? <button type="button" className="twist-shut" onClick={() => { local.set(key, t); setSeen(t) }}><Pixel name="key" size={38} /><b>Reveal today’s twist</b><small>One small surprise a day</small></button>
      : <div className="twist-open"><p className="hand big" role="status">{tw.t}</p>{row?.status === 'done' ? <p><b>Done.</b> <span className="muted">A new one arrives tomorrow.</span></p> : <>{row && <small className="muted">{row.scheduled_on ? relDay(row.scheduled_on) : 'Saved to your side quests'}</small>}<span className="row wrap"><Btn className="sm" kind="main" onClick={() => void did()}>I did it</Btn>{!row && <Btn className="sm" onClick={() => void saveQuest(tw.t, sug).catch(() => {})}>Save for later</Btn>}<Btn className="sm" onClick={() => scheduleQuest(tw.t, sug, row && { ...row, scheduled_on: row.scheduled_on ?? t })}>{row?.scheduled_on ? 'Move' : 'Schedule'}</Btn></span></>}</div>}
    {finishing && <Done q={finishing} close={() => setFin(null)} />}</>
}
export const PlotTwist = () => <Card color="lilac" art="sparkle" title="Plot Twist" className="twist"><Twist /><Hint place="plot-twist" item="plot-twist-extra-draws" name="More Plot Twists">Draw another twist, or choose what kind you like</Hint></Card>
/** The compact way in to the Focus Studio and the twist. If the full Plot Twist widget is on, the twist is not repeated here. */
export function Shortcuts() {
  const p = useProfile(), full = withNew(p.widgets).some((w) => w.id === 'twist' && w.on)
  return <Card color="lilac" art="key" title="Take a moment" className="twist cuts"><Link to="/agenda/focus" className="twist-shut"><Pixel name="cup" size={30} /><b>Focus Studio</b><small>A café, a timer, one thing</small></Link>{!full && <Twist />}</Card>
}
export function MonthlyEdit() {
  const t = today(), e = editionFor(t), quests = useRows('quests'), go = useNavigate(), now = e.month === t.slice(0, 7)
  const write = async (prompt: string) => { try { const r = await db.insert('journal_entries', { day: t, kind: 'prompt', prompt }); void go(`/memoir/journal?open=${r.id}`) } catch { /* toast offers retry */ } }
  return <Card color="blue" art="letter" title={now ? `The ${fmt(t, { month: 'long' })} Edit` : 'The Monthly Edit'} className="edition"><div className="ed"><div className="ed-top"><h3>{e.title}</h3><p>{e.note}</p></div>
    <ul className="ed-acts">{e.activities.map((a) => { const id = `edit:${e.month}:${a.id}`, q = quests.find((x) => x.suggestion === id); return <li key={a.id}><span><b>{a.t}</b><small>{a.d}</small></span>{q ? <Link to={q.status === 'active' ? `/memoir/quests?done=${q.id}` : '/memoir/quests'} className="small">{q.status === 'active' ? 'I did it' : 'Done'}</Link> : <Btn className="sm" aria-label={`Save: ${a.t}`} onClick={() => void saveQuest(a.t, id).then(() => toast('Saved to your quests')).catch(() => {})}>Save</Btn>}</li> })}</ul>
    <ul className="ed-asks">{e.prompts.map((x) => <li key={x}><span className="hand">{x}</span><Btn className="sm" aria-label={`Write about: ${x}`} onClick={() => void write(x)}>Write</Btn></li>)}</ul>
    <p className="ed-rest"><span className="soon">Coming soon</span><span>The full edition, with Premium: {e.rest.join(', ').toLowerCase()}.</span><Link to="/premium#monthly-edit" onClick={() => track('click', 'monthly-edit', 'monthly-edit')}>See more</Link></p></div></Card>
}
