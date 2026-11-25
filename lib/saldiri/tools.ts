export type ToolCat = 'kesif' | 'tarama' | 'yuk' | 'tls' | 'bagimlilik' | 'sir' | 'pasif'

export type Tool = { name: string; cat: ToolCat; use: string; cmd: string; note: string }

export const CATS: { id: ToolCat; label: string }[] = [
  { id: 'kesif', label: 'Kesif' },
  { id: 'tarama', label: 'Tarama' },
  { id: 'yuk', label: 'Yuk' },
  { id: 'tls', label: 'TLS' },
  { id: 'bagimlilik', label: 'Bagimlilik' },
  { id: 'sir', label: 'Sir' },
  { id: 'pasif', label: 'Pasif' },
]

export const TOOLS: Tool[] = [
  { name: 'nmap', cat: 'kesif', use: 'Port ve servis kesfi', cmd: 'nmap -sV -T4 hedef', note: 'Once kapsami daralt, sonra servis surumu al.' },
  { name: 'ffuf', cat: 'kesif', use: 'Yol ve parametre kesfi', cmd: 'ffuf -w liste.txt -u https://hedef/FUZZ -mc 200,301,403', note: 'Yanit boyutuna gore filtrele, gurultuyu kes.' },
  { name: 'feroxbuster', cat: 'kesif', use: 'Ozyinelemeli dizin kesfi', cmd: 'feroxbuster -u https://hedef -d 2', note: 'Derinlik siniri koymazsan saatler surer.' },
  { name: 'amass', cat: 'kesif', use: 'Alt alan adi kesfi', cmd: 'amass enum -passive -d hedef.com', note: 'Pasif modda DNS kayitlarina dokunmaz.' },
  { name: 'subfinder', cat: 'kesif', use: 'Pasif alt alan adi', cmd: 'subfinder -d hedef.com -silent', note: 'Sonucu dnsx ile dogrula.' },
  { name: 'nuclei', cat: 'tarama', use: 'Sablon tabanli zafiyet taramasi', cmd: 'nuclei -u https://hedef -severity high,critical', note: 'Once siddet filtresi, sonra tam set.' },
  { name: 'nikto', cat: 'tarama', use: 'Sunucu yanlis yapilandirmasi', cmd: 'nikto -h https://hedef', note: 'Gurultulu, WAF arkasinda yavaslat.' },
  { name: 'zap', cat: 'tarama', use: 'DAST, oturum farkindaligi', cmd: 'zap-baseline.py -t https://hedef', note: 'CI icin baseline modu yeter.' },
  { name: 'sqlmap', cat: 'tarama', use: 'Enjeksiyon dogrulama', cmd: 'sqlmap -u "https://hedef/?id=1" --batch --level 2', note: 'Bos parametreyle baslama, riski bosa harcama.' },
  { name: 'dalfox', cat: 'tarama', use: 'XSS taramasi', cmd: 'dalfox url https://hedef/?q=test', note: 'Cikti payload listesini sakla.' },
  { name: 'k6', cat: 'yuk', use: 'Senaryo tabanli yuk testi', cmd: 'k6 run --vus 50 --duration 60s yuk.js', note: 'Once 5 kullaniciyla isin, sonra ac.' },
  { name: 'vegeta', cat: 'yuk', use: 'Sabit hizli yuk', cmd: 'vegeta attack -rate 100 -duration 30s -targets t.txt', note: 'Hiz limitini kademeli artir.' },
  { name: 'autocannon', cat: 'yuk', use: 'Tek uc nokta basinc testi', cmd: 'autocannon -c 50 -d 20 https://hedef', note: 'Baglantiyi kapatan sunucuda -k kullanma.' },
  { name: 'hey', cat: 'yuk', use: 'Hizli dagitik yuk', cmd: 'hey -z 20s -c 50 https://hedef', note: 'Sonucu p95 ve hata oranindan oku.' },
  { name: 'testssl.sh', cat: 'tls', use: 'TLS yapilandirma denetimi', cmd: './testssl.sh --severity HIGH hedef', note: 'Ciktiyi sakla, sonraki taramayla karsilastir.' },
  { name: 'sslyze', cat: 'tls', use: 'TLS tarama, JSON cikti', cmd: 'sslyze --regular hedef:443 --json_out tls.json', note: 'CI da kullanilabilir.' },
  { name: 'sslscan', cat: 'tls', use: 'Sifre seti denetimi', cmd: 'sslscan --no-colour hedef', note: 'Zayif sifreleri ilk satirlarda goster.' },
  { name: 'pnpm audit', cat: 'bagimlilik', use: 'Bilinen acik taramasi', cmd: 'pnpm audit --prod', note: 'Uretim bagimliliklarina odaklan.' },
  { name: 'osv-scanner', cat: 'bagimlilik', use: 'OSV veritabani taramasi', cmd: 'osv-scanner -r .', note: 'Kilit dosyasini da tarar.' },
  { name: 'trivy', cat: 'bagimlilik', use: 'Dosya sistemi ve imaj taramasi', cmd: 'trivy fs --severity HIGH,CRITICAL .', note: 'Konfigurasyonlari da kapsar.' },
  { name: 'syft', cat: 'bagimlilik', use: 'SBOM uretimi', cmd: 'syft dir:. -o spdx-json > sbom.json', note: 'Her surumde sakla.' },
  { name: 'gitleaks', cat: 'sir', use: 'Depoda sir taramasi', cmd: 'gitleaks detect --no-git --redact', note: 'Gecmisi de tara, sadece calisma agacini degil.' },
  { name: 'trufflehog', cat: 'sir', use: 'Dogrulamali sir taramasi', cmd: 'trufflehog filesystem . --only-verified', note: 'Sadece dogrulananlari goster.' },
  { name: 'git-secrets', cat: 'sir', use: 'Commit oncesi kanca', cmd: 'git secrets --install && git secrets --scan', note: 'Depoya bir kez kur, unutma.' },
  { name: 'amass intel', cat: 'pasif', use: 'Kurum ve ASN kesfi', cmd: 'amass intel -org "Kurum"', note: 'ASN bulunca kapsami genislet.' },
  { name: 'theHarvester', cat: 'pasif', use: 'E-posta ve host toplama', cmd: 'theHarvester -d hedef.com -b duckduckgo,bing', note: 'Sonuclari tekilleştir, dogrula.' },
  { name: 'whois', cat: 'pasif', use: 'Alan adi kunyesi', cmd: 'whois hedef.com', note: 'Gizlilik hizmeti varsa kunye bos gelir.' },
  { name: 'dig', cat: 'pasif', use: 'DNS kayit sorgusu', cmd: 'dig +short MX hedef.com', note: 'MX ve TXT kayitlari altyapiyi ele verir.' },
  { name: 'curl', cat: 'pasif', use: 'Baslik ve yonlendirme incelemesi', cmd: 'curl.exe -sSI -L https://hedef', note: 'Basliklari oku, govdeyi indirme.' },
  { name: 'whatweb', cat: 'pasif', use: 'Teknoloji tanima', cmd: 'whatweb -a 3 https://hedef', note: 'Surum numarasi verirse hedef zenginlesir.' },
]