/** The guided lesson: what each stop says and shows. Numbers come from the engine, so change the words and not the numbers. */
import { adds, follows } from '../core/text'
import type { BaseStop } from '../core/tour'
import { facts } from './facts'
import { WRITTEN } from './lab'
import type { Lab, Look } from './lab'

export type PanelName
  = | 'swap' | 'bumps' | 'mix' | 'measure' | 'push' | 'length' | 'area' | 'metals' | 'heat' | 'build' | 'heater' | 'curve'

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
  { from: 0, title: 'Part 1: What slows a current' },
  { from: 5, title: 'Part 2: What changes it' },
  { from: 10, title: 'Part 3: Resistance at work' },
]

export const credits = 'Measured values for the metals are standard textbook ones. The bulb and the heater are typical ones, not copies of real products.'

export const stops: readonly Stop[] = [
  {
    title: 'Swap one piece of wire',
    text: () => 'A <b>battery</b> pushes a current round a loop and lights a <b>bulb</b>. The piece of wire in front can be swapped. One piece is <b>copper</b>. The other is <b>nichrome</b>, a mix of the metals nickel and chromium. They’re equally long and equally thick. Swap them and watch the bulb.',
    look: { view: 'torch', metal: 'copper' },
    panel: 'swap',
    tip: 'Tap “Nichrome”',
    next: 'Go inside',
    why: () => ({
      question: 'Who uses such a bad wire?',
      answer: 'You do. Nichrome is inside electric irons, toasters, hair dryers and electric cookers.<br><br>It lets less current through, but it can glow for years without melting or rusting. Near the end you’ll see why that’s useful.',
    }),
  },
  {
    title: 'Copper has neat rows',
    text: () => `We’ve gone inside the copper. The balls are its <b>atoms</b>. The ${adds('blue')} dots are <b>free electrons</b>, and we follow the ${follows('gold')} one. The battery pushes them all the same way, so the crowd slowly shifts along. That’s the current. The rows are neat, so electrons slip straight through and only bump now and then.`,
    look: { view: 'wire', metal: 'copper' },
    panel: 'bumps',
    tip: 'Tap an electron to follow it',
    why: () => ({
      question: 'How can an electron go straight through atoms?',
      answer: `Electrons aren’t really little balls. They also behave like waves, and waves pass through perfectly neat rows as if nothing were there.<br><br>They bump when something is out of place: an atom that shakes, or an atom that doesn’t belong. In real copper, an electron passes about ${facts.atomsBetweenBumps} atoms between bumps.`,
    }),
  },
  {
    title: 'Now inside nichrome',
    text: guessed(
      'Here, the grey atoms are nickel and the white ones are chromium. They’re mixed at random, so the rows are uneven everywhere. The push is the same as before. Will the electrons bump more, or less?',
      'Much more. After every bump, an electron has to start speeding up again. So the whole crowd drifts far more slowly, and less current flows. How much something slows the current is called its <b>resistance</b>.',
    ),
    look: { view: 'wire', metal: 'nichrome' },
    panel: 'mix',
    tip: 'Make a guess',
    why: () => ({
      question: 'How much worse is it, really?',
      answer: `Nichrome resists about ${facts.worse} times more than copper. We can’t show that much, so in our picture it’s only about 8 times.<br><br>In real nichrome, an electron gets past just a few atoms before it bumps.`,
    }),
  },
  {
    title: 'Put a number on it',
    text: guessed(
      'We took the bulb out and put in an <b>ammeter</b>, which measures current. Resistance is the push you need for each ampere:<br><b>R = V ÷ I</b><br>It’s measured in <b>ohms</b> (Ω). One cell pushes with 1.5 V, and 0.15 A flows. So what is the resistance of this metre of nichrome?',
      `1.5 V ÷ 0.15 A = <b>${facts.nichromeMetre} Ω</b>. That means you’d need ${facts.nichromeMetre} volts to push 1 ampere through this wire.`,
    ),
    look: { view: 'torch', metal: 'nichrome', meter: true, push: 1.5, between: 1 },
    panel: 'measure',
    tip: 'Work it out',
    why: () => ({
      question: 'Is 10 ohms a lot?',
      answer: `It’s a lot for a wire. A metre of ordinary thick copper wire has only about ${facts.thickCopper} Ω.<br><br>It’s very little next to you. Dry skin has many thousands of ohms. <b>Wet skin has far less, so never touch a switch or a socket with wet hands.</b>`,
    }),
  },
  {
    title: 'Push harder',
    text: () => 'The battery is now a <b>power supply</b>, so you can choose the push. Twice the push gives twice the current. But divide the volts by the amps, and you always get the same resistance. This is <b>Ohm’s law: V = I × R</b>.',
    look: { view: 'torch', metal: 'nichrome', meter: true, push: 1.5, supply: true, between: 1 },
    panel: 'push',
    tip: 'Slide the push up',
    why: () => ({
      question: 'Why does the current grow exactly as fast as the push?',
      answer: 'The atoms are just as much in the way as before, so the time between two bumps stays the same. In that time, twice the push speeds an electron up twice as much. So the crowd drifts twice as fast.<br><br>This only works while the wire stays about as warm. You’ll soon see what heat does.',
    }),
  },
  {
    title: 'Make it longer',
    text: () => 'Only the wire between the two gold clips carries the current. Slide the clip. In a longer wire, the same push is spread over more atoms. So each electron is pushed more weakly and drifts more slowly. Twice the length has <b>twice the resistance</b>.',
    look: { view: 'torch', metal: 'nichrome', meter: true, push: 1.5, between: 1 },
    panel: 'length',
    tip: 'Slide it to 2 metres',
    why: () => ({
      question: 'Does the length matter at home?',
      answer: 'Yes. A long, thin extension cable has more resistance than a short one. It uses up some of the push, so a kettle or an iron at the far end gets less.<br><br>That push isn’t lost. It turns into heat in the cable. So never run a strong heater from a long, thin cable, or from one that’s rolled up.',
    }),
  },
  {
    title: 'Make it thicker',
    text: () => 'We’re inside the nichrome again. Double the area of the wire’s end, and there’s room for about twice as many electrons side by side. Each one drifts just as fast as before, but twice as many go past. So twice the area has <b>half the resistance</b>.',
    look: { view: 'wire', metal: 'nichrome', meter: true, push: 1.5, compareWidths: true },
    panel: 'area',
    tip: 'Tap “Double area”',
    why: () => ({
      question: 'Is twice as wide the same as twice the area?',
      answer: 'No, and many people mix them up. A wire that’s twice as wide is also twice as high. So its area is 2 × 2 = 4 times bigger, and its resistance is a quarter.<br><br>That’s why thick cables carry current so well.',
    }),
  },
  {
    title: 'Change the metal',
    text: () => 'Same length, same thickness, and the bulb is back. Now only the metal changes. How strongly a material itself slows the current is called its <b>resistivity</b>. It’s written <b>ρ</b>, and you say “row”.',
    look: { view: 'torch', metal: 'copper' },
    panel: 'metals',
    tip: 'Try all four metals',
    why: () => ({
      question: 'What about plastic?',
      answer: 'In plastic, almost every electron is held tightly by its own atom. There’s nearly nothing to drift. So it resists more than a billion billion times as strongly as copper.<br><br>A material like that is called an <b>insulator</b>. Metals are <b>conductors</b>. A cable needs both: copper to carry the current, and plastic to keep it in.',
    }),
  },
  {
    title: 'Heat it up',
    text: () => 'This is copper again. Heat is atoms shaking. The hotter the wire, the further they shake from their neat rows, and the more often electrons bump into them. So in metals, <b>hotter means more resistance</b>.',
    look: { view: 'wire', metal: 'copper' },
    panel: 'heat',
    tip: 'Slide the heat up',
    why: () => ({
      question: 'And if you make it very, very cold?',
      answer: 'The atoms shake less, so the resistance falls. In some materials, such as mercury and lead, it even drops to exactly zero. These are called <b>superconductors</b>. Hospitals use them in MRI scanners.<br><br>Not everything acts like a metal. In a common kind of thermistor, heat sets more electrons free, so it resists <b>less</b> when it’s hot.',
    }),
  },
  {
    title: 'All of it in one line',
    text: () => 'Length, area and metal fit in one formula:<br><b>R = ρ × L ÷ A</b><br>Longer means more. Thicker means less. Now build a wire with exactly <b>20 Ω</b>. There are two ways to do it.',
    look: { view: 'torch', metal: 'nichrome', meter: true, push: 1.5, between: 0.5 },
    panel: 'build',
    tip: 'Build a 20 Ω wire',
    why: () => ({
      question: 'Can you show me the sum?',
      answer: 'Here is our metre of nichrome, with ρ = 1.1 × 10<sup>−6</sup> Ω m and an area of 0.11 mm².<br><br>First turn mm² into m²: 0.11 mm² = 0.11 × 10<sup>−6</sup> m². Most mistakes happen here.<br><br>R = (1.1 × 10<sup>−6</sup>) × 1 ÷ (0.11 × 10<sup>−6</sup>) = 10 Ω.',
    }),
  },
  {
    title: 'A heater and its cable',
    text: guessed(
      `An electric heater uses ${facts.heaterWatts} watts. The same ${facts.heaterCurrent} A flows through its copper cable and through the nichrome wire inside it. Which one gets hot?`,
      `The heater’s wire. Every bump gives energy to an atom, so more resistance means more heat: <b>P = I² × R</b>. The heater’s wire has ${facts.heaterResistance} Ω, and the cable less than 0.1 Ω. So the wire makes ${facts.heaterWatts} joules of heat every second, and the cable only about ${facts.cableWatts}.`,
    ),
    look: { view: 'wire', heater: true },
    panel: 'heater',
    tip: 'Make a guess',
    why: () => ({
      question: 'So is resistance good or bad?',
      answer: 'Both. In a cable it wastes energy, so we use thick copper. In an iron, a kettle or a heater, the heat is exactly what we want, so we use nichrome.<br><br>Resistance also protects things. A small part called a <b>resistor</b> keeps the current low enough for a phone’s delicate parts.',
    }),
  },
  {
    title: 'When the line bends',
    text: () => 'The bulb is alone in the loop now. Slide the push up from zero. The bulb’s thin wire gets hotter and hotter, so its resistance grows. Each extra volt adds less current than the one before. So its line <b>bends</b>, while the cool nichrome wire’s line stays straight.',
    look: { view: 'torch', supply: true, push: 0.5 },
    panel: 'curve',
    tip: 'Slide the push up to 3 V',
    why: () => ({
      question: 'Does the bulb break Ohm’s law?',
      answer: 'Yes, in a way. You can still work out R = V ÷ I at every point. But Ohm’s law says R stays the same, and here it doesn’t.<br><br>Things with a straight line are called <b>ohmic</b>. The bulb is <b>non-ohmic</b>. If the bulb could stay at one temperature, its line would be straight too.',
    }),
  },
  {
    title: 'So how does resistance slow a current?',
    text: () => '<b>1.</b> Electrons bump into atoms that shake or don’t fit.<br><b>2.</b> After each bump they start again, so the crowd drifts more slowly.<br><b>3.</b> Longer, thinner and hotter wires resist more, and the metal matters too.<br><b>4.</b> Every bump makes heat.',
    look: { view: 'torch', metal: 'nichrome' },
    why: () => ({
      question: 'What did we simplify?',
      answer: 'We drew the electrons as little balls, sped their drift up billions of times, and drew more bumps than there are. We gave every metal copper’s pattern of atoms.<br><br>We left out the small resistance of the cells and the other wires. We kept the nichrome at 20 °C, though a real one warms up and resists about 1% more. And the heater runs on a push that swaps direction, but we drew it pushing one way.',
    }),
  },
]
