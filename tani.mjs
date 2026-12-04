import fs from 'node:fs';
const env = {};
for (const f of ['.env', '.env.local']) { try { for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch {} }
const TOKEN = env.DISCORD_BOT_TOKEN, GUILD = env.DISCORD_GUILD_ID;
const api = async (p, method = 'GET', body) => {
  const r = await fetch('https://discord.com/api/v10' + p, { method, headers: { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  return { ok: r.ok, status: r.status, data: t ? (() => { try { return JSON.parse(t); } catch { return t; } })() : null };
};

const g = await api('/guilds/' + GUILD);
console.log('FEATURE:', (g.data.features || []).join(', '));

const roles = (await api('/guilds/' + GUILD + '/roles')).data;
const admin = roles.find(r => r.name.includes('admin'));
const denemeler = [
  ['color+colors', { color: admin.color, colors: { primary_color: admin.color, secondary_color: 0xFFC6E7, tertiary_color: 0xFFE3F2 } }],
  ['sadece colors', { colors: { primary_color: admin.color, secondary_color: 0xFFC6E7, tertiary_color: 0xFFE3F2 } }],
  ['colors+hoist', { colors: { primary_color: admin.color, secondary_color: 0xFFC6E7, tertiary_color: 0xFFE3F2 }, hoist: true }],
  ['color+gradient', { color: admin.color, gradient: [admin.color, 0xFFC6E7, 0xFFE3F2] }]
];
for (const [ad, body] of denemeler) {
  const r = await api('/guilds/' + GUILD + '/roles/' + admin.id, 'PATCH', body);
  console.log(ad, r.status, r.ok ? 'OK' : JSON.stringify(r.data).slice(0, 160));
  await new Promise(s => setTimeout(s, 400));
}

// cift metin kanallari
const chs = (await api('/guilds/' + GUILD + '/channels')).data;
for (const ad of ['⚔--mod-desk--✧', '☾--join-leave--✧']) {
  const l = chs.filter(c => c.name === ad);
  console.log(ad, 'adet:', l.length, l.map(c => c.id + '@' + c.position).join(' | '));
}

// onboarding PUT denemesi
const on = (await api('/guilds/' + GUILD + '/onboarding')).data;
const put = await api('/guilds/' + GUILD + '/onboarding', 'PUT', { prompts: on.prompts, default_channel_ids: on.default_channel_ids || [], enabled: true });
console.log('onboarding PUT', put.status, put.ok ? 'OK' : JSON.stringify(put.data).slice(0, 160));
