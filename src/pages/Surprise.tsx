/** Surprise me: a random unread book from your own shelf, or one from a fixed, hand-picked list. */
import { Shuffle } from 'lucide-react'
import { useState } from 'react'
import { books, genres, type Find } from '@/config/books'
import { db, useRows } from '@/data/db'
import type { Row } from '@/data/types'
import { Btn, Dialog, Empty, Tabs, tint } from '@/ui/kit'
import { toast } from '@/ui/toast'
type B = Row<'books'>
const colors = ['pink', 'lilac', 'blue', 'yellow', 'green', 'peach'], norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
/** Each genre has its own cover colour, so shelves stay colour-coded. */
export const genreColor = (g: string) => colors[Math.max(0, genres.indexOf(g)) % colors.length]
/** Someone else than last time, whenever there is a choice. */
export function draw<T>(l: T[], last: T | null, r = Math.random()): T | null { const p = l.length > 1 ? l.filter((x) => x !== last) : l; return p[Math.floor(r * p.length)] ?? null }
export function Surprise({ close, open }: { close: () => void; open: (b: B) => void }) {
  const mine = useRows('books'), unread = mine.filter((b) => b.status === 'want'), [tab, setTab] = useState<'mine' | 'new'>(unread.length ? 'mine' : 'new'), [genre, setGenre] = useState(''), have = new Set(mine.map((b) => norm(b.title)))
  const own = unread.filter((b) => !genre || b.genre === genre), fresh = books.filter((b) => (!genre || b.genre === genre) && !have.has(norm(b.title)))
  const [pick, setPick] = useState<B | null>(() => draw(own, null)), [find, setFind] = useState<Find | null>(() => draw(fresh, null)), [busy, setBusy] = useState(false)
  const mineNow = own.some((b) => b.id === pick?.id) ? pick : own[0] ?? null, newNow = find && fresh.includes(find) ? find : fresh[0] ?? null, shown: Pick<B, 'title' | 'author' | 'genre' | 'color'> | null = tab === 'mine' ? mineNow : newNow && { ...newNow, color: genreColor(newNow.genre) }, l = tab === 'mine' ? own : fresh, options = tab === 'mine' ? genres.filter((g) => g === genre || unread.some((b) => b.genre === g)) : genres
  const again = () => { if (tab === 'mine') setPick(draw(own, mineNow)); else setFind(draw(fresh, newNow)) }
  const add = async () => { if (!newNow) return; setBusy(true); const b = newNow, next = draw(fresh, b); try { await db.insert('books', { title: b.title, author: b.author, genre: b.genre, color: genreColor(b.genre), status: 'want' }); toast(`${b.title} is on your to-read shelf`); setFind(next) } catch { /* toast offers retry */ } setBusy(false) }
  return <Dialog title="Surprise me" onClose={close}><div className="surprise"><Tabs label="Pick from" value={tab} onChange={(t) => { setTab(t); setGenre('') }} options={[['mine', `My unread books (${unread.length})`], ['new', 'Something new']]} />
    {options.length > 0 && <select aria-label="Genre" value={genre} onChange={(e) => setGenre(e.target.value)}><option value="">Any genre</option>{options.map((g) => <option key={g}>{g}</option>)}</select>}
    {shown ? <div className="surprise-book" aria-live="polite"><span className="cover made" style={tint(shown.color)}><b>{shown.title}</b><small>{shown.author}</small></span><div><h3>{shown.title}</h3>{shown.author && <p>{shown.author}</p>}{shown.genre && <small>{shown.genre}</small>}</div></div>
      : <Empty small art="book" title={tab === 'mine' ? 'No unread books here yet' : 'You already have every one of these'} text={tab === 'mine' ? 'Add a few to your to-read shelf, or try something new.' : 'Try another genre.'} />}
    {shown && <footer><Btn disabled={l.length < 2} onClick={again}><Shuffle size={15} />Reshuffle</Btn>{tab === 'mine' ? <><Btn onClick={() => { close(); open(mineNow!) }}>See details</Btn><Btn kind="main" onClick={() => void db.update('books', mineNow!.id, { status: 'reading' }).then(() => { toast('Enjoy it'); close() }).catch(() => {})}>Start reading</Btn></> : <Btn kind="main" busy={busy} onClick={() => void add()}>Add to TBR</Btn>}</footer>}
    {tab === 'new' && <p className="muted small">From our own list of {books.length} favourites.</p>}</div></Dialog>
}
