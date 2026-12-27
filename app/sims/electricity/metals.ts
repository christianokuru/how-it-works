/** Measured values of the metals in our electricity lessons. SI units. */
interface MetalFacts {
  name: string
  /** Ohm metres, at 20 °C. */
  resistivity: number
  /** How much more it resists for each degree hotter, as a share of its resistance at 20 °C. */
  heatEffect: number
  /** Metres from one atom to its nearest neighbour. */
  spacing: number
  /** Kilograms. */
  atomMass: number
  /** Kelvin. Says how stiffly the atoms are held in place. */
  debyeTemperature: number
}

export const METALS = {
  copper: { name: 'Copper', resistivity: 1.68e-8, heatEffect: 0.0039, spacing: 2.556e-10, atomMass: 1.0552e-25, debyeTemperature: 315 },
  aluminium: { name: 'Aluminium', resistivity: 2.65e-8, heatEffect: 0.0043, spacing: 2.863e-10, atomMass: 4.4804e-26, debyeTemperature: 394 },
  iron: { name: 'Iron', resistivity: 9.71e-8, heatEffect: 0.0050, spacing: 2.482e-10, atomMass: 9.2733e-26, debyeTemperature: 420 },
  /** 80 parts nickel, 20 parts chromium. Its atoms shake about like nickel's. */
  nichrome: { name: 'Nichrome', resistivity: 1.10e-6, heatEffect: 0.00017, spacing: 2.492e-10, atomMass: 9.7463e-26, debyeTemperature: 375 },
  tungsten: { name: 'Tungsten', resistivity: 5.6e-8, heatEffect: 0.0045, spacing: 2.741e-10, atomMass: 3.0527e-25, debyeTemperature: 310 },
} as const satisfies Record<string, MetalFacts>

export type Metal = keyof typeof METALS

/** Copper's free electrons. */
export const COPPER_ELECTRONS = {
  /** In a cubic metre: one for each atom. */
  density: 8.49e28,
  /** How fast they dart about, with or without a push. */
  speed: 1.57e6,
}

/** The bulb's thin wire, white hot. */
export const HOT_TUNGSTEN = {
  /** Ohm metres, at the bulb's working temperature. */
  resistivity: 7.3e-7,
  /** Share of the heat a perfectly black wire would send out. */
  emissivity: 0.30,
  density: 19_300,
  /** Joules to warm one kilogram by one kelvin. It rises a little as the wire gets hotter. */
  heatCapacity: (temperature: number) => 132 + 0.02 * (temperature - 293),
  /** Its resistance grows with temperature to this power. */
  resistancePower: 1.2,
}
