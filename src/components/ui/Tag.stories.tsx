import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Tag from './Tag'

const meta = {
  component: Tag,
  args: { children: 'TypeScript' },
} satisfies Meta<typeof Tag>

export default meta

type Story = StoryObj<typeof meta>

export const Filled: Story = { args: { variant: 'filled' } }

export const Outline: Story = { args: { variant: 'outline' } }
