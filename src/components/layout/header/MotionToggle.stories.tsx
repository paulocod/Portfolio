import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import MotionToggle from './MotionToggle'

const meta = {
  component: MotionToggle,
} satisfies Meta<typeof MotionToggle>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
