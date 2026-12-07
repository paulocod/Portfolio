import Image, { type StaticImageData } from 'next/image'

type Props = {
  photo: StaticImageData | null
  alt: string
  placeholder: string
}

const AboutPhoto = ({ photo, alt, placeholder }: Props) =>
  photo ? (
    <Image
      className="object-cover"
      src={photo}
      alt={alt}
      fill
      sizes="(min-width: 1366px) 340px, 240px"
      loading="eager"
    />
  ) : (
    <span className="font-mono text-sm font-bold text-text" aria-hidden="true">
      {placeholder}
    </span>
  )

export default AboutPhoto
