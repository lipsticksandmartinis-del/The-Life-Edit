import { describe, expect, it } from 'vitest'
import { books, genres } from '@/config/books'
import { platformsOf } from '@/config/platforms'
import { both } from '@/data/drafts'
import { unreachable, withPending, type Op } from '@/data/outbox'
import type { Row } from '@/data/types'
import { asUrl, safeUrl } from '@/lib/url'
import { kindOf } from '@/pages/Archive'
import { draw } from '@/pages/Surprise'
import { isScene, scenes } from '@/ui/scenes'
describe('discovery books', () => {
  it('has 100 to 200 complete books and no doubles', () => { expect(books.length).toBeGreaterThanOrEqual(100); expect(books.length).toBeLessThanOrEqual(200); for (const b of books) { expect(b.title && b.author, JSON.stringify(b)).toBeTruthy(); expect(genres).toContain(b.genre) } expect(new Set(books.map((b) => b.title.toLowerCase())).size).toBe(books.length) })
  it('never repeats the last pick when there is a choice', () => { for (let r = 0; r < 1; r += .05) expect(draw(['a', 'b', 'c'], 'b', r)).not.toBe('b'); expect(draw(['a'], 'a')).toBe('a'); expect(draw([], null)).toBeNull() })
})
describe('links', () => {
  it('takes web addresses only', () => { for (const x of ['javascript:alert(1)', 'data:text/html,hi', 'file:///etc/passwd', 'https://user:pw@bank.com', 'hello there', 'localhost', '', 'JaVaScRiPt:alert(1)//.com']) expect(asUrl(x), x).toBeNull(); expect(asUrl('pinterest.com/a')?.href).toBe('https://pinterest.com/a'); expect(safeUrl('http://a.co/x')?.href).toBe('http://a.co/x') })
  it('guesses what a link is', () => expect(['https://pin.it/x', 'https://www.pinterest.co.uk/pin/1/', 'https://pinterest.com/ana/kitchens/', 'https://instagram.com/p/1', 'https://youtu.be/1', 'https://shop.com/wishlist/2', 'https://notpinterest.example/pin/1'].map(kindOf)).toEqual(['pin', 'pin', 'board', 'instagram', 'video', 'wishlist', 'other']))
})
it('reads platforms safely', () => expect(platformsOf({ platforms: [{ name: 'MUBI', url: '' }, null, { name: 3 }] })).toHaveLength(1))
it('names every picture once', () => { expect(new Set(scenes.map((s) => s.id)).size).toBe(scenes.length); expect(isScene('nope')).toBe(false); expect(isScene('')).toBe(false) })
describe('unsent changes', () => {
  const row = (id: string, title: string) => ({ id, title, created_at: '2027-01-01' }) as unknown as Row<'tasks'>
  it('stay on top of what the server says', () => { const ops = [{ k: '1', at: 1, t: 'tasks', v: 'update', id: 'a', patch: { title: 'mine' } }, { k: '2', at: 2, t: 'habits', v: 'update', id: 'a', patch: { title: 'no' } }] as unknown as Op[]; expect(withPending(ops, 'tasks', [row('a', 'theirs'), row('b', 'b')], 'u').map((x) => x.title)).toEqual(['mine', 'b']) })
  it('are kept for a lost connection, not for a refusal', () => { expect(unreachable(new TypeError('Failed to fetch'))).toBe(true); expect(unreachable({ code: '23514', message: 'violates check' })).toBe(false) })
  it('keep both versions of an entry whole', () => { const w = (body: string) => ({ title: 't', body, day: '2027-01-01', kind: 'free' }) as never, b = both(w('phone words'), w('laptop words')).body; expect(b).toContain('phone words'); expect(b).toContain('laptop words') })
})
