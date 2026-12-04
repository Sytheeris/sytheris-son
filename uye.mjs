import fs from 'node:fs';
const env = {};
for (const f of ['.env', '.env.local']) { try { for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch {} }
const TOKEN = env.DISCORD_BOT_TOKEN, GUILD = env.DISCORD_GUILD_ID;
const r = await fetch('https://discord.com/api/v10/guilds/' + GUILD + '/members?limit=1000', { headers: { Authorization: 'Bot ' + TOKEN } });
const list = await r.json();
if (!Array.isArray(list)) { console.log(JSON.stringify(list).slice(0, 200)); process.exit(1); }
console.log('uye:', list.length);
for (const m of list.sort((a, b) => (b.user.bot ? 1 : 0) - (a.user.bot ? 1 : 0))) {
  console.log((m.user.bot ? 'BOT  ' : 'insan') + ' | ' + m.user.username + ' | ' + m.user.id + ' | katilim: ' + (m.joined_at || '-') + ' | rol: ' + m.roles.length);
}
