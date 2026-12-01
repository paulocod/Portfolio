import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { rulesOf } from '../ui/cssRules'

const LINES: [string, string, string][] = [
  ['src/layout/layout.css', '.site-header', 'border-bottom'],
  ['src/layout/layout.css', '.site-footer__rule', 'border-block'],
  ['src/layout/mobile-menu.css', '.mobile-menu__bar', 'border-bottom'],
  ['src/layout/mobile-menu.css', '.mobile-menu__cta', 'border-bottom'],
  ['src/layout/mobile-menu.css', '.mobile-menu__footer', 'border-top'],
  ['src/home/hero.css', '.hero', 'border-bottom'],
  ['src/home/home-section.css', '.home-section', 'border-bottom'],
  ['src/home/home-marquee.css', '.home-marquee', 'border-bottom'],
  ['src/home/home-trajectory.css', '.trajectory__list', 'border-top'],
  ['src/home/home-trajectory.css', '.trajectory__stop', 'border-top'],
  ['src/home/home-featured.css', '.featured__list', 'border-bottom'],
  ['src/home/home-featured.css', '.featured__row', 'border-top'],
  ['src/about/about.css', '.about-hero', 'border-bottom'],
  ['src/about/about.css', '.about-block', 'border-bottom'],
  ['src/about/about.css', '.about-nav', 'border-bottom'],
  ['src/about/about.css', '.about-stack__group-title', 'border-bottom'],
  ['src/about/about.css', '.about-step:first-child', 'border-top'],
  ['src/about/about.css', '.about-step:last-child', 'border-bottom'],
  ['src/about/about.css', '.about-rules', 'border-top'],
  ['src/contact/contact.css', '.contact-hero', 'border-bottom'],
  ['src/contact/contact.css', '.contact-hero__channels', 'border-top'],
  ['src/contact/contact.css', '.contact-list', 'border-top'],
  ['src/contact/contact.css', '.contact-row:last-child', 'border-bottom'],
  ['src/case/case.css', '.case-hero', 'border-bottom'],
  ['src/case/case.css', '.case-meta', 'border-top'],
  ['src/case/case.css', '.case-nav', 'border-bottom'],
  ['src/case/case.css', '.case-tradeoffs', 'border-top'],
  ['src/case/case.css', '.case-tradeoffs', 'border-bottom'],
  ['src/case/case.css', '.case-pager', 'border-block'],
  ['src/lab/lab.css', '.lab-hero', 'border-bottom'],
  ['src/lab/lab.css', '.lab-section', 'border-bottom'],
  ['src/projects/projects.css', '.projects-hero', 'border-bottom'],
  ['src/projects/projects.css', '.projects-cta', 'border-block'],
  ['src/projects/projects.css', '.projects__band', 'border-bottom'],
  ['src/experience/experience.css', '.experience-hero', 'border-bottom'],
  ['src/experience/experience.css', '.experience-job', 'border-bottom'],
  ['src/experience/experience.css', '.experience-job:last-child', 'border-bottom'],
]

const declarations = (path: string, selector: string, property: string): string[] =>
  rulesOf(readFileSync(path, 'utf8'))
    .filter((rule) => rule.selectors.includes(selector))
    .flatMap((rule) =>
      [...rule.body.matchAll(new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`, 'g'))].map(
        (match) => match[1].trim(),
      ),
    )

describe('linhas estruturais fortes usam --rule', () => {
  it.each(LINES)('%s %s %s', (path, selector, property) => {
    const values = declarations(path, selector, property)
    expect(values.length, `${selector} ${property}`).toBeGreaterThan(0)
    for (const value of values.filter((v) => v !== 'none' && v !== '0'))
      expect(value).toMatch(/^(?:var\(--bw\)|2px) solid var\(--rule\)$/)
  })
})
