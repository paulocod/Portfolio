export const FEATURED_SLUGS = [
  'plataforma-de-servicos',
  'rede-de-maquinas',
  'pagamentos-e-cobranca',
] as const

export type FeaturedSlug = (typeof FEATURED_SLUGS)[number]
