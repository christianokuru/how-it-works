/** The guided lesson: what each stop says and shows. Numbers come from the engine, so change the words and not the numbers. */
import { adds } from '../core/text'
import type { BaseStop } from '../core/tour'
import { facts } from './facts'
import { WRITTEN } from './lab'
import type { Lab, Look } from './lab'

export type PanelName
  = | 'switch' | 'ions' | 'zinc' | 'balance' | 'copper' | 'push' | 'wire' | 'wall' | 'metals' | 'stack' | 'load' | 'flat' | 'charge' | 'layers'

export interface Stop extends BaseStop<Lab> {
  look: Look
  panel?: PanelName
}

/** Asks first, and gives the answer once the visitor has guessed. */
const guessed = (question: string, answer: string) => ({ guess }: Lab) => {
  if (guess.value === null) return question
  return guess.value === WRITTEN ? `${question} ${answer}` : answer
}

export const parts = [
  { from: 0, title: 'Part 1: Inside a cell' },
  { from: 6, title: 'Part 2: Keeping it going' },
  { from: 8, title: 'Part 3: How strong it is' },
  { from: 11, title: 'Part 4: Flat, and full again' },
]

export const credits = 'Measured values for the metals are standard textbook ones, at 25 °C. How well the liquids conduct is a typical value.'

