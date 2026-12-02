export const groupIntoLines = (tops: number[], tolerance = 4): number[][] => {
  const lines: number[][] = []
  let anchor = Number.NaN
  tops.forEach((top, index) => {
    if (lines.length === 0 || Math.abs(top - anchor) > tolerance) {
      lines.push([index])
      anchor = top
      return
    }
    lines[lines.length - 1].push(index)
  })
  return lines
}

export const lineText = (words: string[], line: number[]): string =>
  line.map((index) => words[index]).join(' ')
