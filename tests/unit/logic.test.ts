import { change, cheers, fits, hellos, pets, planned, wardrobe } from '@/config/companion'
import { GAP, hello, ideas, MOST, nextUp, speak, type Said, type Scene } from '@/lib/companion'
import { pads } from '@/ui/Buddy'
import { colours, layers } from '@/ui/pixel'
import { achievements, challenges } from '@/config/collection'
import { charmTypes } from '@/config/journal'
import { acts, due, runs, totals, weekly, type Get } from '@/lib/collection'
import { render, sounds } from '@/lib/ambience'
import { card, isStandard, standard } from '@/config/studio'
import { library, themes, twists, twistFor } from '@/config/quests'
import { editionFor } from '@/config/monthly'
import { widgets, withNew } from '@/config/widgets'
import { describe as group, expect, it } from 'vitest'
import { addDays, addMonths, monthGrid, nextYearly, startOfWeek, diff, range } from '@/lib/dates'
import { describe, occursOn, tasksBetween, virtualId } from '@/lib/recurrence'
import { longest, rate, streak } from '@/lib/habits'
import { monthly, nextRenewal, overview, parseMoney, plainMoney, money } from '@/lib/money'
import { notebookOf } from '@/config/nav'
import { between, columns, fillRows, pct, progressOf } from '@/lib/layout'
import { wrapped } from '@/lib/wrapped'
import type { Series, Task } from '@/data/types'
const S = (o: Partial<Series>) => ({ id: 's', user_id: 'u', title: 'Stretch', unit: 'day', every: 1, weekdays: [], starts_on: '2027-01-01', ends_on: null, sort: 0, ...o }) as Series
group('dates', () => {
  it('crosses daylight saving without losing a day', () => { expect(addDays('2027-03-13', 1)).toBe('2027-03-14'); expect(addDays('2027-03-14', 1)).toBe('2027-03-15'); expect(diff('2027-11-08', '2027-11-06')).toBe(2); expect(new Set(range('2027-01-01', 365)).size).toBe(365) })
  it('starts weeks on the chosen day', () => { expect(startOfWeek('2027-01-03', 1)).toBe('2026-12-28'); expect(startOfWeek('2027-01-03', 0)).toBe('2027-01-03') })
  it('builds whole-week month grids', () => { const g = monthGrid('2027-02-01', 1); expect(g).toHaveLength(28); expect(g[0]).toBe('2027-02-01'); expect(monthGrid('2027-05-01', 0).length % 7).toBe(0) })
  it('adds months across years', () => { expect(addMonths('2027-11-01', 3)).toBe('2028-02-01'); expect(addMonths('2027-01-01', -1)).toBe('2026-12-01') })
  it('keeps leap-day birthdays every year', () => { expect(nextYearly('2000-02-29', '2027-01-10')).toBe('2027-02-28'); expect(nextYearly('2000-02-29', '2028-01-10')).toBe('2028-02-29'); expect(nextYearly('1999-01-05', '2027-01-06')).toBe('2028-01-05') })
})
group('recurrence', () => {
  it('daily with an interval', () => { const s = S({ every: 3 }); expect(['2027-01-01', '2027-01-02', '2027-01-04'].map((d) => occursOn(s, d))).toEqual([true, false, true]) })
  it('weekly on chosen days, every two weeks', () => { const s = S({ unit: 'week', every: 2, weekdays: [1, 4], starts_on: '2027-01-04' }); expect(range('2027-01-04', 21).filter((d) => occursOn(s, d))).toEqual(['2027-01-04', '2027-01-07', '2027-01-18', '2027-01-21']) })
  it('monthly on the 31st falls back to month end', () => { const s = S({ unit: 'month', starts_on: '2027-01-31' }); expect(['2027-02-28', '2027-03-31', '2027-04-30', '2027-03-28'].map((d) => occursOn(s, d))).toEqual([true, true, true, false]) })
  it('respects start and end', () => { const s = S({ starts_on: '2027-01-05', ends_on: '2027-01-06' }); expect(range('2027-01-04', 4).filter((d) => occursOn(s, d))).toEqual(['2027-01-05', '2027-01-06']) })
  it('completing, moving or skipping one occurrence leaves the rest alone', () => {
    const t = (o: Partial<Task>) => ({ id: 't', title: 'Stretch', status: 'todo', sort: 0, series_id: 's', skipped: false, due_time: null, ...o }) as Task
    const rows = [t({ id: 'a', occurrence_date: '2027-01-01', due_date: '2027-01-01', status: 'done' }), t({ id: 'b', occurrence_date: '2027-01-02', due_date: '2027-01-02', skipped: true }), t({ id: 'c', occurrence_date: '2027-01-03', due_date: '2027-01-04' })]
    const out = tasksBetween(rows, [S({})], '2027-01-01', '2027-01-04')
    expect(out.map((x) => [x.id, x.status, x.due_date])).toEqual([['a', 'done', '2027-01-01'], ['c', 'todo', '2027-01-04'], [virtualId('s', '2027-01-04'), 'todo', '2027-01-04']])
  })
  it('describes itself', () => expect(describe(S({ unit: 'week', weekdays: [0, 1] }))).toBe('Weekly on Mon, Sun'))
})
group('habits', () => {
  const h = { weekdays: [1, 3, 5], starts_on: '2027-01-01' }
  it('rest days do not break a streak; today stays open', () => { const d = new Set(['2027-01-01', '2027-01-04', '2027-01-06']); expect(streak(h, d, [], '2027-01-08')).toBe(3); expect(streak(h, d, [], '2027-01-09')).toBe(0) })
  it('pauses do not break a streak', () => expect(streak(h, new Set(['2027-01-01', '2027-01-15']), [{ from_day: '2027-01-02', to_day: '2027-01-14' }], '2027-01-15')).toBe(2))
  it('longest and rate', () => { const d = new Set(['2027-01-01', '2027-01-04', '2027-01-08']); expect(longest(h, d, [], '2027-01-08')).toBe(2); expect(rate(h, d, [], '2027-01-01', '2027-01-08')).toBe(75); expect(rate(h, d, [], '2027-01-02', '2027-01-03')).toBeNull() })
})
group('money', () => {
  it('parses how people type', () => { expect(parseMoney('0.1')! + parseMoney('0.2')!).toBe(parseMoney('0.3')); expect(parseMoney('1,234.56')).toBe(1234560); expect(parseMoney('1.234,56')).toBe(1234560); expect(parseMoney('1,234')).toBe(1234000); expect(parseMoney('12,5')).toBe(12500); expect(parseMoney('abc')).toBeNull(); expect(parseMoney('£4')).toBe(4000) })
  it('round-trips and formats', () => { expect(plainMoney(12500)).toBe('12.50'); expect(plainMoney(4000)).toBe('4'); expect(money(1234560, 'USD', 'en-US')).toBe('$1,234.56'); expect(money(1235000, 'JPY', 'en-US')).toBe('¥1,235') })
  it('overview uses only the month; overall budget wins', () => {
    const tx = [{ kind: 'income', amount: 5000, day: '2027-01-31', category_id: null }, { kind: 'expense', amount: 1250, day: '2027-01-01', category_id: 'f' }, { kind: 'expense', amount: 9, day: '2027-02-01', category_id: null }]
    expect(overview(tx, [], '2027-01-01')).toEqual({ income: 5000, expenses: 1250, net: 3750, budget: null, remaining: null })
    expect(overview(tx, [{ month: '2027-01-01', category_id: 'f', amount: 1000 }], '2027-01-01').remaining).toBe(-250)
    expect(overview(tx, [{ month: '2027-01-01', category_id: 'f', amount: 1000 }, { month: '2027-01-01', category_id: null, amount: 3000 }], '2027-01-01').budget).toBe(3000)
  })
  it('renewals', () => { expect(nextRenewal('2027-01-31', 'monthly', '2027-02-10')).toBe('2027-02-28'); expect(nextRenewal('2027-01-31', 'monthly', '2027-03-01')).toBe('2027-03-31'); expect(nextRenewal('2026-05-10', 'yearly', '2027-01-01')).toBe('2027-05-10'); expect(monthly(120000, 'yearly')).toBe(10000) })
})
group('layout', () => {
  it('overlaps get columns; touching does not count', () => { const r = columns([{ start: 540, end: 600 }, { start: 570, end: 630 }, { start: 630, end: 660 }]); expect(r.map((x) => [x.col, x.cols, x.overlaps])).toEqual([[0, 2, true], [1, 2, true], [0, 1, false]]) })
  it('ordering and progress', () => { expect(between(1, 2)).toBe(1.5); expect(between(undefined, 4)).toBe(3); expect(pct(0, 0)).toBe(0); expect(progressOf({ progress_mode: 'milestones', manual_progress: 90 }, [{ done: true }, { done: false }, { done: false }])).toBe(33) })
})
group('wrapped', () => {
  it('counts only the chosen year and drops zeros', () => {
    const r = wrapped({ books: [{ status: 'done', finished_on: '2027-02-01', pages: 300 }, { status: 'done', finished_on: '2026-02-01', pages: 300 }] as never, goals: [] }, 2027, '2027-06-01')
    expect(r.stats).toHaveLength(1); expect(r.stats[0]).toMatchObject({ id: 'books', value: 1, note: '300 pages' }); expect(wrapped({}, 2027, '2027-01-01').stats).toEqual([])
  })
})

