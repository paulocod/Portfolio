export const PAGE_WAIT_MS = 1500

export const pathnameOf = (target: string): string => target.split(/[?#]/)[0]

type Pending = {
  path: string
  finish: () => void
}

export const createArrivalGate = (timeoutMs: number = PAGE_WAIT_MS) => {
  let pending: Pending | null = null

  return {
    wait(target: string): Promise<void> {
      pending?.finish()
      return new Promise<void>((resolve) => {
        const timer = setTimeout(() => entry.finish(), timeoutMs)
        const entry: Pending = {
          path: pathnameOf(target),
          finish: () => {
            clearTimeout(timer)
            if (pending === entry) pending = null
            resolve()
          },
        }
        pending = entry
      })
    },
    notify(pathname: string): void {
      if (pending && pending.path === pathname) pending.finish()
    },
  }
}
