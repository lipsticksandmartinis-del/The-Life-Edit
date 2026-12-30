import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { applyTheme } from '@/config/themes'
import { backend, db, explain, isPreview, load, queryClient, setUser, startSync, useRows, userId } from '@/data/db'
import { clearPreview, PREVIEW_USER } from '@/data/preview'
import { sendDrafts } from '@/data/drafts'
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
      await startSync()
      if (!(await load('profiles')).length) {
        const d = draft.get().done ? draft.get() : meta?.journal?.preferred_name ? { ...draft.get(), ...meta.journal, done: true } : null
        if (!d) { setS((o) => ({ ...o, user, status: 'new' })); return }
        await createProfile(d)
        // The journal travelled with the sign-up. It is in the planner now, so the copy kept with the login goes.
        if (meta?.journal) void supabase?.auth.updateUser({ data: { journal: null } }).catch(() => {})
      } else draft.clear()
      setS((o) => ({ ...o, user, status: 'in' })); void sendDrafts()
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

/** Proves it is really them: a fresh sign-in with the same address. The server checks for one before an account can be closed. */
export async function confirmPassword(email: string, password: string, captchaToken?: string) { const { error } = await supabase!.auth.signInWithPassword({ email, password, options: { captchaToken } }); if (error) throw error }
/** The account goes first, with every record in it. Then the photo files, while this sign-in is still valid. So a failure half way never costs someone their photos and leaves the account open.
 *  Returns how many files are still there; the owner's cleanup removes those. */
export async function deleteAccount(): Promise<number> {
  if (isPreview) return 0
  const id = userId(), known = (await load('media')).map((m) => m.path), folder = await backend.files(id).catch(() => [] as string[]), paths = [...new Set([...known, ...folder])]
  const { error } = await supabase!.rpc('delete_my_account'); if (error) throw error
  let left = paths
  for (let i = 0; i < 3 && left.length; i++) { for (let k = 0; k < left.length; k += 100) await backend.removeFiles(left.slice(k, k + 100)).catch(() => {}); left = await backend.files(id).catch(() => left) }
  return left.length
}
