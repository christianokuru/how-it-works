/** The guided lesson: what each stop says and shows. Numbers come from the engine, so change the words and not the numbers. */
import { adds, takesAway } from '../core/text'
import type { BaseStop } from '../core/tour'
import { facts } from './facts'
import { WRITTEN } from './lab'
import type { Lab, Look } from './lab'
import { SLOWER } from './table'

export type PanelName
  = | 'slide' | 'metals' | 'poles' | 'compass' | 'cut' | 'atom' | 'patches' | 'wake' | 'turn' | 'forces' | 'steel' | 'heat' | 'earth'

export interface Stop extends BaseStop<Lab> {
  look: Look
  panel?: PanelName
}

/** Asks first, and gives the answer once the visitor has guessed. */
const guessed = (question: string, answer: string) => ({ guess }: Lab) => {
  if (guess.value === null) return question
  return guess.value === WRITTEN ? `${question} ${answer}` : answer
}
const red = takesAway('red')
const blue = adds('blue')

export const parts = [
  { from: 0, title: 'Part 1: On the table' },
  { from: 5, title: 'Part 2: Inside the iron' },
  { from: 10, title: 'Part 3: Keeping it, losing it' },
  { from: 12, title: 'Part 4: Earth’s magnet' },
]

export const credits = 'Measured values for iron, copper, aluminium and the Earth are standard ones. The strength of the bar magnet and the friction of the table are typical values.'

