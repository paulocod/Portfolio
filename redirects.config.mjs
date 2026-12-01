const OLD_SECTIONS = ['lab', 'escrita']

export const redirects = async () =>
  OLD_SECTIONS.map((section) => ({
    source: `/:locale(pt|en)/${section}/:path*`,
    destination: '/:locale/journal',
    permanent: true,
  }))
