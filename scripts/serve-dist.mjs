/** Serves dist/ the way the live host does (page routing, and the security headers in public/_headers) so the production build can be tested locally. */
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
const dir = process.env.DIST ?? 'dist', headers = readFileSync('public/_headers', 'utf8').split('\n').filter((l) => l.startsWith('  ')).map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] }), type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' }, port = +(process.env.PORT ?? 4173), local = 'http://127.0.0.1:54321'
createServer((q, r) => {
  const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); let f = join(dir, path)
  if (!existsSync(f) || statSync(f).isDirectory()) { if (/^\/(assets|journal)\//.test(path)) { r.writeHead(404); return r.end() } f = join(dir, 'index.html') }
  for (const [k, v] of headers) r.setHeader(k, k === 'Content-Security-Policy' ? v.replaceAll('https://*.supabase.co', `https://*.supabase.co ${local}`) : v)
  r.setHeader('Content-Type', type[extname(f)] ?? 'application/octet-stream'); r.end(readFileSync(f))
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`))
