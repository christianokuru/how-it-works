import type { Component } from 'vue'
import type { PanelName } from '../stops'
import ArrowsPanel from './ArrowsPanel.vue'
import BatteryPanel from './BatteryPanel.vue'
import CellsPanel from './CellsPanel.vue'
import ChangesPanel from './ChangesPanel.vue'
import CountPanel from './CountPanel.vue'
import FollowPanel from './FollowPanel.vue'
import HeatPanel from './HeatPanel.vue'
import MetersPanel from './MetersPanel.vue'
import MovingPanel from './MovingPanel.vue'
import PlacesPanel from './PlacesPanel.vue'
import PushPanel from './PushPanel.vue'
import ReplayPanel from './ReplayPanel.vue'
import SocketPanel from './SocketPanel.vue'
import SpeedPanel from './SpeedPanel.vue'
import SwitchPanel from './SwitchPanel.vue'

export const panels: Record<PanelName, Component> = {
  switch: SwitchPanel,
  heat: HeatPanel,
  follow: FollowPanel,
  moving: MovingPanel,
  battery: BatteryPanel,
  push: PushPanel,
  speed: SpeedPanel,
  replay: ReplayPanel,
  count: CountPanel,
  meters: MetersPanel,
  places: PlacesPanel,
  cells: CellsPanel,
  arrows: ArrowsPanel,
  changes: ChangesPanel,
  socket: SocketPanel,
}
