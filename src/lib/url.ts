/** Web links people save. Only ordinary http and https addresses; no scripts, files, or addresses that hide a sign-in. */
export function safeUrl(s: string): URL | null {
  try { const u = new URL(s.trim()); return /^https?:$/.test(u.protocol) && !u.username && !u.password && /^([^.\s]+\.)+[^.\s]{2,}$/.test(u.hostname) && u.href.length <= 2000 ? u : null } catch { return null }
}
/** What someone typed or pasted, as a full address, or null if it is not one. */
export const asUrl = (s: string) => { const t = s.trim(); return t && !/\s/.test(t) ? safeUrl(/^https?:\/\//i.test(t) ? t : /^[a-z][a-z\d+.-]*:/i.test(t) && !/^[^/:]+\.[^/:]+:\d/.test(t) ? t : `https://${t}`) : null }
export const host = (s: string) => safeUrl(s)?.hostname.replace(/^www\./, '') ?? ''
