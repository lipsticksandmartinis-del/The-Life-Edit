import { useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { brand } from '@/config/brand'
import { isPreview } from '@/data/db'
import { supabase } from '@/data/supabase'
import { Journal } from '@/journal/Journal'
import { Captcha, captchaMissing, captchaOn, type CaptchaRef } from '@/ui/Captcha'
import { Btn } from '@/ui/kit'
import { toast } from '@/ui/toast'
import { draft } from './draft'
import { useSession } from './session'

export const say = (e: { message: string; code?: string; status?: number }) => {
  const c = e.code ?? ''
  if (c === 'invalid_credentials') return 'That email and password do not match.'
  if (c === 'email_not_confirmed') return 'Confirm your email first. The link is in your inbox.'
  if (c === 'user_already_exists' || c === 'email_exists') return 'There is already an account with that email. Log in instead.'
  if (c === 'weak_password') return 'Choose a longer password, at least 8 characters.'
  if (c === 'same_password') return 'Choose a password you have not used here before.'
  if (c === 'over_email_send_rate_limit') return 'We cannot send any more emails just now. Try again in about an hour. If you already have an account, you can still log in.'
  if (c.includes('rate_limit') || e.status === 429) return 'Too many tries. Wait a minute, then try again.'
  if (c === 'captcha_failed') return 'We could not check that you are not a robot. Reload the page, then try again.'
  if (c === 'email_address_invalid' || c === 'validation_failed') return 'Check the email address.'
  return 'We could not reach the server. Check your connection and try again.'
}
const okMail = (e: string) => /^\S+@\S+\.\S+$/.test(e)
function useAuthForm(run: (f: { email: string; password: string; captchaToken?: string }) => Promise<{ error: { message: string; code?: string } | null } | string>, noRobots = true) {
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false), captcha = useRef<CaptchaRef>(null)
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setErr(''); setBusy(true); try { const captchaToken = await captcha.current?.take(); if (captchaOn && noRobots && !captchaToken) return setErr(captchaMissing); const r = await run({ email: email.trim(), password, captchaToken }); if (typeof r === 'string') setErr(r); else if (r.error) setErr(say(r.error)) } catch (x) { setErr(say(x as never)) } finally { setBusy(false) } }
  return { email, setEmail, password, setPassword, err, setErr, busy, submit, captcha }
}
const Check = ({ f }: { f: ReturnType<typeof useAuthForm> }) => <Captcha hold={f.captcha} onFail={() => f.setErr('The robot check could not load. Turn off any blocker for this page, then reload.')} />
export const LegalLinks = () => <p className="muted small legal-links"><Link to="/privacy">Privacy policy</Link> <Link to="/terms">Terms</Link></p>
const Email = ({ f }: { f: ReturnType<typeof useAuthForm> }) => <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={f.email} onChange={(e) => f.setEmail(e.target.value)} /></div>
const Password = ({ f, fresh, label = 'Password' }: { f: ReturnType<typeof useAuthForm>; fresh?: boolean; label?: string }) => { const [show, set] = useState(false); return <div className="field"><label htmlFor="password">{label}</label><div className="pw"><input id="password" type={show ? 'text' : 'password'} autoComplete={fresh ? 'new-password' : 'current-password'} required value={f.password} onChange={(e) => f.setPassword(e.target.value)} /><button type="button" className="link" aria-pressed={show} onClick={() => set(!show)}>{show ? 'Hide' : 'Show'}</button></div>{fresh && <small>At least 8 characters.</small>}</div> }
const Err = ({ children }: { children: string }) => (children ? <p className="err" role="alert">{children}</p> : null)

