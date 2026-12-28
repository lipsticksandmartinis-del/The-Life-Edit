import { useQuery } from '@tanstack/react-query'
import { ImagePlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { backend, db, peek, useRows, userId } from '@/data/db'
import type { Media } from '@/data/types'
import { cx, IconBtn } from './kit'
import { Pixel, type Art } from './pixel'

const OK = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'], MAX_IN = 20 << 20, MAX_OUT = 5 << 20
/** Re-encodes in the browser: smaller files, and camera metadata such as location is dropped. */
export async function prepareImage(file: Blob, max = 1800): Promise<{ blob: Blob; width: number; height: number }> {
  if (!OK.includes(file.type)) throw new Error('Choose a JPEG, PNG, WebP, GIF or AVIF image.')
  if (file.size > MAX_IN) throw new Error('That image is over 20 MB. Choose a smaller one.')
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw new Error('That file could not be read as an image.') })
  const enc = (m: number, q: number) => { const k = Math.min(1, m / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
    const go = (t: string) => new Promise<Blob | null>((r) => c.toBlob(r, t, q)); return go('image/webp').then(async (b) => ({ blob: b?.type === 'image/webp' ? b : (await go('image/jpeg'))!, width: c.width, height: c.height })) }
  let out = await enc(max, 0.84); if (out.blob.size > MAX_OUT) out = await enc(1200, 0.7); bmp.close(); return out
}
export async function uploadImage(file: Blob, alt = ''): Promise<Media> {
  const { blob, width, height } = await prepareImage(file), path = `${userId()}/${crypto.randomUUID()}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`
  await backend.upload(path, blob)
  try { return await db.insert('media', { path, mime: blob.type, bytes: blob.size, width, height, alt }) } catch (e) { void backend.removeFiles([path]).catch(() => {}); throw e }
}
export async function deleteMedia(ids: (string | null | undefined)[]) {
  const list = ids.filter(Boolean) as string[]; if (!list.length) return
  const paths = peek('media').filter((m) => list.includes(m.id)).map((m) => m.path); await backend.removeFiles(paths); await db.remove('media', list)
}
export function useImage(id?: string | null) {
  const m = useRows('media').find((x) => x.id === id)
  const q = useQuery({ queryKey: ['file', userId(), m?.path], queryFn: () => backend.fileUrl(m!.path), enabled: !!m, staleTime: 45 * 60_000, retry: 1 }); return { media: m, url: q.data, failed: q.isError }
}
export function Img({ id, alt, className, fallback }: { id?: string | null; alt: string; className?: string; fallback?: Art }) {
  const { media, url, failed } = useImage(id)
  if (!id || failed) return <div className={cx('img-none', className)}>{fallback && <Pixel name={fallback} size={36} />}</div>
  return url ? <img className={className} src={url} alt={alt} width={media?.width || undefined} height={media?.height || undefined} loading="lazy" decoding="async" /> : <div className={cx('img-none', className)} />
}
/** Holds either an existing media id or a File chosen now. The file is only uploaded when the form is saved. */
export function ImagePick({ value, onChange, label = 'Photo' }: { value: string | File | null; onChange: (v: File | null) => void; label?: string }) {
  const { url } = useImage(typeof value === 'string' ? value : null), [local, setLocal] = useState<string>(), [err, setErr] = useState('')
  useEffect(() => { if (value instanceof File) { const u = URL.createObjectURL(value); setLocal(u); return () => URL.revokeObjectURL(u) } setLocal(undefined) }, [value])
  const src = local ?? url
  return <div className="img-pick">{src ? <><img src={src} alt="" /><IconBtn label={`Remove ${label.toLowerCase()}`} onClick={() => onChange(null)}><X size={14} /></IconBtn></> : null}
    <label className="btn plain sm"><ImagePlus size={15} />{src ? 'Replace' : `Add ${label.toLowerCase()}`}<input type="file" accept={OK.join(',')} className="vh" aria-label={label} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setErr(''); createImageBitmap(f).then((b) => { b.close(); onChange(f) }, () => setErr('That file could not be read as an image.')) }} /></label>{err && <p className="err" role="alert">{err}</p>}</div>
}
