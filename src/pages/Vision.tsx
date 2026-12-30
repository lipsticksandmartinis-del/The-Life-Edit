import { ArrowDownToLine, ArrowUpToLine, Image as Picture, MoreHorizontal, Pencil, Plus, Quote, RotateCw, Smile, Trash2, Type } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { saveProfile, useProfile } from '@/auth/session'
import { db, useRows } from '@/data/db'
import type { Patch, Row } from '@/data/types'
import { ask, Btn, Card, ColorPick, cx, Empty, fill, IconBtn, Page, Tabs, tint, useDebounced } from '@/ui/kit'
import { edit, nextSort } from '@/ui/editor'
import { deleteMedia, Img } from '@/ui/image'
import { isScene, Scene, sceneName, ScenePick } from '@/ui/scenes'
import { Sticker, stickerName, stickers } from '@/ui/stickers'
import { Archive, editInspiration } from './Archive'
type Item = Row<'board_items'>
/** Positions and sizes are percentages of the board, so a layout made on a laptop holds on a phone. */
export function Vision() {
  const p = useProfile(), boards = [...useRows('boards')].sort((a, b) => a.sort - b.sort), [id, setId] = useState(''), b = boards.find((x) => x.id === id) ?? boards[0], [man, setMan] = useState<string | null>(null), save = useDebounced((manifesto: string) => void saveProfile(p, { manifesto }).catch(() => {}), 800)
  const mk = () => edit<'boards'>({ table: 'boards', noun: 'board', defaults: { sort: nextSort('boards') }, fields: [{ name: 'title', label: 'Board name', required: true }, { name: 'background', label: 'Background', type: 'color' }], saved: (r) => setId(r.id) })
  const [q, setQ] = useSearchParams(), tab = q.get('tab') === 'archive' ? 'archive' : 'board', tabs = <Tabs label="Show" value={tab} onChange={(t) => setQ(t === 'archive' ? { tab: t } : {})} options={[['board', 'Board'], ['archive', 'Inspiration Archive']]} />
  if (tab === 'archive') return <Page title="The Inspiration Archive" tables={['inspirations', 'categories']} action={<>{tabs}<Btn kind="main" onClick={() => editInspiration()}><Plus size={16} />Link</Btn></>}><Archive /></Page>
  return <Page title="Vision board" tables={['boards', 'board_items', 'media', 'profiles']} action={<>{tabs}{boards.length > 1 && <select aria-label="Board" value={b?.id} onChange={(e) => setId(e.target.value)}>{boards.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select>}{b && <Btn onClick={mk}><Plus size={16} />Board</Btn>}</>}>
    {b ? <Board key={b.id} b={b} /> : <Empty art="eye" title="Picture the year" text="Pin pictures, words and stickers until it looks like where you are going." action={<Btn kind="main" onClick={() => void db.insert('boards', { title: 'My 2027', background: 'milk' }).catch(() => {})}>Start a board</Btn>} />}
    <div className="cols-2"><Card shape="note" color="yellow" art="pen" title="My manifesto"><textarea className="hand" rows={8} maxLength={20000} aria-label="Manifesto" placeholder={'I believe…\nI am done with…\nI will always make time for…'} value={man ?? p.manifesto} onChange={(e) => { setMan(e.target.value); save(e.target.value) }} /></Card><Card shape="ticket" color="pink" art="sparkle" title="Manifestation for the year" className="center"><p className="mani-show">{p.manifestation || 'You have not chosen one yet.'}</p><a className="link" href="/settings" onClick={(e) => { e.preventDefault(); edit<'profiles'>({ table: 'profiles', noun: 'manifestation', row: p as never, remove: false, fields: [{ name: 'manifestation', label: 'Your words for the year', type: 'area', max: 280 }] }) }}>Change it</a></Card></div></Page>
}
function Board({ b }: { b: Row<'boards'> }) {
  const items = useRows('board_items').filter((i) => i.board_id === b.id).sort((x, y) => x.z - y.z), [sel, setSel] = useState<string | null>(null), [live, setLive] = useState<{ id: string; p: Partial<Item> } | null>(null), [tray, setTray] = useState<'' | 'pictures' | 'stickers'>(''), box = useRef<HTMLDivElement>(null), cur = items.find((i) => i.id === sel), top = Math.max(0, ...items.map((i) => i.z)) + 1
  const ratio = 16 / 10, add = async (x: Partial<Item>) => { try { const r = await db.insert('board_items', { board_id: b.id, kind: 'text', x: 34 + Math.random() * 14, y: 30 + Math.random() * 14, z: top, ...x } as never); setSel((r as Item).id) } catch { /* toast offers retry */ } }, up = (id: string, patch: Patch<'board_items'>) => void db.update('board_items', id, patch).catch(() => {})
  const picture = (id: string) => void add({ kind: 'image', content: id, w: 30, h: 30, x: 6 + Math.random() * 58, y: 4 + Math.random() * 60 })
  const drop = (i: Item) => { setSel(null); void db.remove('board_items', i.id).then(() => (i.media_id ? deleteMedia([i.media_id]) : undefined)).catch(() => {}) }
  const grab = (e: React.PointerEvent, i: Item, mode: 'move' | 'size' | 'spin') => {
    if (e.button) return; if ((e.target as HTMLElement).tagName === 'TEXTAREA' && sel === i.id && mode === 'move') return; e.preventDefault(); e.stopPropagation(); setSel(i.id); (e.currentTarget as HTMLElement).closest<HTMLElement>('.pin')?.focus({ preventScroll: true })
    const r = box.current!.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, cx0 = r.left + ((i.x + i.w / 2) / 100) * r.width, cy0 = r.top + ((i.y + i.h / 2) / 100) * r.height; let p: Partial<Item> = {}
    const mv = (ev: PointerEvent) => { const dx = ((ev.clientX - x0) / r.width) * 100, dy = ((ev.clientY - y0) / r.height) * 100
      if (mode === 'move') p = { x: Math.max(-i.w / 2, Math.min(100 - i.w / 2, i.x + dx)), y: Math.max(-i.h / 2, Math.min(100 - i.h / 2, i.y + dy)) }
      else if (mode === 'size') { const w = Math.max(5, Math.min(100, i.w + dx)); p = i.kind === 'image' || i.kind === 'sticker' ? { w, h: (i.h * w) / i.w } : { w, h: Math.max(5, Math.min(100, i.h + dy)) } }
      else p = { rotation: Math.round((Math.atan2(ev.clientY - cy0, ev.clientX - cx0) * 180) / Math.PI + 90) }
      setLive({ id: i.id, p }) }, end = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); if (Object.keys(p).length) up(i.id, p); setLive(null) }
    addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end)
  }
  const keys = (e: React.KeyboardEvent, i: Item) => { if ((e.target as HTMLElement).tagName === 'TEXTAREA') return; const s = e.shiftKey ? 5 : 1, m: Record<string, Patch<'board_items'>> = { ArrowLeft: { x: i.x - s }, ArrowRight: { x: i.x + s }, ArrowUp: { y: i.y - s }, ArrowDown: { y: i.y + s }, '+': { w: i.w * 1.06, h: i.h * 1.06 }, '=': { w: i.w * 1.06, h: i.h * 1.06 }, '-': { w: Math.max(4, i.w * 0.94), h: Math.max(4, i.h * 0.94) }, r: { rotation: i.rotation + 5 } }; if (m[e.key]) { e.preventDefault(); up(i.id, m[e.key]) } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); drop(i) } }
  return <section className="board-wrap"><div className="board-tools" role="toolbar" aria-label="Board tools"><Btn aria-expanded={tray === 'pictures'} onClick={() => setTray(tray === 'pictures' ? '' : 'pictures')}><Picture size={16} />Pictures</Btn><Btn onClick={() => void add({ kind: 'text', w: 24, h: 14, content: '', color: 'yellow' })}><Type size={16} />Text</Btn><Btn onClick={() => void add({ kind: 'quote', w: 34, h: 20, content: '' })}><Quote size={16} />Quote</Btn><Btn aria-expanded={tray === 'stickers'} onClick={() => setTray(tray === 'stickers' ? '' : 'stickers')}><Smile size={16} />Stickers</Btn>
    <IconBtn label="Board settings" onClick={() => edit<'boards'>({ table: 'boards', noun: 'board', row: b, fields: [{ name: 'title', label: 'Board name', required: true }, { name: 'background', label: 'Background', type: 'color' }], remove: async () => { const m = items.map((i) => i.media_id); await db.remove('boards', b.id); await deleteMedia(m) } })}><MoreHorizontal size={18} /></IconBtn>
    {cur && <span className="board-sel">{(cur.kind === 'text' || cur.kind === 'quote') && <ColorPick value={cur.color} none label="Block colour" onChange={(color) => up(cur.id, { color })} />}<IconBtn label="Bring to front" onClick={() => up(cur.id, { z: top })}><ArrowUpToLine size={16} /></IconBtn><IconBtn label="Send to back" onClick={() => up(cur.id, { z: Math.min(0, ...items.map((i) => i.z)) - 1 })}><ArrowDownToLine size={16} /></IconBtn><IconBtn label="Rotate" onClick={() => up(cur.id, { rotation: cur.rotation + 5 })}><RotateCw size={16} /></IconBtn><IconBtn label="Delete from board" onClick={() => drop(cur)}><Trash2 size={16} /></IconBtn></span>}</div>
    {tray === 'pictures' && <div className="sticker-tray"><ScenePick label="Pictures" value="" onChange={picture} /></div>}
    {tray === 'stickers' && <div className="sticker-tray">{stickers.map((s) => <button type="button" key={s} aria-label={`Add ${stickerName(s)} sticker`} onClick={() => void add({ kind: 'sticker', content: s, w: 9, h: 9 * ratio })}><Sticker id={s} /></button>)}</div>}
    <div ref={box} className="board" style={{ background: fill(b.background) }} onPointerDown={() => setSel(null)}>
      {!items.length && <p className="hand big board-empty">Pin your first picture here</p>}
      {items.map((o) => { const i = live?.id === o.id ? { ...o, ...live.p } : o; return <div key={i.id} role="group" tabIndex={0} aria-label={`${i.kind === 'image' ? 'picture' : i.kind}${i.content ? `: ${i.kind === 'sticker' ? stickerName(i.content) : i.kind === 'image' ? sceneName(i.content) : i.content}` : ''}. Arrow keys move, plus and minus resize, R rotates.`} className={cx('pin', i.kind, sel === i.id && 'sel')} style={{ left: `${i.x}%`, top: `${i.y}%`, width: `${i.w}%`, height: `${i.h}%`, zIndex: i.z + 1000, rotate: `${i.rotation}deg`, ...(i.color ? tint(i.color) : {}) }} onFocus={() => setSel(i.id)} onKeyDown={(e) => keys(e, i)} onPointerDown={(e) => grab(e, o, 'move')}>
        {i.kind === 'image' ? isScene(i.content) ? <Scene id={i.content} /> : <Img id={i.media_id} alt="" fallback="camera" /> : i.kind === 'sticker' ? <Sticker id={i.content} /> : <Words i={o} on={sel === i.id} save={(content) => up(i.id, { content })} />}
        {sel === i.id && <><span className="h-size" onPointerDown={(e) => grab(e, o, 'size')} /><span className="h-spin" onPointerDown={(e) => grab(e, o, 'spin')} /></>}</div> })}</div>
    <p className="muted small">Drag to move, pull the corner to resize, use the top handle to turn. Everything saves as you go.</p></section>
}
function Words({ i, on, save }: { i: Item; on: boolean; save: (v: string) => void }) {
  const [v, setV] = useState(i.content), put = useDebounced(save, 500), ref = useRef<HTMLTextAreaElement>(null); useEffect(() => { if (on && !i.content) ref.current?.focus() }, [on])
  return <textarea ref={ref} maxLength={2000} aria-label={i.kind === 'quote' ? 'Quote' : 'Text'} placeholder={i.kind === 'quote' ? 'A line you love' : 'Write'} readOnly={!on} value={v} onChange={(e) => { setV(e.target.value); put(e.target.value) }} />
}
export { ask, Pencil }
