import { saveProfile, useProfile } from '@/auth/session'
import { archetype } from '@/config/archetypes'
import { themes } from '@/config/themes'
import { ArcDetail, ArcPick } from '@/journal/pickers'
import { Btn, Page } from '@/ui/kit'
import { Peek } from '@/premium/Premium'
import { toast } from '@/ui/toast'
/** Only shapes suggestions. The theme is offered, never applied by itself. */
export function YourArchetype() {
  const p = useProfile(), a = archetype(p.archetype), t = themes.find((x) => x.id === a?.theme)
  return <Page title="Your Archetype" note="Optional, and it only shapes suggestions. Changing it leaves everything you have written untouched." tables={['profiles']}>
    {a && <><ArcDetail a={a} /><div className="row wrap">{t && (p.theme === t.id ? <span className="muted">You are wearing its theme, {t.name}.</span> : <Btn onClick={() => void saveProfile(p, { theme: t.id }).then(() => toast(`${t.name} is on`)).catch(() => {})}><span className="mini-swatch" aria-hidden="true">{t.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span>Use its theme, {t.name}</Btn>)}<Btn onClick={() => void saveProfile(p, { archetype: '' }).catch(() => {})}>Go without one</Btn></div></>}
    <Peek place="archetype" />
    <ArcPick value={p.archetype} onChange={(id) => void saveProfile(p, { archetype: id }).then(() => toast('Archetype saved')).catch(() => {})} /></Page>
}
