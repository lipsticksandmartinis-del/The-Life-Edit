import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath } from 'node:url'
import { readdirSync, readFileSync } from 'node:fs'
/** `npm run build:preview` makes one self-contained HTML file in Preview mode: no accounts, data stays in the browser. */
const single = process.env.VITE_SINGLE === '1'
const inlineArt = () => ({ name: 'inline-journal', transformIndexHtml: () => [{ tag: 'meta', injectTo: 'head' as const, attrs: { name: 'claude:search', content: 'A customizable digital life planner and journal, in preview mode with no accounts. Dress a leather notebook with covers and charms, then plan days, habits, goals, money, reading and memories in pastel, lightly retro dashboards. Also known as a digital planner, personal dashboard or life organizer.' } }, { tag: 'script', injectTo: 'head-prepend' as const, children: `globalThis.__JOURNAL__=${JSON.stringify(Object.fromEntries(readdirSync('public/journal').map((f) => [f.replace('.webp', ''), `data:image/webp;base64,${readFileSync(`public/journal/${f}`).toString('base64')}`])))}` }] })
export default defineConfig({
  plugins: [react(), ...(single ? [inlineArt(), viteSingleFile()] : [])], publicDir: single ? false : 'public',
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173, host: '127.0.0.1' }, preview: { port: 5173, host: '127.0.0.1' },
  build: { target: 'es2022', outDir: single ? 'dist-preview' : 'dist', ...(single ? {} : { rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'supabase', test: /node_modules\/@supabase/ }, { name: 'motion', test: /node_modules\/(motion|framer-motion|motion-dom|motion-utils)/ }, { name: 'react', test: /node_modules\/(react|react-dom|react-router|scheduler)\// }] } } } }) },
  test: { include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts'], environment: 'node' },
})
