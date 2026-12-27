/** The guided lesson: what each stop says and shows. The words were tested with beginners, so change them with care. */
import { adds, decimal, percent, signColour, takesAway } from '../core/text'
import { byEffect, favouriteDigits, firingIn, firstToSecond, partsOfSelected } from './facts'
import { SECOND_NEURON } from './lab'
import type { Lab, Look } from './lab'
import type { Selection } from './layout'

export type PanelName
  = | 'credits' | 'pixel' | 'weights' | 'multiply' | 'total' | 'decide' | 'pickNeuron' | 'layerOutput'
    | 'secondLayerSum' | 'answerSum' | 'percentages' | 'label' | 'gap' | 'testWeight' | 'fixAll'
    | 'practice' | 'trainedNeuron' | 'clues' | 'favourites' | 'compare' | 'answers'

export interface Stop {
  title: string
  text: (lab: Lab) => string
  look: Look
  panel?: PanelName
  /** Words on the button that leads to the next stop. */
  next?: string
  why?: (lab: Lab) => { question: string, answer: string }
  /** What can be tapped in the picture. */
  tap?: 'pixel' | 'neuron'
  /** Tells the visitor what to tap. */
  tip?: string
  /** Pulls the eye to something that can be tapped. */
  ring?: boolean
  /** Marks the right answer in the picture. */
  marksLabel?: boolean
  /** Starts playing the training by itself. */
  plays?: boolean
}

/** The answer neuron for the digit 3. */
const ANSWER_3: Selection = { layer: 2, neuron: 3 }

/** The first bright pixel below the top rows, so it sits in the middle of the picture. */
const brightPixel = ({ image }: Lab) => image.value.findIndex((brightness, pixel) => pixel > 23 && brightness > 0.8)
const strongestInput = (lab: Lab) => byEffect(partsOfSelected(lab))[0]!.from

