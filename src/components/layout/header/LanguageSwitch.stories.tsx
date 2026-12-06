import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { LanguageSwitch } from './LanguageSwitch'

const meta = {
  component: LanguageSwitch,
  args: { locale: 'pt', pathname: '/pt/projetos' },
} satisfies Meta<typeof LanguageSwitch>

export default meta

type Story = StoryObj<typeof meta>

export const Portuguese: Story = {}

export const English: Story = { args: { locale: 'en', pathname: '/en/projects' } }
