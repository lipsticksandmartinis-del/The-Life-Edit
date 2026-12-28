import { X } from 'lucide-react'
import { Pixel, type Art } from './pixel'
import { store } from './store'
export interface Toast { id: number; text: string; tone?: 'good' | 'bad'; art?: Art; action?: { label: string; run: () => void } }
const toasts = store<Toast[]>([]); let n = 0
const drop = (id: number) => toasts.set((l) => l.filter((t) => t.id !== id))
export function toast(t: Omit<Toast, 'id'> | string) {
  const v: Toast = { ...(typeof t === 'string' ? { text: t } : t), id: ++n }
  toasts.set((l) => [...l.filter((x) => x.text !== v.text), v].slice(-3)); setTimeout(() => drop(v.id), v.action ? 9000 : 3200)
}
export function Toasts() {
  return <div className="toasts" role="status" aria-live="polite">{toasts.use().map((t) => (
    <div key={t.id} className={`toast ${t.tone ?? 'good'}`}><Pixel name={t.art ?? (t.tone === 'bad' ? 'cursor' : 'heart')} size={18} /><span>{t.text}</span>
      {t.action && <button className="link" onClick={() => { t.action!.run(); drop(t.id) }}>{t.action.label}</button>}
      <button className="icon-btn sm" aria-label="Dismiss" onClick={() => drop(t.id)}><X size={14} /></button></div>))}</div>
}
