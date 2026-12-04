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
const acik = (n, f) => Math.max(0, Math.min(255, Math.round(n + (255 - n) * f)));
const renk = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

const roles = (await api('/guilds/' + GUILD + '/roles')).data;
let ok = 0, hata = 0;
for (const r of roles.filter(x => x.hoist && !x.managed && x.id !== GUILD && !x.name.includes('founder'))) {
  const taban = r.color || 0x6B2F86;
  const [rr, gg, bb] = renk(taban);
  const ikincil = (acik(rr, .42) << 16) | (acik(gg, .42) << 8) | acik(bb, .42);
  const res = await api('/guilds/' + GUILD + '/roles/' + r.id, 'PATCH', { color: taban, colors: { primary_color: taban, secondary_color: ikincil, tertiary_color: null } });
  if (res.ok) ok++; else { hata++; console.log('HATA', r.name, res.status, JSON.stringify(res.data).slice(0, 100)); }
  await sleep(350);
}
console.log('iki renkli gradyan: ' + ok + ' basarili, ' + hata + ' hata');
