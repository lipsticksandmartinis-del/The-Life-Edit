/** Onboarding choices live here until there is an account to own them. Nothing sensitive. */
import type { Charm, Insert, Notebook } from '@/data/types'
import { defaultWidgets } from '@/config/widgets'
import { defaultCategories, defaultRoutines } from '@/config/prompts'
import { local, store } from '@/ui/store'
export interface Draft { cover: string; cover_color: string; elastic: string; charms: Charm[]; preferred_name: string; initials: string; personal_title: string; manifestation: string; archetype: string; done: boolean }
export const blank: Draft = { cover: 'leopard', cover_color: 'cherry', elastic: 'burgundy', charms: [{ key: 'a', type: 'cherry' }, { key: 'b', type: 'bow' }, { key: 'c', type: 'martini' }], preferred_name: '', initials: '', personal_title: '', manifestation: '', archetype: '', done: false }
const KEY = 'tle:draft', d = store<Draft>({ ...blank, ...local.get<Partial<Draft>>(KEY, {}) })
export const draft = { get: d.get, use: d.use, set: (p: Partial<Draft>) => { d.set((o) => ({ ...o, ...p })); local.set(KEY, d.get()) }, clear: () => { d.set(blank); local.del(KEY) } }
export const defaultNotebooks: Notebook[] = [{ name: 'The Agenda', color: 'blue' }, { name: 'The Blueprint', color: 'lilac' }, { name: 'The Memoir', color: 'pink' }]
const money: Record<string, string> = { US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', IN: 'INR', NG: 'NGN', ZA: 'ZAR', JP: 'JPY', KE: 'KES', GH: 'GHS', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', BR: 'BRL', MX: 'MXN', SG: 'SGD', HK: 'HKD', AE: 'AED', KR: 'KRW', PH: 'PHP', IE: 'EUR', FR: 'EUR', DE: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', PT: 'EUR', BE: 'EUR', AT: 'EUR', FI: 'EUR', GR: 'EUR' }
export function toProfile(x: Draft): Insert<'profiles'> {
  const lang = navigator.language || 'en-US'; let region = 'US', first = 1, hour12 = true
  try { const l = new Intl.Locale(lang) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } }; region = l.maximize().region ?? 'US'; first = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 1; hour12 = !!new Intl.DateTimeFormat(lang, { hour: 'numeric' }).resolvedOptions().hour12 } catch { /* keep defaults */ }
  const { done: _, ...look } = x
  return { ...look, charms: look.charms as never, notebooks: defaultNotebooks as never, widgets: defaultWidgets as never, locale: lang, currency: money[region] ?? 'USD', week_starts_on: first % 7, hour12, onboarded_at: new Date().toISOString() }
}
export const starterCategories = (): Insert<'categories'>[] => Object.entries(defaultCategories).flatMap(([kind, l]) => l.map(([name, color], sort) => ({ kind, name, color, sort })))
export const starterRoutines = (): Insert<'routine_items'>[] => defaultRoutines.map(([routine, title], sort) => ({ routine, title, sort }))
