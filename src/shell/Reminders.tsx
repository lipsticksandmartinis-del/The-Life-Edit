import { Bell, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useProfile } from '@/auth/session'
import { db, useRows } from '@/data/db'
import { fmtTime, relDay, today, toDay, lowDay } from '@/lib/dates'
import { reminders, type Due } from '@/lib/events'
import { IconBtn } from '@/ui/kit'
import { toast } from '@/ui/toast'
import { notify, useTick } from './timer'
export function useReminders() {
  const r = useRows('reminders'), t = useRows('tasks'), s = useRows('task_series'), e = useRows('events'); useTick(true, 15_000); const now = new Date(), min = Math.floor(+now / 15_000)
  return useMemo(() => reminders(r, t, s, e, now, today()), [r, t, s, e, min])
}
const line = (d: Due) => `${relDay(d.day)}, ${fmtTime(d.when.getHours() * 60 + d.when.getMinutes())}`
export function ReminderBell() {
  const p = useProfile(), all = useReminders(), [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null), now = Date.now(), sent = useRef(new Set<string>())
  const due = all.filter((d) => +d.fire <= now && !d.dismissed), soon = all.filter((d) => +d.fire > now && !d.dismissed).slice(0, 6)
  useEffect(() => { if (!p.reminders_on) return; for (const d of due) if (!d.notified && !sent.current.has(d.key)) { sent.current.add(d.key); toast({ text: `${d.title}. ${line(d)}`, art: 'clock' }); if (p.browser_notifications) notify(d.title, line(d)); void db.update('reminders', d.id, { notified_for: d.day }, true).catch(() => {}) } })
  useEffect(() => { if (!open) return; const f = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false) }; addEventListener('pointerdown', f); addEventListener('keydown', f); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', f) } }, [open])
  if (!p.reminders_on) return null
  return <div className="bell" ref={box}><IconBtn label={due.length ? `Reminders, ${due.length} due` : 'Reminders'} aria-expanded={open} onClick={() => setOpen(!open)}><Bell size={18} />{due.length > 0 && <i>{due.length}</i>}</IconBtn>
    {open && <div className="pop"><h3>Due now</h3>{due.length ? due.map((d) => <div className="pop-row" key={d.key}><span><b>{d.title}</b><small>{line(d)}</small></span><IconBtn className="sm" label={`Dismiss ${d.title}`} onClick={() => void db.update('reminders', d.id, { dismissed_for: d.day }).catch(() => {})}><X size={14} /></IconBtn></div>) : <p className="muted small">Nothing waiting.</p>}<h3>Coming up</h3>{soon.length ? soon.map((d) => <div className="pop-row" key={d.key}><span><b>{d.title}</b><small>Reminds {lowDay(relDay(toDay(d.fire)))} at {fmtTime(d.fire.getHours() * 60 + d.fire.getMinutes())}</small></span></div>) : <p className="muted small">Add a reminder to any task or event.</p>}<p className="muted small">Reminders appear while the planner is open in a tab.</p></div>}</div>
}
