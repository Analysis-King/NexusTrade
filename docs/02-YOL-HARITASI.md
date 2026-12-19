# Yol Haritası: Kazanan Stratejiyi Bulmaktan Tek Stratejiyle Canlıya

Tarih: 2026-11-26

Bu doküman bir yazılım ve süreç planıdır; yatırım tavsiyesi değildir. Ne kadar sermaye kullanılacağı ve
canlıya geçilip geçilmeyeceği senin kararın.

---

## 1. Hedefi doğru koymak

Günlük getirinin bileşik etkisi:

| Günlük ortalama | 30 günde | 1 yılda (bileşik) |
|---:|---:|---:|
| %0.1 | +%3 | +%44 |
| %0.3 | +%9 | yaklaşık 3 kat |
| %0.8 | +%27 | yaklaşık **18 kat** |

Kendi verilerin:

- Haziran araştırması: gerçekçi maliyetle savunulabilir en iyi adaylar günlük %0.12 ile %0.42 arasında.
  %0.8'e sadece medyan değer olarak, 4x kaldıraçla ve %48 ortalama düşüşle ulaşılabildi; ortalama yine %0.54'te kaldı.
- İleriye dönük paper testlerde harmonik portföyler −%16 ile −%95 arasında.

Bu tablo umut kırmak için değil, **yöntemi doğru kurmak** için önemli:

- "Günlük %0.8 veren stratejiyi bulana kadar dene" yaklaşımı, yeterince çok deneme yapıldığında
  geçmiş veride %0.8 gösteren bir stratejiyi **mutlaka** bulur, ama bu büyük ihtimalle şanstır.
  Tarayıcı V2 bunun canlı örneği.
- Bu yüzden seçim filtresi getiri olmamalı. Seçim filtresi: **görülmemiş veride ve ileriye dönük testte
  maliyetler düşüldükten sonra tutarlı pozitif beklenti**. Getiri ne çıkarsa o; büyütme kaldıraçla değil,
  kanıt biriktikçe sermayeyle yapılır.
- Günlük %0.1 bile bileşik olarak yılda %44 eder. Küçük ama **gerçek** bir avantaj, büyük ama şans
  eseri bir avantajdan çok daha değerlidir.

---

## 2. Dağılmamak için çalışma kuralları

1. **Tek giriş noktası:** Her oturum [00-BURADAN-BASLA.md](00-BURADAN-BASLA.md) ile başlar, "Son durum"
   güncellenerek biter.
2. **Aynı anda en fazla 3 aday** ileriye dönük testte. Yeni aday ancak biri bitince (geçti ya da kaldı) girer.
3. **Önce yaz, sonra test et:** Her deneyin numarası, hipotezi ve "geçti/kaldı" kriteri deney başlamadan
   [arastirma/DENEY-KAYDI.md](arastirma/DENEY-KAYDI.md)'ye yazılır. Kurallar [03-ARASTIRMA-PROTOKOLU.md](03-ARASTIRMA-PROTOKOLU.md)'da.
4. **Test yarıda bırakılmaz.** Bırakılırsa kayda "yarım kaldı" ve nedeni yazılır.
5. **Kod düzeni:** Bir deney = bir git dalı. Biten dal birleştirilir ya da etiketlenip arşivlenir.
   Haftada en az bir kez GitHub'a gönderilir.
6. **Kullanılmayan strateji ve script arşive** (`_arsiv/` klasörü), silinmez; kayıtta adı geçer.

---

## 3. Fazlar

| Faz | Amaç | Tahmini süre | Çıkış kapısı |
|---|---|---|---|
| 0 | Toparlanma | ~1 hafta | Her şey yedekli, görünür, durdurulabilir; sayılar doğru |
| 1 | Tek ölçüm hattı | 2-4 hafta | Aynı strateji backtest ve paper'da aynı işlemleri üretiyor |
| 2 | Araştırma | sürekli, deney başı 1-2 hafta | Bir aday protokoldeki "ileriye dönük teste hazır" kriterini geçiyor |
| 3 | İleriye dönük paper | aday başı 6-8 hafta | Aday beklenti aralığında kalıyor |
| 4 | Canlı altyapı | 3-5 hafta (Faz 2-3 ile paralel) | Testnet'te tüm kesinti senaryoları geçiyor |
| 5 | Küçük canlı | 4-8 hafta | Canlı sonuç paper beklentisinde, operasyon hatasız |
| 6 | Sadeleşme ve ölçek | sürekli | Tek strateji, gerisi arşivde |

Madde numaralarındaki K/Y/O kodları [01-SISTEM-INCELEMESI.md](01-SISTEM-INCELEMESI.md)'deki bulgulardır.

### Faz 0 · Toparlanma

| No | İş | Bulgu | Efor | Durum (2026-11-26) |
|---|---|---|---|---|
| F0-1 | Bekleyen değişiklikleri commit et, dalları GitHub'a gönder | K-4, O-2 | S | Bitti: PR #1 ile `main`'e birleştirildi (2026-11-27) |
| F0-2 | `data/` için günlük yedekleme script'i ve zamanlayıcı (mum önbelleği hariç) | K-4 | S | Script hazır (`npm run backup:data`); zamanlayıcı kurulmadı |
| F0-3 | Negatif PnL'yi eksi işaretiyle göster (5 yer) | K-5 | S | Bitti |
| F0-4 | Paper portföylere "Durdur"; bitiş tarihinde yeni işlem açmayı kes; kaybedenleri durdur | K-6 | M | Kod bitti; backend yeniden başlatılınca düğmeler görünür. Kaybedenleri durdurmak senin kararın |
| F0-5 | `.env.example` içindeki değerleri yer tutucuyla değiştir, kullanılan secret'ları yenile | K-3 | S | Örnek dosya temizlendi; `.env`'deki değerleri yenilemek sende |
| F0-6 | Kullanılmayan strateji ve script'leri arşive taşı; `public/` ve başlatıcı binary'lerini temizle | O-1 | M | Bitti (2026-11-27): script'ler arşivde, başlatıcının dört dosyası git'te. `public/` Faz 1'de kaldırılacak |
| F0-7 | Deney kaydındaki eski deneyleri tamamla (Haziran ve Temmuz raporlarından) | Y-3 | S | Bitti (EXP-011 - EXP-018) |
| F0-8 | Backend çökmesini kapat (ayrı oturumda devam ediyor) | K-2 | M | Ayrı oturumda |

**Kapı:** Her şey yedekli ve GitHub'da. Çalışan her bot ve portföy arayüzde görünüyor ve durdurulabiliyor.
Ekrandaki sayılar doğru.

