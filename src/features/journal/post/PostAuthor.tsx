import Image from 'next/image'
import { getAuthor } from '@/lib/content/journalAuthors'
import { cn } from '@/lib/utils/cn'

type Props = { id: string; className?: string }

const PostAuthor = ({ id, className }: Props) => {
  const author = getAuthor(id)
  return (
    <span className={cn('inline-flex flex-none items-center gap-2', className)}>
      <Image
        className="block size-[32px] rounded-full border-bw border-solid border-border object-cover"
        src={author.photo}
        width={32}
        height={32}
        alt=""
      />
      <span className="font-mono text-label font-bold text-text">{author.name}</span>
    </span>
  )
}

export default PostAuthor
