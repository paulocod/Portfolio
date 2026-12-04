export const layers = [
  ['ui', 'utils', 'styles', 'messages', 'fonts'],
  ['content', 'theme'],
  ['motion', 'i18n'],
  ['reveal', 'scene', 'transition', 'layout'],
  ['seo'],
  ['projects', 'case'],
  ['about', 'contact', 'experience', 'journal', 'notfound'],
  ['home'],
]

export const edge = ['app', 'proxy']

export const outOfProduction = ['repo', 'perf']

const TESTS = '\\.test\\.tsx?$'

const layerOf = new Map(layers.flatMap((folders, index) => folders.map((name) => [name, index])))

const forbiddenFor = (folder) => {
  const own = layerOf.get(folder)
  const higher = [...layerOf].filter(([name, layer]) => layer >= own && name !== folder)
  return [...higher.map(([name]) => name), ...edge, ...outOfProduction].sort()
}

const target = (names) => `^src/(${names.join('|')})(/|\\.tsx?$)`

const folderRules = [...layerOf.keys()].map((folder) => ({
  name: `camada-${folder}`,
  comment: `${folder} não importa de camada igual ou maior (docs/camadas-de-import.md)`,
  severity: 'error',
  from: { path: `^src/${folder}/`, pathNot: TESTS },
  to: { path: target(forbiddenFor(folder)) },
}))

export default {
  forbidden: folderRules,
  options: {
    doNotFollow: { path: 'node_modules' },
    parser: 'swc',
    tsConfig: { fileName: 'tsconfig.json' },
  },
}
