import fs from 'node:fs';
const env = {};
for (const f of ['.env', '.env.local']) { try { for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch {} }
const TOKEN = env.DISCORD_BOT_TOKEN, GUILD = env.DISCORD_GUILD_ID;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async (p, method = 'GET', body) => {
  const r = await fetch('https://discord.com/api/v10' + p, { method, headers: { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  return { ok: r.ok, status: r.status, data: t ? (() => { try { return JSON.parse(t); } catch { return t; } })() : null };
};
const ESLE = [
  ['founder', 'Sovereign'], ['admin', 'Archon'], ['secretary', 'Curator'], ['moderasyon', 'Inquisitor'],
  ['mod', 'Warden'], ['helper', 'Sentinel'], ['trial staff', 'Aspirant'], ['head tl', 'Lorekeeper'],
  ['translator', 'Scribe'], ['timer', 'Chronomancer'], ['bot dev', 'Artificer'], ['uploader', 'Relic Bearer'],
  ['katalog', 'Archivist'], ['ceviri', 'Wordsmith'], ['arsiv', 'Keeper'], ['etkinlik', 'Herald'],
  ['veteran', 'Elder'], ['member', 'Denizen'], ['lurker', 'Wanderer'], ['night owl', 'Nocturne'],
  ['weeb', 'Devotee'], ['guest', 'Stranger'], ['muted', 'Silenced'], ['retired', 'Fallen']
];
const roles = (await api('/guilds/' + GUILD + '/roles')).data;
const alinan = new Set();
for (const [ara, yeni] of ESLE) {
  const r = roles.find(x => !x.managed && !alinan.has(x.id) && x.name.toLowerCase().includes(ara));
  if (!r) { console.log('yok:', ara); continue; }
  alinan.add(r.id);
  const res = await api('/guilds/' + GUILD + '/roles/' + r.id, 'PATCH', { name: yeni });
  console.log(res.ok ? 'AD ' + r.name + ' -> ' + yeni : 'HATA ' + r.name + ' ' + res.status);
  await sleep(400);
}
