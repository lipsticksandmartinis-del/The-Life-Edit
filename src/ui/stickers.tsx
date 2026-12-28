/** Original die-cut stickers. Ids are stored on boards and pages, so keep them stable. */
import { memo, type ReactNode } from 'react'
import { Pixel, type Art } from './pixel'
const S: Record<string, ReactNode> = {
  cherries: <><path d="M52 14C40 26 30 38 30 58M52 14c10 14 20 22 20 38" fill="none" stroke="#3E7D3A" strokeWidth="4" strokeLinecap="round" /><path d="M52 14c10-12 26-8 30 0-10 8-22 8-30 0z" fill="#6DB45D" /><circle cx="29" cy="70" r="16" fill="#D3264A" /><circle cx="70" cy="65" r="16" fill="#E2375A" /><path d="M20 66a9 9 0 0 1 7-7M61 61a9 9 0 0 1 7-7" fill="none" stroke="#FFC9D6" strokeWidth="3.5" strokeLinecap="round" /></>,
  bow: <><path d="M50 40C36 18 10 14 10 34s6 30 40 14z" fill="#F08DB6" /><path d="M50 40c14-22 40-26 40-6s-6 30-40 14z" fill="#F08DB6" /><path d="M46 48L28 86l12-4 6 8 8-38zM54 48l18 38-12-4-6 8-6-38z" fill="#E56C9E" /><path d="M20 30c8 2 18 8 26 14M80 30c-8 2-18 8-26 14" fill="none" stroke="#C94A80" strokeWidth="2.5" strokeLinecap="round" /><rect x="42" y="34" width="16" height="19" rx="7" fill="#F9BBD9" /></>,
  star: <><path d="M50 8l12 27 29 3-22 20 7 29-26-15-26 15 7-29L9 38l29-3z" fill="#F6CF55" strokeLinejoin="round" stroke="#F6CF55" strokeWidth="6" /><path d="M42 48v5M58 48v5M43 61c4 5 10 5 14 0" fill="none" stroke="#5B4310" strokeWidth="3.5" strokeLinecap="round" /></>,
  heart: <><path d="M50 86C14 60 8 44 12 30c5-16 28-18 38 0 10-18 33-16 38 0 4 14-2 30-38 56z" fill="#E8407E" /><path d="M22 36c1-7 7-11 13-9" fill="none" stroke="#FFD3E4" strokeWidth="5" strokeLinecap="round" /></>,
  butterfly: <><path d="M48 46C38 14 8 12 10 32c1 16 20 22 38 20zM52 46c10-32 40-34 38-14-1 16-20 22-38 20z" fill="#A68AE6" /><path d="M48 52C28 50 16 62 22 76c6 10 22 4 26-18zM52 52c20-2 32 10 26 24-6 10-22 4-26-18z" fill="#F3A9CF" /><circle cx="24" cy="31" r="5" fill="#fff" /><circle cx="76" cy="31" r="5" fill="#fff" /><path d="M50 34v44M50 36c-2-8-6-12-10-14M50 36c2-8 6-12 10-14" stroke="#3B2F55" strokeWidth="4" strokeLinecap="round" fill="none" /></>,
  flower: <>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="50" cy="26" rx="16" ry="19" fill="#FFF" stroke="#F4C4E5" strokeWidth="2" transform={`rotate(${a} 50 50)`} />)}<circle cx="50" cy="50" r="13" fill="#F6CF55" /><path d="M45 48v2M55 48v2M46 55c3 2 5 2 8 0" stroke="#7B5A10" strokeWidth="2.5" strokeLinecap="round" fill="none" /></>,
  pearls: <>{Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.05 + (i / 10) * 0.9); return <g key={i}><circle cx={50 - 40 * Math.cos(a)} cy={22 + 48 * Math.sin(a)} r={i === 5 ? 9 : 6.5} fill="#F7EDE6" stroke="#D9C6BC" strokeWidth="1.5" /><circle cx={48 - 40 * Math.cos(a)} cy={20 + 48 * Math.sin(a)} r="1.8" fill="#fff" /></g> })}</>,
  window: <><rect x="10" y="18" width="80" height="62" rx="4" fill="#FFFDFA" stroke="#2B2730" strokeWidth="3" /><path d="M11 20h78v14H11z" fill="#DCD1F4" stroke="#2B2730" strokeWidth="3" /><rect x="74" y="23" width="8" height="8" fill="#F4C4E5" stroke="#2B2730" strokeWidth="2" /><path d="M50 70C34 58 34 46 42 45c4 0 7 3 8 6 1-3 4-6 8-6 8 1 8 13-8 25z" fill="#E8407E" /></>,
  sparkle: <><path d="M44 10c3 24 10 32 34 36-24 4-31 12-34 36-3-24-10-32-34-36 24-4 31-12 34-36z" fill="#BFDDF7" /><path d="M78 58c1 10 4 13 14 15-10 2-13 5-14 15-1-10-4-13-14-15 10-2 13-5 14-15z" fill="#F4C4E5" /></>,
  key: <><path d="M36 50h52v12h-8v-6h-8v10h-8V56H36z" fill="#E3B04B" /><circle cx="26" cy="50" r="18" fill="#E3B04B" /><path d="M26 58c-8-6-9-12-5-13 3 0 4 2 5 4 1-2 2-4 5-4 4 1 3 7-5 13z" fill="#fff" /></>,
}
const label = (t: string, c: string, r: number) => <g transform={`rotate(${r} 50 50)`}><path d="M4 36l92-3-2 32-88 2z" fill={c} /><text x="50" y="58" textAnchor="middle" fontFamily="'DM Sans Variable', sans-serif" fontSize="17" fontWeight="700" fill="#2B2730" stroke="none">{t}</text></g>
Object.assign(S, { 'label-yes': label('yes, this', '#F4C4E5', -4), 'label-note': label('note to self', '#FAE9AA', 3), 'label-more': label('more of this', '#D4E5CD', -3), 'label-soon': label('coming soon', '#D2E4F6', 4), 'label-mine': label('mine', '#DCD1F4', -2) })
const pixels: Art[] = ['heart', 'star', 'bow', 'cherry', 'cursor', 'smile', 'camera', 'flower', 'moon', 'crown']
export const stickers = [...Object.keys(S), ...pixels.map((p) => `px-${p}`)]
export const stickerName = (id: string) => (id.startsWith('px-') ? `pixel ${id.slice(3)}` : id.replace('label-', 'label ').replace('-', ' '))
export const Sticker = memo(function Sticker({ id }: { id: string }) {
  if (id.startsWith('px-')) return <Pixel name={id.slice(3) as Art} size={100} className="sticker-px" />
  const s = S[id] ?? S.heart
  return <svg viewBox="0 0 100 100" className="sticker" aria-hidden="true"><g stroke="#fff" strokeWidth="9" strokeLinejoin="round" className="cut">{s}</g>{s}</svg>
})
