import type { Component } from 'vue'
import type { PanelName } from '../stops'
import AnswersPanel from './AnswersPanel.vue'
import CluesPanel from './CluesPanel.vue'
import ComparePanel from './ComparePanel.vue'
import CreditsPanel from './CreditsPanel.vue'
import DecidePanel from './DecidePanel.vue'
import FavouritesPanel from './FavouritesPanel.vue'
import FixAllPanel from './FixAllPanel.vue'
import GapPanel from './GapPanel.vue'
import LabelPanel from './LabelPanel.vue'
import LayerBoxes from './LayerBoxes.vue'
import MultiplyPanel from './MultiplyPanel.vue'
import PercentagesPanel from './PercentagesPanel.vue'
import PickNeuronPanel from './PickNeuronPanel.vue'
import PixelPanel from './PixelPanel.vue'
import PracticePanel from './PracticePanel.vue'
import SumPanel from './SumPanel.vue'
import TestWeightPanel from './TestWeightPanel.vue'
import TotalPanel from './TotalPanel.vue'
import TrainedNeuronPanel from './TrainedNeuronPanel.vue'
import WeightsPanel from './WeightsPanel.vue'

export const panels: Record<PanelName, Component> = {
  credits: CreditsPanel,
  pixel: PixelPanel,
  weights: WeightsPanel,
  multiply: MultiplyPanel,
  total: TotalPanel,
  decide: DecidePanel,
  pickNeuron: PickNeuronPanel,
  layerOutput: LayerBoxes,
  secondLayerSum: SumPanel,
  answerSum: SumPanel,
  percentages: PercentagesPanel,
  label: LabelPanel,
  gap: GapPanel,
  testWeight: TestWeightPanel,
  fixAll: FixAllPanel,
  practice: PracticePanel,
  trainedNeuron: TrainedNeuronPanel,
  clues: CluesPanel,
  favourites: FavouritesPanel,
  compare: ComparePanel,
  answers: AnswersPanel,
}
