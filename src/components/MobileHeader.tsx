'use client'

import { DownloadSimple } from '@phosphor-icons/react'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import ThemeToggle from '@/theme/ThemeToggle'
import Switcher from './LanguageSwitcher'

const getResumePath = (locale: string): string =>
  locale === 'pt' ? 'software-engineer.pdf' : 'desenvolvedor.pdf'

const MobileHeader: React.FC = () => {
  const pathname = usePathname()
  const isPt = pathname.startsWith('/pt')
  const locale = isPt ? 'pt' : 'en'
  const t = useTranslations('InfoText')

  const resumePath = getResumePath(locale)

  return (
    <div className="my-12 flex flex-col items-center sm:flex-row sm:justify-between sm:items-center">
      <div className="text-center sm:text-start">
        <a href="/" className="text-2xl" aria-label="Página inicial">
          Paulo.<strong className="text-orange-500">dev</strong>
        </a>
      </div>

      <div className="mt-4 sm:mt-0 flex items-center justify-center sm:justify-end space-x-4">
        <Switcher />
        <ThemeToggle />
        <a
          href={`/files/${resumePath}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-orange-600 text-white rounded-full py-3 px-6 border-2 hover:bg-orange-700 transition flex items-center gap-2"
          aria-label={`${t('ResumeButton')} - Download do currículo`}
        >
          {t('ResumeButton')}
          <DownloadSimple size={20} />
        </a>
      </div>
    </div>
  )
}

export default MobileHeader
