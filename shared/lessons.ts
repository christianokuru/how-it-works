import type { Lesson } from './types'

/** Every lesson on the site, in the order people should take them. */
export const lessons: Lesson[] = [
  { slug: 'how-a-neural-network-works', title: 'How does a neural network work?', summary: 'Follow a drawing of a 3 through a real network, fix its mistakes yourself, then teach it your own handwriting.', access: 'free', status: 'ready', sim: 'neural-network' },
  { slug: 'how-data-becomes-numbers', title: 'How does data become numbers?', summary: 'See how pictures, sound and words turn into something a computer can add up.', access: 'free', status: 'soon' },
  { slug: 'how-an-activation-function-works', title: 'How does an activation function work?', summary: 'Watch a neuron decide whether to fire, and see what breaks without that decision.', access: 'free', status: 'soon' },
  { slug: 'how-a-loss-function-works', title: 'How does a network measure its mistakes?', summary: 'Compare loss functions on the same network and see why the choice matters.', access: 'free', status: 'soon' },
  { slug: 'how-backpropagation-works', title: 'How does backpropagation work?', summary: 'Follow one mistake back through every layer until each weight knows which way to move.', access: 'free', status: 'soon' },
  { slug: 'how-gradient-descent-works', title: 'How does gradient descent work?', summary: 'Take steps that are too small, too big and just right, and watch what happens.', access: 'free', status: 'soon' },
  { slug: 'how-training-goes-wrong', title: 'How does training go wrong?', summary: 'Break a network on purpose, then find out why it failed.', access: 'free', status: 'soon' },
  { slug: 'how-a-network-sees-images', title: 'How does a network see images?', summary: 'Slide a small window over a photo and watch edges turn into shapes.', access: 'free', status: 'soon' },
  { slug: 'how-attention-works', title: 'How does attention work?', summary: 'See words look back at each other to work out what a sentence means.', access: 'free', status: 'soon' },
  { slug: 'how-an-llm-is-pretrained', title: 'How is an LLM pretrained?', summary: 'Train a tiny language model on your own device and watch nonsense turn into sentences.', access: 'free', status: 'soon' },
  { slug: 'how-a-model-becomes-an-app', title: 'How does a trained model become an app?', summary: 'Take a finished network from training to something people can use.', access: 'free', status: 'soon' },
]

export const findLesson = (slug: string) => lessons.find(lesson => lesson.slug === slug)

/** Lessons that have their own page. Planned ones are only listed. */
export const lessonsWithPages = lessons.filter(lesson => lesson.status !== 'soon')
