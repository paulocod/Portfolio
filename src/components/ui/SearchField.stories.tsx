import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import SearchField from './SearchField'

const meta = {
  component: SearchField,
  args: { label: 'Buscar', placeholder: 'Buscar por título' },
} satisfies Meta<typeof SearchField>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const HiddenLabel: Story = { args: { hideLabel: true } }

export const Filled: Story = { args: { defaultValue: 'idempotência' } }
