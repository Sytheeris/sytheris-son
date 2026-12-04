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

const roles = (await api('/guilds/' + GUILD + '/roles')).data;
const hedef = roles.find(r => r.name.includes('admin'));
const kurucu = roles.find(r => r.name.includes('founder'));
const P = 7024518, S = 12173799, T = 16570868;

const denemeler = [
  ['kurucu: colors 3lu', kurucu.id, { colors: { primary_color: 11127295, secondary_color: 16759788, tertiary_color: 16761760 } }],
  ['hedef: colors 3lu', hedef.id, { colors: { primary_color: P, secondary_color: S, tertiary_color: T } }],
  ['hedef: colors 2li', hedef.id, { colors: { primary_color: P, secondary_color: S } }],
  ['hedef: gradient+colors', hedef.id, { gradient: [P, S, T], colors: { primary_color: P, secondary_color: S, tertiary_color: T } }],
  ['hedef: color null + colors', hedef.id, { color: null, colors: { primary_color: P, secondary_color: S, tertiary_color: T } }],
  ['hedef: sadece color', hedef.id, { color: P }],
  ['hedef: colors tekrar', hedef.id, { colors: { primary_color: P, secondary_color: S, tertiary_color: T } }]
];

for (const [ad, id, body] of denemeler) {
  const r = await api('/guilds/' + GUILD + '/roles/' + id, 'PATCH', body);
  await sleep(300);
  const g = (await api('/guilds/' + GUILD + '/roles/' + id)).data;
  console.log(ad, '| yanit:', r.status, r.ok ? 'OK' : JSON.stringify(r.data).slice(0, 80), '| sonuc:', g.color, JSON.stringify(g.colors));
  await sleep(300);
}
