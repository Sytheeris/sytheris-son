import { readFileSync } from 'node:fs'
import { Client, EmbedBuilder, GatewayIntentBits, SlashCommandBuilder } from 'discord.js'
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
  const proto = raw.indexOf('://')
  const at = raw.lastIndexOf('@')
  if (proto < 0 || at < 0) return raw
  const head = raw.slice(0, proto + 3)
  const auth = raw.slice(proto + 3, at)
  const tail = raw.slice(at + 1)
  const c = auth.indexOf(':')
  let pw = auth.slice(c + 1)
  try {
    pw = decodeURIComponent(pw)
  } catch {}
  return head + auth.slice(0, c) + ':' + encodeURIComponent(pw) + '@' + tail
})()

const pool = new Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false: { rejectUnauthorized: false }, max: 3 })

async function get(key) {
  const r = await pool.query('SELECT value FROM sytheris_kv WHERE key = $1', [key])
  return r.rows[0]?.value ?? null
}

async function set(key, value) {
  await pool.query(
    'INSERT INTO sytheris_kv (key, value, updated_at) VALUES ($1, $2::jsonb, now()) ON CONFLICT (key) DO UPDATE SET value = $2::jsonb, updated_at = now()',
    [key, JSON.stringify(value)],
  )
}

const QUERY = `query ($id: Int) { Media(id: $id, type: ANIME) { id format episodes title { romaji native english } coverImage { extraLarge large } streamingEpisodes { title thumbnail } nextAiringEpisode { episode } } }`

async function media(id) {
  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { id } }),
  })
  if (!res.ok) throw new Error('anilist ' + res.status)
  const json = await res.json()
  const m = json.data?.Media
  if (!m) throw new Error('baslik yok')
  return m
}

function countOf(m) {
  if (m.episodes) return m.episodes
  const aired = m.nextAiringEpisode?.episode ? m.nextAiringEpisode.episode - 1 : 0
  if (aired > 0) return aired
  if (m.format === 'MOVIE') return 1
  return m.streamingEpisodes?.length ?? 0
}

async function write(id, from, to) {
  const m = await media(id)
  const total = Math.min(countOf(m), 2000)
  if (!total) throw new Error('bolum sayisi yok')

  const title = m.title.english || m.title.romaji || m.title.native
  const cover = m.coverImage?.extraLarge || m.coverImage?.large || null
  if (!title || !cover) throw new Error('isim ya da kapak eksik')

  const start = Math.max(1, from || 1)
  const end = Math.min(total, to || total)
  if (start > end) throw new Error('aralik gecersiz')

  const stamp = Date.now()
  const rows = Array.from({ length: end - start + 1 }, (_, i) => {
    const n = start + i
    const ep = m.streamingEpisodes?.[n - 1]
    return {
      id: `a${m.id}-e${n}`,
      animeId: m.id,
      animeTitle: title,
      animeCover: cover,
      number: n,
      title: ep?.title?.trim() || `${n}. Bolum`,
      videoUrl: `https://animeembed.com/embed/anilist/${m.id}/${n}?track=sub`,
      subtitleLang: 'tr',
      thumbnail: ep?.thumbnail ?? null,
      createdAt: stamp + n,
    }
  })

  const existing = (await get(`episodes:${m.id}`)) ?? []
  const merged = [...existing.filter((e) => !rows.some((r) => r.number === e.number)), ...rows].sort((a, b) => a.number - b.number)
  await set(`episodes:${m.id}`, merged)

  const index = (await get('episode-index')) ?? {}
  for (const r of merged) index[r.id] = m.id
  await set('episode-index', index)

  const catalog = (await get('episode-catalog')) ?? {}
  catalog[m.id] = { title, cover, count: merged.length, updatedAt: Date.now() }
  await set('episode-catalog', catalog)

  if (HOOK) {
    for (const r of rows) {
      await fetch(HOOK, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          embeds: [
            {
              color: 0x5a2f86,
              title: r.animeTitle + ' · ' + r.number + '. bolum',
              url: 'https://anilist.co/anime/' + r.animeId,
              thumbnail: { url: r.animeCover },
            },
          ],
        }),
      }).catch(() => {})
      await new Promise((x) => setTimeout(x, 700))
    }
  }

  return { title, cover, added: rows.length, total: merged.length, all: total }
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] })

const commands = [
  new SlashCommandBuilder()
    .setName('ekle')
    .setDescription('Anime ekle (AniList kimligi)')
    .addIntegerOption((o) => o.setName('id').setDescription('AniList kimligi').setRequired(true))
    .addIntegerOption((o) => o.setName('baslangic').setDescription('Ilk bolum'))
    .addIntegerOption((o) => o.setName('bitis').setDescription('Son bolum'))
    .toJSON(),
  new SlashCommandBuilder()
    .setName('sil')
    .setDescription('Animeyi katalogdan kaldir')
    .addIntegerOption((o) => o.setName('id').setDescription('AniList kimligi').setRequired(true))
    .toJSON(),
  new SlashCommandBuilder().setName('durum').setDescription('Katalog ozeti').toJSON(),
]

client.once('clientReady', async () => {
  await client.application.commands.set(commands, GUILD)
  console.log('hazir:', client.user.tag)
})

client.on('interactionCreate', async (i) => {
  if (!i.isChatInputCommand()) return
  if (STAFF && !i.member?.roles?.cache?.has(STAFF)) return i.reply({ content: 'Yetkin yok.', ephemeral: true })

  if (i.commandName === 'durum') {
    const catalog = (await get('episode-catalog')) ?? {}
    const list = Object.values(catalog)
    return i.reply(`Katalog: ${list.length} baslik, ${list.reduce((n, v) => n + v.count, 0)} bolum.`)
  }

  await i.deferReply()

  try {
    if (i.commandName === 'ekle') {
      const r = await write(i.options.getInteger('id', true), i.options.getInteger('baslangic') ?? 1, i.options.getInteger('bitis') ?? 0)
      return i.editReply({
        embeds: [
          new EmbedBuilder()
            .setTitle(r.title)
            .setURL('https://anilist.co/anime/' + i.options.getInteger('id', true))
            .setDescription(`${r.added} bolum eklendi · toplam ${r.total}/${r.all}`)
            .setThumbnail(r.cover)
            .setColor(0x22c55e),
        ],
      })
    }

    if (i.commandName === 'sil') {
      const id = i.options.getInteger('id', true)
      await pool.query('DELETE FROM sytheris_kv WHERE key = $1', [`episodes:${id}`])
      const catalog = (await get('episode-catalog')) ?? {}
      delete catalog[id]
      await set('episode-catalog', catalog)
      return i.editReply(`Silindi: ${id}`)
    }
  } catch (e) {
    return i.editReply('Hata: ' + (e instanceof Error ? e.message : String(e)))
  }
})

client.login(TOKEN)