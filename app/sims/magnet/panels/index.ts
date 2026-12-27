import type { Component } from 'vue'
import type { PanelName } from '../stops'
import AtomPanel from './AtomPanel.vue'
import CompassPanel from './CompassPanel.vue'
import CutPanel from './CutPanel.vue'
import EarthPanel from './EarthPanel.vue'
import ForcesPanel from './ForcesPanel.vue'
import HeatPanel from './HeatPanel.vue'
import MetalsPanel from './MetalsPanel.vue'
import PatchesPanel from './PatchesPanel.vue'
import PolesPanel from './PolesPanel.vue'
import SlidePanel from './SlidePanel.vue'
import SteelPanel from './SteelPanel.vue'
import TurnPanel from './TurnPanel.vue'
import WakePanel from './WakePanel.vue'

export const panels: Record<PanelName, Component> = {
  slide: SlidePanel,
  metals: MetalsPanel,
  poles: PolesPanel,
  compass: CompassPanel,
  cut: CutPanel,
  atom: AtomPanel,
  patches: PatchesPanel,
  wake: WakePanel,
  turn: TurnPanel,
  forces: ForcesPanel,
  steel: SteelPanel,
  heat: HeatPanel,
  earth: EarthPanel,
}
