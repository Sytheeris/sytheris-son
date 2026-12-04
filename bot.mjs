import { readFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { Client, EmbedBuilder, GatewayIntentBits, SlashCommandBuilder, PermissionFlagsBits, ChannelType, ActionRowBuilder, StringSelectMenuBuilder } from 'discord.js'
import { Pool } from 'pg'

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const TOKEN = process.env.DISCORD_BOT_TOKEN
const GUILD = process.env.DISCORD_GUILD_ID
const STAFF = process.env.DISCORD_STAFF_ROLE || ''
const HOOK = process.env.DISCORD_WEBHOOK_EPISODES || ''
if (!TOKEN || !GUILD) throw new Error('token / guild eksik')

const url = (() => {
  const raw = (process.env.DATABASE_URL ?? '').trim().replace(/^["']+|["']+$/g, '')
  const proto = raw.indexOf('://'), at = raw.lastIndexOf('@')
  if (proto < 0 || at < 0) return raw
  const head = raw.slice(0, proto + 3), auth = raw.slice(proto + 3, at), tail = raw.slice(at + 1)
  const c = auth.indexOf(':')
  let pw = auth.slice(c + 1)
  try { pw = decodeURIComponent(pw) } catch {}
  return head + auth.slice(0, c) + ':' + encodeURIComponent(pw) + '@' + tail
})()
const pool = new Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false }, max: 3 })
const get = async k => (await pool.query('SELECT value FROM sytheris_kv WHERE key = $1', [k])).rows[0]?.value ?? null
const set = async (k, v) => pool.query('INSERT INTO sytheris_kv (key, value, updated_at) VALUES ($1, $2::jsonb, now()) ON CONFLICT (key) DO UPDATE SET value = $2::jsonb, updated_at = now()', [k, JSON.stringify(v)])

const QUERY = `query ($id: Int) { Media(id: $id, type: ANIME) { id format episodes title { romaji native english } coverImage { extraLarge large } streamingEpisodes { title thumbnail } nextAiringEpisode { episode } } }`
async function media(id) {
  const res = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ query: QUERY, variables: { id } }) })
  if (!res.ok) throw new Error('anilist ' + res.status)
  const m = (await res.json()).data?.Media
  if (!m) throw new Error('baslik yok')
  return m
}
const countOf = m => m.episodes || (m.nextAiringEpisode?.episode ? m.nextAiringEpisode.episode - 1 : 0) || (m.format === 'MOVIE' ? 1 : 0) || (m.streamingEpisodes?.length ?? 0)

async function write(id, from, to) {
  const m = await media(id)
  const total = Math.min(countOf(m), 2000)
  if (!total) throw new Error('bolum sayisi yok')
  const title = m.title.english || m.title.romaji || m.title.native
  const cover = m.coverImage?.extraLarge || m.coverImage?.large || null
  if (!title || !cover) throw new Error('isim ya da kapak eksik')
  const start = Math.max(1, from || 1), end = Math.min(total, to || total)
  if (start > end) throw new Error('aralik gecersiz')
  const stamp = Date.now()
  const rows = Array.from({ length: end - start + 1 }, (_, i) => {
    const n = start + i
    const ep = m.streamingEpisodes?.[n - 1]
    return { id: `a${m.id}-e${n}`, animeId: m.id, animeTitle: title, animeCover: cover, number: n, title: ep?.title?.trim() || `${n}. Bolum`, videoUrl: '', subtitleLang: 'tr', thumbnail: ep?.thumbnail ?? null, createdAt: stamp + n }
  })
  const existing = (await get(`episodes:${m.id}`)) ?? []
  const merged = [...existing.filter(e => !rows.some(r => r.number === e.number)), ...rows].sort((a, b) => a.number - b.number)
  await set(`episodes:${m.id}`, merged)
  const index = (await get('episode-index')) ?? {}
  for (const r of merged) index[r.id] = m.id
  await set('episode-index', index)
  const catalog = (await get('episode-catalog')) ?? {}
  catalog[m.id] = { title, cover, count: merged.length, updatedAt: Date.now() }
  await set('episode-catalog', catalog)
  if (HOOK) for (const r of rows) {
    await fetch(HOOK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ embeds: [{ color: 0x5a2f86, title: r.animeTitle + ' · ' + r.number + '. bolum', url: 'https://anilist.co/anime/' + r.animeId, thumbnail: { url: r.animeCover } }] }) }).catch(() => {})
    await new Promise(x => setTimeout(x, 700))
  }
  return { title, cover, added: rows.length, total: merged.length, all: total }
}

