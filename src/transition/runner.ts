export type TransitionSteps = {
  begin?: () => void
  enter: () => Promise<void>
  navigate: () => Promise<void>
  exit: () => Promise<void>
  scrollToTop: () => void
  focusMain: () => void
  onBusy?: (busy: boolean) => void
}

export const createTransitionRunner = (steps: TransitionSteps) => {
  let busy = false

  const setBusy = (value: boolean) => {
    busy = value
    steps.onBusy?.(value)
  }

  return {
    isBusy: () => busy,
    async run(): Promise<boolean> {
      if (busy) return false
      setBusy(true)
      let arrived = false
      try {
        steps.begin?.()
        await steps.enter()
        await steps.navigate()
        steps.scrollToTop()
        arrived = true
      } catch {
        arrived = false
      }
      try {
        await steps.exit()
      } catch {
        arrived = false
      }
      setBusy(false)
      if (arrived) steps.focusMain()
      return arrived
    },
  }
}