export const stops: readonly Stop[] = [
  {
    title: 'A pull through empty air',
    text: () => 'Here’s a <b>bar magnet</b> and an iron <b>nail</b> on a table. Nothing joins them. Slide the magnet towards the nail, slowly. At some point, the nail <b>jumps</b>. The magnet pulled it without touching it.',
    look: { view: 'table' },
    panel: 'slide',
    tip: 'Slide the magnet',
    why: () => ({
      question: 'Why does the nail wait, and then jump?',
      answer: `The table holds the nail back a little. That’s friction. The pull grows as the magnet comes closer, and at about ${facts.jumpsAt} cm it beats the friction.<br><br>Then the nail moves closer, so the pull grows even more, and the nail goes faster and faster. We show the jump ${SLOWER} times slower than it is.`,
    }),
  },
  {
    title: 'Does it pull every metal?',
    text: guessed(
      'We have three nails of the same size. One is <b>iron</b>, one is <b>copper</b> and one is <b>aluminium</b>. Which ones will the magnet pull?',
      'Only the <b>iron</b> one jumps. Magnets pull iron, nickel, cobalt and most kinds of steel. Most other metals hardly feel a magnet, and that includes gold. So there must be something special <b>inside iron</b>. We’ll go in soon.',
    ),
    look: { view: 'table' },
    panel: 'metals',
    tip: 'Make a guess',
    why: () => ({
      question: 'Does copper feel nothing at all?',
      answer: `Almost nothing. From 1 cm away, our magnet pulls the iron nail with ${facts.ironAtOne} N. It pulls the aluminium nail about ${facts.weakerAluminium} times more weakly. Copper is even pushed away, but far too weakly to see.<br><br>That’s how people check some fake gold: if a magnet pulls it, it isn’t pure gold. But if a magnet doesn’t pull it, that proves nothing.`,
    }),
  },
  {
    title: 'Two different ends',
    text: () => `Every magnet has two ends, called <b>poles</b>. We paint the <b>north</b> pole ${red} and the <b>south</b> pole ${blue}. Put two magnets in line and slide one closer. North and south <b>pull</b> each other. Two norths, or two souths, <b>push each other away</b>.`,
    look: { view: 'table', things: 'magnet' },
    panel: 'poles',
    tip: 'Try both ways',
    why: () => ({
      question: 'Why are they called north and south?',
      answer: 'Hang a magnet on a thread, so it can turn freely. The same end always swings round to face north. So people called it the north pole of the magnet. At the end of this lesson, you’ll see why it does that.<br><br>Our two magnets lie between rails. Without them, the one that is pushed would quickly spin round and snap on.',
    }),
  },
  {
    title: 'Something fills the space',
    text: () => `A <b>compass</b> needle is a small magnet that can turn freely. Move one round the bar magnet. In every place, it points in one definite direction. So the magnet does something to the <b>space around it</b>. We call that its <b>magnetic field</b>. The needle’s ${red} end shows which way the field goes: out of the north pole, round, and back into the south pole.`,
    look: { view: 'table', things: 'compasses' },
    panel: 'compass',
    tip: 'Walk the compass round',
    why: () => ({
      question: 'Are the lines really there?',
      answer: 'No. The field is real, but the lines are only our way to draw it. Take a small step the way a compass points, look again, take another step, and so on. The path you walked is one <b>field line</b>.<br><br>The field is between the lines too. Where the lines are close together, it’s strong.',
    }),
  },
  {
    title: 'Cut it in half',
    text: guessed(
      'Now we saw the magnet in two, right between the red half and the blue half. What do we get?',
      'Two whole magnets! A new south and a new north appear at the cut. Cut again, and you get four. Nobody has ever found a north pole alone. So a magnet must be made of <b>tiny magnets</b>, and each of them has both poles.',
    ),
    look: { view: 'table', things: 'compasses', compasses: 'lines' },
    panel: 'cut',
    tip: 'Make a guess',
    why: () => ({
      question: 'Where do the new poles come from?',
      answer: 'They were there all along. Inside the magnet, the north of each tiny magnet sits next to the south of the next one, and the two cancel out. Only at the ends, there’s no next one.<br><br>When you cut the magnet, you uncover a row of norths on one side and a row of souths on the other.',
    }),
  },
  {
    title: 'Every iron atom is a magnet',
    text: () => 'We’ve gone deep into a piece of iron. Each ball is an <b>iron atom</b>. The needle shows that the atom itself is a tiny <b>magnet</b>. Atoms next to each other <b>hold each other in line</b>. Tap an atom to turn it the wrong way, and watch what its neighbours do.',
    look: { view: 'atoms' },
    panel: 'atom',
    tip: 'Tap an atom',
    why: () => ({
      question: 'Why iron, and not copper?',
      answer: 'Every <b>electron</b> is a tiny magnet. This is called its <b>spin</b>. In copper, the electrons pair up, and the two in a pair point opposite ways. So they cancel out. In iron, some electrons have no partner that cancels them, so the whole atom is a magnet.<br><br>The hold between neighbours isn’t the ordinary pull of magnets. It’s much stronger, and it comes from the way electrons share space.',
    }),
  },
  {
    title: 'Then why isn’t every nail a magnet?',
    text: () => 'This is a thin slice of the nail, seen from further away. Each needle now stands for a great many atoms. They do line up, but only in <b>patches</b>. Such a patch is called a <b>domain</b>. One points left, one points up, one points right. Together they <b>cancel out</b>, so the nail isn’t a magnet.',
    look: { view: 'patches' },
    panel: 'patches',
    tip: 'Make new domains',
    why: () => ({
      question: 'Why don’t they all agree on one direction?',
      answer: 'Then the nail would be a strong magnet, and it would fill the space around it with a field. That costs energy. Domains that cancel out cost less, so the iron settles into them.<br><br>Many real domains are thinner than a hair. But even a small one holds billions and billions of atoms.',
    }),
  },
  {
    title: 'A magnet wakes the nail up',
    text: () => `Bring the magnet’s north pole closer. Its field helps the needles that point along with it. So those domains <b>grow</b>, and the others shrink. More and more needles turn their ${blue} end to the magnet. So the nail has become <b>a magnet too</b>, with its south pole next to the magnet’s north. They pull each other.`,
    look: { view: 'patches', things: 'iron' },
    panel: 'wake',
    tip: 'Bring the magnet closer',
    why: () => ({
      question: 'Do the atoms move?',
      answer: 'No. Every atom stays in its place. Only the way it points changes. The edge between two domains moves through the iron like a wave.<br><br>You can even hear it. Wind a wire round the iron, connect it to a loudspeaker, and it crackles while the domains change.',
    }),
  },
  {
    title: 'What if we turn the magnet round?',
    text: guessed(
      'The magnet’s <b>north</b> pole made the near end of the nail a <b>south</b> pole, so they pull. Now we turn the magnet round, and its south pole faces the nail. What will happen to the nail?',
      'It’s still pulled. The needles <b>turn over too</b>, so the near end becomes a north pole. It always becomes the <b>opposite</b> of what the magnet shows it. That’s why a magnet only ever pulls plain iron, and never pushes it.',
    ),
    look: { view: 'patches', moved: 41 },
    panel: 'turn',
    tip: 'Make a guess',
    why: () => ({
      question: 'How can I tell a magnet from plain iron?',
      answer: 'See if you can make it <b>push</b>. Hold one end of a magnet you know near it, and then the other end.<br><br>Plain iron is pulled both times. If one end pushes it away, it’s a magnet. A pull alone proves nothing.',
    }),
  },
  {
    title: 'A big pull and a small push',
    text: () => 'The nail is a magnet with two ends now, and we hold it still. Its near end is <b>pulled</b>. Its far end is the same kind of pole as the magnet’s, so it’s <b>pushed</b>. But the far end is further away, where the field is weaker. So the <b>pull wins</b>.',
    look: { view: 'table', moved: 20, held: true },
    panel: 'forces',
    tip: 'Slide the magnet',
    why: () => ({
      question: 'Why does the pull grow so fast up close?',
      answer: `Two things happen at once. The field gets stronger, and it also makes the nail a stronger magnet. So from 2 cm to 1 cm, the pull doesn’t just double. It grows about <b>${facts.growth} times</b>.<br><br>That’s why a magnet seems to do nothing, and then suddenly snaps on.`,
    }),
  },
  {
    title: 'Iron forgets, steel remembers',
    text: () => 'Stroke the iron nail with the magnet, and then let it rest. The needles go back to domains that cancel out. <b>Iron forgets.</b> Now try <b>steel</b>, which is iron with a little carbon. The edges of its domains get <b>stuck</b> at the carbon, the grey balls. So the needles stay in line. The steel has become a <b>permanent magnet</b>.',
    look: { view: 'patches' },
    panel: 'steel',
    tip: 'Stroke each one',
    why: () => ({
      question: 'How do I make a magnet at home?',
      answer: 'Take a steel sewing needle. Stroke it about 30 times with one end of a strong magnet, always in the same direction. Lift the magnet away between strokes. Then lay the needle on a small piece of paper that floats on water. It turns until it points north and south.<br><br>In steel, the needles are also harder to turn than in soft iron. And real steel keeps less than our small picture shows.',
    }),
  },
  {
    title: 'Heat makes it let go',
    text: () => `Heat makes the needles <b>shake</b>. Neighbours still hold each other in line, but it gets harder and harder. Near <b>${facts.ironLimit}</b>, the shaking wins. The needles point everywhere, and the iron isn’t magnetic any more. Even the strongest magnet can’t do much with it.`,
    look: { view: 'atoms' },
    panel: 'heat',
    tip: 'Turn up the heat',
    why: () => ({
      question: 'Does a magnet come back when it cools down?',
      answer: 'Its atoms line up again, but in domains that point different ways. So they cancel out, and the magnet is gone until you magnetise it again. Dropping or hitting a magnet can weaken it too.<br><br>In our small block, some atoms still agree by chance when it’s very hot. That’s why the number doesn’t quite reach zero.',
    }),
  },
  {
    title: 'You live on a magnet',
    text: () => `The Earth has a magnetic field too, much like that of a giant bar magnet. Walk the compass from the South Pole to the North Pole, past <b>Lagos</b>, the gold dot. The ${red} end always goes along with the field, towards the north. Opposite poles pull, so the Earth’s magnetic pole up there must be a <b>south</b> pole!`,
    look: { view: 'earth' },
    panel: 'earth',
    tip: 'Walk the compass',
    why: () => ({
      question: 'Is there really a bar magnet down there?',
      answer: `No. The iron in the middle of the Earth is far hotter than ${facts.ironLimit}, so its atoms can’t line up. The field comes from <b>electric currents</b> in the liquid iron that flows down there. Every electric current makes a magnetic field. That’s also how a motor works.<br><br>The Earth’s field is weak: about ${facts.lagos} µT in Lagos. Our small bar magnet is as strong as that about ${facts.asStrongAsEarth} cm away. And the real field is a bit less even than this one.`,
    }),
  },
  {
    title: 'So how does a magnet pull?',
    text: () => '<b>1.</b> Every iron atom is a tiny magnet. Neighbours line up in domains, and in a plain nail the domains cancel out.<br><b>2.</b> A magnet fills the space around it with a field.<br><b>3.</b> The field makes the nail’s domains line up, so the nail becomes a magnet too.<br><b>4.</b> Its near end is always the opposite pole. So it’s pulled.',
    look: { view: 'table' },
    panel: 'slide',
    why: () => ({
      question: 'What did we simplify?',
      answer: 'Our slice of iron has 324 needles, and a real nail has billions of billions of atoms. We let the whole slice feel one even field, and we counted the effect of its own ends in one simple step.<br><br>The nail lies exactly in line with the magnet, and can only slide. We drew it a little thicker than it is. Real iron atoms also sit in a slightly different pattern, and we drew only a few of them.',
    }),
  },
]
