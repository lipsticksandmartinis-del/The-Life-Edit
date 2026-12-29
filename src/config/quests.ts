import type { Art } from '@/ui/pixel'
/** The free Side Quests library: three for each theme. To add one, copy a line and give it an `id` nobody has used; ids are stored with saved quests, so never change them. */
export const themes: { id: string; name: string; art: Art; color: string }[] = [
  { id: 'solo', name: 'Solo dates', art: 'heart', color: 'pink' }, { id: 'culture', name: 'Culture', art: 'film', color: 'lilac' }, { id: 'creative', name: 'Creativity', art: 'pen', color: 'yellow' }, { id: 'food', name: 'Food', art: 'spoon', color: 'peach' }, { id: 'social', name: 'Social', art: 'phone', color: 'blue' },
  { id: 'everyday', name: 'Everyday adventures', art: 'shoe', color: 'green' }, { id: 'reinvent', name: 'Reinvention', art: 'butterfly', color: 'pink' }, { id: 'slow', name: 'Slow living', art: 'moon', color: 'green' }, { id: 'mind', name: 'Intellectual', art: 'book', color: 'lilac' }, { id: 'home', name: 'At home', art: 'cup', color: 'yellow' },
]
export type Budget = 'Free' | 'Small spend' | 'A treat'
export type Place = 'Out' | 'At home' | 'Anywhere'
export interface QuestIdea { id: string; theme: string; t: string; d: string; time: string; budget: Budget; place: Place }
const Q = (id: string, theme: string, t: string, d: string, time: string, budget: Budget, place: Place): QuestIdea => ({ id, theme, t, d, time, budget, place })
export const library: QuestIdea[] = [
  Q('cafe', 'solo', 'Visit a new café alone', 'Pick one you have walked past more than once. Order something you would not make at home and stay until the cup is empty.', '1 hour', 'Small spend', 'Out'),
  Q('museum', 'culture', 'Spend an hour with one floor of a museum', 'One floor only. Choose a favourite piece before you leave, and be ready to defend it.', '1 hour', 'Small spend', 'Out'),
  Q('workshop', 'creative', 'Attend a creative workshop', 'Clay, print, flowers, anything with your hands. Being bad at it is part of the ticket.', 'Half a day', 'A treat', 'Out'),
  Q('market', 'food', 'Cook dinner from whatever looks best at the market', 'No list and no recipe until you have bought three things that caught your eye.', '2 hours', 'Small spend', 'Out'),
  Q('letter', 'social', 'Write someone a thoughtful letter', 'Tell them one thing they did that they have probably forgotten. Post it before you can edit it.', '30 minutes', 'Free', 'Anywhere'),
  Q('area', 'everyday', 'Explore a different neighbourhood', 'Arrive with no plan. Find the best bakery, the best door and one street you would live on.', '2 hours', 'Free', 'Out'),
  Q('dress', 'reinvent', 'Wear the thing you have been saving', 'The occasion is that it is in your wardrobe and you like it.', 'All day', 'Free', 'Anywhere'),
  Q('phone', 'slow', 'Take a long walk without your phone', 'Tell someone where you are going, then leave it behind. Notice what you reach for.', '1 hour', 'Free', 'Out'),
  Q('bookstore', 'mind', 'Discover a local bookstore', 'Read the first page of five books. Take home the one you are still thinking about.', '1 hour', 'Small spend', 'Out'),
  Q('playlist', 'home', 'Make a playlist for a particular mood', 'Be specific: rain at four o’clock, getting ready slowly, the last train home.', '45 minutes', 'Free', 'At home'),
  Q('lib-window-table', 'solo', 'Book a table for one', 'A proper reservation, a proper napkin. Bring a book you may or may not open.', '2 hours', 'A treat', 'Out'),
  Q('lib-small-stage', 'culture', 'See something live in a small room', 'A reading, a recital, an amateur play. Sit closer than you normally would.', 'An evening', 'Small spend', 'Out'),
  Q('lib-one-colour', 'creative', 'Photograph a single colour', 'Choose it before you leave the house. Come back with twelve pictures and put the best one somewhere you will see it.', '1 hour', 'Free', 'Out'),
  Q('lib-tasting', 'food', 'Host a tasting of three', 'Three chocolates, three teas or three cheeses, side by side. Write notes far more serious than the occasion.', '45 minutes', 'Small spend', 'At home'),
  Q('lib-introduce', 'social', 'Introduce two people who should know each other', 'Give each of them one good reason. Then get out of the way.', '1 hour', 'Free', 'Anywhere'),
  Q('sunrise', 'everyday', 'Watch a sunrise on purpose', 'Check the time the night before and lay out a warm layer. Coffee counts as equipment.', '1 hour', 'Free', 'Out'),
  Q('hobby', 'reinvent', 'Start a new hobby', 'Borrow or buy the smallest possible starter kit and give it one honest hour.', '1 hour', 'Small spend', 'Anywhere'),
  Q('lib-park-nothing', 'slow', 'Do an afternoon of nothing, outdoors', 'A blanket, some fruit, no podcast. You are allowed to fall asleep.', '2 hours', 'Free', 'Out'),
  Q('lib-lecture', 'mind', 'Go to a talk on something you know nothing about', 'Libraries, universities and societies are full of free ones. Leave with one question.', '2 hours', 'Free', 'Out'),
  Q('lib-hotel', 'home', 'Turn your bedroom into a hotel', 'Fresh sheets, water by the bed, robe on the door. Do not disturb until morning.', 'An evening', 'Free', 'At home'),
  Q('lib-matinee', 'solo', 'Take yourself to a weekday matinee', 'Choose the film by its poster. Get the good snacks.', '3 hours', 'Small spend', 'Out'),
  Q('lib-look-up', 'culture', 'Take an architecture walk and only look up', 'Pick three buildings, then find out when they were built and who for.', '1 hour', 'Free', 'Out'),
  Q('lib-postcard', 'creative', 'Make a postcard of your own street', 'Paint it, draw it or cut it out of a magazine. Send it to someone who has never been.', '1 hour', 'Free', 'At home'),
  Q('lib-family-recipe', 'food', 'Learn a recipe from someone who never wrote it down', 'Ask them to talk you through it, then write it down for the next person.', '2 hours', 'Small spend', 'At home'),
  Q('lib-soup', 'social', 'Host a very low-effort supper', 'Soup, bread, whoever is free. Nobody tidies first.', 'An evening', 'Small spend', 'At home'),
  Q('lib-last-stop', 'everyday', 'Ride a bus or train to the last stop', 'Check the way back first. Spend half an hour finding out what is there.', '2 hours', 'Small spend', 'Out'),
  Q('lib-rearrange', 'reinvent', 'Move one room around', 'Turn the bed, move the lamp, change what you see first in the morning. Keep it for a week before you decide.', '2 hours', 'Free', 'At home'),
  Q('lib-early-night', 'slow', 'Have an early night on purpose', 'Bath, clean pyjamas, lights low by nine. Treat it like a reservation.', 'An evening', 'Free', 'At home'),
  Q('lib-poem', 'mind', 'Learn one poem by heart', 'Short is fine. Say it on the stairs until it belongs to you.', '30 minutes', 'Free', 'Anywhere'),
  Q('lib-tiny-gallery', 'home', 'Hang a tiny gallery', 'Tickets, postcards, a drawing by a child you know. One small wall is enough.', '1 hour', 'Free', 'At home'),
]
/** Plot Twists: one is dealt each day, in this order, starting somewhere different for each person. Keep them small enough for an ordinary Tuesday. */
export const twists: { id: string; t: string }[] = [
  ['route', 'Go home a different way.'], ['compliment', 'Give a stranger a sincere compliment.'], ['good-cup', 'Drink everything today from your best glass.'], ['call', 'Call someone instead of texting.'], ['dessert', 'Have dessert first.'], ['song', 'Ask someone for a song and listen to all of it.'],
  ['lipstick', 'Wear one thing louder than usual.'], ['window', 'Eat lunch by a window, with no screen.'], ['order', 'Order the thing you always almost order.'], ['photo', 'Take one photo as if it were for a magazine cover.'], ['thanks', 'Thank someone for something small from months ago.'], ['ten-minutes', 'Leave ten minutes early and spend them outside.'],
  ['flowers', 'Bring something living home: a flower, a leaf, some basil.'], ['title', 'Give today a title, then live up to it.'], ['dance', 'Dance to one entire song before you sit down.'], ['shelf', 'Read page 47 of the nearest book.'], ['question', 'Ask someone a question you do not know their answer to.'], ['candle', 'Light a candle for an extremely ordinary task.'],
  ['no', 'Say no to one thing you would normally say yes to.'], ['yes', 'Say yes to one thing you would normally talk yourself out of.'], ['bench', 'Find a bench. Stay for five minutes.'], ['old-photo', 'Send a friend an old photo of the two of you.'], ['word', 'Use a word today that you have never said out loud.'], ['handwrite', 'Leave someone a handwritten note.'],
  ['music', 'Cook to music from a country you have never visited.'], ['perfume', 'Wear the good perfume to do nothing at all.'], ['sky', 'Watch the light change for the last ten minutes of the day.'], ['desk', 'Set your table beautifully, even for toast.'], ['delete', 'Delete ten things from your phone.'], ['shop', 'Walk into a shop you have always wondered about.'], ['bed', 'Be in bed half an hour earlier than planned.'],
].map(([id, t]) => ({ id, t }))
/** Today's twist. Everyone gets their own order, and nothing repeats until the whole set has been dealt. */
export function twistFor(uid: string, dayNumber: number) { let h = 7; for (const c of uid) h = (h * 31 + c.charCodeAt(0)) >>> 0; return twists[(h + dayNumber) % twists.length] }
