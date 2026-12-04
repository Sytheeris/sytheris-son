import fs from 'node:fs';
const env = {};
for (const f of ['.env', '.env.local']) { try { for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch {} }
const TOKEN = env.DISCORD_BOT_TOKEN, GUILD = env.DISCORD_GUILD_ID;
const api = async (p, method = 'GET', body) => {
  const r = await fetch('https://discord.com/api/v10' + p, { method, headers: { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  return { ok: r.ok, status: r.status, data: t ? (() => { try { return JSON.parse(t); } catch { return t; } })() : null };
};
const roles = (await api('/guilds/' + GUILD + '/roles')).data;
const bot = roles.find(r => r.managed && r.name.toLowerCase().includes('sytheris'));
const enUst = Math.max(...roles.filter(r => !r.managed).map(r => r.position));
const poz = {};
let i = 3;
for (const ad of ['Doğukan', 'Selo', 'Emir']) {
  const r = roles.find(x => x.name === ad);
  if (r) poz[r.id] = enUst + i--;
}
if (bot) poz[bot.id] = enUst + 1;
const pr = await api('/guilds/' + GUILD + '/roles', 'PATCH', { positions: poz });
console.log('pozisyon:', pr.ok ? 'OK' : 'HATA ' + pr.status + ' ' + JSON.stringify(pr.data).slice(0, 200));
