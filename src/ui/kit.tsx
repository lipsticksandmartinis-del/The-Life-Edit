import { Component, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Star, X } from 'lucide-react'
import { colors } from '@/config/themes'
import { useLoad } from '@/data/db'
import type { Table } from '@/data/types'
import { Pixel, type Art } from './pixel'
import { store } from './store'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
export const fill = (c?: string | null) => `var(--${c || 'milk'})`
export const mark = (c?: string | null) => `var(--${c || 'milk'}-d)`
export const tint = (c?: string | null) => ({ '--c': fill(c), '--d': mark(c) }) as CSSProperties

export function Btn({ children, kind = 'plain', busy, className, ...p }: { kind?: 'main' | 'plain' | 'soft' | 'bad'; busy?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cx('btn', kind, className)} disabled={busy || p.disabled} aria-busy={busy} {...p}>{children}</button>
}
export function IconBtn({ label, children, className, ...p }: { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cx('icon-btn', className)} aria-label={label} title={label} {...p}>{children}</button>
}
export function Tick({ on, onChange, label, color = 'green', disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; color?: string; disabled?: boolean }) {
  return <button type="button" role="checkbox" aria-checked={on} aria-label={label} disabled={disabled} className={cx('tick', on && 'on')} style={tint(color)} onClick={(e) => { e.stopPropagation(); onChange(!on) }}>
    <svg viewBox="0 0 12 12" width="12" height="12" shapeRendering="crispEdges" aria-hidden="true"><path d="M1 6h2v2h2v-2h2v-2h2v-2h2v2h-2v2h-2v2h-2v2h-2v-2h-2z" fill="currentColor" /></svg></button>
}
export function Page({ title, note, action, children, tables, className }: { title: string; note?: ReactNode; action?: ReactNode; children: ReactNode; tables?: Table[]; className?: string }) {
  return <div className={cx('page', className)}><header className="page-head"><div><h1>{title}</h1>{note && <p>{note}</p>}</div>{action && <div className="page-act">{action}</div>}</header>{tables ? <Ready tables={tables}>{children}</Ready> : children}</div>
}
/** Skeleton while loading, retry when loading fails, content otherwise. */
export function Ready({ tables, children }: { tables: Table[]; children: ReactNode }) {
  const { loading, error, retry } = useLoad(tables)
  if (error) return <Empty art="cursor" title="This page could not load" text="Your records are safe. Check your connection, then try again." action={<Btn kind="main" onClick={retry}>Try again</Btn>} />
  if (loading) return <div className="skeleton" aria-busy="true" aria-label="Loading"><i /><i /><i /></div>
  return <>{children}</>
}
export type Shape = 'plain' | 'window' | 'note' | 'ticket' | 'folder'
export function Card({ title, art, shape = 'plain', color, action, children, className, style, id }: { title?: ReactNode; art?: Art; shape?: Shape; color?: string; action?: ReactNode; children?: ReactNode; className?: string; style?: CSSProperties; id?: string }) {
  return <section id={id} className={cx('card', shape, className)} style={{ ...tint(color), ...style }}>
    {(title || action) && <header className="card-head">{art && <Pixel name={art} size={18} />}<h2>{title}</h2>{action && <div className="card-act">{action}</div>}</header>}
    <div className="card-body">{children}</div></section>
}
export function Empty({ art, title, text, action, small }: { art: Art; title: string; text?: ReactNode; action?: ReactNode; small?: boolean }) {
  return <div className={cx('empty', small && 'small')}><Pixel name={art} size={small ? 32 : 56} /><strong>{title}</strong>{text && <p>{text}</p>}{action}</div>
}
export function Bar({ value, color = 'green', label }: { value: number; color?: string; label: string }) {
  return <div className="bar" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} style={tint(color)}><i style={{ transform: `scaleX(${Math.min(100, Math.max(0, value)) / 100})` }} /></div>
}
export function Ring({ value, size = 96, color = 'green', label, children }: { value: number; size?: number; color?: string; label: string; children?: ReactNode }) {
  const r = 42, c = 2 * Math.PI * r
  return <div className="ring" role="img" aria-label={`${label}: ${value}%`} style={{ width: size, height: size, ...tint(color) }}><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r={r} /><circle className="on" cx="50" cy="50" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, value) / 100)} style={{ opacity: value ? 1 : 0 }} /></svg><div>{children ?? <b>{value}%</b>}</div></div>
}
export function Tabs<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, string][]; label: string }) {
  return <div className="tabs" role="group" aria-label={label}>{options.map(([v, l]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{l}</button>)}</div>
}
export function Stepper({ label, onPrev, onNext, onToday, children }: { label: string; onPrev: () => void; onNext: () => void; onToday?: () => void; children: ReactNode }) {
  return <div className="stepper"><IconBtn label={`Previous ${label}`} onClick={onPrev}><ChevronLeft size={18} /></IconBtn><span aria-live="polite">{children}</span><IconBtn label={`Next ${label}`} onClick={onNext}><ChevronRight size={18} /></IconBtn>{onToday && <Btn kind="soft" className="sm" onClick={onToday}>Today</Btn>}</div>
}
export function ColorPick({ value, onChange, label = 'Colour', none }: { value: string; onChange: (c: string) => void; label?: string; none?: boolean }) {
  return <div className="swatches" role="radiogroup" aria-label={label}>{none && <button type="button" role="radio" aria-checked={!value} aria-label="Automatic" title="Automatic" className="sw none" onClick={() => onChange('')} />}{colors.map((c) => <button type="button" key={c} role="radio" aria-checked={c === value} aria-label={c} title={c} className="sw" style={tint(c)} onClick={() => onChange(c)} />)}</div>
}
export function Stars({ value, onChange }: { value: number | null; onChange?: (n: number | null) => void }) {
  if (!onChange) return value ? <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} fill={n <= value ? 'currentColor' : 'none'} />)}</span> : null
  return <span className="stars edit" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => onChange(value === n ? null : n)}><Star size={20} fill={n <= (value ?? 0) ? 'currentColor' : 'none'} /></button>)}</span>
}
export const Chip = ({ color, children }: { color?: string | null; children: ReactNode }) => <span className="chip" style={tint(color)}>{children}</span>

