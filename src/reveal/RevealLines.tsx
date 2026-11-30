import type { CSSProperties } from 'react'
import { lineText } from './lines'

type Props = {
  text: string
  words: string[]
  lines: number[][]
}

const RevealLines = ({ text, words, lines }: Props) => (
  <>
    <span className="visually-hidden">{text}</span>
    <span className="reveal-title__lines" aria-hidden="true">
      {lines.map((line, row) => (
        <span key={line[0]} className="reveal-title__mask">
          <span className="reveal-title__line" style={{ '--i': row } as CSSProperties}>
            {lineText(words, line)}
          </span>
        </span>
      ))}
    </span>
  </>
)

export default RevealLines
