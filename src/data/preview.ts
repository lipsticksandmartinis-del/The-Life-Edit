/** Preview backend: same rules as Postgres (defaults, unique keys, cascades) but stored in this browser. Used only when Supabase is not configured. */
import { meta, tableNames, withDefaults, type Backend, type Insert, type Patch, type Row, type Table } from './types'
export const PREVIEW_USER = { id: '00000000-0000-4000-8000-000000000001', email: 'preview' }
type Any = Record<string, unknown> & { id: string }

/** Tiny key-value store on IndexedDB, falling back to memory where storage is blocked (private frames). */
function kv(name: string) {
  const mem = new Map<string, unknown>()
  const db = new Promise<IDBDatabase | null>((res) => { try { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => res(null) } catch { res(null) } })
  const run = async <R,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest) => { const d = await db; if (!d) return undefined; return new Promise<R>((res, rej) => { const q = f(d.transaction('kv', mode).objectStore('kv')); q.onsuccess = () => res(q.result as R); q.onerror = () => rej(q.error) }) }
  return {
    get: async <R,>(k: string) => (mem.has(k) ? mem.get(k) : await run<R>('readonly', (s) => s.get(k))) as R | undefined,
    set: async (k: string, v: unknown) => { mem.set(k, v); await run('readwrite', (s) => s.put(v, k)) },
    del: async (k: string) => { mem.delete(k); await run('readwrite', (s) => s.delete(k)) },
    clear: async () => { mem.clear(); await run('readwrite', (s) => s.clear()) },
  }
}
const store = kv('life-edit-preview')
export const clearPreview = () => store.clear()
export function previewBackend(): Backend {
  const read = async (t: Table) => ((await store.get<Any[]>(`t:${t}`)) ?? []) as Any[]
  const write = (t: Table, rows: Any[]) => store.set(`t:${t}`, rows)
  let chain: Promise<unknown> = Promise.resolve()
  const lock = <R,>(f: () => Promise<R>): Promise<R> => { const p = chain.then(f, f); chain = p.catch(() => {}); return p }
  const clash = (t: Table, rows: Any[], row: Any) => meta[t].uniques.some((u) => u.every((c) => row[c] != null) && rows.some((r) => r.id !== row.id && u.every((c) => r[c] === row[c])))
  const objs = new Map<string, string>()
  async function drop(t: Table, ids: string[]) {
    const gone = new Set(ids); await write(t, (await read(t)).filter((r) => !gone.has(r.id)))
    for (const c of tableNames) for (const [col, ref, act] of meta[c].fks) if (ref === t) {
      const rows = await read(c), hit = rows.filter((r) => gone.has(r[col] as string)); if (!hit.length) continue
      if (act === 'cascade') await drop(c, hit.map((r) => r.id)); else await write(c, rows.map((r) => (gone.has(r[col] as string) ? { ...r, [col]: null } : r)))
    }
  }
  return {
    mode: 'preview',
    list: async <T extends Table>(t: T) => (await read(t)) as unknown as Row<T>[],
    insert: <T extends Table>(t: T, ins: Insert<T>[]) => lock(async () => {
      const rows = await read(t), add = ins.map((r) => withDefaults(t, r, PREVIEW_USER.id)) as unknown as Any[]
      for (const r of add) { if (clash(t, rows, r)) throw Object.assign(new Error('duplicate key value'), { code: '23505' }); rows.push(r) }
      await write(t, rows); return add as unknown as Row<T>[]
    }),
    upsert: <T extends Table>(t: T, row: Insert<T>, on: string[]) => lock(async () => {
      const rows = await read(t), keys = on.filter((k) => k !== 'user_id'), r = row as unknown as Any, i = rows.findIndex((x) => keys.every((k) => (x[k] ?? null) === (r[k] ?? null)))
      const next = i >= 0 ? { ...rows[i], ...r, id: rows[i].id, updated_at: new Date().toISOString() } : withDefaults(t, row, PREVIEW_USER.id) as unknown as Any
      if (i >= 0) rows[i] = next; else rows.push(next); await write(t, rows); return next as unknown as Row<T>
    }),
    update: <T extends Table>(t: T, id: string, patch: Patch<T>) => lock(async () => {
      const rows = await read(t), i = rows.findIndex((r) => r.id === id); if (i < 0) throw new Error('This item no longer exists')
      const next = { ...rows[i], ...(patch as object), updated_at: new Date().toISOString() } as Any; if (clash(t, rows, next)) throw Object.assign(new Error('duplicate key value'), { code: '23505' })
      rows[i] = next; await write(t, rows); return next as unknown as Row<T>
    }),
    remove: (t, ids) => lock(() => drop(t, ids)),
    updateSeen: <T extends Table>(t: T, id: string, patch: Patch<T>, seen: string) => lock(async () => {
      const rows = await read(t), i = rows.findIndex((r) => r.id === id); if (i < 0 || rows[i].updated_at !== seen) return { now: (rows[i] ?? null) as unknown as Row<T> | null }
      rows[i] = { ...rows[i], ...(patch as object), updated_at: new Date().toISOString() }; await write(t, rows); return { saved: rows[i] as unknown as Row<T> }
    }),
    versions: async () => ({}), since: async <T extends Table>(t: T) => { const rows = (await read(t)) as unknown as Row<T>[]; return { rows, count: rows.length } }, files: async () => [],
    removeFiles: async (ps) => { for (const p of ps) await store.del(`f:${p}`) },
    async fileUrl(p) { if (!objs.has(p)) { const b = await store.get<Blob>(`f:${p}`); if (!b) throw new Error('Image not found'); objs.set(p, URL.createObjectURL(b)) } return objs.get(p)! },
    readFile: async (p) => (await store.get<Blob>(`f:${p}`))!,
  }
}
