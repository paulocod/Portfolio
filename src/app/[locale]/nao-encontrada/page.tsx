import NotFoundPage from '@/notfound/NotFoundPage'
import { rubikGlitch } from '@/notfound/rubik'

export default function NaoEncontrada() {
  return <NotFoundPage numeralClassName={rubikGlitch.className} />
}
