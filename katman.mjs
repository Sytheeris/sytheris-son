import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits, PermissionFlagsBits as P, PermissionsBitField } from 'discord.js'
for (const l of readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '') }

const UYE = ['Rabia', 'Denizen', 'Wanderer', 'Nocturne', 'Devotee', 'Elder', 'Server Booster']
const STAFF = ['Aspirant', 'Sentinel', 'Warden', 'Inquisitor', 'Curator', 'Archon', 'Sovereign', 'Doğukan', 'Selo', 'Emir', 'Lorekeeper', 'Scribe', 'Chronomancer', 'Artificer', 'Relic Bearer', 'Archivist', 'Wordsmith', 'Keeper', 'Herald']
const bits = arr => new PermissionsBitField(arr).bitfield.toString()

const c = new Client({ intents: [GatewayIntentBits.Guilds] })
c.once('clientReady', async () => {
  const g = await c.guilds.fetch(process.env.DISCORD_GUILD_ID)
  await g.channels.fetch()
  const rol = n => g.roles.cache.find(r => r.name === n)

  const kat = n => g.channels.cache.find(x => x.type === 4 && x.name.includes(n))
  const KATMAN = [
    ['entrance', { herkes: { allow: [P.ViewChannel, P.ReadMessageHistory], deny: [P.SendMessages] }, uye: { allow: [P.ViewChannel, P.ReadMessageHistory] } }],
    ['general', { herkes: { deny: [P.ViewChannel] }, uye: { allow: [P.ViewChannel, P.ReadMessageHistory] } }],
    ['voice', { herkes: { deny: [P.ViewChannel, P.Connect] }, uye: { allow: [P.ViewChannel, P.Connect, P.Speak, P.UseVAD] } }],
    ['vault', { herkes: { deny: [P.ViewChannel] }, staff: { allow: [P.ViewChannel, P.ReadMessageHistory] }, uye: { allow: [P.ViewChannel, P.ReadMessageHistory] } }],
    ['studio', { herkes: { deny: [P.ViewChannel] }, staff: { allow: [P.ViewChannel, P.ReadMessageHistory] } }],
    ['relics', { herkes: { deny: [P.ViewChannel] }, uye: { allow: [P.ViewChannel, P.ReadMessageHistory] } }]
  ]

  for (const [ad, kural] of KATMAN) {
    const k = kat(ad)
    if (!k) { console.log('kategori yok:', ad); continue }
    const ow = [{ id: g.roles.everyone.id, type: 0, allow: bits(kural.herkes.allow ?? []), deny: bits(kural.herkes.deny ?? []) }]
    for (const n of UYE) { const r = rol(n); if (r && kural.uye) ow.push({ id: r.id, type: 0, allow: bits(kural.uye.allow), deny: '0' }) }
    for (const n of STAFF) { const r = rol(n); if (r) ow.push({ id: r.id, type: 0, allow: bits((kural.staff ?? kural.uye ?? { allow: [P.ViewChannel] }).allow), deny: '0' }) }
    try { await k.permissionOverwrites.set(ow); console.log('KATMAN OK', ad, ow.length + ' kural') }
    catch (e) { console.log('KATMAN HATA', ad, e.message) }
    await new Promise(x => setTimeout(x, 500))
  }

  const kanal = n => g.channels.cache.find(x => x.name === n)
  const rapor = kanal('✦--reports--♡')
  if (rapor) { await rapor.permissionOverwrites.edit(g.roles.everyone.id, { ViewChannel: false }); await rapor.permissionOverwrites.edit(rol('Denizen').id, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true }); console.log('rapor: uyeye acik') }
  const botK = kanal('⌘--bot--✧')
  if (botK) { await botK.permissionOverwrites.edit(rol('Denizen').id, { ViewChannel: true, SendMessages: true }); console.log('bot: uyeye acik') }

  for (const [n, sn] of [['✿--memes--୨', 5], ['⌁--clips--✧', 10]]) { const k = kanal(n); if (k) await k.setRateLimitPerUser(sn).catch(() => {}) }
  console.log('yavas mod: meme 5sn, klip 10sn')
  c.destroy()
})
c.login(process.env.DISCORD_BOT_TOKEN)