group('things to do', () => {
  it('offers thirty quests, three per theme, with ids that never clash', () => { expect(library).toHaveLength(30); for (const t of themes) expect(library.filter((q) => q.theme === t.id), t.id).toHaveLength(3); expect(new Set(library.map((q) => q.id)).size).toBe(30); expect(library.every((q) => q.d && q.time && q.budget && q.place)).toBe(true) })
  it('deals every twist before repeating one', () => { const seen = twists.map((_, i) => twistFor('some-user', 400 + i).id); expect(new Set(seen).size).toBe(twists.length); expect(twistFor('some-user', 400)).toBe(twistFor('some-user', 400)) })
  it('shows the newest edition that has begun', () => { const e = (month: string) => ({ month, title: month, note: '', activities: [], prompts: [], rest: [] }), all = [e('2027-01'), e('2027-03')]; expect(editionFor('2026-12-29', all).month).toBe('2027-01'); expect(editionFor('2027-02-10', all).month).toBe('2027-01'); expect(editionFor('2027-03-01', all).month).toBe('2027-03'); expect(editionFor('2028-01-01', all).month).toBe('2027-03') })
  it('starts simple, keeps saved choices, and fills rows of twelve', () => { expect(withNew([]).filter((w) => w.on).map((w) => w.id)).toEqual(['priorities', 'todo', 'schedule', 'shortcuts', 'calendar']); expect(fillRows([5, 5, 4, 4])).toEqual([6, 6, 6, 6]); expect(fillRows([5, 3, 4, 12, 5, 4, 3])).toEqual([5, 3, 4, 12, 5, 4, 3]); expect(fillRows([5, 5, 4, 4, 4, 3])).toEqual([6, 6, 4, 4, 4, 3]); expect(fillRows([])).toEqual([]) })
  it('knows which notebook a page is in', () => { expect(['/agenda/reset', '/blueprint/ideas', '/agenda/projects/x1', '/agenda/focus', '/home', '/memoir/wrapped'].map(notebookOf)).toEqual(['blueprint', 'agenda', 'agenda', undefined, undefined, 'memoir']) })
  it('adds new widgets in place and keeps saved choices', () => { const saved = [{ id: 'quest', on: false }, { id: 'mood', on: true }, { id: 'priorities', on: true }], w = withNew(saved); expect(w.filter((x) => saved.some((s) => s.id === x.id))).toEqual(saved); expect(w).toHaveLength(widgets.length); expect(w[w.findIndex((x) => x.id === 'mood') + 1].id).toBe('twist') })
})

