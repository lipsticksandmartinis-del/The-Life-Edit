/** Needs its own build: VITE_TURNSTILE_SITE_KEY=test npx vite build --outDir dist-captcha, served on BASE_URL. Cloudflare's script is replaced by a stand-in, so this proves our side only. */
import { base, eq, pass, suite, until } from './lib.mjs'
await suite('captcha', [
  ['the proof goes with log in, and nothing is sent without one', async ({ p, user }) => {
    const u = await user(), sent = []; await p.route('https://challenges.cloudflare.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: 'window.turnstile = { n: 0, render(el, o) { this.o = o; setTimeout(() => o.callback("proof-" + ++this.n), 50); return "w" }, reset() { setTimeout(() => this.o.callback("proof-" + ++this.n), 50) }, remove() {} }' }))
    p.on('request', (r) => { if (/auth\/v1\/(token|recover)/.test(r.url())) sent.push(JSON.parse(r.postData() ?? '{}').gotrue_meta_security?.captcha_token) }); await p.goto(`${base}/login`); await p.getByLabel('Email').fill(u.email); await p.getByLabel('Password', { exact: true }).fill(pass); await p.getByRole('button', { name: 'Log in' }).click(); await p.waitForURL('**/home'); eq(sent[0], 'proof-1')
  }],
  ['a blocked check says so', async ({ p, quiet }) => { quiet(/ERR_|Failed to load/); await p.route('https://challenges.cloudflare.com/**', (r) => r.abort()); await p.goto(`${base}/login`); await until(async () => /robot check/i.test(await p.locator('body').innerText()), 'explained') }],
])
