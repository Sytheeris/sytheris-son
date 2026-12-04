import { existsSync, readFileSync } from 'node:fs'
import { ChannelType, Client, GatewayIntentBits, PermissionFlagsBits as P } from 'discord.js'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const TOKEN = process.env.DISCORD_BOT_TOKEN
const GUILD = process.env.DISCORD_GUILD_ID
if (!TOKEN || !GUILD) throw new Error('token / guild eksik')

const C = { void: 0x1a1820, ink: 0x232028, ash: 0x33303a, dusk: 0x453f4d, rose: 0x9c6f88, violet: 0x6b2f86, blood: 0x8f1d2c, bone: 0xc9c3b6 }

const ROLES = [
  ['⛧ . ✦ . founder . εη . η3', C.blood, [P.Administrator], true],
  ['✧ . ❁ . admin . ✦ . ♡', C.violet, [P.ManageGuild, P.ManageRoles, P.ManageChannels], true],
  ['❀ . ୨ . secretary . ୧ . ✧', C.rose, [P.ManageMessages, P.ModerateMembers], true],
  ['☆ . ୨୧ . mod . ◡ . ε', C.dusk, [P.ModerateMembers, P.KickMembers, P.ManageMessages], true],
  ['✂ . ⤫ . helper . ✦ . ୭', C.dusk, [P.ManageMessages], true],
  ['☆ . trial staff . ≧◡≦ . ✧', C.ash, [P.ManageMessages], true],
  ['✧ . ✒ . head tl . ୨୧ . ❀', C.violet, [], true],
  ['✎ . ✦ . translator . ✧ . ୨', C.dusk, [], true],
  ['⧗ . ☆ . timer . ◡ . ✦', C.dusk, [], true],
  ['⌘ . ✧ . bot dev . ⛧ . ✦', C.ash, [], true],
  ['✦ . ❀ . uploader . ୨ . ✧', C.ash, [], true],
  ['⸸ . ★ . veteran . ⋔ . ✦', C.bone, [], false],
  ['✧ . ❁ . member . ✦ . ♡', C.ink, [], false],
  ['⌁ . ☆ . lurker . ◡ . ✧', C.ink, [], false],
  ['☾ . ✧ . night owl . ✦ . ୨', C.void, [], false],
  ['✿ . ❀ . weeb . ୨ . ✧', C.void, [], false],
  ['⸸ . ✦ . guest . ⌁ . ☆', C.void, [], false],
  ['♱ . ☆ . muted . ◡ . ✦', C.ash, [], false],
  ['⚰ . ✧ . retired . ✦ . ୨', C.ink, [], false],
]

const T = ChannelType.GuildText
const V = ChannelType.GuildVoice
const SEP = (n) => '⌣ ✧ ⌣ ୨୧ ⌣ ' + n + ' ⌣ ✧ ⌣'

const TREE = [
  [SEP('entrance'), [
    ['✧ . ୨୧ . verify . ✦', T, 'public', 'staff', 'verify to enter'],
    ['☆ . ✦ . announcements . ✧', T, 'public', 'staff', 'staff only'],
    ['❀ . ୨୧ . rules . ♡', T, 'public', 'staff', 'read first'],
    ['✧ . ✦ . roles . ◈', T, 'public', 'staff', 'pick your glyphs'],
    ['☆ . ❁ . introductions . ✧', T, 'public', 'member', 'say hello'],
  ]],
  [SEP('general'), [
    ['✧ . ୨୧ . chat . ✦', T, 'public', 'member', 'anything'],
    ['❀ . ✦ . anime . ♡', T, 'public', 'member', 'what you watch'],
    ['☆ . ☾ . seasonal . ✧', T, 'public', 'member', 'this season'],
    ['✧ . ✿ . manga . ❀', T, 'public', 'member', 'panels'],
    ['❀ . ⟡ . suggest . ✦', T, 'public', 'member', 'request a title'],
    ['☆ . ⌁ . clips . ✧', T, 'public', 'member', 'best moments'],
    ['✧ . ⸸ . spoilers . ☾', T, 'public', 'member', 'spoilers allowed'],
    ['❀ . ✿ . memes . ୨', T, 'public', 'member', ''],
  ]],
  [SEP('studio'), [
    ['✧ . ✒ . translation . ୨୧', T, 'staff', 'translator', 'translator desk'],
    ['☆ . ⧗ . timing . ✦', T, 'staff', 'translator', 'subtitle timing'],
    ['❀ . ✦ . qc . ⚔', T, 'staff', 'staff', 'quality check'],
    ['✧ . ❁ . archive . ୨', T, 'staff', 'staff', 'finished files'],
  ]],
  [SEP('voice'), [
    ['☆ . ⌁ . lounge . ◡', V, '', '', ''],
    ['✧ . ☾ . crypt . ⸸', V, '', '', ''],
    ['❀ . ୨୧ . watch party . ✦', V, '', '', ''],
    ['☆ . ✦ . bell tower . ♱', V, '', '', ''],
  ]],
  [SEP('vault'), [
    ['✧ . ⚔ . audit . ✦', T, 'staff', 'staff', 'moderation log'],
    ['☆ . ⌘ . bot . ✧', T, 'staff', 'staff', 'commands'],
    ['❀ . ✦ . reports . ♡', T, 'staff', 'member', 'complaints'],
  ]],
  [SEP('relics'), [
    ['✧ . ⚰ . relics . ୨୧', T, 'public', 'staff', 'retired'],
  ]],
]