let voice = null
try { voice = await import('@discordjs/voice') } catch (e) { console.log('ses kutuphanesi yok:', e.message) }

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildVoiceStates] })

const kuyruk = new Map()
const player = voice ? voice.createAudioPlayer() : null
const dinleyiciler = new Map()

const S = (n, d) => new SlashCommandBuilder().setName(n).setDescription(d)
const commands = [
  S('ekle', 'Anime ekle (AniList kimligi)').addIntegerOption(o => o.setName('id').setDescription('AniList kimligi').setRequired(true)).addIntegerOption(o => o.setName('baslangic').setDescription('Ilk bolum')).addIntegerOption(o => o.setName('bitis').setDescription('Son bolum')).toJSON(),
  S('sil', 'Animeyi katalogdan kaldir').addIntegerOption(o => o.setName('id').setDescription('AniList kimligi').setRequired(true)).toJSON(),
  S('durum', 'Katalog ozeti').toJSON(),
  S('ping', 'Gecikme').toJSON(),
  S('sunucu', 'Sunucu bilgisi').toJSON(),
  S('avatar', 'Avatar goster').addUserOption(o => o.setName('kullanici').setDescription('Kim')).toJSON(),
  S('kullanici', 'Kullanici bilgisi').addUserOption(o => o.setName('kullanici').setDescription('Kim').setRequired(true)).toJSON(),
  S('rol', 'Ilgi alani rolleri').toJSON(),
  S('anket', 'Anket ac').addStringOption(o => o.setName('soru').setDescription('Soru').setRequired(true)).addStringOption(o => o.setName('a').setDescription('1. secenek').setRequired(true)).addStringOption(o => o.setName('b').setDescription('2. secenek').setRequired(true)).toJSON(),
  S('temizle', 'Mesaj sil').addIntegerOption(o => o.setName('adet').setDescription('1-100').setRequired(true)).toJSON(),
  S('yaz', 'Kanala duyuru yaz').addChannelOption(o => o.setName('kanal').setDescription('Kanal').setRequired(true)).addStringOption(o => o.setName('metin').setDescription('Metin').setRequired(true)).toJSON(),
  S('ban', 'Banla').addUserOption(o => o.setName('kullanici').setDescription('Kim').setRequired(true)).addStringOption(o => o.setName('sebep').setDescription('Sebep')).toJSON(),
  S('kick', 'At').addUserOption(o => o.setName('kullanici').setDescription('Kim').setRequired(true)).addStringOption(o => o.setName('sebep').setDescription('Sebep')).toJSON(),
  S('sustur', 'Sustur').addUserOption(o => o.setName('kullanici').setDescription('Kim').setRequired(true)).addIntegerOption(o => o.setName('dakika').setDescription('Sure').setRequired(true)).addStringOption(o => o.setName('sebep').setDescription('Sebep')).toJSON(),
  S('uyar', 'Uyar').addUserOption(o => o.setName('kullanici').setDescription('Kim').setRequired(true)).addStringOption(o => o.setName('sebep').setDescription('Sebep').setRequired(true)).toJSON(),
  S('cal', 'Sesli kanalda muzik').addStringOption(o => o.setName('arama').setDescription('Sarki veya link').setRequired(true)).toJSON(),
  S('dur', 'Muzigi durdur').toJSON(),
  S('gec', 'Sonraki sarki').toJSON(),
  S('kuyruk', 'Kuyrugu goster').toJSON(),
]

const YETKILI = new Set(['ekle', 'sil', 'durum', 'temizle', 'yaz', 'ban', 'kick', 'sustur', 'uyar'])

const ch = async name => client.channels.cache.find(c => c.name === name)
const bilgi = (t, d, renk = 0x5a2f86) => ({ embeds: [new EmbedBuilder().setColor(renk).setTitle(t).setDescription(d)] })

