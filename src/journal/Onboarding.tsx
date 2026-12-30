import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { SignUp } from '@/auth/screens'
import { blank, draft } from '@/auth/draft'
import { useSession } from '@/auth/session'
import { archetype } from '@/config/archetypes'
import { background } from '@/config/backgrounds'
import { brand } from '@/config/brand'
import { coverFile, Journal } from './Journal'
import { covers } from '@/config/journal'
import { Btn } from '@/ui/kit'
import { ArcDetail, ArcPick, CharmPick, CoverPick, ManifestPick } from './pickers'

/** The landscape behind every step. It is the same file My workspace offers, so nothing extra is downloaded. */
const scene = { '--scene': `url("${background('pixel-landscape').url}")` } as React.CSSProperties
const steps = ['cover', 'charms', 'you', 'arc', 'open', 'account'] as const
const copy: Record<string, [string, string]> = {
  cover: ['Pick your cover', 'This is the journal you will carry all year. You can change it whenever you like.'],
  charms: ['Dress the elastic', 'Choose a colour, then clip on up to eight charms.'],
  you: ['Make it yours', 'Your opening page writes itself as you type.'],
  arc: ['Who are you becoming this year?', 'Pick an archetype, or skip it. It shapes suggestions, never limits them, and you can switch any time.'],
}
export function FirstPage({ name, title, initials, manifestation }: { name: string; title?: string; initials?: string; manifestation: string }) {
  return <div className="first-page"><span className="fp-year">{brand.edition}</span><span className="fp-this">This journal belongs to</span><strong>{name || 'Your name'}</strong>{title && <em>{title}</em>}<p>{manifestation || 'Your words for the year go here.'}</p>{initials && <span className="fp-mono">{initials}</span>}</div>
}
export function Onboarding() {
  const { step = 'cover' } = useParams(), nav = useNavigate(), d = draft.use(), s = useSession(), reduce = useReducedMotion(), i = Math.max(0, steps.indexOf(step as never)), [stage, setStage] = useState<'closed' | 'released' | 'open'>('closed'), [zoom, setZoom] = useState(false), [err, setErr] = useState('')
  useEffect(() => { covers.forEach((c) => { new Image().src = coverFile({ cover: c.id, cover_color: d.cover_color }) }) }, [d.cover_color])
  useEffect(() => { window.scrollTo(0, 0); setErr(''); if (step !== 'open' && step !== 'account') { setStage('closed'); setZoom(false) } }, [step])
  const go = (n: number) => nav(`/start/${steps[n]}`), finish = () => { draft.set({ done: true }); if (s.status === 'new') void s.finish().then(() => nav('/home')).catch(() => setErr('Your journal could not be saved. Check your connection and try again.')); else go(5) }
  useEffect(() => {
    if (step !== 'open') return
    if (reduce) { setStage('open'); const t = setTimeout(finish, 900); return () => clearTimeout(t) }
    const t = [setTimeout(() => setStage('released'), 450), setTimeout(() => setStage('open'), 1250), setTimeout(() => setZoom(true), 3500), setTimeout(finish, 4500)]; return () => t.forEach(clearTimeout)
  }, [step])
  const next = () => { if (step === 'you' && !d.preferred_name.trim()) { setErr('Add the name you would like to see in your planner.'); document.getElementById('ob-name')?.focus(); return } setErr(''); go(i + 1) }
  if (step === 'account' && !d.done) { return <Wrap><div className="ob-panel"><h1>Start with your journal</h1><p>Design it first, then save it to an account.</p><Btn kind="main" onClick={() => go(0)}>Design my journal</Btn></div></Wrap> }
  const a = archetype(d.archetype), page = <FirstPage name={d.preferred_name} title={d.personal_title} initials={d.initials} manifestation={d.manifestation} />
  if (step === 'open') return <div className="ob opening scenic" style={scene} onClick={finish}><motion.div className="opening-stage" animate={zoom ? { scale: 3.4, opacity: 0 } : { scale: 1, opacity: 1 }} transition={{ duration: 0.95, ease: [0.6, 0, 0.8, 0.4] }}><motion.div animate={{ x: stage === 'open' && !reduce ? '18%' : 0 }} transition={{ duration: 1.4, ease: [0.6, 0.02, 0.2, 1] }}><Journal look={d} stage={stage}>{page}</Journal></motion.div></motion.div><Btn className="skip" onClick={(e) => { e.stopPropagation(); finish() }}>Skip</Btn>{err && <p className="err" role="alert">{err}</p>}</div>
  return <Wrap step={i}>
    <div className={`ob-stage ${step === 'arc' ? 'hide-sm' : ''}`}>{step === 'you' ? <div className="page-preview"><Journal look={d} stage="open" still>{page}</Journal></div> : <Journal look={d} />}</div>
    <AnimatePresence mode="wait" initial={false}><motion.div key={step} className={`ob-panel p-${step}`} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
      {step === 'account' ? <SignUp /> : <>
        <h1>{copy[step]?.[0]}</h1><p>{copy[step]?.[1]}</p>
        {step === 'cover' && <CoverPick look={d} set={draft.set} />}
        {step === 'charms' && <CharmPick look={d} set={draft.set} />}
        {step === 'you' && <div className="form"><div className="field"><label htmlFor="ob-name">What should we call you?</label><input id="ob-name" autoComplete="given-name" maxLength={60} value={d.preferred_name} aria-invalid={!!err} onChange={(e) => draft.set({ preferred_name: e.target.value })} /></div><div className="field half"><label htmlFor="ob-ini">Initials (optional)</label><input id="ob-ini" maxLength={4} value={d.initials} onChange={(e) => draft.set({ initials: e.target.value.toUpperCase() })} /></div><div className="field half"><label htmlFor="ob-title">Title (optional)</label><input id="ob-title" maxLength={80} placeholder="Editor of my own life" value={d.personal_title} onChange={(e) => draft.set({ personal_title: e.target.value })} /></div><ManifestPick value={d.manifestation} onChange={(manifestation) => draft.set({ manifestation })} /></div>}
        {step === 'arc' && <><ArcPick value={d.archetype} onChange={(archetype) => draft.set({ archetype })} />{a && <ArcDetail a={a} />}</>}
        {err && <p className="err" role="alert">{err}</p>}
        <footer className="ob-nav">{i > 0 && <Btn onClick={() => go(i - 1)}>Back</Btn>}<Btn kind="main" onClick={next}>{step === 'cover' ? 'Choose charms' : step === 'charms' ? 'Write my page' : step === 'you' ? 'Choose my arc' : d.archetype ? 'Open my journal' : 'Skip and open my journal'}</Btn></footer>
      </>}
    </motion.div></AnimatePresence>
  </Wrap>
}
function Wrap({ children, step }: { children: React.ReactNode; step?: number }) {
  const s = useSession()
  return <div className="ob scenic" style={scene}><header className="ob-top"><span className="wordmark">{brand.name}</span>{step != null && step < 4 && <ol className="ob-steps" aria-label="Progress">{['Cover', 'Charms', 'You', 'Archetype'].map((n, k) => <li key={n} aria-current={k === step ? 'step' : undefined} className={k < step ? 'done' : ''}>{k < step ? <Link to={`/start/${steps[k]}`}>{n}</Link> : n}</li>)}</ol>}{s.status === 'new' ? <button className="link" onClick={() => void s.signOut()}>Log out</button> : <Link to="/login">Log in</Link>}</header><main className="ob-main">{children}</main></div>
}
export { blank }
