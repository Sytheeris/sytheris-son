import { readFileSync } from 'node:fs'
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Client,
  EmbedBuilder,
  GatewayIntentBits,
  PermissionFlagsBits as P,
} from 'discord.js'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const TOKEN = process.env.DISCORD_BOT_TOKEN
const GUILD = process.env.DISCORD_GUILD_ID
if (!TOKEN || !GUILD) throw new Error('token / guild eksik')

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] })
const find = (g, f) => [...g.channels.cache.values()].find((c) => c.name.includes(f))
const roleOf = (g, f) => [...g.roles.cache.values()].find((r) => r.name.includes(f))
const BOT = () => ({ id: client.user.id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.ManageMessages] })

const SELF = ['weeb', 'night owl', 'lurker']

async function ensure(g, parent, name, topic) {
  const hit = find(g, name)
  if (hit) return hit
  return g.channels.create({ name, type: 0, parent: parent?.id, topic }).catch(() => null)
}

async function setup(g) {
  const everyone = g.roles.everyone
  const member = roleOf(g, 'member')
  const guest = roleOf(g, 'guest')
  const staff = ['founder', 'admin', 'secretary', 'mod', 'helper'].map((f) => roleOf(g, f)).filter(Boolean)
  const rules = find(g, 'rules')
  const verify = find(g, 'verify')
  const roles = find(g, 'roles')
  const entrance = [...g.channels.cache.values()].find((c) => c.type === 4 && c.name.toLowerCase().includes('entrance'))
  const vault = [...g.channels.cache.values()].find((c) => c.type === 4 && c.name.toLowerCase().includes('vault'))
  if (!member || !rules || !verify || !entrance) throw new Error('iskelet eksik, guild.mjs calistir')

  // taban izinler
  await everyone
    .setPermissions([P.AddReactions, P.ReadMessageHistory])
    .catch(() => {})
  await member
    .setPermissions([
      P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AddReactions,
      P.AttachFiles, P.EmbedLinks, P.UseExternalEmoji, P.UseExternalStickers,
      P.Connect, P.Speak, P.Stream, P.UseVAD, P.CreatePublicThreads,
    ])
    .catch(() => {})
  if (guest) await guest.setPermissions([]).catch(() => {})

  // kategori duzeyi kilit
  for (const cat of g.channels.cache.values()) {
    if (cat.type !== 4) continue
    const isEntrance = cat.id === entrance.id
    const isVault = cat.id === vault?.id
    const ow = [{ id: everyone.id, deny: isEntrance ? [P.SendMessages] : [P.ViewChannel, P.Connect], allow: isEntrance ? [P.ViewChannel] : [] }, BOT()]
    if (!isVault) ow.push({ id: member.id, allow: [P.ViewChannel, P.Connect] })
    for (const r of staff) ow.push({ id: r.id, allow: [P.ViewChannel, P.SendMessages, P.Connect] })
    await cat.permissionOverwrites.set(ow).catch(() => {})
  }

  // kanal duzeyi ince ayar
  for (const ch of g.channels.cache.values()) {
    if (ch.type === 4) continue
    const inEntrance = ch.parentId === entrance.id
    const inVault = ch.parentId === vault?.id
    const ow = [{ id: everyone.id, deny: inEntrance ? [P.SendMessages] : [P.ViewChannel] }]
    if (inEntrance) ow.push({ id: member.id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory] })
    if (!inEntrance && !inVault) ow.push({ id: member.id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.Connect] })
    ow.push(BOT())
    await ch.permissionOverwrites.set(ow).catch(() => {})
  }

  // rol secim paneli
  if (roles) {
    const old = await roles.messages.fetch({ limit: 10 }).catch(() => null)
    if (old) for (const m of old.values()) if (m.author.id === client.user.id) await m.delete().catch(() => {})
    const row = new ActionRowBuilder()
    for (const f of SELF) {
      const r = roleOf(g, f)
      if (r) row.addComponents(new ButtonBuilder().setCustomId('role:' + f).setLabel(r.name.replace(/[^\w .]/g, '').trim()).setStyle(ButtonStyle.Secondary))
    }
    await roles
      .send({
        embeds: [new EmbedBuilder().setColor(0x33303a).setTitle('❀ roller').setDescription('İlgini seç, kanalların açılsın. Tekrar basınca kapanır.')],
        components: row.components.length ? [row] : [],
      })
      .catch(() => {})
  }

  // kurallar
  const oldR = await rules.messages.fetch({ limit: 10 }).catch(() => null)
  if (oldR) for (const m of oldR.values()) if (m.author.id === client.user.id) await m.delete().catch(() => {})

  await rules
    .send({
      embeds: [
        new EmbedBuilder()
          .setColor(0x8f1d2c)
          .setTitle('☾ sytheris · kurallar')
          .setDescription('Doğrulamayı geçmeden hiçbir kanalı göremezsin. Kalmak için maddeler geçerli.')
          .addFields(
            { name: '01 · saygı', value: 'Kimseyi kırma. Tartışmayı kanal dışına taşırma.' },
            { name: '02 · spoiler', value: 'Yeni bölüm için 48 saat. Sadece `spoilers` kanalında.' },
            { name: '03 · reklam', value: 'Davet linki izinsiz paylaşılmaz.' },
            { name: '04 · kaynak', value: 'Alıntıda ve çeviride kaynak belirt.' },
            { name: '05 · dil', value: 'Türkçe ve İngilizce serbest. Spam yok.' },
            { name: '06 · altyazı', value: 'Kendi çevirini paylaşabilirsin, başkasınınkini kaynakla.' },
            { name: '07 · moderasyon', value: 'Moderatör kararı tartışılır ama uygulanır.' },
          ),
      ],
    })
    .catch(() => {})

  // kapi
  const oldV = await verify.messages.fetch({ limit: 10 }).catch(() => null)
  if (oldV) for (const m of oldV.values()) if (m.author.id === client.user.id) await m.delete().catch(() => {})

  await verify
    .send({
      embeds: [
        new EmbedBuilder()
          .setColor(0x5a2f86)
          .setTitle('✧ . kapı . ✦')
          .setDescription('Tek tıkla gir. Başvuru yok, bekleme yok.\nYeni hesaplar ilk 10 dakika karantinada kalır.'),
      ],
      components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('gate').setLabel('doğrula').setStyle(ButtonStyle.Secondary))],
    })
    .catch(() => {})

  console.log('kurulum tamam')
}

