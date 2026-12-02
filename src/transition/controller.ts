import { type CurtainKeyframe, type CurtainStep, curtainPlan } from './curtain'
import {
  type AnchorInfo,
  type ClickLike,
  type Here,
  shouldInterceptClick,
  transitionPath,
} from './intercept'
import { createTransitionRunner } from './runner'

export type OverlayLike = {
  style: { visibility: string; pointerEvents: string; willChange: string }
  animate?: (
    keyframes: CurtainKeyframe[],
    options: { duration: number; easing: string; fill: 'forwards' },
  ) => { finished: Promise<unknown> }
  getAnimations?: () => { cancel: () => void }[]
}

export type CurtainDeps = {
  overlay: OverlayLike
  gate: { wait: (from: string) => Promise<void> }
  router: { push: (target: string) => void; prefetch: (target: string) => void }
  page: { pathname: () => string; scrollToTop: () => void; focusMain: () => void }
  reducedMotion: () => boolean
  nextFrame: () => Promise<void>
}

export const createCurtain = ({
  overlay,
  gate,
  router,
  page,
  reducedMotion,
  nextFrame,
}: CurtainDeps) => {
  let target = ''
  let aborted = false
  let instant = false

  const play = async (step: CurtainStep) => {
    if (!overlay.animate) return
    const animation = overlay.animate(step.keyframes, {
      duration: step.duration,
      easing: step.easing,
      fill: 'forwards',
    })
    await animation.finished
  }

  const runner = createTransitionRunner({
    begin: () => router.prefetch(target),
    enter: async () => {
      if (instant) return
      overlay.style.visibility = 'visible'
      overlay.style.pointerEvents = 'auto'
      overlay.style.willChange = 'clip-path'
      await play(curtainPlan().enter)
    },
    navigate: async () => {
      if (aborted) throw new Error('navegação cancelada')
      const arrived = gate.wait(page.pathname())
      router.push(target)
      await arrived
      await nextFrame()
    },
    scrollToTop: () => {
      if (!target.includes('#')) page.scrollToTop()
    },
    exit: async () => {
      try {
        if (!instant) await play(curtainPlan().exit)
      } finally {
        for (const animation of overlay.getAnimations?.() ?? []) animation.cancel()
        overlay.style.visibility = 'hidden'
        overlay.style.pointerEvents = 'none'
        overlay.style.willChange = ''
      }
    },
    focusMain: () => page.focusMain(),
  })

  return {
    isBusy: runner.isBusy,
    go(to: string): Promise<boolean> {
      if (runner.isBusy()) return Promise.resolve(false)
      target = to
      aborted = false
      instant = reducedMotion()
      return runner.run()
    },
    abort() {
      aborted = true
    },
  }
}

export type ClickEvent = ClickLike & { preventDefault: () => void }

export const createClickHandler = ({
  here,
  curtain,
}: {
  here: () => Here
  curtain: { isBusy: () => boolean; go: (to: string) => Promise<boolean> }
}) => {
  return (event: ClickEvent, anchor: AnchorInfo | null): void => {
    if (!shouldInterceptClick(event) || !anchor) return
    const to = transitionPath(anchor, here())
    if (to === null) return
    event.preventDefault()
    if (curtain.isBusy()) return
    void curtain.go(to)
  }
}
