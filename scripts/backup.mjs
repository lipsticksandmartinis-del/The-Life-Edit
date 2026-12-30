/** One encrypted file with every account, every record and every photo. `node scripts/backup.mjs [folder]`. See docs/OPERATIONS.md. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, statSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { tmpdir } from 'node:os'
import { admin, allFiles, lock, need, run } from './lib-backup.mjs'
const [db, url, key, pass] = need('SUPABASE_DB_URL', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'BACKUP_PASSPHRASE'), out = process.argv[2] ?? '.', work = mkdtempSync(join(tmpdir(), 'tle-')), stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
if (pass.length < 16) { console.error('BACKUP_PASSPHRASE must be at least 16 characters.'); process.exit(1) }
try {
  const psql = process.env.PSQL ?? 'psql', count = (q) => Number(String(run(psql, [db, '-At', '-c', q])).trim()), tables = String(run(psql, [db, '-At', '-c', `select tablename from pg_tables where schemaname = 'public' order by 1`])).trim().split('\n')
  writeFileSync(join(work, 'data.sql'), run(process.env.PG_DUMP ?? 'pg_dump', ['--data-only', '--no-owner', '--no-privileges', '-t', 'public.*', '-t', 'auth.users', '-t', 'auth.identities', db]))
  const sb = admin(url, key), files = await allFiles(sb), missed = []
  for (const f of files) { const r = await sb.storage.from('media').download(f); if (r.error) { missed.push(f); continue } const p = join(work, 'photos', f); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, Buffer.from(await r.data.arrayBuffer())) }
  const rows = Object.fromEntries(tables.map((t) => [t, count(`select count(*) from public."${t}"`)])), info = { made_at: new Date().toISOString(), accounts: count('select count(*) from auth.users'), rows, photos: files.length - missed.length, missed: missed.length }
  writeFileSync(join(work, 'manifest.json'), JSON.stringify(info, null, 1)); const tar = `${work}.tar.gz`, file = join(out, `life-edit-${stamp}.backup`); mkdirSync(out, { recursive: true }); run('tar', ['czf', tar, '-C', work, '.']); await lock(tar, file, pass); rmSync(tar)
  console.log(`Backup made: ${info.accounts} accounts, ${Object.values(rows).reduce((a, b) => a + b, 0)} records, ${info.photos} photos, ${(statSync(file).size / 1048576).toFixed(1)} MB${missed.length ? `. ${missed.length} photos could not be read` : ''}.`); if (missed.length) process.exitCode = 1
} finally { rmSync(work, { recursive: true, force: true }) }
