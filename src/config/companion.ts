/** The companion: who it can be, what it can wear and what it says. Everything is drawn in code on the companion's own pixel grid, so nothing is ever stretched or out of place.
 *  Pet and accessory ids are stored, so keep them when editing the words. */
import type { Art } from '@/ui/pixel'
export type Pet = 'cat' | 'dachshund' | 'bunny' | 'bear' | 'duckling' | 'ghost'
export const pets: [Pet, string][] = [['cat', 'Black cat'], ['dachshund', 'Dachshund'], ['bunny', 'Bunny'], ['bear', 'Teddy bear'], ['duckling', 'Duckling'], ['ghost', 'Tiny ghost']]
export const petName = (k: string) => pets.find((p) => p[0] === k)?.[1] ?? 'companion'
/** One coloured pixel: across, down, colour letter. The colours are the ones in pixel.tsx. */
export type Dot = [number, number, string]
/** Where things sit on each companion, in its own pixels. `lids` paints the eyes shut. */
export interface Fit { side?: boolean; hat: [number, number]; bow: [number, number]; eyes: [number, number, number, number][]; neck: [number, number, number]; ears: [number, number, number, number]; lids: Dot[] }
export const fits: Record<Pet, Fit> = {
  cat: { hat: [7, 3], bow: [10, 3], eyes: [[3, 6, 2, 2], [9, 6, 2, 2]], neck: [1, 12, 9], ears: [0, 13, 5, 3], lids: [[3, 6, 'k'], [4, 6, 'k'], [9, 6, 'k'], [10, 6, 'k'], [3, 7, 's'], [4, 7, 's'], [9, 7, 's'], [10, 7, 's']] },
  bunny: { hat: [6, 5], bow: [9, 5], eyes: [[3, 8, 1, 1], [8, 8, 1, 1]], neck: [1, 10, 10], ears: [0, 11, 7, 5], lids: [[2, 8, 'k'], [9, 8, 'k']] },
  bear: { hat: [6, 1], bow: [9, 1], eyes: [[3, 5, 1, 1], [8, 5, 1, 1]], neck: [2, 9, 8], ears: [0, 11, 4, 1], lids: [[2, 5, 'k'], [9, 5, 'k']] },
  ghost: { hat: [6, 0], bow: [8, 1], eyes: [[3, 4, 1, 2], [8, 4, 1, 2]], neck: [0, 11, 8], ears: [0, 11, 4, 0], lids: [[3, 4, 'w'], [8, 4, 'w'], [2, 5, 'k'], [9, 5, 'k']] },
  duckling: { side: true, hat: [6, 0], bow: [7, 1], eyes: [[5, 2, 1, 1]], neck: [3, 8, 5], ears: [7, 7, 2, 0], lids: [[4, 2, 'k']] },
  dachshund: { side: true, hat: [4, 0], bow: [5, 1], eyes: [[3, 2, 1, 1]], neck: [3, 7, 6], ears: [6, 6, 2, 0], lids: [[2, 2, 'k']] },
}
export type Slot = 'head' | 'face' | 'ears' | 'neck'
/** Rows of a small drawing, placed with its bottom centre on a point. */
const set = (rows: string, [cx, y]: [number, number]): Dot[] => { const r = rows.split('/'), w = Math.max(...r.map((x) => x.length)), x0 = Math.round(cx - w / 2), y0 = y - r.length + 1; return r.flatMap((s, j) => [...s].flatMap((c, i): Dot[] => (c === '.' ? [] : [[x0 + i, y0 + j, c]]))) }
const across = (x0: number, x1: number, y: number, f: (i: number) => string): Dot[] => Array.from({ length: x1 - x0 + 1 }, (_, i): Dot => [x0 + i, y, f(i)])
const glasses = (f: Fit): Dot[] => {
  const out: Dot[] = []
  f.eyes.forEach(([x, y, w, h], n) => { for (let i = x - 1; i <= x + w; i++) for (let j = y - 1; j <= y + h; j++) if (i === x - 1 || i === x + w || j === y - 1 || j === y + h) out.push([i, j, 'r']); const next = f.eyes[n + 1]; if (next) out.push(...across(x + w + 1, next[0] - 2, y, () => 'r')) })
  if (f.side) { const [x, y, w] = f.eyes[0]; out.push([x + w + 1, y, 'r'], [x + w + 2, y, 'r']) }
  return out
}
const headphones = (f: Fit): Dot[] => {
  const [l, r, y, top] = f.ears, cup = (x: number): Dot[] => [0, 1, 2].flatMap((j): Dot[] => [[x, y + j, 'p'], [x + 1, y + j, j === 1 ? 'q' : 'p']])
  if (f.side) return [[l, top, 'p'], [l, top + 1, 'p'], ...cup(l - 1)]
  return [...across(l + 2, r - 2, top - 1, () => 'p'), [l + 1, top, 'p'], [r - 1, top, 'p'], ...Array.from({ length: Math.max(0, y - top) }, (_, j): Dot[] => [[l, top + j, 'p'], [r, top + j, 'p']]).flat(), ...cup(l - 1), ...cup(r)]
}
const scarf = (f: Fit): Dot[] => { const [a, b, y] = f.neck, s = (i: number) => (i % 4 < 2 ? 'b' : 'B'), t = f.side ? a + 1 : b - 3; return [...across(a, b, y, s), ...across(a, b, y + 1, s), [t, y + 2, 'b'], [t + 1, y + 2, 'b'], [t, y + 3, 'B'], [t + 1, y + 3, 'B']] }
const mask = (f: Fit): Dot[] => { const [first] = f.eyes, last = f.eyes[f.eyes.length - 1], a = first[0] - 1, b = last[0] + last[2] + (f.side ? 2 : 0), y = first[1] - (first[3] > 1 ? 0 : 1), h = Math.max(3, first[3] + 1); return Array.from({ length: h }, (_, j) => across(a, b, y + j, (i) => (j === h - 1 && [1, 2, b - a - 2, b - a - 1].includes(i) ? 'w' : 'l'))).flat() }
const pearls = (f: Fit): Dot[] => { const [a, b, y] = f.neck; return across(a, b, y, (i) => (i % 2 ? 's' : 'w')) }
export interface Wear { id: string; name: string; slot: Slot; draw: (f: Fit) => Dot[]; /** The achievement in My Collection that brings it. */ earn?: string }
/** Free. The first four are there from the start; two more arrive with things people do anyway. */
export const wardrobe: Wear[] = [
  { id: 'bow', name: 'Pink bow', slot: 'head', draw: (f) => set('kk...kk/kpkkkqk/kppkppk/kpkkkpk/kk...kk', f.bow) },
  { id: 'glasses', name: 'Reading glasses', slot: 'face', draw: glasses },
  { id: 'beret', name: 'Beret', slot: 'head', draw: (f) => set('.....k..../..kkkkkk../.krrrrrrk./krrrrrrrRk/.kkkkkkkk.', f.hat) },
  { id: 'scarf', name: 'Scarf', slot: 'neck', draw: scarf },
  { id: 'headphones', name: 'Headphones', slot: 'ears', draw: headphones, earn: 'off-my-plate' },
  { id: 'crown', name: 'Crown', slot: 'head', draw: (f) => set('k..kk..k/kkkyykkk/kykyykyk/kyyrryyk/kkkkkkkk', f.hat), earn: 'plot-point' },
]
/** Sketches of what Premium will add. They can be looked at, not worn. */
export const planned: (Wear & { group: 'Exclusive' | 'Seasonal' })[] = [
  { id: 'sleep-mask', name: 'Silk sleep mask', slot: 'face', group: 'Exclusive', draw: mask },
  { id: 'pearls', name: 'Pearls', slot: 'neck', group: 'Exclusive', draw: pearls },
  { id: 'blossom-crown', name: 'Blossom crown', slot: 'head', group: 'Seasonal', draw: (f) => set('.pp..qq..pp./ppyqqyqppypp/.pgqqgqgppg.', f.hat) },
  { id: 'sun-hat', name: 'Riviera sun hat', slot: 'head', group: 'Seasonal', draw: (f) => set('...kkkkkk.../..kccccccck./..kccccccck./..krrrrrrrk./kccccccccccck/.kkkkkkkkkkk.', f.hat) },
  { id: 'winter-hat', name: 'First snow hat', slot: 'head', group: 'Seasonal', draw: (f) => set('....www.../....www.../...krrk.../..krrrrk../.krrrrrrk./wwwwwwwwww/wSwwSwwSww', f.hat) },
]
/** Behind everything else goes the scarf; the hat is always on top. */
const order: Slot[] = ['neck', 'ears', 'face', 'head']
export const dressed = (ids: string[], more: Wear[] = []) => [...wardrobe, ...more].filter((w) => ids.includes(w.id)).sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot))
/** Puts something on or takes it off. One thing per place. */
export const change = (ids: string[], w: Wear) => (ids.includes(w.id) ? ids.filter((x) => x !== w.id) : [...ids.filter((x) => wardrobe.find((k) => k.id === x)?.slot !== w.slot), w.id])

