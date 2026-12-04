import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits, PermissionFlagsBits as P } from 'discord.js'
for (const l of readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '') }

const TEMEL = [P.ViewChannel, P.ReadMessageHistory, P.AddReactions, P.UseApplicationCommands, P.Connect, P.Speak, P.UseVAD, P.ChangeNickname]
const SOHBET = [...TEMEL, P.SendMessages, P.CreatePublicThreads, P.SendMessagesInThreads, P.AttachFiles]
const TAM = [...SOHBET, P.EmbedLinks, P.UseExternalEmojis, P.UseExternalStickers]

const HARITA = {
  '@everyone': TEMEL,
  'Fallen': [...TEMEL, P.AddReactions],
  'Silenced': TEMEL,
  'Stranger': SOHBET,
  'Wanderer': SOHBET,
  'Devotee': TAM,
  'Nocturne': TAM,
  'Denizen': TAM,
  'Server Booster': [...TAM, P.ChangeNickname],
  'Elder': [...TAM, P.MentionEveryone],
  'Herald': [...TAM, P.MentionEveryone, P.ManageEvents],
  'Keeper': [...TAM, P.ManageMessages, P.ManageThreads],
  'Wordsmith': [...TAM, P.AttachFiles],
  'Archivist': [...TAM, P.ManageMessages, P.ManageThreads],
  'Relic Bearer': [...TAM, P.AttachFiles, P.EmbedLinks],
  'Artificer': [...TAM, P.ManageMessages, P.ViewAuditLog],
  'Chronomancer': [...TAM, P.AttachFiles],
  'Scribe': [...TAM, P.AttachFiles],
  'Lorekeeper': [...TAM, P.ManageMessages, P.ManageThreads, P.MentionEveryone, P.ManageEvents],
  'Aspirant': [...TAM, P.ManageMessages],
  'Sentinel': [...TAM, P.ManageMessages, P.ManageThreads],
  'Warden': [...TAM, P.ManageMessages, P.ManageThreads, P.KickMembers, P.ModerateMembers, P.ViewAuditLog],
  'Inquisitor': [...TAM, P.ManageMessages, P.ManageThreads, P.KickMembers, P.ModerateMembers, P.ViewAuditLog, P.MentionEveryone, P.ManageNicknames],
  'Curator': [...TAM, P.ManageMessages, P.ManageThreads, P.KickMembers, P.ModerateMembers, P.ViewAuditLog, P.MentionEveryone, P.ManageNicknames, P.ManageGuild, P.ManageEvents, P.ManageWebhooks, P.PinMessages, P.CreateInstantInvite],
  'Archon': [P.Administrator],
  'Sovereign': [P.Administrator],
  'Rabia': [P.Administrator],
  'Doğukan': [P.Administrator],
  'Selo': [P.Administrator],
  'Emir': [P.Administrator]
}

const c = new Client({ intents: [GatewayIntentBits.Guilds] })
c.once('clientReady', async () => {
  const g = await c.guilds.fetch(process.env.DISCORD_GUILD_ID)
  await g.roles.fetch()
  let ok = 0, yok = []
  for (const [ad, izin] of Object.entries(HARITA)) {
    const r = ad === '@everyone' ? g.roles.everyone : g.roles.cache.find(x => x.name === ad)
    if (!r) { yok.push(ad); continue }
    if (r.managed && ad !== 'Server Booster') continue
    try { await r.setPermissions(izin); ok++; console.log('OK', ad, izin.length + ' izin') }
    catch (e) { console.log('HATA', ad, e.message) }
    await new Promise(x => setTimeout(x, 400))
  }
  console.log('uygulanan: ' + ok + (yok.length ? ' | yok: ' + yok.join(', ') : ''))
  c.destroy()
})
c.login(process.env.DISCORD_BOT_TOKEN)
