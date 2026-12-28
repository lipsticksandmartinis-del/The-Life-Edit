import { ArrowRight, CalendarArrowUp, Crown, Repeat } from 'lucide-react'
import type { ReactNode } from 'react'
import { useRows } from '@/data/db'
import { editTask, moveTask, setPriority, toggleTask, useTaskColor } from '@/data/tasks'
import type { Task } from '@/data/types'
import { addDays, fmtTime, relDay, today, type Day } from '@/lib/dates'
import { cx, IconBtn, Tick, tint } from '@/ui/kit'
import { toast } from '@/ui/toast'
export function TaskRow({ t, day, handle, showDay, bare }: { t: Task; day?: Day; handle?: ReactNode; showDay?: boolean; bare?: boolean }) {
  const color = useTaskColor()(t), project = useRows('projects').find((p) => p.id === t.project_id), cat = useRows('categories').find((c) => c.id === t.category_id), done = t.status === 'done', pri = useRows('daily_priorities').filter((p) => p.day === day), mine = pri.some((p) => p.task_id === t.id)
  const star = async () => { const slot = [1, 2, 3].find((s) => !pri.some((p) => p.slot === s)); if (!slot) { toast('Your top three is full. Swap one out first.'); return } await setPriority(t, day!, slot).catch(() => {}) }
  return <div className={cx('task', done && 'done')} style={tint(color)}>{handle}<Tick on={done} onChange={() => void toggleTask(t)} label={`${done ? 'Reopen' : 'Complete'} ${t.title}`} />
    <button type="button" className="task-main" onClick={() => editTask(t)}><span className="task-title">{t.title}</span><span className="task-meta">{showDay && t.due_date && <span>{relDay(t.due_date)}</span>}{t.due_time && <span>{fmtTime(t.due_time)}</span>}{t.series_id && <span aria-label="Repeats"><Repeat size={11} /></span>}{t.priority > 1 && <span className={cx('pri', t.priority === 3 && 'high')}>{t.priority === 3 ? 'High' : 'Medium'}</span>}{(project || cat) && <span className="dot-label"><i />{project?.name ?? cat?.name}</span>}</span></button>
    {!bare && !done && <span className="task-acts">{day && !mine && <IconBtn className="sm" label={`Make ${t.title} a top priority`} onClick={star}><Crown size={14} /></IconBtn>}{t.due_date && <IconBtn className="sm" label={`Move ${t.title} to ${t.due_date < today() ? 'today' : 'the next day'}`} onClick={() => void moveTask(t, t.due_date! < today() ? today() : addDays(t.due_date!, 1)).catch(() => {})}>{t.due_date < today() ? <CalendarArrowUp size={14} /> : <ArrowRight size={14} />}</IconBtn>}</span>}</div>
}
