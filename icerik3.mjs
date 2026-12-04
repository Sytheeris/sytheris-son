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
  '♱--verify--✧': { konu: 'Kapı.', mesaj: '**Kapı kilitli.**\n\nBu sunucunun tamamı — katalog, çeviri masası, izleme partileri — kapının arkasında duruyor. Aşağıdaki butona bas, kısa kontrolü geç, gerisi kendiliğinden açılır.\n\nKontrol on saniye sürer. Geçtiğin an seni kimse burada tutmaz, çıkmak istersen kapıyı içeriden açabilirsin.\n\nDoğrulamadan hiçbir kanal görünmez. Sadece bu kanal ve kurallar.' },
  '✦--announcements--✧': { konu: 'Duyurular.', mesaj: '**Duyuru kanalı.**\n\nYeni bölüm, site güncellemesi, sezon açılışı ve etkinlik takvimi buradan yayınlanır. Burada tek bir ses var: yönetim.\n\nBildirimleri kaçırmamak için kanalı takip et. Sohbet için ⸸ kanallarına, soru için ⚔ mod desk\'e.' },
  '❀--rules--♡': { konu: 'Kurallar.', mesaj: '**Altı madde. Hepsi bu.**\n\n`01` **Saygı.** Tartışma serbest, hakaret değil. Fikri yık, insanı değil.\n`02` **Spoiler** sadece ⸸ kanalında. Yeni bölümü izlemeyen biri her zaman vardır.\n`03` **Reklam** izinle. Davet linki için mod desk.\n`04` **Çeviri hırsızlığı** yasak. Alıntı yaptıysan kaynağı yaz.\n`05` **Kanal konusu** dışına çıkma. Her kanalın işi tek.\n`06` **Yetkili kararı** tartışılır ama uygulanır.\n\nİlk ihlal uyarı, ikincisi susturma, üçüncüsü kapı dışarı. Kuralı okumamak mazeret değil.' },
  '◈--roles--✧': { konu: 'İlgi alanı rolleri.', mesaj: '**Kendi yolunu seç.**\n\nAşağıdaki menü ilgi alanına göre kanal açar. Anime, manga, çeviri, izleme partisi — hangisi seni buraya getirdiyse onu seç.\n\nİstediğin an değiştir, istediğin an bırak. Rol almak yükümlülük değil, sadece gürültüyü azaltmanın yolu.' },
  '❁--introductions--✧': { konu: 'Tanışma.', mesaj: '**Kapıdan geçtin, bir cümle bırak.**\n\nÜç satır yeter: ad, yaş, izlediğin son seri. Roman yazmana gerek yok, kimse okumuyor.\n\nBuradaki herkes bir zamanlar ilk mesajını buraya yazdı.' },
  '✧--guide--✦': { konu: 'Rehber.', mesaj: '**Nasıl işliyor.**\n\n`oynatıcı` Bölümü listeden seç, kendi oynatıcımızda açılır. Reklam yok, yönlendirme yok.\n`altyazı` Orijinal ses, Türkçe altyazı. Altyazı ekibimiz bölümü yayına girmeden önce teslim eder.\n`katalog` Yeni seriler kendiliğinden düşer, elle arama yapmana gerek yok.\n`takıldın mı` ⚔ mod desk\'e tek satır yaz.\n\nBir şey bozuk görünüyorsa söyle — düzeltmek bizim işimiz.' },
  '⌁--chat--◡': { konu: 'Günlük sohbet.', mesaj: '**Günlük sohbet.**\n\nAnime dışı da olur, konu serbest. Spoiler olmasın yeter — yeni bölüm için ⸸ kanalı var.\n\nSessiz kalmak zorunda değilsin, ama burada kimse kimseyi konuşmaya zorlamıyor.' },
  '❀--anime--♡': { konu: 'Anime sohbeti.', mesaj: '**İzlediklerin.**\n\nSezonluk seriler, tavsiye, bölüm muhabbeti. Bir seriyi öv ya da göm — gerekçen olduğu sürece ikisi de değerli.\n\nSpoiler verirken karşı tarafın nerede olduğunu sor.' },
  '☾--seasonal--✧': { konu: 'Sezon takvimi.', mesaj: '**Sezon takvimi.**\n\nBu sezonun yayın saatleri burada duruyor. Aynı gün altyazı hedefi de buradan duyurulur — bir bölüm Japonya\'da yayınlandığı gün burada altyazılı olur.\n\nTakvimi kaçırma, kaçırırsan bir hafta geriden gelirsin.' },
  '⟡--suggest--✦': { konu: 'Öneri.', mesaj: '**Öneri kutusu.**\n\nTek satır: ne eksik, nerede. Oynatıcı, katalog, sunucu düzeni — hepsi olur.\n\nBeğenilen öneriler uygulanır ve burada duyurulur. Boş öneri de yazabilirsin, sadece "şu kanal gereksiz" demek bile yeter.' },
  '⌁--clips--✧': { konu: 'Klipler.', mesaj: '**Kesitler.**\n\nOtuz saniyeyi geçmeyen sahneler. Bir klibi buraya koyduğunda o sahneyi herkesin izleyeceğini bilerek koy.\n\nSpoiler riski varsa başlığa seriyi ve bölümü yaz.' },
  '⸸--spoilers--☾': { konu: 'Spoiler serbest.', mesaj: '**Spoiler bölgesi.**\n\nBuraya giren spoiler\'a hazırdır, uyarı beklemeyin. Yeni bölümü izlemeyenler için burası mayın tarlası.\n\nSeri adını başlığa yaz, gerisi serbest.' },
  '✿--memes--୨': { konu: 'Memeler.', mesaj: '**Memeler.**\n\nAnime memeleri, edit\'ler, saçma sapan şeyler. Günde üç beş tane yeter, on tane üst üste atma.\n\nBeğenmediğin memeyi gömebilirsin, ama zevk meselesi diye kavga çıkarma.' },
  '✿--manga--❀': { konu: 'Manga.', mesaj: '**Manga ve manhwa.**\n\nOkudukların, raw duyuruları, çeviri talepleri. Anime kanalından ayrı tutuyoruz ki iki taraf da rahat etsin.\n\nBölüm numarası yazmadan spoiler verme.' },
  '❀--media--୨୧': { konu: 'Fanart ve AMV.', mesaj: '**Görsel işler.**\n\nFanart, edit, AMV, kendi çizimlerin. Kaynak zorunlu — çizerin adı yoksa eser yarımdır.\n\nKendi işini atacaksan bunu belirt, geri bildirim istiyorsan da yaz.' },
  '୨୧--watch-party--✦': { konu: 'İzleme partisi.', mesaj: '**Birlikte izleme.**\n\nProgram burada duyurulur, buluşma sesli kanalda olur. Katılmak için ⚔ mod desk\'e yaz, davet gelir.\n\nMikrofon zorunlu değil, dinleyici olarak da katılabilirsin. Sadece sohbeti kaçırırsın.' },
  '✒--translation--୨୧': { konu: 'Çeviri masası.', mesaj: '**Çeviri masası.**\n\nAkış, terim tutarlılığı, teslim saatleri. Dosya adı her zaman aynı: `seri - bölüm - çevirmen`.\n\nTerim listesine bakmadan başlama. Aynı kelimeyi iki bölümde iki türlü çeviren kişi işi baştan yapar.' },
  '⧗--timing--✦': { konu: 'Zamanlama.', mesaj: '**Zamanlama.**\n\nFPS daima 23.976. Kaynak belirtmeden dosya teslim etme.\n\nZamanlama, çevirinin görünmeyen yarısıdır — kötü zamanlanmış iyi bir çeviri, iyi bir çeviri sayılmaz.' },
  '✦--qc--⚔': { konu: 'Kalite kontrol.', mesaj: '**Kalite kontrol.**\n\nYayına girmeden önce son bakış. Hata listesi bölüm bazında yazılır: satır numarası, hata tipi, öneri.\n\nBuradan geçmeyen dosya yayına çıkmaz.' },
  '❁--archive--୨': { konu: 'Arşiv.', mesaj: '**Arşiv.**\n\nBiten seriler, kapanmış projeler, teslim edilmiş altyazılar. Buradaki hiçbir şey silinmez.\n\nBir iş buraya girdiyse bitmiştir.' },
  '⚔--audit--✦': { konu: 'İşlem kaydı.', mesaj: '**İşlem kaydı.**\n\nBan, mute, silme, rol değişikliği. Her satır bir yetkili işlemi ve gerekçesi.\n\nYetkiyi kimin kullandığı burada yazılı durur, sonradan "ben yapmadım" olmaz.' },
  '⌘--bot--✧': { konu: 'Komutlar.', mesaj: '**Komutlar.**\n\n`/ekle` kataloğa anime ekle · `/sil` kaldır · `/durum` katalog durumu\n`/cal` sesli kanalda müzik · `/dur` · `/gec` · `/kuyruk`\n\nKomutları burada dene, gürültü yaparsan susturulursun.' },
  '✦--reports--♡': { konu: 'Şikayet.', mesaj: '**Şikayet.**\n\nKimi, ne için, hangi kanalda. Ekran görüntüsü varsa ekle, tartışma varsa link bırak.\n\nŞikayet ettiğin kişi yetkiliyse de yaz — kimse dokunulmaz değil.' },
  '☾--join-leave--✧': { konu: 'Giriş çıkış.', mesaj: '**Giriş ve çıkış.**\n\nKapıdan geçen ve ayrılan herkes burada tek satır olarak görünür.\n\nKalabalık burada ölçülür.' },
  '⚔--mod-desk--✧': { konu: 'Yetkili masası.', mesaj: '**Yetkili masası.**\n\nYetkili içi koordinasyon. Üye buraya yazmaz, mod desk\'e yazar.\n\nKarar burada alınır, audit kanalında kayda geçer.' },
  '⚰--relics--୨୧': { konu: 'Relics.', mesaj: '**Relics.**\n\nKapanmış etkinlikler, eski projeler, unutulmayan anlar. Arşivin bir üst katı.\n\nBuraya bakmak geçmişi kurcalamaktır; zararsızdır.' }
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