const client = new Client({ intents: [GatewayIntentBits.Guilds] })

client.once('ready', async () => {
  const g = await client.guilds.fetch(GUILD)
  console.log('guild:', g.name)

  for (const ch of g.channels.cache.values()) await ch.delete().catch(() => {})
  for (const r of g.roles.cache.values()) {
    if (!r.managed && r.name !== '@everyone') await r.delete().catch(() => {})
  }
  for (const e of g.emojis.cache.values()) await e.delete().catch(() => {})
  console.log('temizlendi')

  await g.edit({ name: '✧ sytheris ✦', defaultMessageNotifications: 1, verificationLevel: 2 }).catch(() => {})

  if (existsSync('assets/discord/emblem.png') && existsSync('assets/discord/banner.png')) {
    await g.edit({ icon: readFileSync('assets/discord/emblem.png'), banner: readFileSync('assets/discord/banner.png') }).catch(() => {})
  }

  const roles = {}
  for (const [name, color, perms, hoist] of ROLES) {
    const r = await g.roles
      .create({ name, color, permissions: perms, hoist, mentionable: hoist, reason: 'aesthetic build' })
      .catch((e) => {
        console.log('rol hata:', name, e.message)
        return null
      })
    if (r) roles[name] = r
  }

  const order = ROLES.map((x) => roles[x[0]]).filter(Boolean)
  const payload = order.map((r, i) => ({ role: r.id, position: order.length - i }))
  try {
    await g.roles.setPositions(payload)
    console.log('hiyerarsi uygulandi')
  } catch (e) {
    console.log('HIYERARSI BASARISIZ:', e.message, '-> bot rolunu en uste tasi')
  }

  const pick = (frag) => order.filter((r) => r.name.includes(' . ' + frag + ' . ') || r.name.includes('. ' + frag + ' .'))
  const everyone = g.roles.everyone
  let made = 0

  for (const [catName, list] of TREE) {
    const cat = await g.channels.create({ name: catName, type: ChannelType.GuildCategory }).catch(() => null)
    if (!cat) continue

    for (const [name, type, read, write, topic] of list) {
      const ch = await g.channels
        .create(type === V ? { name, type: V, parent: cat.id } : { name, type: T, parent: cat.id, topic })
        .catch(() => null)
      if (!ch) continue
      made++
      if (type !== T) continue

      const ow = []
      if (read === 'staff') {
        ow.push({ id: everyone.id, deny: [P.ViewChannel] })
        for (const f of ['founder', 'admin', 'secretary', 'mod', 'head tl', 'translator']) for (const r of pick(f)) ow.push({ id: r.id, allow: [P.ViewChannel] })
      }
      if (write === 'staff') {
        ow.push({ id: everyone.id, deny: [P.SendMessages] })
        for (const f of ['founder', 'admin', 'secretary']) for (const r of pick(f)) ow.push({ id: r.id, allow: [P.SendMessages] })
      }
      if (write === 'translator') {
        ow.push({ id: everyone.id, deny: [P.SendMessages] })
        for (const f of ['founder', 'admin', 'secretary', 'head tl', 'translator', 'timer']) for (const r of pick(f)) ow.push({ id: r.id, allow: [P.SendMessages] })
      }
      if (ow.length) await ch.permissionOverwrites.set(ow).catch(() => {})
    }
  }

  const final = [...g.roles.cache.values()].filter((r) => r.name !== '@everyone' && !r.managed).sort((a, b) => b.position - a.position)
  console.log('--- gercek sira (ust -> alt) ---')
  final.forEach((r, i) => console.log(i + 1, r.name))
  console.log('kanal:', made, '| bitti')
  await client.destroy()
})

client.login(TOKEN)