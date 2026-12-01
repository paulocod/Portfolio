'use client'

import { Edges, Line } from '@react-three/drei'
import { Canvas, invalidate, useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useEffect, useMemo, useRef } from 'react'
import { Color, type Group, type Mesh, MeshBasicMaterial, Vector3 } from 'three'
import { createQualityGovernor, type QualityLevel } from '../motion/governor'
import { useMedia, useReducedMotion } from '../motion/hooks'
import { pointerMotionEnabled } from '../motion/pointerMotion'
import { createFrameSampler } from './frameStats'
import { INTRO_DONE, INTRO_MS, introAt } from './intro'
import {
  BLOCKS,
  boxToWorld,
  gridLines,
  type IsoBox,
  PLATFORM,
  PLATFORM_CENTER,
  projectToSvg,
  SCREEN,
  SCREEN_LINES,
  toWorld,
  type Vec3,
} from './isoGeometry'
import {
  isSettled,
  isStageVisible,
  type Orbit,
  pointerToOrbit,
  stepOrbit,
  withScroll,
} from './orbit'
import { type FaceTones, readSceneColors, type SceneColors } from './sceneColors'
import { SUN_RADIUS, sunScreen } from './sun'
import type { LivePlan, SceneStats } from './types'
import { dprFor, fitZoom, SVG_HEIGHT, SVG_WIDTH, WORLD_PER_SVG_PX } from './view'

export type IsoCanvasProps = {
  plan: LivePlan
  intro: boolean
  zoom: number
  sun: number
  rise: number
  scroll: number
  onAppear: (appear: number) => void
  onStats?: (stats: SceneStats) => void
}

type LiveProps = { zoom: number; sun: number; rise: number; scroll: number }

const BASE_AZIMUTH = Math.PI / 4
const BASE_ELEVATION = Math.atan(1 / Math.SQRT2)
const CAMERA_DISTANCE = 20
const SUN_DEPTH = 2.2
const SURFACE_OFFSET = 0.003
const STATS_INTERVAL_MS = 300
const DASH = 2 * WORLD_PER_SVG_PX
const GAP = 6 * WORLD_PER_SVG_PX
const REST: Orbit = { yaw: 0, pitch: 0, lift: 0 }

const viewDirection = (orbit: Orbit, out = new Vector3()) => {
  const azimuth = BASE_AZIMUTH + orbit.yaw
  const elevation = BASE_ELEVATION - orbit.pitch
  return out.set(
    Math.cos(elevation) * Math.sin(azimuth),
    Math.sin(elevation),
    Math.cos(elevation) * Math.cos(azimuth),
  )
}

const RIGHT = new Vector3(1, 0, -1).normalize()
const UP = new Vector3(-1, 2, -1).normalize()
const VIEW = viewDirection(REST)
const [ORIGIN_X, ORIGIN_Y] = projectToSvg(PLATFORM_CENTER[0], PLATFORM_CENTER[1], 0)

const svgToWorld = (x: number, y: number, depth: number, out = new Vector3()) =>
  out
    .set(0, 0, 0)
    .addScaledVector(RIGHT, (x - ORIGIN_X) * WORLD_PER_SVG_PX)
    .addScaledVector(UP, (ORIGIN_Y - y) * WORLD_PER_SVG_PX)
    .addScaledVector(VIEW, -depth)

const TARGET = svgToWorld(SVG_WIDTH / 2, SVG_HEIGHT / 2, 0)

const faceMaterials = (tones: FaceTones) => {
  const make = (color: string) =>
    new MeshBasicMaterial({
      color,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    })
  return [
    make(tones.right),
    make(tones.top),
    make(tones.top),
    make(tones.top),
    make(tones.left),
    make(tones.top),
  ]
}

const useDisposable = <T extends { dispose: () => void }>(items: T[]) => {
  useEffect(
    () => () => {
      for (const item of items) item.dispose()
    },
    [items],
  )
  return items
}

const IsoBlockMesh = ({
  box,
  tones,
  stroke,
  lineWidth,
}: {
  box: IsoBox
  tones: FaceTones
  stroke: string
  lineWidth: number
}) => {
  const materials = useDisposable(useMemo(() => faceMaterials(tones), [tones]))
  const { position, size } = useMemo(() => boxToWorld(box), [box])
  return (
    <mesh position={position} material={materials}>
      <boxGeometry args={size} />
      <Edges color={stroke} linewidth={lineWidth} />
    </mesh>
  )
}

