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
console.log('roller:', roles.map(r => r.name + '@' + r.position).join(' | '));
const hedef = ['Doğukan', 'Selo', 'Emir'].map(n => roles.find(r => r.name === n)).filter(Boolean);
console.log('bulunan:', hedef.length);
const bot = roles.find(r => r.managed && r.name.toLowerCase().includes('sytheris'));
const top = Math.max(...roles.map(r => r.position));
const dizi = [];
hedef.forEach((r, x) => dizi.push({ id: r.id, position: top + 3 - x }));
if (bot) dizi.push({ id: bot.id, position: top });

let r = await api('/guilds/' + GUILD + '/roles', 'PATCH', { positions: dizi });
console.log('DIZI:', r.status, JSON.stringify(r.data).slice(0, 180));
if (!r.ok) {
  const nesne = {};
  dizi.forEach(x => { nesne[x.id] = x.position });
  r = await api('/guilds/' + GUILD + '/roles', 'PATCH', { positions: nesne });
  console.log('NESNE:', r.status, JSON.stringify(r.data).slice(0, 180));
}
const son = (await api('/guilds/' + GUILD + '/roles')).data;
console.log('SONRA:', son.slice(0, 8).map(x => x.name + '@' + x.position).join(' | '));
