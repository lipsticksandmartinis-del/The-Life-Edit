/** The companion, drawn as see-through layers on one pixel grid: body, closed eyes, whatever it is wearing, then a prop. They move as one, so nothing slips during an animation. */
import { memo, useMemo } from 'react'
import { dressed, fits, planned, type Dot, type Pet } from '@/config/companion'
import { colours, layers } from './pixel'
export type Pose = 'idle' | 'work' | 'rest' | 'cheer'
const paths = (dots: Dot[]) => { const by = new Map<string, string>(); for (const [x, y, c] of new Map(dots.map((d) => [`${d[0]},${d[1]}`, d])).values()) by.set(c, `${by.get(c) ?? ''}M${x} ${y}h1v1h-1z`); return [...by].map(([c, d]) => <path key={c} d={d} fill={colours[c]} />) }
const art = (rows: string, x0: number, y0: number): Dot[] => rows.split('/').flatMap((s, y) => [...s].flatMap((c, x): Dot[] => (c === '.' ? [] : [[x0 + x, y0 + y, c]])))
const Z = 'kkk/..k/.k./k../kkk', S = '.y./ywy/.y.'
/** Room around the body, in pixels, for hats, floating bits and the laptop. */
export const pads = (side?: boolean) => ({ top: 7, left: side ? 8 : 4, right: 4, bottom: 1 })
export const Buddy = memo(function Buddy({ pet, wear = [], pose = 'idle', className, preview }: { pet: string; wear?: string[]; pose?: Pose; className?: string; preview?: boolean }) {
  const id = (pet in fits ? pet : 'cat') as Pet, f = fits[id], { w, h, paths: body } = layers(id), pad = pads(f.side), key = wear.join()
  const parts = useMemo(() => ({ lids: paths(f.lids), wear: dressed(key.split(','), preview ? planned : []).map((x) => <g key={x.id} data-wear={x.id}>{paths(x.draw(f))}</g>), desk: paths(f.side ? art('kkk...../kSBk..../kSBBk.../.kSBBk../..kkkkkk', id === 'duckling' ? -7 : -6, h - 5) : art('kkkkkkkk/kSSqqSSk/kSSSSSSk/kkkkkkkk', Math.round(w / 2) - 4, h - 3)) }), [f, key, h, w, preview])
  const W = w + pad.left + pad.right, H = h + pad.top + pad.bottom
  return <svg className={`buddy ${pose} ${className ?? ''}`} data-pose={pose} viewBox={`${-pad.left} ${-pad.top} ${W} ${H}`} style={{ width: `calc(var(--px, 4px) * ${W})`, height: `calc(var(--px, 4px) * ${H})` }} shapeRendering="crispEdges" aria-hidden="true">
    <g className="b-all"><g className="b-breathe">{body.map(([c, d]) => <path key={c} d={d} fill={c} />)}<g className="b-lids">{parts.lids}</g>{parts.wear}</g></g>
    {pose === 'work' && <g className="b-desk">{parts.desk}</g>}
    {pose === 'rest' && <g className="b-z"><g>{paths(art(Z, w - 1, -5))}</g><g>{paths(art('kk/.k/k./kk', w - 3, 1))}</g></g>}
    {pose === 'cheer' && <g className="b-spark"><g>{paths(art(S, -4, -3))}</g><g>{paths(art(S, w + 1, 1))}</g><g>{paths(art(S, w - 1, -7))}</g></g>}</svg>
})