const screenPlane = (a: readonly [number, number], h: readonly [number, number], lift: number) => {
  const center = toWorld((a[0] + a[1]) / 2, SCREEN.b, (h[0] + h[1]) / 2)
  const position: Vec3 = [center[0] + lift, center[1], center[2]]
  return { position, size: [(a[1] - a[0]) / 100, (h[1] - h[0]) / 100] as [number, number] }
}

const Grid = ({ color }: { color: string }) => {
  const lines = useMemo(
    () =>
      gridLines().map(([from, to]) =>
        [toWorld(...from), toWorld(...to)].map(([x, y, z]) => [x, y + SURFACE_OFFSET, z] as Vec3),
      ),
    [],
  )
  return (
    <>
      {lines.map((points) => (
        <Line
          key={points.join()}
          points={points}
          color={color}
          lineWidth={1}
          dashed
          dashSize={DASH}
          gapSize={GAP}
        />
      ))}
    </>
  )
}

type ContentsProps = {
  plan: LivePlan
  intro: boolean
  colors: SceneColors
  liveRef: RefObject<LiveProps>
  orbitTargetRef: RefObject<Orbit>
  appearRef: RefObject<(appear: number) => void>
  statsRef: RefObject<((stats: SceneStats) => void) | undefined>
}

const Contents = ({
  plan,
  intro,
  colors,
  liveRef,
  orbitTargetRef,
  appearRef,
  statsRef,
}: ContentsProps) => {
  const groupRef = useRef<Group>(null)
  const sunRef = useRef<Mesh>(null)
  const orbitRef = useRef<Orbit>({ ...REST })
  const lastStats = useRef(0)
  const startedAt = useRef<number | null>(null)
  const lastAppear = useRef(-1)
  const setDpr = useThree((state) => state.setDpr)
  const glElement = useThree((state) => state.gl.domElement)

  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault()
      lastAppear.current = 0
      appearRef.current(0)
    }
    const restored = () => {
      lastAppear.current = -1
      invalidate()
    }
    glElement.addEventListener('webglcontextlost', lost)
    glElement.addEventListener('webglcontextrestored', restored)
    return () => {
      glElement.removeEventListener('webglcontextlost', lost)
      glElement.removeEventListener('webglcontextrestored', restored)
    }
  }, [glElement, appearRef])
  const governor = useMemo(() => createQualityGovernor(), [])
  const sampler = useMemo(() => createFrameSampler(), [])
  const levelRef = useRef<QualityLevel>(governor.level())
  const scratch = useMemo(
    () => ({
      direction: new Vector3(),
      position: new Vector3(),
      facing: new Vector3(),
      target: new Vector3(),
    }),
    [],
  )
  const lineOff = useMemo(() => new Color(colors.screenLineOff), [colors])
  const lineOn = useMemo(() => new Color(colors.screenLineOn), [colors])
  const lineMaterial = useDisposable(
    useMemo(() => [new MeshBasicMaterial({ color: colors.screenLineOff })], [colors]),
  )[0]
  const lineWidth = plan === 'full' ? 2 : 1

  useFrame((state, delta) => {
    const frameMs = delta * 1000
    if (sampler.push(frameMs)) {
      governor.push(frameMs)
      const level = governor.level()
      if (level !== levelRef.current) {
        levelRef.current = level
        setDpr(dprFor(plan, level, window.devicePixelRatio))
      }
    }

    const now = performance.now()
    startedAt.current ??= now
    const elapsed = now - startedAt.current
    const progress = intro ? introAt(elapsed) : INTRO_DONE
    if (intro && elapsed < INTRO_MS) invalidate()
    if (progress.appear !== lastAppear.current) {
      lastAppear.current = progress.appear
      appearRef.current(progress.appear)
    }

    const target = withScroll(orbitTargetRef.current, liveRef.current.scroll)
    if (!isSettled(orbitRef.current, target)) {
      orbitRef.current = stepOrbit(orbitRef.current, target)
      invalidate()
    }

    const camera = state.camera
    viewDirection(orbitRef.current, scratch.direction)
    scratch.target.copy(TARGET).addScaledVector(UP, orbitRef.current.lift * WORLD_PER_SVG_PX)
    camera.position.copy(scratch.target).addScaledVector(scratch.direction, CAMERA_DISTANCE)
    camera.up.set(0, 1, 0)
    camera.lookAt(scratch.target)
    camera.zoom = fitZoom(state.size.width, state.size.height, liveRef.current.zoom)
    camera.updateProjectionMatrix()

    const group = groupRef.current
    if (group) {
      group.scale.setScalar(0.94 + 0.06 * progress.appear)
      group.position.y = -0.12 * (1 - progress.appear)
    }
    const sun = sunRef.current
    if (sun) {
      const [x, y] = sunScreen(liveRef.current.sun, progress.rise * liveRef.current.rise)
      svgToWorld(x, y, SUN_DEPTH, scratch.position)
      sun.position.copy(scratch.position)
      sun.lookAt(scratch.facing.copy(scratch.position).add(VIEW))
    }
    lineMaterial.color.copy(lineOff).lerp(lineOn, progress.screen)

    if (statsRef.current && now - lastStats.current > STATS_INTERVAL_MS) {
      lastStats.current = now
      statsRef.current({
        plan,
        medianMs: sampler.median(),
        level: levelRef.current,
        dpr: state.viewport.dpr,
      })
    }
  })

  const screen = screenPlane(SCREEN.a, SCREEN.h, SURFACE_OFFSET)

  return (
    <>
      <mesh ref={sunRef} renderOrder={-1}>
        <circleGeometry args={[SUN_RADIUS * WORLD_PER_SVG_PX, plan === 'full' ? 96 : 48]} />
        <meshBasicMaterial color={colors.sun} />
      </mesh>
      <group ref={groupRef}>
        <IsoBlockMesh
          box={PLATFORM}
          tones={colors.platform}
          stroke={colors.platformStroke}
          lineWidth={1.5}
        />
        {plan === 'full' && <Grid color={colors.platformStroke} />}
        {BLOCKS.map((block) => (
          <IsoBlockMesh
            key={block.id}
            box={block}
            tones={colors.tones[block.tone]}
            stroke={colors.ink}
            lineWidth={lineWidth}
          />
        ))}
        <mesh position={screen.position} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={screen.size} />
          <meshBasicMaterial color={colors.screen} />
          <Edges color={colors.ink} linewidth={lineWidth} />
        </mesh>
        {SCREEN_LINES.map((line) => {
          const plane = screenPlane(line.a, line.h, SURFACE_OFFSET * 2)
          return (
            <mesh
              key={line.h[0]}
              position={plane.position}
              rotation={[0, Math.PI / 2, 0]}
              material={lineMaterial}
            >
              <planeGeometry args={plane.size} />
            </mesh>
          )
        })}
      </group>
    </>
  )
}

