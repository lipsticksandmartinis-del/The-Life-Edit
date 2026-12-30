/** Changes on their way to the server. Each one is written down on this device first and crossed off once it is stored, so losing the connection or closing the tab cannot lose it. */
import { local, store } from '@/ui/store'
import { meta, withDefaults, type Insert, type Row, type Table } from './types'

export type Op = { k: string; at: number; t: Table; held?: boolean } & ({ v: 'insert'; rows: Record<string, unknown>[] } | { v: 'update'; id: string; patch: Record<string, unknown> } | { v: 'upsert'; row: Record<string, unknown>; on: string[] } | { v: 'remove'; ids: string[] })
/** How many changes are waiting for a connection. */
export const waiting = store(0)
export function outbox(uid: string) {
  const key = `tle:u:${uid}:outbox`, list = () => local.get<Op[]>(key, []), save = (l: Op[]) => { const ok = l.length ? local.set(key, l) : (local.del(key), true); waiting.set(l.filter((o) => o.held).length); return ok }
  return { list, held: () => list().some((o) => o.held), add: (o: Op) => save([...list(), o]), drop: (k: string) => save(list().filter((o) => o.k !== k)), hold: (k: string) => { const l = list(); return l.some((o) => o.k === k) && save(l.map((o) => (o.k === k ? { ...o, held: true } : o))) } }
}
/** The connection or the server is at fault, not the change itself: worth keeping and sending again. */
export function unreachable(e: unknown) {
  const x = (e ?? {}) as { status?: number; code?: string; message?: string }
  if (x.status) return x.status >= 500 || [401, 408, 425, 429].includes(x.status) || ['40001', '40P01'].includes(x.code ?? '')
  return /fetch|network|load failed|timed? ?out|abort/i.test(x.message ?? '')
}
/** What the rows of a table look like once the changes still on their way have arrived. */
export function withPending<T extends Table>(ops: Op[], t: T, rows: Row<T>[], uid: string): Row<T>[] {
  let out = rows as unknown as Record<string, unknown>[]
  for (const o of ops) if (o.t === t) {
    if (o.v === 'insert') { const have = new Set(out.map((r) => r.id)); out = [...out, ...o.rows.filter((r) => !have.has(r.id)).map((r) => withDefaults(t, r as never, uid) as never)] }
    else if (o.v === 'update') out = out.map((r) => (r.id === o.id ? { ...r, ...o.patch } : r))
    else if (o.v === 'remove') out = out.filter((r) => !o.ids.includes(r.id as string))
    else { const same = (r: Record<string, unknown>) => o.on.every((c) => (r[c] ?? null) === (o.row[c] ?? null)); out = out.some(same) ? out.map((r) => (same(r) ? { ...r, ...o.row } : r)) : [...out, withDefaults(t, o.row as Insert<T>, uid) as never] }
  } else if (o.v === 'remove') for (const [col, ref, act] of meta[t].fks) if (ref === o.t && act === 'cascade') out = out.filter((r) => !o.ids.includes(r[col] as string))
  return out as unknown as Row<T>[]
}
