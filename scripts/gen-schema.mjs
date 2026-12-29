// Reads the local database and writes src/data/schema-meta.json so client defaults and the preview backend match Postgres exactly.
import pg from 'pg'; import { writeFileSync } from 'node:fs'
const c = new pg.Client(process.env.DB_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'); await c.connect()
const q = async (s) => (await c.query(s)).rows, meta = {}
for (const r of await q(`select table_name t, column_name n, column_default d, udt_name u, is_nullable = 'YES' nul from information_schema.columns where table_schema = 'public' and table_name in (select tablename from pg_tables where schemaname = 'public') order by table_name, ordinal_position`)) {
  const m = (meta[r.t] ??= { cols: [], defaults: {}, fks: [], uniques: [] }); m.cols.push(r.n)
  if (['id', 'user_id', 'created_at', 'updated_at'].includes(r.n)) continue
  if (r.d == null) { if (r.nul) m.defaults[r.n] = null; continue }
  if (r.d.toUpperCase() === 'CURRENT_DATE') { m.defaults[r.n] = '@today'; continue }
  m.defaults[r.n] = (await q(`select to_jsonb(${r.d}) v`))[0].v
}
for (const r of await q(`select conrelid::regclass::text t, confrelid::regclass::text r, confdeltype d, (select array_agg(attname::text) from pg_attribute where attrelid = conrelid and attnum = any(conkey) and attname <> 'user_id') c from pg_constraint where contype = 'f' and connamespace = 'public'::regnamespace`))
  if (r.c && r.r !== 'auth.users') meta[r.t].fks.push([r.c[0], r.r, r.d === 'c' ? 'cascade' : 'null'])
for (const r of await q(`select conrelid::regclass::text t, (select array_agg(attname::text) from pg_attribute where attrelid = conrelid and attnum = any(conkey)) c from pg_constraint where contype = 'u' and connamespace = 'public'::regnamespace`))
  if (!r.c.includes('id')) meta[r.t].uniques.push(r.c.filter((x) => x !== 'user_id'))
writeFileSync('src/data/schema-meta.json', JSON.stringify(meta, null, 1)); await c.end(); console.log(Object.keys(meta).length, 'tables')
