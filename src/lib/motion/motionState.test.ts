import { describe, expect, it } from 'vitest'
import {
  isReduced,
  MOTION_KEY,
  motionBootScript,
  resolveChoice,
  SYSTEM_MOTION_QUERY,
} from './motionState'

type BootEnv = {
  system?: boolean
  stored?: string | null
  matchMediaThrows?: boolean
  storageThrows?: boolean
}

const runBoot = ({ system = false, stored = null, matchMediaThrows, storageThrows }: BootEnv) => {
  const dataset: Record<string, string> = {}
  const win = {
    matchMedia: (query: string) => {
      if (matchMediaThrows) throw new Error('sem matchMedia')
      return { matches: query === SYSTEM_MOTION_QUERY && system }
    },
  }
  const storage = {
    getItem: (key: string) => {
      if (storageThrows) throw new Error('bloqueado')
      return key === MOTION_KEY ? stored : null
    },
  }
  const doc = { documentElement: { dataset } }
  new Function('window', 'localStorage', 'document', motionBootScript)(win, storage, doc)
  return dataset.motion
}

describe('constantes', () => {
  it('a chave guardada e a consulta do sistema', () => {
    expect(MOTION_KEY).toBe('pc-motion')
    expect(SYSTEM_MOTION_QUERY).toBe('(prefers-reduced-motion: reduce)')
  })
})

describe('resolveChoice', () => {
  it('só "reduced" conta como escolha de parar', () => {
    expect(resolveChoice('reduced')).toBe(true)
    expect(resolveChoice('full')).toBe(false)
    expect(resolveChoice(null)).toBe(false)
    expect(resolveChoice('qualquer coisa')).toBe(false)
  })
})

describe('isReduced', () => {
  it('para quando o sistema pede ou quando a pessoa escolheu parar', () => {
    expect(isReduced({ system: true, paused: false })).toBe(true)
    expect(isReduced({ system: false, paused: true })).toBe(true)
    expect(isReduced({ system: true, paused: true })).toBe(true)
    expect(isReduced({ system: false, paused: false })).toBe(false)
  })
})

describe('script de abertura da página', () => {
  it('sem preferência nem escolha, o movimento fica completo', () => {
    expect(runBoot({})).toBe('full')
  })

  it('a preferência do sistema reduz', () => {
    expect(runBoot({ system: true })).toBe('reduced')
  })

  it('a escolha guardada reduz', () => {
    expect(runBoot({ stored: 'reduced' })).toBe('reduced')
  })

  it('uma escolha guardada que não é "reduced" não reduz', () => {
    expect(runBoot({ stored: 'full' })).toBe('full')
  })

  it('sem armazenamento, vale só o sistema', () => {
    expect(runBoot({ storageThrows: true })).toBe('full')
    expect(runBoot({ storageThrows: true, system: true })).toBe('reduced')
  })

  it('sem matchMedia, vale só a escolha guardada', () => {
    expect(runBoot({ matchMediaThrows: true })).toBe('full')
    expect(runBoot({ matchMediaThrows: true, stored: 'reduced' })).toBe('reduced')
  })

  it('é um trecho sem dependências, para rodar antes da pintura', () => {
    expect(motionBootScript.startsWith('(function(){')).toBe(true)
    expect(motionBootScript).not.toContain('import ')
  })
})
