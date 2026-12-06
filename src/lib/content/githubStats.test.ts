import { describe, expect, it, vi } from 'vitest'
import { fetchRepoStats, getRepoStatsFor, parseGithubRepo } from './githubStats'

const REPO = 'https://github.com/exemplo/repositorio'

const reply = (body: unknown, ok = true) =>
  vi.fn(async () => ({ ok, json: async () => body }) as Response)

describe('parseGithubRepo', () => {
  it.each([
    [REPO, { owner: 'exemplo', name: 'repositorio' }],
    [`${REPO}/`, { owner: 'exemplo', name: 'repositorio' }],
    [`${REPO}.git`, { owner: 'exemplo', name: 'repositorio' }],
    [`${REPO}/tree/main`, { owner: 'exemplo', name: 'repositorio' }],
  ])('lê dono e nome de %s', (url, expected) => {
    expect(parseGithubRepo(url)).toEqual(expected)
  })

  it.each([
    'https://github.com/exemplo',
    'https://github.com/',
    'https://gitlab.com/exemplo/repositorio',
    'http://github.com/exemplo/repositorio',
    'https://exemplo.dev/exemplo/repositorio',
    'nao-e-url',
    '',
  ])('devolve null para %s', (url) => {
    expect(parseGithubRepo(url)).toBeNull()
  })
})

describe('fetchRepoStats', () => {
  it('pede o repositório à API do GitHub, uma vez, com cache fixo do build, e devolve estrelas e forks', async () => {
    const request = reply({ stargazers_count: 12, forks_count: 3 })
    expect(await fetchRepoStats(REPO, request)).toEqual({ stars: 12, forks: 3 })
    expect(request).toHaveBeenCalledTimes(1)
    const [url, init] = request.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.github.com/repos/exemplo/repositorio')
    expect((init.headers as Record<string, string>).Accept).toBe('application/vnd.github+json')
    expect(init.cache).toBe('force-cache')
    expect(init).not.toHaveProperty('next')
  })

  it('não chama a API quando o endereço não é de um repositório', async () => {
    const request = reply({ stargazers_count: 1, forks_count: 1 })
    expect(await fetchRepoStats('https://github.com/exemplo', request)).toBeNull()
    expect(request).not.toHaveBeenCalled()
  })

  it('devolve null se a API responde erro, falha na rede ou manda um formato inesperado', async () => {
    expect(await fetchRepoStats(REPO, reply({ message: 'Not Found' }, false))).toBeNull()
    expect(await fetchRepoStats(REPO, vi.fn().mockRejectedValue(new Error('rede')))).toBeNull()
    expect(await fetchRepoStats(REPO, reply({ stargazers_count: 'doze' }))).toBeNull()
    expect(await fetchRepoStats(REPO, reply(null))).toBeNull()
  })
})

describe('getRepoStatsFor', () => {
  it('junta os repositórios por endereço, consulta cada um uma vez e ignora os que falham', async () => {
    const ok = 'https://github.com/exemplo/um'
    const broken = 'https://github.com/exemplo/dois'
    const request = vi.fn(async (url: string | URL | Request) =>
      String(url).endsWith('/um')
        ? ({ ok: true, json: async () => ({ stargazers_count: 5, forks_count: 1 }) } as Response)
        : ({ ok: false, json: async () => ({}) } as Response),
    )
    const stats = await getRepoStatsFor(
      [ok, broken, ok, undefined, 'https://github.com/perfil'],
      request,
    )
    expect(stats).toEqual({ [ok]: { stars: 5, forks: 1 } })
    expect(request).toHaveBeenCalledTimes(2)
  })
})
