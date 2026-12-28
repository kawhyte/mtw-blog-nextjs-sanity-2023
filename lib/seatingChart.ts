/*
 * Geometry for the homepage seating chart: two rings of seats around a court,
 * one seat per arena. The rings are superellipses (rounded rectangles), and
 * every seat in a ring gets the same share of its length.
 */

export const CHART_WIDTH = 760
export const CHART_HEIGHT = 640

export interface Seat {
  /** SVG path for the seat */
  path: string
  /** Middle of the seat, for its number */
  x: number
  y: number
}

interface Ring {
  inner: [number, number]
  outer: [number, number]
}

const INNER_RING: Ring = { inner: [205, 150], outer: [283, 226] }
const OUTER_RING: Ring = { inner: [289, 232], outer: [374, 314] }
/** Share of the seats in the inner ring, so seats are about equally wide */
const INNER_SHARE = 17 / 39
const SQUARENESS = 3.4
const STEPS = 720
const TOP = -Math.PI / 2

const pointAt = (angle: number, [rx, ry]: [number, number]) => {
  const along = (trig: number, radius: number) =>
    radius * Math.abs(trig) ** (2 / SQUARENESS) * Math.sign(trig)
  return [
    CHART_WIDTH / 2 + along(Math.cos(angle), rx),
    CHART_HEIGHT / 2 + along(Math.sin(angle), ry),
  ]
}

function ringSeats(count: number, { inner, outer }: Ring): Seat[] {
  const middle: [number, number] = [
    (inner[0] + outer[0]) / 2,
    (inner[1] + outer[1]) / 2,
  ]
  // Distance walked around the ring at each step, clockwise from the top
  const lengths = [0]
  let [px, py] = pointAt(TOP, middle)
  for (let i = 1; i <= STEPS; i++) {
    const [x, y] = pointAt(TOP + (2 * Math.PI * i) / STEPS, middle)
    lengths.push(lengths[i - 1] + Math.hypot(x - px, y - py))
    ;[px, py] = [x, y]
  }
  const angleAt = (share: number) => {
    const target = share * lengths[STEPS]
    const step = lengths.findIndex((length) => length >= target - 1e-6)
    return TOP + (2 * Math.PI * step) / STEPS
  }

  return Array.from({ length: count }, (_, i) => {
    const from = angleAt(i / count)
    const to = angleAt((i + 1) / count)
    const angles = Array.from(
      { length: 11 },
      (_, step) => from + ((to - from) * step) / 10,
    )
    const points = [
      ...angles.map((angle) => pointAt(angle, outer)),
      ...angles.reverse().map((angle) => pointAt(angle, inner)),
    ]
    const [x, y] = pointAt(angleAt((i + 0.5) / count), middle)
    return {
      path: `M${points
        .map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`)
        .join('L')}Z`,
      x: Math.round(x),
      y: Math.round(y),
    }
  })
}

/** Seats in rank order: the first ones are courtside, clockwise from the top */
export function seatingChart(count: number): Seat[] {
  const courtside = Math.round(count * INNER_SHARE)
  return [
    ...ringSeats(courtside, INNER_RING),
    ...ringSeats(count - courtside, OUTER_RING),
  ]
}
