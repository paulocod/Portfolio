const LARGE_TOKENS = new Set(['fs-display-xl', 'fs-display-l', 'fs-h1', 'fs-h2'])
const LARGE_IF_BOLD_TOKENS = new Set(['fs-h3'])
const LARGE_PX = 24
const LARGE_BOLD_PX = 18.66
const ROOT_PX = 16

const declaration = (body: string, property: string): string | undefined =>
  new RegExp(`(?:^|[;\\s])${property}\\s*:\\s*([^;]+)`).exec(body)?.[1]?.trim()

const toPx = (size: string): number | undefined => {
  const match = /^(\d*\.?\d+)(px|rem)$/.exec(size)
  if (!match) return undefined
  return match[2] === 'rem' ? Number(match[1]) * ROOT_PX : Number(match[1])
}

const isLarge = (body: string): boolean => {
  const size = declaration(body, 'font-size')
  if (!size) return false
  const bold = Number(declaration(body, 'font-weight') ?? 400) >= 700
  const token = /^var\(--([\w-]+)\)$/.exec(size)?.[1]
  if (token) return LARGE_TOKENS.has(token) || (bold && LARGE_IF_BOLD_TOKENS.has(token))
  const px = toPx(size)
  if (px === undefined) return false
  return px >= LARGE_PX || (bold && px >= LARGE_BOLD_PX)
}

export const findSmallAccentOnElevated = (css: string): string[] =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => {
      const background =
        declaration(body, 'background-color') ?? declaration(body, 'background') ?? ''
      const color = declaration(body, 'color') ?? ''
      return (
        /^var\(--elevated\)$/.test(background) &&
        /^var\(--accent-text\)$/.test(color) &&
        !isLarge(body)
      )
    })
    .map(([, selector]) => selector.replace(/\s+/g, ' ').trim())
