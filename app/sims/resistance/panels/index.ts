import type { Component } from 'vue'
import type { PanelName } from '../stops'
import AreaPanel from './AreaPanel.vue'
import BuildPanel from './BuildPanel.vue'
import BumpsPanel from './BumpsPanel.vue'
import CurvePanel from './CurvePanel.vue'
import HeaterPanel from './HeaterPanel.vue'
import HeatPanel from './HeatPanel.vue'
import LengthPanel from './LengthPanel.vue'
import MeasurePanel from './MeasurePanel.vue'
import MetalsPanel from './MetalsPanel.vue'
import MixPanel from './MixPanel.vue'
import PushPanel from './PushPanel.vue'
import SwapPanel from './SwapPanel.vue'

export const panels: Record<PanelName, Component> = {
  swap: SwapPanel,
  bumps: BumpsPanel,
  mix: MixPanel,
  measure: MeasurePanel,
  push: PushPanel,
  length: LengthPanel,
  area: AreaPanel,
  metals: MetalsPanel,
  heat: HeatPanel,
  build: BuildPanel,
  heater: HeaterPanel,
  curve: CurvePanel,
}
