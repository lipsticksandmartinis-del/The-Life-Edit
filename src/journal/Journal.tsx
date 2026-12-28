/** The rendered journal: transparent layers stacked in one frame. Geometry matches tools/journal-render/render.py. */
import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import type { Charm } from '@/data/types'
import { cx } from '@/ui/kit'
export interface Look { cover: string; cover_color: string; elastic: string; charms: Charm[] }
const base = `${import.meta.env.BASE_URL}journal/`
const inline = (globalThis as { __JOURNAL__?: Record<string, string> }).__JOURNAL__
export const asset = (n: string) => inline?.[n] ?? `${base}${n}.webp`
export const coverFile = (l: Pick<Look, 'cover' | 'cover_color'>) => asset(`cover-${l.cover === 'solid' ? l.cover_color : l.cover}`)
export const charmFile = (c: Pick<Charm, 'type' | 'letter'>) => asset(c.type === 'initial' ? `charm-initial-${(c.letter || 'a').toLowerCase()}` : `charm-${c.type}`)
/** Charms hang at even intervals along the band, in order; they shrink slightly when it gets crowded. */
export const charmSpot = (i: number, n: number) => { const span = n === 1 ? 0 : Math.min(62, 16 * (n - 1)); return { left: 45.5 - span / 2 + (n === 1 ? 0 : (span * i) / (n - 1)), scale: n > 6 ? 0.82 : n > 4 ? 0.92 : 1 } }

export function Journal({ look, stage = 'closed', still, children, className, label }: { look: Look; stage?: 'closed' | 'released' | 'open'; still?: boolean; children?: ReactNode; className?: string; label?: string }) {
  const reduce = useReducedMotion() || still, off = stage !== 'closed', open = stage === 'open', n = look.charms.length
  return <div className={cx('journal', open && 'is-open', className)} role="img" aria-label={label ?? 'Your journal'}>
    <img className="layer" src={asset('base')} alt="" draggable={false} />
    <div className="j-page">{children}</div>
    <motion.div className="j-cover" initial={false} animate={reduce ? { opacity: open ? 0 : 1 } : { rotateY: open ? -172 : 0 }} transition={reduce ? { duration: 0.2 } : { duration: 1.5, ease: [0.6, 0.02, 0.2, 1] }}>
      <motion.img key={coverFile(look)} className="layer" src={coverFile(look)} alt="" draggable={false} initial={reduce ? false : { opacity: 0.2, scale: 1.015 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.28 }} />
      <div className="j-lining" aria-hidden="true"><i /></div>
    </motion.div>
    <motion.div className="layer j-band" initial={false} animate={off ? (reduce ? { opacity: 0 } : { x: ['0%', '3%', '64%'], rotate: [0, -1.5, 16], scaleX: [1, 1.05, 0.8], opacity: [1, 1, 0] }) : { x: '0%', rotate: 0, scaleX: 1, opacity: 1 }} transition={{ duration: reduce ? 0.2 : 0.85, times: reduce ? undefined : [0, 0.3, 1], ease: 'easeIn' }}>
      <motion.img key={look.elastic} className="layer" src={asset(`elastic-${look.elastic}`)} alt="" draggable={false} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} />
      {look.charms.map((c, i) => { const p = charmSpot(i, n); return <motion.div key={c.key} className="j-charm" initial={reduce ? false : { y: '-14%', opacity: 0 }} animate={{ left: `${p.left}%`, y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
        <motion.img src={charmFile(c)} alt="" draggable={false} style={{ transformOrigin: '50% 20%', scale: p.scale }} initial={reduce ? false : { rotate: 16 }} animate={off && !reduce ? { rotate: [0, -22, 26, 0] } : { rotate: 0 }} transition={off ? { duration: 0.8 } : { type: 'spring', stiffness: 120, damping: 5 }} whileHover={reduce ? undefined : { rotate: [0, 7, -5, 2, 0], transition: { duration: 0.9 } }} /></motion.div> })}
    </motion.div>
  </div>
}
/** Small static version for the dashboard and settings. */
export const MiniJournal = ({ look }: { look: Look }) => <div className="journal mini" aria-hidden="true"><img className="layer" src={asset('base')} alt="" /><img className="layer" src={coverFile(look)} alt="" /><img className="layer" src={asset(`elastic-${look.elastic}`)} alt="" />{look.charms.map((c, i) => { const p = charmSpot(i, look.charms.length); return <div key={c.key} className="j-charm" style={{ left: `${p.left}%` }}><img src={charmFile(c)} alt="" style={{ transform: `scale(${p.scale})`, transformOrigin: '50% 20%' }} /></div> })}</div>