export type Topic = 'hello' | 'next' | 'cheer' | 'mood' | 'reset' | 'twist'
export const topics: [Topic, string][] = [['hello', 'Say hello when a new part of the day starts'], ['next', 'Mention what is next and what is due'], ['cheer', 'Celebrate what I finish'], ['mood', 'Ask how I am'], ['reset', 'Suggest a reset on a rough day'], ['twist', 'Offer the daily Plot Twist']]
/** What it says when something is finished. No scores, no comparisons, nothing about what is left. */
export const cheers: Record<'task' | 'day' | 'habit' | 'milestone' | 'goal' | 'quest' | 'focus', { art: Art; lines: string[] }> = {
  task: { art: 'star', lines: ['One less thing.', 'Look at you go.', 'Ticked and gone.', 'Off your plate.', 'Lovely work.', 'That was a good one to finish.'] },
  day: { art: 'crown', lines: ['That was the last one for today. The rest of the day is yours.', 'Everything for today is done. Go and enjoy it.', 'The list is empty. I am impressed.'] },
  habit: { art: 'flower', lines: ['Small things, often.', 'There it is again.', 'That counts.', 'Nicely kept.'] },
  milestone: { art: 'gem', lines: ['A milestone. That took real work.', 'Look how far this has come.', 'One big step closer.'] },
  goal: { art: 'crown', lines: ['You did it. You actually did it.', 'You said you would, and you did.', 'A whole goal. Take a moment with this one.'] },
  quest: { art: 'key', lines: ['That will make a good story.', 'Quest done. I want every detail.', 'Good for the plot.'] },
  focus: { art: 'cup', lines: ['A whole round. Rest your eyes a minute.', 'That was good company.', 'Round done. Stretch a little.'] },
}
export const hellos: Record<'morning' | 'afternoon' | 'evening' | 'night', string[]> = {
  morning: ['Morning, {n}.', 'There you are, {n}.', 'Fresh page, {n}.'], afternoon: ['Hello again, {n}.', 'Afternoon, {n}.', 'Good to see you, {n}.'],
  evening: ['Evening, {n}.', 'Nearly there, {n}.', 'Time to slow down, {n}.'], night: ['Still up, {n}?', 'It is late, {n}.'],
}
