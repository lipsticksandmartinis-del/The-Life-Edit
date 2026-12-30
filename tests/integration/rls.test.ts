/** Two real accounts against a real Supabase. Proves no table, function or file leaks between them. Needs `supabase start` and .env.local. */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import meta from '../../src/data/schema-meta.json'
const file = existsSync('.env.local') ? Object.fromEntries(readFileSync('.env.local', 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)])) : {}, env = { ...file, ...process.env } as Record<string, string>
const url = env.VITE_SUPABASE_URL, anonKey = env.VITE_SUPABASE_ANON_KEY, admin = env.SUPABASE_SERVICE_ROLE_KEY, local = /127\.0\.0\.1|localhost/.test(url ?? ''), opt = { auth: { persistSession: false } }
type T = { cols: string[]; fks: [string, string, string][] }; const tables = meta as unknown as Record<string, T>
const d = '2027-03-01'
/** The smallest valid row for each table; foreign keys are filled in from rows already made by the same owner. */
const base: Record<string, object> = {
  profiles: { preferred_name: 'x' }, premium_waitlist: { consent: 'Agreed in a test, word for word.' }, categories: { kind: 'task', name: 'c' }, media: { path: '' }, projects: { name: 'p' }, goals: { title: 'g' }, task_series: { title: 's', unit: 'day', starts_on: d }, tasks: { title: 't' }, daily_priorities: { day: d, slot: 1 }, time_blocks: { title: 'b', day: d, start_min: 1, end_min: 9 }, events: { title: 'e', all_day: true, starts_on: d, ends_on: d }, reminders: {}, habits: { name: 'h' }, habit_logs: { day: d }, habit_pauses: { from_day: d }, routine_items: { routine: 'morning', title: 'r' }, routine_logs: { day: d }, weekly_reviews: { week_start: d }, rituals: { ritual: 'bad-day', day: d }, chapters: { title: 'c' }, inspirations: { title: 'i', url: 'https://example.com/a' }, chapter_items: {}, achievements: { key: 'k' }, premium_events: { kind: 'click', place: 'home' }, focus_sessions: { day: d, started_at: `${d}T00:00:00Z`, seconds: 1, planned_seconds: 1 }, sticky_notes: { body: 'secret' }, ideas: { title: 'i' }, learning: { title: 'l' }, learning_resources: { title: 'r' }, milestones: { title: 'm' }, boards: {}, board_items: { kind: 'text' }, audits: { month: d }, audit_scores: { label: 'a', score: 5 }, transactions: { kind: 'expense', amount: 1, day: d }, budgets: { month: d, amount: 1 }, savings_goals: { name: 's', target: 1 }, savings_entries: { amount: 1, day: d }, subscriptions: { name: 's', amount: 1, anchor: d }, bills: { name: 'b', amount: 1, due_on: d }, wishlist: { name: 'w' }, no_buy: { title: 'n', starts_on: d, ends_on: d }, no_buy_logs: { day: d, kept: true }, finance_reflections: { month: d }, evidence: { title: 'e', day: d }, journal_entries: { body: 'secret', day: d }, letters: { written_on: d, opens_on: d }, wellbeing_days: { day: d }, weekly_checkins: { week_start: d }, quotes: { body: 'q' }, books: { title: 'b' }, reading_challenges: { year: 2027, target: 1 }, watchlist: { title: 'w' }, songs: { month: d, title: 's' }, experiences: { title: 'e' }, memories: { caption: 'm', day: d }, quests: { title: 'q' }, media_links: {}, sticker_placements: { surface: 's', sticker: 'bow', x: 1, y: 1 },
}
/** Tables where exactly one parent must be set, or where a parent brings a second required column. */
const only: Record<string, string[]> = { reminders: ['task_id'], milestones: ['goal_id'], chapter_items: ['chapter_id', 'memory_id'], media_links: ['media_id', 'journal_entry_id'], tasks: ['project_id', 'goal_id', 'category_id'] }
describe.skipIf(!url || !admin || !local)('two accounts', () => {
  let a: SupabaseClient, b: SupabaseClient, A = '', B = ''; const root = () => createClient(url, admin, opt), anon = () => createClient(url, anonKey, opt), rows: Record<string, Record<string, unknown>> = {}, mail: Record<string, string> = {}
  const user = async (n: string) => { const email = `rls-${n}-${crypto.randomUUID()}@example.com`, password = crypto.randomUUID(); const r = await root().auth.admin.createUser({ email, password, email_confirm: true }); if (r.error) throw r.error; const c = createClient(url, anonKey, opt), s = await c.auth.signInWithPassword({ email, password }); if (s.error) throw s.error; mail[r.data.user.id] = email; return [c, r.data.user.id] as const }
  const row = (t: string, from: typeof rows, uid: string) => { const r: Record<string, unknown> = { ...base[t] }; if (t === 'premium_waitlist') r.email = mail[uid]; if (t === 'media') r.path = `${uid}/${crypto.randomUUID()}.webp`; for (const [c, p] of tables[t].fks) if ((!only[t] || only[t].includes(c)) && from[p]) r[c] = from[p].id; return r }
  const order = () => { const out: string[] = [], seen = new Set<string>(), go = (t: string) => { if (seen.has(t)) return; seen.add(t); tables[t].fks.forEach(([, p]) => go(p)); out.push(t) }; Object.keys(tables).forEach(go); return out }
  beforeAll(async () => { [a, A] = await user('a'); [b, B] = await user('b'); for (const t of order()) { const own = row(t, rows, A), r = await (t === 'media' ? root().from(t).insert({ ...own, user_id: A }) : a.from(t).insert(own)).select().single(); if (r.error) throw new Error(`${t}: ${r.error.message}`); rows[t] = r.data } }, 40_000)
  afterAll(async () => { for (const id of [A, B]) if (id) await root().auth.admin.deleteUser(id).catch(() => {}) })
  it('covers every table in the schema', () => expect(Object.keys(base).sort()).toEqual(Object.keys(tables).sort()))
  it.each(Object.keys(tables))('%s is private', async (t) => {
    const id = rows[t].id as string
    expect((await a.from(t).select('id').eq('id', id)).data).toHaveLength(1)
    expect((await b.from(t).select('id')).data).toEqual([])
    const an = await anon().from(t).select('id'); expect(an.error?.code ?? 'no error').toBe('42501')
    expect((await b.from(t).update({ created_at: '2000-01-01T00:00:00Z' }).eq('id', id).select()).data ?? []).toEqual([])
    expect((await b.from(t).delete().eq('id', id).select()).data ?? []).toEqual([])
    const forged = await b.from(t).insert({ ...row(t, {}, A), ...Object.fromEntries(tables[t].fks.map(([c]) => [c, rows[t][c]])), user_id: A }); expect(forged.error?.code).toBe('42501')
    const given = await a.from(t).update({ user_id: B }).eq('id', id); expect(given.error).not.toBeNull()
    expect((await a.from(t).select('created_at').eq('id', id).single()).data?.created_at).toBe(rows[t].created_at)
  })
  it('refuses links to someone else’s records', async () => { for (const t of Object.keys(tables)) for (const [c, p] of tables[t].fks) { const r = await b.from(t).insert({ ...base[t], ...('day' in base[t] ? { day: '2027-03-02' } : {}), ...(t === 'audit_scores' ? { label: 'z' } : {}), ...(t === 'media' ? { path: `${B}/x.webp` } : {}), [c]: rows[p].id }); expect(['23503', '42501', ...(tables[t].fks.length > 1 ? ['23502', '23514'] : [])], `${t}.${c}: ${r.error?.message}`).toContain(r.error?.code) } })
  it('waitlist takes only your own address, once', async () => {
    // Premium notes hold short codes only, and the totals are for the owner's dashboard alone.
    for (const x of [{ kind: 'click', place: 'home', item: 'Dear diary, today' }, { kind: 'click', place: 'My tasks', item: '' }, { kind: 'note', place: 'home', item: '' }, { kind: 'click', place: 'home', item: 'x'.repeat(41) }]) expect((await b.from('premium_events').insert(x)).error?.code).toBe('23514')
    for (const c of [a, b, anon()]) expect((await c.from('premium_summary' as never).select()).error?.code).toBe('42501')
    expect((await b.from('premium_waitlist').insert({ ...base.premium_waitlist, email: 'someone.else@example.com' })).error?.code).toBe('42501'); expect((await b.from('premium_waitlist').insert({ ...base.premium_waitlist, email: mail[A] })).error?.code).toBe('42501')
    expect((await b.from('premium_waitlist').insert({ email: mail[B] })).error).not.toBeNull()
    expect((await b.from('premium_waitlist').insert({ ...base.premium_waitlist, email: mail[B] })).error).toBeNull(); expect((await b.from('premium_waitlist').insert({ ...base.premium_waitlist, email: mail[B] })).error?.code).toBe('23505'); expect((await b.from('premium_waitlist').update({ email: 'x@example.com' }).eq('user_id', B)).error?.code).toBe('42501')
    const moved = `moved-${mail[B]}`; expect((await root().auth.admin.updateUserById(B, { email: moved, email_confirm: true })).error).toBeNull(); expect((await b.from('premium_waitlist').select('email').single()).data?.email).toBe(moved); mail[B] = moved
  })
  it('keeps files private and inside the owner’s folder', async () => {
    const f = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' }), path = `${A}/one.webp`, up = (c: SupabaseClient, p: string, x = f) => c.storage.from('media').upload(p, x, { contentType: x.type })
    for (const c of [a, b, anon()]) expect((await up(c, `${A}/new.webp`)).error).not.toBeNull()
    expect((await a.from('media').insert({ path: `${A}/new.webp` })).error?.code).toBe('42501'); expect((await a.from('media').update({ alt: 'x' }).eq('user_id', A)).error?.code).toBe('42501'); expect((await a.storage.from('media').createSignedUploadUrl(`${A}/signed.webp`)).error).not.toBeNull()
    expect((await up(root(), path)).error).toBeNull(); expect((await up(a, path)).error).not.toBeNull(); expect((await a.storage.from('media').update(path, f)).error).not.toBeNull(); expect((await a.storage.from('media').move(path, `${A}/moved.webp`)).error).not.toBeNull(); expect((await a.storage.from('media').copy(path, `${A}/copy.webp`)).error).not.toBeNull()
    expect((await a.storage.from('media').download(path)).error).toBeNull(); expect((await b.storage.from('media').download(path)).error).not.toBeNull(); expect((await b.storage.from('media').createSignedUrl(path, 60)).error).not.toBeNull(); expect((await b.storage.from('media').list(A)).data).toEqual([])
    await b.storage.from('media').remove([path]); expect((await a.storage.from('media').download(path)).error).toBeNull(); expect((await fetch(`${url}/storage/v1/object/public/media/${path}`)).ok).toBe(false)
    await a.storage.from('media').remove([path]); expect((await a.storage.from('media').download(path)).error).not.toBeNull()
  })
  it('limits how much and what kind of text is kept', async () => {
    for (const [t, x] of [['sticky_notes', { body: 'x'.repeat(20_001) }], ['tasks', { title: 'x'.repeat(501) }], ['inspirations', { title: 'x', url: 'javascript:alert(1)' }], ['inspirations', { title: 'x', url: 'data:text/html,x' }], ['inspirations', { title: 'x', url: 'https://a.b', kind: 'virus' }], ['watchlist', { title: 'x', platforms: [{ name: 'Mine', url: 'javascript:alert(1)' }] }], ['watchlist', { title: 'x', platforms: { name: 'Mine' } }]] as const) expect((await b.from(t).insert(x)).error?.code, t).toBe('23514')
    expect((await b.from('watchlist').insert({ title: 'ok', platforms: [{ name: 'MUBI', url: 'https://mubi.com/x' }, { name: 'Mine', url: '' }] })).error).toBeNull()
  })
  it('tells a device what changed, for its own account only', async () => {
    const v = async (c: SupabaseClient) => (await c.rpc('what_changed')).data as Record<string, number>, a0 = await v(a), b0 = await v(b); await b.from('sticky_notes').insert({ body: 'tick' }); const a1 = await v(a), b1 = await v(b); expect(a1).toEqual(a0); expect(b1.sticky_notes).toBeGreaterThan(b0.sticky_notes ?? 0); expect((await anon().rpc('what_changed')).error).not.toBeNull()
  })
  it('stops one account from filling the database', async () => {
    const [c, C] = await user('c'); try { const big = 'x'.repeat(19_990); let code = ''; for (let i = 0; i < 20 && !code; i++) code = (await c.from('letters').insert(Array.from({ length: 100 }, () => ({ body: big, written_on: d, opens_on: d })))).error?.code ?? ''; expect(code).toBe('PT413'); expect((await c.from('letters').delete().eq('user_id', C)).error).toBeNull(); expect((await c.from('sticky_notes').insert({ body: 'room again' })).error).toBeNull() } finally { await root().auth.admin.deleteUser(C) }
  }, 40_000)
  it('deletes one account completely and leaves the other', async () => {
    await b.from('sticky_notes').insert({ body: 'mine' }); expect((await anon().rpc('delete_my_account')).error).not.toBeNull()
    expect((await a.rpc('delete_my_account')).error).toBeNull(); for (const t of Object.keys(tables)) expect((await root().from(t).select('id', { count: 'exact', head: true }).eq('user_id', A)).count, t).toBe(0)
    expect((await b.from('sticky_notes').select().eq('body', 'mine')).data).toHaveLength(1)
  })
})
