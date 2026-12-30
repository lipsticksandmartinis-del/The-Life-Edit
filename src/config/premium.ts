import library from '@/assets/rooms/library.png'
import manhattan from '@/assets/rooms/manhattan.png'
import parisian from '@/assets/rooms/parisian.png'
import rainy from '@/assets/rooms/rainy.png'
import riviera from '@/assets/rooms/riviera.png'
import type { Art } from '@/ui/pixel'
/** What the Explore Premium page advertises. Nothing here is built yet, and the page says so. `id` is stored with a waitlist answer, so keep it when editing the words. */
export const premium: { id: string; name: string; art: Art; color: string; text: string; items: string[] }[] = [
  { id: 'focus', name: 'Focus Studio', art: 'cup', color: 'blue', text: 'Five more rooms to disappear into, and a timer for every kind of concentration.', items: ['Deep Dive', 'Deadline Dash', 'Flow Session', 'Reading Hour', 'Gentle Start', 'Power Hour', 'Your own custom sessions'] },
  { id: 'companion', name: 'A companion with character', art: 'cat', color: 'peach', text: 'The one you have stays free. Premium will give it a voice to match your archetype, and a wardrobe.', items: ['Archetype personalities', 'Daily briefings', 'Weekly reflections', 'Tailored routines', 'Challenges for you', 'Experience recommendations', 'Exclusive outfits', 'Seasonal collections'] },
  { id: 'archetypes', name: 'Archetype journeys', art: 'crown', color: 'pink', text: 'Guidance written for the person you are becoming. It suggests; you decide.', items: ['7 and 30-day journeys', 'Weekly challenges', 'Tailored priorities and routines', 'Journal prompts', 'Focus and quest recommendations'] },
  { id: 'quests', name: 'Side Quests, unabridged', art: 'shoe', color: 'yellow', text: 'The full library, matched to the time, budget and mood you actually have.', items: ['Every curated collection', 'Filter by time and budget', 'At home or out', 'Recommendations'] },
  { id: 'plot-twist', name: 'More Plot Twists', art: 'key', color: 'peach', text: 'Not feeling today’s surprise? Draw another, on your terms.', items: ['Extra draws', 'Your preferences'] },
  { id: 'chapters', name: 'Chapters, illustrated', art: 'camera', color: 'lilac', text: 'Turn a season of your life into something you will want to look back on.', items: ['Visual timelines', 'Scrapbook layouts', 'Guided opening and closing reflections'] },
  { id: 'rituals', name: 'The ritual library', art: 'moon', color: 'green', text: 'Gentle, guided routines for whichever day you are having.', items: ['Slow Morning', 'Evening Edit', 'Monthly Reset', 'Fresh Start', 'More to follow'] },
  { id: 'wardrobe', name: 'Exclusive collections', art: 'hanger', color: 'pink', text: 'More ways to dress your journal and your workspace.', items: ['Covers', 'Charms', 'Backgrounds', 'Archetype charm sets'] },
  { id: 'monthly-edit', name: 'The Monthly Edit', art: 'letter', color: 'blue', text: 'A themed collection each month, with every past edition to browse.', items: ['Full monthly collection', 'Past editions', 'Limited cosmetics'] },
]
/** Shown next to the button and saved word for word with each entry, so it is always clear what someone agreed to. */
export const consent = (email: string) => `By joining, you agree that we save ${email.slice(0, 240)} and use it only to tell you when Premium opens. You can leave at any time.`
/** The five planned Focus Studio rooms, as early sketches. Ids are stored with feature interest, so keep them. */
export const rooms = [
  { id: 'room-parisian', name: 'The Parisian Café', art: parisian }, { id: 'room-library', name: 'The Library', art: library }, { id: 'room-manhattan', name: 'Midnight in Manhattan', art: manhattan },
  { id: 'room-rainy-day', name: 'The Rainy Day', art: rainy }, { id: 'room-riviera', name: 'The Riviera', art: riviera },
]
/** Stored with feature interest: the feature and the short name of the item, never anything a person typed. */
export const code = (feature: string, item = '') => `${feature}-${item}`.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
/** The previews inside each section. Each one shows a feature from the list above. */
export type Place = 'focus' | 'archetype' | 'quests' | 'plot-twist' | 'memoir' | 'rituals' | 'personalize' | 'companion'
export const peeks: Record<Place, { feature: string; title: string; text: string; items: string[] }> = {
  focus: { feature: 'focus', title: 'Five more rooms, six more timers', text: 'The Corner Café stays free. Premium will add somewhere new to sit.', items: ['Deep Dive', 'Deadline Dash', 'Flow Session', 'Reading Hour', 'Gentle Start', 'Power Hour', 'Your own custom sessions'] },
  archetype: { feature: 'archetypes', title: 'A journey written for who you are becoming', text: 'Seven or thirty days of small, considered steps. It suggests; you decide.', items: ['7-day journeys', '30-day journeys', 'Weekly challenges', 'Tailored priorities and routines', 'Journal prompts'] },
  quests: { feature: 'quests', title: 'The full quest library', text: 'Matched to the time, budget and mood you actually have.', items: ['Every curated collection', 'Filter by time and budget', 'At home or out', 'Recommendations'] },
  'plot-twist': { feature: 'plot-twist', title: 'More Plot Twists', text: 'Not feeling today’s surprise? Draw another, on your terms.', items: ['Extra draws', 'Your preferences'] },
  memoir: { feature: 'chapters', title: 'Your chapters, illustrated', text: 'Turn a season of your life into something you will want to look back on.', items: ['Visual timelines', 'Scrapbook layouts', 'Guided opening and closing reflections'] },
  rituals: { feature: 'rituals', title: 'The ritual library', text: 'Gentle, guided routines for whichever day you are having.', items: ['Slow Morning', 'Evening Edit', 'Monthly Reset', 'Fresh Start'] },
  personalize: { feature: 'wardrobe', title: 'An exclusive wardrobe for your journal', text: 'Everything you can wear today stays yours. Premium will add to the rail.', items: ['Covers', 'Charms', 'Backgrounds', 'Archetype charm sets'] },
  companion: { feature: 'companion', title: 'A companion with more character', text: 'Everything it does today stays free. Premium will add a voice, a sense of occasion and a wardrobe.', items: ['Archetype personalities', 'Daily briefings', 'Weekly reflections', 'Tailored routines', 'Challenges for you', 'Experience recommendations', 'Exclusive outfits', 'Seasonal collections'] },
}
