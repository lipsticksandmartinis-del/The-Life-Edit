/** Runs every suite side by side. `node tests/e2e/run.mjs planner` runs one; a second argument filters by title. */
import { spawn } from 'node:child_process'
const all = ['auth', 'planner', 'blueprint', 'memoir', 'settings 1/3', 'settings 2/3', 'settings 3/3'], pick = process.argv[2] ? [process.argv[2]] : all
const codes = await Promise.all(pick.map((s) => new Promise((done) => { let out = ''; const [name, part = '1/1'] = s.split(' '), c = spawn(process.execPath, [`tests/e2e/${name}.mjs`, '', ...process.argv.slice(3)], { env: { ...process.env, SHARD: part } }); c.stdout.on('data', (d) => { out += d }); c.stderr.on('data', (d) => { out += d }); c.on('close', (x) => { console.log(out); done(x) }) })))
process.exit(codes.some(Boolean) ? 1 : 0)
