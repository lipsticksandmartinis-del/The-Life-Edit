import { useEffect, useRef, useState } from 'react'
import { useProfile, useSession } from '@/auth/session'
import { brand } from '@/config/brand'
import { premium, rooms } from '@/config/premium'
import { db, isPreview, load, useLoad, useRows } from '@/data/db'
import { Journal } from '@/journal/Journal'
import { Btn, Card } from '@/ui/kit'
import { Pixel } from '@/ui/pixel'
/** Advertises Premium and takes names. Nothing on this page unlocks, charges or limits anything. */
export function Premium() {
  const p = useProfile()
  return <div className="page premium">
    <header className="prem-hero"><div><p className="prem-tag"><Pixel name="sparkle" size={16} />Coming soon</p><h1>The next chapter of {brand.name}</h1><p className="prem-lede">Premium will bring new rooms to focus in, guided journeys and more ways to make your planner yours. We are still making it, and the waitlist hears first.</p><Waitlist /></div><div className="prem-journal" aria-hidden="true"><Journal look={p} still /></div></header>
    <h2 className="prem-h">What we are working on</h2>
    <div className="prem-grid">{premium.map((f) => <Card key={f.id} color={f.color} art={f.art} title={f.name} className={`prem-${f.id}`} action={<span className="soon">Coming soon</span>}><p>{f.text}</p>{f.id === 'focus' && <ul className="rooms">{rooms.map(([n, c]) => <li key={n} style={{ backgroundImage: `linear-gradient(${c})` }}><span>{n}</span></li>)}</ul>}<ul className="prem-items">{f.items.map((x) => <li key={x}>{x}</li>)}</ul></Card>)}</div>
    <Card color="milk" art="heart" title="Your planner stays free"><p>Planning, habits, goals, your journal, your vision board, sync and export are free, and stay that way. Premium adds to {brand.name}; it never takes away what you have already made. There is no price or date yet, and plans may change as we build.</p></Card>
  </div>
}
function Waitlist() {
  const s = useSession(), row = useRows('premium_waitlist')[0], { loading, error, retry } = useLoad(['premium_waitlist']), [busy, setBusy] = useState(false), [note, setNote] = useState(''), [fresh, setFresh] = useState(false), done = useRef<HTMLDivElement>(null), email = s.user?.email ?? ''
  useEffect(() => { if (fresh) done.current?.focus() }, [fresh])
  if (isPreview) return <div className="wait"><p><b>The waitlist needs an account.</b> This is a preview without one, so there is nothing to join from here.</p></div>
  if (loading) return <div className="wait" aria-busy="true"><p className="muted">One moment.</p></div>
  if (error) return <div className="wait"><p>The waitlist could not load.</p><Btn onClick={retry}>Try again</Btn></div>
  const join = async () => {
    setBusy(true); setNote('')
    try { await db.insert('premium_waitlist', { email }, true); setFresh(true) } catch (e) {
      // Already joined from another tab or device: show the entry that exists.
      if ((e as { code?: string }).code === '23505') { await load('premium_waitlist').catch(() => {}); setFresh(true) } else setNote('That did not go through. Check your connection and try again.')
    }
    setBusy(false)
  }
  const leave = async () => { setNote(''); try { await db.remove('premium_waitlist', row.id); setFresh(false) } catch { /* toast offers retry */ } }
  if (row) return <div className="wait joined" ref={done} tabIndex={-1} role="status"><p className="wait-yes"><Pixel name="heart" size={26} /><b>{fresh ? 'You’re on the list!' : 'You’re already on the list.'}</b></p><p>We will write to <b>{row.email}</b> when Premium opens, and not about anything else.</p>
    <div className="field"><label htmlFor="excited">What are you most excited about? (optional)</label><select id="excited" value={row.interest} onChange={(e) => void db.update('premium_waitlist', row.id, { interest: e.target.value }).catch(() => {})}><option value="">Choose one</option>{premium.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></div><button type="button" className="link small" onClick={() => void leave()}>Leave the waitlist</button></div>
  return <div className="wait"><Btn kind="main" busy={busy} disabled={!email} onClick={() => void join()}>Join the Premium Waitlist</Btn><p className="small">We will save <b>{email}</b> and use it only to tell you when Premium opens. You can leave at any time.</p>{note && <p className="err" role="alert">{note}</p>}</div>
}
