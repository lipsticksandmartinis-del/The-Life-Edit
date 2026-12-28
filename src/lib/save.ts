type Saver = { save: (f: { filename: string; data: Blob }) => Promise<unknown> }
type Host = { use?: (name: string) => Promise<Saver | null> }
const host = (globalThis as { claude?: Host }).claude
// Asked for early: the first answer can be slow, and saving should start straight from the click.
const saver = host?.use ? host.use('downloads').catch(() => null) : null
/** Hands a file to the person. Preview pages inside a viewer that blocks downloads save through that viewer. False means they said no. */
export async function saveFile(filename: string, data: Blob): Promise<boolean> {
  if (saver) {
    const s = await Promise.race([saver, new Promise<null>((r) => setTimeout(r, 8000, null))]); if (!s) throw new Error('Saving is not available here')
    try { await s.save({ filename, data }); return true } catch (e) { if ((e as { code?: string }).code === 'declined') return false; throw e }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10_000); return true
}
