import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Eyebrow from './Eyebrow'

const meta = {
  component: Eyebrow,
  args: { from: 'tablet', children: 'Projetos' },
} satisfies Meta<typeof Eyebrow>

export default meta

type Story = StoryObj<typeof meta>

export const FromTablet: Story = {}

export const FromLaptop: Story = { args: { from: 'laptop' } }
