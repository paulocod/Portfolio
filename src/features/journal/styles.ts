import { focusRing } from '@/components/ui/styles'

export const LABEL = 'm-0 font-mono text-label font-[400] tracking-label text-text-2 uppercase'

export const CARD_LINK = `group/card flex h-full flex-col border-bw border-solid border-divider bg-surface text-text no-underline shadow-2 transition-[transform,box-shadow] duration-160 ease-out motion-off:transition-none motion-on:hover:-translate-1 hover:shadow-3 ${focusRing}`

export const WIRE =
  'absolute top-3 right-3 grid size-[44px] place-items-center border-bw border-solid border-divider bg-bg [&_.wireframe]:size-[28px] group-hover/card:[&_.wireframe]:text-accent'

export const POST_TITLE = 'm-0 font-display font-bold tracking-[-0.04em] normal-case'

export const SWAP = '[#journal-filtros:target~&]:motion-on:animate-list-swap-in'
