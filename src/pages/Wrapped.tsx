import { saveFile } from '@/lib/save'
import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useProfile } from '@/auth/session'
import { brand } from '@/config/brand'
import { useRows } from '@/data/db'
import { fmt, today } from '@/lib/dates'
import { wrapped, wrappedTables, type Stat } from '@/lib/wrapped'
import { asset, coverFile, MiniJournal } from '@/journal/Journal'
import { Btn, Empty, Page, Stepper, Tick, tint } from '@/ui/kit'
import { Pixel, type Art } from '@/ui/pixel'
import { toast } from '@/ui/toast'
const icon: Record<string, Art> = { goals: 'heart', books: 'book', habits: 'flower', journal: 'letter', focus: 'clock', experiences: 'shoe', quests: 'crown', evidence: 'star', tasks: 'pen', memories: 'camera', films: 'film' }
export function Wrapped() {
  const p = useProfile(), t = today(), [y, setY] = useState(+t.slice(0, 4)), rows = wrappedTables.map((n) => useRows(n)), r = useMemo(() => wrapped(Object.fromEntries(wrappedTables.map((n, i) => [n, rows[i]])), y, t), [...rows, y]), [hide, setHide] = useState<Set<string>>(new Set()), [busy, setBusy] = useState(false), flip = (k: string) => setHide((h) => { const n = new Set(h); if (!n.delete(k)) n.add(k); return n }), show = r.stats.filter((s) => !hide.has(s.id)), songs = hide.has('songs') ? [] : r.songs
  const save = async () => { setBusy(true); try { const b = await draw(y, hide.has('name') ? '' : p.preferred_name, show.map((s) => (hide.has('notes') ? { ...s, note: undefined } : s)), songs.map((s) => `${s.title}${s.artist ? `, ${s.artist}` : ''}`), p); if (await saveFile(`${y}-wrapped.png`, b)) toast('Image saved') } catch { toast({ text: 'The image could not be made. Try again.', tone: 'bad' }) } setBusy(false) }
  return <Page title={`${y} Wrapped`} tables={[...wrappedTables]} action={<Stepper label="year" onPrev={() => setY(y - 1)} onNext={() => setY(y + 1)}>{y}</Stepper>}>
    {r.stats.length < 2 && !r.songs.length ? <Empty art="bow" title={`${y} is still being written`} text="Tick a habit, finish a book, write an entry. Once there is something real to show, it appears here. Nothing is ever made up." /> : <><div className="wrap-hero"><MiniJournal look={p} /><div><h2>{p.preferred_name ? `${p.preferred_name}, look what you did` : 'Look what you did'}</h2><p className="hand big">{p.manifestation}</p></div></div>
      <div className="wrap-grid">{r.stats.map((s, i) => <div key={s.id} className={`wrap-card s${i % 5}`} style={tint(s.color)}><Pixel name={icon[s.id]} size={30} /><b>{s.value.toLocaleString(p.locale)}</b><span>{s.label}</span>{s.note && <small>{s.note}</small>}</div>)}</div>
      {r.songs.length > 0 && <div className="wrap-songs"><h2>Your soundtrack</h2><ol>{r.songs.map((s) => <li key={s.id}><small>{fmt(s.month, { month: 'short' })}</small><b>{s.title}</b> {s.artist}</li>)}</ol></div>}
      <section className="wrap-share"><h2>Make an image to share</h2><p className="muted">Untick anything you would rather keep to yourself. The image is made on this device.</p><div className="row wrap">{[...r.stats.map((s) => [s.id, s.label] as const), ...(r.songs.length ? [['songs', 'Soundtrack'] as const] : []), ['notes', 'Details under each number'] as const, ['name', 'My name'] as const].map(([k, n]) => <span key={k} className="share-pick"><Tick on={!hide.has(k)} label={`Include ${n}`} color="pink" onChange={() => flip(k)} />{n}</span>)}</div><Btn kind="main" busy={busy} disabled={!show.length && !songs.length} onClick={save}><Download size={16} />Save image</Btn></section></>}</Page>
}
async function draw(y: number, name: string, stats: Stat[], songs: string[], look: { cover: string; cover_color: string }) {
  await Promise.all(['600 84px "Bodoni Moda Variable"', '600 32px "Plus Jakarta Sans Variable"', '400 25px "Plus Jakarta Sans Variable"'].map((f) => document.fonts.load(f))); const n = Math.min(8, stats.length), W = 1080, H = Math.max(1080, Math.min(1920, 640 + Math.ceil(n / 2) * 278 + (songs.length ? 60 + songs.length * 44 : 0))), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!, css = getComputedStyle(document.documentElement), v = (n: string) => css.getPropertyValue(`--${n}`).trim(), F = "'Plus Jakarta Sans Variable', sans-serif", D = "'Bodoni Moda Variable', serif", clip = (s: string, w: number) => { let t = s; while (t && g.measureText(t).width > w) t = t.slice(0, -1); return t === s ? s : t.trimEnd() + '…' }
  g.fillStyle = v('bg'); g.fillRect(0, 0, W, H); g.fillStyle = v('check'); for (let i = 0; i < W; i += 90) g.fillRect(i, 0, 45, H); for (let i = 0; i < H; i += 90) g.fillRect(0, i, W, 45)
  const img = (s: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s }); const [b, k] = await Promise.all([img(asset('base')), img(coverFile(look))]); g.save(); g.translate(735, 14); g.rotate(0.1); g.drawImage(b, 0, 0, 300, 400); g.drawImage(k, 0, 0, 300, 400); g.restore()
  g.fillStyle = v('ink'); g.font = `600 84px ${D}`; g.fillText(name ? clip(`${name}’s`, 700) : 'My', 80, 190); g.font = `600 150px ${D}`; g.fillText(String(y), 74, 330)
  const list = stats.slice(0, 8), cw = 445, ch = 250; list.forEach((s, i) => { const x = 80 + (i % 2) * (cw + 30), t = 420 + Math.floor(i / 2) * (ch + 28); g.fillStyle = v(s.color); g.beginPath(); g.roundRect(x, t, cw, ch, 22); g.fill(); g.fillStyle = v('ink'); g.font = `600 104px ${D}`; g.fillText(clip(s.value.toLocaleString(), cw - 60), x + 30, t + 112); g.font = `600 32px ${F}`; g.fillText(clip(s.label, cw - 60), x + 30, t + 165); if (s.note) { g.font = `400 25px ${F}`; g.fillText(clip(s.note, cw - 60), x + 30, t + 208) } })
  let t = 420 + Math.ceil(list.length / 2) * (ch + 28) + 56; if (songs.length && t < H - 220) { g.font = `600 44px ${D}`; g.fillText('The soundtrack', 80, t); g.font = `400 28px ${F}`; for (const s of songs) { t += 44; if (t > H - 110) break; g.fillText(clip(s, 900), 80, t) } }
  g.font = `600 28px ${F}`; g.fillText(brand.name, 80, H - 52); return new Promise<Blob>((ok, no) => c.toBlob((x) => (x ? ok(x) : no()), 'image/png'))
}
