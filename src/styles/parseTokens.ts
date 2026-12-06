import { readFileSync } from 'node:fs'

export type TokenMap = Record<string, string>

export type TokenBlock = {
  selector: string
  tokens: TokenMap
}

export const parseBlocks = (css: string): TokenBlock[] => {
  const blocks: TokenBlock[] = []
  for (const [, rawSelector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const tokens: TokenMap = {}
    for (const [, name, value] of body.matchAll(/--([\w-]+)\s*:\s*([^;]+?)\s*(?:;|$)/g)) {
      tokens[name] = value.trim()
    }
    blocks.push({ selector: rawSelector.replace(/\s+/g, ' ').trim(), tokens })
  }
  return blocks
}

export type Tokens = {
  base: TokenMap
  dark: TokenMap
  light: TokenMap
}

export const readTokens = (path = 'src/styles/tokens.css'): Tokens => {
  const blocks = parseBlocks(readFileSync(path, 'utf8'))
  const pick = (match: (selector: string) => boolean): TokenMap =>
    Object.assign({}, ...blocks.filter((block) => match(block.selector)).map((b) => b.tokens))
  return {
    base: pick((selector) => selector === ':root' || selector === '@theme static'),
    dark: pick((selector) => /\[data-theme=["']?dark["']?\]/.test(selector)),
    light: pick((selector) => /\[data-theme=["']?light["']?\]/.test(selector)),
  }
}
