import {
  BLOCKS,
  gridLines,
  type IsoBox,
  PLATFORM,
  projectToSvg,
  SCREEN,
  SCREEN_LINES,
  type Tone,
} from './isoGeometry'
import { DEFAULT_SUN, SUN_RADIUS, sunScreen } from './sun'
import { SVG_HEIGHT, SVG_WIDTH } from './view'

type Props = {
  label: string
  zoom?: number
  sun?: number
  rise?: number
}

type Point3 = readonly [number, number, number]

type Material = Tone | 'platform'

const points = (corners: readonly Point3[]) =>
  corners
    .map(([a, b, h]) =>
      projectToSvg(a, b, h)
        .map((value) => value.toFixed(1))
        .join(','),
    )
    .join(' ')

const faces = ({ a, b, h }: IsoBox) => ({
  left: points([
    [a[0], b[0], h[0]],
    [a[0], b[1], h[0]],
    [a[0], b[1], h[1]],
    [a[0], b[0], h[1]],
  ]),
  right: points([
    [a[0], b[0], h[0]],
    [a[1], b[0], h[0]],
    [a[1], b[0], h[1]],
    [a[0], b[0], h[1]],
  ]),
  top: points([
    [a[0], b[0], h[1]],
    [a[1], b[0], h[1]],
    [a[1], b[1], h[1]],
    [a[0], b[1], h[1]],
  ]),
})

const Box = ({ box, material, base }: { box: IsoBox; material: Material; base?: boolean }) => {
  const face = faces(box)
  return (
    <g className={base ? 'iso-box iso-box--platform' : 'iso-box'}>
      <polygon points={face.left} className={`iso-fill-${material}-left`} />
      <polygon points={face.right} className={`iso-fill-${material}-right`} />
      <polygon points={face.top} className={`iso-fill-${material}-top`} />
    </g>
  )
}

const screenPolygon = (a: readonly [number, number], h: readonly [number, number]) =>
  points([
    [a[0], SCREEN.b, h[0]],
    [a[1], SCREEN.b, h[0]],
    [a[1], SCREEN.b, h[1]],
    [a[0], SCREEN.b, h[1]],
  ])

const IsoFallback = ({ label, zoom = 1, sun = DEFAULT_SUN, rise = 1 }: Props) => {
  const scale = Math.min(1.5, Math.max(1, zoom))
  const width = SVG_WIDTH / scale
  const height = SVG_HEIGHT / scale
  const viewBox = [(SVG_WIDTH - width) / 2, (SVG_HEIGHT - height) / 2, width, height]
    .map((value) => +value.toFixed(1))
    .join(' ')
  const [sunX, sunY] = sunScreen(sun, rise)

  return (
    <svg viewBox={viewBox} role="img" aria-label={label} className="iso-svg">
      <circle className="iso-sun" cx={sunX} cy={sunY} r={SUN_RADIUS} />
      <Box box={PLATFORM} material="platform" base />
      <g className="iso-grid">
        {gridLines().map(([from, to]) => {
          const [x1, y1] = projectToSvg(...from)
          const [x2, y2] = projectToSvg(...to)
          return <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />
        })}
      </g>
      {BLOCKS.map((block) => (
        <g key={block.id}>
          <Box box={block} material={block.tone} />
          {block.id === 'monitor' && (
            <>
              <polygon className="iso-screen" points={screenPolygon(SCREEN.a, SCREEN.h)} />
              {SCREEN_LINES.map((line) => (
                <polygon
                  key={line.h[0]}
                  className="iso-screen-line"
                  points={screenPolygon(line.a, line.h)}
                />
              ))}
            </>
          )}
        </g>
      ))}
    </svg>
  )
}

export default IsoFallback
