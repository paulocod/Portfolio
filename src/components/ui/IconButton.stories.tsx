import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import IconButton from './IconButton'
import { PauseIcon, ThemeIcon } from './icons'

const meta = {
  component: IconButton,
  args: { label: 'Alternar tema', icon: <ThemeIcon /> },
} satisfies Meta<typeof IconButton>

export default meta

type Story = StoryObj<typeof meta>

export const Theme: Story = {}

export const Pause: Story = { args: { label: 'Pausar movimento', icon: <PauseIcon /> } }

export const Disabled: Story = { args: { disabled: true } }
