import type { Drink } from '@/config/studio'
import { Pixel } from './pixel'
/** A glass of the chosen drink, drawn in pixels. `left` is how much remains, from 1 to 0. */
export function Cup({ d, left = 1, size = 64, className }: { d: Drink; left?: number; size?: number; className?: string }) {
  const rows = 11, full = Math.round(rows * Math.max(0, Math.min(1, left))), y = 4 + rows - full, w = 9, x = 2
  return <svg className={className} viewBox="0 0 14 16" width={(size * 14) / 16} height={size} shapeRendering="crispEdges" aria-hidden="true">
    {d.iced && <path d="M8 0h2v1h-1v4h-1z" fill="#D9468F" />}<rect x={x - 1} y="3" width={w + 2} height="13" fill="#27252C" /><rect x={x} y="3" width={w} height="12" fill="#EAF3F6" />
    {full > 0 && <><rect x={x} y={y} width={w} height={full} fill={d.liquid} /><rect x={x} y={y} width={w} height={Math.min(2, full)} fill={d.top} /></>}
    {d.iced && full > 3 && <path d={`M3 ${y + 1}h2v2h-2zM7 ${y + 2}h2v2h-2z`} fill="#FFFFFFB0" />}{!d.iced && <path d="M12 6h2v6h-2v-1h1v-4h-1z" fill="#27252C" />}<rect x={x + 1} y="4" width="1" height="9" fill="#FFFFFF99" /></svg>
}
export const Stamps = ({ n }: { n: number }) => <div className="stamps" role="img" aria-label={`${n} of 10 stamps`}>{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < n ? 'on' : undefined}>{i < n && <Pixel name="cup" size={24} />}</i>)}</div>
