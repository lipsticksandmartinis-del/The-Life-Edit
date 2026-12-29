import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { applyTheme } from '@/config/themes'
import { backend, db, explain, isPreview, load, queryClient, setUser, useRows } from '@/data/db'
import { clearPreview, PREVIEW_USER } from '@/data/preview'
import { supabase } from '@/data/supabase'
import type { Patch, Profile, User } from '@/data/types'
import { setLocale } from '@/lib/dates'
import { local } from '@/ui/store'
import { draft, starterCategories, starterRoutines, toProfile, type Draft } from './draft'

type State = { status: 'loading' | 'out' | 'new' | 'in' | 'error'; user: User | null; error?: string; recovering?: boolean }
const Ctx = createContext<State & { startPreview: () => Promise<void>; finish: () => Promise<void>; signOut: () => Promise<void>; retry: () => void }>(null as never)
export const useSession = () => useContext(Ctx)

/** Create the profile once, with the journal chosen before sign-up. Starter lists only follow a profile we created. */
async function createProfile(from: Draft) {
  try { await db.insert('profiles', toProfile(from), true) } catch (e) { if ((e as { code?: string }).code !== '23505') throw e; await queryClient.invalidateQueries(); await load('profiles'); return }
  await Promise.all([db.insertMany('categories', starterCategories(), true), db.insertMany('routine_items', starterRoutines(), true)]); draft.clear()
}
export function SessionProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>({ status: 'loading', user: null }), [tryN, setTry] = useState(0), busy = useRef<string | null>(null)
  const enter = async (user: User, meta?: { journal?: Draft }) => {
    if (busy.current === user.id) return; busy.current = user.id; setUser(user.id); setS((o) => ({ ...o, user, status: o.status === 'in' ? 'in' : 'loading' }))
    try {
      if (!(await load('profiles')).length) {
        const d = draft.get().done ? draft.get() : meta?.journal?.preferred_name ? { ...draft.get(), ...meta.journal, done: true } : null
        if (!d) { setS((o) => ({ ...o, user, status: 'new' })); return }
        await createProfile(d)
      } else draft.clear()
      setS((o) => ({ ...o, user, status: 'in' }))
    } catch (e) { busy.current = null; setS((o) => ({ ...o, user, status: 'error', error: explain(e) })) }
  }
  const leave = () => { busy.current = null; setUser(''); setS({ status: 'out', user: null }) }
  useEffect(() => {
    if (!supabase) { if (local.get('tle:preview', false)) void enter(PREVIEW_USER); else leave(); return }
    const { data } = supabase.auth.onAuthStateChange((ev, session) => {
      if (ev === 'PASSWORD_RECOVERY') setS((o) => ({ ...o, recovering: true }))
      if (ev === 'USER_UPDATED') setS((o) => ({ ...o, recovering: false, user: session ? { id: session.user.id, email: session.user.email ?? '' } : o.user }))
      // Leave the auth lock before querying, as the Supabase client requires.
      setTimeout(() => { if (session) void enter({ id: session.user.id, email: session.user.email ?? '' }, session.user.user_metadata as { journal?: Draft }); else leave() }, 0)
    })
    return () => data.subscription.unsubscribe()
  }, [tryN])
  const value = useMemo(() => ({
    ...s,
    startPreview: async () => { local.set('tle:preview', true); await enter(PREVIEW_USER) },
    finish: async () => { await createProfile({ ...draft.get(), done: true }); setS((o) => ({ ...o, status: 'in' })) },
    signOut: async () => { local.clearPrefix('tle:u:'); if (supabase) await supabase.auth.signOut({ scope: 'local' }); else { local.del('tle:preview'); await clearPreview() } leave() },
    retry: () => { busy.current = null; setS({ status: 'loading', user: null }); setTry((n) => n + 1) },
  }), [s])
  return <Ctx value={value}>{children}</Ctx>
}
const fallback = { ...toProfileSafe(), id: '', user_id: '', created_at: '', updated_at: '' }
function toProfileSafe() { return { ...toProfile(draft.get()), manifesto: '', theme: 'dollhouse', background: '', nav_collapsed: [], day_starts_at: 7, reminders_on: true, browser_notifications: false, default_reminder: 10, focus_minutes: 25, short_break: 5, long_break: 15, long_every: 4, companion: '', companion_name: '', companion_breaks: false, show_quest_ideas: true, studio: {}, collection: {}, premium: {}, buddy: {} } }
export function useProfile(): Profile { return (useRows('profiles')[0] ?? fallback) as unknown as Profile }
export const saveProfile = (p: Profile, patch: Partial<Profile>) => db.update('profiles', p.id, patch as unknown as Patch<'profiles'>)
/** Keeps theme and date formats in step with the profile. */
export function useProfileEffects() { const p = useProfile(); setLocale(p.locale, p.hour12); useEffect(() => applyTheme(p.theme), [p.theme]) }

/** Everything goes: photographs first (only the owner may), then the account row, which cascades to every table. */
export async function deleteAccount() {
  const media = await load('media'); for (let i = 0; i < media.length; i += 100) await backend.removeFiles(media.slice(i, i + 100).map((m) => m.path))
  if (isPreview) return
  const { error } = await supabase!.rpc('delete_my_account'); if (error) throw error
}
