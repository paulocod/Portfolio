import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'

const tag = cva(
  'inline-flex w-fit items-center rounded-0 border-bw border-solid border-divider font-mono text-caption tracking-caption leading-caption font-bold text-text uppercase',
  {
    variants: {
      variant: {
        filled: 'bg-elevated px-2 py-1',
        outline: 'bg-transparent px-2 py-0',
      },
    },
    defaultVariants: { variant: 'filled' },
  },
)

type TagProps = VariantProps<typeof tag> & { children: ReactNode }

const Tag = ({ children, variant }: TagProps) => (
  <span className={tag({ variant })}>{children}</span>
)

export default Tag
