/** Shared helpers. Suites run against BASE_URL (default: a dev server on 5173) and a LOCAL Supabase with .env.local keys. */
import { createClient } from '@supabase/supabase-js'
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
if (existsSync('.env.local')) for (const l of readFileSync('.env.local', 'utf8').split('\n')) { const i = l.indexOf('='); if (i > 0) process.env[l.slice(0, i)] ??= l.slice(i + 1) }
/** E2E_PREVIEW=1 runs the same suites against a server started without Supabase keys, reading records from the browser. */
const preview = !!process.env.E2E_PREVIEW
const { chromium } = createRequire(import.meta.url)('playwright'), url = process.env.VITE_SUPABASE_URL
if (!/127\.0\.0\.1|localhost/.test(url ?? '')) throw new Error('End-to-end tests create and delete accounts, so they only run against a local Supabase.')
export const base = process.env.BASE_URL ?? (preview ? 'http://127.0.0.1:5174' : 'http://127.0.0.1:5173'), mail = process.env.MAILPIT_URL ?? 'http://127.0.0.1:54324'
export const root = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
export const pass = 'a-long-password-1', newMail = (n = 'e2e') => `${n}-${crypto.randomUUID().slice(0, 8)}@example.com`, day = (n = 0) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const eq = (a, b, m = '') => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`) }, ok = (v, m) => { if (!v) throw new Error(m) }
export const until = async (f, m, ms = 6000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { try { v = await f(); if (v) return v } catch { /* retry */ } await new Promise((r) => setTimeout(r, 120)) } throw new Error(`Timed out: ${m}`) }
/** Saved choices of someone with every Home widget on, as in the first version. */
export const full = ['priorities', 'progress', 'mood', 'twist', 'todo', 'schedule', 'countdown', 'habits', 'goals', 'quest', 'notes', 'journal', 'notebooks', 'edit', 'calendar', 'upcoming', 'deadlines'].map((id) => ({ id, on: true }))
/** Opens every notebook in the menu. */
export const unfold = async (side) => { while (await side.locator('.nav-tab[aria-expanded=false]').count()) { const n = await side.locator('.nav-tab[aria-expanded=false]').count(); await side.locator('.nav-tab[aria-expanded=false]').first().click(); await until(async () => (await side.locator('.nav-tab[aria-expanded=false]').count()) < n, 'notebook opened') } }
/** An already verified account with a plain, empty planner. */
export async function account(profile = {}) {
  const email = newMail(), { data, error } = await root.auth.admin.createUser({ email, password: pass, email_confirm: true }); if (error) throw error; const id = data.user.id
  const p = await root.from('profiles').insert({ user_id: id, preferred_name: 'Tess', onboarded_at: new Date().toISOString(), ...profile }); if (p.error) throw p.error
  const c = await root.from('categories').insert([['task', 'Work'], ['expense', 'Groceries'], ['income', 'Salary'], ['goal', 'Career'], ['idea', 'Creative'], ['memory', 'Travel'], ['evidence', 'Compliments'], ['experience', 'Alone']].map(([kind, name]) => ({ user_id: id, kind, name }))); if (c.error) throw c.error
  return { email, id, rows: async (t) => { const r = await root.from(t).select().eq('user_id', id).order('created_at'); if (r.error) throw r.error; return r.data } }
}
const meta = JSON.parse(readFileSync('src/data/schema-meta.json', 'utf8')), PID = '00000000-0000-4000-8000-000000000001'
const make = (t, row) => ({ ...structuredClone(meta[t].defaults), id: crypto.randomUUID(), user_id: PID, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...row })
const idb = (pg, set, key) => pg.evaluate(([set, key]) => new Promise((res, rej) => { const o = indexedDB.open('life-edit-preview', 1); o.onupgradeneeded = () => o.result.createObjectStore('kv'); o.onerror = () => rej(o.error); o.onsuccess = () => { const s = o.result.transaction('kv', set ? 'readwrite' : 'readonly').objectStore('kv'); if (set) { for (const [k, v] of Object.entries(set)) s.put(v, k); s.transaction.oncomplete = () => { o.result.close(); res() } } else { const q = s.get(key); q.onsuccess = () => { o.result.close(); res(q.result) } } } }), [set, key])
async function previewUser(pg, profile = {}) {
  await pg.goto(`${base}/icon.svg`); const cats = [['task', 'Work'], ['expense', 'Groceries'], ['income', 'Salary'], ['goal', 'Career'], ['idea', 'Creative'], ['memory', 'Travel'], ['evidence', 'Compliments'], ['experience', 'Alone']]
  await idb(pg, { 't:profiles': [make('profiles', { preferred_name: 'Tess', onboarded_at: new Date().toISOString(), ...profile })], 't:categories': cats.map(([kind, name]) => make('categories', { kind, name })) })
  await pg.evaluate(() => localStorage.setItem('tle:preview', 'true')); return { id: PID, rows: async (t) => ((await idb(pg, null, `t:${t}`)) ?? []).sort((a, b) => a.created_at.localeCompare(b.created_at)) }
}
export async function letter(to, n = 1) { const m = await until(async () => { const r = await (await fetch(`${mail}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`)).json(); return r.messages?.length >= n && r.messages[0] }, `email to ${to}`, 10000); const b = await (await fetch(`${mail}/api/v1/message/${m.ID}`)).json(); return b.HTML.match(/href="([^"]+verify[^"]+)"/)[1].replace(/&amp;/g, '&') }
export async function suite(name, tests) {
  const browser = await chromium.launch(), only = process.argv[3], [part, parts] = (process.env.SHARD ?? '1/1').split('/').map(Number); let bad = 0, n = 0, i = 0; const made = []
  for (const [title, fn, opt = {}] of tests) {
    if (only && !title.includes(only)) continue; if (i++ % parts !== part - 1) continue; if (preview && /root[.,]|root }|ctx\.route|New password|DEMO_|preview: skip/.test(String(fn))) { console.log(`  skip  ${name}: ${title} (needs accounts)`); continue } n++; const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, acceptDownloads: true, ...opt }), p = await ctx.newPage(), errs = [], quiet = []; p.setDefaultTimeout(9000)
    p.on('console', (m) => m.type() === 'error' && !quiet.some((q) => q.test(m.text())) && errs.push(m.text().slice(0, 200))); p.on('pageerror', (e) => errs.push(e.message))
    const t = { p, ctx, quiet: (r) => quiet.push(r), user: async (x) => { if (preview) return previewUser(p, x); const u = await account(x); made.push(u.id); return u }, login: async (u, to = '/home', pg = p) => { if (preview) { await pg.goto(base + to); await pg.locator('h1').first().waitFor(); return } await pg.goto(`${base}/login`); await pg.getByLabel('Email').fill(u.email); await pg.getByLabel('Password', { exact: true }).fill(u.pass ?? pass); await pg.getByRole('button', { name: 'Log in' }).click(); await pg.waitForURL('**/home'); if (to !== '/home') await pg.goto(base + to); await pg.locator('h1').first().waitFor() }, btn: (x, exact = true) => p.getByRole('button', { name: x, exact }), dlg: () => p.getByRole('dialog').last() }
    try { await fn(t); if (errs.length) throw new Error(`console errors: ${[...new Set(errs)].join(' | ')}`); console.log(`  ok    ${name}: ${title}`) } catch (e) { bad++; console.log(`  FAIL  ${name}: ${title}\n        ${String(e.message).split('\n').slice(0, 6).join('\n        ')}`); await p.screenshot({ path: `test-results/${name}-${n}.png` }).catch(() => {}) }
    await ctx.close()
  }
  await browser.close(); for (const id of made) await root.auth.admin.deleteUser(id).catch(() => {}); console.log(`${name}: ${n - bad}/${n} passed`); process.exit(bad ? 1 : 0)
}
