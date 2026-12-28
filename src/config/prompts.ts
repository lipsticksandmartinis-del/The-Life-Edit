export const journalPrompts = [
  'What did today ask of you, and what did you ask of it?', 'Describe a small moment you would like to keep.', 'What are you pretending not to know?', 'Who made your life easier this week?', 'What would the calmest version of you do next?',
  'What did you say yes to that deserved a no?', 'Write about a room you felt completely yourself in.', 'What are you quietly proud of?', 'Which old goal can you let go of kindly?', 'What does enough look like this month?',
  'What would you do this weekend if nobody would ever hear about it?', 'Which compliment do you still find hard to believe, and why?', 'What has changed since this time last year?', 'What are you ready to be a beginner at?', 'If your week were a film, what would the title be?',
]
export const monthlyPrompts = ['What defined this month?', 'What surprised you?', 'What do you want to carry into the next one?', 'What can stay behind?']
export const moneyPrompts = [
  { id: 'proud', q: 'Which purchase genuinely made your life better this month?' }, { id: 'surprise', q: 'What did you spend more on than you expected? What was going on that week?' },
  { id: 'values', q: 'Does your spending look like the life you are building?' }, { id: 'next', q: 'One thing to make easier for next month’s you' },
]
export const checkinPrompts = [
  { id: 'body', q: 'How has your body felt this week?' }, { id: 'rest', q: 'When did you properly rest?' }, { id: 'people', q: 'Who gave you energy?' }, { id: 'need', q: 'What do you need more of next week?' },
]
export const auditAreas = ['Career', 'Finances', 'Relationships', 'Personal growth', 'Wellbeing', 'Creativity', 'Social life', 'Experiences']
export const questIdeas = [
  { id: 'cafe', t: 'Visit a new café alone' }, { id: 'letter', t: 'Write someone a thoughtful letter' }, { id: 'area', t: 'Explore a different neighbourhood' }, { id: 'workshop', t: 'Attend a creative workshop' },
  { id: 'playlist', t: 'Make a playlist for a particular mood' }, { id: 'hobby', t: 'Start a new hobby' }, { id: 'bookstore', t: 'Discover a local bookstore' }, { id: 'sunrise', t: 'Watch a sunrise on purpose' },
  { id: 'museum', t: 'Spend an hour with one floor of a museum' }, { id: 'market', t: 'Cook dinner from whatever looks best at the market' }, { id: 'phone', t: 'Take a long walk without your phone' }, { id: 'dress', t: 'Wear the thing you have been saving' },
]
export const defaultCategories: Record<string, [string, string][]> = {
  task: [['Work', 'blue'], ['Study', 'lilac'], ['Home', 'yellow'], ['Personal', 'pink'], ['Health', 'peach']],
  income: [['Salary', 'green'], ['Freelance', 'lilac'], ['Gifts', 'pink'], ['Other income', 'blue']],
  expense: [['Rent and bills', 'blue'], ['Groceries', 'green'], ['Eating out', 'peach'], ['Shopping', 'pink'], ['Transport', 'yellow'], ['Fun', 'lilac']],
  goal: [['Career', 'lilac'], ['Personal development', 'pink'], ['Learning', 'blue'], ['Health', 'green']],
  idea: [['Work', 'lilac'], ['Creative', 'pink'], ['Someday', 'yellow']],
  audit: auditAreas.map((a, i) => [a, ['lilac', 'green', 'pink', 'yellow', 'peach', 'blue', 'pink', 'green'][i]]),
  evidence: [['Compliments', 'pink'], ['Achievements', 'yellow'], ['Milestones', 'lilac'], ['Kind messages', 'blue'], ['Breakthroughs', 'green'], ['Proud of', 'peach']],
  memory: [['Travel', 'blue'], ['Friends', 'pink'], ['Family', 'peach'], ['Everyday', 'yellow']],
  experience: [['Places to visit', 'blue'], ['Restaurants and cafés', 'peach'], ['New hobbies', 'green'], ['Alone', 'lilac'], ['With friends', 'pink']],
}
export const defaultRoutines: [string, string][] = [['morning', 'Drink a glass of water'], ['morning', 'Make the bed'], ['morning', 'Look at today’s three priorities'], ['evening', 'Tidy for ten minutes'], ['evening', 'Set out tomorrow’s outfit'], ['evening', 'Write one line in the journal'], ['selfcare', 'Go outside'], ['selfcare', 'Move a little'], ['selfcare', 'Talk to someone I love'], ['selfcare', 'Do nothing for ten minutes']]
