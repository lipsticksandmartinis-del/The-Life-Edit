/** Small, labelled charts. Text always uses ink; colour only marks the data. Each chart has a text equivalent. */
import { useEffect, useRef, useState } from 'react'
import { fill, mark } from './kit'
export interface Pt { key: string; label: string; value: number | null }
const nice = (m: number) => { if (m <= 0) return 1; const p = 10 ** Math.floor(Math.log10(m)); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((x) => x >= m)! }
const Alt = ({ title, rows }: { title: string; rows: [string, string][] }) => <table className="vh"><caption>{title}</caption><tbody>{rows.map(([a, b], i) => <tr key={i}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table>

/** Draws at the real pixel width so labels stay the same size on every screen. */
function useWidth() { const ref = useRef<HTMLElement>(null), [w, set] = useState(560); useEffect(() => { const o = new ResizeObserver(([e]) => set(Math.max(240, Math.round(e.contentRect.width)))); o.observe(ref.current!); return () => o.disconnect() }, []); return [ref, w] as const }

export function Line({ data, color = 'blue', max, min = 0, title, format = String, height = 150 }: { data: Pt[]; color?: string; max?: number; min?: number; title: string; format?: (n: number) => string; height?: number }) {
  const [ref, W] = useWidth(), [h, setH] = useState<number | null>(null), H = height, L = 44, B = 22, T = 14, vals = data.map((d) => d.value).filter((x): x is number => x != null), top = max ?? nice(Math.max(...vals, 0)), x = (i: number) => L + ((W - L - 14) * (data.length < 2 ? 0.5 : i / (data.length - 1))), y = (v: number) => T + (H - T - B) * (1 - (v - min) / (top - min || 1))
  let d = '', pen = false; data.forEach((p, i) => { if (p.value == null) { pen = false; return } d += `${pen ? 'L' : 'M'}${x(i)} ${y(p.value)}`; pen = true })
  const last = data.findLastIndex((p) => p.value != null), step = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(W / 80)))), act = h ?? last
  return <figure className="chart" ref={ref}><svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" onPointerLeave={() => setH(null)} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W; let b = -1; data.forEach((p, i) => { if (p.value != null && (b < 0 || Math.abs(x(i) - px) < Math.abs(x(b) - px))) b = i }); setH(b < 0 ? null : b) }}>
    {[min, (min + top) / 2, top].map((v) => <g key={v}><line x1={L} x2={W - 14} y1={y(v)} y2={y(v)} className="grid" /><text x={L - 7} y={y(v) + 4} textAnchor="end">{format(v)}</text></g>)}
    {data.map((p, i) => i % step === 0 && <text key={p.key} x={x(i)} y={H - 5} textAnchor="middle">{p.label}</text>)}
    {h != null && <line x1={x(h)} x2={x(h)} y1={T} y2={H - B} className="cross" />}
    <path d={d} fill="none" stroke={mark(color)} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    {data.map((p, i) => p.value != null && (data.length <= 14 || i === act) && <circle key={p.key} cx={x(i)} cy={y(p.value)} r={i === act ? 5 : 4} fill={mark(color)} className="dot" />)}
    {act >= 0 && data[act]?.value != null && <text className="val" x={Math.min(W - 20, Math.max(L + 20, x(act)))} y={Math.max(11, y(data[act].value!) - 10)} textAnchor={act > data.length * 0.85 ? 'end' : 'middle'}>{h != null ? `${data[act].label}: ` : ''}{format(data[act].value!)}</text>}
  </svg><Alt title={title} rows={data.filter((p) => p.value != null).map((p) => [p.label, format(p.value!)])} /></figure>
}
/** Labelled horizontal bars; an optional limit draws the budget line. */
export function HBars({ rows, format, title }: { rows: { key: string; label: string; value: number; color: string; limit?: number | null }[]; format: (n: number) => string; title: string }) {
  const top = Math.max(1, ...rows.map((r) => Math.max(r.value, r.limit ?? 0)))
  return <div className="hbars" role="table" aria-label={title}>{rows.map((r) => <div role="row" key={r.key} title={`${r.label}: ${format(r.value)}${r.limit != null ? ` of ${format(r.limit)}` : ''}`}><span role="rowheader">{r.label}</span><div className="track" style={{ background: fill(r.color) }} aria-hidden="true"><i style={{ width: `${(r.value / top) * 100}%`, background: mark(r.color) }} />{r.limit != null && <b style={{ left: `min(${(r.limit / top) * 100}%, calc(100% - 2px))` }} />}</div><span role="cell">{format(r.value)}{r.limit != null && <small> of {format(r.limit)}</small>}</span></div>)}</div>
}
/** Income and spending by month, side by side. */
export function Pairs({ data, format, title }: { data: { key: string; label: string; a: number; b: number }[]; format: (n: number) => string; title: string }) {
  const [ref, W] = useWidth(), [h, setH] = useState<number | null>(null), H = 190, L = 56, B = 22, T = 18, top = nice(Math.max(1, ...data.flatMap((d) => [d.a, d.b]))), y = (v: number) => T + (H - T - B) * (1 - v / top), bw = (W - L - 8) / data.length, w = Math.min(20, bw / 2 - 5)
  const col = (x: number, v: number, c: string) => { const t = y(v), r = Math.min(4, H - B - t); return v > 0 && <path d={`M${x} ${H - B}V${t + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${H - B}z`} fill={mark(c)} /> }
  return <figure className="chart" ref={ref}><div className="legend"><span><i style={{ background: mark('green') }} />Income</span><span><i style={{ background: mark('pink') }} />Spending</span>{h != null && <em>{data[h].label}: {format(data[h].a)} in, {format(data[h].b)} out</em>}</div><svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" onPointerLeave={() => setH(null)}>
    {[0, top / 2, top].map((v) => <g key={v}><line x1={L} x2={W} y1={y(v)} y2={y(v)} className="grid" /><text x={L - 7} y={y(v) + 4} textAnchor="end">{format(v)}</text></g>)}
    {data.map((d, i) => { const m = L + bw * (i + 0.5); return <g key={d.key} onPointerEnter={() => setH(i)}><rect x={L + bw * i} y={T} width={bw} height={H - T} fill={h === i ? 'var(--line)' : 'transparent'} opacity=".5" />{col(m - w - 1, d.a, 'green')}{col(m + 1, d.b, 'pink')}<text x={m} y={H - 5} textAnchor="middle">{d.label}</text></g> })}
  </svg><Alt title={title} rows={data.map((d) => [d.label, `${format(d.a)} in, ${format(d.b)} out`])} /></figure>
}
/** Wheel of life: petals sized by score, with the previous audit as an outline. */
export function Wheel({ scores, before, colorOf, title }: { scores: { label: string; score: number }[]; before?: { label: string; score: number }[]; colorOf: (l: string) => string; title: string }) {
  const n = scores.length, C = 190, R = 118, pt = (a: number, r: number) => `${C + 40 + r * Math.sin(a)} ${C - 20 - r * Math.cos(a)}`, seg = (i: number, r: number) => { const a = (i / n) * 2 * Math.PI, b = ((i + 1) / n) * 2 * Math.PI; return `M${pt(a, 0)}L${pt(a, r)}A${r} ${r} 0 ${n < 3 ? 1 : 0} 1 ${pt(b, r)}Z` }
  if (n < 2) return null
  return <figure className="chart wheel"><svg viewBox="0 0 460 340" role="img" aria-label={title}>
    {[2, 4, 6, 8, 10].map((k) => <circle key={k} cx={C + 40} cy={C - 20} r={(R * k) / 10} className="grid" fill="none" />)}
    {scores.map((s, i) => { const old = before?.find((b) => b.label === s.label), m = ((i + 0.5) / n) * 2 * Math.PI, lx = C + 40 + (R + 14) * Math.sin(m), ly = C - 20 - (R + 14) * Math.cos(m), an = Math.sin(m) > 0.2 ? 'start' : Math.sin(m) < -0.2 ? 'end' : 'middle'
      return <g key={s.label}><path d={seg(i, (R * s.score) / 10)} fill={fill(colorOf(s.label))} stroke="var(--paper)" strokeWidth="2" /><path d={(() => { const a = (i / n) * 2 * Math.PI + 0.02, b = ((i + 1) / n) * 2 * Math.PI - 0.02, r = (R * s.score) / 10; return `M${pt(a, r)}A${r} ${r} 0 0 1 ${pt(b, r)}` })()} fill="none" stroke={mark(colorOf(s.label))} strokeWidth="4" />{old && <path d={(() => { const a = (i / n) * 2 * Math.PI, b = ((i + 1) / n) * 2 * Math.PI, r = (R * old.score) / 10; return `M${pt(a, r)}A${r} ${r} 0 0 1 ${pt(b, r)}` })()} fill="none" stroke="var(--ink)" strokeWidth="1.5" />}
        <text x={lx} y={ly + 3} textAnchor={an}>{s.label.length > 17 ? s.label.slice(0, 16) + '…' : s.label} <tspan className="val">{s.score}</tspan></text></g> })}
  </svg><Alt title={title} rows={scores.map((s) => [s.label, `${s.score} of 10`])} /></figure>
}