export const stops: readonly Stop[] = [
  {
    title: 'This is a real neural network',
    text: () => 'Each ball is a <b>neuron</b>. Each line is a <b>connection</b>. There are 48 neurons in layer 1 and 32 in layer 2, so 80 in total. Its job is to read handwritten digits, but it hasn’t learned how yet.',
    look: { view: 'system', focus: 'all', signal: [-1, -1] },
    panel: 'credits',
    next: 'Go in',
  },
  {
    title: 'The picture is made of pixels',
    text: () => 'A digital picture is made of tiny squares called <b>pixels</b>. This one has 64. The network doesn’t see a 3. It only gets a number for how bright each pixel is.',
    look: { view: 'pixels', focus: 'pixels', signal: [-1, 0], input: brightPixel },
    panel: 'pixel',
    tap: 'pixel',
    tip: 'Tap any pixel to see its number',
  },
  {
    title: 'The numbers go in',
    text: () => 'Each pixel sends its number to every neuron in layer 1.<br>64 pixels × 48 neurons = 3,072 connections.<br>Layer 2 waits. It gets its numbers from layer 1, not from the pixels.',
    look: { view: 'layer', focus: 'layer', signal: [0, 1.3], tint: 'neutral' },
  },
  {
    title: 'Go inside one neuron',
    text: () => 'Let’s follow just one. It receives all 64 numbers. Then it makes one decision: send a signal on, or stay quiet. Sending a signal is called <b>firing</b>.',
    look: { view: 'neuron', focus: 'neuron', signal: [1.3, 1.3], tint: 'neutral' },
  },
  {
    title: 'Where weights come from',
    text: () => `Every connection has its own number, called a <b>weight</b>. At first it’s <b>random</b>, like rolling dice. ${adds('Blue')} is above zero (positive). ${takesAway('Red')} is below zero (negative).`,
    look: { view: 'neuron', focus: 'neuron', signal: [-1, -1], tint: 'weights' },
    panel: 'weights',
  },
  {
    title: 'It multiplies',
    text: () => 'The neuron multiplies the pixel’s number by the weight. Try a positive weight and a negative one, or tap any pixel.',
    look: { view: 'neuron', focus: 'connection', signal: [1.3, 1.3], input: strongestInput },
    panel: 'multiply',
    tap: 'pixel',
    ring: true,
    next: 'Go inside',
  },
  {
    title: 'It adds everything up',
    text: () => `Now we’re inside the neuron. It adds up all 64 results. ${adds('Blue')} adds to the total. ${takesAway('Red')} takes away.`,
    look: { view: 'sum', focus: 'sum', signal: [1.3, 1.3], count: 'start' },
    panel: 'total',
  },
  {
    title: 'Does it fire?',
    text: ({ total }) => `The total is <b class="${signColour(total.value)}">${decimal(total.value)}</b>. The rule: above zero, a neuron <b>fires</b> and sends its total on. Below zero, it stays quiet and sends <b>0</b>. What happens here?`,
    look: { view: 'sum', focus: 'sum', signal: [1.3, 1.3], count: 'end' },
    panel: 'decide',
    why: () => ({
      question: 'Why have this rule?',
      answer: 'Without it, a neuron would always pass something on, even when the picture looks nothing like what it wants. Sending 0 is its way of saying “I didn’t find my shape”.<br><br>It also makes extra layers useful. If neurons only multiplied and added, many layers would do no more than one layer could.',
    }),
  },
  {
    title: 'All of layer 1 does this',
    text: (lab) => {
      const firing = firingIn(lab, 1)
      return `All 48 neurons got the same 64 pixels, but each has its own weights, so each got a different total. <b>${firing}</b> were above zero and sent their total. <b>${48 - firing}</b> were below zero and sent 0. ${firing} + ${48 - firing} = 48 numbers.`
    },
    look: { view: 'layer', focus: 'layer', signal: [1.3, 1.3] },
    panel: 'pickNeuron',
    tap: 'neuron',
    next: 'Layer 2',
    why: () => ({
      question: 'Why 48 neurons?',
      answer: 'One neuron can only look for one pattern, because it has only one set of weights. A digit has many parts, like strokes, curves and gaps. So we need many neurons, each looking for something different.<br><br>48 isn’t a magic number. We chose it. More neurons can learn more patterns, but they need more sums and more practice.',
    }),
  },
  {
    title: 'Go up to layer 2',
    text: () => 'This is one of the 32 neurons in layer 2. No line joins it to the picture, so it <b>can’t see the pixels</b>. Its 48 connections come from layer 1. The only thing it receives is the 48 numbers you just saw:',
    look: { view: 'neuron', focus: 'neuron', signal: [1.3, 2], selected: SECOND_NEURON },
    panel: 'layerOutput',
    why: () => ({
      question: 'Why can’t it see the picture?',
      answer: 'Because layer 1 has already read it. If layer 2 looked at the pixels again, it would find the same kind of small patterns.<br><br>Instead it starts from what layer 1 found. That lets it ask a harder question: not “is this pixel bright?”, but “which patterns were found together?”',
    }),
  },
  {
    title: 'It does the same three steps',
    text: () => '<b>1. Multiply</b> each number by its own weight.<br><b>2. Add</b> all 48 results.<br><b>3. Decide:</b> above zero, send the total. Below zero, send 0.',
    look: { view: 'neuron', focus: 'neuron', signal: [1.3, 2.3], selected: SECOND_NEURON },
    panel: 'secondLayerSum',
    next: 'Answers',
    why: () => ({
      question: 'Why does a quiet neuron add nothing?',
      answer: 'Look at neuron 3, the one we went inside. It sent 0. Whatever its weight is, 0 × that weight = 0. So it’s still connected, but it has no say for this picture.<br><br>That’s useful. A different digit makes different neurons fire, so layer 2 receives a different set of 48 numbers. That difference is how it can tell pictures apart.',
    }),
  },
  {
    title: 'The 10 answers',
    text: () => 'At the top there’s one neuron for each digit, 0 to 9. This is the one for <b>3</b>. <br><b>1. Receive:</b> each of layer 2’s 32 neurons sends it one number: its total if it fired, or 0 if it stayed quiet.<br><b>2. Multiply:</b> each number by the weight on its line into 3.<br><b>3. Add</b> all 32 results. That’s 3’s total, its vote for “this is a 3”.',
    look: { view: 'neuron', focus: 'neuron', signal: [2.3, 3.4], selected: ANSWER_3 },
    panel: 'answerSum',
    why: () => ({
      question: 'Why doesn’t an answer stay quiet?',
      answer: 'Answer neurons skip the “decide” step. They keep their total even when it’s below zero.<br><br>That’s because we need to compare all ten. If every total below zero became 0, a digit that’s a bit unlikely would look the same as one that’s nearly impossible.',
    }),
  },
  {
    title: 'The biggest total is the guess',
    text: ({ guess }) => `All 10 answers now have a total. The totals are turned into percentages that add up to 100%. The network’s guess is simply the biggest one: <b>${guess.value}</b>.`,
    look: { view: 'system', focus: 'all', signal: [0, 3.4] },
    panel: 'percentages',
    why: ({ guess }) => ({
      question: `Does it know what a ${guess.value} is?`,
      answer: `No. It didn’t look at the picture and think “${guess.value}”. That answer neuron just happened to get the biggest total, because the weights are still random.<br><br>Every guess works this way, even after training: multiply, add, and see which answer is highest. Training only changes <b>which answer ends up highest</b>.`,
    }),
  },
  {
    title: 'Who says it’s wrong?',
    text: () => 'The network can’t tell. <b>People</b> can. Before training, people looked at every practice drawing and wrote down the right digit. That’s called a <b>label</b>. So the computer just compares the two:',
    look: { view: 'system', focus: 'all', signal: [3.4, 3.4] },
    panel: 'label',
    marksLabel: true,
    why: () => ({
      question: 'Why can’t it tell by itself?',
      answer: 'It only does sums. Nothing inside it knows what a 3 looks like, or that “3” is even a number.<br><br>We decided that the fourth answer neuron stands for 3, and we wrote the labels. The labels are its teacher. Without them it could never find out that it was wrong, so it could never improve.',
    }),
  },
  {
    title: 'How wrong is it?',
    text: ({ chances }) => `The label says 3, so 3 should get 100% and every other digit 0%. It gave 3 only <b>${percent(chances.value[3]!)}</b>. That gap is its <b>mistake</b>. Training has one goal: push 3’s percentage up.`,
    look: { view: 'system', focus: 'all', signal: [3.4, 3.4] },
    panel: 'gap',
    marksLabel: true,
    why: () => ({
      question: 'Why measure it? Isn’t “wrong” enough?',
      answer: 'Say a small change moves 3 from 8% to 9%. The guess is still wrong, so “right or wrong” would say nothing changed. But the number says it got a little better.<br><br>That’s how it can improve in tiny steps: anything that makes the mistake smaller is a step the right way.<br><br>This measurement is called the <b>loss</b>.',
    }),
  },
  {
    title: 'Which weights are to blame?',
    text: ({ selected }) => `Only the weights can change. So ask each one: “if you go up a little, does 3’s percentage go up or down?” Test this one. It joins a layer 2 neuron to the answer <b>${selected.value.neuron}</b>.`,
    look: { view: 'neuron', focus: 'connection', signal: [3.4, 3.4], selected: ANSWER_3, input: lab => lab.busiestNeuron() },
    panel: 'testWeight',
    marksLabel: true,
    why: () => ({
      question: 'Does it test all 4,928 like this?',
      answer: 'That would work, but it would be slow. There’s a shortcut.<br><br>The computer starts at the answers, where the mistake is, and works back down through the layers. At each connection it works out how much that weight added to the mistake. One trip down gives every weight its direction, up or down.<br><br>It’s called <b>backpropagation</b>, and it gives the same directions as your test.',
    }),
  },
  {
    title: 'Fix them all, a little',
    text: () => 'Weights that help 3 go up. Weights that hurt it go down. Each tap moves all of them a tiny bit, starting from the answers and going back down (gold). Tap until it says 3.',
    look: { view: 'system', focus: 'all', signal: [3.4, 3.4] },
    panel: 'fixAll',
    marksLabel: true,
    why: () => ({
      question: 'What made it say 3?',
      answer: 'Nobody told it what a 3 looks like. Each tap made 3’s total a little bigger and the other totals a little smaller. After a few taps, 3 had the biggest total, and the biggest total is the guess.<br><br>That’s all “learning” means here: <b>moving weights until the right answer gets the highest total</b>.<br><br>But it only ever saw this one drawing. So it learned to say 3 to almost everything.',
    }),
  },
  {
    title: 'Now practise on 1,000 drawings',
    text: () => 'So it needs all ten digits, in many people’s handwriting, each with a label. The loop is the one you just did: <b>guess, check the label, move every weight a little</b>. It did that 1,200 times. Press play.',
    look: { view: 'system', focus: 'all', signal: [3.4, 3.4] },
    panel: 'practice',
    plays: true,
    why: () => ({
      question: 'Why can it then read new handwriting?',
      answer: 'Every drawing pulls the weights its own way. A change that helps only one drawing gets undone by the others. A change that helps most 3s gets repeated again and again.<br><br>So what’s left in the weights is what 3s have <b>in common</b>, like a stroke across the top. A new 3 has that too, even in handwriting it has never seen.',
    }),
  },
  {
    title: 'The same neuron, after training',
    text: () => `Back to our layer 1 neuron. Its weights now form a pattern. Top row ${adds('blue')}: bright pixels there add. Below it, ${takesAway('red')}: they take away. So it fires for a stroke across the top.`,
    look: { view: 'neuron', focus: 'neuron', signal: [1.3, 1.3], trained: true },
    panel: 'trainedNeuron',
    next: 'Layer 2',
    why: () => ({
      question: 'Why did it choose the top row?',
      answer: 'Nobody told it to. Digits like 3, 5 and 7 usually have a stroke at the top, and digits like 4 and 6 often don’t. So checking the top row helps to separate them.<br><br>Each time a top-row weight went up, the mistakes got a little smaller, so training kept moving it up. The gold weight went from 0.32 to 0.72 that way.',
    }),
  },
  {
    title: 'Layer 2, after training',
    text: () => 'Training changed our layer 2 neuron too. For this 3, these are the layer 1 neurons that change its total the most. Each square shows the pattern that neuron looks for.',
    look: { view: 'neuron', focus: 'neuron', signal: [1.3, 2.3], selected: SECOND_NEURON, trained: true },
    panel: 'clues',
    why: (lab) => {
      const { input, weight, product } = firstToSecond(lab)
      return {
        question: 'Why does neuron 3 matter so much?',
        answer: `Neuron 3 is the one you followed. Two things happened:<br><br><b>It found its shape.</b> This picture has a stroke across the top, so it sent a big number, ${decimal(input)}.<br><b>Layer 2 trusts it.</b> Training gave that connection a big weight, ${decimal(weight)}.<br><br>Big number × big weight = big result, ${decimal(product)}. A strong clue only counts if the next layer cares about it.`,
      }
    },
  },
  {
    title: 'It spots a bigger clue',
    text: (lab) => {
      const [first, second, third] = favouriteDigits(lab)
      return `We showed the network 250 digits it had never seen, and measured how strongly this neuron fired. It’s strongest for <b>${first}, ${second} and ${third}</b>, which usually share a stroke across the top.`
    },
    look: { view: 'neuron', focus: 'neuron', signal: [2.3, 2.3], selected: SECOND_NEURON, trained: true },
    panel: 'favourites',
    why: () => ({
      question: 'Why is this a bigger clue?',
      answer: 'A layer 1 neuron only knows about pixels. This one weighs up 48 patterns at once, so it knows something about the whole digit: “this is probably a 3, a 5 or a 7”.<br><br>It still can’t say which one. That’s fine, because it’s one of 32. The others react to different groups of digits, and only a 3 fits all the clues together.',
    }),
  },
  {
    title: 'How it tells a 3 from a 4',
    text: () => 'Different digits have different bright pixels. So different neurons fire, and the totals change. Switch the picture and watch which total comes out on top.',
    look: { view: 'system', focus: 'all', signal: [0, 3.4], trained: true },
    panel: 'compare',
    next: 'Pull back',
    why: () => ({
      question: 'A 7 has a top stroke too. Why isn’t it a 3?',
      answer: 'You’re right, our neuron fires for both. One clue can be shared by many digits.<br><br>But a 3 also has curves in the middle and at the bottom, and a 7 doesn’t. Other neurons react to that, and their weights take away from 3’s total when things don’t fit.<br><br>So no single clue decides. The answer is whichever total is highest once <b>all</b> the clues are added.',
    }),
  },
  {
    title: 'So how does it know it’s a 3?',
    text: () => '<b>1.</b> People labelled 1,000 drawings.<br><b>2.</b> After every guess, each weight moved a little, to make the right answer’s total higher.<br><b>3.</b> So now, the strokes of a 3 fire the neurons that add to answer 3.<br><b>4.</b> Answer 3 gets the highest total, so it says 3.',
    look: { view: 'system', focus: 'all', signal: [0, 3.4], trained: true },
    panel: 'answers',
    why: () => ({
      question: 'Why is it called deep learning?',
      answer: '“Learning” is what you just did: moving weights until the right answers come out on top.<br><br>“Deep” means many layers. Each one builds on the one below: pixels, then small clues, then bigger clues, then an answer.<br><br>Large language models stack dozens of layers and are far more complex, but they learn with the same loop: guess, check, move the weights.',
    }),
  },
]

export const credits = 'Real handwriting from the UCI Optical Recognition of Handwritten Digits set, by E. Alpaydin and C. Kaynak (CC BY 4.0).'

/** The four parts of the lesson, by the stop each one starts at. */
export const parts = [
  { from: 0, title: 'Part 1: Inside a neuron' },
  { from: 8, title: 'Part 2: Making a guess' },
  { from: 13, title: 'Part 3: Learning from mistakes' },
  { from: 18, title: 'Part 4: How it knows' },
] as const

export const partOf = (stop: number) => parts.findLast(part => part.from <= stop)!
