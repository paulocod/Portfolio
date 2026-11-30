export interface LcpEntry {
  startTime: number
}

export interface ShiftEntry {
  startTime: number
  value: number
  hadRecentInput: boolean
}

export interface EventEntry {
  interactionId: number
  duration: number
}

export type Metric = 'lcp' | 'inp' | 'cls'

export type Rating = 'bom' | 'melhorar' | 'ruim' | '—'

export interface VitalsSummary {
  page: string
  profile: string
  runs: number
  fcp: number | null
  lcp: number | null
  cls: number | null
  inp: number | null
}

const SESSION_GAP_MS = 1000

const SESSION_MAX_MS = 5000

const THRESHOLDS: Record<Metric, { good: number; poor: number }> = {
  lcp: { good: 2500, poor: 4000 },
  inp: { good: 200, poor: 500 },
  cls: { good: 0.1, poor: 0.25 },
}

export const median = (values: readonly number[]): number | null => {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export const lcpOf = (entries: readonly LcpEntry[]): number | null =>
  entries.length === 0 ? null : entries[entries.length - 1].startTime

export const clsOf = (shifts: readonly ShiftEntry[]): number => {
  const counted = shifts
    .filter((shift) => !shift.hadRecentInput)
    .sort((a, b) => a.startTime - b.startTime)
  let worst = 0
  let current = 0
  let windowStart = 0
  let previous = 0
  for (const shift of counted) {
    const startsNew =
      current === 0 ||
      shift.startTime - previous >= SESSION_GAP_MS ||
      shift.startTime - windowStart >= SESSION_MAX_MS
    if (startsNew) {
      current = shift.value
      windowStart = shift.startTime
    } else {
      current += shift.value
    }
    previous = shift.startTime
    worst = Math.max(worst, current)
  }
  return worst
}

export const inpOf = (events: readonly EventEntry[]): number | null => {
  const longest = new Map<number, number>()
  for (const event of events) {
    if (event.interactionId <= 0) continue
    longest.set(
      event.interactionId,
      Math.max(longest.get(event.interactionId) ?? 0, event.duration),
    )
  }
  if (longest.size === 0) return null
  const sorted = [...longest.values()].sort((a, b) => b - a)
  return sorted[Math.min(sorted.length - 1, Math.floor(longest.size / 50))]
}

export const rate = (metric: Metric, value: number | null): Rating => {
  if (value === null) return '—'
  const { good, poor } = THRESHOLDS[metric]
  if (value <= good) return 'bom'
  return value > poor ? 'ruim' : 'melhorar'
}

const ms = (value: number | null): string => (value === null ? '—' : `${Math.round(value)} ms`)

const rated = (metric: Metric, value: number | null, text: string): string =>
  value === null ? '—' : `${text} (${rate(metric, value)})`

export const formatMetrics = (rows: readonly VitalsSummary[]): string => {
  const header = '| Página | Perfil | Rodadas | FCP | LCP | CLS | INP |'
  const divider = '|---|---|---|---|---|---|---|'
  const lines = rows.map((row) =>
    [
      row.page,
      row.profile,
      String(row.runs),
      ms(row.fcp),
      rated('lcp', row.lcp, ms(row.lcp)),
      rated('cls', row.cls, row.cls === null ? '' : row.cls.toFixed(4).replace('.', ',')),
      rated('inp', row.inp, ms(row.inp)),
    ].join(' | '),
  )
  return [header, divider, ...lines.map((line) => `| ${line} |`)].join('\n')
}
