import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Eyebrow from './Eyebrow'
import PageHero from './PageHero'

const meta = {
  component: PageHero,
  args: {
    labelledBy: 'story-title',
    dots: 'always',
    className: 'flex flex-col gap-4 py-5 tablet:gap-3 tablet:py-6',
    children: (
      <>
        <Eyebrow from="tablet">Projetos</Eyebrow>
        <h1
          id="story-title"
          className="m-0 font-display text-display-l leading-display-xl font-bold tracking-display-l uppercase"
        >
          Trabalho
        </h1>
      </>
    ),
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PageHero>

export default meta

type Story = StoryObj<typeof meta>

export const DotsAlways: Story = {}

export const DotsFromLaptop: Story = { args: { dots: 'laptop' } }
