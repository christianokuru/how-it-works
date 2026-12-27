import { above, labelLooks } from '../core/labels'
import type { Label } from '../core/labels'
import { driftLabels, endSigns, switchLabel } from '../electricity/labels'
import { BATTERY_AT, BULB_AT, LAMP_AT, TEST_FROM, TEST_METRES, testEnd } from '../electricity/layout'
import { METALS } from '../electricity/metals'
import { fineAmps, volts } from '../electricity/units'
import type { Lab } from './lab'

const { plain: PLAIN, number: NUMBER } = labelLooks
const NAME = 'font-semibold text-highlighted'

const rulerLabels: Label[] = [0, 1, TEST_METRES].map(metres => ({ at: [testEnd(metres), -5, 21], text: metres ? `${metres} m` : '0', look: PLAIN }))

function torchLabels({ look, picture, push, flow, metal, length }: Lab): Label[] {
  const { supply, meterForBulb, test, cells } = picture.value
  const labels: Label[] = [
    switchLabel,
    { at: above(BATTERY_AT, 25), text: supply ? `Power supply: ${volts(push.value)}` : cells.length > 1 ? 'Battery: 3 V' : 'One cell: 1.5 V', look: PLAIN },
    meterForBulb
      ? { at: above(BULB_AT, 16), text: fineAmps(flow.value.current), look: `${NUMBER} text-primary border-primary` }
      : { at: above(LAMP_AT, 22), text: 'Bulb', look: PLAIN },
  ]
  if (!supply) labels.push(...endSigns(cells))
  if (test) {
    const middle = look.value.between ? (TEST_FROM + testEnd(length.value)) / 2 : 0
    labels.push({ at: [middle, 11, 0], text: METALS[metal.value].name, look: NAME })
  }
  if (test?.between) labels.push(...rulerLabels)
  return labels
}

/** Every piece of text in the 3D picture. */
export function sceneLabels(lab: Lab): Label[] {
  if (lab.view.value === 'torch') return torchLabels(lab)
  if (lab.view.value === 'ride') return []
  const { wireRadius } = lab.crowd.value
  const metal: Label = { at: [0, wireRadius + 0.6, 0], text: METALS[lab.picture.value.metal].name, look: NAME }
  return [metal, ...driftLabels(wireRadius, true)]
}
