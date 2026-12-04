import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits, PermissionFlagsBits as P } from 'discord.js'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] })

const ROLES = [
  ['⛧ . ✦ . founder . εη . η3', 0x8f1d2c, 0x5a2f86, 0x1a1820, [P.Administrator], true],
  ['✧ . ❁ . admin . ✦ . ♡', 0x6b2f86, 0x9c6f88, 0x1a1820, [P.ManageGuild, P.ManageRoles, P.ManageChannels], true],
  ['❀ . ୨ . secretary . ୧ . ✧', 0x9c6f88, 0xc9c3b6, 0x1a1820, [P.ManageMessages, P.ModerateMembers], true],
  ['☆ . ୨୧ . mod . ◡ . ε', 0x453f4d, 0x6b2f86, 0x1a1820, [P.ModerateMembers, P.KickMembers, P.ManageMessages], true],
  ['✂ . ⤫ . helper . ✦ . ୭', 0x453f4d, 0x9c6f88, 0x1a1820, [P.ManageMessages], true],
  ['☆ . trial staff . ≧◡≦ . ✧', 0x33303a, 0x453f4d, 0x1a1820, [P.ManageMessages], true],
  ['✧ . ✒ . head tl . ୨୧ . ❀', 0x6b2f86, 0xc9c3b6, 0x1a1820, [], true],
  ['✎ . ✦ . translator . ✧ . ୨', 0x453f4d, 0xc9c3b6, 0x1a1820, [], true],
  ['⧗ . ☆ . timer . ◡ . ✦', 0x453f4d, 0x9c6f88, 0x1a1820, [], true],
  ['⌘ . ✧ . bot dev . ⛧ . ✦', 0x33303a, 0x6b2f86, 0x1a1820, [], true],
  ['✦ . ❀ . uploader . ୨ . ✧', 0x33303a, 0x9c6f88, 0x1a1820, [], true],
  ['◈ . ✧ . katalog . ✦ . ୨', 0x6b2f86, 0x33303a, 0x1a1820, [], true],
  ['⸸ . ✒ . ceviri . ✧ . ❀', 0x8f1d2c, 0xc9c3b6, 0x1a1820, [], true],
  ['❖ . ☾ . arsiv . ✦ . ୨', 0x453f4d, 0x33303a, 0x1a1820, [], true],
  ['⚔ . ✧ . moderasyon . ⛧ . ✦', 0x8f1d2c, 0x453f4d, 0x1a1820, [], true],
  ['☾ . ☆ . etkinlik . ◡ . ✦', 0x9c6f88, 0x6b2f86, 0x1a1820, [], true],
  ['⸸ . ★ . veteran . ⋔ . ✦', 0xc9c3b6, 0x453f4d, 0x1a1820, [], false],
  ['✧ . ❁ . member . ✦ . ♡', 0x232028, 0x453f4d, 0x1a1820, [], false],
  ['⌁ . ☆ . lurker . ◡ . ✧', 0x232028, 0x33303a, 0x1a1820, [], false],
  ['☾ . ✧ . night owl . ✦ . ୨', 0x1a1820, 0x453f4d, 0x1a1820, [], false],
  ['✿ . ❀ . weeb . ୨ . ✧', 0x1a1820, 0x9c6f88, 0x1a1820, [], false],
  ['⸸ . ✦ . guest . ⌁ . ☆', 0x1a1820, 0x232028, 0x1a1820, [], false],
  ['♱ . ☆ . muted . ◡ . ✦', 0x33303a, 0x1a1820, 0x1a1820, [], false],
  ['⚰ . ✧ . retired . ✦ . ୨', 0x232028, 0x1a1820, 0x1a1820, [], false],
]

client.once('clientReady', async () => {
  const g = await client.guilds.fetch(process.env.DISCORD_GUILD_ID)
  for (const r of g.roles.cache.values()) {
    if (!r.managed && r.name !== '@everyone') await r.delete().catch(() => {})
  }
  console.log('eski roller silindi')

  const made = []
  for (const [name, c1, c2, c3, perms, hoist] of ROLES) {
    let r = await g.roles
      .create({ name, permissions: perms, hoist, mentionable: hoist, colors: { primaryColor: c1, secondaryColor: c2, tertiaryColor: c3 } })
      .catch(() => null)
    if (!r) r = await g.roles.create({ name, color: c1, permissions: perms, hoist, mentionable: hoist }).catch(() => null)
    if (r) made.push(r)
    await new Promise((x) => setTimeout(x, 250))
  }

  const payload = made.map((r, i) => ({ role: r.id, position: made.length - i }))
  await g.roles.setPositions(payload).catch((e) => console.log('hiyerarsi:', e.message))

  console.log('rol:', made.length, '| gradyan:', made.filter((r) => r.colors?.primaryColor).length)
  await client.destroy()
})

client.login(process.env.DISCORD_BOT_TOKEN)