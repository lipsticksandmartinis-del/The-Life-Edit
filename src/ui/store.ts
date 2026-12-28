import { useSyncExternalStore } from 'react'
/** Minimal shared state for things that are not records: open dialogs, toasts, the running timer. */
export function store<T>(initial: T) {
  let v = initial; const subs = new Set<() => void>()
  const get = () => v
  return { get, set: (n: T | ((p: T) => T)) => { v = typeof n === 'function' ? (n as (p: T) => T)(v) : n; subs.forEach((f) => f()) }, use: () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, get, get) }
}
/** localStorage that never throws (private frames, full disks). */
export const local = {
  get<T>(k: string, or: T): T { try { const s = localStorage.getItem(k); return s ? (JSON.parse(s) as T) : or } catch { return or } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } },
  del(k: string) { try { localStorage.removeItem(k) } catch { /* nothing to clear */ } },
  clearPrefix(p: string) { try { Object.keys(localStorage).filter((k) => k.startsWith(p)).forEach((k) => localStorage.removeItem(k)) } catch { /* nothing to clear */ } },
}
