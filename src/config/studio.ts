import type { Profile } from '@/data/types'
/** The free Focus Studio. The Pomodoro is fixed; people who set their own lengths before V2 keep them until they choose to go back. */
export const standard = { focus_minutes: 25, short_break: 5, long_break: 15, long_every: 4 } as const
export const isStandard = (p: Pick<Profile, keyof typeof standard>) => (Object.keys(standard) as (keyof typeof standard)[]).every((k) => p[k] === standard[k])
export const ESPRESSO = 15 * 60
export interface Drink { id: string; name: string; liquid: string; top: string; iced?: boolean }
export const drinks: Drink[] = [
  { id: 'latte', name: 'Latte', liquid: '#B98255', top: '#FFF6EA' }, { id: 'matcha', name: 'Matcha', liquid: '#8FB56B', top: '#E3F0D2' }, { id: 'chocolate', name: 'Hot chocolate', liquid: '#6B3A28', top: '#FFF6EA' },
  { id: 'iced', name: 'Iced coffee', liquid: '#8A5A3A', top: '#D9B48C', iced: true }, { id: 'earl-grey', name: 'Earl Grey', liquid: '#C9742B', top: '#E39A4B' }, { id: 'strawberry', name: 'Strawberry milk', liquid: '#F3A3BF', top: '#FFE3EC', iced: true },
]
/** Ten stamps to a card. A full card stays on show until the next session starts a new one. */
export const card = (sessions: number) => ({ stamps: sessions ? ((sessions - 1) % 10) + 1 : 0, full: Math.floor(sessions / 10) })
