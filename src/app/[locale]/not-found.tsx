import NotFoundPage from '@/notfound/NotFoundPage'
import { rubikGlitch } from '@/notfound/rubik'

export default function NotFound() {
  return <NotFoundPage numeralClassName={rubikGlitch.className} />
}
