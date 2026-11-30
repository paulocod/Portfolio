export const IDLE_DEG_PER_S = 360 / 12

export const HOVER_DEG_PER_S = 360 / 3

export const STATIC_ANGLE = 35

const SIZE = 96

const CENTER = SIZE / 2

const SCALE = 21

const TILT = (28 * Math.PI) / 180

const SMOOTHING_S = 0.35

type Vertex = readonly [number, number, number]

const VERTICES: readonly Vertex[] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
]

const EDGES: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
]

const project = ([x, y, z]: Vertex, angle: number): [number, number] => {
  const yaw = (angle * Math.PI) / 180
  const rx = x * Math.cos(yaw) + z * Math.sin(yaw)
  const rz = -x * Math.sin(yaw) + z * Math.cos(yaw)
  const ry = y * Math.cos(TILT) - rz * Math.sin(TILT)
  return [CENTER + rx * SCALE, CENTER + ry * SCALE]
}

export const edgesPath = (angle: number): string => {
  const points = VERTICES.map((vertex) => project(vertex, angle))
  return EDGES.map(([from, to]) => {
    const [x1, y1] = points[from]
    const [x2, y2] = points[to]
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`
  }).join('')
}

export const advanceAngle = (angle: number, degPerS: number, seconds: number) =>
  (angle + degPerS * seconds) % 360

export const stepSpeed = (current: number, target: number, seconds: number) =>
  current + (target - current) * (1 - Math.exp(-seconds / SMOOTHING_S))