#### F0-6 envanteri ve önerisi (2026-11-26; script kısmı 2026-11-27'de uygulandı)

- **Script'ler (65):**
  - `scripts/` altında kalan 12 dosya ve `lib/` sistemin parçası: `package.json` komutları, supervisor,
    başlatıcı ve `test-pool.ps1` (worker havuzu deneme aracı).
  - Yine `scripts/` altında kalan Faz 1-2 araçları:
    - `nested_strategy_selector.cjs` + `strategy_portfolio_blend.cjs` (EXP-013c yeniden testi; 2026-12-01'de
      gerek kalmadı, sonuç pencere örtüşmesinden; kontrolü `nested_selector_overlap_check.cjs`)
    - `orphan_market_reader_walk_forward*.cjs` (adı yanıltıcı; "Strategy Walk-Forward" raporlarını üreten genel
      walk-forward)
    - `harmonic_exit_optimizer.cjs` (F1-6 karşılaştırması)
  - **Yapıldı:** kalan 48 script, kapanmış deneylerin araçları, `scripts/archive/` altına taşındı. Bakımı
    yapılmıyor. Kök klasörü kendi konumundan bulan 13'ünün yolu düzeltildi; hepsi eskisi gibi repo kökünden
    çalışır (bkz. `scripts/archive/README.md`).
- **Strateji dosyaları (33):** Şimdilik hiçbiri taşınmasın. EXP-013c'nin yeniden testi 16 aileyi kullanıyor.
  Faz 2 bitince kalanlar arşive.
- **`public/`:** Backend 3000 portunda bunu sunuyor (eski arayüz, `src/app.ts` `express.static`). Gerçek
  arayüz Vite (5173). Öneri: Faz 1'de statik sunum ve `public/` kaldırılsın.
- **Başlatıcı (yapıldı, 2026-11-27):** Kökteki `NexusTrade Baslat.exe` ile yanındaki `.dll`, `.deps.json` ve
  `.runtimeconfig.json` artık birlikte git'te; temiz bir klonda da çalışır. Bu bir .NET 8 derlemesi, makinede
  .NET 8 Runtime gerekir; yoksa aynı işi yapan `NexusTrade Baslat.cmd` kullanılır.
  `tools/NexusTradeLauncher/Program.cs` değişirse: `dotnet build tools/NexusTradeLauncher -c Release`, sonra
  `bin/Release/net8.0/` altındaki dört `NexusTrade Baslat.*` dosyasını köke kopyala ve dördünü birlikte commit et.
- **Yapıldı:** Başlatıcının `bin/`, `obj/` ve boş `NuGet/` klasörleri `.gitignore`'a eklendi.

### Faz 1 · Tek ölçüm hattı

