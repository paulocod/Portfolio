import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { STRIPES } from '@/features/journal/post/styles'
import { cn } from '@/lib/utils/cn'

type Props = {
  src: string
  width: number
  height: number
  alt: string
  caption: string
  number?: string | number
  size?: 'small'
}

const PostFigure = ({ src, width, height, alt, caption, number, size }: Props) => {
  const t = useTranslations('Journal.Post')
  const first = String(number) === '1'
  return (
    <figure
      className={cn('flex flex-col gap-2', size === 'small' && 'max-w-[360px]')}
      data-size={size}
    >
      <span
        className={`relative block w-full overflow-hidden border-bw border-solid border-divider ${STRIPES}`}
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <span
          className="absolute inset-0 grid place-items-center p-3 text-center font-mono text-label tracking-label leading-label text-text-2 uppercase"
          aria-hidden="true"
        >
          {alt}
        </span>
        <Image
          className="absolute inset-0 size-full bg-surface object-contain"
          src={src}
          width={width}
          height={height}
          alt={alt}
          sizes="(min-width: 1024px) 740px, 100vw"
          loading={first ? 'eager' : 'lazy'}
          fetchPriority={first ? 'high' : undefined}
        />
      </span>
      <figcaption className="font-mono text-caption tracking-label leading-caption text-text-2 uppercase">
        {number === undefined ? caption : `${t('Figure', { number: String(number) })} · ${caption}`}
      </figcaption>
    </figure>
  )
}

export default PostFigure
