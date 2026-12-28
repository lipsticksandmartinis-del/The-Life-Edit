import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/database.types'
import type { Backend, Insert, Patch, Row, Table } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined, key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const supabase: SupabaseClient<Database> | null = url && key ? createClient<Database>(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null

const PAGE = 1000
export function supabaseBackend(sb: SupabaseClient<Database>): Backend {
  // One generic call site per verb: supabase-js cannot infer a row type from a table name that is itself generic.
  const from = (t: Table) => sb.from(t) as unknown as ReturnType<SupabaseClient['from']>
  const ok = <R,>(r: { data: unknown; error: { message: string } | null }): R => { if (r.error) throw Object.assign(new Error(r.error.message), r.error); return r.data as R }
  const urls = new Map<string, { url: string; until: number }>()
  return {
    mode: 'cloud',
    async list<T extends Table>(t: T) {
      const out: Row<T>[] = []
      for (let i = 0; ; i += PAGE) { const part = ok<Row<T>[]>(await from(t).select('*').order('created_at').order('id').range(i, i + PAGE - 1)); out.push(...part); if (part.length < PAGE) return out }
    },
    insert: async <T extends Table>(t: T, rows: Insert<T>[]) => ok<Row<T>[]>(await from(t).insert(rows).select()),
    upsert: async <T extends Table>(t: T, row: Insert<T>, on: string[]) => ok<Row<T>>(await from(t).upsert(row, { onConflict: on.join(',') }).select().single()),
    update: async <T extends Table>(t: T, id: string, patch: Patch<T>) => ok<Row<T>>(await from(t).update(patch).eq('id', id).select().single()),
    async remove(t, ids) { for (let i = 0; i < ids.length; i += 100) ok(await from(t).delete().in('id', ids.slice(i, i + 100))) },
    async upload(path, file) { ok(await sb.storage.from('media').upload(path, file, { contentType: file.type, cacheControl: '3600' })) },
    async removeFiles(paths) { if (paths.length) ok(await sb.storage.from('media').remove(paths)) },
    async fileUrl(path) {
      const hit = urls.get(path); if (hit && hit.until > Date.now()) return hit.url
      const { signedUrl } = ok<{ signedUrl: string }>(await sb.storage.from('media').createSignedUrl(path, 3600)); urls.set(path, { url: signedUrl, until: Date.now() + 3_000_000 }); return signedUrl
    },
    readFile: async (path) => ok<Blob>(await sb.storage.from('media').download(path)),
  }
}
