import { formatReport, runSmoke } from './smoke-checks.mjs'

const base = process.env.SMOKE_BASE || 'http://localhost:3000'

process.stdout.write(`smoke em ${base}\n\n`)
const results = await runSmoke({ base, fetch })
process.stdout.write(formatReport(results))
process.exitCode = results.every((result) => result.ok) ? 0 : 1
