const TESTS = '\\.test\\.tsx?$'

export default {
  forbidden: [
    {
      name: 'feature-nao-importa-feature',
      severity: 'error',
      from: { path: '^src/features/([^/]+)/', pathNot: TESTS },
      to: { path: '^src/features/(?!$1/)' },
    },
    {
      name: 'compartilhado-nao-importa-feature',
      severity: 'error',
      from: { path: '^src/(lib|components)/', pathNot: TESTS },
      to: { path: '^src/features/' },
    },
    {
      name: 'ninguem-importa-app',
      severity: 'error',
      from: { path: '^src/(?!app/)', pathNot: TESTS },
      to: { path: '^src/app/' },
    },
    {
      name: 'so-o-iso-canvas-importa-three',
      severity: 'error',
      from: { pathNot: '^src/lib/scene/IsoCanvas\\.tsx$' },
      to: { path: 'node_modules/(three|@react-three)/' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    parser: 'swc',
    tsConfig: { fileName: 'tsconfig.json' },
  },
}
