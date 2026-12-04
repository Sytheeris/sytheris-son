import { readFileSync } from 'node:fs'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const T = process.env.DISCORD_BOT_TOKEN
const G = process.env.DISCORD_GUILD_ID

const me = await fetch('https://discord.com/api/v10/users/@me/guilds/' + G, { headers: { Authorization: 'Bot ' + T } })
console.log('guild:', me.status, await me.text())

const body = {
  enabled: true,
  description: 'test',
  form_fields: [{ field_type: 'TERMS', label: 'ok', required: true, values: ['a'] }],
}

for (const method of ['PUT', 'PATCH', 'POST']) {
  const r = await fetch('https://discord.com/api/v10/guilds/' + G + '/member-verification', {
    method,
    headers: { Authorization: 'Bot ' + T, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  console.log(method, r.status, (await r.text()).slice(0, 300))
}