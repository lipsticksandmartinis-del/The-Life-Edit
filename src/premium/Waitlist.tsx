import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useSession } from '@/auth/session'
import { consent, premium } from '@/config/premium'
import { db, isPreview, load, useLoad, useRows } from '@/data/db'
import { fmtFull, toDay } from '@/lib/dates'
import { Btn } from '@/ui/kit'
import { Pixel } from '@/ui/pixel'
import { track } from './state'
/** Takes a name for the waitlist: one entry per account, always with that account's own address. */
export function Waitlist({ place }: { place: string }) {
  const s = useSession(), row = useRows('premium_waitlist')[0], { loading, error, retry } = useLoad(['premium_waitlist']), [busy, setBusy] = useState(false), [note, setNote] = useState(''), [fresh, setFresh] = useState(false), done = useRef<HTMLDivElement>(null), email = s.user?.email ?? ''
  useEffect(() => { if (fresh) done.current?.focus() }, [fresh])
  if (isPreview) return <div className="wait"><p><b>The waitlist needs an account.</b> This is a preview without one, so there is nothing to join from here.</p></div>
  if (loading) return <div className="wait" aria-busy="true"><p className="muted">One moment.</p></div>
  if (error) return <div className="wait"><p>The waitlist could not load.</p><Btn onClick={retry}>Try again</Btn></div>
  const join = async () => {
    setBusy(true); setNote('')
    try { await db.insert('premium_waitlist', { email, consent: consent(email) }, true); setFresh(true); track('join', place) } catch (e) {
      // Already joined from another tab or device: show the entry that exists.
      if ((e as { code?: string }).code === '23505') { await load('premium_waitlist').catch(() => {}); setFresh(true) } else setNote('That did not go through. Check your connection and try again.')
    }
    setBusy(false)
  }
  const leave = async () => { setNote(''); try { await db.remove('premium_waitlist', row.id); setFresh(false) } catch { /* toast offers retry */ } }
  if (row) return <div className="wait joined" ref={done} tabIndex={-1} role="status"><p className="wait-yes"><Pixel name="heart" size={26} /><b>{fresh ? 'You’re on the list!' : 'You’re already on the list.'}</b></p><p>We will write to <b>{row.email}</b> when Premium opens, and not about anything else. You agreed to this on {fmtFull(toDay(new Date(row.consented_at)))}.</p>
    <div className="field"><label htmlFor="excited">What are you most excited about? (optional)</label><select id="excited" value={row.interest} onChange={(e) => void db.update('premium_waitlist', row.id, { interest: e.target.value }).catch(() => {})}><option value="">Choose one</option>{premium.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></div><button type="button" className="link small" onClick={() => void leave()}>Leave the waitlist</button></div>
  return <div className="wait"><Btn kind="main" busy={busy} disabled={!email} onClick={() => void join()}>Join the Premium Waitlist</Btn><p className="small">{consent(email)} <Link to="/privacy">Privacy policy</Link></p>{note && <p className="err" role="alert">{note}</p>}</div>
}
