/** Where people watch. They pick these themselves; we never check what is showing where. */
export interface Platform { name: string; url: string }
export const platforms = ['Netflix', 'Prime Video', 'Disney+', 'Hulu', 'Max', 'Apple TV+', 'YouTube', 'MUBI', 'JioHotstar']
/** Stored as an empty list, so "Not decided yet" is always the starting point. */
export const undecided = 'Not decided yet'
export const platformsOf = (x: { platforms: unknown }) => (Array.isArray(x.platforms) ? (x.platforms as Platform[]).filter((p) => p && typeof p.name === 'string') : [])
