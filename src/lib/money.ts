import type { Row } from '@/data/types'
import { addDays, addMonths, daysInMonth, type Day } from './dates'
/** Amounts are integers in thousandths of the currency unit: exact for yen, euros and dinars alike. */
export const SCALE = 1000
export function parseMoney(s: string): number | null {
  let t = s.trim().replace(/[^\d.,-]/g, ''); if (!t) return null
  const c = t.lastIndexOf(','), p = t.lastIndexOf('.')
  if (c > p) t = p < 0 && /^-?\d{1,3}(,\d{3})+$/.test(t) ? t.replace(/,/g, '') : t.replace(/\./g, '').replace(',', '.'); else t = t.replace(/,/g, '')
  const m = /^(-?)(\d*)(?:\.(\d*))?$/.exec(t); if (!m || (!m[2] && !m[3])) return null
  const v = Number(m[2] || 0) * SCALE + Number(((m[3] ?? '') + '000').slice(0, 3)); return Number.isSafeInteger(v) && v < 1e14 ? (m[1] ? -v : v) : null
}
export const plainMoney = (v: number) => { const a = Math.abs(v), f = String(a % SCALE).padStart(3, '0').replace(/0$/, ''); return `${v < 0 ? '-' : ''}${Math.floor(a / SCALE)}${+f ? `.${f}` : ''}` }
export function money(v: number, currency: string, locale: string, compact = false) {
  try { return new Intl.NumberFormat(locale, { style: 'currency', currency, ...(compact && Math.abs(v) >= 10_000 * SCALE && { notation: 'compact', maximumFractionDigits: 1 }) }).format(v / SCALE) } catch { return `${currency} ${plainMoney(v)}` }
}
export const sum = (xs: { amount: number }[]) => xs.reduce((a, x) => a + x.amount, 0)
type Tx = Pick<Row<'transactions'>, 'kind' | 'amount' | 'day' | 'category_id'>
export function overview(tx: Tx[], budgets: Pick<Row<'budgets'>, 'month' | 'category_id' | 'amount'>[], month: Day) {
  const m = tx.filter((t) => t.day.slice(0, 7) === month.slice(0, 7)), income = sum(m.filter((t) => t.kind === 'income')), expenses = sum(m.filter((t) => t.kind === 'expense'))
  const b = budgets.filter((x) => x.month === month), overall = b.find((x) => !x.category_id), budget = overall ? overall.amount : b.length ? sum(b) : null
  return { income, expenses, net: income - expenses, budget, remaining: budget == null ? null : budget - expenses }
}
export const monthly = (amount: number, cycle: string) => Math.round(cycle === 'weekly' ? (amount * 52) / 12 : cycle === 'quarterly' ? amount / 3 : cycle === 'yearly' ? amount / 12 : amount)
/** Next renewal on or after a day, stepping from the anchor so the 31st stays the 31st where it exists. */
export function nextRenewal(anchor: Day, cycle: string, from: Day): Day {
  if (anchor >= from) return anchor
  if (cycle === 'weekly') { let d = anchor; while (d < from) d = addDays(d, 7); return d }
  const step = cycle === 'quarterly' ? 3 : cycle === 'yearly' ? 12 : 1
  for (let i = step; ; i += step) { const m = addMonths(anchor, i), d = m.slice(0, 8) + String(Math.min(+anchor.slice(8), daysInMonth(m))).padStart(2, '0'); if (d >= from) return d }
}
