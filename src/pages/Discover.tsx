/** The two Home widgets that bring something new: Plot Twist, once a day, and the Monthly Edit. Anything you keep becomes an ordinary side quest. */
import { twistOpened } from '@/shell/companion-state'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useProfile } from '@/auth/session'
import cafe from '@/assets/rooms/corner-cafe.png'
import { drinks } from '@/config/studio'
import { usePose } from '@/shell/companion-state'
import { Buddy } from '@/ui/Buddy'
import { Cup } from '@/ui/Cup'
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
export function PlotTwist() {
  const t = today(), tw = twistFor(userId(), diff(t, '2027-01-01') + 100_000), sug = `twist:${tw.id}:${t}`, row = useRows('quests').find((q) => q.suggestion === sug), key = `tle:u:${userId()}:twist`, [seen, setSeen] = useState(() => local.get(key, '')), [fin, setFin] = useState<string | null>(null), told = twistOpened.use(), open = seen === t || told === t || !!row, finishing = useRows('quests').find((q) => q.id === fin && q.status === 'active')
  const did = async () => { try { setFin((row ?? (await saveQuest(tw.t, sug))).id) } catch { /* toast offers retry */ } }
  return <Card color="lilac" art="sparkle" title="Plot Twist" className="twist">
    {!open ? <button type="button" className="twist-shut" onClick={() => { local.set(key, t); setSeen(t) }}><Pixel name="key" size={38} /><b>Reveal today’s twist</b><small>One small surprise a day</small></button>
      : <div className="twist-open"><p className="hand big" role="status">{tw.t}</p>{row?.status === 'done' ? <p><b>Done.</b> <span className="muted">A new one arrives tomorrow.</span></p> : <>{row && <small className="muted">{row.scheduled_on ? relDay(row.scheduled_on) : 'Saved to your side quests'}</small>}<span className="row wrap"><Btn className="sm" kind="main" onClick={() => void did()}>I did it</Btn>{!row && <Btn className="sm" onClick={() => void saveQuest(tw.t, sug).catch(() => {})}>Save for later</Btn>}<Btn className="sm" onClick={() => scheduleQuest(tw.t, sug, row && { ...row, scheduled_on: row.scheduled_on ?? t })}>{row?.scheduled_on ? 'Move' : 'Schedule'}</Btn></span></>}</div>}
    <Hint place="plot-twist" item="plot-twist-extra-draws" name="More Plot Twists">Draw another twist, or choose what kind you like</Hint>
    {finishing && <Done q={finishing} close={() => setFin(null)} />}</Card>
}
/** The window of the Corner Café, as you left it: your drink on the table and your companion beside it. */
export function FocusDoor() {
  const p = useProfile(), pose = usePose(), drink = drinks.find((d) => d.id === p.studio?.drink) ?? drinks[0]
  return <Link to="/agenda/focus" className="card cafe-door"><span className="scene" aria-hidden="true"><img src={cafe} alt="" /><Cup d={drink} left={1} className="scene-cup" />{p.companion && p.buddy?.away !== today() && <Buddy pet={p.companion} wear={p.buddy?.wear} pose={pose} className="scene-pet" />}</span>
    <span className="cafe-sign"><small><Pixel name="cup" size={18} />Focus Studio</small><b>The Corner Café</b><span className="btn main sm">Take a seat</span></span></Link>
}
export function MonthlyEdit() {
  const t = today(), e = editionFor(t), quests = useRows('quests'), go = useNavigate(), now = e.month === t.slice(0, 7)
  const write = async (prompt: string) => { try { const r = await db.insert('journal_entries', { day: t, kind: 'prompt', prompt }); void go(`/memoir/journal?open=${r.id}`) } catch { /* toast offers retry */ } }
  return <Card color="blue" art="letter" title={now ? `The ${fmt(t, { month: 'long' })} Edit` : 'The Monthly Edit'} className="edition"><div className="ed"><div className="ed-top"><h3>{e.title}</h3><p>{e.note}</p></div>
    <ul className="ed-acts">{e.activities.map((a) => { const id = `edit:${e.month}:${a.id}`, q = quests.find((x) => x.suggestion === id); return <li key={a.id}><span><b>{a.t}</b><small>{a.d}</small></span>{q ? <Link to={q.status === 'active' ? `/memoir/quests?done=${q.id}` : '/memoir/quests'} className="small">{q.status === 'active' ? 'I did it' : 'Done'}</Link> : <Btn className="sm" aria-label={`Save: ${a.t}`} onClick={() => void saveQuest(a.t, id).then(() => toast('Saved to your quests')).catch(() => {})}>Save</Btn>}</li> })}</ul>
    <ul className="ed-asks">{e.prompts.map((x) => <li key={x}><span className="hand">{x}</span><Btn className="sm" aria-label={`Write about: ${x}`} onClick={() => void write(x)}>Write</Btn></li>)}</ul>
    <p className="ed-rest"><span className="soon">Coming soon</span><span>The full edition, with Premium: {e.rest.join(', ').toLowerCase()}.</span><Link to="/premium#monthly-edit" onClick={() => track('click', 'monthly-edit', 'monthly-edit')}>See more</Link></p></div></Card>
}
