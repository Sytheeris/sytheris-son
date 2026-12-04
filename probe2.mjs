import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits } from 'discord.js'
for (const l of readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '') }
const c = new Client({ intents: [GatewayIntentBits.Guilds] })
c.once('clientReady', async () => {
  const g = await c.guilds.fetch(process.env.DISCORD_GUILD_ID)
  await g.roles.fetch()
  const bot = g.roles.cache.find(r => r.managed && r.name.toLowerCase().includes('sytheris'))
  const booster = g.roles.cache.find(r => r.name === 'Server Booster')
  const dogu = g.roles.cache.find(r => r.name === 'Doğukan')

  for (const [ad, islem] of [
    ['bot -> 40', () => g.roles.setPositions([{ role: bot, position: 40 }])],
    ['booster -> 5', () => g.roles.setPositions([{ role: booster, position: 5 }])],
    ['dogukan -> 27', () => g.roles.setPositions([{ role: dogu, position: 27 }])]
  ]) {
    try { await islem(); console.log(ad, 'OK') } catch (e) { console.log(ad, 'HATA', e.message) }
    await new Promise(r => setTimeout(r, 1200))
    await g.roles.fetch()
    console.log('   durum:', g.roles.cache.sort((a, b) => b.position - a.position).slice(0, 5).map(r => r.position + ' ' + r.name).join(' | '))
  }
  c.destroy()
})
c.login(process.env.DISCORD_BOT_TOKEN)