| No | İş | Bulgu | Efor |
|---|---|---|---|
| F1-1 | Tek yürütme çekirdeği: giriş, SL/TP/gap kuralları, maliyetler tek yerde (Python); backtest ve paper aynı kodu kullanır. **Bitti (2026-11-27, portföyler 2026-11-28):** çekirdek `python/workers/execution_core.py`; backtest ve `paper_step` onu kullanıyor (PR #4). Paper bot (`src/bot/runner.ts`) her kapanan mumda `paper_step`'i çağırıyor, çekirdek durumunu bot kaydında (`paperCore`) saklıyor ve yeniden başlatmada kaçan mumları (son 500 içindekiler) işliyor; `tests/runnerParity.test.ts` botun backtest ile aynı işlemleri kaydettiğini doğruluyor. Botta değişen davranış: giriş sinyal mumunun kapanışı yerine sonraki mumun açılışından (o mum kapanınca kaydedilir); gap'te SL fiyatı yerine açılış fiyatından çıkış; ters sinyal sadece `exit_on_opposite_signal` açıksa kapatır; SL/TP ile kapanılan mumda da strateji çalışır; açık pozisyonun SL/TP güncellemesi backtest kurallarıyla; strateji `portfolio.usdt` olarak sabit sermaye yerine güncel sermayeyi görür; canlı mod başlatılamaz (Faz 4). `src/bot/execution.ts`'deki eski `PaperExecution`'ı artık bot kullanmıyor; F4-2'de Binance aracıyla değişecek. Paper portföyler F1-7'de aynı kurallara geçti | Y-1 | L |
| F1-2 | Risk bazlı pozisyon büyüklüğü; sonuçların R cinsinden raporlanması. **Bitti (2026-11-28):** `python/workers/execution_core.py` her pozisyonun girişteki riskini saklıyor: `risk_amount` = |giriş fiyatı - ilk SL| × adet (maliyetler hariç). Kapanan işlemde `rMultiple` = net kâr / `risk_amount`; SL sonradan taşınsa da birim değişmez. SL'de kapanan işlem komisyon ve kayma yüzünden -1R'den biraz kötüdür; girişte SL yoksa R tanımsız (`null`). Özetlerde `rTrades`, `avgR`, `totalR` (worker `backtest` ve `portfolio_backtest`, backend backtest sonucu, paper portföy raporu). Büyüklük: `position_sizing: notional` (varsayılan, eski davranış) ya da `risk`: adet = (sermaye × `risk_per_trade_pct`) / |giriş - SL|, üst sınır notional moddaki tutar; risk modunda SL'siz sinyalle giriş yapılmaz. Sermaye: tek sembolde girişteki, portföyde sinyalin kabul edildiği andaki. Paper bot ayarı bot kaydında (`risk.positionSizing`, `risk.riskPerTradePct`), paper portföyde `--sizing=risk --risk-pct=1`. `tests/riskSizing.test.ts`: R tanımı (maliyetsizken SL'de tam -1R), bileşik %1 risk, tavan, SL'siz sinyalin reddi, portföy ve script ayarları; eşitlik testlerinde risk modlu senaryolar (backtest = mum mum paper, portföy = tek çekirdek, parça parça = tek sefer, bot = backtest) | Y-4 | M |
| F1-3 | Maliyet modeli: komisyon, kayma, fonlama, likidasyon. **Bitti (2026-11-29):** `python/workers/execution_core.py`'de iki yeni çekirdek parametresi var, ikisi de varsayılan kapalı. `margin_mode: isolated`: pozisyon marjini = notional / kaldıraç. Girişte marjin + komisyon boş sermayeyi aşarsa pozisyon küçülür; portföyde boş sermaye = sermaye - açık pozisyonların marjini. Likidasyon fiyatı long için giriş × (1 - 1/kaldıraç + bakım%), short için giriş × (1 + 1/kaldıraç - bakım%); `maintenance_margin_pct` varsayılan 1. Fiyat buna dokunursa işlem `liquidation` sebebiyle kapanır ve kayıp marjin kadar olur (kalan bakım marjini tasfiye ücreti), boşlukla geçilse bile. Touch modunda likidasyondan yakın olan SL önce dolar. Kapanışta tetiklenen SL'de ve `close_next_open` dolumda likidasyon mum içinde, önce olur. `funding_mode: fixed` her `funding_interval_hours` saatte (varsayılan 8, UTC 00:00'dan) `funding_rate_bps` (varsayılan 1) uygular; `historical` istekteki `funding_rates` [[an, oran], ...] listesini kullanır. Pozisyon giriş < an <= mum açılışı aralığındaki her fonlama anında adet × açılış fiyatı × oran öder (oran pozitifse long öder, short alır). Tutar sermayeden düşer; izole marjinde marjinden de düşer ve likidasyon fiyatını kaydırır. İşlemlerde `fundingFee`, `fundingEvents`, `margin`, `liqPrice`; özetlerde `fundingFees`, `fundingEvents`, `liquidations`. Backend geçmiş fonlamayı Binance `fapi/v1/fundingRate` uç noktasından çekiyor (`src/services/binance/funding.ts`). Paper bot açık pozisyon varken her adımda o aralığın oranlarını alıyor; paper portföy (`--margin`, `--mmr`, `--funding`, `--funding-bps`) her çalışmada sembol başına alıyor. Oranlar alınamazsa o aralığın fonlaması işlenmiyor ve hata olarak görünüyor. Arayüz: bot formunda Kaldıraç (önceden yoktu), Marjin, Bakım marjini, Fonlama; backtest özetinde Fonlama, Fonlama anı, Likidasyon. Testler: `tests/costModel.test.ts` (22 test) tek tek kuralları elle kurulmuş mumlarla doğruluyor; eşitlik testlerinde 30x izole + geçmiş/sabit fonlama (backtest = mum mum paper), 40x portföy (parça parça = tek sefer, paper script = backtest), bot = backtest. Sadeleştirmeler: tek kademe bakım marjini, çapraz marjin yok, fonlama mum açılış fiyatından | Y-2 | M |
| F1-4 | Standart deney raporu (protokoldeki metrikler, pencere tablosu, görülmemiş veri ayrımı). **Bitti (2026-11-29):** `scripts/experiment_report.cjs` (kurallar `scripts/lib/experiment_report.cjs`). Strateji paper ile aynı çekirdekte (tek sembol worker `backtest`, çok sembol `portfolio_backtest`, pencere `max_history_bars` varsayılan 500, başlangıçtan önce ısınma mumları) seçilen aralıkta bir kez çalışır. Sonuç geliştirme / doğrulama / holdout olarak bölünür: `--split` (varsayılan 60/20/20) ya da `--holdout-from` (+ `--validation-from`). İşlem çıkış zamanının düştüğü parçaya yazılır, böylece bir parçanın metrikleri sonraki parçaların fiyatlarını kullanmaz. Her parça için işlem (long/short), kazanma, ort. R, toplam R, PF, getiri, bileşik günlük getiri, en büyük düşüş (parçanın başındaki sermayeden), fonlama, likidasyon. Örtüşmeyen pencereler (`--window-days`, varsayılan 45) her parçanın içinde kesilir; yarıdan kısa son pencere orana girmez. Maliyet senaryoları: komisyon ve kayma ×0, ×1, ×1,5, ×2 (fonlama değişmez). `--neighbors` ana parametreleri ±%20 değiştirir (tam sayı parametre, Python tipine göre yuvarlanır; worker `load` cevabına `param_types` eklendi) ve geliştirme + doğrulamada PF'ye bakar. Kriterler protokol 4. bölümden; `--variants` zorunlu, 20'den fazlaysa holdout PF ≥ 1,4 ve toplam işlem ≥ 200. Tuzak listesi (6. bölüm) otomatik doğrulanabilenleri işaretler, gerisini "elle kontrol" diye yazar. Holdout varsayılan olarak gizli: rapor, JSON ve ilerleme satırları holdout'tan türeyen sayı içermez; `--show-holdout` ile gösterilir. Protokol kuralları zorunlu: vadeli işlemde fonlama, kaldıraç > 1 ise izole marjin (stratejinin kendi kaldıracı dahil), spot'ta kaldıraç ve fonlama yok. Vadeli kontratı olmayan sembol tek sembolde hata, portföyde atlanır ve listelenir. Çıktı `data/experiments/<ad>_<zaman>.md` ve `.json`; markdown'un ilk bölümü deney kaydı şablonuyla aynı alanlarda. Testler: `tests/experimentReport.test.ts` (22 test): veri bölümü, dönem metrikleri, pencereler, kriterler ve holdout'un gizlenmesi elle kurulmuş verilerle; uçtan uca rapordaki işlemler doğrudan worker çalıştırmasıyla birebir aynı (tek sembol ve portföy) | Y-3 | M |
| F1-5 | Her backtest çalıştırmasının deney kaydına otomatik satır yazması. **Bitti (2026-11-29):** `scripts/experiment_report.cjs` her çalıştırmada `docs/arastirma/CALISTIRMALAR.md` (okunabilir tablo) ve `calistirmalar.jsonl`'e (kaynak) bir satır ekler (kurallar `scripts/lib/experiment_log.cjs`): tarih, deney adı ve numarası, strateji dosyası, commit, kod özeti, parametreler, semboller, periyot, veri bölümü, beyan edilen ve kayıttaki varyant, maliyet varsayımı, geliştirme ve doğrulama sonucu (holdout sonucu sadece gösterildiyse), kriter sonucu, rapor yolu. İki dosya sadece sona eklenir; `.gitattributes`'ta `merge=union`. Holdout'a bakış: aynı deney (EXP numarası, `--exp` ya da addan) ya da aynı strateji dosyası için holdout aralığı örtüşen ve holdout'u gösteren önceki çalıştırmalar. Biri farklı ayarla yapıldıysa (kod özeti, parametre, sembol, periyot, portföy ayarı, kaldıraç, büyüklük, pencere, dolum modeli; komisyon, kayma, fonlama ve marjin modeli hariç) holdout kirli: yeni kriter "Holdout görülmemiş" kalır, rapor, tuzak listesi ve kayıt satırı uyarır. Varyant: beyan ile kayıttaki farklı ayar sayısının büyüğü; sıkı eşikler buna göre. Satır holdout gösterilmeden önce yazılır; ilerleme satırları holdout işlemlerini hiç saymaz. `--no-log` kaydı kapatır: kriter sonucu "eksik" kalır, `--show-holdout` ile kullanılamaz. Kapsam: kayıt bu raporun çalıştırmalarını tutar; arayüzdeki backtest kayda yazmaz ve deney sonucu sayılmaz (protokol 7. bölüm). Testler: `tests/experimentLog.test.ts` (10 test) ve `tests/experimentReport.test.ts`'e 6 test (gerçek worker ile bakış, ayar değişikliği ve kirli holdout akışı dahil); 25 bilerek bozmanın hepsi yakalandı. Ek (2026-11-29, EXP-019): başka deney numarasıyla aynı dosyaya yapılmış bakış, bu ayar o bakıştan önce kayda girdiyse kirletmez (önceden sabitlenmiş birden çok aday); aynı deney içinde farklı ayarla her bakış kirletir; rapor bu bakışları ayrı yazar. `tests/experimentLog.test.ts`'e 1 test eklendi (11); 5 bilerek bozmanın hepsi yakalandı | Y-3 | S |
| F1-6 | "Altın test": sabit mumlarda backtest ve paper aynı işlemleri üretiyor mu. **Var (2026-11-27):** `tests/executionParity.test.ts` aynı mumları bir kez `backtest`, bir kez mum mum `paper_step` ile çalıştırıyor; 6 senaryoda işlemler ve sermaye eğrisi birebir aynı. Paper stratejiye son 500 mumu verdiği için backtest de `max_history_bars: 500` ile çalışıyor. Harmonik farkın ana nedeni bulundu (EXP-016). Paper bot için kaçan mumlar yeniden başlatmada işleniyor (F1-1); paper portföyde de işleniyor (F1-7). Pencere kontrolü: F1-8 | O-5 | M |
| F1-7 | Üç ayrı paper portföy script'i yerine çekirdeği kullanan tek "çok sembollü paper" modu. **Bitti (2026-11-28):** portföy kuralları `python/workers/portfolio_core.py`'de: ortak sermaye, en fazla N pozisyon, aynı anda gelen sinyallerin puana göre seçimi, aynı formasyona tek işlem, isteğe bağlı üst periyot onayı. Giriş, SL/TP, gap ve maliyet tek çekirdeğin yardımcılarıyla. Worker'da `portfolio_backtest` ve `portfolio_run` aynı yolu kullanıyor. Paper: `scripts/paper_portfolio.cjs` (`--action=create`, sonra supervisor 30 dakikada bir `once`); her çalışmada son işlenen mumdan bu yana kapanan mumları sırayla işliyor, kapalı kalınan süre dahil. `tests/portfolioParity.test.ts`: tek sembol ve tek pozisyonda portföy tek çekirdekle aynı işlemleri veriyor; paper parça parça çalışınca sonuç tek seferlik backtest ile birebir aynı (üst periyot onayı ve harmonik strateji dahil); paper script'i saat ilerledikçe, arada 40 saat kapalı kalarak, backtest ile aynı işlemleri kaydediyor. Eski script'lere göre değişen: giriş fiyatı hedefin maliyeti karşılayıp karşılamadığını da kontrol ediyor; giriş ücreti girişte düşülüyor; sinyal mumu sonrasında mum yoksa giriş yapılmıyor (eski `harmonic_portfolio_paper.cjs` sinyal mumunun açılışından giriyordu); kaçan mumların sinyalleri kaybolmuyor; strateji penceresi 600 yerine 500 mum (bot ve backtest ile aynı). Eski üç script yeni portföy açmıyor ve süre uzatmıyor, sadece kalan pozisyonları kapatıyor; iki başlatıcı (`start-paper-portfolios.cjs`, `start-harmonic-quality-paper.cjs`) kaldırıldı. Sınır: strateji modülü her çalışmada yeniden yükleniyor; kararını sadece mum penceresi ve portföy durumundan vermeyen (iç sayaç tutan) stratejiler paper portföyde backtest'ten sapar. Kilitli ayarlarıyla harmonik stratejiler bu koşulu sağlıyor (test ediliyor) | Y-1 | M |
| F1-8 | Stratejilerde bekleme ve tutma sayaçları mum sırasıyla (`len(candles) - 1`) tutuluyordu. 500 mumluk paper penceresinde bu sayı 499'da sabit kalıyor, bot ilk sinyalden sonra backend yeniden başlayana kadar yeni giriş yapamıyordu. **Bitti (2026-11-27):** 16 strateji pencereden bağımsız mum numarasını (`python/indicators/bars.py`, mum zamanı / mum aralığı) kullanıyor. Tam geçmişle 32 backtest senaryosu öncekiyle birebir aynı; 500 mumluk pencere ile tam geçmiş 16 stratejide ve iki veri setinde aynı işlemleri veriyor. Altın teste 5 stratejilik pencere kontrolü eklendi. Açık: `harmonic_portfolio_candidate` pencerede biraz farklı işlem üretiyor (formasyon taraması pencereye bağlı); QM-Wolfe, Orphan ve harmonik stratejilerin sinyal anahtarlarında pencereye göre kayan mum indeksi var (ölçülen veride fark çıkmadı) | O-5 | M |

**Kapı:** Altın test geçiyor.

### Faz 2 · Araştırma

Yeni fikirle başlama. Elinde bedava bir avantaj var: **Haziran adaylarının parametreleri 12 Haziran'da
sabitlendi**; o tarihten bugüne 5,5 aylık veri bu adaylar için gerçekten görülmemiş veri. Aynı şey
8 Temmuz'da sabitlenen harmonik adaylar için de geçerli.

İlk deneyler (her biri [03-ARASTIRMA-PROTOKOLU.md](03-ARASTIRMA-PROTOKOLU.md)'ya göre):

1. DEMA long TRXUSDT 1h, Donchian EMA-eğim ZECUSDT 1h, Donchian kırılım ZECUSDT 1h: **parametre değiştirmeden**,
   yeni çekirdekte, 12 Haziran sonrası veride. **Yapıldı (EXP-019, 2026-11-29): üçü de kaldı.** Holdout'ta
   (2026-06-13 → 2026-11-28) işlem başına ort. R +0,16 ile +0,29 ama PF 1,10-1,17. Sıkı eşikler
   geçerliydi (Haziran'da en az 1762 varyant): holdout PF ≥ 1,4 ve toplam ≥ 200 işlem. Faz 3'e geçmezler.
2. Tarayıcı V2 HTF Onay: 8 işlem karar vermek için yetersiz. 380 sembolde 8 Temmuz sonrası veride kaç işlem
   ürettiğine ve sonucuna bak. Araç: worker `portfolio_backtest` (F1-7), paper ile aynı kurallar; eski paper
   ayarı `--intervals=1h,4h --confirm-intervals=4h,1d --confirm-bars=3 --positions=15`. **Yapıldı (EXP-020,
   2026-11-30): kaldı, kapatıldı.** Holdout'ta (2026-07-22 → 2026-11-29) 100 işlem, ort. R −0,37, PF 0,54;
   maliyetsiz de negatif. İşlem sayısı sorunu çözüldü, sonuç negatif. Paper'ın 8 işlemi script'in
   saatlerin çoğunda çalışmamasından.
3. Risk filtreli iç içe strateji seçici ([EXP-013c](arastirma/DENEY-KAYDI.md)): 14 kör pencerenin 13'ünde
   pozitif ama hiç ileriye dönük test edilmedi. 14 Haziran'da seçilen kuralı sabitleyip sonrasındaki veride
   çalıştır. Aynı anda en fazla 3 aday kuralı gereği 1 veya 2 bitince başlar. **Yapılmadı (2026-12-01):
   Haziran sonucu pencere örtüşmesinden.** Seçicinin "önceki pencere"si kör pencereyle 30 gün ortak.
   Örtüşme kaldırılınca aynı kural Haziran verisinde günlük −%0,19 (%20 sınır) ve −%0,42 (%30 sınır);
   ileriye dönük teste götürülecek aday yok ([EXP-013c](arastirma/DENEY-KAYDI.md)).
4. Bunlardan hiçbiri geçmezse yeni hipotezler. Ama her yeni hipotez önce kayda yazılır. 2026-12-01'de üç
   hipotez önerildi: günlük trend (büyük coinler, spot), listeleme sonrası düşüş (short), 19 Haziran yavaş
   trend kuralı (ikincisinin içinde ele alınacak).
   - Günlük trend: **yapıldı (EXP-021, 2026-12-01), kaldı.** 2018 sonunun en likit 10 coininde holdout'ta
     (2025-04-01 → 2026-11-30) 110 işlem, ort. R +0,03, PF 0,89; pozitif pencere %47. Holdout öncesindeki
     artı birkaç büyük trendden ([EXP-021](arastirma/DENEY-KAYDI.md)).
   - Listeleme sonrası düşüş: **2026-12-02'de ertelendi.** Temiz holdout'ta (2026-06-20 → 11-30) sadece 13
     yeni kripto vadeli listeleme var; protokol 30 işlem ister. Binance'in kripto vadeli listelemesi
     2026'da ayda 2-8'e düştü (2025'te 20-30).
   - Yerine 2026-12-02'de üç öneri: 4h kanal kırılımı (turtle) long ve short, 30 likit vadeli; 19 Haziran
     yavaş trend kuralının ileriye dönük testi; ani yükselişten sonra geri çekilme (short). İlki seçildi:
     EXP-022.
   - 4h turtle: **yapıldı (EXP-022, 2026-12-02), kaldı.** Holdout'ta (2026-06-20 → 11-30) 152 işlem, ort. R
     +0,62, PF 2,11; ama kârın %77'si veri sonunda açık duran short'lardan, kapanan işlemlerde ort. R
     +0,37, PF 1,26. Pozitif pencere (%50) ve komşuluk (`exit_days` ±%20'de PF 0,94) holdout'tan önce
     kalmıştı ([EXP-022](arastirma/DENEY-KAYDI.md)).
     - Kuralı değiştirilmeden ileriye dönük paper testte: **EXP-023, 2026-12-02 → 2027-06-02** (protokolde
       bu yol yok; kullanıcının kararıyla istisna). Ara kontrol 42 gün ve 30 kapanan işlemden sonra, son
       karar 6 ay sonra ([EXP-023](arastirma/DENEY-KAYDI.md)).
   - Sert hareketten sonra geri dönüş, iki yönlü: **yapıldı (EXP-024, 2026-12-02), kaldı.** 58 likit vadelide
     holdout'ta 125 işlem, ort. R +0,05, PF 1,01; artı tek sembolden. Short tarafı üç dönemde de eksi ya da
     başabaş; long tarafının kârı birkaç piyasa çapında çöküş gününden ([EXP-024](arastirma/DENEY-KAYDI.md)).
   - 2026-06-20 → 11-30 holdout'u üç deneyde (EXP-021, 022, 024) kullanıldı ve yönü biliniyor; yeni
     hipotezler için temiz veri bundan sonra ileriye dönük veri.
   - Çöküşten sonra alış (EXP-024'ün long tarafı): **yapıldı (EXP-025, 2026-12-03), kaldı ve kapatıldı.**
     Bu projede hiç kullanılmamış 2020-07 → 2024-06'da, o günün listesiyle (sonradan kapananlar dahil):
     1165 işlem, ort. R −0,10, PF 0,84, BTC'ye göre −%1,5 ([EXP-025](arastirma/DENEY-KAYDI.md)). Sert
     hareketten sonra geri dönüş ailesi iki yönde de kapandı.
   - Listeleme sonrası short (Haziran'da ertelenen H2): **yapıldı (EXP-026, 2026-12-03), kaldı** (12 kriterden
     10'u). 2020-07 → 2023-05'te listelenen 155 vadeli: ort. R +0,109, PF 1,26, eski coin sepetine göre +%8,2;
     pozitif pencere %52 ve düşüş %25,5 kaldı ([EXP-026](arastirma/DENEY-KAYDI.md)). Piyasa yönünden arındırılmış
     hali (short + eski coin sepeti long) sadece ileriye dönük paper testiyle sınanabilir.
   - Delta-nötr fonlama (H8; vadeli short + aynı adette spot long): **yapıldı (EXP-027, 2026-12-03), kaldı** (10
     kriterden 9'u). EXP-025'in blokları ve listeleriyle 2020-07 → 2024-06: 265 çift, fonlama 415 − komisyon 58
     USDT, fiyat bacakları −6; yıllık +%8,6 (1x), düşüş ≤ %0,24. 2022'de fonlama düşük, kural neredeyse hiç
     girmedi (−%0,04) ([EXP-027](arastirma/DENEY-KAYDI.md)). Taşıma getirisi var ama küçük; hedefe ana yol
     olamaz.
   - **Hedef serisi (2026-12-03 → 2026-12-06):** kullanıcının isteğiyle hipotezler, günde %0,5'i geçen bir sistem
     bulunana kadar onay beklemeden arka arkaya denendi; 2026-12-06'da kullanıcının kararıyla durduruldu (EXP-028 →
     092, hiçbiri hedefe ulaşmadı; en iyi sağlam sonuç turtle + oynaklık katmanı, günde ~%0,14). Ortak kurallar ve 10 kriter çalıştırmalardan önce
     yazıldı ([Faz 2 hedef serisi](arastirma/DENEY-KAYDI.md)); "hedefe ulaştı" çıkan kural önce ileriye dönük
     paper'a gider.
     - EXP-028, turtle 2020-2024 vadeli, her sinyal, 5x: **kaldı** (7/10). Günde %0,22 ama düşüş %40-79.
     - EXP-029, turtle + 10 pozisyon tavanı, 2018-2020 spot: **sağlam ama hedefin altında** (9/10). Günde %0,16,
       düşüş ≤ %30,6, beş blok artı.
     - EXP-030, sert yükselişten sonra long: **kaldı** (1/10).
     - EXP-031, turtle + klasik ekleme, iki dönem: **kaldı, kapatıldı.** Ekleme getiri / düşüş oranını
       iyileştirmedi; eklemesiz turtle 2020-2024'te de günde %0,13.
     - EXP-032, turtle + trend filtresi (EMA 50 / 100 gün), iki dönem: **kaldı** (8/10 ve 8/10). Aynı pencereyle
       karşılaştırınca oranı bir dönemde iyileştirdi, ötekinde kötüleştirdi.
     - EXP-033, turtle ALT/BTC paritelerinde (piyasa yönünden arınmış), iki dönem: **kaldı** (8/10 ve 7/10).
       Ort. R ve getiri / düşüş oranı USDT turtle'ının yarısı; kenarın çoğu piyasanın kendi trendi.
     - EXP-034, turtle + yer azken en güçlü kırılımı seçme, iki dönem: **kaldı** (9/10 ve 7/10). Oran iki dönemde
       de puansız seçime göre düştü.
     - EXP-035, trend içinde kısa geri çekilme (Connors RSI(2), günlük), iki dönem: **kaldı, kapatıldı** (1/10 ve
       2/10; ikisinde de eksi).
     - EXP-036, turtle üç hızda (10/5, 20/10, 55/20) eşit sermayeli birleşim, iki dönem: **kaldı** (8/10 ve 6/10;
       oran 1,21 ve 1,09 kat). Rapor aracının portföy blok sonu hatası bulundu ve düzeltildi (`596dc7e`).
     - EXP-037, turtle + fonlama kalabalık filtresi, yalnız 2020-2024 vadeli: **kaldı, kapatıldı** (6/10; oran
       1,10 kat; atılan long'lar ortalamadan iyiydi).
     - EXP-038, turtle günlük mumda, iki dönem: **kaldı** (8/10 ve 6/10; oran 0,62 ve 1,09 kat).
     - EXP-039, turtle + kırılımda hacim teyidi, iki dönem: **kaldı** (7/10 ve 7/10; oran 0,74 ve 1,38 kat; B'deki
       artış 2021'den).
     - EXP-040, turtle + düşüşte risk azaltma (her %10 düşüşte risk %20 az), iki dönem: **kaldı** (8/10 ve 7/10; oran
       1,04 ve 0,95 kat; işlemler aynı, sadece büyüklük).
     - EXP-041, turtle + yön sınırı (aynı yönde en fazla 6 pozisyon), iki dönem: **kaldı** (9/10 ve 5/10; oran 0,96
       ve 0,96 kat).
     - EXP-042, turtle aynı toplam riskle 20 pozisyon × %0,5 risk, iki dönem: **kaldı** (8/10 ve 7/10; oran 1,36 ve
       1,06 kat; A'daki fark açık riskin ilk bloklarda düşük kalmasından).
     - EXP-043, turtle soup (başarısız kırılımı ters yönde almak), iki dönem ve turtle ile birleşim: **kapandı**
       (0/10 ve 0/10; ortalama R −0,33 ve −0,18; birleşim 0,29 ve 0,03 kat).
     - EXP-044, pozisyonlanma aşırılıkları (Binance metrics arşivi; 2022'de ölçüm, 2023 → 2024-06'da test):
       **kapandı** (1. aşamada seçim kuralını geçen özellik yok; büyük hesap metrikleri arşivde 2022'de boş).
     - EXP-045, büyük hesapların pozisyonlanması (2023-H1'de ölçüm, 2023-07 → 2024-06'da test): **kapandı**
       (işaret tutarlı ama |S| < 1; en büyüğü 0,96).
     - EXP-046, piyasa yönünden arındırılmış sembol arası momentum, haftalık: **kaldı** (6/10; oran 0,0030, turtle
       0,0029; short'lar eksi; birleşim 0,96 kat, korelasyon 0,22).
     - EXP-047, sembol arası fonlama, haftalık: **kaldı** (6/10; oran 0,0021; fonlama alınıyor ama short'lar fiyatta
       kaybediyor; birleşim 1,00 kat). Haftalık kesitsel aile bırakıldı, kodu silindi.
     - EXP-048, harmonik formasyonlarda 12 yeni ayar, son 4 ayda tarama (kullanıcının isteği): **kapandı** (aday yok;
       ort. R −0,10 ile −0,58, maliyetsiz sıfıra yakın).
     - EXP-049, BTC'nin saatlik hareketinin altcoinlere gecikmeli yansıması (2022'de ölçüm): **kapandı** (seçim kuralını
       geçen ayar yok; brüt 1-25 bps, maliyet 24; gecikme aynı saatte kapanıyor).
     - EXP-050, çift ticareti (uzaklık yöntemi), 2022'de ölçüm: **kapandı** (60 günlük oluşum artı ama t 1,1;
       30 günlük eksi; gerçek olsa bile kaldıraçsız günde ~%0,05).
     - EXP-051, %5'ten fazla yükselen günlerin 198 göstergede ortak özellikleri (kullanıcının isteği): **kaldı**
       (ortak yön oynaklık, düşüş günlerinde de aynı; teyitte yön AUC 0,53, sepet eksi).
     - EXP-052, günlük kesitsel kısa vadeli geri dönüş: **kapandı** (brüt fark sıfır; kazananlar geri veriyor,
       kaybedenler düşmeye devam ediyor).
     - EXP-053, yıllık kırılım turtle'ı (365 / 55 gün): **kapandı** (iki dönemde de eksi; kırılımların çoğu stopla
       dönüyor, yıllık zirve kriptoda çoğu zaman trendin sonu).
     - EXP-054, genç coin turtle'ı (yalnız ilk 365 günde giriş): **kaldı** (8/10; B'de işlem başına kenar büyük ama oran
       günlük turtle'la aynı, A'da yaşlı coinler daha iyi).
     - EXP-055, turtle System 1'in son kırılım filtresi: **kaldı** (A'da 9/10 ve oran 4h turtle seviyesinde, B'de 6/10;
       filtre dönemden döneme işaret değiştiriyor).
     - EXP-056, düşük oynaklık / betaya karşı bahis (haftalık sepet): **kapandı** (hiçbir ayar geçmedi; işaret rejime
       bağlı, sepet haftada ~%10 oynuyor).
     - EXP-057, günlük volatilite kırılımı (gün içi): **kapandı** (brüt sıfır civarı; long'ların artısı piyasa yönünden,
       aşağı kırılımlar geri dönüyor).
     - EXP-058, aşırı fonlamada ters yönde pozisyon: **kapandı** (t 1,30-2,25 < 2,5; negatif fonlamada long işlem başına
       +165 / +301 bps ama seyrek ve çöken coinlerde düşüş %52-58; pozitif uçta short sıfır).
     - EXP-059, negatif fonlamada long + felaket stopu: **kapandı** (temiz dönemde 2024H1 eksi, t 1,57; fonlama ailesi
       kapandı).
     - EXP-060, turtle + negatif fonlama long'u birleşimi: **değer katıyor** (oran 1,24 kat, 0,0037; korelasyon 0,03 ama
       çöküşte koruma yok). Yapı taşı adayı, hedefe uzak.
     - EXP-061, haftalık oynaklık hedefleme: **taban kuralı tuttu** (oran A 1,245, B 1,268 kat); varsayılan büyüklük
       katmanı. Hedefe yetmiyor.
     - EXP-062, haftalık zaman serisi momentumu: **kaldı** (stopsuz momentum yatay dönemlerde ağır kaybediyor; turtle'ın
       kenarı çıkış yapısında).
     - EXP-063, turtle'a chandelier çıkışı: **kaldı** (ölçekli oran B'de 1,37 kat, A'da 0,96 kat; B'deki iyileşme dört
       bloğa yayılmış ama kural iki dönem istiyordu).
     - EXP-064, turtle'a sıkışma filtresi: **kaldı** (ölçeksiz oranı iyileştiriyor, oynaklık katmanıyla kazanç
       kayboluyor; ölçekli A 1,06, B 1,00 kat).
     - EXP-065, oynaklık katmanının hızlı (EWMA) sürümü: **kaldı** (EXP-061'in 30 günlük katmanından kötü).
     - EXP-066, turtle'a piyasa rejimi filtresi: **kaldı** (ölçekli A 0,76, B 0,48 kat).
     - EXP-067, chandelier'li turtle ikinci kademe vadelilerde: **tekrarlanmadı** (turtle'ın 0,36 katı); turtle'ın
       kendisi orada birinci kademeden güçlü göründü (EXP-069'da spot fiyatlarıyla tutmadı).
     - EXP-068, turtle'a zaman stopu: **kaldı, sınırda** (ölçekli A 1,19, B 1,37 kat; iki dönemde de iyileştiren ilk
       değişiklik ama A eşiğin altında).
     - EXP-069, turtle daha az likit vadelilerde mi daha iyi: **kaldı** (ikinci kademe spot fiyatlarıyla 0,79 kat; B'nin
       alt yarısı üst yarının 1,56 katı; kanıt karışık).
     - EXP-070, zaman stopu ikinci kademe vadelilerde: **tekrarlanmadı** (vadeli 0,57, spot 0,89 kat).
     - EXP-071, yer azken az likit kırılıma öncelik: **kaldı** (ölçekli A 1,12, B 0,76 kat).
     - EXP-072, turtle'ın stopu yalnız mum kapanışında: **kaldı** (ölçekli A 0,80, B 1,30 kat).
     - EXP-073, turtle'a geri çekilmede giriş: **kaldı** (ölçekli A 1,11, B 0,52 kat).
     - EXP-074, hafta sonu kırılımlarını atlama: **kaldı** (ölçekli A 0,91, B 0,77 kat).
     - EXP-075, short'ta 5 günlük çıkış: **kaldı** (ölçekli A 0,68, B 0,98 kat).
     - EXP-076, üç hızlı turtle'a oynaklık katmanı: **kaldı** (ölçekli A 1,13, B 1,33 kat).
     - EXP-077, portföy çöküş çıkışı: **kaldı** (ölçekli A 0,97, B 0,33 kat).
     - EXP-078, oynaklık katmanı 60 günlük sapmayla: **kaldı** (A 0,93, B 1,15 kat).
     - EXP-079, rotasyon: **kaldı** (ölçekli A 1,09, B 1,30 kat).
     - EXP-080, oynaklık katmanı aşağı yarı sapmayla: **kaldı** (A 0,95, B 0,95 kat).
     - EXP-081, başabaş stopu: **kaldı** (ölçekli A 1,08, B 1,09 kat).
     - EXP-082, oynaklık katmanı 0,25-4,0 sınırlarıyla: **kaldı** (A 1,03, B 0,78 kat).
     - EXP-083, turtle 1h mumda: **kaldı** (ölçekli A 0,86, B 0,975 kat).
     - EXP-084, oynaklık katmanına strateji momentumu: **geçti, ama kesit dışı tekrarlanmadı** (A 1,23, B 1,21 kat;
       EXP-085'te 0,91 / 0,69 kat).
     - EXP-085, momentumlu katmanın ikinci kademede tekrarı: **tekrarlanmadı** (0,91 / 0,69 kat).
     - EXP-086, turtle'a doruk çıkışı: **kaldı** (ölçekli A 0,80, B 1,13 kat).
     - EXP-087, turtle + taşıma aynı sermayede: **kaldı** (B 1,17 kat; portföy marjininde 1,34, bilgi).
     - EXP-088, ikili momentum (yalnız long, haftalık): **kaldı** (ölçekli A 0,30, B 0,32 kat).
     - EXP-089, doruk çıkışının ikinci kademede sınaması: **tekrarlanmadı** (0,60 / 0,72 kat).
     - EXP-090, büyüklük (likidite) faktörü, haftalık, piyasa nötr: **kaldı** (ölçekli 0,13 kat).
     - EXP-091, kalıntı momentum, haftalık, piyasa nötr: **kaldı** (ölçekli 0,46 kat; ham momentum 0,18).
     - EXP-092, turtle kripto dışı varlıklarda + kripto birleşimi: **kaldı** (A 0,50, B 0,47 kat).

Harmonik Portföy'ün backtest'i ile paper sonucu arasındaki fark 2026-11-27'de açıklandı: portföy replay'i
giriş mumunda stop olan işlemleri atıyordu. Düzeltilince 28 Haziran adayı (ve QualityTarget ayarları) her
pencerede ağır zarar ediyor ([EXP-016](arastirma/DENEY-KAYDI.md)). Bu aile Faz 2 listesine alınmadı.
`harmonic_exit_optimizer.cjs` ile üretilmiş başka portföy sonuçları da aynı hatayı taşıyor; yeniden
hesaplanmadan kullanılmamalı.

**Kapı:** Bir aday "ileriye dönük teste hazır" kriterlerini geçiyor.

### Faz 3 · İleriye dönük paper

- En fazla 3 aday aynı anda; yeni çekirdekle, gerçek zamanlı mumlarla.
- Şu an testte: EXP-023 (EXP-022 kuralı; "hazır" kriterlerini geçmeden, istisna olarak; 2027-06-02'ye
  kadar) ve EXP-093 (EXP-061 oynaklık katmanı EXP-023 paper'ının günlük getirilerinde; ayrı paper süreci yok,
  karar EXP-023 bittiğinde). 2026-12-20'den beri EXP-095 (EXP-094'ün model + trend adayı, aylık yeniden oynatma;
  karar 2027 Temmuz başında).
- Başlarken backtest'ten beklenen dağılım kaydedilir (işlem başına R, aylık işlem sayısı, en kötü düşüş).
- Haftalık rapor: gerçekleşen sonuç beklentinin neresinde (Y-5).
- Süre: en az 6-8 hafta **ve** en az 30 kapanan işlem; hangisi daha geç dolarsa.

**Kapı:** Protokoldeki ileriye dönük test kriteri.

### Faz 4 · Canlı altyapı (Faz 2-3 ile paralel yürür)

| No | İş | Bulgu | Efor |
|---|---|---|---|
| F4-1 | Spot mu vadeli mi: adayın yönüne göre karar (sadece long → spot) | K-1 | — |
| F4-2 | Binance aracı: emir gönderme, **borsa tarafında koruyucu stop**, yeniden başlatmada mutabakat, kullanıcı veri akışı, saat senkronu, adım/fiyat yuvarlama, benzersiz emir kimliği | K-1, K-2, O-6 | L |
| F4-3 | API anahtarı: sadece işlem izni, çekme kapalı, IP kısıtlı; şifreli saklama | K-3 | M |
| F4-4 | Bağımsız risk bekçisi: günlük zarar limiti, toplam açık risk sınırı, tek tuşla her şeyi kapat, veri bayatlık koruması, düşüş zarfı aşılınca otomatik durdurma | — | M |
| F4-5 | SQLite işlem defteri (silinmeyen emir, dolum, pozisyon, sermaye kayıtları) | O-3 | M |
| F4-6 | Telegram uyarıları ve günlük özet | Y-6 | M |
| F4-7 | Çalışma ortamı: VPS (Linux + systemd) ya da en azından uyku kapalı ve kesintisiz güç kaynağı | K-2 | M |
| F4-8 | Testnet'te 2 hafta: interneti kes, süreci öldür, yeniden başlat; pozisyon ve stop doğru kalıyor mu | — | M |

**Kapı:** F4-8'deki senaryoların hepsi geçiyor.

### Faz 5 · Küçük canlı

- Borsanın izin verdiği en küçük pozisyon büyüklüğüyle. Amaç kazanç değil **ölçüm**: gerçek kayma,
  komisyon, dolum gecikmesi, paper ile fark.
- Süre: 4-8 hafta.

**Kapı:** Canlı sonuç paper/backtest beklenti aralığında, operasyonel hata yok.

### Faz 6 · Sadeleşme ve ölçek

- Diğer stratejileri, paper portföyleri ve araştırma script'lerini git etiketiyle arşivle
  (`arsiv-<tarih>`); çalışan sistemde tek strateji kalsın.
- Büyütme kademeli ve kurallı: sadece sonuçlar beklenti aralığındaysa; düşüş zarfı aşılırsa otomatik küçült
  ya da durdur. Büyütme miktarı senin kararın.

---

## 4. Hedef mimari (canlı, tek strateji)

```
             Binance (mum akışı, kullanıcı veri akışı, emirler)
                 │                     ▲
                 ▼                     │
        ┌─────────────────┐   ┌──────────────────┐
        │ Veri katmanı    │   │ Binance aracı     │  borsa tarafı stop, mutabakat,
        │ mumlar, bayatlık│   │ (spot ya da fapi) │  saat senkronu, yuvarlama
        └────────┬────────┘   └─────────▲────────┘
                 ▼                      │
        ┌─────────────────┐   ┌─────────┴────────┐   ┌──────────────────┐
        │ Strateji        │──►│ Yürütme çekirdeği │◄──│ Risk bekçisi     │
        │ (saf fonksiyon: │   │ büyüklük, SL/TP,  │   │ günlük limit,     │
        │ mumlar→sinyal)  │   │ maliyet modeli    │   │ kill switch,      │
        └─────────────────┘   └─────────┬────────┘   │ düşüş zarfı       │
                                        ▼            └──────────────────┘
                              ┌──────────────────┐   ┌──────────────────┐
                              │ İşlem defteri     │──►│ Uyarılar ve rapor │
                              │ (SQLite)          │   │ (Telegram, web)   │
                              └──────────────────┘   └──────────────────┘
```

Aynı strateji ve yürütme çekirdeği; backtest'te "simüle aracı", paper'da "paper aracı", canlıda
"Binance aracı" ile çalışır. Böylece canlıda görülen fark sadece gerçek piyasa koşullarından gelir.

---

## 5. Canlıya geçiş kontrol listesi

Hepsi işaretlenmeden canlı moda geçilmez.

- [ ] Aday, protokoldeki görülmemiş veri ve ileriye dönük test kriterlerini geçti; deney kaydında belgeli.
- [ ] Spot/vadeli kararı verildi; strateji canlıda gerçekten yapılabilecek işlemler üretiyor.
- [ ] Backend 2 hafta çökmesiz çalıştı.
- [ ] Koruyucu stop borsada duruyor; uygulama kapatıldığında da pozisyon korunuyor (testnet'te denendi).
- [ ] Yeniden başlatmada açık emir ve pozisyonlar borsadan okunup doğru eşleşiyor.
- [ ] API anahtarı: çekme izni kapalı, IP kısıtlı, kodda ya da logda görünmüyor.
- [ ] Günlük zarar limiti ve tek tuşla kapatma çalışıyor (testnet'te denendi).
- [ ] Telegram uyarıları geliyor: açılış, kapanış, hata, risk limiti, veri kesintisi.
- [ ] İşlem defteri silinmiyor ve yedekleniyor.
- [ ] İlk canlı dönemin süresi, pozisyon büyüklüğü ve durdurma kriteri önceden yazıldı.
