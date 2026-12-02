import Image from 'next/image'
import { useTranslations } from 'next-intl'

type Props = {
  src: string
  width: number
  height: number
  alt: string
  caption: string
  number?: string | number
}

const PostFigure = ({ src, width, height, alt, caption, number }: Props) => {
  const t = useTranslations('Journal.Post')
  return (
    <figure className="post-figure">
      <span className="post-figure__frame" style={{ aspectRatio: `${width} / ${height}` }}>
        <span className="post-figure__fallback" aria-hidden="true">
          {alt}
        </span>
        <Image
          className="post-figure__img"
          src={src}
          width={width}
          height={height}
          alt={alt}
          sizes="(min-width: 1024px) 740px, 100vw"
        />
      </span>
      <figcaption className="post-figure__caption">
        {number === undefined ? caption : `${t('Figure', { number: String(number) })} · ${caption}`}
      </figcaption>
    </figure>
  )
}

export default PostFigure
