export type Span = { start: number; end: number }
/** Side-by-side columns for overlapping spans. Touching ends do not overlap. */
export function columns<T extends Span>(items: T[]): (T & { col: number; cols: number; overlaps: boolean })[] {
  const s = [...items].sort((a, b) => a.start - b.start || b.end - a.end), out: (T & { col: number; cols: number; overlaps: boolean })[] = []
  let group: typeof out = [], end = -1; const flush = () => { const n = Math.max(0, ...group.map((g) => g.col + 1)); group.forEach((g) => { g.cols = n; g.overlaps = group.some((o) => o !== g && o.start < g.end && g.start < o.end) }); group = [] }
  for (const it of s) { if (it.start >= end) flush(); let col = 0; while (group.some((g) => g.col === col && g.end > it.start)) col++; const r = { ...it, col, cols: 1, overlaps: false }; group.push(r); out.push(r); end = Math.max(end, it.end) }
  flush(); return out
}
/** Packs spans into rows of twelve and shares out what is left, so hiding a widget leaves no gap. A widget alone in its row keeps its size. */
export function fillRows(spans: number[], of = 12): number[] {
  const out: number[] = []; let row: number[] = []
  const flush = () => { for (let i = 0, left = row.length > 1 ? of - row.reduce((a, b) => a + b, 0) : 0; left > 0; i++, left--) row[row.length - 1 - (i % row.length)]++; out.push(...row); row = [] }
  for (const s of spans) { if (row.reduce((a, b) => a + b, 0) + s > of) flush(); row.push(s) }
  flush(); return out
}
/** A sort value between two neighbours, so a move updates one row. */
export const between = (a?: number, b?: number) => (a == null && b == null ? 0 : a == null ? b! - 1 : b == null ? a + 1 : (a + b) / 2)
export const pct = (n: number, of: number) => (of > 0 ? Math.round((n / of) * 100) : 0)
export const progressOf = (g: { progress_mode: string; manual_progress: number; status?: string }, ms: { done: boolean }[]) => (g.progress_mode === 'milestones' ? pct(ms.filter((m) => m.done).length, ms.length) : g.manual_progress)
