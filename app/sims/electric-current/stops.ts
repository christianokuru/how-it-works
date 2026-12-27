/** The guided lesson: what each stop says and shows. Numbers come from the engine, so change the words and not the numbers. */
import { adds, decimal, follows } from '../core/text'
import type { BaseStop } from '../core/tour'
import { amps } from '../electricity/units'
import { facts, oneCell, twoCells } from './facts'
import { WRITTEN } from './lab'
import type { Lab, Look } from './lab'

export type PanelName
  = | 'switch' | 'heat' | 'follow' | 'moving' | 'battery' | 'push' | 'speed' | 'replay' | 'count'
    | 'meters' | 'places' | 'cells' | 'arrows' | 'changes' | 'socket'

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
  { from: 0, title: 'Part 1: Inside the wire' },
  { from: 4, title: 'Part 2: Making it flow' },
  { from: 9, title: 'Part 3: What the flow does' },
  { from: 15, title: 'Part 4: The electricity at home' },
]

export const credits = 'Measured values for copper and tungsten are standard textbook ones. The bulb is a typical small one, not a copy of one real bulb.'

export const stops: readonly Stop[] = [
  {
    title: 'This is a torch, opened up',
    text: () => 'Two <b>cells</b>, a <b>switch</b> and a <b>bulb</b>, joined by copper wire. The two cells together are the <b>battery</b>. Close the switch and the bulb comes on at once. Apart from the switch, nothing you can see has moved. So what happened inside the wire?',
    look: { view: 'torch' },
    panel: 'switch',
    tip: 'Tap the switch',
    ring: true,
    next: 'Go inside',
    why: () => ({
      question: 'My torch looks different. Is it the same?',
      answer: 'Many new torches use an LED, not a bulb with a thin wire in it. The cells, the switch and the loop work the same way.<br><br>We use the old kind because you can see its wire get hot and glow.',
    }),
  },
  {
    title: 'The wire is made of atoms',
    text: () => `We’ve gone inside the copper. Each ball is a copper <b>atom</b>. They sit in neat rows. About ${facts.atomsPerMillimetre} million of them side by side make 1 millimetre. They never leave their places, but they do shake. Heat the wire and see: <b>heat is atoms shaking</b>.`,
    look: { view: 'wire' },
    panel: 'heat',
    tip: 'Slide the heat up',
    why: () => ({
      question: 'So what can flow, if the atoms stay?',
      answer: 'Not the atoms. Copper is a solid, so each atom is held in place by the ones around it. If they flowed, the wire would change shape.<br><br>Something much smaller moves between them. You’ll see it next.',
    }),
  },
  {
    title: 'Each atom lets one electron go',
    text: () => `<b>Electrons</b> are tiny particles with a negative charge. A copper atom has 29. It holds on to 28, and 1 is free to move through the whole wire. The ${adds('blue')} dots are the free ones. This is a still picture, like a photo. Tap one to follow it. It turns ${follows('gold')}.`,
    look: { view: 'wire', electrons: 'still' },
    panel: 'follow',
    tip: 'Tap an electron to follow it',
    why: () => ({
      question: 'Why is one electron free?',
      answer: 'The 28 are held tightly, close to the centre of the atom. The last one is furthest out and held weakly. The atoms are packed so close that their neighbours pull on it too, so it belongs to no single atom.<br><br>In plastic, every electron is held tightly. None can flow. That’s why wires are covered in plastic.',
    }),
  },
  {
    title: 'What are they doing now?',
    text: guessed(
      'The switch is open, so the bulb is off. No current is flowing. So what are the free electrons doing right now?',
      `They never rest. They dart about at around ${facts.dartingKilometres} kilometres a second, bump, and turn. It’s like a busy market: everyone is walking, but in all directions, so the crowd stays where it is. As many go left as right, so overall <b>nothing flows</b>.`,
    ),
    look: { view: 'wire', electrons: 'still' },
    panel: 'moving',
    tip: 'Make a guess',
    why: () => ({
      question: 'Don’t they just vibrate in one place?',
      answer: 'The <b>atoms</b> do. They stay in their rows and shake. And 28 of each atom’s electrons stay with their own atom.<br><br>But no single atom holds the free electron. To vibrate around one spot, something must keep pulling you back to it. Nothing does that here, so it roams through the whole wire.',
    }),
  },
  {
    title: 'The battery is the push',
    text: () => 'A battery has two ends. The <b>−</b> end has too many electrons, so it pushes electrons away. The <b>+</b> end has too few, so it pulls them in. The strength of this push is called <b>voltage</b>, measured in <b>volts</b> (V). Each cell gives 1.5 V, so two give 3 V.',
    look: { view: 'battery' },
    panel: 'battery',
    tip: 'Tap the − end, then the + end',
    why: () => ({
      question: 'Is voltage really a push?',
      answer: 'Nearly. “Push” is the easy picture, and it works for this whole lesson.<br><br>Exactly, voltage says how much energy the battery gives to a fixed amount of charge. That amount is called a coulomb. 3 V means 3 joules of energy for every coulomb.',
    }),
  },
  {
    title: 'Close the loop',
    text: () => 'The open switch is a gap, and this push is far too weak to drive electrons across air. Close it. Now there’s one full loop: from the − end, through the wire and the bulb, and back to the + end. This loop is called a <b>circuit</b>.',
    look: { view: 'torch', seeThrough: true },
    panel: 'switch',
    tip: 'Tap the switch to close the gap',
    ring: true,
    why: () => ({
      question: 'Why must it be a full loop?',
      answer: 'With a gap, electrons pile up on one side of it. They’re all negative, so the pile pushes back on the ones behind. In far less than a second it pushes back as hard as the battery pushes forward, and everything stops.<br><br>In a full loop nothing piles up. As each electron moves on, another takes its place.',
    }),
  },
  {
    title: 'Now they drift',
    text: () => 'They still dart in every direction. But now the battery nudges every one of them the same way, so the whole crowd slowly shifts along. This is called <b>drift</b>. A flow of charge like this is an <b>electric current</b>. We’ve sped the drift up billions of times, or you couldn’t see it.',
    look: { view: 'wire', electrons: 'moving', closed: true },
    panel: 'push',
    tip: 'Turn the push off, then on again',
    why: () => ({
      question: 'Why don’t they get faster and faster?',
      answer: 'The battery does keep speeding them up. But each bump sends them off in a new direction, and they have to start again. Speed up, bump, speed up, bump. That gives one steady drift.<br><br>Really, they bump into the <b>shaking</b> of the atoms and small faults in the rows. In perfectly still, perfect rows they would pass straight through.',
    }),
  },
  {
    title: 'How slow is it, really?',
    text: () => `In this wire the drift is <b>${facts.driftMillimetres} millimetres a second</b>. That’s about ${facts.driftCentimetresAnHour} centimetres in an hour. To go once round this 1 metre loop, an electron needs more than ${facts.hoursRound} hours.`,
    look: { view: 'wire', electrons: 'moving', closed: true },
    panel: 'speed',
    tip: 'Tap “Real speed”',
    why: () => ({
      question: 'How can something so slow light a bulb?',
      answer: `Because there are so many. One cubic millimetre of copper has about ${facts.freePerCubicMillimetre} billion billion free electrons.<br><br>Even at a crawl, a huge number go past every second. It’s like a very wide river that moves slowly but still carries a lot of water.`,
    }),
  },
  {
    title: 'Then why is the light instant?',
    text: () => 'Because the wire is <b>already full</b> of electrons. When the switch closes, the <b>push</b> runs round the loop at about 200,000 kilometres a second. So electrons start to drift everywhere almost at once, even inside the bulb. None has to arrive from the battery.',
    look: { view: 'torch', seeThrough: true, closed: true },
    panel: 'replay',
    tip: 'Watch the push, not the electrons',
    why: () => ({
      question: 'Is there no delay at all?',
      answer: 'There are two, both tiny. The push needs a few billionths of a second to get round this loop.<br><br>Then the thin wire in the bulb has to heat up. That takes about a twentieth of a second. It’s far slower than the push, but still looks instant to you.',
    }),
  },
  {
    title: 'Count the flow',
    text: () => `Charge is measured in <b>coulombs</b> (C). Pick one place in the wire and see how much charge passes, then divide by the time it took. That’s the <b>current</b>, measured in <b>amperes</b> (A):<br><b>I = Q ÷ t</b><br>Here, ${decimal(twoCells.current)} C ÷ 1 s = <b>${amps(twoCells.current)}</b>.`,
    look: { view: 'wire', electrons: 'moving', closed: true, counting: true },
    panel: 'count',
    tip: 'Try 10 seconds',
    why: () => ({
      question: 'How many electrons is that?',
      answer: `One electron has so little charge that it takes about ${facts.electronsInCoulomb} billion billion of them to make 1 coulomb. That’s why we count in coulombs.<br><br>Here, about ${facts.electronsASecond} billion billion electrons pass every second.`,
    }),
  },
  {
    title: 'Does the bulb use it up?',
    text: guessed(
      `A meter that measures current is called an <b>ammeter</b>. We’ll put one before the bulb and one after it. The first says ${amps(twoCells.current)}. What will the second say?`,
      `Both say <b>${amps(twoCells.current)}</b>. The bulb uses up no electrons. Every electron that goes in on one side pushes one out on the other.`,
    ),
    look: { view: 'torch', seeThrough: true, closed: true, meters: true },
    panel: 'meters',
    tip: 'Make a guess',
    why: () => ({
      question: 'Then why does a battery go flat?',
      answer: 'What runs out is <b>energy</b>, not electrons. Chemicals inside the battery change as they push electrons round. When those chemicals are used up, the push fades.<br><br>The circuit still has as many electrons as when it was new.',
    }),
  },
  {
    title: 'Why the bulb glows',
    text: () => `The bulb’s wire is so thin that it has about ${facts.roomInBulbWire} times less room than the copper. The same current must squeeze through, so electrons drift much faster there and bump far more. Each bump makes the atoms shake harder, and <b>shaking atoms are heat</b>. At about ${facts.bulbCelsius} °C, the wire glows.`,
    look: { view: 'wire', electrons: 'moving', closed: true },
    panel: 'places',
    tip: 'Tap “Bulb’s thin wire”',
    why: () => ({
      question: 'Why doesn’t the wire burn away?',
      answer: 'It’s made of tungsten, a metal that only melts at about 3,400 °C. And there’s no air in the bulb, so there’s no oxygen to burn it.<br><br>The copper stays cool because it’s wide. The electrons drift slowly there, so nearly all the heat is made in the bulb.',
    }),
  },
  {
    title: 'Push harder',
    text: () => 'One cell pushes with 1.5 V. Two push with 3 V. A stronger push means faster drift, so more current and a hotter, brighter bulb. Try both.',
    look: { view: 'torch', seeThrough: true, closed: true },
    panel: 'cells',
    tip: 'Change the number of cells',
    why: () => ({
      question: 'Twice the push. Why not twice the current?',
      answer: `Because the bulb’s wire got hotter. Its atoms shake more, so electrons bump more often and are slowed down more. The current went up from ${amps(oneCell.current)} to ${amps(twoCells.current)}, not to ${facts.twiceOneCell}.<br><br>How much a material slows the flow is called <b>resistance</b>. It has its own lesson.`,
    }),
  },
  {
    title: 'Which way does it flow?',
    text: () => 'In the wire, electrons drift from <b>− to +</b>. But in school and in exams, current arrows go from <b>+ to −</b>. Both are right. People chose the arrow direction before anyone knew about electrons. It’s called <b>conventional current</b>.',
    look: { view: 'torch', seeThrough: true, closed: true, arrows: 'electrons' },
    panel: 'arrows',
    tip: 'Tap “Exam arrows”',
    why: () => ({
      question: 'Doesn’t the “wrong” direction spoil the sums?',
      answer: 'No. Negative charge going left has the same effect as positive charge going right. So every formula gives the same answer.<br><br>In diagrams, draw current from + to −. Just remember that in a metal wire, the electrons go the other way.',
    }),
  },
  {
    title: 'Try to stop it',
    text: () => 'You know the two things a current needs: a <b>push</b> and a <b>full loop</b>. Take one away and the flow stops. Guess what each change will do, then try it.',
    look: { view: 'torch', seeThrough: true, closed: true },
    panel: 'changes',
    tip: 'Tap a change',
    why: () => ({
      question: 'Why does it work with both cells turned round?',
      answer: 'The push is still 3 V, but it points the other way. So the electrons drift the other way round the loop. They bump just as much, so the bulb gets just as hot.<br><br>Some parts do care about direction. An LED only lets current through one way.',
    }),
  },
  {
    title: 'What about the socket at home?',
    text: () => 'A battery always pushes the same way. That’s <b>direct current</b>, or DC. A socket’s push keeps swapping direction, 50 times forward and 50 times back every second. That’s <b>alternating current</b>, or AC. So the electrons only shake to and fro.<br><b>Never test a socket. Its 230 V can kill you.</b>',
    look: { view: 'wire', electrons: 'moving', closed: true },
    panel: 'socket',
    tip: 'Tap “Socket”',
    why: () => ({
      question: 'If they only shake, how can it do any work?',
      answer: `Rub your hands together. They go to and fro and get nowhere, but they still get warm. In a bulb the electrons bump on the way forward and on the way back, and both make heat.<br><br>At 0.30 A in our copper wire, each swing would be about ${facts.socketSwing} millimetres.`,
    }),
  },
  {
    title: 'So how does electricity flow?',
    text: () => '<b>1.</b> The wire is already full of free electrons.<br><b>2.</b> A full loop lets them move without piling up.<br><b>3.</b> The battery pushes them all at almost the same moment, so they drift slowly together.<br><b>4.</b> In the bulb’s thin wire they bump so much that it glows.',
    look: { view: 'torch', seeThrough: true, closed: true },
    why: () => ({
      question: 'What did we simplify?',
      answer: `We sped the drift up and slowed the darting down. We also drew more bumps than there are: in real copper, an electron passes about ${facts.atomsBetweenBumps} atoms between bumps.<br><br>We drew electrons as little balls. They really behave partly like waves, which is why perfect rows don’t stop them.<br><br>And in the replay, the push went round once. Really it bounces to and fro a few times before it settles.`,
    }),
  },
]
