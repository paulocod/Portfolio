import { execFileSync } from 'node:child_process'
import { nextTag } from './release-tag-checks.mjs'

const tags = execFileSync('git', ['tag', '--list', 'v*'], { encoding: 'utf8' }).split('\n')
process.stdout.write(`${nextTag(process.argv[2], tags)}\n`)
