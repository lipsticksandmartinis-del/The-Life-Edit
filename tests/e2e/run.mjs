/** Runs every suite side by side. `node tests/e2e/run.mjs planner` runs one; a second argument filters by title. */
import { spawn } from 'node:child_process'
const all = ['auth', 'planner', 'blueprint', 'memoir', 'settings'], pick = process.argv[2] ? [process.argv[2]] : all
const codes = await Promise.all(pick.map((s) => new Promise((done) => { let out = ''; const c = spawn(process.execPath, [`tests/e2e/${s}.mjs`, '', ...process.argv.slice(3)]); c.stdout.on('data', (d) => { out += d }); c.stderr.on('data', (d) => { out += d }); c.on('close', (x) => { console.log(out); done(x) }) })))
process.exit(codes.some(Boolean) ? 1 : 0)
