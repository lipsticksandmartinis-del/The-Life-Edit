/** Puts a backup into an EMPTY Supabase project that already has the schema. `node scripts/restore.mjs file.backup`. It refuses to run on a project with accounts in it. */
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs'; import { join } from 'node:path'; import { tmpdir } from 'node:os'
import { admin, need, run, unlock } from './lib-backup.mjs'
const [db, url, key, pass] = need('SUPABASE_DB_URL', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'BACKUP_PASSPHRASE'), file = process.argv[2], psql = process.env.PSQL ?? 'psql', q = (s) => String(run(psql, [db, '-At', '-v', 'ON_ERROR_STOP=1', '-c', s])).trim()
if (!file) { console.error('Which file? node scripts/restore.mjs life-edit-….backup'); process.exit(1) }
if (q('select count(*) from auth.users') !== '0') { console.error('This project already has accounts. Restore only into a new, empty project.'); process.exit(1) }
const work = mkdtempSync(join(tmpdir(), 'tle-'))
try {
  await unlock(file, join(work, 'b.tar.gz'), pass); run('tar', ['xzf', join(work, 'b.tar.gz'), '-C', work]); const info = JSON.parse(readFileSync(join(work, 'manifest.json'), 'utf8'))
  // One transaction with triggers and key checks off while loading, so it is all or nothing and the order does not matter.
  run(psql, [db, '-q', '-v', 'ON_ERROR_STOP=1', '-1'], { input: Buffer.concat([Buffer.from('set session_replication_role = replica;\n'), readFileSync(join(work, 'data.sql')), Buffer.from('\nset session_replication_role = origin;\nselect private.recount();\n')]) })
  const sb = admin(url, key), paths = q('select path from public.media').split('\n').filter(Boolean); let sent = 0; const mime = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' }
  const photos = existsSync(join(work, 'photos')) ? String(run('find', [join(work, 'photos'), '-type', 'f'])).trim().split('\n').filter(Boolean).map((p) => p.slice(join(work, 'photos').length + 1)) : []
  for (const f of photos) { const r = await sb.storage.from('media').upload(f, readFileSync(join(work, 'photos', f)), { contentType: mime[f.split('.').pop()] ?? 'image/webp', upsert: true }); if (r.error) console.error(`Photo not restored: ${r.error.message}`); else sent++ }
  const wrong = Object.entries(info.rows).filter(([t, n]) => Number(q(`select count(*) from public."${t}"`)) !== n).map(([t]) => t), people = Number(q('select count(*) from auth.users'))
  console.log(`Restored ${people} of ${info.accounts} accounts, ${sent} of ${info.photos} photos (${paths.length} photo records).`); if (wrong.length || people !== info.accounts || sent !== info.photos) { console.error(`Does not match the backup: ${wrong.join(', ') || 'accounts or photos'}`); process.exitCode = 1 } else console.log('Every table matches the backup.')
} finally { rmSync(work, { recursive: true, force: true }) }
