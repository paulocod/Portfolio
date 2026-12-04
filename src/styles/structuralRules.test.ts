import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { rulesOf } from '../components/ui/cssRules'

const LINES: [string, string, string, string][] = [
  ['src/components/layout/layout.css', '.site-header', 'border-bottom', '--divider'],
  ['src/components/layout/layout.css', '.site-footer__rule', 'border-block', '--border'],
  ['src/components/layout/mobile-menu.css', '.mobile-menu__bar', 'border-bottom', '--divider'],
  ['src/components/layout/mobile-menu.css', '.mobile-menu__cta', 'border-bottom', '--border'],
  ['src/components/layout/mobile-menu.css', '.mobile-menu__footer', 'border-top', '--divider'],
  ['src/features/home/hero.css', '.hero', 'border-bottom', '--divider'],
  ['src/components/section-head/section-head.css', '.home-section', 'border-bottom', '--divider'],
  ['src/features/home/home-marquee.css', '.home-marquee', 'border-bottom', '--divider'],
  ['src/features/projects/featured-projects.css', '.featured__list', 'border-bottom', '--divider'],
  ['src/features/projects/featured-projects.css', '.featured__row', 'border-top', '--divider'],
  ['src/features/about/about.css', '.about-hero', 'border-bottom', '--divider'],
  ['src/features/about/about.css', '.about-block', 'border-bottom', '--divider'],
  ['src/features/about/about.css', '.about-area', 'border-top', '--divider'],
  ['src/features/about/about.css', '.about-rule', 'border-top', '--divider'],
  ['src/features/about/about.css', '.about-cta', 'border-top', '--divider'],
  ['src/features/about/about.css', '.about-rules', 'border-top', '--divider'],
  ['src/features/case/case.css', '.case-nav__list', 'border-left', '--divider'],
  ['src/features/case/case.css', '.case-facts', 'border', '--divider'],
  ['src/features/case/case.css', '.case-section', 'border-top', '--divider'],
  ['src/features/case/case.css', '.case-pager', 'border-top', '--divider'],
  ['src/features/journal/journal.css', '.journal-hero', 'border-bottom', '--divider'],
  ['src/features/journal/journal.css', '.journal__list', 'border-bottom', '--divider'],
  ['src/features/projects/projects.css', '.projects-hero', 'border-bottom', '--divider'],
  ['src/features/projects/projects.css', '.projects__band', 'border-bottom', '--divider'],
  ['src/features/experience/experience.css', '.experience-hero', 'border-bottom', '--divider'],
  [
    'src/features/experience/experience.css',
    '.experience-role__details',
    'border-top',
    '--divider',
  ],
  [
    'src/features/experience/experience.css',
    '.experience-role:last-child .experience-role__details',
    'border-bottom',
    '--divider',
  ],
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
