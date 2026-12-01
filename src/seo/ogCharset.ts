const OG_RANGES: readonly (readonly [number, number])[] = [
  [0x0000, 0x00ff],
  [0x0131, 0x0131],
  [0x0152, 0x0153],
  [0x02c6, 0x02c6],
  [0x02da, 0x02da],
  [0x02dc, 0x02dc],
  [0x2000, 0x206f],
  [0x20ac, 0x20ac],
  [0x2122, 0x2122],
  [0x2190, 0x2193],
  [0x2212, 0x2212],
]

const covered = (char: string): boolean => {
  const code = char.codePointAt(0) ?? 0
  return OG_RANGES.some(([from, to]) => code >= from && code <= to)
}

export const outsideOgCharset = (text: string): string[] => [
  ...new Set([...text].filter((char) => !covered(char))),
]
