import Image from 'next/image'
import { useTranslations } from 'next-intl'
import Wireframe from '@/components/wireframe/Wireframe'
import type { Project } from '@/lib/content/projects'
import { cn } from '@/lib/utils/cn'

const FRAME =
  'relative m-0 grid place-items-center overflow-hidden border-b-bw border-solid border-divider bg-elevated'

const WIRE =
  'absolute top-3 right-3 box-border grid size-[44px] place-items-center border-bw border-solid border-divider bg-bg'

const WIRE_ICON =
  'size-[28px] transition-[color] duration-160 ease-out group-hover/card:text-accent motion-reduce:transition-none'

type Props = {
  image: Project['image']
  theme: Project['theme']
  className?: string
  sizes: string
}

const ProjectMedia = ({ image, theme, className, sizes }: Props) => {
  const t = useTranslations('Projects')

  const wire = (
    <span className={WIRE} aria-hidden="true">
      <Wireframe className={WIRE_ICON} />
    </span>
  )

  if (image)
    return (
      <figure className={cn(FRAME, className)}>
        <Image
          className={cn(
            'absolute inset-0 size-full object-cover',
            image.focus === 'top' ? 'object-top' : 'object-center',
          )}
          data-focus={image.focus ?? 'center'}
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          sizes={sizes}
        />
        {wire}
      </figure>
    )

  return (
    <div className={cn(FRAME, className)} aria-hidden="true">
      <span
        className="relative font-mono text-label tracking-label text-text-2 uppercase"
        data-media-placeholder
      >
        {t(`Themes.${theme}`)}
      </span>
      {wire}
    </div>
  )
}

export default ProjectMedia
