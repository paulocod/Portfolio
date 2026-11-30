export const splitWords = (text: string): string[] =>
  text.split(/\s+/).filter((word) => word.length > 0)
