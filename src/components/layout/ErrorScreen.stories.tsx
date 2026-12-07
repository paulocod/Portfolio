import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { en } from '@/messages'
import ErrorScreen from './ErrorScreen'

const meta = {
  component: ErrorScreen,
  args: { copy: en.Error, homeHref: '/en', onRetry: () => {} },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ErrorScreen>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Compact: Story = { args: { compact: true, headingLevel: 2 } }
