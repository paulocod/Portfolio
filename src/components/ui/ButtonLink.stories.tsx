import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import ButtonLink from './ButtonLink'

const meta = {
  component: ButtonLink,
  args: { href: '/projetos', children: 'Ver projetos' },
} satisfies Meta<typeof ButtonLink>

export default meta

type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = { args: { variant: 'secondary' } }

export const Disabled: Story = { args: { disabled: true } }
