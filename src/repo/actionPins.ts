import { parse } from 'yaml'

type WorkflowFile = {
  jobs?: Record<string, { uses?: string; steps?: { uses?: string }[] }>
}

const FULL_SHA = /@[0-9a-f]{40}$/
const OFFICIAL_VERSION_TAG = /^actions\/[^@]+@v\d+(\.\d+){0,2}$/
const IMAGE_DIGEST = /^docker:\/\/.+@sha256:[0-9a-f]{64}$/

const isPinned = (use: string): boolean =>
  use.startsWith('./') ||
  FULL_SHA.test(use) ||
  OFFICIAL_VERSION_TAG.test(use) ||
  IMAGE_DIGEST.test(use)

export const thirdPartyActionsByTag = (source: string): string[] => {
  const workflow = parse(source) as WorkflowFile | null
  const uses = Object.values(workflow?.jobs ?? {}).flatMap((job) => [
    job.uses,
    ...(job.steps ?? []).map((step) => step.uses),
  ])
  return uses.filter((use): use is string => typeof use === 'string' && !isPinned(use))
}
