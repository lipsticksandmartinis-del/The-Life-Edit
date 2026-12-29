import { ChevronDown, Home as HomeIcon, Menu, NotebookPen, Plus, Search as SearchIcon, Sun, Volume2, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { saveProfile, useProfile, useProfileEffects } from '@/auth/session'
import { brand } from '@/config/brand'
import { groupOf, nav, places, type NavItem } from '@/config/nav'
import { db, isPreview, useLoad } from '@/data/db'
import { celebrate, newEvent, newTask } from '@/data/tasks'
import { hush, playing } from '@/lib/ambience'
import { fmtLong, today } from '@/lib/dates'
import { MiniJournal } from '@/journal/Journal'
import { PremiumButton, PremiumWindow } from '@/premium/Premium'
import { track } from '@/premium/state'
import { Boundary, Btn, cx, IconBtn, tint } from '@/ui/kit'
import { Pixel, type Art } from '@/ui/pixel'
import { toast } from '@/ui/toast'
import { Deadlines, MiniCal, Upcoming } from './rail'
import { background } from '@/config/backgrounds'
import { Backdrop } from './Backdrop'
import { ReminderBell } from './Reminders'
import { Search, searchOpen } from './Search'
import { Keeper } from './Keeper'
import { clock, leftOf, timer, useTick, useTimerEngine } from './timer'

const railOn = ['/home', '/agenda/today', '/agenda/projects', '/agenda/habits', '/agenda/routines']
const Loading = () => <div className="skeleton" aria-busy="true"><i /><i /><i /></div>
export function Shell() {
  const p = useProfile(), loc = useLocation(), [menu, setMenu] = useState(false), main = useRef<HTMLElement>(null); useProfileEffects(); useTimerEngine(p); useEffect(() => hush, []); useLoad(['categories', 'media', 'reminders', 'tasks', 'task_series', 'events', 'projects', 'goals'])
  useEffect(() => { setMenu(false); window.scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchOpen.set(true) } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  const rail = railOn.includes(loc.pathname), back = background(p.background)
  return <div className={cx('shell', rail && 'with-rail', back.id && 'papered')}><Backdrop b={back} /><Keeper />
    <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <aside className={cx('side', menu && 'open')} aria-label="Notebooks"><div className="side-top"><Link to="/home" className="wordmark">{brand.name}</Link><IconBtn className="only-sm" label="Close menu" onClick={() => setMenu(false)}><X size={20} /></IconBtn></div><Nav /></aside>
    <div className="stage"><TopBar />{isPreview && <p className="preview-note">Preview mode. Your changes stay in this browser and are not backed up.</p>}
      <div className="stage-in"><main id="main" ref={main} tabIndex={-1}><SubNav path={loc.pathname} /><Boundary k={loc.pathname}><Suspense fallback={<Loading />}><Outlet /></Suspense></Boundary></main>{rail && <aside className="rail" aria-label="Calendar and upcoming"><MiniCal /><Upcoming /><Deadlines /></aside>}</div></div>
    <nav className="bottom" aria-label="Main"><NavLink to="/home"><HomeIcon size={20} />Home</NavLink><NavLink to="/agenda/today"><Sun size={20} />Today</NavLink><QuickAdd mobile /><NavLink to="/memoir/journal"><NotebookPen size={20} />Journal</NavLink><button type="button" aria-expanded={menu} onClick={() => setMenu(true)}><Menu size={20} />Menu</button></nav>
    <Search /><PremiumWindow /><Companion />
  </div>
}
function Nav() {
  const p = useProfile(), at = useLocation().pathname, toggle = (b: string) => void saveProfile(p, { nav_collapsed: p.nav_collapsed.includes(b) ? p.nav_collapsed.filter((x) => x !== b) : [...p.nav_collapsed, b] }).catch(() => {})
  return <nav className="nav"><NavLink to="/home" className="nav-home"><Pixel name="heart" size={18} />Home</NavLink>
    {nav.map((n, i) => { const b = p.notebooks[i], shut = p.nav_collapsed.includes(n.base); return <section key={n.base} style={tint(b.color)}><button type="button" className="nav-tab" aria-expanded={!shut} onClick={() => toggle(n.base)}><span>{b.name}</span><ChevronDown size={15} /></button>{!shut && <><ul>{n.items.filter((x) => !x.more).map((x) => <li key={x.to}><Item x={x} at={at} /></li>)}</ul><More items={n.items.filter((x) => x.more)} at={at} open={p.nav_collapsed.includes(`more-${n.base}`)} toggle={() => toggle(`more-${n.base}`)} /></>}</section> })}
    <div className="nav-places">{places.map((x) => <Item key={x.to} x={x} at={at} />)}</div></nav>
}
const Item = ({ x, at }: { x: NavItem; at: string }) => <NavLink to={x.to} onClick={x.to === '/premium' ? () => track('click', 'menu') : undefined} className={({ isActive }) => (isActive || x.group?.some(([to]) => to === at) ? 'active' : '')}><Pixel name={x.art} size={16} />{x.name}</NavLink>
/** Pages that are kept but not on show. Opens by itself when you are on one of them; the choice is remembered. */
function More({ items, at, open, toggle }: { items: NavItem[]; at: string; open: boolean; toggle: () => void }) {
  if (!items.length) return null
  const here = items.some((x) => x.to === at), on = open || here
  return <><button type="button" className="nav-more" aria-expanded={on} disabled={here} onClick={toggle}>More<ChevronDown size={14} /></button>{on && <ul>{items.map((x) => <li key={x.to}><Item x={x} at={at} /></li>)}</ul>}</>
}
/** Tabs between pages that share one link in the menu. */
function SubNav({ path }: { path: string }) { const g = groupOf(path); return g ? <nav className="tabs subnav" aria-label="In this section">{g.map(([to, name]) => <NavLink key={to} to={to} end>{name}</NavLink>)}</nav> : null }
function TopBar() {
  const p = useProfile(), sound = playing.use(), t = timer.use(), run = !!t && (t.endsAt != null || t.left < t.planned); useTick(!!t?.endsAt)
  return <header className="top"><button type="button" className="search-btn" onClick={() => searchOpen.set(true)}><SearchIcon size={16} /><span>Search your planner</span><kbd>Ctrl K</kbd></button><span className="top-date">{fmtLong(today())}</span>
    {run && <Link to="/agenda/focus" className="top-timer" aria-label="Open the Focus Studio"><Pixel name="clock" size={16} />{clock(leftOf(t))}</Link>}{sound && <IconBtn label="Turn the café sounds off" onClick={hush}><Volume2 size={18} /></IconBtn>}<ReminderBell /><PremiumButton /><QuickAdd /><Link to="/personalize" className="avatar" aria-label="Personalize your journal"><MiniJournal look={p} /></Link></header>
}
export async function newEntry(go: (to: string) => void, init: { kind?: string; prompt?: string; title?: string } = {}) { try { const e = await db.insert('journal_entries', { day: today(), ...init }); go(`/memoir/journal?open=${e.id}`) } catch { /* toast offers retry */ } }
function QuickAdd({ mobile }: { mobile?: boolean }) {
  const [open, setOpen] = useState(false), go = useNavigate(), box = useRef<HTMLDivElement>(null), [note, setNote] = useState('')
  useEffect(() => { if (!open) return; const f = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false) }; addEventListener('pointerdown', f); addEventListener('keydown', f); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', f) } }, [open])
  const dump = async () => { const title = note.trim(); if (!title) return; try { await db.insert('ideas', { title: title.slice(0, 500) }); setNote(''); setOpen(false); toast('Saved to your brain dump') } catch { /* toast offers retry */ } }
  const items: [string, Art, () => void][] = [['Task', 'pen', () => newTask()], ['Event', 'calendar', () => newEvent()], ['Journal entry', 'letter', () => void newEntry(go)], ['Expense', 'coin', () => void go('/blueprint/money?add=expense')], ['Memory', 'camera', () => void go('/memoir/museum?add=1')]]
  return <div className={cx('quick', mobile && 'mobile')} ref={box}><button type="button" className="quick-btn" aria-expanded={open} aria-label="Quick add" onClick={() => setOpen(!open)}><Plus size={mobile ? 24 : 17} />{!mobile && 'Add'}</button>
    {open && <div className="pop"><form onSubmit={(e) => { e.preventDefault(); void dump() }}><label className="vh" htmlFor={mobile ? 'dump-m' : 'dump'}>A quick thought</label><input id={mobile ? 'dump-m' : 'dump'} autoFocus placeholder="Drop a thought here" value={note} onChange={(e) => setNote(e.target.value)} /><Btn kind="main" className="sm" type="submit" disabled={!note.trim()}>Keep</Btn></form>{items.map(([n, a, f]) => <button type="button" key={n} onClick={() => { setOpen(false); f() }}><Pixel name={a} size={18} />{n}</button>)}</div>}</div>
}
/** Optional, small, and quiet: speaks only in answer to something, and never blocks anything. */
function Companion() {
  const p = useProfile(), n = celebrate.use(), [say, setSay] = useState(''), seen = useRef(-1)
  useEffect(() => { if (!p.companion) return; if (seen.current === -1 || seen.current === n) { seen.current = n; const h = new Date().getHours(); setSay(`${h < 12 ? 'Morning' : h < 18 ? 'Hello' : 'Evening'}, ${p.preferred_name || 'you'}.`) } else { seen.current = n; setSay(['One less thing.', 'Look at you go.', 'Ticked and gone.', 'Proud of you.', 'Lovely work.'][n % 5]) } const t = setTimeout(() => setSay(''), 3600); return () => clearTimeout(t) }, [n, p.companion])
  useEffect(() => { if (!p.companion || !p.companion_breaks) return; const i = setInterval(() => { if (!document.hidden) { setSay('Stretch break? Only if you fancy it.'); setTimeout(() => setSay(''), 8000) } }, 50 * 60_000); return () => clearInterval(i) }, [p.companion, p.companion_breaks])
  if (!p.companion) return null
  return <div className="companion"><AnimatePresence>{say && <motion.span role="status" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{say}</motion.span>}</AnimatePresence><motion.button type="button" key={n} aria-label={`Say hello to ${p.companion_name || 'your companion'}`} animate={n ? { y: [0, -16, 0, -7, 0] } : {}} transition={{ duration: 0.7 }} onClick={() => { setSay(`${p.companion_name || 'Your companion'} is happy to see you.`); setTimeout(() => setSay(''), 2600) }}><Pixel name={p.companion as Art} size={58} /></motion.button></div>
}
