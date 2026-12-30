/** The Inspiration Archive: links and words only. Nothing is fetched from the addresses people save, so there are no previews and no pictures. */
import { ExternalLink, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useRows } from '@/data/db'
import type { Row } from '@/data/types'
import { asUrl, host, safeUrl } from '@/lib/url'
import { Btn, Chip, Empty, IconBtn, tint } from '@/ui/kit'
import { CategorySelect, edit } from '@/ui/editor'
import { Pixel, type Art } from '@/ui/pixel'
import { useAdd, useOpen } from './Today'
type I = Row<'inspirations'>
const kinds: Record<string, [string, Art, string]> = { board: ['Pinterest board', 'heart', 'pink'], pin: ['Pin', 'star', 'peach'], instagram: ['Instagram post', 'camera', 'lilac'], article: ['Article', 'letter', 'yellow'], video: ['Video', 'film', 'blue'], wishlist: ['Wishlist', 'bag', 'green'], other: ['Something else', 'sparkle', 'milk'] }
/** A guess from the address, which people can change. */
export function kindOf(url: string) {
  const h = host(url), path = safeUrl(url)?.pathname ?? ''
  if (h === 'pin.it' || /(^|\.)pinterest\./.test(h)) return h === 'pin.it' || path.startsWith('/pin/') ? 'pin' : 'board'
  if (/(^|\.)instagram\.com$/.test(h)) return 'instagram'
  if (/(^|\.)(youtube\.com|youtu\.be|vimeo\.com|tiktok\.com)$/.test(h)) return 'video'
  return /wish-?list|registry/i.test(path) ? 'wishlist' : 'other'
}
export const editInspiration = (row?: I) => edit<'inspirations'>({ table: 'inspirations', noun: 'inspiration', row, wide: true, defaults: { kind: '' as never }, fields: [{ name: 'url', label: 'Link', type: 'url', required: true, placeholder: 'https://' }, { name: 'title', label: 'Title', required: true, placeholder: 'Kitchens with green tiles' }, { name: 'kind', label: 'Type', type: 'select', half: true, options: [...(row ? [] : [['', 'Work it out from the link'] as [string, string]]), ...Object.entries(kinds).map(([k, [n]]) => [k, n] as [string, string])] }, { name: 'category_id', label: 'Category', type: 'category', kind: 'inspiration', half: true }, { name: 'note', label: 'Notes (optional)', type: 'area', max: 5000 }],
  check: (v) => (asUrl(String(v.url)) ? undefined : 'Enter a web address, like https://example.com.'), saveAs: (v) => ({ ...v, kind: v.kind || kindOf(String(v.url)) }) })
export function Archive() {
  const all = useRows('inspirations'), cats = useRows('categories'), [q, setQ] = useState(''), [kind, setKind] = useState(''), [cat, setCat] = useState<string | null>(null), w = q.toLowerCase().trim(), l = all.filter((x) => (!kind || x.kind === kind) && (!cat || x.category_id === cat) && `${x.title} ${x.note} ${host(x.url)} ${cats.find((c) => c.id === x.category_id)?.name ?? ''}`.toLowerCase().includes(w)).sort((a, b) => b.created_at.localeCompare(a.created_at)); useAdd(() => editInspiration()); useOpen('inspirations', editInspiration)
  return <>{all.length > 0 && <div className="filters"><input type="search" aria-label="Search the archive" placeholder="Search the archive" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Type" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All types</option>{Object.entries(kinds).filter(([k]) => k === kind || all.some((x) => x.kind === k)).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select><CategorySelect kind="inspiration" value={cat} onChange={setCat} all="All categories" /></div>}
    {l.length ? <div className="clips">{l.map((x) => { const c = cats.find((k) => k.id === x.category_id), [name, art, color] = kinds[x.kind] ?? kinds.other, url = safeUrl(x.url); return <article key={x.id} className="clip" style={tint(c?.color ?? color)}><header><Pixel name={art} size={18} /><small>{name}</small><IconBtn className="sm" label={`Edit ${x.title}`} onClick={() => editInspiration(x)}><Pencil size={14} /></IconBtn></header><h2>{x.title}</h2>{x.note && <p>{x.note}</p>}<footer>{c && <Chip color={c.color}>{c.name}</Chip>}{url && <a href={url.href} target="_blank" rel="noopener noreferrer nofollow" referrerPolicy="no-referrer" aria-label={`Open ${x.title} on ${host(x.url)}, in a new tab`}>{host(x.url)}<ExternalLink size={13} /></a>}</footer></article> })}</div>
      : <Empty art="scissors" title={all.length ? 'Nothing matches' : 'Keep the things that caught your eye'} text={all.length ? 'Try another word or category.' : 'Pinterest boards, a post you keep going back to, an article, a wishlist. Save the link and a line about why.'} action={all.length ? undefined : <Btn kind="main" onClick={() => editInspiration()}><Plus size={16} />Save a link</Btn>} />}
    {all.length > 0 && <p className="muted small">Links open on their own site, in a new tab. We save the address and your words, never the page or its pictures.</p>}</>
}
