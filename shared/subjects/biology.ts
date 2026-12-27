import type { Subject } from '../types'
import { planned } from './planned'

export const biology: Subject = {
  slug: 'biology',
  title: 'Biology',
  summary: 'Cells, the body, plants, genes',
  icon: 'i-lucide-dna',
  topics: [
    { slug: 'cells', title: 'Cells', lessons: planned(
      'What is inside a cell?', 'How does a cell make energy?', 'How does water move through a cell?', 'How does one cell become two?',
    ) },
    { slug: 'the-human-body', title: 'The human body', lessons: planned(
      'How does the heart pump blood?', 'How do your lungs take in air?', 'How does food become part of you?', 'How do your kidneys clean blood?', 'How does a nerve send a message?', 'How does a muscle pull?',
    ) },
    { slug: 'plants', title: 'Plants', lessons: planned(
      'How does a leaf make food from light?', 'How does water climb a tree?', 'How does a seed start to grow?', 'How does a flower become a fruit?',
    ) },
    { slug: 'heredity', title: 'Heredity', lessons: planned(
      'How does DNA store information?', 'How do children get their parents’ features?', 'How do blood groups pass on?', 'How does sickle cell pass from parent to child?',
    ) },
    { slug: 'ecology', title: 'Ecology', lessons: planned(
      'How does energy move through a food chain?', 'How does carbon go round and round?', 'What happens when one animal disappears?',
    ) },
    { slug: 'evolution', title: 'Evolution', lessons: planned(
      'How does natural selection work?', 'How does one species become two?', 'How does camouflage come about?',
    ) },
    { slug: 'health-and-disease', title: 'Health and disease', lessons: planned(
      'How does your body fight germs?', 'How does a vaccine teach your body?', 'How does malaria get inside you?',
    ) },
  ],
}
