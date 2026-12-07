import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import {
  japaneseCharsOfSite,
  SITE_ROOTS,
  SUBSET_CHARS,
  SUBSET_FONT,
} from '../src/lib/fonts/notoSansJp.ts'

const { values } = parseArgs({ options: { fonte: { type: 'string' } } })
if (!values.fonte) {
  process.stderr.write('uso: npm run fonte:jp -- --fonte <caminho de NotoSansJP[wght].ttf>\n')
  process.exit(1)
}

const root = fileURLToPath(new URL('..', import.meta.url))
const source = resolve(values.fonte)
const chars = japaneseCharsOfSite(SITE_ROOTS.map((dir) => join(root, dir)))
const output = join(root, SUBSET_FONT)

const run = { stdio: 'inherit', env: { ...process.env, SOURCE_DATE_EPOCH: '0' } }

const work = mkdtempSync(join(tmpdir(), 'noto-sans-jp-'))
try {
  const instance = join(work, 'instance.ttf')
  const subset = join(work, 'subset.woff2')
  execFileSync('fonttools', ['varLib.instancer', '-q', source, 'wght=400:700', '-o', instance], run)
  execFileSync(
    'pyftsubset',
    [
      instance,
      `--text=${chars}`,
      '--flavor=woff2',
      '--name-IDs=0,1,2,3,4,5,6,13,14',
      `--output-file=${subset}`,
    ],
    run,
  )
  copyFileSync(subset, output)
  writeFileSync(join(root, SUBSET_CHARS), chars)
} finally {
  rmSync(work, { recursive: true, force: true })
}

process.stdout.write(`${chars} (${[...chars].length} caracteres): ${statSync(output).size} B\n`)
