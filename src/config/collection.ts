/** My Collection: points, achievements, earned charms and the weekly challenge. Everything here only ever adds up; nothing is taken away for a quiet week.
 *  Achievement and challenge ids are stored once earned, so keep them when editing the words. */
import type { Art } from '@/ui/pixel'
export type Kind = 'task' | 'habit' | 'journal' | 'focus' | 'quest' | 'ritual' | 'memory' | 'book' | 'milestone' | 'goal'
export const points: Record<Kind, [number, string]> = { task: [5, 'Task finished'], habit: [2, 'Habit checked off'], journal: [10, 'Journal entry'], focus: [10, 'Focus session'], quest: [25, 'Side quest'], ritual: [15, 'Weekly or bad day reset'], memory: [10, 'Memory kept'], book: [30, 'Book finished'], milestone: [20, 'Milestone reached'], goal: [50, 'Goal reached'] }
export const CHALLENGE_POINTS = 50
export interface Totals { of: Record<Kind, number>; minutes: number; corners: number; fullest: number; challenges: number; points: number }
export interface Achievement { id: string; name: string; text: string; art: Art; need: number; have: (t: Totals) => number; charm?: string }
export const achievements: Achievement[] = [
  { id: 'dear-diary', name: 'Dear diary', text: 'Write your first journal entry', art: 'letter', need: 1, have: (t) => t.of.journal },
  { id: 'body-of-work', name: 'A body of work', text: 'Write 30 journal entries', art: 'pen', need: 30, have: (t) => t.of.journal },
  { id: 'off-my-plate', name: 'Off my plate', text: 'Finish 10 tasks', art: 'spoon', need: 10, have: (t) => t.of.task },
  { id: 'closer', name: 'The closer', text: 'Finish 100 tasks', art: 'gavel', need: 100, have: (t) => t.of.task },
  { id: 'regular', name: 'A regular', text: 'Fill a café loyalty card, 10 focus sessions', art: 'cup', need: 10, have: (t) => t.of.focus, charm: 'cup' },
  { id: 'deep-water', name: 'Deep water', text: 'Focus for 20 hours altogether', art: 'clock', need: 20, have: (t) => Math.floor(t.minutes / 60) },
  { id: 'plot-point', name: 'Plot point', text: 'Finish your first side quest', art: 'shoe', need: 1, have: (t) => t.of.quest },
  { id: 'main-character', name: 'Main character', text: 'Finish 5 side quests', art: 'crown', need: 5, have: (t) => t.of.quest, charm: 'crown' },
  { id: 'soft-landing', name: 'Soft landing', text: 'Complete 3 weekly or bad day resets', art: 'moon', need: 3, have: (t) => t.of.ritual, charm: 'moon' },
  { id: 'just-what-i-do', name: 'Just what I do', text: 'Check off habits 50 times', art: 'flower', need: 50, have: (t) => t.of.habit, charm: 'daisy' },
  { id: 'well-read', name: 'Well read', text: 'Finish 3 books', art: 'book', need: 3, have: (t) => t.of.book, charm: 'book' },
  { id: 'curator', name: 'Curator', text: 'Keep 10 memories', art: 'camera', need: 10, have: (t) => t.of.memory },
  { id: 'author', name: 'Author', text: 'Keep 5 pages in one chapter', art: 'folder', need: 5, have: (t) => t.fullest },
  { id: 'proof', name: 'Proof of progress', text: 'Reach 5 milestones', art: 'star', need: 5, have: (t) => t.of.milestone },
  { id: 'said-and-did', name: 'Said it, did it', text: 'Reach a goal', art: 'key', need: 1, have: (t) => t.of.goal },
  { id: 'well-rounded', name: 'Well rounded', text: 'Earn points in 6 different ways', art: 'butterfly', need: 6, have: (t) => t.corners },
  { id: 'four-weeks', name: 'Four for four', text: 'Finish 4 weekly challenges, any 4 weeks', art: 'gem', need: 4, have: (t) => t.challenges, charm: 'gem' },
  { id: 'thousand', name: 'Four figures', text: 'Reach 1,000 points', art: 'coin', need: 1000, have: (t) => t.points },
]
export interface Challenge { id: string; name: string; text: string; art: Art; need: number; to: string; go: string; kind?: Kind; /** What is counted: how many, on how many days, or in how many different ways. */ by: 'count' | 'days' | 'kinds' }
/** One a week, in this order, then round again. */
export const challenges: Challenge[] = [
  { id: 'three-pages', name: 'Three pages', text: 'Write three journal entries. One line counts.', art: 'pen', need: 3, to: '/memoir/journal', go: 'Open the journal', kind: 'journal', by: 'count' },
  { id: 'four-rounds', name: 'Table for one', text: 'Finish four focus sessions in the café.', art: 'cup', need: 4, to: '/agenda/focus', go: 'Go to the café', kind: 'focus', by: 'count' },
  { id: 'detour', name: 'Take a detour', text: 'Finish one side quest, however small.', art: 'shoe', need: 1, to: '/memoir/quests', go: 'See side quests', kind: 'quest', by: 'count' },
  { id: 'small-things', name: 'Small things, often', text: 'Check off a habit on four different days.', art: 'flower', need: 4, to: '/agenda/habits', go: 'See your habits', kind: 'habit', by: 'days' },
  { id: 'clear-the-desk', name: 'Clear the desk', text: 'Finish eight tasks of any size.', art: 'scissors', need: 8, to: '/agenda/today', go: 'Open today', kind: 'task', by: 'count' },
  { id: 'evidence', name: 'Evidence of a good week', text: 'Keep two memories from this week.', art: 'camera', need: 2, to: '/memoir/museum', go: 'Open the museum', kind: 'memory', by: 'count' },
  { id: 'bit-of-everything', name: 'A bit of everything', text: 'Earn points in four different ways.', art: 'butterfly', need: 4, to: '/home', go: 'Go home', by: 'kinds' },
]
