import { describe, expect, it } from 'vitest'
import { stops } from '../../app/sims/neural-network/stops'
import { writeLesson } from '../../app/sims/neural-network/written'

const { parts } = writeLesson()
const written = parts.flatMap(part => part.stops)
const textOf = (title: string) => written.find(stop => stop.title === title)!.text
const answerTo = (question: string) => written.find(stop => stop.why?.question === question)!.why!.answer

describe('the written lesson', () => {
  it('has every stop, in order', () => {
    expect(written).toHaveLength(23)
    expect(written.map(stop => stop.title)).toEqual(stops.map(stop => stop.title))
    expect(parts.map(part => part.stops.length)).toEqual([8, 5, 5, 5])
  })

  it('answers a "Why?" at every stop after the first seven', () => {
    expect(written.map(stop => Boolean(stop.why))).toEqual(stops.map((_, index) => index >= 7))
  })

  it('tells the numbers of the untrained network', () => {
    expect(textOf('Does it fire?')).toContain('−0.27')
    expect(textOf('All of layer 1 does this')).toContain('27 + 21 = 48')
    expect(textOf('The biggest total is the guess')).toContain('<b>6</b>')
    expect(textOf('How wrong is it?')).toContain('<b>8%</b>')
  })

  it('tells the numbers of the trained network', () => {
    expect(textOf('It spots a bigger clue')).toContain('3, 5 and 7')
    expect(answerTo('Why does neuron 3 matter so much?')).toContain('a big number, 2.53')
  })
})
