import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { rulesOf } from '../ui/cssRules'

const LINES: [string, string, string, string][] = [
  ['src/layout/layout.css', '.site-header', 'border-bottom', '--divider'],
  ['src/layout/layout.css', '.site-footer__rule', 'border-block', '--border'],
  ['src/layout/mobile-menu.css', '.mobile-menu__bar', 'border-bottom', '--divider'],
  ['src/layout/mobile-menu.css', '.mobile-menu__cta', 'border-bottom', '--divider'],
  ['src/layout/mobile-menu.css', '.mobile-menu__footer', 'border-top', '--divider'],
  ['src/home/hero.css', '.hero', 'border-bottom', '--divider'],
  ['src/home/home-section.css', '.home-section', 'border-bottom', '--divider'],
  ['src/home/home-marquee.css', '.home-marquee', 'border-bottom', '--divider'],
  ['src/home/home-trajectory.css', '.trajectory__list', 'border-top', '--divider'],
  ['src/home/home-trajectory.css', '.trajectory__stop', 'border-top', '--divider'],
  ['src/home/home-featured.css', '.featured__list', 'border-bottom', '--divider'],
  ['src/home/home-featured.css', '.featured__row', 'border-top', '--divider'],
  ['src/about/about.css', '.about-hero', 'border-bottom', '--divider'],
  ['src/about/about.css', '.about-block', 'border-bottom', '--divider'],
  ['src/about/about.css', '.about-nav', 'border-bottom', '--divider'],
  ['src/about/about.css', '.about-stack__group-title', 'border-bottom', '--divider'],
  ['src/about/about.css', '.about-step:first-child', 'border-top', '--divider'],
  ['src/about/about.css', '.about-step:last-child', 'border-bottom', '--divider'],
  ['src/about/about.css', '.about-rules', 'border-top', '--divider'],
  ['src/contact/contact.css', '.contact-hero', 'border-bottom', '--divider'],
  ['src/contact/contact.css', '.contact-hero__channels', 'border-top', '--divider'],
  ['src/contact/contact.css', '.contact-list', 'border-top', '--divider'],
  ['src/contact/contact.css', '.contact-row:last-child', 'border-bottom', '--divider'],
  ['src/case/case.css', '.case-hero', 'border-bottom', '--divider'],
  ['src/case/case.css', '.case-meta', 'border-top', '--divider'],
  ['src/case/case.css', '.case-nav', 'border-bottom', '--divider'],
  ['src/case/case.css', '.case-tradeoffs', 'border-top', '--divider'],
  ['src/case/case.css', '.case-tradeoffs', 'border-bottom', '--divider'],
  ['src/case/case.css', '.case-pager', 'border-block', '--divider'],
  ['src/lab/lab.css', '.lab-hero', 'border-bottom', '--divider'],
  ['src/lab/lab.css', '.lab-section', 'border-bottom', '--divider'],
  ['src/projects/projects.css', '.projects-hero', 'border-bottom', '--divider'],
  ['src/projects/projects.css', '.projects-cta', 'border-block', '--divider'],
  ['src/projects/projects.css', '.projects__band', 'border-bottom', '--divider'],
  ['src/experience/experience.css', '.experience-hero', 'border-bottom', '--divider'],
  ['src/experience/experience.css', '.experience-job', 'border-bottom', '--divider'],
  ['src/experience/experience.css', '.experience-job:last-child', 'border-bottom', '--divider'],
]

const declarations = (path: string, selector: string, property: string): string[] =>
  rulesOf(readFileSync(path, 'utf8'))
    .filter((rule) => rule.selectors.includes(selector))
    .flatMap((rule) =>
      [...rule.body.matchAll(new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`, 'g'))].map(
        (match) => match[1].trim(),
      ),
    )

describe('linhas estruturais usam --divider e a faixa do rodapé usa --border', () => {
  it.each(LINES)('%s %s %s', (path, selector, property, token) => {
    const values = declarations(path, selector, property)
    expect(values.length, `${selector} ${property}`).toBeGreaterThan(0)
    for (const value of values.filter((v) => v !== 'none' && v !== '0'))
      expect(value).toMatch(new RegExp(`^(?:var\\(--bw\\)|2px) solid var\\(${token}\\)$`))
  })
})
