/** The pieces that make Premium visible: the button in the top bar, the Home banner, the previews inside sections, and one waitlist window they all open. */
import { ChevronDown, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { saveProfile, useProfile } from '@/auth/session'
import { code, peeks, premium, rooms, type Place } from '@/config/premium'
import { planned } from '@/config/companion'
import { cx, Dialog, IconBtn } from '@/ui/kit'
import { Buddy } from '@/ui/Buddy'
import { Pixel } from '@/ui/pixel'
import { today } from '@/lib/dates'
import { ask, asking, bannerHidden, track, VISITS, useWaitlist } from './state'
import { Waitlist } from './Waitlist'
const Soon = () => <span className="soon">Coming soon</span>
export const PremiumButton = () => <Link to="/premium" className="prem-btn" aria-label="Premium, coming soon" onClick={() => track('click', 'top-bar')}><Pixel name="sparkle" size={16} /><span>Premium</span></Link>
/** The button that asks for a place on the list, or says you have one. */
function Join({ place, item, quiet }: { place: string; item?: string; quiet?: boolean }) {
  const { joined, known } = useWaitlist(); if (!known) return null
  return joined ? <span className="prem-in"><Pixel name="heart" size={15} />You’re on the list</span> : <button type="button" className={cx('prem-cta', quiet && 'quiet')} onClick={() => ask(place, item)}>Join the waitlist</button>
}
export function PremiumBanner() {
  const p = useProfile(), { joined, known } = useWaitlist(), [due] = useState((p.premium?.visits ?? 0) >= VISITS); if (!due || !known || joined || bannerHidden(p)) return null
  return <section className="prem-banner" aria-label="Premium is coming soon"><div className="prem-strip" aria-hidden="true">{rooms.slice(1, 3).map((r) => <img key={r.id} src={r.art} alt="" />)}</div>
    <div className="prem-words"><h2>Premium is on its way <Soon /></h2><p>New rooms to focus in, guided journeys and a bigger wardrobe for your journal.</p></div>
    <div className="prem-acts"><Join place="home" /><Link to="/premium" onClick={() => track('click', 'home')}>See what’s coming</Link></div><IconBtn className="sm" label="Hide this for a month" onClick={() => void saveProfile(p, { premium: { ...p.premium, hid: today() } }).catch(() => {})}><X size={15} /></IconBtn></section>
}
export const Rooms = ({ place }: { place: string }) => <ul className="rooms">{rooms.map((r) => <li key={r.id}><button type="button" aria-label={`${r.name}, coming soon`} onClick={() => ask(place, r.id, r.name)}><img src={r.art} alt="" /><b>{r.name}</b></button></li>)}</ul>
/** Planned outfits, tried on by your own companion so you can see them, not wear them. */
export function Rail({ place }: { place: string }) { const pet = useProfile().companion || 'cat'; return <ul className="rooms outfits">{planned.map((w) => <li key={w.id}><button type="button" aria-label={`${w.name}, coming soon`} onClick={() => ask(place, `outfit-${w.id}`, w.name)}><span className="outfit"><Buddy pet={pet} wear={[w.id]} preview /></span><b>{w.name}<small>{w.group}</small></b></button></li>)}</ul> }
export const Items = ({ place, feature, items }: { place: string; feature: string; items: string[] }) => <ul className="prem-items">{items.map((x) => <li key={x}><button type="button" aria-label={`${x}, coming soon`} onClick={() => ask(place, code(feature, x), x)}>{x}</button></li>)}</ul>
/** What is planned for the section you are in: one line, until you open it. Nothing pretends to work already. */
export function Peek({ place }: { place: Place }) {
  const k = peeks[place], f = premium.find((x) => x.id === k.feature)!, told = useRef(false)
  return <details className="peek" onToggle={(e) => { if (e.currentTarget.open && !told.current) { told.current = true; track('interest', place, k.feature) } }}><summary><span className="peek-art"><Pixel name={f.art} size={20} /></span><h2>{k.title}</h2><Soon /><ChevronDown size={17} aria-hidden="true" /></summary><p>{k.text}</p>
    {place === 'focus' && <><Rooms place={place} /><p className="peek-note">Early sketches. New timers:</p></>}{place === 'companion' && <><Rail place={place} /><p className="peek-note">Early sketches. Also planned:</p></>}<Items place={place} feature={k.feature} items={k.items} />
    <footer><Join place={place} item={k.feature} /><Link to={`/premium#${k.feature}`} onClick={() => track('click', place, k.feature)}>See everything planned</Link></footer></details>
}
/** One line, for places where a whole preview would be in the way. */
export const Hint = ({ place, item, name, children }: { place: Place; item: string; name: string; children: string }) => <button type="button" className="prem-hint" onClick={() => ask(place, item, name)}><Pixel name="sparkle" size={14} /><span>{children}</span><Soon /></button>
/** Lives in the shell. It only opens when something about Premium was pressed. */
export function PremiumWindow() {
  const p = useProfile(), at = useLocation().pathname, a = asking.use(), { joined } = useWaitlist()
  useEffect(() => { asking.set(null) }, [at])
  if (!a) return null
  const close = () => asking.set(null), room = rooms.find((r) => r.id === a.item), outfit = planned.find((w) => `outfit-${w.id}` === a.item)
  return <Dialog title="Coming soon" onClose={close}><div className="prem-window"><div className="prem-strip" aria-hidden="true">{outfit ? <span className="outfit one"><Buddy pet={p.companion || 'cat'} wear={[outfit.id]} preview /></span> : (room ? [room] : rooms.slice(0, 3)).map((r) => <img key={r.id} src={r.art} alt="" className={room && 'one'} />)}</div>
    <h3>{a.name ? a.name : 'Premium is on its way'}</h3><p>{a.name ? 'This is planned for Premium and is not ready yet. Join the waitlist and you will be the first to know.' : 'We are making new rooms to focus in, guided journeys and more ways to dress your journal. Everything you use today stays free.'}</p>
    <Waitlist place={a.place} /><footer><button type="button" className="link" onClick={close}>{joined ? 'Close' : 'Maybe later'}</button><Link to="/premium" onClick={() => track('click', a.place)}>See everything planned</Link></footer></div></Dialog>
}
