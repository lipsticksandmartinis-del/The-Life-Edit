import { Search as Icon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { pages } from '@/config/nav'
import { platformsOf } from '@/config/platforms'
import { useLoad, useRows } from '@/data/db'
import { fmt, fmtFull } from '@/lib/dates'
import { host } from '@/lib/url'
import { Dialog, cx } from '@/ui/kit'
import { Pixel, type Art } from '@/ui/pixel'
import { store } from '@/ui/store'
export const searchOpen = store(false)
interface Hit { id: string; title: string; sub: string; to: string; art: Art; hay: string }
const tables = ['tasks', 'task_series', 'projects', 'events', 'journal_entries', 'ideas', 'goals', 'books', 'memories', 'evidence', 'experiences', 'quotes', 'watchlist', 'chapters', 'inspirations'] as const
export function Search() { return searchOpen.use() ? <Panel /> : null }
function Panel() {
  const go = useNavigate(), [q, setQ] = useState(''), [i, setI] = useState(0), { loading } = useLoad([...tables]), close = () => searchOpen.set(false)
  const tasks = useRows('tasks'), series = useRows('task_series'), projects = useRows('projects'), events = useRows('events'), entries = useRows('journal_entries'), ideas = useRows('ideas'), goals = useRows('goals'), books = useRows('books'), memories = useRows('memories'), evidence = useRows('evidence'), exps = useRows('experiences'), quotes = useRows('quotes'), watch = useRows('watchlist'), chapters = useRows('chapters'), clips = useRows('inspirations')
  const all = useMemo<Hit[]>(() => { const h = (id: string, title: string, sub: string, to: string, art: Art, ...more: string[]): Hit => ({ id, title, sub, to, art, hay: [title, ...more].join(' ').toLowerCase() }); return [
    ...tasks.filter((t) => !t.skipped).map((t) => h(t.id, t.title, `Task${t.due_date ? `, ${fmt(t.due_date)}` : ''}${t.status === 'done' ? ', done' : ''}`, t.due_date ? `/agenda/today?day=${t.due_date}&open=${t.id}` : t.project_id ? `/agenda/projects/${t.project_id}?open=${t.id}` : `/agenda/today?open=${t.id}`, 'pen', t.description)),
    ...series.map((t) => h(t.id, t.title, 'Repeating task', `/agenda/today?series=${t.id}`, 'pen', t.description)), ...projects.map((p) => h(p.id, p.name, p.status === 'archived' ? 'Archived project' : 'Project', `/agenda/projects/${p.id}`, 'folder', p.description, p.notes)),
    ...events.map((e) => h(e.id, e.title, `Event, ${fmtFull(e.starts_on)}`, `/agenda/calendar?day=${e.starts_on}&open=${e.id}`, 'calendar', e.description, e.location)), ...entries.map((e) => h(e.id, e.title || e.body.slice(0, 60) || 'Untitled entry', `Journal, ${fmtFull(e.day)}`, `/memoir/journal?open=${e.id}`, 'letter', e.body)),
    ...ideas.filter((x) => x.status !== 'converted').map((x) => h(x.id, x.title, x.status === 'idea' ? 'Idea' : 'Brain dump', x.status === 'idea' ? `/blueprint/ideas?open=${x.id}` : '/agenda/dump', 'sparkle', x.body)), ...goals.map((g) => h(g.id, g.title, g.kind === 'bucket' ? 'Bucket list' : 'Goal', `/blueprint/goals?open=${g.id}`, 'heart', g.description, g.why)),
    ...books.map((b) => h(b.id, b.title, `Book${b.author ? ` by ${b.author}` : ''}`, `/memoir/library?open=${b.id}`, 'book', b.author, b.review)), ...memories.map((m) => h(m.id, m.caption, `Memory, ${fmtFull(m.day)}`, `/memoir/museum?open=${m.id}`, 'camera', m.location, m.reflection)),
    ...evidence.map((m) => h(m.id, m.title, 'Evidence', `/blueprint/evidence?open=${m.id}`, 'star', m.body)), ...exps.map((m) => h(m.id, m.title, 'Experience', `/memoir/experiences?open=${m.id}`, 'shoe', m.description, m.place, m.reflection)), ...quotes.map((m) => h(m.id, m.body, m.author || 'Quote', '/memoir/quotes', 'lips', m.author)), ...watch.map((m) => h(m.id, m.title, m.kind === 'film' ? 'Film' : 'Series', `/memoir/cinema?open=${m.id}`, 'film', m.notes, ...platformsOf(m).map((p) => p.name))), ...clips.map((x) => h(x.id, x.title, 'Inspiration', `/blueprint/vision?tab=archive&open=${x.id}`, 'scissors', x.note, host(x.url))), h('archive', 'The Inspiration Archive', 'Page', '/blueprint/vision?tab=archive', 'scissors'),
    ...pages.map((x) => h(x.to, x.name, 'Page', x.to, x.art)), h('collection', 'My Collection', 'Page', '/personalize?tab=collection', 'gem'), ...chapters.map((c) => h(c.id, c.title, 'Chapter', `/memoir/chapters/${c.id}`, 'camera', c.note)),
  ] }, [tasks, series, projects, events, entries, ideas, goals, books, memories, evidence, exps, quotes, watch, chapters, clips])
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), hits = words.length ? all.filter((x) => words.every((w) => x.hay.includes(w))).sort((a, b) => +b.title.toLowerCase().startsWith(words[0]) - +a.title.toLowerCase().startsWith(words[0])).slice(0, 40) : []
  useEffect(() => setI(0), [q])
  const pick = (h?: Hit) => { if (h) { close(); void go(h.to) } }
  return <Dialog title="Search your planner" onClose={close}><div className="search-box"><Icon size={17} /><input autoFocus type="search" aria-label="Search" aria-controls="hits" placeholder="Tasks, entries, books, memories" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(hits.length - 1, n + 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(0, n - 1)) } if (e.key === 'Enter') { e.preventDefault(); pick(hits[i]) } }} /></div>
    <div id="hits" className="hits" role="listbox" aria-label="Results">{hits.map((h, n) => <button type="button" role="option" aria-selected={n === i} key={h.id} className={cx(n === i && 'on')} onMouseMove={() => setI(n)} onClick={() => pick(h)}><Pixel name={h.art} size={20} /><span><b>{h.title}</b><small>{h.sub}</small></span></button>)}</div>
    {q && !hits.length && <p className="muted center">{loading ? 'Looking' : `Nothing matches “${q}”. Try fewer words.`}</p>}</Dialog>
}
