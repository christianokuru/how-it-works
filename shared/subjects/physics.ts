import type { Subject } from '../types'
import { planned } from './planned'

export const physics: Subject = {
  slug: 'physics',
  title: 'Physics',
  summary: 'Motion, heat, light, electricity',
  icon: 'i-lucide-magnet',
  topics: [
    { slug: 'electricity-and-magnetism', title: 'Electricity and magnetism', lessons: [
      { status: 'ready', slug: 'how-does-electricity-flow', title: 'How does electricity flow?', summary: 'Go inside a copper wire, follow one electron, and see why the bulb lights at once when the electrons only crawl.', access: 'free', sim: 'electric-current' },
      { status: 'ready', slug: 'how-does-resistance-slow-a-current', title: 'How does resistance slow a current?', summary: 'Go inside two wires, watch electrons bump into atoms, and see what makes a wire resist more or less.', access: 'free', sim: 'resistance' },
      { status: 'ready', slug: 'how-does-a-battery-push-electricity', title: 'How does a battery push electricity?', summary: 'Open a cell, watch zinc atoms let go of their electrons, and see where volts come from.', access: 'free', sim: 'battery' },
      { status: 'ready', slug: 'how-does-a-magnet-pull', title: 'How does a magnet pull?', summary: 'Make a nail jump, then go inside it and watch its atoms line up.', access: 'free', sim: 'magnet' },
      ...planned('How does a motor spin?', 'How does a generator make electricity?', 'How does a transformer change voltage?'),
    ] },
    { slug: 'light-and-optics', title: 'Light and optics', lessons: planned(
      'How does a mirror make an image?', 'How does light bend?', 'How does a lens focus light?', 'How does a prism make a rainbow?', 'How does your eye see?',
    ) },
    { slug: 'heat-and-thermodynamics', title: 'Heat and thermodynamics', lessons: planned(
      'What is temperature, really?', 'How does heat move?', 'Why does metal expand when it gets hot?', 'Why does ice stay at 0°C while it melts?', 'Why does a gas push back when you squeeze it?',
    ) },
    { slug: 'motion-and-forces', title: 'Motion and forces', lessons: planned(
      'How do things fall?', 'How does friction slow things down?', 'How does a pendulum keep time?', 'How does a satellite stay up?', 'What happens when two things collide?',
    ) },
    { slug: 'energy-and-machines', title: 'Energy and machines', lessons: planned(
      'How does energy change form?', 'How does a lever make lifting easier?', 'How does a pulley share a load?', 'How does a dam make electricity?',
    ) },
    { slug: 'waves-and-sound', title: 'Waves and sound', lessons: planned(
      'How does a wave carry energy?', 'How does sound reach your ear?', 'How does a guitar string make a note?', 'How does an echo work?',
    ) },
    { slug: 'pressure-and-floating', title: 'Pressure and floating', lessons: planned(
      'How does a ship float?', 'Why does pressure grow as you go deeper?', 'How does a small push lift a car?',
    ) },
    { slug: 'atoms-and-radioactivity', title: 'Atoms and radioactivity', lessons: planned(
      'How does an atom give off light?', 'How does radioactive decay work?', 'How does splitting an atom release energy?', 'How does a solar cell turn light into electricity?',
    ) },
  ],
}
