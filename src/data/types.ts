import type { Database } from '@/database.types'
import raw from './schema-meta.json'
export type Tables = Database['public']['Tables']
export type Table = keyof Tables
export type Row<T extends Table> = Tables[T]['Row']
export type Insert<T extends Table> = Tables[T]['Insert']
export type Patch<T extends Table> = Tables[T]['Update']
export type Meta = { cols: string[]; defaults: Record<string, unknown>; fks: [string, Table, 'cascade' | 'null'][]; uniques: string[][] }
export const meta = raw as unknown as Record<Table, Meta>
export const tableNames = Object.keys(meta) as Table[]

export type Task = Row<'tasks'>; export type Series = Row<'task_series'>; export type Project = Row<'projects'>; export type Goal = Row<'goals'>
export type CalEvent = Row<'events'>; export type Habit = Row<'habits'>; export type Category = Row<'categories'>; export type Media = Row<'media'>
export type Charm = { key: string; type: string; letter?: string }
export type Notebook = { name: string; color: string }
export type WidgetPref = { id: string; on: boolean }
export type Profile = Omit<Row<'profiles'>, 'charms' | 'notebooks' | 'widgets' | 'nav_collapsed' | 'studio' | 'collection' | 'premium' | 'buddy'> & { charms: Charm[]; notebooks: Notebook[]; widgets: WidgetPref[]; nav_collapsed: string[]; studio: { drink?: string; sounds?: Record<string, number> }; collection: { points?: number; longest?: number; no_run?: boolean; quiet?: boolean }; premium: { hid?: string }; buddy: { wear?: string[]; /** Topics it leaves alone. */ off?: string[]; /** Speaks only when pressed. */ quiet?: boolean; /** Hidden for this day. */ away?: string; /** The offer on Home was answered. */ asked?: boolean } }

export interface User { id: string; email: string }
/** Everything the app needs from storage. Two implementations: Supabase, and an in-browser one for Preview mode. */
export interface Backend {
  mode: 'cloud' | 'preview'
  list<T extends Table>(t: T): Promise<Row<T>[]>
  insert<T extends Table>(t: T, rows: Insert<T>[]): Promise<Row<T>[]>
  upsert<T extends Table>(t: T, row: Insert<T>, on: string[]): Promise<Row<T>>
  update<T extends Table>(t: T, id: string, patch: Patch<T>): Promise<Row<T>>
  remove(t: Table, ids: string[]): Promise<void>
  /** Saves only if the record is still the one that was read. Otherwise nothing is written and the record as it is now comes back (null if it was deleted). */
  updateSeen<T extends Table>(t: T, id: string, patch: Patch<T>, seen: string): Promise<{ saved: Row<T> } | { now: Row<T> | null }>
  /** How many times each table has changed, so a device can tell what to read again. */
  versions(): Promise<Record<string, number>>
  /** Rows changed since a moment, and how many rows there are in all. */
  since<T extends Table>(t: T, from: string): Promise<{ rows: Row<T>[]; count: number }>
  /** Every file in a person's own folder, including any without a record. */
  files(folder: string): Promise<string[]>
  removeFiles(paths: string[]): Promise<void>
  fileUrl(path: string): Promise<string>
  readFile(path: string): Promise<Blob>
}
export function withDefaults<T extends Table>(t: T, row: Insert<T>, userId: string): Row<T> {
  const now = new Date().toISOString(), d = Object.fromEntries(Object.entries(meta[t].defaults).map(([k, v]) => [k, v === '@today' ? localToday() : structuredClone(v)]))
  const clean = Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined))
  return { ...d, id: crypto.randomUUID(), user_id: userId, created_at: now, updated_at: now, ...clean } as unknown as Row<T>
}
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
