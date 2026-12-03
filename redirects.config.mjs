const defaultLocale = 'en'

const legacyPaths = ['lab', 'escrita']

export const redirects = async () =>
  legacyPaths.flatMap((path) => [
    { source: `/${path}`, destination: `/${defaultLocale}/journal`, permanent: true },
    { source: `/:locale(en|pt)/${path}`, destination: '/:locale/journal', permanent: true },
  ])
