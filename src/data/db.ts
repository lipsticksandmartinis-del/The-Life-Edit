/** The single door to stored data: cached reads, optimistic writes, rollback and retry. */
import { QueryClient, useQueries, useQuery } from '@tanstack/react-query'
import { toast } from '@/ui/toast'
import { supabase, supabaseBackend } from './supabase'
import { previewBackend } from './preview'
import { meta, tableNames, withDefaults, type Insert, type Patch, type Row, type Table } from './types'

export const backend = supabase ? supabaseBackend(supabase) : previewBackend()
export const isPreview = backend.mode === 'preview'
export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, gcTime: Infinity, retry: 2, refetchOnWindowFocus: !isPreview } } })
let uid = ''
export const setUser = (id: string) => { if (id !== uid) { queryClient.clear(); uid = id } }
export const userId = () => uid
const key = (t: Table) => ['rows', uid, t] as const
const q = <T extends Table>(t: T) => ({ queryKey: key(t), queryFn: () => backend.list(t), enabled: !!uid })
const none: never[] = []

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
  if (c === '23514' || c === '22001') return 'One of the values is out of range.'
  if (/jwt|not authenticated/i.test(m) || c === '42501') return 'Your session has ended. Log in again.'
  return 'Something went wrong while saving.'
}
/** Run a write; if it fails, undo the optimistic change and offer to try again. */
async function attempt<R>(t: Table, optimistic: () => void, write: () => Promise<R>, settle: (r: R) => void, quiet?: boolean): Promise<R> {
  await queryClient.cancelQueries({ queryKey: key(t) })
  const before = tableNames.map((n) => [n, queryClient.getQueryData(key(n))] as const); optimistic()
  try { const r = await write(); settle(r); return r } catch (e) {
    for (const [n, d] of before) if (n === t || meta[n].fks.some((f) => f[1] === t)) queryClient.setQueryData(key(n), d)
    void queryClient.invalidateQueries({ queryKey: key(t) })
    if (!quiet) toast({ text: `${explain(e)} Your last change was not saved.`, tone: 'bad', action: { label: 'Try again', run: () => { void attempt(t, optimistic, write, settle).catch(() => {}) } } })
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
    return attempt(t, () => put(t, (o) => [...o, ...full]), () => backend.insert(t, send), (got) => put(t, (o) => [...o.filter((r) => !ids.has((r as { id: string }).id)), ...got]), quiet)
  },
  update<T extends Table>(t: T, id: string, patch: Patch<T>, quiet?: boolean): Promise<Row<T>> {
    const show = () => put(t, (o) => o.map((r) => ((r as { id: string }).id === id ? { ...r, ...patch } : r))), n = ++writes, was = peek(t).find((r) => (r as { id: string }).id === id); latest.set(id, n)
    // A read that started before this write was stored can land afterwards with the old values, so show the saved ones again unless a newer edit is under way.
    return attempt(t, show, () => backend.update(t, id, patch), () => { if (latest.get(id) !== n) return; latest.delete(id); if (queryClient.getQueryData(key(t))) void queryClient.cancelQueries({ queryKey: key(t) }); show() }, quiet).then((r) => { tell(t, was, { ...was, ...patch }); return r })
  },
  upsert<T extends Table>(t: T, row: Insert<T>, on: (keyof Insert<T> & string)[], quiet?: boolean): Promise<Row<T>> {
    const same = (r: Row<T>) => on.every((k) => ((r as Record<string, unknown>)[k] ?? null) === ((row as Record<string, unknown>)[k] ?? null))
    const conflict = meta[t].uniques.find((u) => u.length === on.length && on.every((k) => u.includes(k))), cols = (backend.mode === 'cloud' && needsOwner(t, on) ? ['user_id', ...on] : on) as string[]; if (!conflict) throw new Error(`no unique key on ${t}(${on})`)
    return attempt(t, () => put(t, (o) => (o.some(same) ? o.map((r) => (same(r) ? { ...r, ...row } : r)) : [...o, withDefaults(t, row, uid)])), () => backend.upsert(t, row, cols), (got) => put(t, (o) => [...o.filter((r) => !same(r)), got]), quiet)
  },
  remove(t: Table, ids: string | string[]): Promise<void> {
    const list = Array.isArray(ids) ? ids : [ids], gone = new Set(list)
    return attempt(t, () => {
      put(t, (o) => o.filter((r) => !gone.has((r as { id: string }).id)))
      for (const c of tableNames) for (const [col, ref, act] of meta[c].fks) if (ref === t) put(c, (o) => act === 'cascade' ? o.filter((r) => !gone.has((r as never)[col])) : o.map((r) => (gone.has((r as never)[col]) ? { ...r, [col]: null } : r)))
    }, () => backend.remove(t, list), () => { for (const c of tableNames) if (meta[c].fks.some((f) => f[1] === t)) void queryClient.invalidateQueries({ queryKey: key(c) }) })
  },
}
/** Unique keys that start with user_id in Postgres (per-person keys) versus keys on a parent id. */
const needsOwner = (t: Table, on: string[]) => !on.some((k) => meta[t].fks.some((f) => f[0] === k && f[1] !== 'categories')) || t === 'daily_priorities'
