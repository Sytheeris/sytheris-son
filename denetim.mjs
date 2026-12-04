import fs from 'node:fs';
const env = {};
for (const f of ['.env', '.env.local']) {
  try { for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch {}
}
const TOKEN = env.DISCORD_TOKEN || env.BOT_TOKEN || env.DISCORD_BOT_TOKEN || process.env.DISCORD_TOKEN;
const GUILD = env.DISCORD_GUILD_ID || env.GUILD_ID || process.env.DISCORD_GUILD_ID;
if (!TOKEN || !GUILD) { console.log('token/guild yok', Object.keys(env).filter(k => /DISCORD|GUILD|TOKEN/.test(k))); process.exit(1); }

const api = async (p) => {
  const r = await fetch('https://discord.com/api/v10' + p, { headers: { Authorization: 'Bot ' + TOKEN } });
  if (!r.ok) return { _err: r.status, _body: (await r.text()).slice(0, 200) };
  return r.json();
};

const g = await api('/guilds/' + GUILD + '?with_counts=true');
console.log('SUNUCU:', g.name, '| boost:', g.premium_tier, g.premium_subscription_count, '| üye:', g.approximate_member_count);

const roles = await api('/guilds/' + GUILD + '/roles');
if (Array.isArray(roles)) {
  console.log('\nROLLER (yukarıdan aşağı):');
  for (const r of roles) {
    const c = r.colors || {};
    console.log(String(r.position).padStart(3), r.name, '| renk:', r.color, '| gradyan:', c.primary_color, c.secondary_color, c.tertiary_color, '| hoist:', r.hoist, '| managed:', r.managed);
  }
} else console.log('\nROLLER HATA', roles);

const chs = await api('/guilds/' + GUILD + '/channels');
if (Array.isArray(chs)) {
  console.log('\nKANALLAR:');
  for (const c of chs.sort((a, b) => (a.parent_id || '0').localeCompare(b.parent_id || '0') || a.position - b.position)) {
    console.log(c.type, String(c.position).padStart(3), c.parent_id ? '[kategori]' : '[kök]', JSON.stringify(c.name), c.id);
  }
} else console.log('\nKANAL HATA', chs);

const mv = await api('/guilds/' + GUILD + '/member-verification');
console.log('\nDOĞRULAMA:', JSON.stringify(mv).slice(0, 400));
const on = await api('/guilds/' + GUILD + '/onboarding');
console.log('ONBOARDING:', JSON.stringify(on).slice(0, 500));
const ws = await api('/guilds/' + GUILD + '/welcome-screen');
console.log('WELCOME:', JSON.stringify(ws).slice(0, 300));
const integ = await api('/guilds/' + GUILD + '/integrations');
console.log('ENTEGRASYON:', Array.isArray(integ) ? integ.map(i => i.name + ':' + i.enabled).join(', ') : JSON.stringify(integ).slice(0, 200));
