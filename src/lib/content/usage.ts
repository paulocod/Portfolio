import type { Locale } from '@/lib/utils/locale'
import { getProjects, type Project } from './projects'
import { getRoles, type Role } from './roles'
import type { StackId } from './stack'

export type StackUsage = {
  readonly projects: readonly Project[]
  readonly roles: readonly Role[]
}

export function getStackUsage(locale: Locale, id: StackId): StackUsage
export function getStackUsage(locale: Locale, id: string): StackUsage
export function getStackUsage(locale: Locale, id: string): StackUsage {
  return {
    projects: getProjects(locale).filter((project) => project.stack.some((item) => item.id === id)),
    roles: getRoles(locale).filter((role) =>
      role.stack.some((item) => !item.custom && item.id === id),
    ),
  }
}
