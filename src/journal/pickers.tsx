/** The same controls dress the journal in the shop and in settings. */
import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { archetypes, portrait, type Archetype } from '@/config/archetypes'
import { charmTypes, covers, elastics, leathers, manifestations, MAX_CHARMS } from '@/config/journal'
import type { Charm } from '@/data/types'
import { cx, IconBtn } from '@/ui/kit'
import { Pixel, type Art } from '@/ui/pixel'
import { arrayMove, Arrows, SortList } from '@/ui/sort'
import { charmFile, coverFile, type Look } from './Journal'
type P = { look: Look; set: (p: Partial<Look>) => void }
export function CoverPick({ look, set }: P) {
  return <><div className="swatch-row" role="radiogroup" aria-label="Cover">{covers.map((c) => <button type="button" key={c.id} role="radio" aria-checked={look.cover === c.id} className="cover-sw" onClick={() => set({ cover: c.id })}><span><img src={coverFile({ cover: c.id, cover_color: look.cover_color })} alt="" /></span>{c.name}</button>)}</div>
    <AnimatePresence initial={false}>{look.cover === 'solid' && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}><Dots label="Leather colour" items={leathers} value={look.cover_color} onChange={(cover_color) => set({ cover_color })} /></motion.div>}</AnimatePresence></>
}
export function Dots({ label, items, value, onChange }: { label: string; items: { id: string; name: string; hex: string }[]; value: string; onChange: (v: string) => void }) {
  return <div className="dots"><span>{label}: <b>{items.find((i) => i.id === value)?.name}</b></span><div role="radiogroup" aria-label={label}>{items.map((i) => <button type="button" key={i.id} role="radio" aria-checked={i.id === value} aria-label={i.name} title={i.name} style={{ background: i.hex }} onClick={() => onChange(i.id)} />)}</div></div>
}
/** `earned` lists the charms someone has earned. Without it, as when setting up a journal, only the free ones are offered. */
export function CharmPick({ look, set, earned }: P & { earned?: string[] }) {
  const list = look.charms, full = list.length >= MAX_CHARMS, put = (charms: Charm[]) => set({ charms })
  return <><Dots label="Elastic" items={elastics} value={look.elastic} onChange={(elastic) => set({ elastic })} />
    <div className="charm-tray" role="group" aria-label="Charms to add">{charmTypes.filter((c) => !c.earned || earned?.includes(c.id)).map((c) => <button type="button" key={c.id} disabled={full} aria-label={`Add ${c.name}`} onClick={() => put([...list, { key: Math.random().toString(36).slice(2, 9), type: c.id, ...(c.id === 'initial' && { letter: 'A' }) }])}><img src={charmFile({ type: c.id })} alt="" /><span>{c.name}</span></button>)}</div>
    <p className="muted small" aria-live="polite">{list.length ? `${list.length} of ${MAX_CHARMS} on your elastic. Drag to reorder.` : 'Tap a charm to clip it on.'}</p>
    <SortList items={list.map((c) => ({ ...c, id: c.key }))} onMove={(n) => put(n.map(({ id: _, ...c }) => c))} className="charm-list" render={(c, h) => { const i = list.findIndex((x) => x.key === c.key), name = charmTypes.find((t) => t.id === c.type)?.name ?? c.type
      return <div className="charm-row">{h}<img src={charmFile(c)} alt="" /><span>{name}</span>{c.type === 'initial' && <select aria-label="Letter" value={c.letter} onChange={(e) => put(list.map((x) => (x.key === c.key ? { ...x, letter: e.target.value } : x)))}>{[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => <option key={l}>{l}</option>)}</select>}<Arrows i={i} n={list.length} what={name} move={(to) => put(arrayMove(list, i, to))} /><IconBtn className="sm" label={`Remove ${name}`} onClick={() => put(list.filter((x) => x.key !== c.key))}><X size={14} /></IconBtn></div> }} /></>
}
export function ManifestPick({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <div className="field"><label htmlFor="mani">Your manifestation for the year</label><textarea id="mani" rows={2} maxLength={280} placeholder="Write your own, or pick one below" value={value} onChange={(e) => onChange(e.target.value)} /><div className="mani">{manifestations.map((m) => <button type="button" key={m} aria-pressed={m === value} onClick={() => onChange(m)}>{m}</button>)}</div></div>
}
const emblem: Record<string, Art> = { strategist: 'crown', 'free-spirit': 'sun', siren: 'eye', columnist: 'pen', advocate: 'flower', scholar: 'book', stylist: 'hanger', ruler: 'lips', reinventor: 'butterfly', perfectionist: 'spoon', apprentice: 'bag', editor: 'scissors', 'truth-teller': 'mirror', heir: 'gem', partner: 'tower' }
export const Emblem = ({ id, size = 40 }: { id: string; size?: number }) => <Pixel name={emblem[id] ?? 'star'} size={size} />
/** The archetype's picture, or the pixel emblem when there is no picture. */
export const ArcArt = ({ a, size }: { a: Archetype; size: number }) => { const src = portrait(a); return <span className={cx('arc-art', src && 'photo')}>{src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <Emblem id={a.id} size={size} />}</span> }
export function ArcPick({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return <div className="arcs" role="radiogroup" aria-label="Archetype">{archetypes.map((a) => <button type="button" key={a.id} role="radio" aria-checked={a.id === value} className="arc" style={{ '--a': a.palette[0], '--b': a.palette[1], '--e': a.palette[2] } as React.CSSProperties} onClick={() => onChange(a.id)}><ArcArt a={a} size={44} /><b>{a.title}</b><small>{a.keywords}</small></button>)}</div>
}
export function ArcDetail({ a }: { a: Archetype }) {
  return <div className="arc-detail" style={{ '--a': a.palette[0], '--b': a.palette[1], '--e': a.palette[2] } as React.CSSProperties}><div className="arc-top"><ArcArt a={a} size={52} /><div><h3>{a.title}</h3><p className="muted">{a.keywords}</p></div></div><p>{a.description}</p><p className="hand">{a.affirmation}</p>
    <div className="arc-cols"><div><h4>Habits to try</h4><ul>{a.habits.map(([h, i]) => <li key={h}><Pixel name={i as Art} size={16} />{h}</li>)}</ul></div><div><h4>Goals to borrow</h4><ul>{a.goals.map((g) => <li key={g}>{g}</li>)}</ul><h4>Side quests</h4><ul>{a.quests.map((g) => <li key={g}>{g}</li>)}</ul></div></div></div>
}
export const cxl = cx
