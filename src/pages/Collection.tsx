import { useEffect } from 'react'
import { Link } from 'react-router'
import { saveProfile, useProfile } from '@/auth/session'
import { achievements, CHALLENGE_POINTS, points } from '@/config/collection'
import { charmTypes } from '@/config/journal'
import { card } from '@/config/studio'
import { useLoad, useRows } from '@/data/db'
import type { Table } from '@/data/types'
import { charmFile } from '@/journal/Journal'
import { acts, runs, sources, totals, weekly, type Get } from '@/lib/collection'
import { fmt, today, toDay } from '@/lib/dates'
import { Stamps } from '@/ui/Cup'
import { Bar, Card, cx } from '@/ui/kit'
import { Hint } from '@/premium/Premium'
import { Pixel } from '@/ui/pixel'
/** Shown inside Personalize. */
export function Collection() {
  const p = useProfile(), { loading } = useLoad(sources), rows = Object.fromEntries(sources.map((s) => [s, useRows(s)])), get = ((s: Table) => rows[s] ?? []) as Get, got = get('achievements'), set = p.collection ?? {}, list = acts(get), t = totals(get, list), w = weekly(list, today()), r = runs(list, today()), on = new Map(got.map((g) => [g.key, toDay(new Date(g.created_at))])), kept = achievements.filter((a) => on.has(a.id)).length
  // Deleting old records never lowers what someone has already seen, so the highest figures are remembered.
  const best = Math.max(t.points, set.points ?? 0), longest = Math.max(r.longest, set.longest ?? 0), save = (x: Partial<typeof set>) => void saveProfile(p, { collection: { ...set, ...x } }).catch(() => {})
  useEffect(() => { if (!loading && (best > (set.points ?? 0) || longest > (set.longest ?? 0))) save({ points: best, longest }) }, [loading, best, longest]) // eslint-disable-line react-hooks/exhaustive-deps
  if (loading) return <p className="muted" role="status">Opening your collection</p>
  const n = (x: number) => x.toLocaleString(p.locale || undefined), stamps = card(t.of.focus)
  return <div className="collection"><div className={cx('col-top', set.no_run && 'two')}>
    <Card color="yellow" art="coin" title="Points"><b className="big-n">{n(best)}</b><p className="small">They only go up, and there is nothing to spend them on or lose them to.</p><details className="earlier"><summary>What earns points</summary><ul className="point-list">{Object.values(points).map(([k, name]) => <li key={name}><span>{name}</span><b>{k}</b></li>)}<li><span>Weekly challenge</span><b>{CHALLENGE_POINTS}</b></li></ul></details></Card>
    {!set.no_run && <Card color="peach" art="sun" title="Showing up"><b className="big-n">{r.now} <small>{r.now === 1 ? 'day' : 'days'}</small></b><p className="small">{r.now ? 'Up to two quiet days in a row leave it as it is. Rest is allowed.' : 'Pick it up again whenever you like.'}{longest > r.now ? ` Your longest, ${longest} ${longest === 1 ? 'day' : 'days'}, is kept.` : ''}</p></Card>}
    <Card color="lilac" art={w.c.art} title="This week’s challenge"><h3>{w.c.name}</h3><p>{w.c.text}</p><Bar value={Math.round((w.have / w.c.need) * 100)} label={`${w.have} of ${w.c.need}`} /><p className="small">{w.done || on.has(w.key) ? `Done. ${CHALLENGE_POINTS} points, and a new one on Monday.` : <>{w.have} of {w.c.need} by {fmt(w.to, { weekday: 'long' })}. Skipping it costs nothing. <Link to={w.c.to}>{w.c.go}</Link></>}</p></Card></div>
    <Card color="milk" art="bow" title="Charms to earn"><ul className="earn">{achievements.filter((a) => a.charm).map((a) => { const has = on.has(a.id), c = charmTypes.find((x) => x.id === a.charm)!; return <li key={a.id} className={cx(!has && 'not-yet')}><img src={charmFile({ type: c.id })} alt="" /><b>{c.name}</b><small>{has ? <Link to="/personalize?tab=journal">Clip it on</Link> : a.text}</small>{!has && <Bar value={Math.min(100, Math.round((a.have(t) / a.need) * 100))} label={`${c.name}: ${Math.min(a.have(t), a.need)} of ${a.need}`} />}</li> })}</ul><Hint place="personalize" item="wardrobe-archetype-charm-sets" name="Archetype charm sets">Charm sets for every archetype are planned for Premium</Hint></Card>
    <Card color="milk" art="star" title="Achievements" action={<span className="small">{kept} of {achievements.length}</span>}><ul className="achieve">{achievements.map((a) => { const has = on.get(a.id); return <li key={a.id} className={cx(!has && 'not-yet')}><Pixel name={a.art} size={34} /><span><b>{a.name}</b><small>{a.text}</small><small>{has ? `Earned ${fmt(has, { day: 'numeric', month: 'short', year: 'numeric' })}` : a.need > 1 ? `${n(Math.min(a.have(t), a.need))} of ${n(a.need)}` : 'Not yet'}</small></span></li> })}</ul></Card>
    <div className="cols-2"><Card color="pink" art="cup" title="Café loyalty card" action={stamps.full > 0 && <span className="small">{stamps.full} filled</span>}><Stamps n={stamps.stamps} /><p className="small"><Link to="/agenda/focus">Go to the Focus Studio</Link></p></Card>
      <Card color="milk" art="eye" title="Keep it quiet"><label className="check"><input type="checkbox" checked={!set.no_run} onChange={(e) => save({ no_run: !e.target.checked })} /><span>Show how many days I have shown up</span></label><label className="check"><input type="checkbox" checked={!set.quiet} onChange={(e) => save({ quiet: !e.target.checked })} /><span>Tell me when I earn something</span></label></Card></div></div>
}
