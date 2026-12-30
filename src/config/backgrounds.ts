import { themes } from './themes'
/** Wallpapers live in src/assets/wallpapers. Replace a file to change its picture; add one here to offer another. `tile` is the repeat width in px; without it the picture fills the page. `veil` is how much of the page colour is laid over it, for reading comfort. */
const files = import.meta.glob<string>('../assets/wallpapers/*.webp', { eager: true, query: '?url', import: 'default' })
export interface Background { id: string; name: string; url?: string; theme?: string; tile?: number; veil?: number; at?: string }
const w = (id: string, name: string, o: Partial<Background> = {}): Background => ({ id, name, url: files[`../assets/wallpapers/${id}.webp`], ...o })
export const backgrounds: Background[] = [
  { id: '', name: 'Match my theme' },
  w('pink-graph-paper', 'Pink graph paper', { tile: 496 }), w('pink-aura', 'Pink aura', { veil: 12 }), w('pink-gingham', 'Pink gingham', { tile: 1206 }), w('retro-swirls', 'Retro swirls', { veil: 18 }),
  w('pixel-landscape', 'Pixel landscape', { veil: 12, at: '50% 100%' }), w('vintage-lace', 'Vintage lace', { at: '50% 0' }), w('pink-brown-dots', 'Pink and brown dots', { tile: 836, veil: 15 }),
  ...themes.map((t) => ({ id: `check-${t.id}`, name: `${t.name} check`, theme: t.id })),
]
export const background = (id: string) => backgrounds.find((b) => b.id === id && (b.url || b.theme)) ?? backgrounds[0]