client.once('clientReady', async () => {
  await client.application.commands.set(commands, GUILD)
  console.log('hazir:', client.user.tag)

  const entrance = (await ch('✧ . entrance . ✦')) || (await ch('✧--entrance--✦'))
  const kategori = entrance?.type === ChannelType.GuildCategory ? entrance : null
  if (kategori) {
    for (const ad of ['⌁--uyeler--◡', '🟢--aktif--🔴']) {
      if (!client.channels.cache.find(c => c.name.startsWith(ad.slice(0, 4)) && c.type === ChannelType.GuildVoice)) {
        await client.guilds.cache.get(GUILD)?.channels.create({
          name: ad, type: ChannelType.GuildVoice, parent: kategori.id,
          permissionOverwrites: [{ id: GUILD, deny: [PermissionFlagsBits.Connect] }]
        }).catch(e => console.log('ses kanali', ad, e.message))
      }
    }
    if (!(await ch('✧--welcome--✦'))) {
      const w = await client.guilds.cache.get(GUILD)?.channels.create({
        name: '✧--welcome--✦', type: ChannelType.GuildText, parent: kategori.id,
        permissionOverwrites: [{ id: GUILD, deny: [PermissionFlagsBits.SendMessages] }]
      }).catch(() => null)
      if (w) {
        const m = await w.send({ embeds: [new EmbedBuilder().setColor(0x5a2f86).setTitle('Kapıdan geçtin.').setDescription('Burada ne bulacağını bilmen için:\n\n**Kurallar** → ❀ rules\n**Rehber** → ✧ guide\n**İlgi alanları** → ◈ roles\n**Site** → katalog kanalı\n\nSessiz kalmak serbest, ama bir cümle bırakırsan kapı daha hızlı açılır.').setFooter({ text: 'Sytheris' })] })
        await m.pin().catch(() => {})
      }
    }
  }

  const rapor = await ch('✦--reports--♡')
  if (rapor) {
    const msgs = await rapor.messages.fetch({ limit: 20 }).catch(() => null)
    if (msgs && !msgs.some(m => m.author.id === client.user.id && m.components.length)) {
      const row = new ActionRowBuilder().addComponents(new (await import('discord.js')).ButtonBuilder().setCustomId('talep').setLabel('Talep aç').setStyle(3))
      await rapor.send({ embeds: [new EmbedBuilder().setColor(0x5a2f86).setDescription('Bir sorun mu var? Butona bas, sana özel bir başlık açılır.')], components: [row] }).catch(() => {})
    }
  }

  const sayac = async () => {
    const g = await client.guilds.cache.get(GUILD)?.fetch(true).catch(() => null)
    if (!g) return
    const uyeler = await g.members.fetch().catch(() => null)
    if (!uyeler) return
    const rolAd = n => g.roles.cache.find(r => r.name.toLowerCase() === n)?.id
    const say = n => { const id = rolAd(n); return id ? uyeler.filter(m => m.roles.cache.has(id)).size : 0 }
    const ses1 = client.channels.cache.find(c => c.name.includes('uyeler') && c.type === ChannelType.GuildVoice)
    const ses2 = client.channels.cache.find(c => c.name.includes('aktif') && c.type === ChannelType.GuildVoice)
    const aktif = uyeler.filter(m => m.presence?.status && m.presence.status !== 'offline').size || uyeler.size
    if (ses1) await ses1.setName(`⌁ · ${aktif} / ${g.memberCount} üye`).catch(() => {})
    if (ses2) await ses2.setName(`🟢 ${say('denizen')} · 🔴 ${say('silenced')} · 🌙 ${say('nocturne')}`).catch(() => {})
  }
  sayac()
  setInterval(sayac, 10 * 60 * 1000)
})

client.on('guildMemberAdd', async m => {
  const g = m.guild
  const guest = g.roles.cache.find(r => r.name === 'Stranger')
  if (guest) await m.roles.add(guest).catch(() => {})
  const w = g.channels.cache.find(c => c.name === '✧--welcome--✦')
  if (w) await w.send({ content: `${m}`, embeds: [new EmbedBuilder().setColor(0x5a2f86).setAuthor({ name: m.user.username, iconURL: m.user.displayAvatarURL() }).setDescription(`Kapıdan geçtin.\n\n**Kurallar** → ${g.channels.cache.find(c => c.name.includes('rules')) ?? '❀ rules'}\n**Rehber** → ${g.channels.cache.find(c => c.name.includes('guide')) ?? '✧ guide'}\n**İlgi alanları** → ${g.channels.cache.find(c => c.name.includes('roles')) ?? '◈ roles'}`).setThumbnail(m.user.displayAvatarURL({ size: 256 })).setFooter({ text: g.memberCount + '. üye' })] }).catch(() => {})
  const jl = g.channels.cache.find(c => c.name.includes('join-leave'))
  if (jl) await jl.send({ embeds: [new EmbedBuilder().setColor(0x22c55e).setDescription(`**${m.user.username}** kapıdan geçti · ${new Date().toLocaleString('tr-TR')}`)] }).catch(() => {})
})

