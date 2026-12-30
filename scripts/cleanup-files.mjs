/** Photo files that belong to nobody any more: their account or record is gone. Lists them; add --delete to remove them. */
import { admin, allFiles, need } from './lib-backup.mjs'
const [url, key] = need('SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'), sb = admin(url, key), known = new Set(); for (let i = 0; ; i += 1000) { const r = await sb.from('media').select('path').order('id').range(i, i + 999); if (r.error) throw r.error; r.data.forEach((m) => known.add(m.path)); if (r.data.length < 1000) break }
const old = (await allFiles(sb)).filter((f) => !known.has(f)); console.log(`${old.length} leftover files.`)
if (process.argv.includes('--delete')) { for (let i = 0; i < old.length; i += 100) { const r = await sb.storage.from('media').remove(old.slice(i, i + 100)); if (r.error) throw r.error } console.log('Removed.') }
