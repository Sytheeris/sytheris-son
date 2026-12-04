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
const r = roles.find(x => x.name === 'Rabia');
if (!r) { console.log('Rabia yok'); process.exit(1); }
const res = await api('/guilds/' + GUILD + '/roles/' + r.id, 'PATCH', { color: 16758485, colors: { primary_color: 16758485, secondary_color: null, tertiary_color: null } });
console.log(res.ok ? 'DUZ PEMBE OK #FFB6D5' : 'HATA ' + res.status + ' ' + JSON.stringify(res.data).slice(0, 120));