client.on('guildMemberRemove', async m => {
  const jl = m.guild.channels.cache.find(c => c.name.includes('join-leave'))
  if (jl) await jl.send({ embeds: [new EmbedBuilder().setColor(0xef233c).setDescription(`**${m.user.username}** ayrıldı · ${new Date().toLocaleString('tr-TR')}`)] }).catch(() => {})
})

const cal = async (i) => {
  if (!voice || !player) return i.editReply('Ses kutuphanesi yuklu degil.')
  const vc = i.member?.voice?.channel
  if (!vc) return i.editReply('Once bir sesli kanala gir.')
  const bag = voice.joinVoiceChannel({ channelId: vc.id, guildId: i.guildId, adapterCreator: i.guild.voiceAdapterCreator, selfDeaf: true })
  const q = kuyruk.get(i.guildId) ?? []
  q.push(i.options.getString('arama', true))
  kuyruk.set(i.guildId, q)
  if (q.length > 1) return i.editReply(`Kuyruga eklendi · ${q.length - 1} sirada`)
  const yt = spawn('yt-dlp', ['-f', 'bestaudio', '-o', '-', '--no-playlist', '--quiet', `ytsearch1:${q[0]}`])
  const ff = spawn('ffmpeg', ['-i', 'pipe:0', '-vn', '-f', 'ogg', '-ar', '48000', '-ac', '2', '-c:a', 'libopus', 'pipe:1'])
  yt.stdout.pipe(ff.stdin)
  player.play(voice.createAudioResource(ff.stdout, { inputType: voice.StreamType.OggOpus }))
  bag.subscribe(player)
  player.once(voice.AudioPlayerStatus.Idle, () => { q.shift(); if (q.length) cal({ ...i, options: { getString: () => q[0] } }); else bag.destroy() })
  return i.editReply('Calıyor: ' + q[0])
}

