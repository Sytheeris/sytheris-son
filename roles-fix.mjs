import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits } from 'discord.js'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] })

client.once('ready', async () => {
  const g = await client.guilds.fetch(process.env.DISCORD_GUILD_ID)
  const me = await g.members.fetchMe()
  const top = me.roles.highest

  console.log('bot rolu:', top.name, '| pozisyon:', top.position)
  console.log('toplam rol:', g.roles.cache.size)

  const list = [...g.roles.cache.values()].filter((r) => r.name !== '@everyone' && !r.managed).sort((a, b) => b.position - a.position)
  const blocked = list.filter((r) => r.position >= top.position)
  console.log('botun ustunde kalan:', blocked.length)

  for (const r of list) {
    if (!r.hoist) {
      await r.setHoist(true).catch(() => {})
      console.log('hoist acildi:', r.name)
    }
  }

  try {
    await g.roles.setPositions(list.map((r, i) => ({ role: r.id, position: list.length - i })))
    console.log('siralama uygulandi')
  } catch (e) {
    console.log('SIRALAMA BASARISIZ:', e.message)
  }

  console.log('--- sonuc ---')
  for (const r of [...g.roles.cache.values()].filter((r) => r.name !== '@everyone' && !r.managed).sort((a, b) => b.position - a.position)) {
    console.log(r.position, r.hoist ? 'HOIST' : 'duz', r.name)
  }

  await client.destroy()
})

client.login(process.env.DISCORD_BOT_TOKEN)