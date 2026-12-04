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
const PALET = {
  'admin': 0xB026FF, 'secretary': 0xFF6FA8, 'mod': 0x4B7BFF, 'helper': 0x2EC4B6,
  'trial staff': 0x6A4C93, 'head tl': 0xFF8C42, 'translator': 0x7B2CBF, 'timer': 0x00B4D8,
  'bot dev': 0x90BE6D, 'uploader': 0xF4A261, 'katalog': 0xE63946, 'ceviri': 0xC77DFF,
  'arsiv': 0x8D99AE, 'moderasyon': 0xEF233C, 'etkinlik': 0xFFD166, 'veteran': 0xF72585,
  'member': 0x6C757D, 'lurker': 0x495057, 'night owl': 0x3A0CA3, 'weeb': 0x7209B7,
  'guest': 0x4A4E69, 'muted': 0x2B2D42, 'retired': 0x22223B
};
const roles = (await api('/guilds/' + GUILD + '/roles')).data;
let ok = 0, yok = [];
for (const [anahtar, hex] of Object.entries(PALET)) {
  const r = roles.find(x => x.name.toLowerCase().includes(anahtar) && !x.managed);
  if (!r) { yok.push(anahtar); continue; }
  const [rr, gg, bb] = renk(hex);
  const ikincil = (acik(rr, .38) << 16) | (acik(gg, .38) << 8) | acik(bb, .38);
  const res = await api('/guilds/' + GUILD + '/roles/' + r.id, 'PATCH', { color: hex, colors: { primary_color: hex, secondary_color: ikincil, tertiary_color: null } });
  console.log(res.ok ? 'OK ' + anahtar : 'HATA ' + anahtar + ' ' + res.status);
  if (res.ok) ok++;
  await sleep(350);
}
console.log('boyanan: ' + ok + (yok.length ? ' | yok: ' + yok.join(', ') : ''));
