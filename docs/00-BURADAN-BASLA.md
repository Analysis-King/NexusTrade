# Buradan Başla

> Uzun bir aradan sonra bilgisayar başına oturduğunda **ilk** bu sayfayı oku.
> Her çalışma oturumunun sonunda en alttaki **Son durum** bölümünü güncelle (5 dakika).
> Bu sayfa güncel değilse geri kalan her şey yine dağılır.

Diğer dokümanlar:

| Doküman | Ne için |
|---|---|
| [01-SISTEM-INCELEMESI.md](01-SISTEM-INCELEMESI.md) | Sistemin eksikleri, kırılgan noktaları, öncelik sırası |
| [02-YOL-HARITASI.md](02-YOL-HARITASI.md) | Kazanan stratejiyi bulup canlıya geçmeye kadar fazlar ve kapılar |
| [03-ARASTIRMA-PROTOKOLU.md](03-ARASTIRMA-PROTOKOLU.md) | Her deneyin nasıl yapılacağı, ne zaman "geçti" sayılacağı, şablon |
| [arastirma/DENEY-KAYDI.md](arastirma/DENEY-KAYDI.md) | Şimdiye kadar denenen her şey ve sonucu |

`architecture/` klasöründeki dokümanlar Mayıs 2026'dan kalma; bilgi amaçlı, güncel değil.

---

## Sistem tek bakışta

```
NexusTrade Baslat.exe
 ├─ scripts/start-backend.cmd ─► node src/server.ts   (http://127.0.0.1:3000)
 │    ├─ REST /api/*  +  WebSocket /ws
 │    ├─ Bot yöneticisi (src/bot/)
 │    │     her bot: Binance mum akışı ─► Python strateji ─► sinyal ─► PAPER emir
 │    ├─ Python worker havuzları (python/workers/pool_worker.py)
 │    │     4 süreç bot tick'leri, 2 süreç backtest/çizim işleri
 │    └─ Paper portföy denetçisi (src/services/paperPortfolioSupervisor.ts)
 │          30 dakikada bir her paper portföyü bir kez çalıştırır: yeniler scripts/paper_portfolio.cjs,
 │          eski beş portföy scripts/harmonic_*_paper*.cjs (sadece kalan pozisyonlar)
 └─ scripts/start-web.cmd ─► Vite arayüzü (http://localhost:5173, web/)
```

Önemli: **Gerçek emir gönderen kod yok.** `LiveExecution` bir taslak ve çağrılırsa hata fırlatır
(`src/bot/execution.ts`). Şu an her şey paper (sanal para).

## Nerede ne var

| Yer | İçerik | Git'te mi |
|---|---|---|
| `src/` | Backend (TypeScript, Express) | evet |
| `web/` | Arayüz (React + Vite) | evet |
| `public/` | Eski tek sayfa arayüz, kullanılmıyor | evet |
| `python/strategies/` | 33 strateji dosyası; aktif kullanılan 4-5 tanesi | evet |
| `python/workers/` | Strateji çalıştırıcı ve backtest motoru | evet |
| `scripts/` | Paper portföyler, başlatıcılar, yedekleme ve Faz 1-2 araçları (16 dosya + `lib/`) | evet |
| `scripts/archive/` | Kapanmış deneylerin 48 araştırma script'i; bakımı yapılmıyor | evet |
| `data/` | `bots.json`, `trades.json`, paper portföy durumları, **555 araştırma raporu**, mum önbelleği (~600 MB) | **hayır**; yedek: `npm run backup:data` (`../nexustrade-backups`) |
| `logs/` | `backend.log`, çökme raporları (`logs/reports/`) | hayır |
| `tests/` | 153 test (vitest), hepsi geçiyor (2026-12-02) | evet |

## Sık kullanılan komutlar

```powershell
# Sistemi başlat: kök dizindeki "NexusTrade Baslat.exe"
# Sağlık kontrolü
curl http://127.0.0.1:3000/api/health
# Testler
npm test
# Tip kontrolü
npm run typecheck
# data/ yedeği (varsayılan hedef ../nexustrade-backups, son 14 arşiv tutulur)
npm run backup:data
```

Log: `logs/backend.log`. Saatler UTC yazılır (Türkiye saati = UTC + 3).

## Şu an çalışanlar (botlar 2026-11-26, portföyler 2026-11-28)

