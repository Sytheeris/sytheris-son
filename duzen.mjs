import fs from 'node:fs';
const env = {};
for (const f of ['.env', '.env.local']) { try { for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch {} }
const TOKEN = env.DISCORD_BOT_TOKEN, GUILD = env.DISCORD_GUILD_ID;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async (p, method = 'GET', body) => {
  const r = await fetch('https://discord.com/api/v10' + p, {
    method, headers: { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const t = await r.text();
  return { ok: r.ok, status: r.status, data: t ? (() => { try { return JSON.parse(t); } catch { return t; } })() : null };
};

const ISIM = {
  '⌣ ✧ ⌣ ୨୧ ⌣ entrance ⌣ ✧ ⌣': '✧ . entrance . ✦',
  '⌣ ✧ ⌣ ୨୧ ⌣ general ⌣ ✧ ⌣': '⌁ . general . ✧',
  '⌣ ✧ ⌣ ୨୧ ⌣ studio ⌣ ✧ ⌣': '✒ . studio . ❀',
  '⌣ ✧ ⌣ ୨୧ ⌣ voice ⌣ ✧ ⌣': '☾ . voice . ✦',
  '⌣ ✧ ⌣ ୨୧ ⌣ vault ⌣ ✧ ⌣': '❖ . vault . ୨',
  '⌣ ✧ ⌣ ୨୧ ⌣ relics ⌣ ✧ ⌣': '⚰ . relics . ୨୧',
  '✧--୨୧--verify--✦': '♱ . verify . ✧',
  '☆--✦--announcements--✧': '✦ . announcements . ✧',
  '❀--୨୧--rules--♡': '❀ . rules . ♡',
  '✧--✦--roles--◈': '◈ . roles . ✧',
  '☆--❁--introductions--✧': '❁ . introductions . ✧',
  '✧--guide--✦': '✧ . guide . ✦',
  '✧--୨୧--chat--✦': '⌁ . chat . ◡',
  '❀--✦--anime--♡': '❀ . anime . ♡',
  '☆--☾--seasonal--✧': '☾ . seasonal . ✧',
  '❀--⟡--suggest--✦': '⟡ . suggest . ✦',
  '☆--⌁--clips--✧': '⌁ . clips . ✧',
  '✧--⸸--spoilers--☾': '⸸ . spoilers . ☾',
  '❀--✿--memes--୨': '✿ . memes . ୨',
  '✧-✿-manga-❀': '✿ . manga . ❀',
  '❀--media--୨୧': '❀ . media . ୨୧',
  '☆--watch-party--✦': '୨୧ . watch party . ✦',
  '✧--✒--translation--୨୧': '✒ . translation . ୨୧',
  '☆--⧗--timing--✦': '⧗ . timing . ✦',
  '❀--✦--qc--⚔': '✦ . qc . ⚔',
  '✧--❁--archive--୨': '❁ . archive . ୨',
  '✧--⚔--audit--✦': '⚔ . audit . ✦',
  '☆--⌘--bot--✧': '⌘ . bot . ✧',
  '❀--✦--reports--♡': '✦ . reports . ♡',
  '✧--mod-desk--⚔': '⚔ . mod desk . ✧',
  '✧--join-leave--☾': '☾ . join leave . ✧',
  '✧--⚰--relics--୨୧': '⚰ . relics . ୨୧',
  '☆ . ⌁ . lounge . ◡': '⌁ . lounge . ◡',
  '✧ . ☾ . crypt . ⸸': '☾ . crypt . ⸸',
  '❀ . ୨୧ . watch party . ✦': '୨୧ . watch party . ✦',
  '☆ . ✦ . bell tower . ♱': '✦ . bell tower . ♱'
};

const chs = (await api('/guilds/' + GUILD + '/channels')).data;
if (!Array.isArray(chs)) { console.log('kanal alinamadi'); process.exit(1); }

// 1) cift kategorileri birlestir
const kat = chs.filter(c => c.type === 4);
const grup = {};
for (const c of kat) (grup[c.name] = grup[c.name] || []).push(c);
for (const [ad, liste] of Object.entries(grup)) {
  if (liste.length < 2) continue;
  const tut = liste[0];
  for (const fazla of liste.slice(1)) {
    const cocuk = chs.filter(c => c.parent_id === fazla.id);
    for (const c of cocuk) await api('/channels/' + c.id, 'PATCH', { parent_id: tut.id });
    await api('/channels/' + fazla.id, 'DELETE');
    console.log('BIRLESTI:', ad, '->', tut.id, '(' + cocuk.length + ' kanal tasindi,', fazla.id, 'silindi)');
    await sleep(300);
  }
}

// 2) isimleri tek stile cevir
let say = 0;
for (const c of chs) {
  const yeni = ISIM[c.name];
  if (!yeni || yeni === c.name) continue;
  const r = await api('/channels/' + c.id, 'PATCH', { name: yeni });
  if (r.ok) { say++; console.log('AD:', c.name, '->', yeni); }
  else console.log('AD HATA', c.name, r.status, JSON.stringify(r.data).slice(0, 120));
  await sleep(400);
}
console.log('yeniden adlandirilan:', say);

// 3) gradyanlar
const acik = (n, f) => Math.max(0, Math.min(255, Math.round(n + (255 - n) * f)));
const renk = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const roles = (await api('/guilds/' + GUILD + '/roles')).data;
for (const r of roles.filter(x => x.hoist && !x.managed && x.id !== GUILD)) {
  const [rr, gg, bb] = renk(r.color || 0x6B2F86);
  const o = { colors: {
    primary_color: r.color || 0x6B2F86,
    secondary_color: (acik(rr, 0.35) << 16) | (acik(gg, 0.35) << 8) | acik(bb, 0.35),
    tertiary_color: (acik(rr, 0.6) << 16) | (acik(gg, 0.6) << 8) | acik(bb, 0.6)
  } };
  const res = await api('/guilds/' + GUILD + '/roles/' + r.id, 'PATCH', o);
  console.log(res.ok ? 'GRADYAN OK ' + r.name : 'GRADYAN HATA ' + r.name + ' ' + res.status + ' ' + JSON.stringify(res.data).slice(0, 100));
  await sleep(350);
}

// 4) onboarding basliklari
const on = (await api('/guilds/' + GUILD + '/onboarding')).data;
if (on && Array.isArray(on.prompts)) {
  const prompts = on.prompts.map(p => ({
    ...p,
    title: ISIM[p.title] || p.title,
    options: (p.options || []).map(o => ({ ...o, title: ISIM[o.title] || o.title }))
  }));
  const res = await api('/guilds/' + GUILD + '/onboarding', 'PATCH', { prompts, default_channel_ids: on.default_channel_ids || [], enabled: true });
  console.log('ONBOARDING', res.ok ? 'guncellendi' : 'HATA ' + res.status + ' ' + JSON.stringify(res.data).slice(0, 200));
} else console.log('ONBOARDING alinamadi');
