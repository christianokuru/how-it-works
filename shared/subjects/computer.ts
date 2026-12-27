import type { Subject } from '../types'
import { planned } from './planned'

export const computer: Subject = {
  slug: 'computer',
  title: 'Computer',
  summary: 'AI, networks, how machines think',
  icon: 'i-lucide-cpu',
  topics: [
    {
      slug: 'artificial-intelligence',
      title: 'Artificial intelligence',
      demo: 'neural-network',
      lessons: [
        { status: 'ready', slug: 'how-a-neural-network-works', title: 'How does a neural network work?', summary: 'Follow a drawing of a 3 through a real network, fix its mistakes yourself, then teach it your own handwriting.', access: 'free', sim: 'neural-network' },
        { status: 'planned', title: 'How does data become numbers?', summary: 'See how pictures, sound and words turn into something a computer can add up.' },
        { status: 'planned', title: 'How does an activation function work?', summary: 'Watch a neuron decide whether to fire, and see what breaks without that decision.' },
        { status: 'planned', title: 'How does a network measure its mistakes?', summary: 'Compare loss functions on the same network and see why the choice matters.' },
        { status: 'planned', title: 'How does backpropagation work?', summary: 'Follow one mistake back through every layer until each weight knows which way to move.' },
        { status: 'planned', title: 'How does gradient descent work?', summary: 'Take steps that are too small, too big and just right, and watch what happens.' },
        { status: 'planned', title: 'How does training go wrong?', summary: 'Break a network on purpose, then find out why it failed.' },
        { status: 'planned', title: 'How does a network see images?', summary: 'Slide a small window over a photo and watch edges turn into shapes.' },
        { status: 'planned', title: 'How does attention work?', summary: 'See words look back at each other to work out what a sentence means.' },
        { status: 'planned', title: 'How is an LLM pretrained?', summary: 'Train a tiny language model on your own device and watch nonsense turn into sentences.' },
        { status: 'planned', title: 'How does a trained model become an app?', summary: 'Take a finished network from training to something people can use.' },
      ],
    },
    { slug: 'numbers-and-logic', title: 'Numbers and logic', lessons: planned(
      'How does a computer count with only 0 and 1?', 'How does a logic gate decide?', 'How do logic gates add two numbers?', 'How does a computer store a letter or a photo?',
    ) },
    { slug: 'inside-a-computer', title: 'Inside a computer', lessons: planned(
      'How does a processor follow instructions?', 'How does memory remember?', 'How does an operating system run many apps at once?', 'How does a touch screen feel your finger?',
    ) },
    { slug: 'networks-and-the-internet', title: 'Networks and the internet', lessons: planned(
      'How does a message cross the internet?', 'How does a website reach your phone?', 'How does Wi-Fi carry data through the air?', 'How does encryption keep a secret?',
    ) },
    { slug: 'programming', title: 'Programming', lessons: planned(
      'How does a program make decisions?', 'How does a loop work?', 'How does a computer sort a list?', 'How does code become something a computer can run?',
    ) },
  ],
}
