import { spawn } from 'node:child_process'

const node = process.execPath
const children = []
let shuttingDown = false

function shutdown(code) {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of children) {
    if (!child.killed) child.kill()
  }
  process.exit(code)
}

function run(name, args) {
  const child = spawn(node, args, { stdio: ['inherit', 'pipe', 'pipe'] })
  children.push(child)

  child.stdout.on('data', (chunk) => process.stdout.write(`[${name}] ${chunk}`))
  child.stderr.on('data', (chunk) => process.stderr.write(`[${name}] ${chunk}`))

  child.on('exit', (code) => {
    if (shuttingDown) return
    console.log(`[${name}] terminó (código ${code ?? 0}). Cerrando...`)
    shutdown(code ?? 0)
  })

  return child
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

run('api', ['server/index.js'])
run('web', ['node_modules/vite/bin/vite.js', '--host', '0.0.0.0', '--port', '3000'])
