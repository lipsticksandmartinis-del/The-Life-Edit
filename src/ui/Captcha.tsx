/** Cloudflare Turnstile, only when a site key is set at build time. Without one, nothing is loaded and nothing is sent. */
import { useEffect, useRef } from 'react'
const key = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined, src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
interface Turnstile { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id: string) => void; remove: (id: string) => void }
declare global { interface Window { turnstile?: Turnstile } }
export const captchaOn = !!key
let loading: Promise<void> | null = null
const script = () => (loading ??= new Promise<void>((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = () => ok(); s.onerror = () => { loading = null; s.remove(); no(new Error('captcha')) }; document.head.append(s) }))
export interface CaptchaRef { /** The current proof, used once. Waits a few seconds for it if it is not here yet. */ take: () => Promise<string | undefined> }
export function Captcha({ hold, onFail }: { hold: React.RefObject<CaptchaRef | null>; onFail?: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!key) return; let id: string | undefined, token: string | undefined, gone = false
    hold.current = { take: async () => { for (let i = 0; !token && i < 80; i++) await new Promise((r) => setTimeout(r, 100)); const x = token; token = undefined; if (id && x) window.turnstile?.reset(id); return x } }
    script().then(() => { if (gone || !box.current) return; id = window.turnstile!.render(box.current, { sitekey: key, theme: 'light', appearance: 'interaction-only', callback: (x: string) => { token = x }, 'expired-callback': () => { token = undefined }, 'error-callback': () => { onFail?.(); return true } }) }).catch(() => onFail?.())
    return () => { gone = true; hold.current = null; if (id) window.turnstile?.remove(id) }
  }, [])
  return key ? <div ref={box} className="captcha" /> : null
}
export const captchaMissing = 'We are still checking that you are not a robot. Wait a moment, then try again.'
