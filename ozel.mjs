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

const OZEL = [
  ['Doğukan', 0x0B0B0F, 0xC9A227],
  ['Selo', 0x0B0B0F, 0xB8C0FF],
  ['Emir', 0x0B0B0F, 0xE0AAFF]
];

let roles = (await api('/guilds/' + GUILD + '/roles')).data;
const yeni = [];
for (const [ad, p1, p2] of OZEL) {
  if (roles.find(r => r.name === ad)) { console.log('var:', ad); continue; }
  const r = await api('/guilds/' + GUILD + '/roles', 'POST', {
    name: ad, color: p1, hoist: true, mentionable: true,
    colors: { primary_color: p1, secondary_color: p2, tertiary_color: null }
  });
  if (r.ok) { yeni.push(r.data.id); console.log('OLUSTU', ad, r.data.id); }
  else console.log('HATA', ad, r.status, JSON.stringify(r.data).slice(0, 120));
  await sleep(500);
}

roles = (await api('/guilds/' + GUILD + '/roles')).data;
const bot = roles.find(r => r.managed && r.name.toLowerCase().includes('sytheris'));
const enUst = Math.max(...roles.filter(r => !r.managed).map(r => r.position));
const poz = [];
let i = 3;
for (const ad of ['Doğukan', 'Selo', 'Emir']) {
  const r = roles.find(x => x.name === ad);
  if (r) poz.push({ id: r.id, position: enUst + i-- });
}
if (bot) poz.push({ id: bot.id, position: enUst + 1 });
const pr = await api('/guilds/' + GUILD + '/roles', 'PATCH', { positions: poz });
console.log('pozisyon:', pr.ok ? 'OK' : 'HATA ' + pr.status + ' ' + JSON.stringify(pr.data).slice(0, 120));

const uyeler = (await api('/guilds/' + GUILD + '/members?limit=1000')).data;
for (const ad of ['doğukan', 'dogukan', 'selo', 'emir']) {
  const u = uyeler.find(m => m.user.username.toLowerCase().includes(ad));
  const r = roles.find(x => x.name.toLowerCase() === ad.replace('doğukan', 'doğukan'));
  if (u && r) { const a = await api('/guilds/' + GUILD + '/members/' + u.user.id + '/roles/' + r.id, 'PUT'); console.log('ATANDI', ad, u.user.username, a.ok ? 'OK' : a.status); }
  else console.log('eslesme yok:', ad, u ? u.user.username : '-');
}