export function Dialog({ title, onClose, children, wide, guard }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; guard?: () => boolean }) {
  const ref = useRef<HTMLDialogElement>(null), id = useId()
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  const close = () => { if (!guard || guard()) onClose() }
  return <dialog ref={ref} className={cx('dialog', wide && 'wide')} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); close() }} onPointerDown={(e) => { if (e.target === ref.current) close() }}>
    <div className="dialog-in"><header><h2 id={id}>{title}</h2><IconBtn label="Close" onClick={close}><X size={18} /></IconBtn></header>{children}</div></dialog>
}
interface Ask { title: string; body?: string; action: string; typed?: string; resolve: (v: boolean) => void }
const asks = store<Ask | null>(null)
/** Confirmation before anything destructive. */
export const ask = (a: Omit<Ask, 'resolve'>) => new Promise<boolean>((resolve) => asks.set({ ...a, resolve }))
export function Asker() {
  const a = asks.use(), [t, setT] = useState(''); useEffect(() => setT(''), [a]); if (!a) return null
  const end = (v: boolean) => { a.resolve(v); asks.set(null) }
  return <Dialog title={a.title} onClose={() => end(false)}>{a.body && <p className="muted">{a.body}</p>}{a.typed && <label className="field"><span>Type {a.typed} to confirm</span><input autoFocus value={t} onChange={(e) => setT(e.target.value)} /></label>}<footer><Btn onClick={() => end(false)}>Cancel</Btn><Btn kind="bad" disabled={!!a.typed && t !== a.typed} onClick={() => end(true)}>{a.action}</Btn></footer></Dialog>
}
export class Boundary extends Component<{ children: ReactNode; k?: string }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidUpdate(p: { k?: string }) { if (p.k !== this.props.k && this.state.bad) this.setState({ bad: false }) }
  render() { return this.state.bad ? <Empty art="cursor" title="This page hit a problem" text="Nothing you saved is affected. Reload to carry on." action={<Btn kind="main" onClick={() => location.reload()}>Reload</Btn>} /> : this.props.children }
}
/** Waits for a pause before running, but never lets the page close or hide with something still waiting. */
export function useDebounced<A extends unknown[]>(f: (...a: A) => void, ms: number) {
  const t = useRef<ReturnType<typeof setTimeout>>(undefined), g = useRef(f), last = useRef<A | null>(null); g.current = f
  const now = useRef(() => { clearTimeout(t.current); const a = last.current; last.current = null; if (a) g.current(...a) }).current
  useEffect(() => { const h = () => { if (document.hidden) now() }; document.addEventListener('visibilitychange', h); addEventListener('pagehide', now); return () => { document.removeEventListener('visibilitychange', h); removeEventListener('pagehide', now); now() } }, [])
  return useRef((...a: A) => { last.current = a; clearTimeout(t.current); t.current = setTimeout(now, ms) }).current
}
