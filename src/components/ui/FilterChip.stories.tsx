import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import FilterChip from './FilterChip'

const meta = {
  component: FilterChip,
  args: { pressed: false, children: 'Arquitetura' },
} satisfies Meta<typeof FilterChip>

export default meta

type Story = StoryObj<typeof meta>

export const Idle: Story = {}

export const Pressed: Story = { args: { pressed: true } }

export const Disabled: Story = { args: { disabled: true } }