const OrbitPointer = ({ target }: { target: RefObject<Orbit> }) => {
  const element = useThree((state) => state.gl.domElement)
  const finePointer = useMedia('(pointer: fine)')
  const reducedMotion = useReducedMotion()
  const enabled = pointerMotionEnabled({ finePointer, reducedMotion })

  useEffect(() => {
    if (!enabled) {
      target.current = { ...REST }
      invalidate()
      return
    }
    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect()
      if (!isStageVisible(rect, window.innerHeight)) return
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const y = ((event.clientY - rect.top) / rect.height) * 2 - 1
      target.current = pointerToOrbit(x, y)
      invalidate()
    }
    const onLeave = () => {
      target.current = { ...REST }
      invalidate()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled, element, target])

  return null
}

const IsoCanvas = ({ plan, intro, zoom, sun, rise, scroll, onAppear, onStats }: IsoCanvasProps) => {
  const liveRef = useRef<LiveProps>({ zoom, sun, rise, scroll })
  const orbitTargetRef = useRef<Orbit>({ ...REST })
  const appearRef = useRef(onAppear)
  const statsRef = useRef(onStats)
  const reducedMotion = useReducedMotion()
  const colors = useMemo(() => readSceneColors(getComputedStyle(document.documentElement)), [])

  useEffect(() => {
    appearRef.current = onAppear
    statsRef.current = onStats
  }, [onAppear, onStats])

  useEffect(() => {
    liveRef.current = { zoom, sun, rise, scroll }
    invalidate()
  }, [zoom, sun, rise, scroll])

  const initialDpr = useMemo(() => dprFor(plan, 'high', window.devicePixelRatio), [plan])

  return (
    <Canvas
      orthographic
      flat
      frameloop="demand"
      dpr={initialDpr}
      gl={{ antialias: plan === 'full', alpha: true }}
      camera={{
        position: [CAMERA_DISTANCE, CAMERA_DISTANCE, CAMERA_DISTANCE],
        zoom: 100,
        near: 0.1,
        far: 100,
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <OrbitPointer target={orbitTargetRef} />
      <Contents
        plan={plan}
        intro={intro && !reducedMotion}
        colors={colors}
        liveRef={liveRef}
        orbitTargetRef={orbitTargetRef}
        appearRef={appearRef}
        statsRef={statsRef}
      />
    </Canvas>
  )
}

export default IsoCanvas
