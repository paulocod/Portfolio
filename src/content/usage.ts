import type { Locale } from '../i18n/routing'
import { getProjects, type Project } from './projects'
import { getRoles, type Role } from './roles'

export type StackUsage = {
  readonly projects: readonly Project[]
  readonly roles: readonly Role[]
}

export const getStackUsage = (locale: Locale, id: string): StackUsage => ({
  projects: getProjects(locale).filter((project) => project.stack.some((item) => item.id === id)),
  roles: getRoles(locale).filter((role) => role.stack.some((item) => item.id === id)),
})
