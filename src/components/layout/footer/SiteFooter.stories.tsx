import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import SiteFooter from './SiteFooter'

const meta = {
  component: SiteFooter,
  args: { locale: 'pt' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SiteFooter>

export default meta

type Story = StoryObj<typeof meta>

export const Portuguese: Story = {}

export const English: Story = { args: { locale: 'en' } }
