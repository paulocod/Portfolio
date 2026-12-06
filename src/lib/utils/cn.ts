import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const TEXT_SIZES = [
  'display-xl',
  'display-l',
  'h1',
  'h2',
  'h3',
  'body-l',
  'body',
  'reading',
  'label',
  'sm',
  'button',
  'caption',
]

const SHADOWS = ['1', '2', '3']

const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      'border-w': [{ border: ['bw'] }],
    },
    theme: {
      text: TEXT_SIZES,
      shadow: SHADOWS,
    },
  },
})

export const cn = (...inputs: ClassValue[]): string => merge(clsx(inputs))
