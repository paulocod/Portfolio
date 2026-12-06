'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'
import MotionToggle from '@/components/layout/header/MotionToggle'
import ThemeToggle from '@/components/layout/header/ThemeToggle'
import { ctaItem, homeItem, isActive, localizedHref, mainItems } from '@/components/layout/nav'
import IconButton from '@/components/ui/IconButton'
import { dotGrid, siteLogo, siteLogoMark } from '@/components/ui/styles'
import type { Locale } from '@/lib/i18n/routing'
import { cn } from '@/lib/utils/cn'
import { LanguageSwitch } from './LanguageSwitch'
import { MenuIcon } from './MenuIcon'
import {
  focusTargetOnTab,
  isEscape,
  MENU_DESKTOP_QUERY,
  MENU_ID,
  shouldCloseOnNavigation,
} from './mobileMenu'

type MobileMenuProps = {
  locale: Locale
  pathname: string
}

const INSET_FOCUS =
  'focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-focus focus-visible:-outline-offset-3'

const LINK = `group/link box-border flex min-h-[76px] items-center gap-3 border-b-[1px] border-solid border-divider text-text no-underline aria-[current=page]:text-text-2 ${INSET_FOCUS}`

const CTA =
  '-mx-(--page-margin) border-b-bw border-border bg-accent px-(--page-margin) text-on-accent focus-visible:outline-on-accent aria-[current=page]:text-on-accent'

const NUMBER =
  'w-[28px] shrink-0 font-mono text-sm font-bold text-accent-text group-aria-[current=page]/link:text-text-2'

const LABEL =
  'min-w-0 font-display text-[min(2.75rem,11.3vw)] leading-none font-bold tracking-display-l wrap-anywhere uppercase group-aria-[current=page]/link:underline group-aria-[current=page]/link:decoration-(length:--bw) group-aria-[current=page]/link:underline-offset-(--spacing-1)'

const FOCUSABLE = 'a[href], button:not([disabled])'

const TOGGLE = 'min-h-[44px] min-w-[44px]'

export const MobileMenu = ({ locale, pathname }: MobileMenuProps) => {
  const t = useTranslations('Layout')
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const previousPath = useRef(pathname)

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false)
    if (restoreFocus) opener.current?.querySelector('button')?.focus()
  }, [])

  useEffect(() => {
    if (shouldCloseOnNavigation({ open, previous: previousPath.current, current: pathname })) {
      setOpen(false)
    }
    previousPath.current = pathname
  }, [open, pathname])

  useEffect(() => {
    if (!open) return
    closeButton.current?.focus()
    document.documentElement.setAttribute('data-menu-open', 'true')

    const onKeyDown = (event: KeyboardEvent) => {
      if (isEscape(event)) {
        event.preventDefault()
        close(true)
        return
      }
      if (event.key !== 'Tab' || !panel.current) return
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const target = focusTargetOnTab({
        index: items.indexOf(document.activeElement as HTMLElement),
        count: items.length,
        shift: event.shiftKey,
      })
      if (target === null) return
      event.preventDefault()
      items[target]?.focus()
    }

    const media = window.matchMedia(MENU_DESKTOP_QUERY)
    const onWide = () => {
      if (!media.matches) return
      if (panel.current?.contains(document.activeElement)) {
        document.querySelector<HTMLElement>('[data-site-logo="header"]')?.focus()
      }
      setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    media.addEventListener('change', onWide)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      media.removeEventListener('change', onWide)
      document.documentElement.removeAttribute('data-menu-open')
    }
  }, [open, close])

  const current = (href: string) => (isActive(pathname, href) ? 'page' : undefined)
  const items = [homeItem, ...mainItems]

  return (
    <div className="laptop:hidden">
      <div ref={opener} className="block [&_svg]:size-[22px]">
        <IconButton
          label={t('MenuOpen')}
          icon={<MenuIcon />}
          aria-expanded={open}
          aria-controls={MENU_ID}
          className="min-h-[44px] min-w-[44px]"
          onClick={() => setOpen(true)}
        />
      </div>
      <div
        ref={panel}
        id={MENU_ID}
        className="fixed inset-0 z-60 flex flex-col overflow-x-hidden overflow-y-auto bg-bg font-body text-text [&[hidden]]:hidden"
        role="dialog"
        aria-modal="true"
        aria-label={t('MenuLabel')}
        hidden={!open}
      >
        <div className={cn(dotGrid, 'pointer-events-none')} aria-hidden="true" />
        <svg
          className="pointer-events-none absolute -right-[90px] bottom-[90px] hidden size-[260px] fill-accent [@media(min-height:790px)]:block"
          viewBox="0 0 200 200"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="100" cy="100" r="96" />
        </svg>
        <div className="relative box-border flex h-[64px] shrink-0 items-center justify-between border-b-bw border-solid border-divider bg-bg px-(--page-margin)">
          <Link
            className={cn(siteLogo, 'min-h-[44px]')}
            prefetch={false}
            href={`/${locale}`}
            onClick={() => close(false)}
          >
            <span className={siteLogoMark} aria-hidden="true" />
            {t('Home')}
          </Link>
          <button
            ref={closeButton}
            type="button"
            className={`box-border grid size-[44px] cursor-pointer place-items-center border-2 border-solid border-text bg-text p-0 text-bg ${INSET_FOCUS}`}
            aria-label={t('MenuClose')}
            onClick={() => close(true)}
          >
            <MenuIcon variant="close" />
          </button>
        </div>
        <nav
          aria-label={t('NavLabel')}
          className="relative flex flex-1 flex-col px-(--page-margin) pt-3"
        >
          {items.map((item) => (
            <Link
              key={item.key}
              className={LINK}
              prefetch={false}
              href={localizedHref(locale, item.href)}
              aria-current={current(item.href)}
              onClick={() => close(false)}
            >
              <span className={NUMBER}>{item.number}</span>{' '}
              <span className={LABEL}>{t(`Nav.${item.key}`)}</span>
            </Link>
          ))}
          <Link
            className={cn(LINK, CTA)}
            data-variant="cta"
            prefetch={false}
            href={localizedHref(locale, ctaItem.href)}
            aria-current={current(ctaItem.href)}
            onClick={() => close(false)}
          >
            <span
              className={cn(NUMBER, 'text-on-accent group-aria-[current=page]/link:text-on-accent')}
            >
              {ctaItem.number}
            </span>{' '}
            <span className={LABEL}>
              {`${t('Nav.contact')} `}
              <span aria-hidden="true">→</span>
            </span>
          </Link>
        </nav>
        <div className="relative flex items-center justify-between border-t-bw border-solid border-divider bg-bg px-(--page-margin) py-3">
          <LanguageSwitch
            locale={locale}
            pathname={pathname}
            className="text-sm [&_a]:min-h-[44px] [&_a]:min-w-[44px]"
          />
          <span className="flex items-center gap-2">
            <ThemeToggle className={TOGGLE} />
            <MotionToggle className={TOGGLE} />
          </span>
        </div>
      </div>
    </div>
  )
}
