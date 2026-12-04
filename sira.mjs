import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits } from 'discord.js'
for (const l of readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '') }
const c = new Client({ intents: [GatewayIntentBits.Guilds] })
c.once('clientReady', async () => {
  const g = await c.guilds.fetch(process.env.DISCORD_GUILD_ID)
  await g.roles.fetch()
  const bot = g.roles.cache.find(r => r.managed && r.name.toLowerCase().includes('sytheris'))
  if (!bot) { console.log('bot rolu yok'); return c.destroy() }
  const SIRA = ['Doğukan', 'Selo', 'Emir', 'Sovereign', 'Archon', 'Curator', 'Inquisitor', 'Warden', 'Sentinel', 'Aspirant', 'Lorekeeper', 'Scribe', 'Chronomancer', 'Artificer', 'Relic Bearer', 'Archivist', 'Wordsmith', 'Keeper', 'Herald', 'Elder', 'Server Booster', 'Denizen', 'Wanderer', 'Nocturne', 'Devotee', 'Stranger', 'Silenced', 'Fallen']
  const liste = [bot, ...SIRA.map(n => g.roles.cache.find(r => r.name === n)).filter(Boolean)]
  const n = liste.length
  try {
    await g.roles.setPositions(liste.map((r, i) => ({ role: r, position: n - i })))
    console.log('SIRA OK')
  } catch (e) { console.log('HATA', e.message) }
  await g.roles.fetch()
  console.log(g.roles.cache.sort((a, b) => b.position - a.position).map(r => r.position + ' ' + r.name).join('\n'))
  c.destroy()
})
c.login(process.env.DISCORD_BOT_TOKEN)
