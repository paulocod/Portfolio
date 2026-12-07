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
}

type Point3 = readonly [number, number, number]

type Material = Tone | 'platform'

const FILL: Record<Material, { left: string; right: string; top: string }> = {
  graphite: {
    left: 'fill-(--iso-graphite-left)',
    right: 'fill-(--iso-graphite-right)',
    top: 'fill-(--iso-graphite-top)',
  },
  orange: {
    left: 'fill-(--iso-orange-left)',
    right: 'fill-(--iso-orange-right)',
    top: 'fill-(--iso-orange-top)',
  },
  offwhite: {
    left: 'fill-(--iso-offwhite-left)',
    right: 'fill-(--iso-offwhite-right)',
    top: 'fill-(--iso-offwhite-top)',
  },
  platform: {
    left: 'fill-(--iso-platform-left)',
    right: 'fill-(--iso-platform-right)',
    top: 'fill-(--iso-platform-top)',
  },
}

const BOX = 'stroke-(--iso-ink) [stroke-linejoin:round] [stroke-width:2]'

const BOX_PLATFORM = 'stroke-(--iso-platform-stroke) [stroke-linejoin:round] [stroke-width:1.5]'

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
    <g
      className={base ? BOX_PLATFORM : BOX}
      data-iso-box={base ? 'platform' : 'block'}
      data-material={material}
    >
      <polygon points={face.left} className={FILL[material].left} data-face="left" />
      <polygon points={face.right} className={FILL[material].right} data-face="right" />
      <polygon points={face.top} className={FILL[material].top} data-face="top" />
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

const IsoFallback = ({ label }: Props) => {
  const [sunX, sunY] = sunScreen(DEFAULT_SUN, 1)

  return (
    <svg
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
      role="img"
      aria-label={label}
      className="block size-full"
    >
      <circle className="fill-(--iso-sun)" data-iso="sun" cx={sunX} cy={sunY} r={SUN_RADIUS} />
      <Box box={PLATFORM} material="platform" base />
      <g
        className="stroke-(--iso-platform-stroke) [stroke-dasharray:2_6] [stroke-width:1]"
        data-iso="grid"
      >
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
              <polygon
                className="fill-(--iso-screen) stroke-(--iso-ink) [stroke-linejoin:round] [stroke-width:2]"
                data-iso="screen"
                points={screenPolygon(SCREEN.a, SCREEN.h)}
              />
              {SCREEN_LINES.map((line) => (
                <polygon
                  key={line.h[0]}
                  className="fill-(--iso-screen-line-on)"
                  data-iso="screen-line"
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
