import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { useProfile } from '@/auth/session'
import { brand } from '@/config/brand'
import { premium } from '@/config/premium'
import { Journal } from '@/journal/Journal'
import { Card } from '@/ui/kit'
import { Items, Rail, Rooms } from '@/premium/Premium'
import { Waitlist } from '@/premium/Waitlist'
import { Pixel } from '@/ui/pixel'
/** Advertises Premium and takes names. Nothing on this page unlocks, charges or limits anything. */
export function Premium() {
  const p = useProfile(), { hash } = useLocation()
  // Links from a section land on its own card.
  useEffect(() => { if (!hash) return; const t = setTimeout(() => document.getElementById(`p-${hash.slice(1)}`)?.scrollIntoView({ block: 'center' }), 60); return () => clearTimeout(t) }, [hash])
  return <div className="page premium">
    <header className="prem-hero"><div><p className="prem-tag"><Pixel name="sparkle" size={16} />Coming soon</p><h1>The next chapter of {brand.name}</h1><p className="prem-lede">Premium will bring new rooms to focus in, guided journeys and more ways to make your planner yours. We are still making it, and the waitlist hears first.</p><Waitlist place="page" /></div><div className="prem-journal" aria-hidden="true"><Journal look={p} still /></div></header>
    <h2 className="prem-h">What we are working on</h2>
    <div className="prem-grid">{premium.map((f) => <Card key={f.id} id={`p-${f.id}`} color={f.color} art={f.art} title={f.name} className={`prem-${f.id}`} action={<span className="soon">Coming soon</span>}><p>{f.text}</p>{f.id === 'focus' && <><Rooms place="page" /><p className="peek-note">Early sketches. New timers:</p></>}{f.id === 'companion' && <><Rail place="page" /><p className="peek-note">Early sketches. Also planned:</p></>}<Items place="page" feature={f.id} items={f.items} /></Card>)}</div>
    <Card color="milk" art="heart" title="Your planner stays free"><p>Planning, habits, goals, your journal, your vision board, sync and export are free, and stay that way. Premium adds to {brand.name}; it never takes away what you have already made. There is no price or date yet, and plans may change as we build.</p><p className="muted small">When you press something about Premium, we note which feature it was, with your account, so we know what to make first. The note never includes your journal, tasks or anything else you write. These notes are part of your data export and are deleted with your account.</p></Card>
  </div>
}
