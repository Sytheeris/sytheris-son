import { readFileSync } from 'node:fs'
import { Client, GatewayIntentBits, PermissionFlagsBits as P, Routes } from 'discord.js'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const TOKEN = process.env.DISCORD_BOT_TOKEN
const GUILD = process.env.DISCORD_GUILD_ID
if (!TOKEN || !GUILD) throw new Error('token / guild eksik')

const client = new Client({ intents: [GatewayIntentBits.Guilds] })
const find = (g, frag) => [...g.channels.cache.values()].find((c) => c.name.includes(frag))
const sid = () => String(Date.now()) + String(Math.floor(Math.random() * 900) + 100)

client.once('clientReady', async () => {
  const g = await client.guilds.fetch(GUILD)

  const rules = find(g, 'rules')
  const updates = find(g, 'announcements')
  const verify = find(g, 'verify')
  const chat = find(g, 'chat')
  const intro = find(g, 'introductions')
  const member = [...g.roles.cache.values()].find((r) => r.name.includes('member'))
  if (!rules || !updates || !member) throw new Error('kanal ya da rol eksik')

  await g.roles.everyone.setPermissions([P.AddReactions, P.ReadMessageHistory]).catch(() => {})
  await rules.permissionOverwrites
    .set([{ id: g.roles.everyone.id, allow: [P.ViewChannel, P.ReadMessageHistory], deny: [P.SendMessages] }])
    .catch(() => {})
  if (verify) {
    await verify.permissionOverwrites
      .set([{ id: g.roles.everyone.id, allow: [P.ViewChannel, P.ReadMessageHistory], deny: [P.SendMessages] }])
      .catch(() => {})
  }
  await member
    .setPermissions([P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AddReactions, P.AttachFiles, P.EmbedLinks, P.UseExternalEmoji, P.Connect, P.Speak])
    .catch(() => {})

  // topluluk ozelligi otursun
  for (let i = 0; i < 3; i++) {
    try {
      await g.edit({
        features: [...new Set([...g.features, 'COMMUNITY'])],
        rulesChannel: rules.id,
        publicUpdatesChannel: updates.id,
        verificationLevel: 2,
        explicitContentFilter: 2,
        defaultMessageNotifications: 1,
      })
      break
    } catch (e) {
      console.log('topluluk denemesi', i, e.message)
      await new Promise((r) => setTimeout(r, 3000))
    }
  }
  await new Promise((r) => setTimeout(r, 3000))

  const body = {
    enabled: true,
    description: 'Sunucuya girmeden once maddeleri oku. Kacak ceviri paylasimi yapma, spoiler kanali disinda spoiler verme, saygida kal.',
    form_fields: [
      {
        field_type: 'TERMS',
        label: 'Kurallari okudum ve kabul ediyorum.',
        required: true,
        values: [
          '1. Saygida kal.',
          '2. Spoiler kanali disinda spoiler verme.',
          '3. Reklam ve davet linki izinsiz paylasilmaz.',
          '4. Kaynak belirtmeden icerik kopyalama.',
        ],
      },
      { field_type: 'PARAGRAPH', label: 'Dogru yerde yaz: sohbet icin chat, istek icin suggest.', required: true },
    ],
  }

  for (const method of ['patch']) {
    try {
      await client.rest[method](Routes.guildMemberVerification(g.id), { body })
      console.log('dogrulama formu: acildi (' + method + ')')
      break
    } catch (e) {
      console.log('form ' + method + ' HATA:', e.message)
    }
  }

  try {
    const options = []
    for (const frag of ['anime', 'manga', 'voice', 'studio']) {
      const ch = find(g, frag) ?? (frag === 'voice' ? find(g, 'lounge') : null)
      if (!ch) continue
      options.push({ id: sid(), title: ch.name, description: 'Bu kanali gor', channel_ids: [ch.id], role_ids: [], emoji: { name: '✧' } })
    }

    await client.rest.put(Routes.guildOnboarding(g.id), {
      body: {
        enabled: true,
        mode: 1,
        default_channel_ids: [rules.id, verify?.id].filter(Boolean),
        default_role_ids: [member.id],
        prompts: [
          {
            id: sid(),
            type: 0,
            title: 'Neyle ilgileniyorsun?',
            description: 'Istedigin kanallari sec.',
            required: true,
            single_select_options: options,
            options,
          },
        ],
      },
    })
    console.log('onboarding: acildi')
  } catch (e) {
    console.log('onboarding HATA:', e.message)
  }

  console.log('bitti')
  await client.destroy()
})

client.login(TOKEN)

