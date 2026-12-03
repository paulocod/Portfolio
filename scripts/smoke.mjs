import { existsSync, readFileSync } from 'node:fs'
import { formatReport, runSmoke } from './smoke-checks.mjs'

const base = process.env.SMOKE_BASE || 'http://localhost:3000'
const MANIFEST = '.next/prerender-manifest.json'

const isLocal = new URL(base).hostname === 'localhost'
const prerendered =
  isLocal && existsSync(MANIFEST)
    ? Object.keys(JSON.parse(readFileSync(MANIFEST, 'utf8')).routes)
    : []

process.stdout.write(`smoke em ${base}\n\n`)
const results = await runSmoke({ base, fetch, prerendered })
process.stdout.write(formatReport(results))
process.exitCode = results.every((result) => result.ok) ? 0 : 1
