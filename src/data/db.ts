/** The single door to stored data: cached reads, optimistic writes, rollback and retry. */
import { QueryClient, useQueries, useQuery } from '@tanstack/react-query'
import { toast } from '@/ui/toast'
import { outbox, unreachable, withPending, type Op } from './outbox'
import { supabase, supabaseBackend } from './supabase'
import { previewBackend } from './preview'
import { meta, tableNames, withDefaults, type Insert, type Patch, type Row, type Table } from './types'

export const backend = supabase ? supabaseBackend(supabase) : previewBackend()
export const isPreview = backend.mode === 'preview'
export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, gcTime: Infinity, retry: 2, refetchOnWindowFocus: false, refetchOnReconnect: false } } })
let uid = '', box = outbox('')
export const setUser = (id: string) => { if (id !== uid) { queryClient.clear(); uid = id; known = null; read.clear(); box = outbox(id); if (id && !isPreview) void flush() } }
export const userId = () => uid
const key = (t: Table) => ['rows', uid, t] as const
const q = <T extends Table>(t: T) => ({ queryKey: key(t), queryFn: () => fetchRows(t), enabled: !!uid })
const none: never[] = []

/** The newest server time seen per table. A table read before only asks for what changed since, unless something was deleted elsewhere. */
const read = new Map<Table, number>()
async function fetchRows<T extends Table>(t: T): Promise<Row<T>[]> {
  if (isPreview) return backend.list(t)
  type Any = { id: string; created_at: string; updated_at: string }
  const old = peek(t) as unknown as Any[], at = read.get(t); let rows: Any[] | undefined, got: Any[] = []
  if (at && old.length > 40) { const d = await backend.since(t, new Date(at - 30_000).toISOString()); got = d.rows as unknown as Any[]; const m = new Map(old.map((r) => [r.id, r])); for (const r of got) m.set(r.id, r); if (got.length < 1000 && m.size === d.count) rows = [...m.values()].sort((a, b) => a.created_at.localeCompare(b.created_at)) }
  rows ??= got = (await backend.list(t)) as unknown as Any[]
  read.set(t, got.reduce((n, r) => Math.max(n, Date.parse(r.updated_at)), at ?? 0)); return withPending(box.list(), t, rows as unknown as Row<T>[], uid)
}
/** How often each table had changed when this device last looked, plus its own changes since. Null until the first answer. */
let known: Record<string, number> | null = null, asked = 0
const wrote = (t: Table) => { if (known) known[t] = (known[t] ?? 0) + 1 }
export async function startSync() { if (isPreview) return; try { known = { ...(await backend.versions()) } } catch { known = null } asked = Date.now() }
/** One small request that says which tables changed on another device; only those are read again. */
export async function checkSync(gap = 5000) {
  if (isPreview || !uid || Date.now() - asked < gap) return; asked = Date.now(); const who = uid
  try { const now = await backend.versions(), was = known; if (who !== uid) return; known = { ...now }; for (const t of tableNames) if (!was || (now[t] ?? 0) !== (was[t] ?? 0)) void queryClient.invalidateQueries({ queryKey: key(t) }) }
  catch { known = null; void queryClient.invalidateQueries({ predicate: (x) => x.queryKey[0] === 'rows' && Date.now() - x.state.dataUpdatedAt > 60_000 }) }
}

export function useRows<T extends Table>(t: T): Row<T>[] { return (useQuery(q(t)).data as Row<T>[] | undefined) ?? none }
/** True while any of the tables is still loading for the first time; error lets pages offer a retry. */
export function useLoad(tables: Table[]) {
  const rs = useQueries({ queries: tables.map((t) => q(t)) })
  return { loading: rs.some((r) => r.isPending && !r.isError), error: rs.some((r) => r.isError && !r.data), retry: () => rs.forEach((r) => { if (r.isError) void r.refetch() }) }
}
export const peek = <T extends Table>(t: T) => (queryClient.getQueryData(key(t)) as Row<T>[] | undefined) ?? []
export const load = <T extends Table>(t: T) => queryClient.fetchQuery(q(t)) as Promise<Row<T>[]>
const put = <T extends Table>(t: T, f: (rows: Row<T>[]) => Row<T>[]) => queryClient.setQueryData(key(t), (old: Row<T>[] | undefined) => (old ? f(old) : old))

