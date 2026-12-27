/** Numbers with their units, the way this lesson writes them. */
/** Two figures are enough, however small a force is: 0.021 N, 0.000000028 N. */
export function newtons(force: number) {
  const size = Math.abs(force)
  const digits = size >= 0.1 ? 2 : Math.max(3, 1 - Math.floor(Math.log10(size || 1)))
  return `${size.toFixed(Math.min(11, digits))} N`
}
export const centimetres = (millimetres: number) => `${(millimetres / 10).toFixed(1)} cm`
export const microteslas = (field: number) => `${Math.round(field * 1e6).toLocaleString('en-GB')} µT`
