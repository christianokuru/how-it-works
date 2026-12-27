import type { Subject } from '../types'
import { planned } from './planned'

export const chemistry: Subject = {
  slug: 'chemistry',
  title: 'Chemistry',
  summary: 'Atoms, bonds, reactions',
  icon: 'i-lucide-flask-conical',
  topics: [
    { slug: 'atoms-and-elements', title: 'Atoms and elements', lessons: planned(
      'What is inside an atom?', 'How do electrons fill their shells?', 'How is the periodic table arranged?', 'What makes one element different from another?',
    ) },
    { slug: 'chemical-bonds', title: 'Chemical bonds', lessons: planned(
      'Why do atoms join together?', 'How does salt hold together?', 'How do atoms share electrons?', 'How do molecules get their shapes?',
    ) },
    { slug: 'mixtures-and-separation', title: 'Mixtures and separation', lessons: planned(
      'How does something dissolve?', 'How does distillation separate liquids?', 'How does chromatography pull colours apart?',
    ) },
    { slug: 'chemical-reactions', title: 'Chemical reactions', lessons: planned(
      'What happens in a chemical reaction?', 'How does burning work?', 'How does iron rust?', 'How do you balance an equation?', 'How does a catalyst speed things up?', 'Why do some reactions go both ways?',
    ) },
    { slug: 'acids-bases-and-salts', title: 'Acids, bases and salts', lessons: planned(
      'What makes something an acid?', 'What does pH measure?', 'How does an acid cancel a base?', 'How does soap lift dirt?',
    ) },
    { slug: 'electrolysis', title: 'Electrolysis', lessons: planned(
      'How does electricity split water?', 'How does electroplating cover metal?', 'How does a battery store energy?',
    ) },
    { slug: 'organic-chemistry', title: 'Organic chemistry', lessons: planned(
      'Why does carbon form so many things?', 'How is crude oil separated?', 'How does fermentation make alcohol?', 'How do small molecules become plastic?',
    ) },
    { slug: 'air-and-water', title: 'Air and water', lessons: planned(
      'What is air made of?', 'How is dirty water made safe?', 'What makes water hard?',
    ) },
  ],
}