export function explain(e: unknown) {
  const m = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e), c = (e as { code?: string })?.code
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 'You are offline.'
  if (/fetch|network|load failed/i.test(m)) return 'The server could not be reached.'
  if (c === '23505') return 'That already exists.'
  if (c === 'gone') return m
  if (c === '23514' || c === '22001') return 'One of the values is out of range.'
  if (c === 'PT413') return 'Your planner is full. Delete something you no longer need, then try again.'
  if (c === 'PT429') return 'That was a lot of changes at once. Wait a minute.'
  if (/jwt|not authenticated/i.test(m) || c === '42501') return 'Your session has ended. Log in again.'
  return 'Something went wrong while saving.'
}
/** Kept on this device for now; the change stays visible and is sent when the connection is back. */
const HELD = Symbol('held')
/** Audits hand their id to other records straight away, so they need the server's answer. */
const direct = new Set<Table>(['audits', 'media'])
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
async function send(o: Op, again: boolean): Promise<unknown> {
  let r: unknown
  if (o.v === 'insert') r = await backend.insert(o.t, o.rows as never).catch((e: unknown) => { if (again && /_pkey"/.test((e as Error).message)) return o.rows; throw e }) // the first try did arrive
  else if (o.v === 'update') r = await backend.update(o.t, o.id, o.patch as never).catch((e: unknown) => { if ((e as { code?: string }).code === 'PGRST116') throw Object.assign(new Error('This was deleted on another device.'), { status: 404, code: 'gone' }); throw e })
  else if (o.v === 'upsert') r = await backend.upsert(o.t, o.row as never, o.on)
  else r = await backend.remove(o.t, o.ids)
  wrote(o.t); return r
}
async function deliver<R>(o: Op, quiet?: boolean): Promise<R | typeof HELD> {
  if (isPreview || quiet || direct.has(o.t)) return (await send(o, false)) as R
  const noted = box.add(o), mine = box
  if (noted && mine.held()) { mine.hold(o.k); void flush(); return HELD }
  for (let i = 0; ; i++) try { const r = await send(o, i > 0); mine.drop(o.k); return r as R } catch (e) {
    if (!unreachable(e)) { mine.drop(o.k); throw e }
    if (i || !navigator.onLine) { if (noted && mine.hold(o.k)) return HELD; throw e }
    await wait(600)
  }
}
let flushing = false
/** Sends what is waiting, oldest first. Stops at the first sign that the server still cannot be reached. */
export async function flush() {
  if (flushing || isPreview || !uid || !navigator.onLine) return; const mine = box, who = uid, touched = new Set<Table>(); let refused = ''
  if (!mine.list().length) return; flushing = true
  const run = async () => { for (;;) {
    const o = mine.list().find((x) => x.held || Date.now() - x.at > 15_000); if (!o || who !== uid) return
    try { await send(o, true); mine.drop(o.k); touched.add(o.t) } catch (e) { if (unreachable(e)) { mine.hold(o.k); return } mine.drop(o.k); touched.add(o.t); refused = explain(e) }
  } }
  try { await (navigator.locks ? navigator.locks.request(`tle-outbox-${who}`, run) : run()) } catch { /* tried again shortly */ } finally { flushing = false }
  if (who !== uid) return; for (const t of touched) void queryClient.invalidateQueries({ queryKey: key(t) })
  if (refused) toast({ text: `${refused} A change made earlier could not be saved.`, tone: 'bad' })
}
/** Run a write. No connection: keep the change and send it later. Refused by the server: undo it and offer to try again. */
async function attempt<R>(o: Omit<Op, 'k' | 'at'>, optimistic: () => void, settle: (r: R) => void, instead: () => R, quiet?: boolean): Promise<R> {
  const t = o.t; await queryClient.cancelQueries({ queryKey: key(t) })
  const before = tableNames.map((n) => [n, queryClient.getQueryData(key(n))] as const); optimistic()
  try { const r = await deliver<R>({ ...o, k: crypto.randomUUID(), at: Date.now() } as Op, quiet); if (r === HELD) return instead(); settle(r as R); return r as R } catch (e) {
    for (const [n, d] of before) if (n === t || meta[n].fks.some((f) => f[1] === t)) queryClient.setQueryData(key(n), d)
    void queryClient.invalidateQueries({ queryKey: key(t) })
    if (!quiet) toast({ text: `${explain(e)} Your last change was not saved.`, tone: 'bad', action: { label: 'Try again', run: () => { void attempt(o, optimistic, settle, instead).catch(() => {}) } } })
    throw e
  }
}
/** Told about each single record after it is stored, so the companion can cheer without every page knowing about it. */
export const saved = new Set<(t: Table, was: Record<string, unknown> | undefined, now: Record<string, unknown>) => void>()
const tell = (t: Table, was: unknown, now: unknown) => { for (const f of saved) try { f(t, was as Record<string, unknown>, now as Record<string, unknown>) } catch { /* never in the way of saving */ } }
let writes = 0; const latest = new Map<string, number>()
export const db = {
  async insert<T extends Table>(t: T, row: Insert<T>, quiet?: boolean): Promise<Row<T>> { const [r] = await db.insertMany(t, [row], quiet); tell(t, undefined, r); return r },
  insertMany<T extends Table>(t: T, rows: Insert<T>[], quiet?: boolean): Promise<Row<T>[]> {
    const full = rows.map((r) => withDefaults(t, r, uid)), ids = new Set(full.map((r) => (r as { id: string }).id)), send = rows.map((r, i) => ({ ...r, id: (full[i] as { id: string }).id })) as Insert<T>[]
    return attempt<Row<T>[]>({ t, v: 'insert', rows: send } as Omit<Op, 'k' | 'at'>, () => put(t, (o) => [...o, ...full]), (got) => put(t, (o) => [...o.filter((r) => !ids.has((r as { id: string }).id)), ...got]), () => full, quiet)
  },
  update<T extends Table>(t: T, id: string, patch: Patch<T>, quiet?: boolean): Promise<Row<T>> {
    const show = () => put(t, (o) => o.map((r) => ((r as { id: string }).id === id ? { ...r, ...patch } : r))), n = ++writes, was = peek(t).find((r) => (r as { id: string }).id === id); latest.set(id, n)
    // A read that started before this write was stored can land afterwards with the old values, so show the saved ones again unless a newer edit is under way.
    return attempt<Row<T>>({ t, v: 'update', id, patch } as Omit<Op, 'k' | 'at'>, show, () => { if (latest.get(id) !== n) return; latest.delete(id); if (queryClient.getQueryData(key(t))) void queryClient.cancelQueries({ queryKey: key(t) }); show() }, () => ({ ...was, ...patch }) as Row<T>, quiet).then((r) => { tell(t, was, { ...was, ...patch }); return r })
  },
  upsert<T extends Table>(t: T, row: Insert<T>, on: (keyof Insert<T> & string)[], quiet?: boolean): Promise<Row<T>> {
    const same = (r: Row<T>) => on.every((k) => ((r as Record<string, unknown>)[k] ?? null) === ((row as Record<string, unknown>)[k] ?? null))
    const conflict = meta[t].uniques.find((u) => u.length === on.length && on.every((k) => u.includes(k))), cols = (backend.mode === 'cloud' && needsOwner(t, on) ? ['user_id', ...on] : on) as string[]; if (!conflict) throw new Error(`no unique key on ${t}(${on})`)
    const fresh = withDefaults(t, row, uid); return attempt<Row<T>>({ t, v: 'upsert', row, on: cols } as unknown as Omit<Op, 'k' | 'at'>, () => put(t, (o) => (o.some(same) ? o.map((r) => (same(r) ? { ...r, ...row } : r)) : [...o, fresh])), (got) => put(t, (o) => [...o.filter((r) => !same(r)), got]), () => peek(t).find(same) ?? fresh, quiet)
  },
  remove(t: Table, ids: string | string[]): Promise<void> {
    const list = Array.isArray(ids) ? ids : [ids], gone = new Set(list)
    return attempt<void>({ t, v: 'remove', ids: list } as Omit<Op, 'k' | 'at'>, () => {
      put(t, (o) => o.filter((r) => !gone.has((r as { id: string }).id)))
      for (const c of tableNames) for (const [col, ref, act] of meta[c].fks) if (ref === t) put(c, (o) => act === 'cascade' ? o.filter((r) => !gone.has((r as never)[col])) : o.map((r) => (gone.has((r as never)[col]) ? { ...r, [col]: null } : r)))
    }, () => { for (const c of tableNames) if (meta[c].fks.some((f) => f[1] === t)) void queryClient.invalidateQueries({ queryKey: key(c) }) }, () => undefined)
  },
  /** Saves only over the version that was read, so writing from another device is never overwritten unseen. No undo or retry here: the caller keeps the words. */
  async updateSeen<T extends Table>(t: T, id: string, patch: Patch<T>, seen: string) {
    const r = await backend.updateSeen(t, id, patch, seen), row = 'saved' in r ? r.saved : r.now, was = peek(t).find((x) => (x as { id: string }).id === id)
    if (row) put(t, (o) => o.map((x) => ((x as { id: string }).id === id ? row : x))); else void queryClient.invalidateQueries({ queryKey: key(t) })
    if ('saved' in r) { wrote(t); tell(t, was, row) } return r
  },
}
/** Unique keys that start with user_id in Postgres (per-person keys) versus keys on a parent id. */
const needsOwner = (t: Table, on: string[]) => !on.some((k) => meta[t].fks.some((f) => f[0] === k && f[1] !== 'categories')) || t === 'daily_priorities'

if (!isPreview && typeof window !== 'undefined') {
  const wake = () => { if (document.hidden) return; void flush(); void checkSync() }
  document.addEventListener('visibilitychange', wake); addEventListener('focus', wake); addEventListener('online', wake); setInterval(() => { if (!document.hidden) { void flush(); void checkSync(55_000) } }, 15_000)
}
