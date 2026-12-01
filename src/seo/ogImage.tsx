import { ImageResponse } from 'next/og'
import OgScene from './OgScene'
import type { OgCardData } from './ogCard'
import { OG_SIZE } from './ogCard'
import { readOgColors } from './ogColors'
import { OG_FONTS } from './ogFonts'

const DISPLAY = 'Space Grotesk'
const MONO = 'Space Mono'
const BODY = 'Inter'

const eyebrow = (color: string) => ({
  fontFamily: MONO,
  fontSize: 12,
  letterSpacing: 0.96,
  textTransform: 'uppercase' as const,
  color,
})

const Headline = ({ card }: { card: OgCardData }) =>
  card.variant === 'name' ? (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: 96,
        lineHeight: 0.95,
        letterSpacing: -3.84,
        textTransform: 'uppercase',
      }}
    >
      {card.headline.split(' ').map((word) => (
        <span key={word}>{word}</span>
      ))}
    </div>
  ) : (
    <div
      style={{
        display: 'block',
        lineClamp: 3,
        wordBreak: 'break-word',
        fontFamily: DISPLAY,
        fontWeight: 700,
        fontSize: 52,
        lineHeight: 0.95,
        letterSpacing: -2.08,
      }}
    >
      {card.headline}
    </div>
  )

export const renderOgImage = async (card: OgCardData): Promise<ImageResponse> => {
  const colors = readOgColors()
  const fonts = await OG_FONTS
  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: colors.space(7),
        background: colors.bg,
        color: colors.text,
        fontFamily: BODY,
      }}
    >
      <svg
        aria-hidden="true"
        width={OG_SIZE.width}
        height={OG_SIZE.height}
        style={{ position: 'absolute', top: 0, left: 0, opacity: 0.6 }}
      >
        <defs>
          <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="12" r="1.25" fill={colors.line} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
      </svg>
      <div style={{ position: 'absolute', right: -10, top: 100, display: 'flex' }}>
        <OgScene colors={colors.scene} width={520} />
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: colors.space(3),
          fontFamily: DISPLAY,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: -1.04,
          textTransform: 'uppercase',
        }}
      >
        <div style={{ width: 16, height: 16, borderRadius: 999, background: colors.accent }} />
        <span>{card.brand}</span>
      </div>
      <div
        style={{ display: 'flex', flexDirection: 'column', gap: colors.space(4), maxWidth: 600 }}
      >
        <Headline card={card} />
        <div
          style={{
            display: 'block',
            lineClamp: 2,
            wordBreak: 'break-word',
            fontSize: 22,
            lineHeight: 1.5,
            color: colors.text2,
          }}
        >
          {card.lead}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: colors.space(4), maxWidth: 600 }}>
        <span
          style={{
            paddingLeft: colors.space(2),
            paddingRight: colors.space(2),
            border: `2px solid ${colors.line}`,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 11,
            textTransform: 'uppercase',
          }}
        >
          {card.tag}
        </span>
        {card.meta.map((item) => (
          <span key={item} style={eyebrow(colors.text2)}>
            {item}
          </span>
        ))}
      </div>
    </div>,
    { ...OG_SIZE, fonts },
  )
}