| Ad | Tür | Strateji dosyası | Sembol / periyot | Durum | Sonuç |
|---|---|---|---|---|---|
| Harmonik | Bot | `pine_harmonic_patterns.py` (filtresiz) | BTCUSDT 1m | Durdu | −220 $ / 1000 $ (93 işlem, 31 May'dan beri) |
| qwm3 | Bot | `qm_wolfe_patterns.py` | ETHUSDT 4h | Çalışıyor | 0 $ (henüz kapanan işlem yok); sonuç stratejiyi ölçmüyor (EXP-010) |
| qwm5 | Bot | `qm_wolfe_patterns.py` | ADAUSDT 5m | Çalışıyor | −61 $ / 1000 $; sonuç stratejiyi ölçmüyor (EXP-010) |
| Harmonik Portföy | Paper portföy | `harmonic_portfolio_candidate.py` | 50 sembol 1h, 12x | Tamamlandı | −%45.3 (252 işlem) |
| QualityTarget 4x | Paper portföy | aynı | 50 sembol 1h, 4x | Tamamlandı | −%39.9 (125 işlem) |
| QualityTarget 10x | Paper portföy | aynı | 50 sembol 1h, 10x | Tamamlandı | −%94.0 (125 işlem) |
| Tarayıcı V2 | Paper portföy | `harmonic_scanner_v2.py` | 380 sembol 1h+4h | Kapanıyor (2 açık) | −%16.8 (184 işlem) |
| Tarayıcı V2 HTF Onay | Paper portföy | `harmonic_scanner_v2.py` + 4h/1d onay | 380 sembol 1h+4h | Kapanıyor (1 açık) | +%0.5 (sadece 8 işlem; bir stop kaçırılmış). Backtest'te kaldı (EXP-020) |

Bu beş portföy F1-7 öncesi script'lerle başladı. Script'ler yeni işlem açmıyor, süre uzatmıyor; kalan
pozisyonlar kapanınca biter. Yeni paper portföy aşağıdaki gibi açılır.

Paper portföy durumları:
- **Çalışıyor:** planlanan bitişe kadar yeni işlem açar.
- **Kapanıyor:** süre doldu; yeni işlem açılmaz, açık pozisyonlar SL/TP ile kapanana kadar izlenir.
- **Tamamlandı:** açık pozisyon kalmadı.
- **Durduruldu:** arayüzdeki "Durdur" ile; açık pozisyonlar son fiyattan kapatılır, geri alınamaz.

Süresi dolan bir portföy arayüzdeki "Süreyi 30 gün uzat" ile yeniden işlem açar (eski beş portföy hariç).

Yeni paper portföy (F1-7; kurallar backtest ile aynı, `python/workers/portfolio_core.py`):

```powershell
node scripts/paper_portfolio.cjs --action=create --name=HTF_Onay_Retest --strategy=harmonic_scanner_v2.py --intervals=1h,4h --confirm-intervals=4h,1d --symbols=380 --positions=15 --days=90
```

Durum `data/htf_onay_retest_paper_state.json` dosyasına yazılır. Backend'deki supervisor bu portföyü
30 dakikada bir kendisi bulup çalıştırır. Diğer komutlar `--state=data/<ad>_paper_state.json` ile:
`--action=report`, `--action=stop`, `--action=extend --extend-days=30`. Ayarların listesi script'in
başında. Faz 3'te aynı anda en fazla 3 aday.

Pozisyon büyüklüğü (F1-2): varsayılan sabit tutar (sermaye / pozisyon sayısı × kaldıraç).
`--sizing=risk --risk-pct=1` ile her işlemde sermayenin %1'i riske edilir: adet, SL'ye kadar kaybedilecek
tutar bu kadar olacak şekilde seçilir; sabit tutar üst sınır olarak kalır. SL'siz sinyalde giriş yapılmaz.
Paper bot için aynı ayar bot oluştururken "Pozisyon büyüklüğü" alanında. Raporlar işlem başına R'yi
(net kâr / girişteki risk) gösterir.

Vadeli işlem maliyetleri (F1-3), varsayılan kapalı:
- **`--margin=isolated`** (bakım marjini `--mmr=1`, %): her pozisyonun marjini = notional / kaldıraç.
  Fiyat likidasyon fiyatına dokunursa pozisyon kapanır ve kayıp marjin kadar olur. Marjin yetmezse
  pozisyon küçülür.
- **`--funding=historical`**: Binance vadeli fonlama geçmişini kullanır.
- **`--funding=fixed --funding-bps=1`**: 8 saatte bir sabit oran uygular.
- **Fonlamanın yönü:** oran pozitifse long öder, short alır.
- **Bot ve backtest:** aynı ayarlar formda: Kaldıraç, Marjin, Bakım marjini, Fonlama.
- **Veri kaynağı:** mumlar spot'tan, fonlama aynı sembolün vadeli kontratından gelir. Vadelide olmayan
  sembolde geçmiş fonlama çalışmaz.
- **Kural:** kaldıraçlı bir sonuç bu iki ayar açık olmadan değerlendirilmez (protokol, 3. bölüm).

## Deney raporu (F1-4, F1-5)

Her deneyin sonucu tek komutla, protokolün istediği biçimde üretilir:

```powershell
node scripts/experiment_report.cjs --name="EXP-019 Donchian ZEC" --strategy=donchian_momentum.py --symbol=ZECUSDT --interval=1h --start=2025-01-01 --holdout-from=2026-06-12 --variants=1 --funding=historical --sizing=risk --risk-pct=1
```

- **Ne yapar:** stratejiyi paper ile aynı çekirdekte bir kez baştan sona çalıştırır. Sonucu geliştirme,
  doğrulama ve holdout olarak böler (varsayılan 60/20/20; `--holdout-from` ile görülmemiş verinin
  başladığı gün verilir). Her parça için işlem, ort. R, PF, getiri, günlük getiri, en büyük düşüş;
  45 günlük örtüşmeyen pencereler; maliyet ×0 / ×1 / ×1,5 / ×2; protokolün 4. bölümündeki kriterler ve
  6. bölümdeki tuzak listesi.
- **Holdout varsayılan olarak gizli.** Rapor ve JSON holdout'tan türeyen hiçbir sayı içermez.
  `--show-holdout` ile gösterilir; protokole göre bir kez bakılır. Geliştirme ve doğrulama kriterleri
  zaten geçmiyorsa rapor bunu "holdout'a bakmadan" söyler.
- **Çalıştırma kaydı (F1-5):** her çalıştırma
  [arastirma/CALISTIRMALAR.md](arastirma/CALISTIRMALAR.md)'ye bir satır ekler (ayrıntısı
  `calistirmalar.jsonl`'de). Holdout gösterilmeden önce yazılır. Rapor bu kayıttan iki şey hesaplar:
  - **Holdout'a kaç kez bakıldı:** aynı deney (addaki EXP numarası ya da `--exp`) veya aynı strateji
    dosyası için. Bakıldıktan sonra ayar değiştiyse holdout **kirli**: "Holdout görülmemiş" kriteri
    kalır, artık tek görülmemiş veri ileriye dönük paper test. Aynı ayarla tekrar bakmak kirletmez;
    maliyet varsayımı (komisyon, kayma, fonlama, marjin modeli) değişikliği ayar sayılmaz.
    Aynı dosyanın önceden sabitlenmiş birden çok adayı ayrı deney numarasıyla test edilebilir: hepsi
    holdout gizli kayda girdikten sonra bakılırsa birbirini kirletmez.
  - **Denenen varyant:** beyan (`--variants`) ile kayıttaki farklı ayar sayısının büyüğü; sıkı eşikler
    buna göre açılır.
  - `--no-log` kaydı kapatır (deneme için); kriter sonucu "eksik" kalır ve `--show-holdout` ile
    kullanılamaz. Kayıt dosyaları git'te; araştırma ilerledikçe commit edilir.
- **Zorunlu:** `--variants` (denenen varyant sayısı; 20'den fazlaysa sıkı eşikler). Vadeli işlemde
  `--funding`, kaldıraç 1'den büyükse `--margin=isolated` (spot için `--market=spot`).
- **Diğer:** `--neighbors=breakout_period,stop_atr` ana parametreleri ±%20 değiştirip PF'ye bakar.
  Çok sembol için `--symbols=A,B,C` ve paper portföyün ayarları (`--intervals`, `--confirm-intervals`,
  `--positions`, `--score`). Tüm ayarlar script'in başında.
- **Veri boşluğu (`--max-gap-hours=24`):** eski dönem testlerinde (delist olmuş ya da adı başka coine
  verilmiş semboller) gerekli. Boşlukta sembol listeden çıkmış sayılır, açık pozisyon boşluktan önceki son
  kapanıştan kapanır; boşluklar raporda ve tuzak listesinde.
- **Vadeli mumlar ve yeni semboller:** `--price-source=futures` mumları Binance vadeliden alır (delist olanlar
  dahil; varsayılan spot). `--allow-short-window` ile strateji sembolün ilk `--history-bars` mumunda da çalışır
  (yeni listelenen sembol için; paper bu mumlarda bekler). İkisi de verilmedikçe ayar izine girmez.
- **Çıktı:** `data/experiments/<ad>_<zaman>.md` ve `.json`. Markdown'un ilk bölümü deney kaydı
  şablonunun alanlarıyla aynı; [DENEY-KAYDI.md](arastirma/DENEY-KAYDI.md)'ye kopyalanabilir.
- **Süre:** tek sembol 540 gün 1h yaklaşık 1 dakika. Çok sembolde sembol sayısıyla artar
  (3 sembol 90 gün 1 dakika); paralel çalıştırma için `--jobs`. Bir çalıştırmanın süre sınırı 60
  dakika; yüzlerce sembollük portföyde `--timeout-min` ile artır (ör. harmonik tarayıcı 380 sembolde
  mum başına ~7 ms, 236 günde senaryo başına ~5-6 saat).

## Unutulmaması gereken araştırma sonuçları

1. **12 Haziran 2026 özeti** (`data/STRATEGY_RESEARCH_SUMMARY_20260612.md`):
   20'den fazla strateji ailesi denendi. Gerçekçi maliyetlerle hiçbiri günlük %0.8'i sağlam
   biçimde vermedi. Savunulabilir en iyi adaylar günlük %0.12 ile %0.42 arasında, ortalama
   düşüş %6 ile %28 arasında. Adaptif seçici kör testte başarısız oldu.
   Özetin kendi önerisi: üç adayı (DEMA long TRXUSDT 1h, Donchian ZECUSDT 1h iki varyant)
   ileriye dönük paper testte çalıştırmak ve **parametre madenciliğini bırakmak**.
2. O ileriye dönük test **yarım kaldı**: botlar 2-3 hafta sonra, her biri tek işlemle bırakıldı.
   Tek işlemin sebebi bir hataydı (2026-11-27'de bulundu): paper botta stratejinin bekleme sayacı ilk
   sinyalden sonra donuyor, bot backend yeniden başlayana kadar yeni giriş yapamıyor. Bu yüzden o test
   stratejileri ölçmedi. Ayrıntı: [DENEY-KAYDI EXP-004](arastirma/DENEY-KAYDI.md); F1-8 ile düzeltildi.
3. Temmuz 2026'da harmonik araştırmasına geçildi; oradan çıkan portföyler ileriye dönük
   paper testte yukarıdaki tablodaki gibi zarar etti.
4. **Harmonik Portföy'ün güzel backtest'i bir hataydı** (2026-11-27'de bulundu). Portföy replay'i giriş
   mumunda stop olan işlemleri (işlemlerin yarısı) atıyordu. Düzeltilince aynı veri günlük −%3.9 ile −%6.1
   veriyor. Ayrıntı: [DENEY-KAYDI EXP-016](arastirma/DENEY-KAYDI.md).
5. **Haziran adayları görülmemiş veride kaldı** (EXP-019, 2026-11-29). Parametre değiştirmeden,
   2026-06-13 → 2026-11-28 holdout'ta üçünde de işlem başına ort. R pozitif (+0,16 ile +0,29) ama PF
   1,10-1,17; avantaj örneklem içine göre yarıya indi. Sıkı eşikler (PF ≥ 1,4, ≥ 200 işlem) geçilmedi.
   Ayrıntı: [DENEY-KAYDI EXP-019](arastirma/DENEY-KAYDI.md).
6. **Tarayıcı V2 HTF Onay görülmemiş veride kaldı** (EXP-020, 2026-11-30). 380 sembolde 2026-07-22 →
   2026-11-29 holdout'ta 100 işlem, ort. R −0,37, PF 0,54; maliyetsiz de negatif. Paper'daki 8 işlem
   script'in saatlerin çoğunda çalışmamasından; paper bir stopu da kaçırmıştı. Tarayıcı kapatıldı.
   Ayrıntı: [DENEY-KAYDI EXP-020](arastirma/DENEY-KAYDI.md).
7. **İç içe seçicinin "14 kör pencerenin 13'ü pozitif" sonucu pencere örtüşmesindendi** (EXP-013c,
   2026-12-01). 45 günlük pencereler 15 günde bir kayıyor; seçimin kullandığı önceki pencere kör pencereyle
   30 gün ortak. Örtüşme kaldırılınca aynı kural Haziran verisinde bile negatif (günlük −%0,19 / −%0,42).
   İleriye dönük testi yapılmadı. Ayrıntı: [DENEY-KAYDI EXP-013](arastirma/DENEY-KAYDI.md).
8. **Günlük trend (büyük coinler, spot, 100 günlük ortalama) görülmemiş veride başabaş** (EXP-021,
   2026-12-01). 2019-2025'te ort. R +0,82 ama bu artı birkaç büyük trendden; 2025-04 → 2026-11 holdout'ta
   110 işlem, ort. R +0,03, PF 0,89. Geliştirmede düşüş %69. Kaldı. Ayrıntı:
   [DENEY-KAYDI EXP-021](arastirma/DENEY-KAYDI.md).
9. **4h kanal kırılımı (turtle), long ve short, 30 likit vadeli: görülmemiş veride artı ama kaldı**
   (EXP-022, 2026-12-02). Holdout (2026-06-20 → 11-30) 152 işlem, ort. R +0,62, PF 2,11; kârın %77'si veri
   sonunda açık duran short'lardan, kapanan işlemlerde +0,37R, PF 1,26. Örneklem içinde zayıf (PF 1,03,
   pozitif pencere %44, `exit_days` ±%20'de PF 0,94). Ayrıntı: [DENEY-KAYDI EXP-022](arastirma/DENEY-KAYDI.md).
   Kural değiştirilmeden ileriye dönük paper testte: EXP-023, 2026-12-02 → 2027-06-02.
10. **Sert hareketten sonra geri dönüş, iki yönlü, 58 likit vadeli: kaldı** (EXP-024, 2026-12-02). Holdout'ta
   125 işlem, ort. R +0,05, PF 1,01; artı tek sembolden. Yükselişten sonra short üç dönemde de eksi ya da
   başabaş; düşüşten sonra long artı ama kanıtı birkaç piyasa çapında çöküş günü. Ayrıntı:
   [DENEY-KAYDI EXP-024](arastirma/DENEY-KAYDI.md).
11. **Çöküşten sonra alış, 2020-07 → 2024-06, o günün likit vadelileri: kaldı, kapatıldı** (EXP-025,
   2026-12-03). 1165 işlem, ort. R −0,10, PF 0,84; piyasa çapında çöküş günlerinde −0,13R, 2022'de −%16,8.
   EXP-024'teki long artısı tekrarlanmadı. Ayrıntı: [DENEY-KAYDI EXP-025](arastirma/DENEY-KAYDI.md).
12. **Listeleme sonrası short, 2020-07 → 2023-05'te listelenen 155 vadeli: kaldı** (EXP-026, 2026-12-03). Ort. R
   +0,109, PF 1,26, eski coin sepetine göre +%8,2; ama pozitif pencere %52, düşüş %25,5 ve 2023-06 → 2024-05
   listelemelerinde −0,06R. Göreli etki var, mutlak short yükselişte zarar ediyor. Ayrıntı:
   [DENEY-KAYDI EXP-026](arastirma/DENEY-KAYDI.md).
13. **Delta-nötr fonlama (vadeli short + spot long), 2020-07 → 2024-06: çalışıyor ama küçük; kaldı** (EXP-027,
   2026-12-03). 265 çift, alınan fonlama 415, komisyon 58, fiyat bacakları −6 USDT; yıllık +%8,6 (1x), düşüş
   ≤ %0,24. 2022'de fonlama düşük, kural neredeyse hiç girmedi (−%0,04): 10 kriterden 9'u. Hedefe ana yol
   olamaz. Ayrıntı: [DENEY-KAYDI EXP-027](arastirma/DENEY-KAYDI.md).
14. **Faz 2 hedef serisi (EXP-028 ve sonrası, 2026-12-03):** kullanıcının isteğiyle hipotezler, günde %0,5'i
   geçen bir sistem bulunana kadar onay beklemeden arka arkaya denendi; 2026-12-06'da kullanıcının kararıyla
   durduruldu (EXP-028 → 092, hiçbiri hedefe ulaşmadı). Ortak kurallar ve 10 kriter (K10 = günde %0,5) [DENEY-KAYDI "Faz 2 hedef serisi"](arastirma/DENEY-KAYDI.md) bölümünde, çalıştırmalardan
   önce yazıldı. Her hipotezin dosyaları iş bitince siliniyor (git'ten geri alınabilir).
15. **Turtle sağlam ama günde %0,13-0,19'da kalıyor** (EXP-028, 029, 031). Kural hiç ayarlanmadan iki
   dönemde de artı: 2018-01 → 2020-06 spot, aynı anda en fazla 10 pozisyon, %1 risk: beş blok artı, günde %0,16,
   düşüş ≤ %30,6 (10 kriterden 9'u, "sağlam ama hedefin altında"). 2020-07 → 2024-06 vadelide aynı ayarla günde
   %0,13, düşüş %26-41. Tavansız (her sinyal, 5x) günde %0,22 ama düşüş %40-79. Klasik ekleme (pyramiding)
   getiri / düşüş oranını iyileştirmedi (EXP-031, kapatıldı); Clenow'un trend filtresi (EMA 50 / 100 gün) de
   (EXP-032, kaldı). ALT/BTC paritelerinde (piyasa yönünden arınmış) oran yarıya iniyor (EXP-033, kaldı):
   turtle'ın kenarının çoğu piyasanın kendi trendi. Yer azken en güçlü kırılımı seçmek de oranı düşürdü (EXP-034,
   kaldı). Günde %0,5 için bu oranın ~2,7 kat iyileşmesi gerekiyor.
16. **Trend içinde kısa geri çekilmede giriş (Connors RSI(2), günlük): kaldı, kapatıldı** (EXP-035). İki dönemde de
   eksi (−%33 ve −%21); kriptoda 2 günlük aşırı hareket trend içinde de geri dönmüyor.
17. **Turtle'ı üç hızda (10/5, 20/10, 55/20) birleştirmek düşüşü azaltıyor ama yetmiyor: kaldı** (EXP-036). Oran
   2018-2020'de 1,21, 2020-2024'te 1,09 kat. Bu deneyde rapor aracında bir hata bulundu ve düzeltildi: portföy
   raporlarında her bloğun son 4 saatlik mumu bloğun dışında kalıyordu (çoğu blokta < 1 puan; 2023'te TRB'nin
   son mumdaki geri dönüşü yüzünden ~20 puan).
18. **Fonlama yüksekken long kırılım almamak: kaldı, kapatıldı** (EXP-037, yalnız 2020-2024 vadeli). Atılan long'lar
   ortalamadan iyiydi (+0,75R); güçlü trendde fonlama da yüksek. Oran 1,10 kat, o da yer değişiminin şansı.
19. **Turtle günlük mumda (kuralların özgün hâli): kaldı** (EXP-038). 4h ile aynı strateji (pencere korelasyonu
   0,95); oran 2018-2020'de 0,62, 2020-2024'te 1,09 kat. Periyot değişimi kenar eklemiyor.
20. **Kırılımda hacim teyidi: kaldı** (EXP-039). Oran 2018-2020'de 0,74, 2020-2024'te 1,38 kat; B'deki artışın
   tamamı 2021'den. Atılan kırılımlar ortalamadan biraz kötü ama yerine girenler dönemden döneme değişiyor; iki
   dönemde de oran 0,0040'a geldi.
21. **Turtle'ın düşüşte risk azaltma kuralı: kaldı** (EXP-040). İşlemler aynı, sadece büyüklük: her %10 düşüşte
   risk %20 azalınca düşüş ve getiri birlikte iniyor (oran 1,04 ve 0,95 kat); etki kaldıraç azaltmaya yakın.
22. **Turtle'ın yön sınırı (aynı yönde en fazla 6 pozisyon): kaldı** (EXP-041). Sınır zamanın çoğunda devrede;
   attığı işlemler ortalamadan iyi (ortak trenddeki fazladan pozisyonlar). Oran iki dönemde de 0,96 kat. Turtle'ın
   iki para yönetimi kuralı da oranı değiştirmiyor.
23. **Turtle aynı toplam riskle 20 pozisyon × %0,5: kaldı** (EXP-042). Açık riskin kontrolle eşit olduğu B'de oran
   1,06 kat; A'daki 1,36 katın çoğu ilk bloklarda sembol az olduğu için açık riskin düşük kalmasından. Kriptoda
   semboller birlikte hareket ettiği için çeşitlendirme kazancı küçük; taban 10 × %1 kalıyor.
24. **Turtle soup (başarısız kırılımı ters yönde almak): kapandı** (EXP-043). İki dönemde de ağır zarar (ortalama R
   −0,33 ve −0,18, 0/10); işlemlerin üçte ikisinde fiyat 3 gün içinde ucu yeniden kırıyor. Turtle ile korelasyonu
   negatif ama kendini ödemediği için birleşim oranı düşürüyor (0,29 ve 0,03 kat).
25. **Pozisyonlanma aşırılıkları (Binance metrics arşivi): kapandı** (EXP-044, 045). 2022'de ölçülen beş metrikten
   hiçbiri seçim kuralını geçmedi: perakende long oranı (gla) ve taker oranında etki yarılar arasında yön
   değiştiriyor, açık pozisyon artışında (oi1d) 3 günlük fark 0,86 puan ve sadece ilk yarıda. Büyük hesap
   metrikleri (arşivde 2023'ten tam) 2023-H1'de tutarlı ama küçük: en büyüğü 0,96 puan (eşik 1). İkisinde de 2.
   aşamaya geçilmedi.
26. **Piyasa yönünden arındırılmış sembol arası momentum, haftalık: kaldı** (EXP-046). Pazartesi son 14 günde
   piyasaya göre en güçlü 5 sembol long, en zayıf 5 short. Günde %0,042, en büyük blok düşüşü %14,2: oran turtle'ınkiyle
   aynı (0,0030). Kâr long tarafından, short'lar başabaş altında (6/10). Turtle ile korelasyon 0,22 ama eşit sermayeli
   birleşim oranı artırmıyor (0,96 kat).
27. **Sembol arası fonlama, haftalık (fonlaması medyanın altında olan long, üstünde olan short): kaldı** (EXP-047).
   İki bacak da fonlama alıyor (+324 USDT) ama short'lar fiyatta kaybediyor; günde %0,029, oran 0,0021. Birleşim 1,00
   kat. Haftalık kesitsel aile (EXP-046, 047) bırakıldı: çeşitlendirmenin üst sınırı (~1,3 kat) hedefe uzak.
28. **Harmonik formasyonlarda 12 yeni ayar (geniş stop, ikinci hedef, teyitli giriş): kaldı** (EXP-048). Son 4 ayda
   (2026-08 → 11, 50 vadeli, 1h) hepsi zararda: ortalama R −0,10 ile −0,58, en iyisi −%36,9. Maliyetsiz ortalama R
   sıfıra yakın (−0,13 ile +0,04): formasyonların kendi kenarı yok, maliyet farkı eksiye çeviriyor. Harmonik kapandı.
29. **BTC'nin saatlik hareketinin altcoinlere gecikmeli yansıması: kaldı** (EXP-049). 2022'de 1h vadelide büyük BTC
   saatlerinde geride kalan altcoinler sonraki 1-4 saatte BTC yönünde yalnızca 1-25 bps gidiyor; gidiş-dönüş maliyet 24
   bps (BTC'ye karşı korumalı ~57). Altcoinler beklenen tepkinin %91-100'ünü aynı saatte veriyor: saatlik mumda gecikme
   yok denecek kadar az.
30. **Çift ticareti (uzaklık yöntemi), 4h: kaldı** (EXP-050). 2022'de her ay birlikte en yakın hareket eden 20 vadeli
   çifti, fark açılınca düşüğü long, yükseği short. 30 günlük oluşum eksi; 60 günlükte işlem başına +70-83 bps, 12 ayın
   9-10'u artı ama t 1,1 (eşik 2,5): kapanmayan çiftler (ör. RLC/RUNE −%145) yılın kârını silebiliyor. Gerçek olsa
   bile kaldıraçsız günde ~%0,05.
31. **Günde %5'ten fazla yükselen günlerin ortak özellikleri (198 gösterge): oynaklık, yön değil** (EXP-051,
   kullanıcının isteği). Yükseliş günlerinden önce en çok farklı olan 20 göstergenin hepsi oynaklık (ATR, önceki günün
   aralığı, yakın geçmişte %5'lik gün sayısı, genç coin); aynı fark %5 düşüş günlerinden önce de var. Model büyük günü
   tanıyor (teyitte AUC 0,64-0,67) ama yönünü tanımıyor (0,53); en iyi 10 coin sepeti teyitte eksi.
32. **Günlük kesitsel geri dönüş (dünün kaybedenleri long, kazananları short): kaldı** (EXP-052). Brüt fark sıfır:
   dünün kazananları ertesi gün ~15 bps geri veriyor ama kaybedenler düşmeye devam ediyor. Maliyetten sonra günde
   −66 ile −94 bps.
33. **Yıllık kırılım turtle'ı (365 günlük kanal, 55 günlük çıkış): kaldı** (EXP-053). İki dönemde de eksi (A
   −%4,4, B −%16,7). Kırılımların %68-73'ü 2N stopla dönüyor; kriptoda yıllık zirve çoğu zaman trendin sonu (B'nin
   2021'inde 31 long'un hepsi zararda). 4h turtle'la korelasyon düşük (0,08-0,18) ama kural kendi başına eksi.
34. **Genç coin turtle'ı (yalnız ilk 365 günde giriş): kaldı** (EXP-054). B'de işlem başına kenar genç coinlerde 1,7
   kat büyük (çoğu 2021'in long'ları), ama oran günlük turtle'la aynı (0,0032): daha az işlem, daha az bileşik. A'da yaşlı
   coinler daha iyi. Genç coinin short'u (listeleme sonrası düşüş) turtle'la kazandırmıyor.
35. **Turtle System 1'in son kırılım filtresi: kaldı** (EXP-055). Dönemden döneme işaret değiştiriyor: A'da
   (2018-2020) günlük turtle'ın oranını 0,0033'ten 0,0052'ye çıkardı (4h turtle'ın seviyesi), B'de (2020-2024) hafif
   düşürdü (0,0032 → 0,0028). Günlük turtle'la korelasyon 0,94-0,98: aynı kenar.
36. **Düşük oynaklık / betaya karşı bahis (haftalık, piyasa yönünden bağımsız): kaldı** (EXP-056). Dört ayarın hiçbiri
   üç blokta da artı değil (t < 0,5); 2021'de yüksek oynaklıklı coinler öne geçti. Sepet haftada ~%10 oynuyor, bileşik
   net eksi. Not: ilk çalıştırma eksik veriyle yapıldı (indirme yarıda kaldı), geçersiz sayılıp tam veriyle yinelendi.
37. **Günlük volatilite kırılımı (gün içi giriş, gün sonu çıkış): kaldı** (EXP-057). İşlem başına brüt sıfır civarı,
   maliyetten sonra günde −27 ile −51 bps. Long'ların boğadaki artısı piyasa yönünden; aşağı kırılımlar gün içinde geri
   dönüyor. Kısa ufuklu kuralların hepsi (EXP-048, 049, 052, 057) maliyete yenildi.
38. **Aşırı negatif fonlamada long: kaldı, ama seride işlem başına en büyük kenar** (EXP-058). Fonlama 8 saatte
   %0,05 / %0,10'un altına inince long, fonlama normale dönünce çıkış: maliyet ×1,5'ten sonra işlem başına +165 / +301
   bps, üç blokta da artı ve her blokta BTC'den iyi. Ama seyrek (1-3 pozisyon) ve çöken coinleri alıyor (LUNA −%95,
   2022'de düşüş %52-58): t 2,1-2,25 (eşik 2,5), oran 0,0026. Pozitif uçta short sıfır civarı.
39. **Negatif fonlamada long + %20 felaket stopu: kaldı, kapatıldı** (EXP-059). Stop düşüşü %58'den %39'a indirdi
   (oran 0,0026 → 0,0032) ama işlem başına neti de düşürdü. Temiz dönemde (2023 → 2024-06) 2023 artı, 2024H1 eksi
   (işlem başına −115 bps), t 1,57 < 2. Fonlama ailesi kapandı: yalnız delta-nötr taşıma istikrarlı, o da küçük.
40. **Turtle + negatif fonlama long'u, eşit sermaye: oran 1,24 kat** (EXP-060). Günlük korelasyon 0,03; oran 0,0030 →
   0,0037 (günde %0,124, düşüş %33,7). Çöküşte koruma yok (kötü günler ortak), kazanç ilişkisizlikten. Yapı taşı adayı;
   fonlama bacağı kendi testinde kaldığı için paper'a gitmiyor.
41. **Haftalık oynaklık hedefleme turtle'ın oranını iki dönemde de ~1,25 kat artırıyor** (EXP-061). Her pazartesi
   maruziyet = kırp(30 günlük oynaklığın medyanı / son 30 günün oynaklığı, 0,5, 2). A 0,0057 → 0,0071, B 0,0030 → 0,0038.
   Varsayılan büyüklük katmanı oldu. Seride ilk kez iki dönemde birden taban kuralını geçen değişiklik; hedefe yetmiyor.
42. **Haftalık zaman serisi momentumu (TSMOM, bütün coinler, oynaklıkla boyutlu): kaldı** (EXP-062). Ölçekli oran A'da
   0,0017 / ~0, B'de 0,0023 / 0,0005 (turtle 0,0071 ve 0,0038). Stopsuz ve hep piyasada olunca yatay dönemlerde %27-64
   düşüyor: turtle'ın kenarı yön tahmininden çok çıkış yapısında (kaybedeni kesip kazananı taşıma).
43. **Turtle'a chandelier çıkışı (22 günün tepesinden 3N): kaldı, ama B'de güçlü** (EXP-063). Ölçekli oran B'de
   0,0052 (turtle 0,0038; 1,37 kat, beş bloğun dördünde iyi, 2021 düşüşü %41 → %27), A'da 0,0068 (0,0071; 0,96 kat:
   2020H1'in büyük trendinden erken çıkıyor). Kural iki dönemde de 1,2 kat istiyordu.
44. **Oynaklık katmanının hızlı sürümü (EWMA, haftalık ya da günlük): kaldı** (EXP-065). EXP-061'in 30 günlük
   katmanının 0,83-0,97 katı; 30 günlük pencere varsayılan kalıyor.
45. **Turtle'a sıkışma filtresi: kaldı** (EXP-064). İşlem kalitesini artırıyor (B'de ort. R +0,33 → +0,41, ölçeksiz
   oran 1,22 kat) ama oynaklık katmanıyla kazanç kayboluyor (ölçekli A 1,06, B 1,00 kat): ikisi de oynak dönemde
   maruziyeti azaltıyor.
46. **Turtle'a piyasa rejimi filtresi: kaldı** (EXP-066). Ölçekli oran A'da 0,76, B'de 0,48 kat. Piyasaya ters
   kırılımlar ortalamadan kötü değil (A'da filtrenin attıkları +1,13R); yön filtrelerinin üçüncüsü (EXP-032, 041).
47. **Chandelier'in vadeli kazancı ikinci kademe vadelilerde tekrarlanmadı** (EXP-067; 2022 → 2024H1, hacimce 81-160.
   sıradaki vadeliler): turtle'ın 0,36 katı. Beklenmedik: turtle orada birinci kademeden çok iyi (ölçekli 0,0084'e
   0,0036), ama kâr birkaç işlemde ve 11 kaldırılmış kontrat veride yok. EXP-069'da spot fiyatlarıyla tutmadı.
48. **Turtle'a zaman stopu (10 gün sonra kârda değilse çıkış): kaldı, sınırda** (EXP-068). Ölçekli oran A'da 0,0084
   (1,19 kat; eşik 1,2), B'de 0,0052 (1,37 kat): oynaklık katmanından sonra iki dönemde de iyileştiren ilk değişiklik.
   Kesilen işlemler küçük zarar; kazanç boşalan yerlere giren kırılımlardan (A +0,95R, B +0,65R). İkinci kademe
   vadelilerde tekrarlanmadı (EXP-070: vadeli 0,57, spot 0,89 kat); paper adaylığı zayıfladı.
49. **İkinci kademe vadelilerdeki turtle üstünlüğü tutmadı** (EXP-069). Aynı coin ve dönem spot fiyatlarıyla birinci
   kademenin 0,79 katı: fark kaldırılmış kontratlardan değil, birkaç büyük işlemin fiyat kaynağına duyarlılığından.
   B listelerinin alt yarısı (hacimce ~41-80) üst yarıdan iyi (ölçekli 1,56 kat, ölçeksiz 9/10 kriter); kanıt karışık.
50. **Turtle'a az likit öncelik: kaldı** (EXP-071). Yer azken hacmi düşük kırılımı önce almak ölçekli oranı A'da 1,12,
   B'de 0,76 kat yaptı. EXP-069'da B'nin alt yarısının üstünlüğü bir seçim kuralına dönüşmüyor.
51. **Turtle'ın stopu yalnız mum kapanışında: kaldı** (EXP-072). Ölçekli oran A'da 0,80, B'de 1,30 kat. B dört küçük
   değişiklikte ~1,3 kat gösterdi (hacim teyidi, chandelier, zaman stopu, kapanış stopu), A hiçbirinde; C′'nin oranı
   dağılımının alt ucunda olabilir.
52. **Turtle'a geri çekilmede giriş: kaldı** (EXP-073). A'da geri çekilmede girilenler +0,84R (hemen girilenler
   +0,51R), ölçekli 1,11 kat; B'de fiyat seviyeyi geçip devam etti, stoplar %40 sık, 0,52 kat.
53. **Turtle'a hafta sonu filtresi: kaldı** (EXP-074). Hafta sonu kırılımları gerçekten kötü (B'de 155 işlem, ort.
   −0,02R; hafta içi +0,42R) ama yerler hemen başka ~0R işlemlerle doluyor: ölçekli A 0,91, B 0,77 kat. Yerlerin hep
   dolu olduğu portföyde filtre ancak yerine gelen işlem daha iyiyse işe yarar.
54. **Oynaklık katmanı 60 günlük sapmayla: kaldı** (EXP-078). Ölçekli A 0,93, B 1,15 kat (30 günlük katmana göre);
   hızlı sürüm (EXP-065) de geçememişti. Katman 30 günle kalıyor.
55. **Üç hızlı turtle'a oynaklık katmanı: kaldı** (EXP-076). Ölçekli oran A'da 0,0080 (1,13 kat), B'de 0,0050 (1,33
   kat). B'de çeşitlenme ve katman üst üste biniyor (yavaş turtle katmanla en çok kazanan), A'da çeşitlenme
   oynaklığı zaten düşürdüğü için katmanın ek kazancı küçük.
