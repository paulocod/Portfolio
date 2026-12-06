import { focusRing } from '@/components/ui/styles'

export const LABEL = 'm-0 font-mono text-label font-[400] tracking-label text-text-2 uppercase'

export const CARD_LINK = `group/card flex h-full flex-col border-bw border-solid border-divider bg-surface text-text no-underline shadow-2 transition-[transform,box-shadow] duration-160 ease-out motion-off:transition-none motion-on:hover:-translate-1 hover:shadow-3 ${focusRing}`

export const WIRE =
  'absolute top-3 right-3 grid size-[44px] place-items-center border-bw border-solid border-divider bg-bg [&_.wireframe]:size-[28px] group-hover/card:[&_.wireframe]:text-accent'

export const POST_TITLE = 'm-0 font-display font-bold tracking-[-0.04em] normal-case'

export const SWAP = '[#journal-filtros:target~&]:motion-on:animate-list-swap-in'

export const ACCENT_LABEL =
  'm-0 font-mono text-label font-[400] tracking-label leading-label text-accent-text uppercase'

export const STRIPES =
  'bg-[repeating-linear-gradient(135deg,var(--elevated)_0_var(--spacing-2),var(--surface)_var(--spacing-2)_var(--spacing-3))]'

export const SHARE_ITEM = `inline-flex min-h-[44px] cursor-pointer items-center rounded-0 border-bw border-solid border-divider bg-elevated px-3 py-1 font-mono text-caption font-bold tracking-caption text-text uppercase no-underline hover:border-border data-[state=copied]:border-success data-[state=failed]:border-error ${focusRing}`

export const BODY = [
  'max-w-[var(--measure-reading)] text-reading leading-reading',
  '[&>*]:m-0 [&>*+*]:mt-4',
  '[&_h2]:mt-5 [&_h2]:scroll-mt-6 [&_h2]:font-display [&_h2]:text-h2 [&_h2]:leading-[1.1] [&_h2]:font-bold [&_h2]:tracking-h2',
  '[&_h3]:font-display [&_h3]:text-h3 [&_h3]:leading-h3',
  '[&_a]:text-text [&_a]:decoration-accent [&_a]:[text-decoration-thickness:var(--bw)] [&_a]:underline-offset-[3px]',
  '[&_code]:font-mono [&_code]:text-[0.9em]',
  '[&_pre]:overflow-auto [&_pre]:border-bw [&_pre]:border-solid [&_pre]:border-divider [&_pre]:bg-surface [&_pre]:px-4 [&_pre]:py-3 [&_pre]:text-sm [&_pre]:leading-[1.6] [&_pre]:text-text-2',
  '[&_pre_code]:[font-size:inherit]',
  '[&_blockquote]:border-l-bw [&_blockquote]:border-solid [&_blockquote]:border-accent [&_blockquote]:pl-3 [&_blockquote]:text-text-2',
].join(' ')
