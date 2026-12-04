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
const BEN = (await api('/users/@me')).data.id;

const ICERIK = {
  '♱--verify--✧': { konu: 'Kapı kilitli.', mesaj: 'Kapı kilitli.\n\nButona bas, kısa doğrulamayı geç. Gerisi kendi açılır.' },
  '✦--announcements--✧': { konu: 'Duyurular.', mesaj: 'Yeni bölüm, site güncellemesi, sezon açılışı.\n\nSadece yönetim yazar. Takip et, kaçırma.' },
  '❀--rules--♡': { konu: 'Kurallar.', mesaj: '`01` Saygı. Tartışma serbest, hakaret değil.\n`02` Spoiler sadece ⸸ kanalında.\n`03` Reklam izinle.\n`04` Çeviri hırsızlığı yasak, kaynak yaz.\n`05` Kanal konusu dışına çıkma.\n`06` Yetkili kararı tartışılır, uygulanır.' },
  '◈--roles--✧': { konu: 'İlgi alanı rolleri.', mesaj: 'İlgilendiğin alanı seç. Kanallar açılır, istediğin an bırakırsın.' },
  '❁--introductions--✧': { konu: 'Tanışma.', mesaj: 'Üç satır: ad, yaş, izlediğin son seri. Fazlası gerekmez.' },
  '✧--guide--✦': { konu: 'Rehber.', mesaj: '`oynatıcı` Bölümü listeden seç, kendi oynatıcımızda açılır.\n`altyazı` Orijinal ses, Türkçe altyazı.\n`takıldın mı` ⚔ mod desk.' },
  '⌁--chat--◡': { konu: 'Günlük sohbet.', mesaj: 'Günlük muhabbet. Anime dışı serbest, spoiler değil.' },
  '❀--anime--♡': { konu: 'Anime sohbeti.', mesaj: 'İzlediğin seriler, tavsiye, bölüm muhabbeti.' },
  '☾--seasonal--✧': { konu: 'Sezon takvimi.', mesaj: 'Sezon takvimi burada. Aynı gün altyazı hedefi de buradan duyurulur.' },
  '⟡--suggest--✦': { konu: 'Öneri.', mesaj: 'Tek satır: ne eksik, nerede. Beğenilenler uygulanır.' },
  '⌁--clips--✧': { konu: 'Klipler.', mesaj: 'Sahne klibi. 30 saniye sınır.' },
  '⸸--spoilers--☾': { konu: 'Spoiler serbest.', mesaj: 'Spoiler serbest. Yeni bölümü izlemeyenler dikkat.' },
  '✿--memes--୨': { konu: 'Memeler.', mesaj: 'Anime memeleri. Spam yok.' },
  '✿--manga--❀': { konu: 'Manga.', mesaj: 'Manga, manhwa, raw ve çeviri duyuruları.' },
  '❀--media--୨୧': { konu: 'Fanart ve AMV.', mesaj: 'Fanart, edit, AMV. Kaynak zorunlu.' },
  '୨୧--watch-party--✦': { konu: 'İzleme partisi.', mesaj: 'Program burada duyurulur, sesli kanalda buluşulur.' },
  '✒--translation--୨୧': { konu: 'Çeviri masası.', mesaj: 'Çeviri akışı ve teslim. Dosya adı: `seri - bölüm - çevirmen`.' },
  '⧗--timing--✦': { konu: 'Zamanlama.', mesaj: 'Zamanlama. FPS daima 23.976, kaynak belirt.' },
  '✦--qc--⚔': { konu: 'Kalite kontrol.', mesaj: 'Yayın öncesi son kontrol. Hata listesi bölüm bazında.' },
  '❁--archive--୨': { konu: 'Arşiv.', mesaj: 'Biten işler buraya. Silinmez.' },
  '⚔--audit--✦': { konu: 'İşlem kaydı.', mesaj: 'Ban, mute, silme, rol değişikliği kayıtları.' },
  '⌘--bot--✧': { konu: 'Komutlar.', mesaj: '`/ekle` anime ekle · `/sil` kaldır · `/durum` katalog · `/cal` müzik · `/dur` · `/gec` · `/kuyruk`' },
  '✦--reports--♡': { konu: 'Şikayet.', mesaj: 'Kimi, ne için, hangi kanalda. Ekran görüntüsü varsa ekle.' },
  '☾--join-leave--✧': { konu: 'Giriş çıkış.', mesaj: 'Giren ve ayrılanlar burada listelenir.' },
  '⚔--mod-desk--✧': { konu: 'Yetkili masası.', mesaj: 'Yetkili içi. Üye yazmaz.' },
  '⚰--relics--୨୧': { konu: 'Relics.', mesaj: 'Kapanmış etkinlikler, eski projeler. Arşivin üstü.' }
};

const chs = (await api('/guilds/' + GUILD + '/channels')).data;
let ok = 0;
for (const c of chs.filter(x => x.type === 0)) {
  const v = ICERIK[c.name];
  if (!v) continue;
  const eski = await api('/channels/' + c.id + '/messages?limit=50');
  if (Array.isArray(eski.data)) for (const m of eski.data.filter(x => x.author.id === BEN)) { await api('/channels/' + c.id + '/messages/' + m.id, 'DELETE'); await sleep(200); }
  await api('/channels/' + c.id, 'PATCH', { topic: v.konu.slice(0, 1020) });
  const m = await api('/channels/' + c.id + '/messages', 'POST', { content: v.mesaj });
  if (m.ok) { await api('/channels/' + c.id + '/pins/' + m.data.id, 'PUT'); ok++; console.log('YAZILDI', c.name); }
  else console.log('HATA', c.name, m.status);
  await sleep(450);
}
console.log('yazilan: ' + ok);
