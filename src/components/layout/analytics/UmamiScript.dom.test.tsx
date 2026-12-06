import { render } from '@testing-library/react'
import type { ScriptHTMLAttributes } from 'react'
import { describe, expect, it, vi } from 'vitest'
import UmamiScript from './UmamiScript'

vi.mock('next/script', () => ({
  default: (props: ScriptHTMLAttributes<HTMLScriptElement>) => <script {...props} />,
}))

const config = {
  src: 'https://stats.exemplo.dev/script.js',
  websiteId: 'abc-123',
  domains: 'paulocampos.dev.br',
}

const script = (container: HTMLElement) => container.querySelector('script')

describe('UmamiScript', () => {
  it('sem configuração, não renderiza nada', () => {
    const { container } = render(<UmamiScript config={null} />)
    expect(container.innerHTML).toBe('')
  })

  it('com configuração, carrega o script adiado com o id e só no domínio do site', () => {
    const { container } = render(<UmamiScript config={config} />)
    const element = script(container)
    expect(element?.getAttribute('src')).toBe(config.src)
    expect(element?.getAttribute('data-website-id')).toBe('abc-123')
    expect(element?.getAttribute('data-domains')).toBe('paulocampos.dev.br')
    expect(element?.hasAttribute('defer')).toBe(true)
  })

  it('respeita o Do Not Track do navegador', () => {
    const { container } = render(<UmamiScript config={config} />)
    expect(script(container)?.getAttribute('data-do-not-track')).toBe('true')
  })

  it('com domínio de coleta próprio, repassa como data-host-url; sem ele, não escreve o atributo', () => {
    const withHost = render(
      <UmamiScript config={{ ...config, hostUrl: 'https://api.exemplo.dev' }} />,
    )
    expect(script(withHost.container)?.getAttribute('data-host-url')).toBe(
      'https://api.exemplo.dev',
    )
    const without = render(<UmamiScript config={config} />)
    expect(script(without.container)?.hasAttribute('data-host-url')).toBe(false)
  })
})
