export const PAGE_WAIT_MS = 1500

type Pending = {
  from: string
  finish: () => void
}

export const createArrivalGate = (timeoutMs: number = PAGE_WAIT_MS) => {
  let pending: Pending | null = null

  return {
    wait(from: string): Promise<void> {
      pending?.finish()
      return new Promise<void>((resolve) => {
        const timer = setTimeout(() => entry.finish(), timeoutMs)
        const entry: Pending = {
          from,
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
      if (pending && pending.from !== pathname) pending.finish()
    },
  }
}
