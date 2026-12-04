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
const ICERIK = {
  '♱--verify--✧': { konu: 'Kapıyı aç, sonra her yeri gör.', mesaj: '**✧ kapı ✧**\n\nAşağıdaki butona bas ve kısa doğrulamayı geç. Geçtikten sonra sunucunun tamamı açılır.\n\nDoğrulamadan hiçbir kanal görünmez.' },
  '✦--announcements--✧': { konu: 'Site, sezon ve sunucu duyuruları.', mesaj: '**✦ duyuru ✧**\n\nYeni bölüm, site güncellemesi ve etkinlik duyuruları. Sadece yönetim yazar.\n\nBildirimleri kaçırmamak için kanalı takip et.' },
  '❀--rules--♡': { konu: 'Kurallar. Kısa ve net.', mesaj: '**❀ kural ♡**\n\n`01` Saygı. Tartışma serbest, hakaret değil.\n`02` Spoiler sadece ⸸ kanalında.\n`03` Reklam izinle.\n`04` Çeviri hırsızlığı yasak, kaynak belirt.\n`05` Kanal konusu dışına çıkma.\n`06` Yetkili kararı tartışılır ama uygulanır.' },
  '◈--roles--✧': { konu: 'İlgi alanı rollerini buradan seç.', mesaj: '**◈ rol ✧**\n\nMenüden ilgilendiğin alanları seç, ilgili kanallar açılır.' },
  '❁--introductions--✧': { konu: 'Kendini tanıt.', mesaj: '**❁ tanışma ✧**\n\nKalıp:\n```\nad / yaş\nen sevdiğin anime\nne izliyorsun\n```\n\nÜç satır yeter.' },
  '✧--guide--✦': { konu: 'Site ve sunucu rehberi.', mesaj: '**✧ rehber ✦**\n\n`izleme` Oynatıcıyı aç, bölümü listeden seç.\n`altyazı` Orijinal ses + Türkçe altyazı.\n`katalog` Yeni seriler katalog kanalına düşer.\n`çeviri` Çevirmen olmak için head tl.' },
  '⌁--chat--◡': { konu: 'Günlük sohbet.', mesaj: '**⌁ chat ◡**\n\nGünlük muhabbet. Anime dışı da olur, spoiler olmasın.' },
  '❀--anime--♡': { konu: 'Sezonluk anime sohbeti.', mesaj: '**❀ anime ♡**\n\nİzlediğin seriler, tavsiye, bölüm muhabbeti.' },
  '☾--seasonal--✧': { konu: 'Bu sezonun yayın takvimi.', mesaj: '**☾ sezon ✧**\n\nSezon takvimi ve bölüm saatleri. Aynı gün altyazı hedefi burada.' },
  '⟡--suggest--✦': { konu: 'Site ve sunucu önerileri.', mesaj: '**⟡ öneri ✦**\n\nTek satır: ne eksik, nerede.' },
  '⌁--clips--✧': { konu: 'Klip ve kesitler.', mesaj: '**⌁ klip ✧**\n\nBeğendiğin sahne. 30 saniyeyi geçmesin.' },
  '⸸--spoilers--☾': { konu: 'Spoiler serbest bölge.', mesaj: '**⸸ spoiler ☾**\n\nBuraya giren spoiler\'a hazırdır.' },
  '✿--memes--୨': { konu: 'Memeler.', mesaj: '**✿ meme ୨**\n\nAnime memeleri, spam olmasın.' },
  '✿--manga--❀': { konu: 'Manga ve manhwa.', mesaj: '**✿ manga ❀**\n\nManga sohbeti ve çeviri duyuruları.' },
  '❀--media--୨୧': { konu: 'Görsel, fanart ve AMV.', mesaj: '**❀ medya ୨୧**\n\nFanart, edit, AMV. Kaynak belirt.' },
  '୨୧--watch-party--✦': { konu: 'Birlikte izleme programı.', mesaj: '**୨୧ izleme partisi ✦**\n\nProgram burada, buluşma sesli kanalda.' },
  '✒--translation--୨୧': { konu: 'Çeviri ekibi çalışma alanı.', mesaj: '**✒ çeviri ୨୧**\n\nAkış, terim tutarlılığı, teslim. Adlandırma: `seri - bölüm - çevirmen`.' },
  '⧗--timing--✦': { konu: 'Zamanlama ve senkron.', mesaj: '**⧗ timing ✦**\n\nFPS daima 23.976, kaynak belirt.' },
  '✦--qc--⚔': { konu: 'Kalite kontrol.', mesaj: '**✦ qc ⚔**\n\nYayın öncesi son kontrol, hata listesi.' },
  '❁--archive--୨': { konu: 'Arşiv ve biten işler.', mesaj: '**❁ arşiv ୨**\n\nTamamlanan seriler ve altyazı arşivi. Silinmez.' },
  '⚔--audit--✦': { konu: 'Yetkili işlem kaydı.', mesaj: '**⚔ audit ✦**\n\nBan, mute, silme ve rol değişikliği kayıtları.' },
  '⌘--bot--✧': { konu: 'Bot komutları.', mesaj: '**⌘ bot ✧**\n\n`/ekle` anime ekle · `/sil` kaldır · `/durum` katalog · `/cal` müzik · `/dur` · `/gec` · `/kuyruk`' },
  '✦--reports--♡': { konu: 'Şikayet ve bildirim.', mesaj: '**✦ şikayet ♡**\n\nKimi, ne için, hangi kanalda.' },
  '☾--join-leave--✧': { konu: 'Giren ve çıkanlar.', mesaj: '**☾ giriş çıkış ✧**\n\nGiren ve ayrılan üyeler burada listelenir.' },
  '⚔--mod-desk--✧': { konu: 'Yetkili masası.', mesaj: '**⚔ mod desk ✧**\n\nYetkili içi koordinasyon.' },
  '⚰--relics--୨୧': { konu: 'Eski ama değerli.', mesaj: '**⚰ relics ୨୧**\n\nKapanmış etkinlikler ve eski projeler.' }
};
const chs = (await api('/guilds/' + GUILD + '/channels')).data;
let ok = 0, atlanan = 0;
for (const c of chs.filter(x => x.type === 0)) {
  const v = ICERIK[c.name];
  if (!v) { atlanan++; continue; }
  await api('/channels/' + c.id, 'PATCH', { topic: v.konu.slice(0, 1020) });
  await sleep(250);
  const m = await api('/channels/' + c.id + '/messages', 'POST', { content: v.mesaj });
  if (m.ok) { await api('/channels/' + c.id + '/pins/' + m.data.id, 'PUT'); ok++; console.log('DOLDURULDU', c.name); }
  else console.log('MESAJ HATA', c.name, m.status, JSON.stringify(m.data).slice(0, 80));
  await sleep(450);
}
console.log('doldurulan: ' + ok + ' | tanimsiz: ' + atlanan);
