export const visibleText = (html: string): string =>
  html
    .split(/<[^>]*>/)
    .join('')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
