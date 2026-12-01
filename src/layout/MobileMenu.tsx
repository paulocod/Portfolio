'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Locale } from '../i18n/routing'
import MotionToggle from '../motion/MotionToggle'
import ThemeToggle from '../theme/ThemeToggle'
import IconButton from '../ui/IconButton'
import { LanguageSwitch } from './LanguageSwitch'
import {
  focusTargetOnTab,
  isEscape,
  MENU_DESKTOP_QUERY,
  MENU_ID,
  shouldCloseOnNavigation,
} from './mobileMenu'
import { ctaItem, isActive, localizedHref, mainItems } from './nav'
import './mobile-menu.css'

interface MobileMenuProps {
  locale: Locale
  pathname: string
}

const FOCUSABLE = 'a[href], button:not([disabled])'

const MenuIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="square"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)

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
        document.querySelector<HTMLElement>('.site-header .site-logo')?.focus()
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
  const hrefFor = (href: string) => (href === '/' ? `/${locale}` : localizedHref(locale, href))
  const items = [{ key: 'home', number: '01', href: '/' }, ...mainItems]

  return (
    <div className="mobile-menu">
      <div ref={opener} className="mobile-menu__opener">
        <IconButton
          label={t('MenuOpen')}
          icon={<MenuIcon />}
          aria-expanded={open}
          aria-controls={MENU_ID}
          onClick={() => setOpen(true)}
        />
      </div>
      <div
        ref={panel}
        id={MENU_ID}
        className="mobile-menu__panel"
        role="dialog"
        aria-modal="true"
        aria-label={t('MenuLabel')}
        hidden={!open}
      >
        <div className="mobile-menu__dots" aria-hidden="true" />
        <svg
          className="mobile-menu__sun"
          viewBox="0 0 200 200"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="100" cy="100" r="96" />
        </svg>
        <div className="mobile-menu__bar">
          <Link
            className="site-logo"
            prefetch={false}
            href={`/${locale}`}
            onClick={() => close(false)}
          >
            <span className="site-logo__mark" aria-hidden="true" />
            {t('Home')}
          </Link>
          <button
            ref={closeButton}
            type="button"
            className="mobile-menu__close"
            aria-label={t('MenuClose')}
            onClick={() => close(true)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <nav aria-label={t('NavLabel')} className="mobile-menu__nav">
          {items.map((item) => (
            <Link
              key={item.key}
              className="mobile-menu__link"
              prefetch={false}
              href={hrefFor(item.href)}
              aria-current={current(item.href)}
              onClick={() => close(false)}
            >
              <span className="mobile-menu__number">{item.number}</span>{' '}
              <span className="mobile-menu__label">{t(`Nav.${item.key}`)}</span>
            </Link>
          ))}
          <Link
            className="mobile-menu__link mobile-menu__cta"
            prefetch={false}
            href={localizedHref(locale, ctaItem.href)}
            aria-current={current(ctaItem.href)}
            onClick={() => close(false)}
          >
            <span className="mobile-menu__number">{ctaItem.number}</span>{' '}
            <span className="mobile-menu__label">
              {`${t('Nav.contact')} `}
              <span aria-hidden="true">→</span>
            </span>
          </Link>
        </nav>
        <div className="mobile-menu__footer">
          <LanguageSwitch locale={locale} pathname={pathname} />
          <span className="mobile-menu__tools">
            <ThemeToggle />
            <MotionToggle />
          </span>
        </div>
      </div>
    </div>
  )
}