group('focus studio', () => {
  it('fills a card every ten sessions', () => { expect(card(0)).toEqual({ stamps: 0, full: 0 }); expect(card(3)).toEqual({ stamps: 3, full: 0 }); expect(card(10)).toEqual({ stamps: 10, full: 1 }); expect(card(11)).toEqual({ stamps: 1, full: 1 }) })
  it('knows the standard Pomodoro', () => { expect(isStandard(standard)).toBe(true); expect(isStandard({ ...standard, short_break: 6 })).toBe(false) })
  it.each(sounds.map((s) => s[0]))('%s is steady, never clips and loops without a click', (k) => {
    const sr = 22050, x = render(k, sr, 6), rms = (a: Float32Array) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length), all = rms(x); expect(x.every(Number.isFinite)).toBe(true); expect(x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeLessThanOrEqual(0.96); expect(all).toBeGreaterThan(0.04)
    for (let s = 0; s < 6; s++) { const part = rms(x.slice(s * sr, (s + 1) * sr)); expect(part / all).toBeGreaterThan(0.6); expect(part / all).toBeLessThan(1.6) }
    const steps = Array.from(x.slice(1), (v, i) => Math.abs(v - x[i])).sort((a, b) => a - b); expect(Math.abs(x[0] - x[x.length - 1])).toBeLessThan(steps[Math.floor(steps.length * 0.999)] + 0.02)
  })
})

