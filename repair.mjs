import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits } from 'discord.js'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const SYM = {
  rules: '⸸', decrees: '✦', changelog: '❖', roles: '◈',
  parley: '⌁', anime: '✧', requests: '⟡', spoilers: '☾', memes: '⌖',
  translation: '✒', timing: '⧗', quality: '⚔', archive: '❖',
  audit: '⚔', bot: '⌘', reports: '✦', relics: '❖',
  Vespers: '☾', Crypt: '⸸', 'Bell Tower': '✦', Vigil: '⧗',
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] })

client.once('ready', async () => {
  const g = await client.guilds.fetch(process.env.DISCORD_GUILD_ID)
  let n = 0

  for (const ch of g.channels.cache.values()) {
    const m = ch.name.match(/^<:\w+:\d+>-(.+)$/)
    if (!m) continue
    const plain = m[1]
    const next = (SYM[plain] ?? '✦') + '-' + plain
    await ch.setName(next).catch(() => {})
    n++
    await new Promise((r) => setTimeout(r, 1200))
  }

  console.log('duzeltildi:', n)
  await client.destroy()
})

client.login(process.env.DISCORD_BOT_TOKEN)