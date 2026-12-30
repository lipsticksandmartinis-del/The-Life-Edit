/** Shared by backup.mjs, restore.mjs and cleanup-files.mjs. */
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { createReadStream, createWriteStream, openSync, readSync, closeSync, statSync, appendFileSync, writeFileSync } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { createClient } from '@supabase/supabase-js'
export const need = (...names) => names.map((n) => { const v = process.env[n]; if (!v) { console.error(`Missing ${n}. See docs/OPERATIONS.md.`); process.exit(1) } return v })
/** Runs a program without ever printing its arguments, because the database address contains the password. */
export function run(cmd, args, opt = {}) { const [bin, ...pre] = cmd.split(' '), r = spawnSync(bin, [...pre, ...args], { stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 1 << 30, ...opt }); if (r.error || r.status) { console.error(`${bin} failed. ${String(r.stderr ?? r.error).replace(/postgres(ql)?:\/\/\S+/g, '[address hidden]').slice(0, 1500)}`); process.exit(1) } return r.stdout }
export const admin = (url, key) => createClient(url, key, { auth: { persistSession: false } })
const ok = (r) => { if (r.error) throw r.error; return r.data }
/** Every file in the private bucket, as "<account>/<file>". */
export async function allFiles(sb) {
  const list = async (dir) => { const out = []; for (let i = 0; ; i += 100) { const l = ok(await sb.storage.from('media').list(dir, { limit: 100, offset: i })); out.push(...l); if (l.length < 100) return out } }, all = []
  for (const d of await list('')) if (d.id) all.push(d.name); else all.push(...(await list(d.name)).map((f) => `${d.name}/${f.name}`))
  return all
}
const MAGIC = Buffer.from('TLEBAK1\n'), keyOf = (pass, salt) => scryptSync(pass, salt, 32, { N: 32768, r: 8, maxmem: 64 << 20 })
/** AES-256-GCM: unreadable without the passphrase, and any damage or tampering is noticed when it is opened. */
export async function lock(from, to, pass) { const salt = randomBytes(16), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', keyOf(pass, salt), iv); writeFileSync(to, Buffer.concat([MAGIC, salt, iv])); await pipeline(createReadStream(from), c, createWriteStream(to, { flags: 'a' })); appendFileSync(to, c.getAuthTag()) }
export async function unlock(from, to, pass) {
  const size = statSync(from).size, fd = openSync(from, 'r'), head = Buffer.alloc(36), tag = Buffer.alloc(16); readSync(fd, head, 0, 36, 0); readSync(fd, tag, 0, 16, size - 16); closeSync(fd); if (!head.subarray(0, 8).equals(MAGIC)) throw new Error('This is not a backup made by backup.mjs.')
  const d = createDecipheriv('aes-256-gcm', keyOf(pass, head.subarray(8, 24)), head.subarray(24, 36)); d.setAuthTag(tag)
  try { await pipeline(createReadStream(from, { start: 36, end: size - 17 }), d, createWriteStream(to)) } catch { throw new Error('Wrong passphrase, or the backup is damaged.') }
}
