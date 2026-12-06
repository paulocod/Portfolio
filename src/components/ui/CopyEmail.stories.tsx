import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { en } from '@/messages'
import CopyEmail from './CopyEmail'

const { Contact } = en

const meta = {
  component: CopyEmail,
  args: {
    email: 'ola@exemplo.dev',
    targetId: 'story-email',
    labels: {
      copy: Contact.Copy,
      copied: Contact.Copied,
      failed: Contact.CopyFailed,
      copiedAnnounce: Contact.CopiedAnnounce,
      failedAnnounce: Contact.CopyFailedAnnounce,
    },
  },
  render: (args) => (
    <div className="flex flex-col items-start gap-3">
      <span id={args.targetId}>{args.email}</span>
      <CopyEmail {...args} />
    </div>
  ),
} satisfies Meta<typeof CopyEmail>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
