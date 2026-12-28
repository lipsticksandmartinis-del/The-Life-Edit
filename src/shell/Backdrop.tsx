import { backgrounds, type Background } from '@/config/backgrounds'
const paint = (b: Background, scale = 1): React.CSSProperties => (b.url ? { backgroundImage: `linear-gradient(color-mix(in srgb, var(--bg) ${b.veil ?? 0}%, transparent) 0 0), url("${b.url}")`, backgroundSize: b.tile ? `auto, ${b.tile * scale}px auto` : 'auto, cover', backgroundRepeat: b.tile ? 'repeat' : 'no-repeat, no-repeat', backgroundPosition: b.tile ? '0 0' : `0 0, ${b.at ?? '50% 50%'}` } : {})
/** The wallpaper behind the pages. Nothing is drawn when it follows the theme. */
export const Backdrop = ({ b }: { b: Background }) => (b.id ? <div className="backdrop" data-theme={b.theme} style={paint(b)} aria-hidden="true" /> : null)
export function BackgroundPick({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return <div className="themes backs" role="radiogroup" aria-label="Background">{backgrounds.filter((b) => !b.id || b.url || b.theme).map((b) => <button type="button" key={b.id} role="radio" aria-checked={b.id === value} onClick={() => onChange(b.id)}><span className="checks" data-theme={b.theme} style={paint({ ...b, veil: 0 }, 0.4)} /><b>{b.name}</b>{!b.id && <small>Default</small>}</button>)}</div>
}
