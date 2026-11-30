'use client'

import { usePathname } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { localeFromPathname, switchLocalePath } from '@/i18n/switchLocale'

const Switcher: React.FC = () => {
  const pathname = usePathname()

  const current = localeFromPathname(pathname) ?? routing.defaultLocale
  const isPt = current === 'pt'
  const nextLocale = isPt ? 'en' : 'pt'

  const handleSwitch = () => {
    window.location.assign(
      switchLocalePath(
        window.location.pathname,
        nextLocale,
        window.location.search,
        window.location.hash,
      ),
    )
  }

  return (
    <div className="flex rounded-full border-2 border-orange-500 overflow-hidden w-fit">
      <button
        onClick={() => {
          if (!isPt) handleSwitch()
        }}
        className={`px-4 py-1 text-xs font-bold transition-colors duration-300 focus:outline-none ${
          isPt ? 'bg-orange-500 text-white' : 'bg-transparent text-orange-500 hover:bg-orange-100'
        }`}
        aria-label="Trocar idioma para Português"
        title="Trocar idioma para Português"
        type="button"
      >
        PT
      </button>
      <button
        onClick={() => {
          if (isPt) handleSwitch()
        }}
        className={`px-4 py-1 text-xs font-bold transition-colors duration-300 focus:outline-none ${
          !isPt ? 'bg-orange-500 text-white' : 'bg-transparent text-orange-500 hover:bg-orange-100'
        }`}
        aria-label="Trocar idioma para Inglês"
        title="Trocar idioma para Inglês"
        type="button"
      >
        EN
      </button>
    </div>
  )
}

export default Switcher
