import { readFileSync } from 'node:fs'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

async function main() {
  const { resolveSource } = await import('../lib/anizm/resolve')
  const log: string[] = []
  const t0 = Date.now()
  const out = await resolveSource(16498, 1, true, log).catch((e) => {
    console.log('HATA', e.message)
    return null
  })
  console.log('sure', Date.now() - t0, 'ms')
  console.log('log', log)
  console.log('sonuc', out)
}

main()