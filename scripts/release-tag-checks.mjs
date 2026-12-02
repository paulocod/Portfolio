const pad = (value) => String(value).padStart(2, '0')

export const nextTag = (commitDate, existingTags) => {
  const date = new Date(commitDate)
  if (Number.isNaN(date.getTime())) throw new Error(`data do commit inválida: ${commitDate}`)
  const base = `v${date.getUTCFullYear()}.${pad(date.getUTCMonth() + 1)}.${pad(date.getUTCDate())}`
  const sameDay = new RegExp(`^${base.replaceAll('.', '\\.')}(?:\\.(\\d+))?$`)
  const taken = existingTags
    .map((tag) => tag.trim().match(sameDay))
    .filter(Boolean)
    .map((match) => (match[1] ? Number(match[1]) : 1))
  if (taken.length === 0) return base
  return `${base}.${Math.max(...taken) + 1}`
}
