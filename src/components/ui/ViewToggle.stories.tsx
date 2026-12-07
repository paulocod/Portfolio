import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { en } from '@/messages'
import ViewToggle, { type View } from './ViewToggle'

const { Projects } = en

const meta = {
  component: ViewToggle,
  args: {
    value: 'grid',
    label: Projects.ViewLabel,
    gridLabel: Projects.ViewGrid,
    listLabel: Projects.ViewList,
  },
  render: (args) => {
    const [value, setValue] = useState<View>(args.value)
    return <ViewToggle {...args} value={value} onChange={setValue} />
  },
} satisfies Meta<typeof ViewToggle>

export default meta

type Story = StoryObj<typeof meta>

export const Grid: Story = {}

export const List: Story = { args: { value: 'list' } }
