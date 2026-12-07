import NotFoundPage from '@/features/notfound/NotFoundPage'
import { rubikGlitch } from '@/features/notfound/rubik'

export default function LocaleNotFound() {
  return <NotFoundPage glitchClassName={rubikGlitch.variable} />
}
