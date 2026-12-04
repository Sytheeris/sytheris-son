import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits } from 'discord.js'
for (const l of readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '') }
const c = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] })
c.once('clientReady', async () => {
  const g = await c.guilds.fetch(process.env.DISCORD_GUILD_ID)
  await g.roles.fetch()
  const bul = n => g.roles.cache.find(r => r.name === n)
  const bot = g.roles.cache.find(r => r.managed && r.name.toLowerCase().includes('sytheris'))
  const hedef = ['Doğukan', 'Selo', 'Emir'].map(bul).filter(Boolean)
  const enUst = Math.max(...g.roles.cache.map(r => r.position))
  const dizi = []
  hedef.forEach((r, x) => dizi.push({ role: r, position: enUst + 3 - x }))
  if (bot) dizi.push({ role: bot, position: enUst })
  try {
    await g.roles.setPositions(dizi)
    console.log('POZISYON OK')
  } catch (e) { console.log('POZISYON HATA', e.message) }
  await g.roles.fetch()
  console.log(g.roles.cache.sort((a, b) => b.position - a.position).map(r => r.position + ' ' + r.name).slice(0, 8).join('\n'))

  const uyeler = await g.members.fetch()
  console.log('\nUYELER:')
  for (const m of uyeler.values()) console.log(m.user.id, '|', m.user.username, '|', m.displayName)
  for (const ad of ['doğukan', 'dogukan', 'selo', 'emir']) {
    const r = g.roles.cache.find(x => x.name.toLowerCase() === ad)
    const u = uyeler.find(m => (m.displayName + ' ' + m.user.username).toLowerCase().includes(ad))
    if (r && u) { await u.roles.add(r).catch(e => console.log('atama hata', e.message)); console.log('ATANDI', ad, '->', u.displayName) }
  }
  c.destroy()
})
c.login(process.env.DISCORD_BOT_TOKEN)
