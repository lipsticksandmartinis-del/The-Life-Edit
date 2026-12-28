/** Personal data export: one ZIP with everything as JSON, one CSV per table, and the original photographs. */
import { backend, load } from '@/data/db'
import { tableNames } from '@/data/types'
const table = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (b: Uint8Array) => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
/** Stored (uncompressed) ZIP. Photos are already compressed and this avoids a dependency. */
export function zip(files: { name: string; data: Uint8Array }[]): Blob {
  const parts: Uint8Array[] = [], dir: Uint8Array[] = []; let off = 0, dlen = 0; const enc = new TextEncoder()
  for (const f of files) { const n = enc.encode(f.name), h = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46)), c = crc(f.data), L = f.data.length
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, L, true); h.setUint32(22, L, true); h.setUint16(26, n.length, true)
    d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(14, 0x21, true); d.setUint32(16, c, true); d.setUint32(20, L, true); d.setUint32(24, L, true); d.setUint16(28, n.length, true); d.setUint32(42, off, true)
    parts.push(new Uint8Array(h.buffer), n, f.data); dir.push(new Uint8Array(d.buffer), n); off += 30 + n.length + L; dlen += 46 + n.length }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, dlen, true); e.setUint32(16, off, true)
  return new Blob([...parts, ...dir, new Uint8Array(e.buffer)] as BlobPart[], { type: 'application/zip' })
}
/** Quotes every field and defuses values a spreadsheet would run as a formula. */
export const csv = (rows: Record<string, unknown>[]) => { if (!rows.length) return ''; const k = Object.keys(rows[0]).filter((x) => x !== 'user_id'), cell = (v: unknown) => { let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"` }; return [k.join(','), ...rows.map((r) => k.map((c) => cell(r[c])).join(','))].join('\r\n') }
export async function exportAll(progress: (s: string) => void) {
  const enc = new TextEncoder(), all: Record<string, unknown[]> = {}, files: { name: string; data: Uint8Array }[] = [], missing: string[] = []
  for (const t of tableNames) { progress(`Collecting ${t.replace(/_/g, ' ')}`); const rows = await load(t); all[t] = rows; if (rows.length) files.push({ name: `tables/${t}.csv`, data: enc.encode('\ufeff' + csv(rows as never)) }) }
  const media = all.media as { path: string }[]; for (const [i, m] of media.entries()) { progress(`Photo ${i + 1} of ${media.length}`); try { files.push({ name: `photos/${m.path.split('/').pop()}`, data: new Uint8Array(await (await backend.readFile(m.path)).arrayBuffer()) }) } catch { missing.push(m.path) } }
  files.unshift({ name: 'planner.json', data: enc.encode(JSON.stringify({ exported_at: new Date().toISOString(), note: 'Money amounts are thousandths of the currency unit.', tables: all }, null, 2)) }); return { blob: zip(files), missing: missing.length }
}
