/** x and y of one spot on the drawing pad. */
export type Spot = readonly [number, number]
export type Stroke = readonly Spot[]

/** The practice digits were made on a 32 x 32 grid, then every 4 x 4 block became one pixel. */
const GRID = 32
const BLOCK = 4
const PIXELS_ACROSS = GRID / BLOCK
/** How tall a digit is on that grid, and how thick its lines are. */
const DIGIT_SIZE = 27.5
const LINE = 4.6
/** Stops a dot from being blown up to a full-size digit. */
const SMALLEST = 40

/** Draws lines through every spot. A single spot becomes a dot. */
export function traceStrokes(pen: CanvasRenderingContext2D, strokes: readonly Stroke[]) {
  pen.lineCap = pen.lineJoin = 'round'
  for (const [first, ...others] of strokes) {
    if (!first) continue
    pen.beginPath()
    pen.moveTo(...first)
    if (!others.length) pen.lineTo(first[0] + 0.1, first[1])
    for (const spot of others) pen.lineTo(...spot)
    pen.stroke()
  }
}

/** Shrinks a drawing to 8 x 8 pixels, the same way the practice digits were made. Nothing leaves the device. */
export function toPixels(strokes: readonly Stroke[]): Float32Array {
  const spots = strokes.flat()
  const across = spots.map(([x]) => x)
  const down = spots.map(([, y]) => y)
  const [left, right] = [Math.min(...across), Math.max(...across)]
  const [top, bottom] = [Math.min(...down), Math.max(...down)]
  const scale = DIGIT_SIZE / Math.max(bottom - top, (right - left) * 1.05, SMALLEST)

  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = GRID
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  pen.translate(GRID / 2, GRID / 2)
  pen.scale(scale, scale)
  pen.translate(-(left + right) / 2, -(top + bottom) / 2)
  pen.lineWidth = LINE / scale
  traceStrokes(pen, strokes)

  const { data } = pen.getImageData(0, 0, GRID, GRID)
  const pixels = new Float32Array(PIXELS_ACROSS ** 2)
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const ink = data[(y * GRID + x) * 4 + 3]! / 255
      pixels[Math.floor(y / BLOCK) * PIXELS_ACROSS + Math.floor(x / BLOCK)]! += ink / 15
    }
  }
  return pixels.map(value => Math.min(1, value))
}
