import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { PrimaryNav } from './PrimaryNav'

const meta = {
  component: PrimaryNav,
  args: { locale: 'pt', pathname: '/pt/projetos' },
} satisfies Meta<typeof PrimaryNav>

export default meta

type Story = StoryObj<typeof meta>

export const OnProjects: Story = {}

export const OnHome: Story = { args: { pathname: '/pt' } }
