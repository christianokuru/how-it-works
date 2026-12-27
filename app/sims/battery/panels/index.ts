import type { Component } from 'vue'
import type { PanelName } from '../stops'
import BalancePanel from './BalancePanel.vue'
import ChargePanel from './ChargePanel.vue'
import CopperPanel from './CopperPanel.vue'
import FlatPanel from './FlatPanel.vue'
import IonsPanel from './IonsPanel.vue'
import LayersPanel from './LayersPanel.vue'
import LoadPanel from './LoadPanel.vue'
import MetalsPanel from './MetalsPanel.vue'
import PlateRows from './PlateRows.vue'
import StackPanel from './StackPanel.vue'
import SwitchPanel from './SwitchPanel.vue'
import WallPanel from './WallPanel.vue'
import WirePanel from './WirePanel.vue'
import ZincPanel from './ZincPanel.vue'

export const panels: Record<PanelName, Component> = {
  switch: SwitchPanel,
  ions: IonsPanel,
  zinc: ZincPanel,
  balance: BalancePanel,
  copper: CopperPanel,
  push: PlateRows,
  wire: WirePanel,
  wall: WallPanel,
  metals: MetalsPanel,
  stack: StackPanel,
  load: LoadPanel,
  flat: FlatPanel,
  charge: ChargePanel,
  layers: LayersPanel,
}
