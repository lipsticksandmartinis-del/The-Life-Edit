import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { platforms, undecided, type Platform } from '@/config/platforms'
import { asUrl } from '@/lib/url'
import { Btn, IconBtn } from './kit'
/** One or more platforms, each with an optional link straight to the title. */
export function PlatformPick({ value, onChange, id }: { value: Platform[]; onChange: (v: Platform[]) => void; id: string }) {
  const [other, setOther] = useState<string | null>(null), has = (n: string) => value.some((p) => p.name === n), own = value.filter((p) => !platforms.includes(p.name)), toggle = (n: string) => onChange(has(n) ? value.filter((p) => p.name !== n) : [...value, { name: n, url: '' }])
  const add = () => { const n = (other ?? '').trim().slice(0, 60); if (!n) return; const known = platforms.find((p) => p.toLowerCase() === n.toLowerCase()) ?? n; if (!value.some((p) => p.name.toLowerCase() === known.toLowerCase()) && value.length < 20) onChange([...value, { name: known, url: '' }]); setOther(null) }
  return <div className="plats" id={id} role="group" aria-label="Where to watch"><div className="plat-row">{platforms.map((n) => <button type="button" key={n} className="plat" aria-pressed={has(n)} onClick={() => toggle(n)}>{n}</button>)}{own.map((p) => <button type="button" key={p.name} className="plat" aria-pressed="true" onClick={() => toggle(p.name)}>{p.name}</button>)}<button type="button" className="plat" aria-pressed={other !== null} onClick={() => setOther(other === null ? '' : null)}>Other</button><button type="button" className="plat" aria-pressed={!value.length} onClick={() => onChange([])}>{undecided}</button></div>
    {other !== null && <div className="row"><input autoFocus aria-label="Platform name" placeholder="Platform name" maxLength={60} value={other} onChange={(e) => setOther(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} /><Btn className="sm" disabled={!other.trim()} onClick={add}><Plus size={14} />Add</Btn></div>}
    {value.map((p, i) => { const bad = !!p.url && !asUrl(p.url); return <div className="plat-link" key={p.name}><label htmlFor={`${id}-${i}`}>{p.name}</label><input id={`${id}-${i}`} inputMode="url" placeholder="Link to watch (optional)" maxLength={2000} aria-invalid={bad || undefined} value={p.url} onChange={(e) => onChange(value.map((x) => (x === p ? { ...x, url: e.target.value } : x)))} /><IconBtn className="sm" label={`Remove ${p.name}`} onClick={() => toggle(p.name)}><X size={14} /></IconBtn>{bad && <small className="err">Enter a web address, like https://example.com.</small>}</div> })}</div>
}
/** Cleans links before saving. Null means one of them is not a web address. */
export const readyPlatforms = (l: Platform[]) => { const out = l.map((p) => ({ name: p.name, url: p.url.trim() ? (asUrl(p.url)?.href ?? null) : '' })); return out.some((p) => p.url === null) ? null : (out as Platform[]) }
