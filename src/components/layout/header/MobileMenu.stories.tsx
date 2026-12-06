import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { en } from '@/messages'
import { MobileMenu } from './MobileMenu'

const meta = {
  component: MobileMenu,
  args: { locale: 'en', pathname: '/en/projects' },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
} satisfies Meta<typeof MobileMenu>

export default meta

type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: en.Layout.MenuOpen }))
  },
}
