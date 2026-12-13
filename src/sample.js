// Original fiction for a key-free reading session. Each pair is one independent diary.
const pairs = [
  ['Shetland', 'The spare tooth', 'Delighted',
    `I was halfway through telling the school party that a whale’s earwax can tell you how long it lived when my front tooth came out.

The little lad in the yellow waterproof took my hand and led me very carefully to the office. He’s six. Apparently I needed a grown-up.

We found an envelope. He made me put my name on it in case there were others.

I’ve given talks in that room for eleven years and today was the first time anybody stayed behind to ask a question about the whale. It was him. He wanted to know if we’d ever found one as old as me.`,
    'A very small curator',
    `A parcel at work today addressed to THE LADY WITH THE WHALE. Inside, a little jaw made of clay, complete with a gap and a request to put it on display.

I rang the school. Could he lend it to us for the summer? The teacher put me on speaker and I heard him consult somebody about the terms.

He wants it back by his birthday and he wants the label to say Dr Lewis. Fair enough. I got my doctorate at thirty-eight and I was every bit as insufferable.`],
  ['Valparaíso', 'Blue, underneath', 'Furious',
    `Eight coats. Somebody has painted over the whole bloody ceiling eight times. Under the last coat there’s a blue I’ve only seen once before, inside the lid of Mum’s old biscuit tin.

I went down the scaffold at four and walked home to get it. Twenty minutes each way, carrying a tin full of buttons up those steps like a holy relic. Exact match.

The owner came by with his daughter. They’d like a quote for doing it all in white.

I said I’d have to sit down and think about how much money that was going to cost them.`,
    'The price of white',
    `My quote was accepted. A catastrophic error on my part.

Had to go round and say outright that I couldn’t bring myself to do it. His daughter started laughing. She’d told him I was trying to frighten them off and he’d said nobody could possibly be that bad at business.

We spent the afternoon on our backs on the floor looking up at the little square I’d uncovered. She’s bringing her father on Friday. I’m bringing cushions.`],
  ['Hokkaido', 'Sixteen minutes', 'Restless',
    `Last train gone. Snow up to the lip of the platform. I walked the length of it with the broom and by the time I got back my own footprints were just shallow grey spoons.

Sixteen minutes until I can lock up.

I could ring my brother. I know exactly how it would go. He’d say, “Is anything wrong?” and I’d say no and he’d say good and we’d spend nine minutes talking about the price of heating oil.

I’ve just realised I’d quite like nine minutes of that.`,
    'A longer route',
    `He’s been ringing me on his walk to the bakery. It took me until this morning to work out why I could hear the crossing bell twice.

He’s walking round the block again.

Neither of us has mentioned it. Today I described in considerable detail the trouble I’ve been having with the ticket machine accepting bent coins. Tomorrow I’ll have to find something else. Might take the back off the clock.`],
  ['Essaouira', 'The third chair', 'Content',
    `Sold the third chair today. The one with the slightly short leg. I’d been worrying about that leg since March.

Woman came in, sat on it, rocked twice and asked if I could make another five exactly the same. I fetched the plane to show her how easily I could fix it. She put her foot on the end of the bench to stop me.

Her husband likes to rock while he’s thinking. She’s opening a chess club.

I’ve spent the evening working out how to be precisely as incompetent five more times.`,
    'Opening night',
    `They invited me to play. Lost in thirteen moves to a retired postmistress who ate the better part of a bag of almonds while she dismantled me.

The room sounded like a little wooden boat at its mooring. Six chairs going gently backwards and forwards, entirely out of time.

I’ve put the measurements in the big book under “chess”. I left the first drawing in too, with the furious red circle round the offending leg.`],
  ['Kakadu', 'An empty square', 'Tender',
    `Drove out before sunrise to pull the last of Dad’s cameras. Four months of wet season on those cards. Three thousand photographs of a blade of grass moving in front of the lens.

Then one of him.

He’s crouched down, looking straight into it, checking the angle. There’s a bit of toast in his mouth. All the good photographs we picked for the service and I’d give the lot of them for this stupid square of him eating breakfast.

I’ve backed it up in four places. Five if you count the copy I sent to my sister.`,
    'Breakfast',
    `My sister sent back a photograph of her fridge. There he is, under a magnet shaped like a mango, between the swimming timetable and a notice about bin collection.

I printed mine too. The woman at the counter offered to take the date stamp off and sharpen his face. I said I liked knowing it was a Thursday.

Put him by the kettle this morning. Got toast crumbs in the frame before I’d even done the clips up.`],
]

const scenes = [
  ['coast', 'lighthouse', 'dawn'],
  ['coast', 'village', 'golden'],
  ['mountains', 'pines', 'night'],
  ['coast', 'sailboat', 'day'],
  ['wetlands', 'acacia', 'dusk'],
]

export const sample = pairs.map(([place, title, mood, entry, next, later], i) => {
  const timeline_id = 'ABCDE'[i]
  const [terrain, landmark, light] = scenes[i]
  return [
    { timeline_id, place, title, mood, entry, landscape: { terrain, landmark, light } },
    { timeline_id, place, title: next, mood: 'One month on', entry: later, elapsed: 'One month later' },
  ]
})
