import Image from 'next/image'
import { getAuthor } from '../../lib/content/journalAuthors'
import './post-parts.css'

const PostAuthor = ({ id }: { id: string }) => {
  const author = getAuthor(id)
  return (
    <span className="post-author">
      <Image className="post-author__photo" src={author.photo} width={32} height={32} alt="" />
      <span className="post-author__name">{author.name}</span>
    </span>
  )
}

export default PostAuthor