group('my collection', () => {
  const from = (d: Record<string, object[]>): Get => ((t: string) => d[t] ?? []) as unknown as Get, on = (days: string[]) => days.map((day) => ({ kind: 'habit' as const, day }))
  it('adds up points and ignores unfinished or empty records', () => {
    const t = totals(from({ tasks: [{ status: 'done', completed_at: '2027-01-05T12:00:00Z' }, { status: 'todo', completed_at: null }], journal_entries: [{ title: '', body: '  ', day: '2027-01-05' }, { title: 'x', body: '', day: '2027-01-05' }], focus_sessions: [{ kind: 'focus', seconds: 1500, day: '2027-01-05' }, { kind: 'short', seconds: 300, day: '2027-01-05' }], achievements: [{ key: 'week:2027-01-04' }, { key: 'dear-diary' }] }))
    expect(t.points).toBe(5 + 10 + 10 + 50); expect(t.minutes).toBe(25); expect(t.corners).toBe(3); expect(t.challenges).toBe(1)
  })
  it('a run survives two quiet days, not three, and the longest is kept', () => {
    expect(runs(on(['2027-01-01', '2027-01-04', '2027-01-05']), '2027-01-08')).toEqual({ now: 3, longest: 3 }); expect(runs(on(['2027-01-01', '2027-01-02', '2027-01-06']), '2027-01-06')).toEqual({ now: 1, longest: 2 }); expect(runs(on(['2027-01-01']), '2027-01-09')).toEqual({ now: 0, longest: 1 }); expect(runs(on(['2027-02-01']), '2027-01-09')).toEqual({ now: 0, longest: 0 }); expect(runs([], '2027-01-09')).toEqual({ now: 0, longest: 0 })
  })
  it('the challenge changes every Monday and goes round, also before 2027', () => { const at = (d: string) => weekly([], d); expect(at('2027-01-04').c).toBe(challenges[0]); expect(at('2027-01-10').c).toBe(challenges[0]); expect(at('2027-01-11').c).toBe(challenges[1]); expect(at('2027-02-22').c).toBe(challenges[0]); expect(at('2026-12-29').c).toBe(challenges[6]); expect(at('2027-01-10').key).toBe('week:2027-01-04') })
  it('counts only this week, and days or kinds where it says so', () => {
    const j = (day: string) => ({ kind: 'journal' as const, day }); expect(weekly([j('2027-01-03'), j('2027-01-04'), j('2027-01-10')], '2027-01-06')).toMatchObject({ have: 2, done: false }); expect(weekly([j('2027-01-04'), j('2027-01-04'), j('2027-01-10')], '2027-01-06').done).toBe(true)
    const h = challenges.findIndex((c) => c.by === 'days'), mon = `2027-01-${String(4 + 7 * h).padStart(2, '0')}`; expect(weekly(on([mon, mon, mon, mon]), mon).have).toBe(1)
  })
  it('offers each thing once', () => { const e = { title: 'a', body: '', day: '2027-01-05' }, d = { journal_entries: [e, e, e] }; expect(due(from(d), '2027-01-06')).toEqual(['week:2027-01-04', 'dear-diary']); expect(due(from({ ...d, achievements: [{ key: 'week:2027-01-04' }, { key: 'dear-diary' }] }), '2027-01-06')).toEqual([]); expect(due(from({}), '2027-01-06')).toEqual([]) })
  it('has unique ids and a picture for every earned charm', () => { const ids = achievements.map((a) => a.id); expect(new Set(ids).size).toBe(ids.length); expect(achievements.flatMap((a) => a.charm ?? []).sort()).toEqual(charmTypes.filter((c) => c.earned).map((c) => c.id).sort()); expect(acts(from({}))).toEqual([]) })
})
group('companion', () => {
  const T = (x: object) => ({ id: 't1', title: 'Send the deck', status: 'todo', priority: 0, sort: 0, due_date: '2027-03-10', due_time: null, ...x }) as never
  const S = (x: object = {}): Scene => ({ now: new Date(2027, 2, 10, 14, 0), day: '2027-03-10', name: 'Margot', seed: 1, tasks: [], first: [], late: [], deadlines: [], goals: [], milestones: [], habitsLeft: 0, mood: 3, reset: false, twist: true, minutes: 25, ...x })
  const none: Said = { day: '', ids: [], at: 0 }
  it('suggests the top three first, then the clock, then importance', () => {
    const a = T({ id: 'a', priority: 3 }), b = T({ id: 'b' }), soon = T({ id: 'c', due_time: '14:30' })
    expect(nextUp(S({ tasks: [a, b], first: [b] }))).toBe(b); expect(nextUp(S({ tasks: [b, a] }))).toBe(a); expect(nextUp(S({ tasks: [T({ status: 'done' })] }))).toBeUndefined()
    expect(ideas(S({ tasks: [a, soon] })).map((i) => i.id)).toEqual(['soon:c', 'next:a']); expect(ideas(S({ tasks: [a] }))[0].acts[0]).toEqual({ label: 'Start focus session', focus: 'a' })
  })
  it('on a rough day it offers the reset, asks for less and drops the rest', () => {
    const x = ideas(S({ mood: 1, habitsLeft: 3, now: new Date(2027, 2, 10, 19), tasks: [T({})], late: [T({ id: 'z', due_date: '2027-03-01' })], deadlines: [{ id: 'd', title: 'D', day: '2027-03-11', color: '', what: 'Goal', to: '/' }] }))
    expect(x.map((i) => i.id)).toEqual(['reset', 'next:t1']); expect(ideas(S({ mood: 1, reset: true })).some((i) => i.id === 'reset')).toBe(false); expect(ideas(S({ mood: 4 })).some((i) => i.id === 'reset')).toBe(false)
  })
  it('mentions deadlines, a step towards a goal, the twist and an unasked mood', () => {
    expect(ideas(S({ deadlines: [{ id: 'd', title: 'Portfolio', day: '2027-03-12', color: '', what: 'Project', to: '/agenda/projects/d' }] }))[0]).toMatchObject({ id: 'due:d', acts: [{ label: 'View project', to: '/agenda/projects/d' }] })
    expect(ideas(S({ goals: [{ id: 'g', title: 'Write', status: 'active', kind: 'goal' }], milestones: [{ id: 'm', goal_id: 'g', title: 'Outline', done: false, sort: 0 }] }))[0].text).toContain('“Outline”')
    expect(ideas(S({ mood: null, twist: false })).map((i) => i.id)).toEqual(['mood', 'twist']); expect(ideas(S())[0].topic).toBe('clear')
  })
  it('stays quiet: a gap between remarks, each once a day, a daily limit, and topics can be off', () => {
    const s = S({ mood: null, twist: false, tasks: [T({})] }), at = +s.now, min = 60_000; expect(speak(s, none, [])?.id).toBe('hello:afternoon'); expect(speak(s, none, ['hello'])?.id).toBe('next:t1')
    expect(speak(s, { day: s.day, ids: ['hello:afternoon'], at: at - 5 * min }, [])).toBeUndefined(); expect(speak(s, { day: s.day, ids: ['hello:afternoon'], at: at - GAP * min }, [])?.id).toBe('next:t1')
    expect(speak({ ...s, mood: 1 }, { day: s.day, ids: ['hello:afternoon'], at: at - 5 * min }, [])?.id).toBe('reset'); expect(speak({ ...s, mood: 1 }, { day: s.day, ids: ['hello:afternoon'], at: at - 5 * min }, ['reset'])).toBeUndefined()
    expect(speak(s, { day: s.day, ids: Array(MOST).fill('x'), at: 0 }, [])).toBeUndefined(); expect(speak(S(), { day: '2027-03-10', ids: ['hello:afternoon'], at: 0 }, [])).toBeUndefined(); expect(speak(s, { day: '2027-03-09', ids: Array(MOST).fill('x'), at: 0 }, [])?.id).toBe('hello:afternoon')
  })
  it('greets by the time of day and never blames', () => {
    const say = (h: number, x = {}) => hello(S({ now: new Date(2027, 2, 10, h), ...x })).text; expect(say(8)).toContain('Margot'); expect(say(20, { tasks: [T({ status: 'done' }), T({ id: 'b' })] })).toContain('You finished one thing today.'); expect(say(1)).toContain('until morning'); expect(say(8, { mood: 1, tasks: [T({})] })).toContain('No rush'); expect(hello(S({ name: '' })).text).toContain('you')
    const words = [...Object.values(cheers).flatMap((c) => c.lines), ...Object.values(hellos).flat(), ...[1, 2, 3].flatMap((seed) => ideas(S({ seed, mood: null, twist: false, late: [T({ due_date: '2027-03-01' })], tasks: [T({ id: 'q' })] })).map((l) => l.text))].join(' '); expect(words).not.toMatch(/miss|fail|behind|overdue|should|streak|lazy|disappoint|sad/i)
  })
  it('every accessory fits every companion', () => {
    for (const [pet] of pets) { const f = fits[pet], box = layers(pet), pad = pads(f.side); for (const w of [...wardrobe, ...planned]) { const d = w.draw(f), inside = d.filter(([x, y]) => x >= 0 && x < box.w && y >= 0 && y < box.h); expect(inside.length, `${pet} ${w.id} touches the body`).toBeGreaterThan(1); for (const [x, y, c] of d) { expect(Number.isInteger(x) && Number.isInteger(y) && c in colours).toBe(true); expect(x >= -pad.left && x < box.w + pad.right && y >= -pad.top && y < box.h, `${pet} ${w.id} ${x},${y}`).toBe(true) } } }
    for (const w of wardrobe.filter((x) => x.earn)) expect(achievements.some((a) => a.id === w.earn)).toBe(true)
  })
  it('wears one thing per place', () => { const by = (i: string) => wardrobe.find((w) => w.id === i)!; expect(change(change(['scarf'], by('bow')), by('beret'))).toEqual(['scarf', 'beret']); expect(change(['scarf', 'beret'], by('scarf'))).toEqual(['beret']) })
})
