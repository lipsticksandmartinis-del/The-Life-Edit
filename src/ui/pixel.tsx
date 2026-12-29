/** Original pixel art. Rows are separated by '/', and a leading '|' mirrors the left half. */
import { memo } from 'react'
export const colours: Record<string, string> = { k: '#2B2730', w: '#FFFFFF', p: '#E8639F', q: '#F9BBD9', r: '#D3264A', R: '#8E1330', g: '#5BA34F', G: '#BFE3A8', y: '#F6CF55', Y: '#C78F16', b: '#4F92D6', B: '#BFDDF7', l: '#8C6AD6', L: '#D9CBF7', o: '#EE8A5A', O: '#F9CDB4', n: '#7A4A2E', N: '#B57B4E', s: '#B9B7C4', S: '#E6E4EC', c: '#FFF4DC' }
export const art = {
  heart: '|.kk..k/krrkkr/krwrrr/krrrrr/krrrrr/.krrrr/..krrr/...krr/....kr/.....k',
  star: '|.....k/.....k/....ky/....ky/kkkkyy/.kywyy/..kyyy/..kyyy/.kyyyk/.kykk./.kk...',
  bow: '|kkk.../kqpkk./kqpppk/kpppkq/kpppkp/kqpppk/kkkkkk/..kppk/.kppk./.kpkk./.kk...',
  cherry: '......nkk../.....nkGgk/....nkGggk/....n.kkk./...n.n...../..n...n..../.kkk..kkk../krwrkkrwrk./krrrkkrrrk./kRrrkkRrrk./.kkk..kkk..',
  crown: '|....../k....k/kyk..k/kyyk.y/kyyyky/kyyyyy/kywyyr/kyyyyy/kYYYYY/kkkkkk',
  sun: '|.....y/.y...y/..y.../...kkk/..kyyy/y.kywy/..kyyy/..kyyy/...kkk/..y.../.y...y/.....y',
  moon: '...kkk...../..kyykk..../.kyykk...../.kyyk....../kyyyk....../kyyyk....../kyyyyk...k./.kyyyykkyk./.kyyyyyyyk./..kkyyyyk../....kkkk...',
  book: '|.kkkk./kbbbbk/kbcccc/kbckkc/kbcccc/kbckkc/kbcccc/kbcccc/kbbbbk/.kkkkk',
  pen: '........kk./.......kppk/......kyppk/.....kyyyk./....kyyyk../...kyyyk.../..kyyyk..../.kOyyk...../.kOOk....../kkkk......./kk.........',
  phone: '|..kkkk/..kSSk/..kBBB/..kBBB/..kBqB/..kBBB/..kBBB/..kBBB/..kSSS/..kSSk/..kkkk',
  drop: '|.....k/.....k/....kb/....kb/...kbb/...kBb/..kBbb/..kBbb/..kbbb/...kbb/....kk',
  lips: '|....../...kk./..krrk/.krrrr/krqrrr/kkkkrr/kRrkkk/.kRrrr/..kRRR/...kkk',
  coin: '|...kkk/..kyyy/.kywyy/kywyYY/kyyyYy/kyyyYY/kyyyyY/kyyyYY/.kyyyy/..kYYY/...kkk',
  mirror: '...kkkk.../..kpppk../.kpBBBpk./kpBwBBBpk/kpwBBBBpk/kpBBBBBpk/.kpBBBpk./..kpppk../...kpk.../...kpk.../...kpk.../....k....',
  shoe: '..........kk/.........krk/........krrk/......kkrrrk/...kkkrrrrkk/.kkrrrrrkkrk/krrrrrkk.krk/krrrkk....kk/kkkk......k./..........k.',
  eye: '|....../...kkk/.kkkkk/kkwwkk/kwwkbb/kwwkbk/kkwwkb/.kkwwk/...kkk/..k..k',
  cup: '..n..n...../...n..n..../.kkkkkkk.../kNNNNNNNk../kwwwwwwwkkk/kwwpwpwwk.k/kwwpppwwk.k/kwwwpwwwkk./.kwwwwwk.../..kkkkk..../SSSSSSSSS..',
  spoon: '..kkk..k.k./.ksssk.ksk./.ksSsk.kskk/.ksssk.ksss/..ksk..ksss/...k....sk./...s....s../...s....s../...s....s../...k....k..',
  gavel: '....kkk..../...kNNNk.../..kNnNNNk../...kNnNNNk./....kNNNNkk/...nkkNNk../..nk..kk.../.nk......../nk..kkkkkk./k..kNNNNNNk',
  hanger: '|.....k/....k./....kk/.....k/....kp/...kpk/..kpk./.kpk../kpk.../kppppp/kkkkkk',
  bag: '|...kkk/..kk../..k.../kkkkkk/kNNNNN/kNNNNy/kNNNky/kNNNNk/kNNNNN/knnnnn/kkkkkk',
  scissors: '|k...../sk..../ssk.../.ssk../..ssk./...ssk/....sk/.kkk.k/kp.pk./kp.pk./.kkk..',
  gem: '|...kkk/..kLLw/.kLLwl/kLLwll/kkkkkk/.kllLl/..kllL/...kll/....kl/.....k',
  tower: '....k....../....k....../...kkk...../..kBBBk..../..kByBk.kk./..kBBBkkBBk/.kkyByBkyBk/.kBBBBBkBBk/.kyByByBkyk/.kBBBBBkBBk/kkkkkkkkkkk',
  film: '|kkkkkk/kwkwkw/kkkkkk/kSSSSS/kSSkkS/kSSkyk/kSSkyy/kSSkyk/kSSkkS/kSSSSS/kkkkkk',
  camera: '|...kkk/...kSS/kkkkkk/kppkkk/kpkssB/kpksBw/kpksBB/kppkss/kpppkk/kkkkkk',
  letter: '|kkkkkk/kkcccc/kckccc/kcckcc/kccckr/kcckcr/kckccc/kkcccc/kkkkkk',
  folder: '.kkkk....../kyyyyk...../kyyyyykkkkk/kyyyyyyyyyk/kwyyyyyyyyk/kyyyyyyyyyk/kyyyyyyyyyk/kYYYYYYYYYk/kkkkkkkkkkk',
  calendar: '|.k..../kkkkkk/kbbbbb/kbbbbb/kwwwww/kwbwbw/kwwwww/kwbwrw/kwwwww/kkkkkk',
  clock: '...kkkkk.../..kLLLLLk../.kLwwkwwLk./kLwwwkwwwLk/kLwwwkwwwLk/kLwwwkkkwLk/kLwwwwwwwLk/kLwwwwwwwLk/.kLwwwwwLk./..kLLLLLk../...kkkkk...',
  key: '.kkk......./kyyyk....../kykykkkkkkk/kykykyyyyyk/kyyykkkykyk/.kkk...k.k.',
  flower: '|....kk/...kqq/.kkkqq/kqqkqq/kqqqky/.kqkyy/.kqqky/kqqkkk/kqqk.g/.kk..g/.....g/...ggg',
  butterfly: '|.k...k/klk..k/klLk.k/klLlkn/klllkn/.kllkn/..kkkn/.kppkn/.kpqkk/.kppk./..kk..',
  smile: '|..kkkk/.kyyyy/kyyyyy/kyykyy/kyykyy/kyyyyy/kykyyy/kyykkk/.kyyyy/..kkkk',
  cursor: 'k......./kk....../kwk...../kwwk..../kwwwk.../kwwwwk../kwwwwwk./kwwwkkkk/kwkwk.../kk.kwk../k..kwk../....kk..',
  sparkle: '|....../.....p/.....p/....pp/..pppq/pppqqw/..pppq/....pp/.....p/.....p',
  cat: '|.k...../.kk..../.kpk.../.kkkkkk/kkkkkkk/kkkkkkk/kkkGGkk/kkkGkkk/kkkkkkp/.kkkkkk/..kkkkk/..kkkkk/.kkkkkk/.kkkkkk/.kkkkkk/.kkk.kk',
  dachshund: '..kkk........../.kNNNkk......../kNNkNNNk......./knNNNNNk......k/knnkkkkkkkkkkNk/knnkNNNNNNNNNk./.kkkNNNNNNNNNk./...kOONNNNNNk../...kNkkkkkkNk../...kNk....kNk../...kkk....kkk..',
  bunny: '|.kk.../kwwk../kwqk../kwqk../kwwk../.kwkkk/.kwwww/kwwwww/kwwkww/kwqwwp/.kwwww/.kwwww/kwwwww/kkkkkk',
  bear: '|.kk.../kNNkkk/kNOkNN/.kNNNN/kNNNNN/kNNkNN/kNNNcc/kNNNck/.kNNNc/..kkkk/.kNNpp/kNNNNN/.kNNNN/..kkkk',
  duckling: '....kkkk...../...kyyyyk..../..kyykyyk..../kkkyyyyyk..../oookyyyyk..../.kkyyyyk...kk/...kyyyykkkyk/..kyyyyyyyyyk/..kyyYYYyyyyk/..kyyyyyyyyk./...kkyyyykk../.....okko..../....oo.oo....',
  ghost: '|...kkk/..kwww/.kwwww/.kwwww/kwwkww/kwwkww/kwqwww/kwwwwk/kwwwww/kwwwww/kwwkww/kwk.kw/.k...k',
} as const
export type Art = keyof typeof art
export const habitIcons: Art[] = ['heart', 'star', 'drop', 'book', 'pen', 'moon', 'sun', 'cup', 'spoon', 'shoe', 'phone', 'coin', 'crown', 'bow', 'mirror', 'lips', 'eye', 'flower']
const cache = new Map<string, { w: number; h: number; paths: [string, string][] }>()
function build(name: Art) {
  const hit = cache.get(name); if (hit) return hit
  let s: string = art[name]; const mirror = s[0] === '|'; if (mirror) s = s.slice(1)
  const rows = s.split('/').map((r) => (mirror ? r + [...r].reverse().join('') : r)), w = Math.max(...rows.map((r) => r.length)), by: Record<string, string> = {}
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = r[x]; if (c === '.') continue; let n = 1; while (r[x + n] === c) n++; by[c] = (by[c] ?? '') + `M${x} ${y}h${n}v1h-${n}z`; x += n - 1 } })
  const out = { w, h: rows.length, paths: Object.entries(by).map(([c, d]) => [colours[c], d] as [string, string]) }; cache.set(name, out); return out
}
export const layers = build
export const Pixel = memo(function Pixel({ name, size = 24, className }: { name: Art; size?: number; className?: string }) {
  const { w, h, paths } = build(art[name] ? name : 'heart'), m = Math.max(w, h)
  return <svg className={className} width={size} height={size} viewBox={`${(w - m) / 2} ${(h - m) / 2} ${m} ${m}`} shapeRendering="crispEdges" aria-hidden="true" style={{ flex: 'none' }}>{paths.map(([f, d]) => <path key={f} d={d} fill={f} />)}</svg>
})
