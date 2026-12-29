/** The Monthly Edit. To bring out a new one, add an entry at the top with its month. The newest edition whose month has begun is shown; until then, the oldest one is.
 *  Activity ids are stored with saved quests, so do not change them after an edition is live. */
export interface Edition { month: string; title: string; note: string; activities: { id: string; t: string; d: string }[]; prompts: string[]; rest: string[] }
export const editions: Edition[] = [
  { month: '2027-01', title: 'A clean page', note: 'No grand resolutions. A few small ways to begin the year on good terms with yourself.',
    activities: [
      { id: 'first-page', t: 'Write a list of what you are not doing this year', d: 'Shorter goals start with a longer list of things to leave out.' },
      { id: 'winter-walk', t: 'Take a cold walk with a warm destination', d: 'Pick the café, the library or the friend first, then take the long way there.' },
      { id: 'one-drawer', t: 'Edit one drawer', d: 'Keep what you use, what you love, and one thing you cannot explain.' },
    ],
    prompts: ['What do I already have that last year’s me was hoping for?', 'If this year had a dress code, what would it be?'],
    rest: ['More activities', 'A guided ritual', 'More journal prompts', 'A limited charm'] },
]
export const editionFor = (month: string, all = editions): Edition => { const s = [...all].sort((a, b) => b.month.localeCompare(a.month)); return s.find((e) => e.month <= month.slice(0, 7)) ?? s[s.length - 1] }
