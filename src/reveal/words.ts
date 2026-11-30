export const splitWords = (text: string): string[] =>
  text.split(/\s+/).filter((word) => word.length > 0)

export const keyedWords = (words: string[]): { word: string; key: string }[] => {
  const seen = new Map<string, number>()
  return words.map((word) => {
    const count = seen.get(word) ?? 0
    seen.set(word, count + 1)
    return { word, key: `${word}-${count}` }
  })
}
