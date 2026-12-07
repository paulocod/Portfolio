import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import SectionHead from './SectionHead'

const meta = {
  component: SectionHead,
  args: {
    id: 'story-section',
    title: 'Projetos em destaque',
    eyebrow: 'Selecionados',
    jp: '作品',
    href: '/projetos',
    linkLabel: 'Ver todos',
  },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof SectionHead>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
