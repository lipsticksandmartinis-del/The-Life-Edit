/** Watches the records already on this device and quietly keeps anything newly earned. It never loads extra data except the list of what was earned before. */
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { useProfile } from '@/auth/session'
import { achievements, CHALLENGE_POINTS } from '@/config/collection'
import { wardrobe } from '@/config/companion'
import { db, load, peek, queryClient } from '@/data/db'
import { due } from '@/lib/collection'
import { today } from '@/lib/dates'
import { toast } from '@/ui/toast'
export function Keeper() {
  const p = useProfile(), quiet = useRef(false), pet = useRef(false), go = useNavigate(), nav = useRef(go); useEffect(() => { quiet.current = !!p.collection?.quiet; pet.current = !!p.companion; nav.current = go })
  useEffect(() => {
    let timer = 0, busy = false, fails = 0, off = false, ready = false
    const check = async () => {
      if (off || busy || !ready || fails > 2) return; const keys = due(peek, today()); if (!keys.length) return; busy = true
      try {
        await db.insertMany('achievements', keys.map((key) => ({ key })), true); if (off || quiet.current) return
        const got = keys.map((k) => achievements.find((a) => a.id === k)), a = got.length === 1 ? got[0] : undefined, week = keys.length === 1 && !a
        toast({ text: a ? `${a.name}. ${a.charm ? 'A new charm is yours.' : pet.current && wardrobe.some((w) => w.earn === a.id) ? 'Something new for your companion to wear.' : 'Added to your collection.'}` : week ? `Weekly challenge done. ${CHALLENGE_POINTS} points.` : `${keys.length} things were added to your collection.`, art: a?.art ?? 'gem', action: { label: 'See it', run: () => nav.current('/personalize?tab=collection') } })
      } catch { fails++ /* another tab may have saved it first; the list is fetched again */ } finally { busy = false; soon() }
    }
    const soon = () => { clearTimeout(timer); timer = window.setTimeout(() => void check(), 900) }, stop = queryClient.getQueryCache().subscribe((e) => { if (e.type === 'updated' && e.action.type === 'success') soon() })
    void load('achievements').then(() => { ready = true; soon() }).catch(() => {})
    return () => { off = true; clearTimeout(timer); stop() }
  }, [p.id])
  return null
}
