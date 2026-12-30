/** One well-behaved form for every record type: validation, colours, categories, money, delete with confirmation. */
import { Plus, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { db, peek, useRows } from '@/data/db'
import type { Insert, Row, Table } from '@/data/types'
import { parseMoney, plainMoney } from '@/lib/money'
import { safeUrl } from '@/lib/url'
import { ask, Btn, ColorPick, cx, Dialog, IconBtn, Stars } from './kit'
import { deleteMedia, OldPhoto } from './image'
import { habitIcons, Pixel } from './pixel'
import { store } from './store'
import { toast } from './toast'

type V = Record<string, unknown>
export interface Field {
  name: string; label: string; type?: 'text' | 'area' | 'date' | 'time' | 'month' | 'number' | 'money' | 'select' | 'category' | 'color' | 'check' | 'url' | 'image' | 'rating' | 'days' | 'icon' | 'range' | 'custom'
  required?: boolean; half?: boolean; options?: [string, string][] | (() => [string, string][]); kind?: string; placeholder?: string; help?: string; min?: number; max?: number; show?: (v: V) => boolean; nullable?: boolean; none?: boolean
  /** For 'custom': draws the control. */
  draw?: (value: never, set: (x: unknown) => void, id: string) => ReactNode
}
export interface EditorSpec<T extends Table = Table> {
  table: T; noun: string; fields: Field[]; row?: Partial<Row<T>> | null; defaults?: Partial<Insert<T>>; wide?: boolean
  /** Last touch on the values before the default insert/update. */
  saveAs?: (v: V) => V
  /** Replace the default insert/update. Return false to keep the dialog open. */
  save?: (v: V, row: Row<T> | null) => Promise<unknown>; saved?: (r: Row<T>) => void; remove?: (() => Promise<unknown>) | false; extra?: ReactNode; check?: (v: V) => string | undefined
}
const open = store<EditorSpec | null>(null)
export const edit = <T extends Table>(s: EditorSpec<T>) => open.set(s as unknown as EditorSpec)
export const closeEditor = () => open.set(null)
export const Editor = () => { const s = open.use(); return s ? <Form key={(s.row as V | undefined)?.id as string ?? s.noun} spec={s} /> : null }
const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], full = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function CategorySelect({ kind, value, onChange, id, all }: { kind: string; value: string | null; onChange: (v: string | null) => void; id?: string; all?: string }) {
  const cats = useRows('categories').filter((c) => c.kind === kind && (!c.archived || c.id === value)).sort((a, b) => a.sort - b.sort), [adding, setAdding] = useState(false), [name, setName] = useState(''), [color, setColor] = useState('pink')
  const add = async () => { const n = name.trim(); if (!n) return; const old = cats.find((c) => c.name.toLowerCase() === n.toLowerCase()); const c = old ?? await db.insert('categories', { kind, name: n, color, sort: cats.length }).catch(() => null); if (c) { onChange(c.id); setAdding(false); setName('') } }
  if (adding) return <div className="cat-new"><input autoFocus aria-label="New category name" maxLength={60} placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void add() } }} /><ColorPick value={color} onChange={setColor} /><span><Btn className="sm" onClick={() => setAdding(false)}>Cancel</Btn><Btn className="sm" kind="main" disabled={!name.trim()} onClick={add}>Add category</Btn></span></div>
  return <div className="cat"><select id={id} aria-label={all} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}><option value="">{all ?? 'None'}</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>{!all && <IconBtn label="New category" onClick={() => setAdding(true)}><Plus size={16} /></IconBtn>}</div>
}
export function DaysPick({ value, onChange }: { value: number[]; onChange: (v: number[]) => void }) {
  return <div className="days" role="group" aria-label="Days">{[1, 2, 3, 4, 5, 6, 0].map((d) => <button type="button" key={d} aria-pressed={value.includes(d)} aria-label={full[d]} onClick={() => onChange(value.includes(d) ? value.filter((x) => x !== d) : [...value, d].sort())}>{dayNames[d]}</button>)}</div>
}
function Form({ spec }: { spec: EditorSpec }) {
  const row = spec.row && (spec.row as V).id ? (spec.row as unknown as Row<Table>) : null
  const init = (): V => { const src = { ...(spec.defaults as V), ...(spec.row as V) }; return Object.fromEntries(spec.fields.map((f) => { const v = src[f.name]; return [f.name, f.type === 'money' ? (v == null ? '' : plainMoney(v as number)) : f.type === 'time' ? (v ? String(v).slice(0, 5) : '') : f.type === 'month' ? (v ? String(v).slice(0, 7) : '') : f.type === 'days' ? (v ?? []) : f.type === 'check' ? !!v : ['image', 'category', 'rating', 'custom'].includes(f.type!) ? (v ?? null) : (v ?? '')] })) }
  const [v, setV] = useState<V>(init), [start] = useState(() => JSON.stringify(v)), [busy, setBusy] = useState(false), [errs, setErrs] = useState<Record<string, string>>({}), [general, setGeneral] = useState('')
  const set = (k: string, x: unknown) => { setV((o) => ({ ...o, [k]: x })); if (errs[k]) setErrs((e) => { const n = { ...e }; delete n[k]; return n }) }
  const shown = spec.fields.filter((f) => (!f.show || f.show(v)) && (f.type !== 'image' || !!(row as V | null)?.[f.name])), dirty = JSON.stringify(v) !== start
  const submit = async () => {
    const out: V = {}, bad: Record<string, string> = {}
    for (const f of spec.fields) {
      const x = v[f.name], vis = !f.show || f.show(v), s = typeof x === 'string' ? x.trim() : x
      if (vis && f.required && (s === '' || s == null || (Array.isArray(s) && !s.length))) { bad[f.name] = f.type === 'days' ? 'Choose at least one day.' : `Add a ${f.label.toLowerCase()}.`; continue }
      if (f.type === 'money') { const m = s === '' ? null : parseMoney(String(s)); if (s !== '' && m == null) bad[f.name] = 'Enter an amount, like 12.50.'; else if (m != null && m < 0) bad[f.name] = 'Enter a positive amount.'; else if (f.required && !m) bad[f.name] = 'Enter an amount above zero.'; out[f.name] = m }
      else if (f.type === 'number' || f.type === 'range') { const n = s === '' ? null : Number(s); if (n != null && (!Number.isFinite(n) || n < (f.min ?? -1e9) || n > (f.max ?? 1e9))) bad[f.name] = `Enter a number from ${f.min ?? 0} to ${f.max ?? 'any'}.`; out[f.name] = n == null ? (f.nullable ? null : f.min ?? 0) : Math.round(n) }
      else if (f.type === 'date' || f.type === 'time') out[f.name] = s || null
      else if (f.type === 'month') out[f.name] = s ? `${s}-01` : null
      else if (f.type === 'url') { let u = String(s); if (u && !/^https?:\/\//i.test(u)) u = /^[a-z][a-z\d+.-]*:/i.test(u) ? '!' : `https://${u}`; if (u && !safeUrl(u)) bad[f.name] = 'Enter a web address, like https://example.com.'; out[f.name] = u }
      else out[f.name] = f.nullable && s === '' ? null : s
    }
    const g = Object.keys(bad).length ? undefined : spec.check?.(out); setErrs(bad); setGeneral(g ?? ''); if (Object.keys(bad).length || g) return
    setBusy(true)
    try {
      for (const f of spec.fields) if (f.type === 'image') { const was = (row as V | null)?.[f.name] as string | null | undefined; if (was && was !== out[f.name]) (out as V & { _old?: string[] })._old = [...((out._old as string[]) ?? []), was] }
      const old = out._old as string[] | undefined; delete out._old
      let r: unknown
      if (spec.save) r = await spec.save(out, row as never)
      else if (row) r = await db.update(spec.table, (row as V).id as string, (spec.saveAs?.(out) ?? out) as never)
      else r = await db.insert(spec.table, { ...(spec.defaults as V), ...(spec.saveAs?.(out) ?? out) } as never)
      if (r === false) return
      if (old) void deleteMedia(old).catch(() => {})
      closeEditor(); if (!row) toast(`${spec.noun[0].toUpperCase() + spec.noun.slice(1)} added`); if (r && spec.saved) spec.saved(r as never)
    } catch { setGeneral('Not saved yet. Your changes are still here; try again.') } finally { setBusy(false) }
  }
  const del = async () => {
    if (!(await ask({ title: `Delete this ${spec.noun}?`, body: 'This cannot be undone.', action: `Delete ${spec.noun}` }))) return
    try { if (spec.remove) await spec.remove(); else { const m = (row as V).media_id as string | null; await db.remove(spec.table, (row as V).id as string); if (m) void deleteMedia([m]).catch(() => {}) } closeEditor(); toast(`${spec.noun[0].toUpperCase() + spec.noun.slice(1)} deleted`) } catch { /* toast already offers a retry */ }
  }
  const leave = () => { if (!dirty || busy) return true; void ask({ title: 'Discard your changes?', action: 'Discard' }).then((y) => { if (y) closeEditor() }); return false }
  return <Dialog title={`${row ? 'Edit' : 'New'} ${spec.noun}`} onClose={closeEditor} guard={leave} wide={spec.wide}>
    <form className="form" noValidate onSubmit={(e) => { e.preventDefault(); void submit() }}>
      {shown.map((f, i) => { const id = `f-${f.name}`, x = v[f.name], p = { id, 'aria-invalid': !!errs[f.name] || undefined, 'aria-describedby': errs[f.name] ? `${id}-e` : undefined, autoFocus: i === 0 && !row && (!f.type || f.type === 'text' || f.type === 'money') }
        const ctl = f.type === 'area' ? <textarea {...p} rows={4} maxLength={f.max ?? 20000} placeholder={f.placeholder} value={x as string} onChange={(e) => set(f.name, e.target.value)} />
          : f.type === 'select' ? <select {...p} value={x as string} onChange={(e) => set(f.name, e.target.value)}>{(typeof f.options === 'function' ? f.options() : f.options)!.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
          : f.type === 'category' ? <CategorySelect id={id} kind={f.kind!} value={x as string | null} onChange={(c) => set(f.name, c)} />
          : f.type === 'color' ? <ColorPick value={x as string} onChange={(c) => set(f.name, c)} none={f.none} />
          : f.type === 'rating' ? <Stars value={x as number | null} onChange={(n) => set(f.name, n)} />
          : f.type === 'image' ? (x ? <OldPhoto value={x as string} onChange={(n) => set(f.name, n)} label={f.label} /> : <p className="muted small">Deleted when you save.</p>)
          : f.type === 'custom' ? f.draw!(x as never, (n) => set(f.name, n), id)
          : f.type === 'days' ? <DaysPick value={x as number[]} onChange={(d) => set(f.name, d)} />
          : f.type === 'icon' ? <div className="icons" role="radiogroup" aria-label={f.label}>{habitIcons.map((n) => <button type="button" key={n} role="radio" aria-checked={x === n} aria-label={n} onClick={() => set(f.name, n)}><Pixel name={n} size={22} /></button>)}</div>
          : f.type === 'range' ? <div className="range"><input {...p} type="range" min={f.min} max={f.max} step={5} value={Number(x)} onChange={(e) => set(f.name, e.target.value)} /><output>{Number(x)}%</output></div>
          : f.type === 'check' ? null
          : <input {...p} type={f.type === 'money' ? 'text' : f.type === 'url' ? 'text' : f.type ?? 'text'} inputMode={f.type === 'money' ? 'decimal' : f.type === 'url' ? 'url' : undefined} min={f.min} max={f.max} placeholder={f.placeholder} maxLength={f.type === 'url' ? 2000 : f.type ? undefined : 200} value={x as string} onChange={(e) => set(f.name, e.target.value)} />
        if (f.type === 'check') return <label key={f.name} className="check"><input type="checkbox" checked={!!x} onChange={(e) => set(f.name, e.target.checked)} /><span>{f.label}{f.help && <small>{f.help}</small>}</span></label>
        return <div key={f.name} className={cx('field', f.half && 'half')}><label htmlFor={id}>{f.label}</label>{ctl}{f.help && <small>{f.help}</small>}{errs[f.name] && <small className="err" id={`${id}-e`}>{errs[f.name]}</small>}</div> })}
      {spec.extra}
      {general && <p className="err" role="alert">{general}</p>}
      <footer>{row && spec.remove !== false && <IconBtn label={`Delete ${spec.noun}`} className="del" onClick={del}><Trash2 size={17} /></IconBtn>}<Btn onClick={() => { if (leave()) closeEditor() }}>Cancel</Btn><Btn kind="main" type="submit" busy={busy}>{busy ? 'Saving' : row ? 'Save changes' : `Add ${spec.noun}`}</Btn></footer>
    </form></Dialog>
}
export const nextSort = (t: Table, f: (r: V) => boolean = () => true) => Math.max(0, ...(peek(t) as unknown as V[]).filter(f).map((r) => (r.sort as number) ?? 0)) + 1
