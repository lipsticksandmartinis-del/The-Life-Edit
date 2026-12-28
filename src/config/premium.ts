import type { Art } from '@/ui/pixel'
/** What the Explore Premium page advertises. Nothing here is built yet, and the page says so. `id` is stored with a waitlist answer, so keep it when editing the words. */
export const premium: { id: string; name: string; art: Art; color: string; text: string; items: string[] }[] = [
  { id: 'focus', name: 'Focus Studio', art: 'cup', color: 'blue', text: 'Five more rooms to disappear into, and a timer for every kind of concentration.', items: ['Deep Dive', 'Deadline Dash', 'Flow Session', 'Reading Hour', 'Gentle Start', 'Power Hour', 'Your own custom sessions'] },
  { id: 'archetypes', name: 'Archetype journeys', art: 'crown', color: 'pink', text: 'Guidance written for the person you are becoming. It suggests; you decide.', items: ['7 and 30-day journeys', 'Weekly challenges', 'Tailored priorities and routines', 'Journal prompts', 'Focus and quest recommendations'] },
  { id: 'quests', name: 'Side Quests, unabridged', art: 'shoe', color: 'yellow', text: 'The full library, matched to the time, budget and mood you actually have.', items: ['Every curated collection', 'Filter by time and budget', 'At home or out', 'Recommendations'] },
  { id: 'plot-twist', name: 'More Plot Twists', art: 'key', color: 'peach', text: 'Not feeling today’s surprise? Draw another, on your terms.', items: ['Extra draws', 'Your preferences'] },
  { id: 'chapters', name: 'Chapters, illustrated', art: 'camera', color: 'lilac', text: 'Turn a season of your life into something you will want to look back on.', items: ['Visual timelines', 'Scrapbook layouts', 'Guided opening and closing reflections'] },
  { id: 'rituals', name: 'The ritual library', art: 'moon', color: 'green', text: 'Gentle, guided routines for whichever day you are having.', items: ['Slow Morning', 'Evening Edit', 'Monthly Reset', 'Fresh Start', 'More to follow'] },
  { id: 'wardrobe', name: 'Exclusive collections', art: 'hanger', color: 'pink', text: 'More ways to dress your journal and your workspace.', items: ['Covers', 'Charms', 'Backgrounds', 'Archetype charm sets'] },
  { id: 'monthly-edit', name: 'The Monthly Edit', art: 'letter', color: 'blue', text: 'A themed collection each month, with every past edition to browse.', items: ['Full monthly collection', 'Past editions', 'Limited cosmetics'] },
]
/** The five Focus Studio rooms, as small skies until there is art for them. */
export const rooms: [string, string][] = [['The Parisian Café', '#F3C9B5, #C97B63'], ['The Library', '#8A5A3C, #3B2A20'], ['Midnight in Manhattan', '#3A3B7A, #14142B'], ['The Rainy Day', '#B9C7D3, #5E7486'], ['The Riviera', '#FCE3A6, #7CC4DC']]
