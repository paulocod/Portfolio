import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { SiteHeaderView } from './SiteHeaderView'

const meta = {
  component: SiteHeaderView,
  args: { locale: 'pt', pathname: '/pt/projetos' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SiteHeaderView>

export default meta

type Story = StoryObj<typeof meta>

export const Desktop: Story = {}

export const Mobile: Story = { globals: { viewport: { value: 'mobile1', isRotated: false } } }
