/** Serves dist/ the way vercel.json does (rewrites and security headers) so the production build can be tested locally. */
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
const cfg = JSON.parse(readFileSync('vercel.json', 'utf8')), type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' }, port = +(process.env.PORT ?? 4173), local = 'http://127.0.0.1:54321'
createServer((q, r) => {
  const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); let f = join('dist', path)
  if (!existsSync(f) || statSync(f).isDirectory()) { if (/^\/(assets|journal)\//.test(path)) { r.writeHead(404); return r.end() } f = 'dist/index.html' }
  for (const h of cfg.headers) if (new RegExp(`^${h.source}$`).test(path)) for (const x of h.headers) r.setHeader(x.key, x.key === 'Content-Security-Policy' ? x.value.replaceAll('https://*.supabase.co', `https://*.supabase.co ${local}`) : x.value)
  r.setHeader('Content-Type', type[extname(f)] ?? 'application/octet-stream'); r.end(readFileSync(f))
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`))
