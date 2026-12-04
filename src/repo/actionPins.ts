import { parse } from 'yaml'

type WorkflowFile = {
  jobs?: Record<string, { uses?: string; steps?: { uses?: string }[] }>
}

const FULL_SHA = /@[0-9a-f]{40}$/
const OFFICIAL = /^actions\//

const isLocalOrImage = (use: string): boolean => use.startsWith('./') || use.startsWith('docker://')

export const thirdPartyActionsByTag = (source: string): string[] => {
  const workflow = parse(source) as WorkflowFile | null
  const uses = Object.values(workflow?.jobs ?? {}).flatMap((job) => [
    job.uses,
    ...(job.steps ?? []).map((step) => step.uses),
  ])
  return uses
    .filter((use): use is string => typeof use === 'string')
    .filter((use) => !isLocalOrImage(use) && !OFFICIAL.test(use) && !FULL_SHA.test(use))
}