client.on('interactionCreate', async i => {
  if (i.isButton() && i.customId === 'talep') {
    const t = await i.channel.threads.create({ name: `talep-${i.user.username}`.slice(0, 90), autoArchiveDuration: 1440 })
    await t.members.add(i.user.id).catch(() => {})
    return i.reply({ content: `Başlık açıldı: ${t}`, ephemeral: true })
  }

  if (i.isStringSelectMenu() && i.customId === 'ilgi') {
    const secili = i.values
    const hepsi = ['Denizen', 'Devotee', 'Nocturne', 'Wanderer']
    for (const ad of hepsi) {
      const r = i.guild.roles.cache.find(x => x.name === ad)
      if (!r) continue
      if (secili.includes(ad)) await i.member.roles.add(r).catch(() => {})
      else await i.member.roles.remove(r).catch(() => {})
    }
    return i.reply({ content: 'Roller güncellendi.', ephemeral: true })
  }

  if (!i.isChatInputCommand()) return
  const n = i.commandName
  if (YETKILI.has(n) && STAFF && !i.member?.roles?.cache?.has(STAFF)) return i.reply({ content: 'Yetkin yok.', ephemeral: true })

  if (n === 'ping') return i.reply(`Gecikme: ${client.ws.ping} ms`)
  if (n === 'sunucu') return i.reply({ embeds: [new EmbedBuilder().setColor(0x5a2f86).setTitle(i.guild.name).addFields({ name: 'Üye', value: String(i.guild.memberCount), inline: true }, { name: 'Boost', value: String(i.guild.premiumSubscriptionCount ?? 0), inline: true }, { name: 'Kuruluş', value: new Date(i.guild.createdTimestamp).toLocaleDateString('tr-TR'), inline: true }).setThumbnail(i.guild.iconURL({ size: 256 }))] })
  if (n === 'avatar') { const u = i.options.getUser('kullanici') ?? i.user; return i.reply({ embeds: [new EmbedBuilder().setColor(0x5a2f86).setImage(u.displayAvatarURL({ size: 512 })).setTitle(u.username)] }) }
  if (n === 'kullanici') {
    const m = await i.options.getUser('kullanici', true).fetch(true).catch(() => null)
    if (!m) return i.reply('Kullanici yok.')
    return i.reply({ embeds: [new EmbedBuilder().setColor(0x5a2f86).setThumbnail(m.displayAvatarURL({ size: 256 })).setTitle(m.username).addFields({ name: 'Kimlik', value: m.id }, { name: 'Hesap', value: new Date(m.createdTimestamp).toLocaleDateString('tr-TR'), inline: true })] })
  }
  if (n === 'rol') {
    const row = new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('ilgi').setMinValues(0).setMaxValues(4).setPlaceholder('İlgi alanı seç').addOptions([{ label: 'Denizen', value: 'Denizen', description: 'Genel sohbet' }, { label: 'Devotee', value: 'Devotee', description: 'Anime ve manga' }, { label: 'Nocturne', value: 'Nocturne', description: 'Gece takımı' }, { label: 'Wanderer', value: 'Wanderer', description: 'Sadece izler' }]))
    return i.reply({ components: [row] })
  }
  if (n === 'anket') {
    const [s, a, b] = [i.options.getString('soru', true), i.options.getString('a', true), i.options.getString('b', true)]
    const m = await i.reply({ embeds: [new EmbedBuilder().setColor(0x5a2f86).setTitle(s).setDescription(`🅰 ${a}\n🅱 ${b}`).setFooter({ text: i.user.username })], fetchReply: true })
    await m.react('🅰'); await m.react('🅱')
    return
  }
  if (n === 'temizle') { const a = Math.min(100, Math.max(1, i.options.getInteger('adet', true))); await i.channel.bulkDelete(a, true); return i.reply({ content: `${a} mesaj silindi.`, ephemeral: true }) }
  if (n === 'yaz') { const k = i.options.getChannel('kanal', true); await k.send(i.options.getString('metin', true)); return i.reply({ content: 'Yazıldı.', ephemeral: true }) }
  if (n === 'ban' || n === 'kick') {
    const u = i.options.getUser('kullanici', true), sebep = i.options.getString('sebep') ?? 'sebep yok'
    const m = await i.guild.members.fetch(u.id).catch(() => null)
    if (!m) return i.reply('Üye yok.')
    if (n === 'ban') await m.ban({ reason: sebep }); else await m.kick(sebep)
    return i.reply(`${u.username} ${n === 'ban' ? 'banlandı' : 'atıldı'} · ${sebep}`)
  }
  if (n === 'sustur') {
    const u = i.options.getUser('kullanici', true), dk = i.options.getInteger('dakika', true), sebep = i.options.getString('sebep') ?? 'sebep yok'
    const m = await i.guild.members.fetch(u.id).catch(() => null)
    if (!m) return i.reply('Üye yok.')
    await m.timeout(dk * 60000, sebep)
    return i.reply(`${u.username} ${dk} dk susturuldu · ${sebep}`)
  }
  if (n === 'uyar') {
    const u = i.options.getUser('kullanici', true), sebep = i.options.getString('sebep', true)
    const k = `uyari:${u.id}`, liste = (await get(k)) ?? []
    liste.push({ sebep, kim: i.user.id, tarih: Date.now() })
    await set(k, liste)
    return i.reply(`${u.username} uyarıldı (${liste.length}) · ${sebep}`)
  }
  if (n === 'kuyruk') { const q = kuyruk.get(i.guildId) ?? []; return i.reply(q.length ? q.map((s, x) => `${x + 1}. ${s}`).join('\n') : 'Kuyruk boş.') }
  if (n === 'dur') { const b = dinleyiciler.get(i.guildId); kuyruk.set(i.guildId, []); player?.stop(); b?.destroy(); return i.reply('Durduruldu.') }
  if (n === 'gec') { player?.stop(); return i.reply('Geçildi.') }
  if (n === 'cal') { await i.deferReply(); return cal(i) }

  if (n === 'durum') {
    const catalog = (await get('episode-catalog')) ?? {}
    const list = Object.values(catalog)
    return i.reply(`Katalog: ${list.length} başlık, ${list.reduce((a, v) => a + v.count, 0)} bölüm.`)
  }

  await i.deferReply()
  try {
    if (n === 'ekle') {
      const id = i.options.getInteger('id', true)
      const r = await write(id, i.options.getInteger('baslangic') ?? 1, i.options.getInteger('bitis') ?? 0)
      return i.editReply({ embeds: [new EmbedBuilder().setTitle(r.title).setURL('https://anilist.co/anime/' + id).setDescription(`${r.added} bölüm eklendi · toplam ${r.total}/${r.all}`).setThumbnail(r.cover).setColor(0x22c55e)] })
    }
    if (n === 'sil') {
      const id = i.options.getInteger('id', true)
      await pool.query('DELETE FROM sytheris_kv WHERE key = $1', [`episodes:${id}`])
      const catalog = (await get('episode-catalog')) ?? {}
      delete catalog[id]
      await set('episode-catalog', catalog)
      return i.editReply(`Silindi: ${id}`)
    }
  } catch (e) { return i.editReply('Hata: ' + (e instanceof Error ? e.message : String(e))) }
})

client.login(TOKEN)
