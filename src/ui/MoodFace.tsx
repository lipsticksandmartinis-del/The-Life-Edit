export const moodWords = ['Rough', 'Low', 'Okay', 'Good', 'Glowing']
export function MoodFace({ n, size = 34 }: { n: number; size?: number }) {
  const c = ['blue', 'lilac', 'yellow', 'green', 'pink'][n - 1], m = ['M8 23q8-8 16 0', 'M9 22q7-4 14 0', 'M9 21h14', 'M8 19q8 7 16 0', 'M7 17q9 13 18 0z'][n - 1]
  return <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1.5c4 0 5 2.500 8 4s6 3 6 7-2 5.500-2 9-3 6-6 7-4 2-6 2-3-1-6-2-6-3.500-6-7-2-5-2-9 3-5.500 6-7 4-4 8-4z" fill={`var(--${c})`} stroke="var(--ink)" strokeWidth="1.4" /><circle cx="11" cy="13" r="1.8" fill="var(--ink)" /><circle cx="21" cy="13" r="1.8" fill="var(--ink)" /><path d={m} fill={n === 5 ? 'var(--ink)' : 'none'} stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
