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

// 1) cift metin kanallarini temizle (mesaji olani tut)
let chs = (await api('/guilds/' + GUILD + '/channels')).data;
for (const ad of ['⚔--mod-desk--✧', '☾--join-leave--✧']) {
  const liste = chs.filter(c => c.name === ad).sort((a, b) => a.id.localeCompare(b.id));
  if (liste.length < 2) { console.log(ad, 'tek, atlandi'); continue; }
  let tut = null;
  for (const c of liste) {
    const m = await api('/channels/' + c.id + '/messages?limit=1');
    if (Array.isArray(m.data) && m.data.length > 0 && !tut) tut = c;
  }
  if (!tut) tut = liste[0];
  for (const c of liste) {
    if (c.id === tut.id) continue;
    const r = await api('/channels/' + c.id, 'DELETE');
    console.log(r.ok ? 'SILINDI ' + ad + ' ' + c.id + ' (tutulan ' + tut.id + ')' : 'SIL HATA ' + c.id + ' ' + r.status);
    await sleep(300);
  }
}

// 2) sesli kanallari ayni stile cek
for (const [eski, yeni] of [['⌁ . lounge . ◡', '⌁--lounge--◡'], ['☾ . crypt . ⸸', '☾--crypt--⸸'], ['୨୧ . watch party . ✦', '୨୧--watch-party--✦'], ['✦ . bell tower . ♱', '✦--bell-tower--♱']]) {
  const c = chs.find(x => x.name === eski);
  if (!c) { console.log('sesli yok:', eski); continue; }
  const r = await api('/channels/' + c.id, 'PATCH', { name: yeni });
  console.log(r.ok ? 'SES ' + eski + ' -> ' + yeni : 'SES HATA ' + r.status);
  await sleep(400);
}

// 3) gradyanlar (gradient alani ile)
const acik = (n, f) => Math.max(0, Math.min(255, Math.round(n + (255 - n) * f)));
const renk = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const roles = (await api('/guilds/' + GUILD + '/roles')).data;
let gok = 0, ghata = 0;
for (const r of roles.filter(x => x.hoist && !x.managed && x.id !== GUILD)) {
  const taban = r.color || 0x6B2F86;
  const [rr, gg, bb] = renk(taban);
  const body = { gradient: [taban, (acik(rr, .35) << 16) | (acik(gg, .35) << 8) | acik(bb, .35), (acik(rr, .62) << 16) | (acik(gg, .62) << 8) | acik(bb, .62)] };
  const res = await api('/guilds/' + GUILD + '/roles/' + r.id, 'PATCH', body);
  if (res.ok) gok++; else { ghata++; console.log('GRADYAN HATA', r.name, res.status, JSON.stringify(res.data).slice(0, 90)); }
  await sleep(350);
}
console.log('gradyan: ' + gok + ' basarili, ' + ghata + ' hata');

// 4) onboarding basliklarini kanal adlarina esitle
chs = (await api('/guilds/' + GUILD + '/channels')).data;
const adHaritasi = new Map(chs.map(c => [c.id, c.name]));
const on = (await api('/guilds/' + GUILD + '/onboarding')).data;
if (on && Array.isArray(on.prompts)) {
  const prompts = on.prompts.map(p => ({
    ...p,
    title: p.title.includes('--') ? (adHaritasi.get((p.options?.[0]?.channel_ids || [])[0]) || p.title) : p.title,
    options: (p.options || []).map(o => ({ ...o, title: adHaritasi.get((o.channel_ids || [])[0]) || o.title }))
  }));
  const r = await api('/guilds/' + GUILD + '/onboarding', 'PUT', { prompts, default_channel_ids: on.default_channel_ids || [], enabled: true });
  console.log('ONBOARDING', r.ok ? 'duzeltildi' : 'HATA ' + r.status + ' ' + JSON.stringify(r.data).slice(0, 160));
}
