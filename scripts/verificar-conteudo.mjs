import { verifyContent } from './verificar-conteudo-checks.mjs'

const { exitCode, output } = verifyContent({ root: process.cwd(), env: process.env })
process.stdout.write(output)
process.exitCode = exitCode
