import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import pt from '../messages/pt.json'
import ProjectCard from './ProjectCard'

const project = {
  id: 'p1',
  image: '/imgs/projeto.png',
  title: 'Projeto de teste',
  descriptionKey: 'ProjectDoWhileDescription',
  githubLink: 'https://github.com/paulocod/exemplo',
  technologies: [{ name: 'Next.js' }],
}

describe('card de projeto', () => {
  it('pede o cursor VER sobre o card inteiro', () => {
    const html = renderToString(
      <NextIntlClientProvider locale="pt" messages={pt}>
        <ProjectCard project={project} />
      </NextIntlClientProvider>,
    )
    expect(html).toMatch(/<article[^>]*data-cursor="view"/)
  })
})
