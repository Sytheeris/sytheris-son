import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits, PermissionFlagsBits as P } from 'discord.js'
for (const l of readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '') }
const c = new Client({ intents: [GatewayIntentBits.Guilds] })
c.once('clientReady', async () => {
  const g = await c.guilds.fetch(process.env.DISCORD_GUILD_ID)
  await g.roles.fetch()
  const r = g.roles.cache.find(x => x.name === 'Rabia')
  if (!r) { console.log('Rabia yok'); return c.destroy() }

  await r.setPermissions([P.ViewChannel, P.ReadMessageHistory, P.AddReactions, P.UseApplicationCommands, P.Connect, P.Speak, P.UseVAD, P.ChangeNickname, P.SendMessages, P.CreatePublicThreads, P.SendMessagesInThreads, P.AttachFiles, P.EmbedLinks, P.UseExternalEmojis, P.UseExternalStickers])
  console.log('YETKI: uye seviyesi')

  const SIRA = ['Doğukan', 'Selo', 'Emir', 'Sovereign', 'Archon', 'Curator', 'Inquisitor', 'Warden', 'Sentinel', 'Aspirant', 'Lorekeeper', 'Scribe', 'Chronomancer', 'Artificer', 'Relic Bearer', 'Archivist', 'Wordsmith', 'Keeper', 'Herald', 'Elder', 'Server Booster', 'Rabia', 'Denizen', 'Wanderer', 'Nocturne', 'Devotee', 'Stranger', 'Silenced', 'Fallen']
  const bot = g.roles.cache.find(x => x.managed && x.name.toLowerCase().includes('sytheris'))
  const liste = [bot, ...SIRA.map(n => g.roles.cache.find(x => x.name === n)).filter(Boolean)]
  try {
    await g.roles.setPositions(liste.map((x, i) => ({ role: x, position: liste.length - i })))
    console.log('SIRA OK')
  } catch (e) { console.log('SIRA HATA', e.message) }
  await g.roles.fetch()
  console.log(g.roles.cache.sort((a, b) => b.position - a.position).map(x => x.position + ' ' + x.name).join('\n'))
  c.destroy()
})
c.login(process.env.DISCORD_BOT_TOKEN)
