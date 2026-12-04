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
const koyu = (n, f) => Math.max(0, Math.min(255, Math.round(n * (1 - f))));
const renk = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

let roles = (await api('/guilds/' + GUILD + '/roles')).data;
const bot = roles.find(r => r.managed && r.name.toLowerCase().includes('sytheris'));
const founder = roles.find(r => r.name.includes('founder'));
const booster = roles.find(r => r.name.toLowerCase().includes('booster'));
const enUst = Math.max(...roles.filter(r => !r.managed).map(r => r.position));

// 1) botun rolunu ve founder'i booster'in ustune tasi
const pz = await api('/guilds/' + GUILD + '/roles', 'PATCH', { positions: [
  { id: founder.id, position: enUst + 2 }, { id: bot.id, position: enUst + 1 }
]});
console.log('pozisyon:', pz.ok ? 'OK (founder ' + (enUst + 2) + ', bot ' + (enUst + 1) + ')' : 'HATA ' + pz.status + ' ' + JSON.stringify(pz.data).slice(0, 100));
await sleep(1200);

// 2) booster'i gizle
const bh = await api('/guilds/' + GUILD + '/roles/' + booster.id, 'PATCH', { hoist: false });
console.log('booster gizle:', bh.ok ? 'OK' : 'HATA ' + bh.status + ' ' + JSON.stringify(bh.data).slice(0, 100));

// 3) gotik palet
const PALET = {
  'admin': 0x7B2D8E, 'secretary': 0xC2547E, 'mod': 0x3D5A9E, 'helper': 0x2E7D6E,
  'trial staff': 0x5A4B81, 'head tl': 0xB8862F, 'translator': 0x6B4E9E, 'timer': 0x2F6F7E,
  'bot dev': 0x4F7A45, 'uploader': 0xA8672E, 'katalog': 0x9E2B33, 'ceviri': 0x8E6FB5,
  'arsiv': 0x6E7A85, 'moderasyon': 0xB33A3A, 'etkinlik': 0xC9A227, 'veteran': 0xA63A6B,
  'member': 0x5C6670, 'lurker': 0x4A5259, 'night owl': 0x3A3470, 'weeb': 0x5E3A78,
  'guest': 0x444B54, 'muted': 0x2E3338, 'retired': 0x262B30
};
roles = (await api('/guilds/' + GUILD + '/roles')).data;
let ok = 0, yok = [];
for (const [anahtar, hex] of Object.entries(PALET)) {
  const r = roles.find(x => x.name.toLowerCase().includes(anahtar) && !x.managed);
  if (!r) { yok.push(anahtar); continue; }
  const [rr, gg, bb] = renk(hex);
  const alt = (koyu(rr, .45) << 16) | (koyu(gg, .45) << 8) | koyu(bb, .45);
  const body = { color: hex };
  if (r.hoist) body.colors = { primary_color: hex, secondary_color: alt, tertiary_color: null };
  const res = await api('/guilds/' + GUILD + '/roles/' + r.id, 'PATCH', body);
  console.log(res.ok ? 'OK ' + anahtar : 'HATA ' + anahtar + ' ' + res.status);
  if (res.ok) ok++;
  await sleep(350);
}
console.log('boyanan: ' + ok + (yok.length ? ' | yok: ' + yok.join(', ') : ''));