function PreviewCard({ go }: { go: () => Promise<void> }) {
  const [busy, set] = useState(false), nav = useNavigate()
  return <><h1>Your journal is ready</h1><p>This copy is running in Preview mode: accounts are not connected yet, so everything you add stays in this browser only.</p><Btn kind="main" busy={busy} onClick={async () => { set(true); await go(); nav('/home') }}>Open my planner</Btn></>
}
/** Last onboarding step. The journal travels with the sign-up, so confirming on another device still brings it along. */
export function SignUp() {
  const s = useSession(), d = draft.use(), [sent, setSent] = useState(''), nav = useNavigate()
  const f = useAuthForm(async ({ email, password, captchaToken }) => {
    if (!okMail(email)) return 'Check the email address.'; if (password.length < 8) return 'Choose a longer password, at least 8 characters.'
    const { data, error } = await supabase!.auth.signUp({ email, password, options: { data: { journal: draft.get() }, emailRedirectTo: `${location.origin}/home`, captchaToken } })
    if (!error) { if (data.user && !data.user.identities?.length) return 'There is already an account with that email. Log in instead.'; if (data.session) nav('/home'); else setSent(email) } return { error }
  })
  if (isPreview) return <PreviewCard go={s.startPreview} />
  if (sent) return <><h1>Check your inbox</h1><p>We sent a confirmation link to <b>{sent}</b>. Open it and your journal will be waiting, {d.preferred_name}.</p><Btn onClick={async () => { const { error } = await supabase!.auth.resend({ type: 'signup', email: sent, options: { emailRedirectTo: `${location.origin}/home`, captchaToken: await f.captcha.current?.take() } }); toast(error ? { text: say(error), tone: 'bad' } : 'Sent again') }}>Send it again</Btn><Check f={f} /></>
  return <><h1>Keep it, {d.preferred_name || 'it is yours'}</h1><p>Create an account to save this journal and open it on any device.</p><form className="form" noValidate onSubmit={f.submit}><Email f={f} /><Password f={f} fresh /><p className="small">By creating an account you agree to the <Link to="/terms">terms</Link> and confirm you have read the <Link to="/privacy">privacy policy</Link>.</p><Check f={f} /><Err>{f.err}</Err><Btn kind="main" type="submit" busy={f.busy}>{f.busy ? 'Creating your account' : 'Create my account'}</Btn></form><p className="muted">Already have one? <Link to="/login">Log in</Link></p></>
}
function Frame({ children }: { children: ReactNode }) { const d = draft.use(); return <div className="ob"><header className="ob-top"><Link to="/start/cover" className="wordmark">{brand.name}</Link></header><main className="ob-main"><div className="ob-stage hide-sm"><Journal look={d} /></div><div className="ob-panel account">{children}</div></main></div> }
export function Login() {
  const s = useSession(), nav = useNavigate(), f = useAuthForm(async ({ email, password, captchaToken }) => (!okMail(email) ? 'Check the email address.' : !password ? 'Enter your password.' : supabase!.auth.signInWithPassword({ email, password, options: { captchaToken } })))
  if (isPreview) return <Frame>{draft.get().done ? <PreviewCard go={s.startPreview} /> : <><h1>Preview mode</h1><p>Accounts are not connected on this copy. Design a journal to look around.</p><Btn kind="main" onClick={() => nav('/start/cover')}>Design my journal</Btn></>}</Frame>
  return <Frame><h1>Welcome back</h1><p>Pick up where you left off.</p><form className="form" noValidate onSubmit={f.submit}><Email f={f} /><Password f={f} /><Check f={f} /><Err>{f.err}</Err><Btn kind="main" type="submit" busy={f.busy}>{f.busy ? 'Logging in' : 'Log in'}</Btn></form><p className="muted"><Link to="/forgot">Forgot your password?</Link></p><p className="muted">New here? <Link to="/start/cover">Design your journal</Link></p><LegalLinks /></Frame>
}
export function Forgot() {
  const [sent, setSent] = useState(false), f = useAuthForm(async ({ email, captchaToken }) => { if (!okMail(email)) return 'Check the email address.'; if (!supabase) return 'Accounts are not connected on this copy.'; const r = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/reset`, captchaToken }); if (!r.error) setSent(true); return r })
  return <Frame>{sent ? <><h1>Check your inbox</h1><p>If there is an account for <b>{f.email}</b>, a link to choose a new password is on its way.</p></> : <><h1>Reset your password</h1><p>We will email you a link to choose a new one.</p><form className="form" noValidate onSubmit={f.submit}><Email f={f} /><Check f={f} /><Err>{f.err}</Err><Btn kind="main" type="submit" busy={f.busy}>Send the link</Btn></form></>}<p className="muted"><Link to="/login">Back to log in</Link></p></Frame>
}
export function Reset() {
  const s = useSession(), nav = useNavigate(), f = useAuthForm(async ({ password }) => { if (password.length < 8) return 'Choose a longer password, at least 8 characters.'; const r = await supabase!.auth.updateUser({ password }); if (!r.error) { toast('Password changed'); nav('/home') } return r }, false)
  if (s.status === 'loading') return null
  if (!supabase || !s.user) return <Frame><h1>This link has expired</h1><p>Reset links work once and for a limited time.</p><Link className="btn main" to="/forgot">Send a new link</Link></Frame>
  return <Frame><h1>Choose a new password</h1><form className="form" noValidate onSubmit={f.submit}><Password f={f} fresh label="New password" /><Err>{f.err}</Err><Btn kind="main" type="submit" busy={f.busy}>Save new password</Btn></form></Frame>
}