export const stops: readonly Stop[] = [
  {
    title: 'What’s in a battery?',
    text: () => 'A <b>battery</b> is a row of <b>cells</b>. A torch’s cells are closed, so we built three open ones in glass. Each has a <b>zinc</b> plate, a <b>copper</b> plate and two liquids. No electricity is stored in there. Close the switch and see what it can do.',
    look: { view: 'torch', cells: 3 },
    panel: 'switch',
    tip: 'Close the switch',
    ring: true,
    next: 'Go inside',
    why: () => ({
      question: 'If no electricity is stored, what is?',
      answer: 'Energy is stored, in the metals and the liquids. Zinc gives energy away when it dissolves, a bit like wood gives energy away when it burns.<br><br>The electrons were in the wire all along. The battery only pushes them round.',
    }),
  },
  {
    title: 'Tiny charged things',
    text: () => 'We’ve gone into the liquid on the zinc side. It’s water with a salt in it. The salt has split into <b>ions</b>. An ion is an atom, or a small group of atoms, with too many or too few electrons. The ones marked <b>2+</b> miss two electrons. The ones marked <b>2−</b> have two too many.',
    look: { view: 'liquid', only: 'minus' },
    panel: 'ions',
    tip: 'Find each kind',
    why: () => ({
      question: 'Why don’t I get a shock from salty water?',
      answer: 'There are as many plus charges as minus charges, so together they cancel out. The water as a whole has no charge.<br><br>We left out the water itself. In real life, water molecules fill all the space between the ions.',
    }),
  },
  {
    title: 'Zinc lets go',
    text: () => `Zinc doesn’t hold on to its atoms very tightly in this liquid. Put the plate in. Atoms slip off into the water as <b>2+</b> ions, and each one leaves <b>two electrons</b> behind. Those are the ${adds('blue')} dots. So the plate gets more and more electrons. It becomes <b>negative</b>.`,
    look: { view: 'liquid', only: 'minus' },
    panel: 'zinc',
    tip: 'Put the zinc in',
    why: () => ({
      question: 'Why does the atom leave its electrons behind?',
      answer: 'Water molecules pull hard on a zinc ion and surround it. That pull is strong enough to take the ion out of the metal. But free electrons can’t live in water, so they stay in the plate.',
    }),
  },
  {
    title: 'Does it ever stop?',
    text: guessed(
      'The zinc plate has been in the liquid for a while, and nothing is connected to it. Will it go on dissolving until it’s gone?',
      'No. The electrons on the plate pull the 2+ ions back. The more electrons there are, the stronger they pull. Soon, <b>as many ions come back as leave</b>. The plate is still busy, but nothing changes any more.',
    ),
    look: { view: 'liquid', only: 'minus', settled: 'zinc' },
    panel: 'balance',
    tip: 'Make a guess',
    why: () => ({
      question: 'Is that why a new battery can wait in a drawer?',
      answer: 'Yes. With nothing connected, its electrons have nowhere to go, so the zinc almost stops dissolving.<br><br>But only almost. Small unwanted reactions go on inside, so a battery slowly gets weaker, even when nobody uses it. That’s why there’s a date on the pack.',
    }),
  },
  {
    title: 'Copper does the opposite',
    text: () => 'This is the other side. The ions marked <b>2+</b> are copper ions, and they make real copper salt water blue. Copper pulls electrons harder than zinc does. Put the plate in. Copper ions land on it and take <b>two electrons</b> each. The empty rings are the missing electrons. So this plate becomes <b>positive</b>.',
    look: { view: 'liquid', only: 'plus', settled: 'zinc' },
    panel: 'copper',
    tip: 'Put the copper in',
    why: () => ({
      question: 'What do the ions turn into when they land?',
      answer: 'Ordinary copper. The two electrons are just what the ion was missing, so it becomes a copper atom again and joins the plate.<br><br>Factories use the same trick to cover cheap metal with a thin layer of copper, silver or gold. It’s called <b>electroplating</b>.',
    }),
  },
  {
    title: 'Crowded here, empty there',
    text: () => `Here are both plates. The zinc has too many electrons, and the copper has too few. Electrons push each other apart, so the crowd wants to get from the zinc to the copper. That is the <b>push</b>. We measure it in <b>volts</b>. This pair always ends up near <b>${facts.push} V</b>.`,
    look: { view: 'liquid', settled: 'both' },
    panel: 'push',
    why: () => ({
      question: 'What does 1.10 volts really mean?',
      answer: `Volts are energy for each bit of charge. When 1 coulomb of electrons goes round, this cell gives it <b>${facts.push} joules</b>. A coulomb is about ${facts.electronsInCoulomb} billion billion electrons.<br><br>The full push, with nothing connected, is also called the cell’s <b>e.m.f.</b> In our tiny picture, each electron counts for a lot, so the number shakes a little.`,
    }),
  },
  {
    title: 'Join them with a wire',
    text: () => 'Give the electrons a way across. They run from the zinc to the copper through the <b>wire</b>, not through the liquid. Now the zinc has room for more, so more atoms let go. The copper has electrons to give, so more ions land. The metals keep <b>refilling the push</b>.',
    look: { view: 'liquid', settled: 'both' },
    panel: 'wire',
    tip: 'Join the plates',
    why: () => ({
      question: 'So where does the energy come from?',
      answer: 'From the zinc and the copper ions. An electron has less energy with copper than it had with zinc. It gives the difference away on its trip through the wire, and that can light a bulb.<br><br>So a cell uses up its zinc and its copper ions. It never uses up electrons.',
    }),
  },
  {
    title: 'The loop goes through the liquid',
    text: guessed(
      'The wall between the liquids is <b>clay</b>. It has tiny holes that ions can go through. What happens to the current if we use <b>glass</b> instead, with no holes?',
      'The current dies out. The zinc side fills up with plus charge, and the copper side with minus charge. That pulls the electrons back. With clay, <b>ions cross the wall</b> and even it out. So the loop is complete: electrons in the wire, ions in the liquid.',
    ),
    look: { view: 'liquid', settled: 'both', wired: true },
    panel: 'wall',
    tip: 'Make a guess',
    why: () => ({
      question: 'Then why have a wall at all?',
      answer: 'Without it, copper ions would swim straight to the zinc and take their electrons there. The zinc would still dissolve, but no electron would go through the wire. You’d get heat, and no current.<br><br>In a school lab, a <b>salt bridge</b> can do the wall’s job.',
    }),
  },
  {
    title: 'Change the metals',
    text: () => 'Every metal pulls on electrons with its own strength. On this scale, metals on the left let go easily, and metals on the right pull hard. The push is the <b>distance between the two</b>. Two plates of the same metal don’t push at all.',
    look: { view: 'jar' },
    panel: 'metals',
    tip: 'Try other plates',
    why: () => ({
      question: 'Can I make a cell from fruit?',
      answer: 'Yes. Push a zinc-coated nail and a clean piece of copper wire into a lime or an orange. The juice does the liquid’s job. You get a bit less than 1 volt.<br><br>But fruit resists a lot, so the current is tiny. It can’t light a torch bulb. Don’t eat the fruit afterwards, because metal has dissolved in it.',
    }),
  },
  {
    title: 'Put them in a row',
    text: () => `One of our cells gives ${facts.push} V, and that’s too weak for this bulb. Join the copper of one cell to the zinc of the next, and each cell pushes the electrons once more. The pushes <b>add up</b>. This is called cells in <b>series</b>.`,
    look: { view: 'torch', cells: 1, closed: true },
    panel: 'stack',
    tip: 'Add a cell',
    why: () => ({
      question: 'What if I put the cells side by side?',
      answer: 'Then all the zinc plates are joined, and all the copper plates. This is called <b>parallel</b>. The push stays the same as with one cell.<br><br>But the cells share the work. So together they last longer, and they can give a bigger current.',
    }),
  },
  {
    title: 'The battery slows its own current',
    text: () => `The current has to get through the cells too, and their liquid resists. This is <b>internal resistance</b>. Each of our cells has ${facts.inside} Ω. So part of the push is used up <b>inside</b> the battery, and only the rest is left for the bulb:<br><b>E = V + I × r</b>`,
    look: { view: 'torch', cells: 3 },
    panel: 'load',
    tip: 'Try all three',
    why: () => ({
      question: 'What’s so bad about joining the ends with a bare wire?',
      answer: 'It’s called a <b>short circuit</b>. Almost nothing outside slows the current, so all the energy turns into heat inside the battery.<br><br>Our glass cells only get warm. But phone and car batteries have a tiny internal resistance, so the current is huge. <b>They can burn or explode. Never join the two ends of a battery.</b>',
    }),
  },
  {
    title: 'Running flat',
    text: () => 'Leave the bulb on and let the hours go by. The zinc plates get thinner and the copper plates get thicker. The blue fades, because the copper ions are being used up. The push hardly changes for a long time. Then the last copper ions are gone, and it <b>stops</b>.',
    look: { view: 'torch', cells: 3, closed: true },
    panel: 'flat',
    tip: 'Slide the time',
    why: () => ({
      question: 'Why does my torch fade slowly and not go out at once?',
      answer: 'In a real torch cell, the internal resistance grows as the cell is used. So less and less push is left for the bulb.<br><br>We kept it the same here. We also let every last ion reach the plate at once, and in a real glass cell the last ones take long to arrive. So a real one fades more gently near the end.',
    }),
  },
  {
    title: 'Fill it up again',
    text: () => 'A <b>charger</b> pushes harder than the cell, in the opposite direction. It forces electrons back onto the zinc plate. Now zinc ions land, and copper atoms let go. Everything runs <b>backwards</b>, and the energy goes back in.',
    look: { view: 'liquid', settled: 'both', wired: true },
    panel: 'charge',
    tip: 'Connect the charger',
    why: () => ({
      question: 'Can I charge any battery?',
      answer: '<b>No. Never charge a battery that isn’t made for it.</b> In ordinary torch cells, the reactions don’t run backwards cleanly. Gas builds up, and the cell can leak or burst.<br><br>Car and phone batteries are made to be charged. In a phone, lithium ions move from one side to the other and back, hundreds of times.',
    }),
  },
  {
    title: 'The cell in your torch',
    text: () => 'Here’s an ordinary torch cell, cut open. It has the same idea without a liquid that can spill. The <b>zinc</b> can lets go of electrons, so it’s the − end. A damp <b>paste</b> holds the ions. The <b>black mix</b> takes electrons in, as the copper ions did. The <b>carbon rod</b> leads them to it from the + end.',
    look: { view: 'cut' },
    panel: 'layers',
    tip: 'Tap each part',
    why: () => ({
      question: 'Why does this one give 1.5 volts?',
      answer: 'The black mix holds <b>manganese dioxide</b>, which pulls electrons harder than copper ions do. So the distance on the metals’ scale is bigger. It’s about 1.5 V whether the cell is big or small. A big cell only lasts longer.<br><br>This is a zinc-carbon cell. An alkaline cell uses the same two materials, but with the zinc in the middle.',
    }),
  },
  {
    title: 'So how does a battery push electricity?',
    text: () => '<b>1.</b> Zinc lets go of atoms and keeps their electrons, so it gets crowded.<br><b>2.</b> The other side takes electrons in, so it runs short.<br><b>3.</b> The crowd pushes through the wire, and ions close the loop inside.<br><b>4.</b> It goes on until the chemicals are used up.',
    look: { view: 'torch', cells: 3, closed: true },
    why: () => ({
      question: 'What did we simplify?',
      answer: 'We drew a few dozen ions, and a real glass has more than a billion billion of them. We squeezed the plates close together and slowed everything down enough to watch.<br><br>We left out the water molecules, the plates’ other free electrons, and the clay wall’s own resistance. And for the metals’ scale we used values measured in perfect lab conditions. Real cells give a little less.',
    }),
  },
]
