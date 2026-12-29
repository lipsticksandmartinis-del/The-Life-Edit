/** What the companion is doing right now, shared by the corner of the planner and the Focus Studio. */
import { useEffect } from 'react'
import { cheers } from '@/config/companion'
import { peek, saved } from '@/data/db'
import { tasksBetween } from '@/lib/recurrence'
import { today } from '@/lib/dates'
import { store } from '@/ui/store'
import type { Pose } from '@/ui/Buddy'
import { timer } from './timer'
export type Win = keyof typeof cheers
/** The latest thing that was finished, and when. */
export const win = store<{ kind: Win; at: number } | null>(null)
/** The day whose Plot Twist was opened through the companion. */
export const twistOpened = store('')
/** Works out what a saved record means. Only a change into "done" counts, so editing something finished stays quiet. */
export function winOf(t: string, was: Record<string, unknown> | undefined, now: Record<string, unknown>): Win | undefined {
  const done = now.status === 'done' && was?.status !== 'done'
  if (t === 'tasks' && done) { const d = today(), left = tasksBetween(peek('tasks'), peek('task_series'), d, d); return left.length > 1 && now.due_date === d && left.every((x) => x.status === 'done' || x.id === now.id) ? 'day' : 'task' }
  if (t === 'goals' && done) return 'goal'
  if (t === 'quests' && done) return 'quest'
  if (t === 'milestones' && now.done && !was?.done) return 'milestone'
  if (t === 'habit_logs' && !was) return 'habit'
  if (t === 'focus_sessions' && !was && now.kind === 'focus') return 'focus'
}
let off: ReturnType<typeof setTimeout> | undefined
/** Runs once in the shell. */
export function useWins() { useEffect(() => { const f = (t: string, was: Record<string, unknown> | undefined, now: Record<string, unknown>) => { const kind = winOf(t, was, now); if (!kind) return; win.set({ kind, at: Date.now() }); clearTimeout(off); off = setTimeout(() => win.set(null), 2600) }; saved.add(f); return () => { saved.delete(f); clearTimeout(off); win.set(null) } }, []) }
export function usePose(): Pose { const w = win.use(), t = timer.use(), h = new Date().getHours(); return w ? 'cheer' : t?.endsAt ? (t.kind === 'focus' ? 'work' : 'rest') : h >= 23 || h < 5 ? 'rest' : 'idle' }
