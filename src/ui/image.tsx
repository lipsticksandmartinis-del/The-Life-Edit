import { useQuery } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { backend, db, peek, useRows, userId } from '@/data/db'
import { ask, cx, IconBtn } from './kit'
import { Pixel, type Art } from './pixel'

/** Photos can no longer be added. The ones people already have stay theirs: they are shown where they were, exported, and deleted on request. */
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
export async function dropPhoto(id: string) { if (await ask({ title: 'Delete this photo?', body: 'It is removed for good. You can save a copy first with Export my data, in Settings.', action: 'Delete photo' })) await deleteMedia([id]).catch(() => {}) }
/** A photo from before, inside a form. It can only be taken away. */
export function OldPhoto({ value, onChange, label = 'Photo' }: { value: string; onChange: (v: null) => void; label?: string }) {
  return <div className="img-pick"><Img id={value} alt="" /><IconBtn label={`Remove ${label.toLowerCase()}`} onClick={() => onChange(null)}><X size={14} /></IconBtn></div>
}