client.once('clientReady', async () => {
  const g = await client.guilds.fetch(GUILD)
  await setup(g).catch((e) => console.log('kurulum:', e.message))
  console.log('kapi hazir')
})

client.on('interactionCreate', async (i) => {
  if (i.isButton() && i.customId === 'gate') {
    const g = i.guild
    if (!g) return
    const m = await g.members.fetch(i.user.id).catch(() => null)
    if (!m) return
    if (m.roles.cache.some((r) => r.name.includes('member'))) return i.reply({ content: 'Zaten doğrulanmışsın.', ephemeral: true })

    const role = roleOf(g, 'member')
    const guest = roleOf(g, 'guest')
    if (role) await m.roles.add(role).catch(() => {})
    if (guest) await m.roles.remove(guest).catch(() => {})
    if (m.isCommunicationDisabled()) await m.timeout(null).catch(() => {})

    const log = find(g, 'join leave')
    if (log) await log.send({ embeds: [new EmbedBuilder().setColor(0x22c55e).setDescription(`✓ doğrulandı · <@${i.user.id}> · \`${i.user.username}\``).setTimestamp()] }).catch(() => {})
    await i.user.send('✧ sytheris — geçtin. `rules` kanalını okumanı öneririm, `roles` kanalından ilgi alanı seçebilirsin.').catch(() => {})
    return i.reply({ content: 'Geçtin. Kanallar açıldı.', ephemeral: true })
  }

  if (i.isButton() && i.customId.startsWith('role:')) {
    const frag = i.customId.slice(5)
    const r = roleOf(i.guild, frag)
    if (!r) return i.reply({ content: 'Rol bulunamadı.', ephemeral: true })
    const has = i.member.roles.cache.has(r.id)
    if (has) await i.member.roles.remove(r).catch(() => {})
    else await i.member.roles.add(r).catch(() => {})
    return i.reply({ content: has ? 'Rol kaldırıldı.' : 'Rol verildi.', ephemeral: true })
  }
})

client.on('guildMemberAdd', async (m) => {
  if (m.user.bot) return
  const g = m.guild
  const guest = roleOf(g, 'guest')
  if (guest) await m.roles.add(guest).catch(() => {})

  const age = Date.now() - m.user.createdTimestamp
  const fresh = age < 86400_000
  if (fresh) await m.timeout(10 * 60 * 1000, 'yeni hesap karantinasi').catch(() => {})

  const log = find(g, 'join leave')
  if (log)
    await log
      .send({
        embeds: [
          new EmbedBuilder()
            .setColor(fresh ? 0xb45309 : 0x33303a)
            .setDescription(`→ giriş · <@${m.id}> · \`${m.user.username}\`\nhesap: ${Math.floor(age / 86400000)} gün${fresh ? ' · **karantina 10 dk**' : ''}`)
            .setTimestamp(),
        ],
      })
      .catch(() => {})
})

client.on('guildMemberRemove', async (m) => {
  const log = find(m.guild, 'join leave')
  if (!log) return
  await log.send({ embeds: [new EmbedBuilder().setColor(0x7a1b2a).setDescription(`← çıkış · \`${m.user.username}\``).setTimestamp()] }).catch(() => {})
})

client.login(TOKEN)