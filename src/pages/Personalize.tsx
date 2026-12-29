import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { saveProfile, useProfile } from '@/auth/session'
import { background } from '@/config/backgrounds'
import { achievements } from '@/config/collection'
import { themes } from '@/config/themes'
import { useRows } from '@/data/db'
import type { Profile } from '@/data/types'
import { Collection } from './Collection'
import { FirstPage } from '@/journal/Onboarding'
import { Journal } from '@/journal/Journal'
import { CharmPick, CoverPick, ManifestPick } from '@/journal/pickers'
import { BackgroundPick } from '@/shell/Backdrop'
import { Btn, Card, ColorPick, Page, Tabs, useDebounced } from '@/ui/kit'
import { Hint, Peek } from '@/premium/Premium'
import { Pixel, type Art } from '@/ui/pixel'
const pets: [string, string][] = [['cat', 'Black cat'], ['dachshund', 'Dachshund'], ['bunny', 'Bunny'], ['bear', 'Teddy bear'], ['duckling', 'Duckling'], ['ghost', 'Tiny ghost']]
export function Personalize() {
  const p = useProfile(), [q, set] = useSearchParams(), tab = (['look', 'collection'] as const).find((t) => t === q.get('tab')) ?? 'journal'
  return <Page title="Personalize" tables={['profiles']}><Tabs label="Personalize" value={tab} onChange={(t) => set({ tab: t })} options={[['journal', 'My journal'], ['look', 'Workspace'], ['collection', 'My Collection']]} />{tab === 'journal' ? <JournalTab key={p.id} p={p} /> : tab === 'collection' ? <Collection /> : <LookTab key={p.id} p={p} />}</Page>
}
/** Text fields keep local state and save shortly after typing stops. */
function useLocal(p: Profile) { const [v, setV] = useState(p), save = useDebounced((x: Partial<Profile>) => void saveProfile(p, x).catch(() => {}), 600), [pend] = useState<Partial<Profile>>({}); return { v, set: (x: Partial<Profile>) => { setV((o) => ({ ...o, ...x })); Object.assign(pend, x); save({ ...pend }) } } }
function JournalTab({ p }: { p: Profile }) {
  const { v, set } = useLocal(p), [page, setPage] = useState(false), got = useRows('achievements'), earned = achievements.filter((a) => a.charm && got.some((g) => g.key === a.id)).map((a) => a.charm!), more = achievements.filter((a) => a.charm).length - earned.length
  return <><div className="set-journal"><div className="set-stage"><Journal look={v} stage={page ? 'open' : 'closed'}><FirstPage name={v.preferred_name} title={v.personal_title} initials={v.initials} manifestation={v.manifestation} /></Journal><Btn className="sm" onClick={() => setPage(!page)}>{page ? 'Close journal' : 'See opening page'}</Btn></div><div className="stack"><Card color="milk" title="Cover"><CoverPick look={v} set={set} /><Hint place="personalize" item="wardrobe-covers" name="New covers">New covers are planned for Premium</Hint></Card><Card color="milk" title="Elastic and charms"><CharmPick look={v} set={set} earned={earned} />{more > 0 && <p className="small">{more} more to earn in <Link to="/personalize?tab=collection">My Collection</Link>.</p>}</Card><Card color="milk" title="Opening page"><div className="form"><div className="field"><label htmlFor="s-n">Name</label><input id="s-n" maxLength={60} value={v.preferred_name} onChange={(e) => set({ preferred_name: e.target.value })} /></div><div className="field half"><label htmlFor="s-i">Initials</label><input id="s-i" maxLength={4} value={v.initials} onChange={(e) => set({ initials: e.target.value.toUpperCase() })} /></div><div className="field half"><label htmlFor="s-t">Title</label><input id="s-t" maxLength={80} value={v.personal_title} onChange={(e) => set({ personal_title: e.target.value })} /></div><ManifestPick value={v.manifestation} onChange={(manifestation) => set({ manifestation })} /></div></Card></div></div><Peek place="personalize" /></>
}
function LookTab({ p }: { p: Profile }) {
  const { v, set } = useLocal(p), nb = (i: number, x: object) => set({ notebooks: v.notebooks.map((n, k) => (k === i ? { ...n, ...x } : n)) })
  return <><Card color="milk" art="sparkle" title="Theme"><div className="themes" role="radiogroup" aria-label="Theme">{themes.map((t) => <button type="button" key={t.id} role="radio" aria-checked={p.theme === t.id} onClick={() => void saveProfile(p, { theme: t.id }).catch(() => {})}><span>{t.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span><b>{t.name}</b><small>{t.note}</small></button>)}</div></Card>
    <Card color="milk" art="eye" title="Background"><BackgroundPick value={background(p.background).id} onChange={(id) => void saveProfile(p, { background: id }).catch(() => {})} /><Hint place="personalize" item="wardrobe-backgrounds" name="New backgrounds">More backgrounds are planned for Premium</Hint></Card>
    <div className="cols-2"><Card color="milk" art="book" title="Notebooks"><div className="form">{v.notebooks.map((n, i) => <div className="field" key={i}><label htmlFor={`nb${i}`}>Notebook {i + 1}</label><input id={`nb${i}`} maxLength={40} value={n.name} onChange={(e) => nb(i, { name: e.target.value })} onBlur={(e) => { if (!e.target.value.trim()) nb(i, { name: ['The Agenda', 'The Blueprint', 'The Memoir'][i] }) }} /><ColorPick value={n.color} onChange={(color) => nb(i, { color })} label={`Colour of notebook ${i + 1}`} /></div>)}</div></Card>
      <Card color="milk" art="cat" title="Companion"><div className="pets" role="radiogroup" aria-label="Companion"><button type="button" role="radio" aria-checked={!v.companion} onClick={() => set({ companion: '' })}><i />Nobody</button>{pets.map(([k, n]) => <button type="button" key={k} role="radio" aria-checked={v.companion === k} onClick={() => set({ companion: k })}><Pixel name={k as Art} size={40} />{n}</button>)}</div>{v.companion && <div className="form"><div className="field"><label htmlFor="pn">Name</label><input id="pn" maxLength={30} value={v.companion_name} onChange={(e) => set({ companion_name: e.target.value })} /></div><label className="check"><input type="checkbox" checked={v.companion_breaks} onChange={(e) => set({ companion_breaks: e.target.checked })} /><span>Suggest a stretch every 50 minutes</span></label></div>}</Card></div><p className="muted">Choose and reorder home widgets with “Edit home” on the home page.</p></>
}
