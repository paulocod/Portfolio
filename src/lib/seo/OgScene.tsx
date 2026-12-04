import {
  BLOCKS,
  gridLines,
  type IsoBox,
  PLATFORM,
  projectToSvg,
  type Range,
  SCREEN,
  SCREEN_LINES,
} from '@/lib/scene/isoGeometry'
import type { FaceTones, SceneColors } from '@/lib/scene/sceneColors'
import { DEFAULT_SUN, SUN_RADIUS, sunScreen } from '@/lib/scene/sun'
import { SVG_HEIGHT, SVG_WIDTH } from '@/lib/scene/view'

type Point3 = readonly [number, number, number]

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

const screen = (a: Range, h: Range) =>
  points([
    [a[0], SCREEN.b, h[0]],
    [a[1], SCREEN.b, h[0]],
    [a[1], SCREEN.b, h[1]],
    [a[0], SCREEN.b, h[1]],
  ])

type BoxProps = { box: IsoBox; tones: FaceTones; stroke: string; strokeWidth: number }

const box3d = ({ box, tones, stroke, strokeWidth }: BoxProps) => {
  const face = faces(box)
  return (
    <g stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round">
      <polygon points={face.left} fill={tones.left} />
      <polygon points={face.right} fill={tones.right} />
      <polygon points={face.top} fill={tones.top} />
    </g>
  )
}

const OgScene = ({ colors, width }: { colors: SceneColors; width: number }) => {
  const [sunX, sunY] = sunScreen(DEFAULT_SUN, 1)
  return (
    <svg
      aria-hidden="true"
      width={width}
      height={(width * SVG_HEIGHT) / SVG_WIDTH}
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
    >
      <circle cx={sunX} cy={sunY} r={SUN_RADIUS} fill={colors.sun} />
      {box3d({
        box: PLATFORM,
        tones: colors.platform,
        stroke: colors.platformStroke,
        strokeWidth: 1.5,
      })}
      <g stroke={colors.platformStroke} strokeWidth={1} strokeDasharray="2 6">
        {gridLines().map(([from, to]) => {
          const [x1, y1] = projectToSvg(...from)
          const [x2, y2] = projectToSvg(...to)
          return <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />
        })}
      </g>
      {BLOCKS.map((block) => (
        <g key={block.id}>
          {box3d({
            box: block,
            tones: colors.tones[block.tone],
            stroke: colors.ink,
            strokeWidth: 2,
          })}
          {block.id === 'monitor' && (
            <g>
              <polygon
                points={screen(SCREEN.a, SCREEN.h)}
                fill={colors.screen}
                stroke={colors.ink}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {SCREEN_LINES.map((line) => (
                <polygon
                  key={line.h[0]}
                  points={screen(line.a, line.h)}
                  fill={colors.screenLineOn}
                />
              ))}
            </g>
          )}
        </g>
      ))}
    </svg>
  )
}

export default OgScene