56. **Turtle'a short'ta hızlı çıkış (5 günlük kanal): kaldı** (EXP-075). Ölçekli oran A'da 0,68, B'de 0,98 kat. B'de
   short'lar yarı sürede kapandı ama kenarı yine yok (−0,01R): sorun çıkış değil short kırılımların kendisi; A'da
   büyük düşüş trendlerinden erken çıkış (2020H1) pahalı.
57. **Turtle'a portföy çöküş çıkışı (3 günde %10 düşüşte hepsini kapat): kaldı** (EXP-077). Ölçekli oran A'da 0,97, B'de
   0,33 kat. Kalıcı çöküşlerde (2020-03, 2022) koruyor, boğa piyasasının sert düzeltmelerinde (2021) yılın kârını
   siliyor: kapanan pozisyonların trendi çoğunlukla sürüyor. Motor seçeneği geri alındı.
58. **Oynaklık katmanı aşağı yarı sapmayla: kaldı** (EXP-080). Ölçekli A 0,95, B 0,95 kat (toplam sapmalı katmana
   göre); B'de 2022'de geç tepki. Katmanın tanımı değiştikçe (EXP-065, 078, 080) oran 0,83-0,97 kat: EXP-061'in hâli
   şimdilik en iyisi.
59. **Turtle'a rotasyon (yer yokken bayat pozisyon yeni kırılıma yer açar): kaldı** (EXP-079). Ölçekli oran A'da
   1,09, B'de 1,30 kat. Yerine girenler iyi (A +0,97R, B +0,35R) ama A'da kesilen bayat pozisyonlar sonradan
   toparlanıyor (turtle'da +0,68R). Zaman stopu (EXP-068) gibi: B'de değer katıyor, A'da sınırda. Motor seçeneği
   geri alındı.
60. **Oynaklık katmanı geniş sınırlarla (0,25-4,0): kaldı** (EXP-082). Ölçekli A 1,03, B 0,78 kat (0,5-2 sınırlı
   katmana göre). Düşük oynaklıkta kaldıracı artırmak turtle'da zararlı: B'nin büyük düşüşleri sakin, yatay
   haftalarda (w 2-3,8). Katmanın dört farklı tanımı EXP-061'i geçemedi.
61. **Oynaklık katmanına strateji momentumu: geçti, ama kesit dışı tekrarlanmadı** (EXP-084, 085). Turtle'ın son
   30 günü eksideyse maruziyet yarıya. Ölçekli oran A 0,0087 (1,23 kat), B 0,0045 (1,21 kat); düşüş A %12,9, B %29,7 (B'de her
   blok %35'in altında). Uyarılar: aynı serilerde beşinci katman tanımı, B eşiğin hemen üstünde, kural B'nin
   düşüş aralıkları görüldükten sonra seçildi. İkinci kademe vadelilerde tekrarlanmadı (EXP-085: vadeli fiyatla
   0,91, spot fiyatla 0,69 kat; düşüşü az azaltıp getiriyi çok kesiyor): şansa yazıldı, taban EXP-061 katmanı.
   Aynı tasarım dışı portföylerde EXP-061 katmanı ise güçlü tekrarlandı (ölçeksize göre 1,69 ve 2,38 kat).
62. **Turtle'a başabaş stopu (1R kârda stop girişe): kaldı** (EXP-081). Ölçekli oran A'da 1,08, B'de 1,09 kat.
   Başabaşla kapananlar ~0R ama turtle'daki karşılıkları A'da +1,07R: kâra geçip girişe dönen pozisyonların çoğu
   sonra trende devam ediyor. Büyük kayıpların çoğu hiç 1R kâra geçmeden geliyor; stop taşıma (EXP-063, 081) A'da
   iki kez de 2020H1'in trendini kesti.
63. **Turtle + delta-nötr fonlama taşıması aynı sermayede: kaldı** (EXP-087). Taşıma turtle'a günde ~%0,02 ekliyor
   (günlük korelasyon 0,04) ama düşüşü kısmıyor: B'de oran 0,0038 → 0,0044 (1,17 kat; eşik 1,2). Portföy marjininde
   (spot teminat, iki kat çift) 1,34 kat ve günde %0,18 olurdu (bilgi; likidasyon riski hesapta yok). Hedefin üçte biri.
64. **Turtle'a doruk çıkışı (bir günde 3N): kaldı** (EXP-086). Ölçekli oran A 0,0056 (0,80 kat), B 0,0043 (1,13 kat).
   Ölçeksizde B 0,0052'ye çıkıyor (turtle 0,0030; boşalan yerlere yeni işlem girdiği ve düşüş kısaldığı için), ama
   A'da 0,0045'e iniyor; çıkış kazananları kesiyor (erken kapananlar ort. 0,5-1,2R az kazandı). Katman B'de oranı
   düşürüyor (2021 düşüşü %25 → %43).
65. **İkili momentum (piyasa rejimi + sembol arası, yalnız long, haftalık): kaldı** (EXP-088). Ölçekli oran A 0,0021
   (0,30 kat), B 0,0012 (0,32 kat). Haftalık yeniden seçim trendin yalnız başını alıyor (ort. R +0,06-0,08, maliyetin
   hemen üstü); turtle'la günlük korelasyon 0,65-0,69.
66. **Turtle 1h mumda: kaldı** (EXP-083). Ölçekli oran A 0,0061 (0,86 kat), B 0,0037 (0,975 kat). 1h girişi ~30 bps
   daha iyi fiyattan alıyor ama kanal çıkışı da erken tetikleniyor; eşleşen işlemlerin R'si artmıyor. Ölçeksizde B
   1,52 kat (EXP-086'daki desen: B'de artış, A'da düşüş, katman B'de kazancı geri alıyor).
67. **Doruk çıkışının kesit dışı sınaması: tekrarlanmadı** (EXP-089). İkinci kademe vadelilerde katmansız kat (a) vadeli
   fiyatla 0,60, (b) spot fiyatla 0,72: çıkış büyük trendleri kesiyor (2023 +%206 → +%99). EXP-086'nın B'deki ölçeksiz
   kazancı şansa yazıldı; EXP-083'ün (1h) B'deki aynı desendeki artışına da şüpheyle bakılmalı.
68. **Büyüklük (likidite) faktörü, haftalık, piyasa nötr: kaldı** (EXP-090). Ölçekli oran B 0,0005 (0,13 kat). Beş bloğun
   üçü eksi; artı bloklar beta (2021) ve dönem (2022) kaynaklı. Turtle'la korelasyon 0,05 ama kendi başına çok zayıf.
69. **Kalıntı (residual) momentum, haftalık, piyasa nötr: kaldı** (EXP-091). Ölçekli oran B 0,0017 (0,46 kat); ham momentum
   aynı ayarla 0,18 kat, yani kalıntılaştırma yarıyor ama kenar küçük (günde %0,03, haftalık devir 0,94). Ayrıca:
   Binance vadeli API'si kaldırılmış ve yeniden listelenmiş sembollerin eski mumlarını artık vermiyor (SXP, CVC, CTK,
   TLM, LIT, ANT); eski deney verisi yeniden indirilince listeler eksik çıkabilir.
70. **Turtle kripto dışı varlıklarda (Binance TradFi vadelilerinin karşılıkları) ve kriptoyla birleşim: kaldı** (EXP-092).
   Altın, bakır, SPY, QQQ, EWJ ve EWY'de günlük turtle iki dönemde de eksi (kazanan %31); kriptoyla ilişkisiz (0,09-0,10)
   ama birleşim oranı düşürüyor (A 0,50, B 0,47 kat). Binance listesinde trend takibinin ana kaynakları (tahvil, döviz)
   yok. Veri Yahoo Finance'ten (kullanıcı onayıyla); gümüş, platin, paladyum ve enerji veri kalitesi yüzünden dışarıda.
71. **Sert yükselişten sonra aynı yönde long: kaldı** (EXP-030). Sadece 2021'in genel yükselişinde artı; BTC'ye göre
   −335 puan. Sert hareket ailesi (EXP-024, 025, 030) üç yönde de kapandı.

Ders: sorun fikir eksikliği değil, **başlanan doğrulamanın bitirilmemesi**. Yol haritası bu
yüzden aynı anda en fazla 3 adayın test edilmesini ve testlerin önceden belirlenen süre
dolmadan bırakılmamasını şart koşuyor.

---

## Son durum

> Her oturum sonunda burayı güncelle. En yeni kayıt en üstte.

### 2026-12-22

- **Faz:** Strateji araştırması sürüyor. İleriye dönük ölçümler değişmedi (EXP-023, 093, 095, 098, 099, 108).
- **Bu oturumda yapılanlar:**
  - EXP-109 (sürekli emisyon baskısı: küçük ve doğrusal açılımı hacmine göre yüksek coinleri haftalık short) geliştirmede kaldı; 12 ayarın hepsinde katkı eksi. Açılım etkisi yalnız
    büyük, tek seferlik cliff'lerde.
  - EXP-110 (protokol geliri: DefiLlama ücret / gelir verisi kullanıcının izniyle indirildi; gelirine göre ucuz ya da geliri hızla artan coinler haftalık long) geliştirmede kaldı.
    Gelirli coinler topluca endeksi geçiyor, ama bu tabana katkı vermiyor ve gelire göre sıralama üstüne çok az şey ekliyor.
  - EXP-111 (stablecoin arzı: DefiLlama stablecoin verisi kullanıcının izniyle indirildi; toplam arz büyümesine göre zamanlama ve arzı hızla artan zincirin tokenı haftalık long)
    geliştirmede kaldı. En iyi ayarlar t 1,1 - 1,9. EXP-109/110/111'in ortak dersi: alfa Sharpe'ı 1 - 2 olan ek kaynak, Sharpe'ı 5,6 olan tabana anlamlı katkı vermiyor.
  - EXP-112 (EXP-061'in oynaklık katmanı tabanın üstünde) geliştirmede kaldı: fark ±0,003. v2 zaten oynaklık hedefli, katmanın ekleyeceği bir şey yok.
  - EXP-113 (tanı, kullanıcı düşüşe odaklanmayı seçti): tabanın düşüşü üç dönemde de v2'den; v2'nin kayıpları süreklilik göstermiyor ve v2 piyasaya nötr. Elimizdeki
    veriyle getiriyi kesmeden düşüşü azaltacak kural görünmüyor; dip merdiveninin riski dakika ölçeğinde (2025-10-10), sınamak dakikalık veriyi yeniden indirmeyi gerektiriyor.
  - EXP-114 (dip merdivenine çöküş freni, dakikalık veri yeniden kuruldu, donmuş dip birebir üretildi) geliştirmede kaldı: fren dakikalık kuyruğu üçte bir küçültüyor ama dip
    getirisinin en az %28'ini götürüyor (şart en çok %25). Eşzamanlılık freni tabanı aynı oynaklıkta iyileştiriyor (t 1,4 - 2,1); şart sonradan değiştirilmedi.
  - EXP-115 (EXP-114'ün N 15 freni, kullanıcının onayıyla değiştirilmiş şartla) seçimde kaldı: fren neredeyse hiç devreye girmedi, tabanda fark −0,008 (t −1,7). Dip
    merdiveninin kuyruk riski tek bir kuralla kesilemiyor; dakikalık veri silindi.
  - EXP-116 (v2'nin tasarım dönemi tahminleri yeniden üretildi, düşüş tanısı, önsel oynaklık ölçeği) geliştirmede kaldı. v2'nin düşüşleri düzeltilebilir bir hatadan
    gelmiyor (oynaklık tahmini, öngörülebilir beta, kayıp kalıcılığı, genç coinler açıklamıyor); kalan araçlar kaldıraç ve bağımsız yeni kaynaklar.
  - EXP-117 (v2 tarifi ikinci kademe vadelilerde, 81 - 200. sıra) geliştirmede kaldı: 12 bps'te Sh 0,2, DD %56. Modelin kazancı likit coinlerde; v2 ile korelasyon 0,04
    ama getiri yok.
  - EXP-118 (Binance delist ve izleme etiketi duyurularından sonra short; duyuru arşivi indirildi) geliştirmede kaldı: coinler endeksin önüne geçti (vadeli delistte short
    sıkışması). İzleme etiketi ve spot delist tasarım döneminde neredeyse yok; olayların yarısı silinmiş vadeli geçmişi yüzünden ölçülemedi.
  - EXP-119 (izleme etiketi ve spot delist duyurusundan sonra 7 gün short, kullanıcının onayıyla ayrılmış dönemde tek atış) kaldı: 94 olayın %83'ü kazandı ama tek olay
    (ALPACA, 7 günde ~17 kat) sermayenin %55'ini götürdü. İzleme etiketi tek başına iyi görünüyor; sonradan bakılan alt küme, ancak ileriye dönük sınanabilir.
  - EXP-120 (izleme etiketi short'u, ileriye dönük) kuruldu: yalnız 2026-12-24'ten sonraki duyurular, para yok. Karar 12 duyuru birikince (~2028 başı); tek olay sermayenin
    %5'inden fazlasını götürürse hemen kapanır. Yedinci ileriye dönük ölçüm.
  - EXP-121 (v2'nin sepetini coinlerin korelasyonunu hesaba katarak kurmak) geliştirmede kaldı: 6 ayarın 6'sı donmuş sepetten kötü.
  - EXP-122 (eş coin sinyali: en benzer 10 coinden geri kalma, v2 modeline özellik) geliştirmede kaldı: sinyal gerçek ama küçük ve sönüyor; tabanda fark +0,022 (t 1,1, eşik 2).
  - EXP-123 (Upbit listeleme duyurusundan 1 saat sonra, 7 gün, %30 zarar sınırlı short; Upbit duyuru arşivi indirildi) tasarımı geçti, ayrılmış dönemde 5 şarttan 4'ünü tuttu ve kaldı: 91 olayda
    ort. +%8,3 (duyuru t 3,5), tabanda fark +0,025 (t 1,4), ama LPT tek başına sermayenin %5,28'ini götürdü (sınır %5). Fonlama kazancın yarısını yiyor (net +%4,2, t 1,7).
  - EXP-124 (EXP-123'ün yarım boylu hali, ileriye dönük) kuruldu: yalnız 2026-12-25'ten sonraki duyurular, para yok. Karar 40 duyuru birikince (~2028 başı); tek olay sermayenin %5'inden fazlasını
    götürürse hemen kapanır. Sekizinci ileriye dönük ölçüm.
  - EXP-125 (aynı kural Bithumb'da; duyuru geçmişi 403 ile kapalı olduğu için açık mum API'sinden piyasa açılış saatleri) tasarımda kaldı: 68 olayda net +%0,45 (t 0,8). Bithumb açılışı fiyatı az
    oynatıyor (medyan +%2,6, Upbit'te +%20 - 24). Ders: kazanç listelemeden değil, listelemenin yarattığı sıçramadan geliyor.
  - EXP-126 (yeni listelenen vadeliyi 24 saat sonra, 30 gün, endekse karşı short; v2'nin girmediği ilk 45 gün) tasarımı kıl payı geçti, ayrılmış dönemde kaldı: 370 olayda net +%0,9, kaynak t 0,3,
    tabanda fark −0,011. Yeni coin zayıflığı 2025 ortasından sonra tersine döndü.
  - EXP-127 (CoinMetrics zincir üstü verileriyle haftalık uzun-kısa: aktif adres, transfer, bakiyeli adres, arz, MVRV) geliştirmede kaldı: 9 kuruluşun en iyisi t 1,95, tabanda fark t 0,6. Fiyat dışı
    yavaş veri beşinci kez katkı vermedi; bu sınıfta yeni arama önerilmiyor.
  - EXP-128 (taban sistem küçük hesapta çalışır mı): en küçük emir ve adım kuralları engel değil. Sınırsız hesaba göre günlük getiri 250 USDT'de %93, 500 ve üstünde ~%100. Tek net hesapta
    +%0,545 / gün, DD %35,7.
  - EXP-129 (çöküş günlerinde likidasyon payı): 2021 → 2026'nın en sert 26 gününde likidasyon yok. Ama 2025-10-10'da borsa short'ları zorla kapatsaydı gün içi kayıp −%79 olurdu. Riskin kaynağı dip
    merdiveni: yarıya inince +%0,492 / gün ve aynı baskıda −%50.
  - EXP-130 (yarım dip merdiveni): ileriye dönük ikinci satır, 2026-12-20'den; karar 2027 Temmuz. Ayda bir, `ileri108.py`den sonra `ileri130.py`.
  - EXP-131 (karar saatini 3 ya da 6 parçaya bölmek): kaldı; fark sıfır. 00:00 altı saatin en iyisi çıktı, v2'nin geçmiş rakamında küçük bir şans payı var.
  - EXP-132 - 134 (dakikalık sıçramalar): sıçramayı satın almak hep zarar; aşırı sıçrama sonrası short iki dönemde Sharpe 2+ verip ayrılmış dönemde −0,46'ya düştü (2025-10-10'da bir günde −%20,6). Kapatıldı.
  - EXP-135 (v2 emirlerinde daha derin limit): ilk iki dönemi geçti, ayrılmış dönemde yön doğru ama küçük (maliyet −0,4 bps, fark +0,006, t 0,9). Donmuş D240 satırı değişmedi.
  - EXP-136 (hızlı sinyalle emir zamanlaması): kaldı; aynı kazancı karıştırılmış sinyal de veriyor. Bundan sonra her sinyal, karıştırılmış eşiyle karşılaştırılır.
  - EXP-137 / 138 (ağaca ridge ya da sinir ağı katmak): kaldı; ortalama ağacın altında. Yan denetim: 30 günlük boşlukla v2'nin ağacında sızıntı izi yok.
  - EXP-139 / 140 (her saat karar veren model): tek başına güçlü (piyasa emriyle Sharpe 3,5, limit emirle 4,3) ama bilginin çoğunu v2 zaten biliyor; tabana en iyi katkı +0,030 (t 1,3). Kaldı.
  - EXP-141 (dip merdiveninin boyunu modele göre dağıtmak): kaldı; model iyi ve kötü dolumu ayırmıyor (t 0,5).
  - EXP-142 (5 - 14 gün ufuklu bacak) ve EXP-143 / 144 (son 1 - 4 ayla öğrenen kısa hafızalı model): kaldı. Fiyat ve hacim verisinden yeni model aranması bitti.
  - EXP-145 / 146 / 147 (Kore borsası Upbit'in fiyat ve hacmi, 221 coin): kaldı. Fiyat farkı boş; Upbit'teki hacim payı aniden artan coin sonra geride kalıyor (48 saatte −59 bps, t −3) ama yalnız ~30 coini kapsadığı için sisteme katkısı kesin değil (+0,032, t 1,65). Kore sabahı yükselişi gerçek, maliyetin altında.
  - EXP-148 / 149 / 151 (Amerikan borsası Coinbase'in hacmi ve fiyat farkı, 270 coin): kaldı. Hacim payı etkisi Amerika'da yok; fiyat farkı 2021 - 2023'te gerçekten kazandırıyordu (+0,037, t 2,8) ama sönmüş (ayrılmış dönemde −0,003).
  - EXP-150 (Coinbase'de yeni açılan, vadelisi en az 35 günlük coini 24 saat sonra endekse karşı 14 gün short): **işe yarar ama küçük**; ayrılmış dönemde 26 olay, net +%9,2 (t 1,6), tabana +0,009 / gün. İleriye dönük satır açılmadı (kullanıcı aramaya devam dedi).
  - EXP-153 (EXP-150'nin kuralı Binance spot açılışlarında): **tekrarlanmadı**; 20 olay, net −%5,2 (t −0,9). EXP-150'nin kanıtı zayıfladı.
  - **EXP-152 (genç coin modeli: v2'nin girmediği 3 - 75 günlük likit coinler):** üç dönemde de kazandı (tabana +0,052 / +0,017 / +0,035) ama ayrılmış dönemde **kaldı** (t 1,26 < 2; DD %35,0 > %33,9). Bulunan en güçlü yeni aday.
  - EXP-154 (aynı emirlerin dakikalık maliyeti): limitle varsayılandan ucuz (0,8 - 9,6 bps). Limit ve coin başına 0,03 sınırıyla ayrılmış dönem +0,044 (t 1,7); sonradan bakıldığı için kanıt değil. İleriye dönük satır açılmadı.
  - **2026-12-25, kullanıcının yönlendirmesi:** dağınık strateji araması bitti; tek bir ana indikatör derinlemesine geliştirilir, diğerleri yardımcı olur.
  - **EXP-155 (MOST, 400 coin):** yalın hâli Sharpe 0,82; piyasa genişliği, hacim, oynaklık tavanı ve hedefle 1,65; RSI / hacimle beslenen "MOST haritası" modeliyle 3,43 (geliştirme). Ayrılmış dönemde +%0,091 / gün, Sharpe 1,02, DD %60: şartı kıl payı geçti, kullanılmaz.
  - **EXP-156 (yalnız ilk 80 coin):** ayrılmış dönemde +%0,072 / gün, Sharpe 0,85: **kaldı**. MOST gerçek ama zayıflayan bir sinyal; en iyi sisteme bir şey eklemiyor.
  - **EXP-157 (ana sistemi derinleştirme, birinci tur):** v2'nin hedefinde gerçek bir kusur bulundu (sakin coinlerde hedefin %43'ü piyasa gürültüsü); temiz hedef + piyasa durumu geliştirmede +%0,102 / gün (t 4,7), seçimde +%0,004, ayrılmış dönemde +%0,024 (t 0,9): **kaldı**.
  - **EXP-158 (genç coin bacağı, aynı derslerle):** ayrılmış dönemde +%0,033 (t 1,3), eski genç coin modeliyle aynı: **kaldı**. Bilgi: v2 %35 + dip + kilit + genç coin karışımı üç dönemde de ana sistemden iyi Sharpe ve DD veriyor (ayrılmış +%0,559, DD %32,8); ileriye dönük ölçülmedi.
- **Sıradaki adım:** yeni tür veri; ocak başında aylık okumalar (2026-12-21 kaydındaki gibi; en sonda EXP-120: `ileri120.py indir`, `ileri120.py 2026-12-20 2027-01-01` ve EXP-124: `ileri124.py indir`,
  `ileri124.py 2026-12-20 2027-01-01`; EXP-130: `ileri130.py 2026-12-20 2027-01-01`).

### 2026-12-21

- **Faz:** Strateji araştırması sürüyor. Altı ileriye dönük ölçüm: EXP-023, EXP-093, EXP-095, EXP-098, EXP-099 (v2 + dip merdiveni), EXP-108 (kilit short).
- **Bu oturumda yapılanlar:**
  - EXP-108: yeni tür veri, DefiLlama'nın token kilit açılımı takvimi (kullanıcının izniyle indirildi). Ekibe ve yatırımcılara büyük açılım (≥ 1 günlük işlem hacmi) yaklaşan coin 7 gün önceden
    short, 10 gün sonra kapanır; piyasa endeksiyle korunur. Ayrılmış 29 ayda 77 pozisyonda coin endeksin %5,1 gerisinde kaldı (t −2,6). v2 + dip merdiveniyle birlikte **+%0,539 / gün,
    düşüş %33,9**: ön kayıtlı hedef şartlarını geçen ilk sonuç.
  - Kesin değil: takvim bugünkü hali (o günkü değil), en kârlı üç coin çıkınca t 1,5, düşüş sınıra yakın. İleriye dönük ölçüme alındı; takvim her ay yeniden indirilir, böylece ileride
    yalnız o gün bilinen açılımlar kullanılır.
  - EXP-108 arşiv sınaması (kullanıcının izniyle web.archive.org'dan 45 takvim kopyası): o gün DefiLlama'da bilinmeyen açılımlar çıkarılınca 77 → 47 pozisyon, birlikte **+%0,520,
    düşüş %34,1**, fark t 2,1 → 1,4. Ön kayıtlı şartla sonuç bozulmuyor, ama kanıt zayıfladı; olay başına etki (~%5) aynı kaldı.
- **Sıradaki adım:** 2027 Ocak başında EXP-095, 098, 099 ve 108'in ilk aylık okuması (komutlar deney kaydında; EXP-108 için önce `ileri108.py indir`). EXP-023 / 093 kontrolleri ayda bir.
  Kararlar 2027-07 başında.

### 2026-12-20

- **Faz:** Strateji araştırması sürüyor. Beş ileriye dönük ölçüm: EXP-023, EXP-093, EXP-095, EXP-098 (EXP-095 kararları, limit emirle),
  EXP-099 (v2 + dip merdiveni).
- **Bu oturumda yapılanlar:**
  - EXP-096: kullanıcının DEMA 20 / 30 kesişimi fikri (kesişimden önce gir, %2'de sat) denendi. Tek başına kenar yok; %2 hedef her
    kuruluşta zararlı.
    - DEMA'yı modele özellik olarak eklemek geliştirmede büyük kazanç gösterdi, ayrılmış 29 ayda v2'ye hiçbir şey eklemedi (fark
      t 0,13). Kapatıldı.
  - EXP-097: modele fiyat dışı veri (prim, spot akışı, açık pozisyon, long/short oranları) eklendi. Pozisyon verisi sıralama becerisini
    iki dönemde de artırdı ama portföy getirisini artırmadı. Elemeyi geçen yok; ayrılmış dönem açılmadı. Kapatıldı.
  - EXP-098: v2'nin emirleri limit emirle (dakikalık veriyle, emir emir) ölçüldü; gerçek işlemlerle doğrulandı. Ayrılmış 29 ayda maliyet 7,7'den
    3,8 bps'e, günlük getiri %50 hedefle +%0,376'dan +%0,434'e (düşüş %38). %0,5'e ulaşmadı. İleriye dönük ölçüme satır olarak eklendi.
    Daha hızlı (4 saatlik) model seçimde kaldı.
  - EXP-099: coin piyasadan bağımsız sert düşünce önceden bekleyen derin limit emirle alış, 30 dakika içinde çıkış. v2'den bağımsız ilk kaynak: ayrılmış 29
    ayda tek başına +%0,108 / gün, v2 ile birlikte (hedef %42) **+%0,491 / gün, düşüş %32** (dakikalık ölçümde %34-40; en büyük risk 2025-10-10 gibi çöküş).
    Hedef (%0,5) kıl payı tutmadı. İleriye dönük ölçüme eklendi.
  - EXP-100: vadeli fiyatın spot endeksinden kopması. EXP-099'la aynı anlarda doluyor (ilişki +0,85), üstüne fayda eklemiyor. Elemede kaldı.
  - EXP-101: çöküş dakikası bittikten sonra alış. Geliştirme ve seçimde Sharpe > 2, gerçek işlemlerle doğrulandı, ama ayrılmış 29 ayda **sıfır** (−%0,005 / gün) ve
    2025-10-10'da dakikalık düşüşü %33'ten %68'e çıkardı. Kapatıldı. EXP-099 için uyarı: aynı olgunun getirisi yıllar içinde küçülüyor.
  - EXP-102, 103, 104: BTC / ETH opsiyon verisi (Deribit, son 24 ay) üç yoldan denendi: prim satmak, yön işareti, ETH akışının tersine işlem. Prim yok; tek umut veren kural ayrılmış yılda
    eksi çıktı (Sharpe 2,62 → −1,21). Hepsi kapatıldı.
  - EXP-105, 106: Binance emir defteri derinliği. Coinleri sıralıyor ama bilginin çoğu v2'nin hacim ve oynaklık özelliklerinde zaten var; dip merdivenine süzgeç olarak da yaramadı. Kapatıldı.
  - EXP-107: dip merdiveninin aralığını anlık oynaklığa uydurmak. Geliştirmede t 3,2, ayrılmış dönemde daha kötü (+%0,472, değişmemiş hali +%0,491). Kapatıldı.
- **Sıradaki adım:** 2027 Ocak başında EXP-095, EXP-098 ve EXP-099'un ilk aylık okuması; EXP-023 / 093 kontrolleri ayda bir. 2024-07 → 2026-11 artık
  v1, v2, v3, EXP-099, EXP-101 ve EXP-107 için görülmüş; yeni bir iyileştirmeyi ancak ileri veri doğrular. Fiyat, hacim, pozisyon, opsiyon ve emir defteri verisinden bariz bir yol kalmadı.
  Denenmemiş fikir: işlem maliyetini USDC teminatlı vadelilerle düşürmek (ilk 80 coinin 27'sinde var; limit emirde komisyonsuz kampanya 2026-02'ye kadar duyurulmuştu, bugünkü oran doğrulanmadı).

### 2026-12-19

- **Faz:** Kullanıcı strateji araştırmasını yeniden başlattı (EXP-094). Üç ileriye dönük ölçüm sürüyor: EXP-023, EXP-093,
  EXP-095.
- **Bu oturumda yapılanlar:**
  - EXP-094: 46.677 arşiv dosyasından saatlik panel kuruldu; trend, saat etkisi, taşıma ve kesitsel model denendi.
    - Aday, hiç görülmemiş 29 ayda günde +%0,249 verdi (Sharpe 1,96, düşüş %44,2). Hedefin yarısı, projedeki en iyi
      tarafsız sonuç.
    - Kayıplar küçük coinlerdeki tek günlük hareketlerden. Coin başına oynaklık tavanı (v2) bunu azaltıyor, ama v2 görülmüş
      veride kuruldu.
  - EXP-095: v1 ve v2 donduruldu ve ileriye dönük sınama için kaydedildi. Arka planda çalışan bir süreç yok.
- **Sıradaki adım:** 2027 Ocak başında EXP-095'in ilk aylık okuması (komutlar deney kaydında); EXP-023 / 093 kontrolleri ayda
  bir. EXP-095 kararı 2027 Temmuz başında.

### 2026-12-16

- **Faz:** Faz 2'nin hedef serisi 2026-12-06'da durduruldu. İleriye dönük iki test sürüyor:
  - EXP-023: turtle paper testi.
  - EXP-093: aynı paper'ın günlük getirilerinde EXP-061 oynaklık katmanı; 2026-12-06'da açıldı.
- **Bu oturumda yapılanlar:**
  - EXP-023'ün ilk planlı kontrolü yapıldı:
    - Paper 14,2 günde. Kapanan 6 işlemin hepsi stopla kapandı (ort. R −1,01, −44 USDT).
    - Açık 23 pozisyon (22 short, 1 long). Gerçekleşen −%4,19, açık işlemler dahil +%2,48; en büyük düşüş %9,19.
    - Bağımsız model 28 sembolün 28'inde birebir. Hiçbir kural tetiklenmedi.
  - EXP-093: yeniden oynatma paper'la birebir. 14 günde ölçekli oran ölçeksizin 1,23 katı; bu, karar için anlamsız.
  - Kod değişmedi. PR #20 ve #22 birleşmediği için komutlar worktree'den çalışıyor.
- **Sıradaki adım:** EXP-023 ve EXP-093 kontrolleri ayda bir ya da istendiğinde. K1 en erken 2027-01-13; 30 kapanan
  işlem gerekiyor, şu an 6. K2 2027-06-02.

### 2026-12-03

- **Faz:** Faz 2'nin 4. maddesi, hedef serisi: kullanıcının isteğiyle hipotezler günde %0,5'i geçen bir sistem
  bulunana kadar onay beklemeden denendi; 2026-12-06'da kullanıcının kararıyla durduruldu (EXP-028 → 092, hiçbiri
  hedefe ulaşmadı; odak EXP-023 paper testi). Önceki yeni
  hipotezler: EXP-025 kaldı ve kapatıldı; EXP-026 kaldı (12 kriterden 10'u); EXP-027 kaldı (10 kriterden 9'u).
  EXP-022 kuralı ileriye dönük paper testte (EXP-023).
- **Bu oturumda yapılanlar:**
  - Hedef serisi kuruldu: ortak kurallar, `_seri/run_blocks.py` ve `_seri/kriterler.py` (ana klasörde
    `data/experiments/_seri/`), 10 kriter, karar kuralı; çalıştırmalardan önce DENEY-KAYDI'na yazıldı.
  - EXP-028: turtle (EXP-022 kuralı aynen), 2020-07 → 2024-06 vadeli, her sinyal, %1 risk, 5x. **Kaldı** (7/10):
    3242 işlem, ort. R +0,41, bileşik +%2258 (günde %0,22) ama bloklarda düşüş %40-79, 497 likidasyon.
  - EXP-029: turtle + aynı anda en fazla 10 pozisyon, 2x, 2018-01 → 2020-06 spot (projede hiç kullanılmamış
    dönem). **Sağlam ama hedefin altında** (9/10): beş blok artı, ort. R +0,60, PF 2,36, günde %0,16, düşüş
    ≤ %30,6. Elle kontrolde tavan dahil birebir.
  - EXP-030: 24 saatte +%20 yükselen vadeliyi aynı yönde long. **Kaldı** (1/10): sadece 2021 artı.
  - EXP-031: turtle + klasik ekleme (0,5N'de bir birim, en fazla 4, stop son eklemenin 2N gerisi), 10 birim
    tavanı, iki dönem. **Kaldı, kapatıldı:** A (2018-2020) günde %0,19, düşüş %35,5 (8/10); B (2020-2024) ort. R
    −0,18, günde %0,08; aynı B verisinde eklemesiz kontrol günde %0,13. Ekleme oranı iyileştirmedi. Portföy
    çekirdeğine eklenen pozisyona ekleme özelliği bütün portföyün bağımsız modeliyle iki blokta 108/108 işlem
    birebir doğrulandı, sonra kural gereği geri alındı (commit `203971c`).
  - EXP-032: turtle + trend filtresi (50 günlük EMA 100 günlüğün üstündeyse sadece long, altındaysa sadece
    short), iki dönem. **Kaldı:** A günde %0,10, düşüş ≤ %19,8 (8/10, komşuların 4'ü PF < 1); B günde %0,11,
    düşüş %36,6 (8/10). Aynı 1200 mumluk pencereyle filtresiz kontrol (D, sonradan eklendi): oran A'da filtreyle
    kötüleşti (0,0074 → 0,0052), B'de iyileşti (0,0025 → 0,0031). Filtre trend dönüşlerinin ilk kırılımlarını da
    eliyor. Strateji ve testi kural gereği silindi (commit `8c3158d`).
  - EXP-033: turtle (aynen) ALT/BTC paritelerinde (altcoin vadeli long + BTC vadeli short yaklaşımı, iki bacak
    maliyeti), her bloğun başında BTC hacmine göre ilk 30 parite, iki dönem. **Kaldı:** A günde %0,07, düşüş
    ≤ %25,2 (8/10); B günde %0,065, düşüş %37 (7/10). Ort. R +0,16 / +0,18 (USDT'de +0,60 / +0,33); oran USDT
    turtle'ının yarısı. Elle kontrol iki blokta 284/284 birebir.
  - EXP-034: turtle + aday puanı (aynı mumda yer yetmeyince son 20 günde N cinsinden en çok gideni seç), EXP-029 ve
    C ile aynı veri ve ayar. **Kaldı:** A günde %0,138, düşüş %30,4 (9/10; kontrol %0,164 / %30,6); B günde %0,104,
    düşüş %52,5 (7/10; kontrol %0,126 / %41,1). Puan işlemlerin %27-40'ını değiştirdi, oran iki dönemde de düştü.
    Elle kontrol 76/76 ve 199/199. Strateji ve testi silindi (commit `a80e077`).
  - EXP-035: Connors RSI(2) (200 günlük ortalamanın üstünde RSI(2) < 10 long, altında > 90 short; 5 günlük
    ortalamada çıkış), günlük, 10 pozisyon, iki dönem. **Kaldı, kapatıldı:** A ort. R −0,06, bileşik −%32,9 (1/10);
    B −0,01R, −%20,5 (2/10). Turtle'la 45 günlük korelasyon A'da −0,70 ama kendisi eksi. Elle kontrol 173/173 ve
    512/512. Bağımsız modele piyasa değerli sermaye eğrisi çıktısı eklendi (raporun düşüşüyle aynı).
  - EXP-036: turtle üç hızda (10/5, 20/10, 55/20 günlük kanal) ayrı alt portföyler, sermaye üçe bölünmüş, iki
    dönem. **Kaldı:** A günde %0,141, düşüş %21,7 (8/10), oran 0,0065 (20/10: 0,0054); B günde %0,148, düşüş %44,2
    (6/10), oran 0,0033 (C: 0,0031). Taban kuralı (iki dönemde de ≥ 1,2 kat) B'de tutmadı. `stop_n` komşuları ilk
    ayarda tam sayı verildiği için 1 / 3 çalıştı; B'den önce düzeltildi, A tekrarlandı. Birleşimin iç kontrolü
    rapor aracındaki blok sonu hatasını buldu: düzeltme `596dc7e` (portföy noktaları mumun kapanışına, test sonu
    kapanışlarından sonraki sermaye sona). Elle kontrol 30 alt blokta birebir.
  - EXP-037: turtle + fonlama kalabalık filtresi (son 3 günün yıllık fonlaması ≥ %50 ise long, ≤ −%50 ise short
    kırılım alınmaz), yalnız B (fonlama geçmişi orada). Kontrol C′ düzeltilmiş araçla yeniden: işlemler C ile
    birebir, günde %0,119, oran 0,0029 (vadelide bundan sonraki kontrol bu). **Kaldı, kapatıldı:** 6/10, günde
    %0,118, düşüş %37,1, oran 0,0032 (1,10 kat). Atılan 77 long ort. +0,75R: hipotezin tersi. Elle kontrol 743/743.
  - EXP-038: turtle günlük mumda, iki dönem; spot kontrol A′ düzeltilmiş araçla yeniden (günde %0,164, oran
    0,0053; spotta bundan sonraki kontrol bu). **Kaldı:** A günde %0,098, oran 0,0033 (8/10); B %0,121, oran 0,0032
    (6/10). Ortalama R A'da düştü, B'de yükseldi. Elle kontrol 274/274 ve 625/625. Bağımsız model 1d turtle'ı da
    hesaplıyor (günde mum sayısı periyottan).
  - EXP-039: turtle + hacim teyidi (kırılım ancak son 24 saatin hacmi önceki 20 günün ortalamasının 1,5 katıysa),
    iki dönem. **Kaldı:** A günde %0,117, düşüş %29,6, oran 0,0040 (0,74 kat; 7/10); B %0,149, %37,2, 0,0040 (1,38
    kat, artış 2021'den; 7/10). Elle kontrol 268/268 ve 699/699.
  - Motor: portföyde isteğe bağlı düşüş ölçeği (`--dd-step-pct`, `--dd-cut-pct`; varsayılan kapalı, `9215352`):
    mark zirvesinden her adım düşüşte işlem riski azalır (EXP-040 için).
  - EXP-040: turtle + düşüş ölçeği (`--dd-step-pct=10 --dd-cut-pct=20`), iki dönem. **Kaldı:** işlemler kontrolle
    birebir (326 ve 752); A günde %0,145, düşüş %25,9, oran 0,0056 (1,04 kat; 8/10); B %0,101, %36,7, 0,0028 (0,95
    kat; 7/10). Elle kontrol birebir.
  - Motor: portföyde isteğe bağlı yön sınırı (`--max-side-positions`; varsayılan yok, `fbbecf1`): aynı yönde en
    fazla N açık + bekleyen giriş (EXP-041 için).
  - EXP-041: turtle + yön sınırı (`--max-side-positions=6`), iki dönem. **Kaldı:** A günde %0,118, düşüş %23,1,
    oran 0,0051 (0,96 kat; 9/10); B %0,102, %36,7, 0,0028 (0,96 kat; 5/10). Elle kontrol 271/271 ve 610/610.
  - EXP-042: turtle 20 pozisyon × %0,5 risk (`--positions=20 --risk-pct=0.5`), iki dönem. **Kaldı:** A günde %0,143,
    düşüş %19,7, oran 0,0073 (1,36 kat, açık risk ilk bloklarda düşük; 8/10); B %0,112, %36,7, 0,0031 (1,06 kat;
    7/10). Elle kontrol 500/500 ve 1401/1401.
  - EXP-043: turtle soup (yeni `turtle_soup.py`; zaman çıkışı için motorda `entry_time`, `9781c40`), iki dönem ve
    turtle ile birleşim. **Kaldı, kapatıldı:** ortalama R −0,33 ve −0,18 (0/10); birleşim 0,29 ve 0,03 kat. Elle
    kontrol 645/645 ve 2719/2719. Strateji, testi ve `entry_time` geri alındı.
  - EXP-044: pozisyonlanma (Binance'in data.binance.vision metrics arşivi; kullanıcı onayıyla 70.691 gün dosyası,
    saatlik özet `data/binance_metrics/1h/`, git dışı). İki aşamalı kayıt: 2022'de ölçüm ve seçim, 2023 → 2024-06'da
    test. **Kaldı, kapatıldı:** 1. aşamada seçim kuralını geçen özellik yok; 2. aşama çalışmadı. Büyük hesap
    sütunları arşivde 2022'nin çoğunda boş.
  - EXP-045: büyük hesapların pozisyonlanması (2023-H1'de ölçüm, 2023-07 → 2024-06'da test). **Kaldı, kapatıldı:**
    üç özellikte de işaret iki çeyrekte aynı ama |S| 1 puanın altında (en büyüğü 0,96). Hazırlanan 2. aşama kodu
    e1f96e9'da commit edilip geri alındı; metrik önbelleği silindi.
  - EXP-046: piyasa yönünden arındırılmış sembol arası momentum, haftalık (B'nin beş bloğu). **Kaldı (6/10):** günde
    %0,042, düşüş ≤ %14,2, oran 0,0030 (turtle 0,0029); short'lar −0,015R. Turtle ile birleşim 0,96 kat. Model
    birleşik kontrolü 2010/2010.
  - EXP-047: sembol arası fonlama, haftalık (aynı çerçeve). **Kaldı (6/10):** günde %0,029, düşüş ≤ %13,8, oran
    0,0021; alınan fonlama +324 USDT, short'lar fiyatta −332. Birleşim 1,00 kat. Aile bırakıldı; strateji, testi ve
    `--market-index` geri alındı (ed62610, 0b09f61).
  - EXP-048 (kullanıcının isteği): harmonik formasyonlarda 12 yeni ayar, son 4 ayda tarama. **Kaldı, kapatıldı:**
    hiçbiri aday olmadı (ort. R −0,10 ile −0,58; maliyetsiz −0,13 ile +0,04). Doğrulama çalışmadı.
  - EXP-049: BTC'nin saatlik hareketinin altcoinlere gecikmeli yansıması (2022'de ölçüm, 12 ayar). **Kaldı, kapatıldı:**
    geride kalanların brüt hareketi 1-25 bps, maliyet 24 (korumalı ~57); 2. aşama çalışmadı. Kesme ve bağımsız hesap
    kontrolü birebir.
  - EXP-050: çift ticareti, uzaklık yöntemi (2022'de ölçüm, 4 ayar). **Kaldı, kapatıldı:** 60 günlük oluşum kâğıt
    üzerinde artı (+70-83 bps, 12 ayın 9-10'u) ama t 1,1; 30 günlük eksi. 2. aşama çalışmadı. Kontroller birebir.
  - EXP-051 (kullanıcının isteği): %5'ten fazla yükselen günlerin 198 göstergede ortak özellikleri. **Kaldı:** ortak
    yön oynaklık, düşüş günlerinde de aynı; model teyitte yönü ayıramıyor (AUC 0,53), sepet eksi.
  - EXP-052: günlük kesitsel kısa vadeli geri dönüş (2020-07 → 2022'de ölçüm, 4 ayar). **Kaldı, kapatıldı:** brüt
    fark −22 ile +7 bps, maliyet sonrası her ayar eksi; 2. aşama çalışmadı. Kontroller birebir.
  - EXP-053: yıllık kırılım turtle'ı (365 / 55 gün, günlük mum, iki dönem × 4 blok). **Kaldı, kapatıldı:** A'da
    10 kriterden 1, B'de 0; ikisinde de bileşik eksi. Elle kontrol birebir (178/178).
  - EXP-054: genç coin turtle'ı (günlük turtle, yalnız ilk 365 günde giriş; bilgi için tamamlayıcısı). **Kaldı:**
    ikisinde de 8/10 (K5, K10); oran A′'nün 0,66, C′'nün 1,10 katı. Elle kontrol birebir.
  - EXP-055: turtle System 1 yazıldığı gibi (son kırılım filtresi + 55 günlük güvenlik kırılımı, günlük). **Kaldı:**
    A'da 9/10 (sağlam), B'de 6/10; oran A′'nün 0,98, C′'nün 0,95 katı. Filtresiz kontrol EXP-038'le birebir, elle
    kontrol birebir.
  - EXP-056: düşük oynaklık / betaya karşı bahis (haftalık, 2020-07 → 2022'de ölçüm, 4 ayar). **Kaldı, kapatıldı:**
    hiçbir ayar geçmedi; 2. aşama çalışmadı. İlk çalıştırma eksik veriyle (122/145 sembol) yapıldı, geçersiz sayılıp
    tam veriyle yinelendi. Kontroller birebir.
  - EXP-057: günlük volatilite kırılımı (Larry Williams, 4h mumla, 2020-07 → 2022'de ölçüm, 4 ayar). **Kaldı,
    kapatıldı:** hiçbir ayar geçmedi (t −2,5 ile −4,0); 2. aşama çalışmadı. Kontroller birebir.
  - EXP-058: aşırı fonlamada ters yönde pozisyon (4h mumla, 2020-07 → 2022'de ölçüm, 4 ayar). **Kaldı,
    kapatıldı:** dördü de üç blokta artı ama t 1,30-2,25 (eşik 2,5); negatif fonlamada long işlem başına +165 / +301
    bps, düşüş çöken coinlerden (%52-58). 2. aşama çalışmadı. Kontroller birebir.
  - EXP-059: negatif fonlamada long + %20 felaket stopu, temiz sınama 2023 → 2024-06. **Kaldı, kapatıldı:** 2024H1
    eksi, t 1,57 < 2. Kontroller birebir.
  - EXP-060: turtle (C′) + negatif fonlama long'u eşit sermayeli birleşim. **Değer katıyor** (oran 1,24 kat, 0,0037);
    hedefe uzak. Kontroller birebir.
  - EXP-061: turtle'a haftalık oynaklık hedefleme. **Taban kuralı tuttu** (A 1,245, B 1,268 kat); varsayılan büyüklük
    katmanı. Kontroller birebir.
  - EXP-062: haftalık zaman serisi momentumu (TSMOM). **Kaldı** (ölçekli turtle'ın 0,24 / 0,62 ve ~0 / 0,15 katı).
    Kontroller birebir.
  - EXP-063: turtle'a chandelier çıkışı. **Kaldı** (ölçekli oran A 0,96, B 1,37 kat; iki dönemde de 1,2 kat
    gerekiyordu). Nötr kontrol ve elle kontrol birebir.
  - EXP-064: turtle'a sıkışma filtresi. **Kaldı** (ölçekli oran A 1,06, B 1,00 kat). Nötr kontrol ve elle kontrol
    birebir.
  - EXP-065: oynaklık katmanının hızlı (EWMA) sürümü. **Kaldı** (EXP-061 katmanının 0,83-0,97 katı). Kontrol birebir.
  - EXP-066: turtle'a piyasa rejimi filtresi. **Kaldı** (ölçekli oran A 0,76, B 0,48 kat). Nötr kontrol ve elle
    kontrol birebir.
  - EXP-067: chandelier'li turtle ikinci kademe vadelilerde. **Tekrarlanmadı** (turtle'ın 0,36 katı); turtle'ın
    kendisi orada güçlü (sonradan bulgu). Elle kontrol birebir.
  - EXP-068: turtle'a zaman stopu. **Kaldı, sınırda** (ölçekli oran A 1,19, B 1,37 kat; eşik ikisinde 1,2). Elle
    kontrol birebir.
  - EXP-069: turtle daha az likit vadelilerde mi daha iyi. **Kaldı** (ikinci kademe spotla 0,79 kat; B'nin alt yarısı
    üst yarının 1,56 katı). Elle kontrol 15 / 16 blokta birebir, birinde bir stopun mumu farklı (sermaye aynı).
  - EXP-070: zaman stopu ikinci kademe vadelilerde. **Tekrarlanmadı** (vadeli 0,57, spot 0,89 kat). Elle kontrol
    birebir.
  - EXP-071: yer azken az likit kırılıma öncelik. **Kaldı** (ölçekli A 1,12, B 0,76 kat). Elle kontrol birebir.
  - EXP-072: turtle'ın stopu yalnız mum kapanışında. **Kaldı** (ölçekli A 0,80, B 1,30 kat). Elle kontrol birebir.
  - EXP-073: turtle'a geri çekilmede giriş. **Kaldı** (ölçekli A 1,11, B 0,52 kat). Elle kontrol birebir.
  - EXP-074: hafta sonu kırılımlarını atlama. **Kaldı** (ölçekli A 0,91, B 0,77 kat). Elle kontrol birebir.
  - EXP-075: short'ta 5 günlük çıkış. **Kaldı** (ölçekli A 0,68, B 0,98 kat). Elle kontrol birebir.
  - EXP-076: üç hızlı turtle'a oynaklık katmanı. **Kaldı** (ölçekli A 1,13, B 1,33 kat). Elle kontrol birebir.
  - EXP-077: portföy çöküş çıkışı. **Kaldı** (ölçekli A 0,97, B 0,33 kat); motor seçeneği geri alındı. Elle kontrol
    birebir.
  - EXP-078: oynaklık katmanı 60 günlük sapmayla. **Kaldı** (A 0,93, B 1,15 kat; 30 günlük katmana göre).
  - EXP-079: rotasyon (yer yokken bayat pozisyon yeni kırılıma yer açar). **Kaldı** (ölçekli A 1,09, B 1,30 kat);
    motor seçeneği geri alındı. Elle kontrol birebir.
  - EXP-080: oynaklık katmanı aşağı yarı sapmayla. **Kaldı** (A 0,95, B 0,95 kat; EXP-061 katmanına göre).
  - EXP-081: başabaş stopu (1R kârda stop girişe). **Kaldı** (ölçekli A 1,08, B 1,09 kat). Elle kontrol birebir.
  - EXP-082: oynaklık katmanı 0,25-4,0 sınırlarıyla. **Kaldı** (A 1,03, B 0,78 kat; EXP-061 katmanına göre).
  - EXP-083: turtle 1h mumda. **Kaldı** (ölçekli A 0,86, B 0,975 kat; ölçeksiz B 1,52 kat). Elle kontrol birebir.
  - EXP-084: oynaklık katmanına strateji momentumu (son 30 gün eksideyse w yarıya). **Geçti** (ölçekli A 1,23,
    B 1,21 kat; EXP-061 katmanına göre), kesit dışı tekrarlanmadı (EXP-085).
  - EXP-085: momentumlu katmanın ikinci kademe vadelilerde tekrarı. **Tekrarlanmadı** (vadeli fiyatla 0,91, spot
    fiyatla 0,69 kat); taban EXP-061 katmanı. Elle kontrol birebir.
  - EXP-086: turtle'a doruk çıkışı (bir günde 3N). **Kaldı** (ölçekli A 0,80, B 1,13 kat; ölçeksiz B 1,74 kat, A
    0,79). Elle kontrol birebir.
  - EXP-087: turtle + delta-nötr fonlama taşıması aynı sermayede (B). **Kaldı** (1,17 kat; portföy marjininde
    bilgi olarak 1,34). Kontrol birebir.
  - EXP-088: ikili momentum (yalnız long, haftalık, piyasa rejimi kapılı). **Kaldı** (ölçekli A 0,30, B 0,32
    kat). Elle kontrol birebir.
  - EXP-089: doruk çıkışının ikinci kademe vadelilerde katmansız sınaması. **Tekrarlanmadı** ((a) 0,60, (b) 0,72
    kat). Elle kontrol birebir.
  - EXP-090: büyüklük (likidite) faktörü, haftalık, piyasa nötr, B. **Kaldı** (ölçekli 0,13 kat). Kontrol birebir.
  - EXP-091: kalıntı momentum, haftalık, piyasa nötr, B. **Kaldı** (ölçekli 0,46 kat; ham momentum 0,18). Kontrol
    birebir; eksik veriyle ilk koşu ve API'den kalkan semboller kayıtta.
  - EXP-092: turtle kripto dışı varlıklarda + kripto turtle birleşimi. **Kaldı** (A 0,50, B 0,47 kat). Sınamada
    bağımsız modelle elle kontrol birebir.
  - Serinin PR'ı açıldı: #22 (https://github.com/Analysis-King/NexusTrade/pull/22), taban
    `chore/merge-stack-to-main` (PR #21 oraya birleşti).
  - Serinin kriter script'inin hash'i kayıtta yanlış yazılmıştı (`run_blocks.py`'ninki); düzeltildi.
  - EXP-024 PR #17 olarak açıldı (https://github.com/Analysis-King/NexusTrade/pull/17), PR #16'nın üstüne.
  - Yeni hipotez önerildi: H7 (çöküşten sonra alış, EXP-024'ün long tarafı) ve H8 (delta-nötr fonlama: spot
    long + vadeli short). H7 seçildi.
  - EXP-025: EXP-024'ün long tarafı ayarı değişmeden, bu projede hiç kullanılmamış 2020-07 → 2024-06'da; beş
    blok, her bloğun listesi bloğun başında o günün vadeli hacmiyle seçildi, sonradan kapananlar dahil (eski
    LUNA, BTT, BZRX, HNT). **Kaldı, kapatıldı:**
    - 1165 işlem, ort. R −0,10, PF 0,84, BTC'ye göre −%1,5; maliyetsiz de eksi. Hipotezin özü kaybetti:
      piyasa çapında çöküş günlerinde (27 gün, 1002 işlem) −0,13R. 2022'de −%16,8.
    - Çöküş günleri iki uçlu: ilk ayakta alınırsa stop (2021-05-19: 79 işlem, −145 USDT), dipte alınırsa kazanç
      (2021-05-23). Kural hangisine denk geleceğini seçemiyor.
    - Kriterlerin 11'inden 9'u kaldı (kriterler çalıştırmadan önce `kriterler.py`'de sabitlendi). Ayrıntı
      [DENEY-KAYDI EXP-025](arastirma/DENEY-KAYDI.md).
  - Deney raporuna `--max-gap-hours` eklendi: mumlarda bu kadar saatten uzun boşluk varsa sembol o anda listeden
    çıkmış sayılır (eski LUNA 2022-05-13'te bitip aynı sembol yeni LUNA olarak devam ediyor; BNX 2023-02'de 1:100
    bölündü). Stratejiye `sides` ayarı ("both" varsayılan, "long", "short"). 5 test eklendi (162), 16 bilerek
    bozmanın hepsi yakalandı. Elle kontrol: 6 sembolün 50 işlemi bağımsız modelle birebir aynı.
  - Binance delist olmuş coinlerin eski spot mumlarını ve fonlama geçmişini hâlâ veriyor; bütün vadeli
    kontratların listesi ve aylık hacmi data.binance.vision arşivinde (sonradan kapananlar dahil).
  - Yeni hipotez önerildi: H9 (yeni listelenen vadelileri short; Haziran'daki ertelenen H2), H8, H3. H9 seçildi.
  - EXP-026: listelemenin ertesi günü short, 30 gün, stop %40; 2020-07 → 2023-05'te listelenen 155 USDT vadeli
    (endeks, stabil ve aynı coinin yeniden listelenmesi hariç; sonradan kapananlar dahil). **Kaldı** (12
    kriterden 10'u geçti):
    - 155 işlem, ort. R +0,109, PF 1,26, getiri +%24 (3 yıl, 1x); eski coin sepetine göre işlem başına +%8,2,
      dört dönemin üçünde artı; komşu ayarların hepsinde PF > 1.
    - Kalan iki kriter: işlemli pencerelerin %52'si pozitif (eşik %60), en büyük düşüş %25,5 (sınır %25). Kayıplar
      güçlü altcoin yükselişlerinde (2021 Ocak-Şubat, 2020 Temmuz, 2023 Ocak).
    - Bilgi penceresi (2023-06 → 2024-05 listelemeleri, kararda yok): −0,06R, PF 0,84; ama sepete göre yine +%7,1.
      Yeni listeleme eski coinlerden kötü gidiyor, short'u ise yükseliş döneminde zarar ediyor. Ayrıntı
      [DENEY-KAYDI EXP-026](arastirma/DENEY-KAYDI.md).
  - Deney raporuna `--price-source=futures` (mumlar vadeliden, delist olanlar dahil) ve `--allow-short-window`
    (strateji yeni sembolün ilk mumundan çalışır) eklendi; yeni strateji `listing_short.py`. 7 test (169), 16
    bilerek bozmanın hepsi yakalandı. Elle kontrol: 7 sembol bağımsız modelle birebir aynı.
  - Vadeli API, kontrat yeniden kurulunca eski geçmişi vermiyor (BNX, ICP, TLM); listeleme tarihi
    data.binance.vision arşiviyle karşılaştırılmalı.
  - Yeni hipotez önerildi: H8 (delta-nötr fonlama), H11, H10, H3. H8 seçildi.
  - EXP-027: son 3 günün fonlaması yıllık %15'in üstündeyken vadeli short + aynı adette spot long, %5'in altında
    çıkış, stop %40; EXP-025'in beş bloğu ve listeleri (2020-07 → 2024-06). **Kaldı** (10 kriterden 9'u):
    - 265 çift; alınan fonlama +414,8, komisyon 58,2, iki bacağın fiyat kârı −6,3 USDT. Bileşik +%38,8, yıllık
      +%8,6 (1x); maliyet ×2 ile +%30,4. Düşüş hiçbir blokta %0,24'ü geçmedi; komşu ayarların hepsi artı.
    - Kalan kriter: 2022 bloğu −%0,04 (fonlama düşük, 4 çift). Getiri fonlamanın düzeyine bağlı: 2021 +%21,7,
      2023 +%2,2.
    - Fiyat riski gerçekten kapanıyor ama getiri küçük: günde ~%0,023, hedefin ~35'te biri. Ayrıntı
      [DENEY-KAYDI EXP-027](arastirma/DENEY-KAYDI.md).
  - Portföy çekirdeğine spot bacak (`hedge: spot`, deney raporunda `--hedge=spot`) ve mumlara fonlama (`fr`)
    eklendi; yeni strateji `funding_carry.py`. Borsada olmayan sembol (`-1121 Invalid symbol`) artık çok
    sembolde atlanıyor. 13 test (182), 27 bilerek bozmanın hepsi yakalandı. Elle kontrol: 4 çift bağımsız
    modelle birebir aynı.
- **Açık işler:**
  - Önceki açık işler (yedek zamanlayıcısı, `.env`, qwm botları) aynen duruyor.
  - PR #11-#19 birleştirildi, ama her biri `main`'e değil kendi taban branch'ine (#19 ve #18 →
    `feat/faz2-exp-024`, #17 → `feat/faz2-exp-022`, ...). Hepsi `feat/faz2-exp-024`'te toplandı; EXP-026
    PR #19 ile oraya girdi.
  - #10-#19'u `main`'e taşıyan PR #20 (https://github.com/Analysis-King/NexusTrade/pull/20), branch
    `chore/merge-stack-to-main`. #10'un içeriği de onda: #10 önce birleştirilirse #20 yine temiz birleşir;
    #20 önce birleştirilirse #10 kapatılabilir.
  - EXP-027 kaydı, `funding_carry.py`, spot bacak (`--hedge=spot`) ve mumlara fonlama PR #21'de
    (https://github.com/Analysis-King/NexusTrade/pull/21), taban `chore/merge-stack-to-main` (PR #20'nin
    branch'i). #21 oraya birleştirildi; #20 onu da `main`'e taşıyor.
  - EXP-023 paper testi sürüyor (ilk teknik kontrol 2026-12-16'dan sonra, K1 en erken 2027-01-13, K2
    2027-06-02).
  - Hedef serisi (EXP-028 → 092) `feat/faz2-seri` branch'inde, PR #22 (taban `chore/merge-stack-to-main`).
    #20 önce `main`'e birleştirilirse #22'nin hedefi `main` yapılmalı; #22 önce birleştirilirse #20 onu da taşır.
- **Sıradaki adım:** hedef serisi 2026-12-06'da kullanıcının kararıyla durduruldu (EXP-028 → 092, 65 deney); hiçbir
  kural hedefe yaklaşmadı. En iyi sağlam sonuç turtle + EXP-061 oynaklık katmanı: ölçekli oran A 0,0071, B 0,0038,
  günde ~%0,14, blok içi düşüş %20-37; hedef ~0,014 istiyor. Kesit dışında tekrarlanmayan en iyi iyileştirmeler:
  momentumlu katman (A 0,0087, B 0,0045), zaman stopu (A 0,0084, B 0,0052), chandelier (B 0,0052). Kripto içinde
  turtle'la ilişkisiz ikinci bir kenar bulunamadı (sembol arası faktörler, taşıma, fonlama); Binance'in kripto dışı
  vadelileri de birleşimin oranını düşürdü (EXP-092). Odak: EXP-023 ileriye dönük paper testi (ilk teknik kontrol
  2026-12-16'dan sonra, K1 en erken 2027-01-13, K2 2027-06-02) ve aynı paper'ın günlük getirilerinde EXP-061
  katmanı (EXP-093; komutlar EXP-023 kontrolleriyle birlikte çalışır, karar EXP-023 bittiğinde). Serinin bütün verisi (2018-01 → 2024-06) en az bir
  kez kullanıldı; yeni bir kural ancak ileriye dönük veriyle sınanmalı. Eski öneriler duruyor (EXP-026'dan çıkan
  listeleme short + eski coin sepeti long adayı, yalnız ileriye dönük paper'la; H11, H10, H3; 19 Haziran yavaş
  trend kuralının ileriye dönük testi); seriye dönmek kullanıcının kararı.

### 2026-12-02

- **Faz:** Faz 2'nin 4. maddesi: üçüncü yeni hipotez (EXP-024, sert hareketten sonra geri dönüş) de kaldı.
  EXP-022 kuralı değiştirilmeden ileriye dönük paper testte (EXP-023)
- **Bu oturumda yapılanlar:**
  - Listeleme sonrası düşüş (short) hipotezi ertelendi: temiz holdout'ta (2026-06-20 → 11-30) sadece 13
    yeni kripto vadeli listeleme var, protokol 30 işlem ister. Binance'in kripto vadeli listelemesi 2026'da
    ayda 2-8'e düştü (2025'te 20-30). Ayrıntı DENEY-KAYDI EXP-013 e).
  - Yerine üç öneri: 4h kanal kırılımı (turtle) long ve short; 19 Haziran yavaş trend kuralının ileriye
    dönük testi; ani yükselişten sonra geri çekilme (short). İlki seçildi.
  - EXP-022: 4h'de kapanış önceki 20 günün en yükseğini / en düşüğünü kırınca long / short, ters yönde 10
    günlük kanalda çıkış, ilk stop 2N; 2026-06-19'un en likit 30 vadelisi (spot'u olanlar), 1x, fonlama
    dahil, 2024-06-20 → 2026-11-30. **Kaldı:**
    - Holdout'ta 152 işlem, ort. R +0,62, PF 2,11, +%22. Ama kârın %77'si veri bittiğinde açık olan 26
      short'tan (Kasım'daki düşüş); kapanan 126 işlemde ort. R +0,37, PF 1,26.
    - Pozitif pencere %50 ve komşuluk (`exit_days` ±%20'de PF 0,94) holdout'tan önce kalmıştı.
    - Yeni strateji dosyası `python/strategies/donchian_turtle_ls.py`; 4 test eklendi (153), 10 bilerek
      bozmanın hepsi yakalandı. BTC, ASTER ve TON işlemleri bağımsız bir modelle birebir doğrulandı.
    - Raporlar ve sembol seçim script'i ana klasörde `data/experiments/` altında.
  - Yeni öneri (H6): sert hareketten sonra geri dönüş, iki yönlü. Sadece short olan öneri (H5) bırakıldı:
    holdout döneminin yönü önceki deneylerden biliniyor (Ekim-Kasım düşüşü).
  - EXP-024: 4h'de 24 saatlik değişim +%20'yi geçince short, −%20'yi geçince long; en fazla 3 gün (son
    geçişten), stop hareketin yarısı; 2026-06-19'un en likit 80 vadelisinden spot'u olan 58'i, 1x, fonlama
    dahil, 2024-06-20 → 2026-11-30. Ek kriter: BTC'ye göre fazla getiri > 0. **Kaldı:**
    - Holdout'ta 125 işlem, ort. R +0,05, PF 1,01, getiri −%0,9; ort. R'nin artısı tek sembolden (HOME).
    - Short tarafı (yükselişten sonra) üç dönemde de eksi ya da başabaş (PF 0,76 / 0,90 / 0,97).
    - Long tarafı (düşüşten sonra) üç dönemde artı, ama geliştirmedeki kârın çoğu 4 piyasa çapında çöküş
      gününden.
    - Pozitif pencere (%50) ve holdout PF kaldı; komşuluk 6/6 geçti, maliyete duyarsız.
    - Yeni strateji dosyası `python/strategies/spike_reversal.py` (durum tutmaz; paper'a aynı kodla
      geçebilir); 4 test eklendi (157), 15 bilerek bozmanın hepsi yakalandı. ZEC, NIL ve 币安人生 işlemleri
      bağımsız bir modelle birebir doğrulandı.
- **Açık işler:**
  - Önceki açık işler (yedek zamanlayıcısı, `.env`, qwm botları, PR #10-#15'in sırayla birleştirilmesi)
    aynen duruyor.
  - EXP-022 kaydı, stratejisi ve EXP-023 kaydı PR #16'da (https://github.com/Analysis-King/NexusTrade/pull/16),
    PR #15'in üstüne açıldı. Birleştirme sırası #10 → #16; her biri bir öncekinden sonra hedefi `main`
    yapılarak.
  - EXP-024 kaydı ve stratejisi PR #17'de (https://github.com/Analysis-King/NexusTrade/pull/17), PR #16'nın
    üstüne açıldı. Birleştirme sırası #10 → #17.
  - **EXP-023 ileriye dönük paper testte** (kullanıcının kararı, 2026-12-02). EXP-022 kuralı aynen; TON
    ve STG işlem görmediği için 28 sembol. Paper 2026-12-02 04:35 UTC'de açıldı.
    - Ara kontrol (K1): en az 42 gün ve 30 kapanan işlem; ort. R ≤ −0,54 ya da düşüş > %35,8 ise biter.
    - Son karar (K2): 2027-06-02. Geçti: ≥ 100 kapanan işlem, ort. R > 0, PF ≥ 1,2, düşüş hiç > %35,8 değil.
    - Backtest doğru olsa bile 6 haftalık sonuç yarı yarıya eksi; bu yüzden karar 6 ay sonra.
    - Zamanlanmış görev yok: paper kaçırılan mumları sonradan sırayla işliyor. Kontrol ayda bir, komutlar
      [DENEY-KAYDI EXP-023](arastirma/DENEY-KAYDI.md)'te. Dosyalar ana klasörde
      `data/experiments/EXP-023_paper/`; çalışan backend bu klasörü taramıyor.
    - Açılışta teknik kontrol: kayıttan önceki veride paper'ın bir kopyası bağımsız modelle 28/28 aynı.
- **Sıradaki adım:** EXP-023'ün ilk kontrolü (2026-12-16'dan sonra, teknik: paper işlemleri bağımsız
  modelle). Araştırmada: 2026-06-20 → 11-30 holdout'u artık üç kez kullanıldı ve yönü biliniyor; yeni
  hipotezler için temiz veri bundan sonra sadece ileriye dönük veri. Öneriler: 19 Haziran yavaş trend
  kuralının ileriye dönük testi; çöküş gününde alış (sadece ileriye dönük, olay az).

### 2026-12-01

- **Faz:** Faz 2'nin 3. maddesi kapandı; listedeki ilk üç deneyin hiçbiri geçmedi. 4. madde: ilk yeni
  hipotez (EXP-021) de kaldı
- **Bu oturumda yapılanlar:**
  - EXP-013c (risk filtreli iç içe seçici) incelendi: Haziran'daki sonucu pencere örtüşmesinden.
    - Seçici her kör pencerede bir önceki 45 günlük pencerenin sonucuna bakıyor; pencereler 15 günde bir
      kaydığı için ikisi 30 gün ortak. Önceki ve şimdiki pencere getirisi arasındaki korelasyon ortak gün
      varken 0,68, yokken 0,18.
    - Haziran sonucu birebir yeniden üretildi (13/14 pozitif, günlük %0,49). Örtüşme kaldırılınca aynı
      sabit kural 16 pencerenin 6'sında pozitif, günlük −%0,19 (%30 sınırda 4/16, −%0,42).
    - Bu yüzden kuralın 14 Haziran sonrası testi yapılmadı (14 Haziran sonrası veri görülmedi). Ayrıntı
      [DENEY-KAYDI EXP-013](arastirma/DENEY-KAYDI.md).
  - Kontrol script'i: `scripts/nested_selector_overlap_check.cjs`; çıktı ana klasörde
    `data/experiments/EXP-013c_overlap_check/`.
  - Faz 2'nin 4. maddesi için üç hipotez önerildi: günlük trend (büyük coinler, spot), listeleme sonrası
    düşüş (short), 19 Haziran yavaş trend kuralı. Kayıtta eksik olan 19 Haziran yavaş trend çalışması
    EXP-013 e) olarak eklendi: artı sonucu sembol listesine bağlı, yeni listelenen coinler çıkınca eksi.
  - İlk hipotez, EXP-021: günlük kapanış 100 günlük ortalamayı yukarı kesince long, altına inince çıkış,
    ilk stop 3 ATR; 2018 sonunun en likit 10 coini, spot, 2019-01 → 2026-11. **Kaldı:** holdout'ta
    (2025-04 → 2026-11) 110 işlem, ort. R +0,03, PF 0,89. Ayrıntı [DENEY-KAYDI EXP-021](arastirma/DENEY-KAYDI.md).
    - Yeni strateji dosyası `python/strategies/daily_trend_sma_long.py`; 4 test eklendi (149), 8 bilerek
      bozmanın hepsi yakalandı. BTC ve EOS işlemleri bağımsız bir modelle birebir doğrulandı.
    - Raporlar ana klasörde `data/experiments/` altında.
- **Açık işler:**
  - Önceki açık işler (yedek zamanlayıcısı, `.env`, qwm botları, PR #10-#13'ün sırayla birleştirilmesi)
    aynen duruyor.
  - EXP-013c kaydı PR #14'te (https://github.com/Analysis-King/NexusTrade/pull/14), PR #13'ün üstüne
    açıldı. Birleştirme sırası #10, #11, #12, #13, #14; her biri bir öncekinden sonra hedefi `main`
    yapılarak.
  - EXP-021 kaydı ve stratejisi PR #15'te (https://github.com/Analysis-King/NexusTrade/pull/15), PR #14'ün
    üstüne açıldı. Birleştirme sırası #10 → #15; her biri bir öncekinden sonra hedefi `main` yapılarak.
- **Sıradaki adım:** ikinci hipotez: listeleme sonrası düşüş (short). Önce DENEY-KAYDI'na yazılır. Araç işi
  gerekiyor: listeleme tarihine göre sembol seçimi ve stratejiye "listelemeden bu yana geçen gün".

### 2026-11-30

- **Faz:** Faz 2'nin 2. deneyi yapıldı
- **Bu oturumda yapılanlar:**
  - Faz 2, 2. deney (EXP-020): Tarayıcı V2 HTF Onay, Temmuz ayarıyla 380 sembolde, portföy backtest'i
    (`portfolio_backtest`). Önce kayda yazıldı; ayar kilitli olduğu için tek çalıştırma, holdout
    (2026-07-22 → 2026-11-29) gösterilerek. **Kaldı, tarayıcı kapatıldı:** holdout'ta 100 işlem, ort. R
    −0,37, PF 0,54; maliyetsiz de negatif. Ayrıntı [DENEY-KAYDI EXP-020](arastirma/DENEY-KAYDI.md).
    - Backtest paper'ın 8 işleminin 6'sını aynı saatte aynı sonuçla üretti. Paper script'i saatlerin
      çoğunda çalışmamış (3144 saatte 732 döngü) ve TURBO'da vurulan bir stopu kaçırıp hedef yazmış.
  - Deney raporuna `--timeout-min` eklendi: bir çalıştırmanın süre sınırı (varsayılan 60 dakika; büyük
    portföyde gerekli). 1 test eklendi (145); 4 bilerek bozmanın hepsi yakalandı.
  - Rapor ana klasörde `data/experiments/` altında.
- **Açık işler:**
  - Önceki açık işler (yedek zamanlayıcısı, `.env`, qwm botları, PR #10, #11, #12'nin birleştirilmesi)
    aynen duruyor.
  - EXP-020 kaydı ve `--timeout-min` PR #13'te (https://github.com/Analysis-King/NexusTrade/pull/13),
    PR #12'nin üstüne açıldı. Birleştirme sırası #10, #11, #12, #13; her biri bir öncekinden sonra
    hedefi `main` yapılarak.
  - Kod özeti dosyanın satır sonlarına bağlı (CRLF/LF). Aynı ayarı başka bir kopyadan çalıştırmak farklı
    ayar sayılabilir; temkinli yönde hata.
- **Sıradaki adım:** Faz 2'nin 3. deneyi: EXP-013c risk filtreli iç içe seçici, 14 Haziran'da seçilen kural
  sabit, sonrasındaki veride. Yol aynı: önce DENEY-KAYDI'na yaz, sonra çalıştır.

### 2026-11-29

- **Faz:** Faz 1 bitti (F1-4 ve F1-5 PR'da); Faz 2'nin ilk deneyi yapıldı
- **Bu oturumda yapılanlar:**
  - F1-2 PR #8 ile `main`'e birleştirildi (https://github.com/Analysis-King/NexusTrade/pull/8).
  - F1-3: vadeli işlem maliyet modeli.
    - **Kapsam:**
      - İzole marjin ve likidasyon. Kayıp marjinle sınırlı. Fonlama marjinden düşer ve likidasyon
        fiyatını kaydırır.
      - Fonlama: sabit oran ya da Binance geçmişi.
      - Backtest, paper bot, portföy backtest'i ve paper portföy aynı çekirdeği kullanıyor.
    - **Arayüz:**
      - Bot formunda Kaldıraç, Marjin, Bakım marjini ve Fonlama alanları var. Kaldıraç önceden formda
        yoktu, bot hep 1x açılıyordu.
      - Backtest özetinde Fonlama, Fonlama anı ve Likidasyon görünüyor.
    - **Doğrulama:** `tests/costModel.test.ts` (22 test) ve eşitlik testlerine eklenen marjin ve fonlama
      senaryoları. Ayrıntı yol haritasında (F1-3).
  - F1-3 PR #9 ile `main`'e birleştirildi (https://github.com/Analysis-King/NexusTrade/pull/9).
  - F1-4: standart deney raporu, `scripts/experiment_report.cjs` (kullanım yukarıda, "Deney raporu").
    PR #10'da açıldı.
    - Holdout varsayılan olarak gizli; varyant sayısı zorunlu; vadeli işlemde fonlama, kaldıraçta izole
      marjin zorunlu.
    - **Doğrulama:** `tests/experimentReport.test.ts` (22 test). Rapordaki işlemler aynı ayarla doğrudan
      çalıştırılan worker ile birebir aynı (tek sembol ve portföy). Kod 23 yerden bilerek bozuldu, her
      biri bir testle yakalandı.
  - F1-5: çalıştırma kaydı. Her rapor [arastirma/CALISTIRMALAR.md](arastirma/CALISTIRMALAR.md)'ye ve
    `calistirmalar.jsonl`'e satır yazar (kullanım yukarıda, "Deney raporu").
    - Holdout'a bakış sayılır; bakıldıktan sonra ayar değişirse holdout kirli ve kriter kalır.
    - Varyant sayısı kayıttaki farklı ayar sayısından az beyan edilemez.
    - İlerleme satırları holdout işlemlerini artık hiç saymaz (gösterilecek olsa da); holdout ancak
      kayda yazıldıktan sonra görünür.
    - **Doğrulama:** `tests/experimentLog.test.ts` (10 test) ve deney raporu testlerine 6 test (gerçek
      worker ile bakış, ayar değişikliği ve kirli holdout akışı dahil). Kod 25 yerden bilerek bozuldu,
      hepsi yakalandı. Gerçek veriyle üç çalıştırmalık deneme (geçici kayıt klasöründe, 2026-06-12
      öncesi veride) beklenen satırları yazdı.
  - Faz 2, ilk deney (EXP-019): Haziran'ın üç adayı parametre değiştirmeden, 2026-06-13 sonrası
    holdout'ta. Önce kayda yazıldı, üçü holdout gizli çalıştı, sonra her birinin holdout'u bir kez
    gösterildi. **Üçü de kaldı:** holdout PF 1,10-1,17 (eşik 1,4); işlem sayısı da yetersiz. Ayrıntı
    [DENEY-KAYDI EXP-019](arastirma/DENEY-KAYDI.md).
    - F1-5 kuralına ek: aynı dosyanın önceden kayda girmiş ikinci adayı (019c), ilk adayın (019b)
      bakışından kirlenmiyor; bakıştan sonra kayda giren ayar yine kirli. Rapor bu bakışları ayrı
      yazıyor. 1 test eklendi (144); 5 bilerek bozmanın hepsi yakalandı.
    - Raporlar ana klasörde `data/experiments/` altında (`data/` git'te değil, yedekleme script'i alır).
  - Gözlem (sadece deneme, karar değil):
    - ZEC 1h Donchian, 90 gün, 10x izole marjin, geçmiş fonlama: -%99.65.
    - 69 işlem, likidasyon yok, net fonlama +8.13 USDT (alındı).
    - İşlem başına ortalama R -0.01, yani avantaj yok. Kaldıraç sonucu iyileştirmiyor, sadece düşüşü
      büyütüyor.
- **Açık işler:**
  - Önceki açık işler (yedek zamanlayıcısı, `.env`, qwm botları) aynen duruyor.
  - F1-4 PR #10'da (https://github.com/Analysis-King/NexusTrade/pull/10), birleştirilmeyi bekliyor.
  - F1-5 PR #11'de (https://github.com/Analysis-King/NexusTrade/pull/11), PR #10'un üstüne açıldı;
    önce #10 birleştirilir, sonra #11'in hedefi `main` yapılır.
  - F1-5 ek kuralı PR #11'de (`bd4e08a`).
  - EXP-019 kaydı ve çalıştırma kaydının 6 satırı PR #12'de
    (https://github.com/Analysis-King/NexusTrade/pull/12), PR #11'in üstüne açıldı. Birleştirme
    sırası #10, #11, #12; her biri bir öncekinden sonra hedefi `main` yapılarak.
  - F1-7, F1-2 ve F1-3 `main`'de; ana klasör `main`'e geçip backend yeniden başlayınca çalışan sisteme
    yansır. Deney raporu bir script; backend'e bağlı değil.
- **Sıradaki adım:** Faz 2'nin 2. deneyi: Tarayıcı V2 HTF Onay, 380 sembolde 8 Temmuz sonrası
  (`portfolio_backtest`, eski paper ayarı). Ya da 3.: EXP-013c seçici kuralı 14 Haziran sonrası. Yol
  aynı: önce DENEY-KAYDI'na yaz, holdout gizli çalıştır, sonra bir kez göster.

### 2026-11-28

- **Faz:** Faz 1, Tek ölçüm hattı
- **Bu oturumda yapılanlar:**
  - Paper bot işi PR #6 ile `main`'e birleştirildi (https://github.com/Analysis-King/NexusTrade/pull/6).
  - F1-7: çok sembollü paper portföy aynı kurallara geçti. Kurallar `python/workers/portfolio_core.py`'de;
    backtest (`portfolio_backtest`) ve paper (`scripts/paper_portfolio.cjs`) aynı kodu çalıştırıyor.
    Paper her çalışmada kapalı kalınan süre dahil kaçan mumları işliyor. `tests/portfolioParity.test.ts`
    (8 test) bunu doğruluyor. Ayrıntı ve davranış farkları yol haritasında (F1-7).
  - Eski üç portföy script'i yeni portföy açmıyor ve süre uzatmıyor; beş eski portföyün üçü tamamlandı,
    ikisi (Tarayıcı V2, HTF Onay) toplam 3 açık pozisyonun kapanmasını bekliyor.
  - F1-7 PR #7 ile `main`'e birleştirildi (https://github.com/Analysis-King/NexusTrade/pull/7).
  - F1-2: risk bazlı pozisyon büyüklüğü ve R. Çekirdek her pozisyonun girişteki riskini (|giriş - ilk SL| ×
    adet) saklıyor; her işlemde `rMultiple`, özetlerde `avgR`, `totalR`, `rTrades` var. `position_sizing:
    risk` backtest, paper bot, portföy backtest'i ve paper portföyde aynı. Arayüz: bot formunda
    "Pozisyon büyüklüğü" ve "Risk / işlem (%)", backtest özetinde Ort. R ve Toplam R.
    `tests/riskSizing.test.ts` (13 test) ve eşitlik testlerine eklenen risk senaryoları doğruluyor.
- **Açık işler:**
  - Önceki günün açık işleri (yedek zamanlayıcısı, `.env`, qwm botları) aynen duruyor.
  - F1-2 işi PR #8'de (https://github.com/Analysis-King/NexusTrade/pull/8), birleştirilmeyi bekliyor.
    Birleşip ana klasör `main`'e geçince ve backend yeniden başlayınca çalışan sisteme yansır (F1-7 ile
    birlikte).
- **Sıradaki adım:** Faz 1'de F1-3 ile F1-5 arası (maliyet modeli: fonlama ve likidasyon, standart rapor,
  otomatik deney kaydı) ya da Faz 2'nin ilk yeniden testleri: Haziran adayları (tek sembol) ve
  Tarayıcı V2 HTF Onay'ın 8 Temmuz sonrası portföy backtest'i. Faz 2 sonuçları artık R ile raporlanabilir.

### 2026-11-27

- **Faz:** Faz 1, Tek ölçüm hattı (Faz 0'dan yedek zamanlayıcısı kaldı)
- **Bu oturumda yapılanlar:**
  - `chore/faz0-toparlanma` dalı GitHub'a gönderildi ve PR #1 ile `main`'e birleştirildi
    (https://github.com/Analysis-King/NexusTrade/pull/1). GitHub'daki `main` artık güncel.
  - F0-6: kapanmış deneylerin 48 script'i `scripts/archive/` altına taşındı; hepsi repo kökünden
    çalışmaya devam ediyor. Testler (39) ve tip kontrolü geçiyor.
  - F0-6: başlatıcının `.exe`, `.dll` ve iki `.json` dosyası birlikte git'e eklendi (yeniden derleme
    adımları yol haritasında).
  - Bu iki iş PR #2'de (https://github.com/Analysis-King/NexusTrade/pull/2); PR #2 birleştirildi.
  - Backend yeniden başlatıldı; beş paper portföy de API'de durdurulabilir görünüyor.
  - İlk `data/` yedeği alındı (`D:\nexustrade-backups`, 32 MB).
  - Faz 1 başladı. Harmonik Portföy'ün backtest'i ile paper sonucu arasındaki fark açıklandı: portföy
    replay'i giriş mumunda stop olan işlemleri atıyordu (EXP-016). `harmonic_exit_optimizer.cjs`
    düzeltildi (PR #3).
  - F1-1 başladı: backtest'in yürütme kuralları `python/workers/execution_core.py`'ye taşındı; backtest
    sonuçları değişmedi. Paper için mum mum çalışan `paper_step` worker komutu eklendi.
  - F1-6 altın testi yazıldı (`tests/executionParity.test.ts`): aynı mumlarda backtest ve `paper_step` 6
    senaryoda birebir aynı işlemleri üretiyor. Paper bot henüz `paper_step`'i kullanmıyor.
  - Altın test bir hata buldu (F1-8): paper botun 500 mumluk penceresinde 15 stratejinin bekleme sayacı
    donuyor. Haziran testinin (EXP-004) tek işlemde kalması ve qwm botlarının sonucu bundan. PR #5 ile
    düzeltildi.
  - F1-1 paper bot: `src/bot/runner.ts` artık kendi SL/TP ve giriş kodu yerine her kapanan mumda
    `paper_step`'i çağırıyor. Çekirdek durumu bot kaydında (`paperCore`) saklanıyor; yeniden başlatmada
    kapalıyken kaçan mumlar (son 500 içindekiler) işleniyor. `tests/runnerParity.test.ts`: bot aynı
    mumlarda backtest ile birebir aynı işlemleri kaydediyor, yeniden başlatma ve kaçan mumlar dahil.
    Davranış değişiklikleri yol haritasında (F1-1).
- **Açık işler:**
  - Yedekleme Görev Zamanlayıcı'ya bağlanmadı (şimdilik elle `npm run backup:data`).
  - `.env` anahtarları: backend penceresinde uyarı çıkıyorsa yenilenmeli.
  - Harmonik Portföy ve QualityTarget 4x/10x'in dayandığı backtest geçersiz çıktı; açık pozisyonlarını
    beklemek yerine durdurmak senin kararın. Tarayıcı V2 ve HTF Onay başka araştırmadan (EXP-017/018).
  - F1-8 ve paper botun çekirdeğe bağlanması çalışan botlarda ancak ana klasör `main`'e geçip backend
    yeniden başlatılınca geçerli olur. O zaman qwm botları daha sık işlem açar ve giriş/çıkış kuralları
    backtest'inkiyle aynı olur.
  - qwm3/qwm5'in bugüne kadarki paper sonucu stratejiyi ölçmüyor (EXP-010); durdurmak senin kararın.
  - PR #3, #4 ve #5 birleştirildi. Paper bot işi `feat/f1-runner-paper-step` dalında, ayrı bir PR'da.
- **Sıradaki adım:** F1-7 (paper portföy script'lerinin çekirdeği kullanması) ya da Faz 2'nin ilk yeniden
  testi (Haziran adayları, yeni çekirdekte, 12 Haziran sonrası veride).

### 2026-11-26

- **Faz:** Faz 0, Toparlanma ([02-YOL-HARITASI.md](02-YOL-HARITASI.md))
- **Bu oturumda yapılanlar:**
  - Grafik: açık pozisyonda tek Giriş/SL/TP çizgisi.
  - 429 (çok fazla istek) sorunu: arayüz yoklamaları azaltıldı, okuma ve işlem istekleri ayrı limitlerde.
  - Paper portföyler: aynı pattern'e stop sonrası tekrar giriş engellendi.
  - Sistem incelemesi ve bu dokümanlar yazıldı.
  - Faz 0: negatif PnL artık eksi işaretli (F0-3).
  - Faz 0: paper portföyler planlanan bitişte yeni işlem açmayı bırakıyor; arayüzde "Durdur" ve
    "Süreyi uzat" var (F0-4). Bitiş tarihleri geçtiği için beşi de "Kapanıyor" durumuna geçti.
  - Faz 0: `npm run backup:data` yedekleme script'i (F0-2). `.env.example`'daki gerçek görünümlü
    anahtarlar kaldırıldı; `.env` hâlâ eski değerleri kullanıyorsa backend açılışta uyarır (F0-5).
  - Faz 0: deney kaydı tamamlandı, EXP-011 ile EXP-018 eklendi (F0-7). İki önemli not:
    - Harmonik Portföy'ün backtest'i ile paper sonucu arasındaki fark açıklanmadı.
    - Risk filtreli iç içe seçici (EXP-013c) hiç ileriye dönük test edilmedi.
  - F0-6 envanteri ve taşıma önerisi yol haritasında; taşıma yapılmadı.
- **Commit:** `chore/faz0-toparlanma` dalında; 2026-11-27'de GitHub'a gönderildi, `main`'e birleştirilmedi.
- **Açık işler:**
  - Backend yeniden başlatılmadı; Durdur/Uzat düğmeleri ve `.env` uyarısı yeniden başlatınca devreye girer.
  - Yedekleme zamanlayıcıya (Windows Görev Zamanlayıcı) bağlanmadı.
  - `.env`'deki SESSION_SECRET / ENCRYPTION_KEY yenilenmeli (uyarı çıkarsa).
  - Backend'in ara sıra çökmesi (Windows kodu 0xC0000409) ayrı bir oturumda inceleniyor,
    dal `fix/backend-native-crash-diagnostics`.
  - GitHub'daki `main` hâlâ 31 Mayıs'ta; Haziran'dan bu yana yapılan her şey `chore/faz0-toparlanma`
    dalında. `main`'e birleştirmek için pull request açılmalı.
- **Sıradaki adım:** Dalı `main`'e birleştirmek (F0-1), F0-6 taşıma kararı, ardından Faz 1.
