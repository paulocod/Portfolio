import Image, { type StaticImageData } from 'next/image'

type Props = {
  photo: StaticImageData | null
  alt: string
  placeholder: string
}

const AboutPhoto = ({ photo, alt, placeholder }: Props) =>
  photo ? (
    <Image
      className="about-photo__image"
      src={photo}
      alt={alt}
      fill
      sizes="(min-width: 1366px) 340px, 240px"
      loading="eager"
    />
  ) : (
    <span className="about-photo__placeholder" aria-hidden="true">
      {placeholder}
    </span>
  )

export default AboutPhoto
