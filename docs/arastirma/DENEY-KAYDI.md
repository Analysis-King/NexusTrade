# Deney Kaydı

Şimdiye kadar denenen her şey ve sonucu. Yeni deney eklemeden önce
[03-ARASTIRMA-PROTOKOLU.md](../03-ARASTIRMA-PROTOKOLU.md)'yu oku; şablon orada. Yeni deneylerin sonuç
tablosu `scripts/experiment_report.cjs` ile üretilir (F1-4); raporun ilk bölümü şablonun alanlarıyla aynı.
Raporun her çalıştırması otomatik olarak [CALISTIRMALAR.md](CALISTIRMALAR.md)'ye yazılır (F1-5): holdout'a
kaç kez bakıldığı ve denenen varyant sayısı oradan hesaplanır. Bu dosyaya deney başına, karar verildiğinde
elle yazılır.

Aşağıdaki kayıtlar 2026-11-26'da `data/` altındaki 555 rapordan ve paper sonuçlarından geriye dönük derlendi
(EXP-011 ile EXP-018 arası F0-7 kapsamında eklendi). "Denenen varyant sayısı" çoğunda kayıtlı değil; bu yüzden
sonuçlarına ekstra şüpheyle bakılmalı.

**Raporlardaki "Avg Daily %" hakkında:** Çoğu tarama sembol başına ayrı hesap simüle ediyor. "Pozitif
X/Y" sembol veya pencere sayısıdır; hesabı sıfırlanan semboller ("null") ortalamaya girmez, yani ortalama
olduğundan iyi görünür.

## Bu kayıttan çıkan üç ders

1. **Az pencere, büyük umut; çok pencere, sıfır.** Birçok aile 4-7 pencerede günlük %0.3-1.3 gösterdi;
   aynı aile 15-20 pencerede ya da temizlenmiş sembol evreninde sıfıra yakın çıktı (EXP-013, EXP-014).
2. **Backtest'i paper'dan ayıran şey bir replay hatasıydı (2026-11-27'de bulundu).** Harmonik Portföy
   backtest'te 5 pencerede günlük %0.84-1.59 ve %27-32 kazanma oranı gösterdi; paper testte kazanma oranı
   %11.7, sonuç −%46.6 (EXP-016 → EXP-005). Portföy replay'i giriş mumunda kapanan işlemleri (işlemlerin
   yarısı, neredeyse hepsi stop) sonucu önceden biliyormuş gibi atıyordu. Düzeltilince aynı veriden
   günlük −%3.9 ile −%6.1 çıkıyor. Ders: sonucu bir işlemin geleceğine bakan her filtre, ne kadar masum
   görünürse görünsün, geleceği görmedir. Yeni çekirdekte (F1-1) bunun için test yazılmalı.
3. **Bitmemiş tek umut verici iş:** risk filtreli iç içe seçici (EXP-013c), 14 kör pencerenin 13'ünde
   pozitif. Hiç ileriye dönük test edilmedi.

## Özet

| No | Ad | Tür | Tarih | Sonuç | Durum |
|---|---|---|---|---|---|
| EXP-001 | Haziran strateji taraması (20+ aile) | Backtest | 2026-06 | En iyi adaylar günlük %0.12-0.42; çoğu sembolde genelleşmiyor | Geçti (3 aday) |
| EXP-002 | Adaptif strateji seçici | Backtest | 2026-06 | Kör holdout'ta günlük −%0.12 ile −%0.40 | Kaldı |
| EXP-003 | Adaptif rejim yönlendirici | Backtest | 2026-06 | 20 profilden 0-2'si kârlı | Kaldı |
| EXP-004 | Haziran adaylarının ileriye dönük testi | Paper | 2026-06 → 07-02 | Her aday 1 işlem yaptı, test bırakıldı; tek işlemin sebebi paper bottaki bekleme sayacı hatası | Yarım kaldı |
| EXP-005 | Harmonik Portföy (12x) | Paper portföy | 2026-07-19 → | 249 işlem, kazanma %11.7, **−%46.6** | Kaldı; dayandığı backtest geçersiz (EXP-016) |
| EXP-006 | Harmonik QualityTarget 4x / 10x | Paper portföy | 2026-07-19 → | 123 işlem, kazanma %10.6, **−%42.8 / −%94.8** | Kaldı; dayandığı backtest geçersiz (EXP-016) |
| EXP-007 | Harmonik Tarayıcı V2 | Paper portföy | 2026-07-08 → | 183 işlem, kazanma %18.6, **−%16.2** | Kaldı |
| EXP-008 | Harmonik Tarayıcı V2 HTF Onay | Paper portföy | 2026-07-21 → | 8 işlem, kazanma %37.5, +%0.8 | Karar verilemez; EXP-020'de kaldı |
| EXP-009 | Harmonik bot (filtresiz) | Paper bot | 2026-05-31 → 11-25 | 93 işlem, kazanma %47.3, **−220 $ / 1000 $** | Kaldı |
| EXP-010 | qwm3 / qwm5 (QM-Wolfe) | Paper bot | 2026-06-02 → | qwm3: kapanan işlem yok; qwm5: −61 $ / 1000 $ | Hipotez yok |
| EXP-011 | Orphan Market Reader | Backtest | 2026-05-21 → 06-18 | Tek sembolde %0.75-1.08/gün (17 işlem); 50 sembolde ~%0.03/gün | Kaldı |
| EXP-012 | MOST, QM/Wolfe, çoklu strateji 50 sembol | Backtest | 2026-06-13 → 06-14 | Hiçbir varyant 50 sembolde ortalama %0.1/gün'ü geçmedi | Kaldı |
| EXP-013 | Kesitsel momentum, fonlama, iç içe seçiciler | Backtest | 2026-06-14 → 06-25 | Momentum ve fonlama dağıldı; risk filtreli seçicinin 13/14'ü pencere örtüşmesinden (2026-12-01) | Kaldı; seçici geçersiz |
| EXP-014 | Vadeli Orphan, kaldıraç taraması | Backtest | 2026-06-18 | Kaldıraç arttıkça ortalama kötüleşti | Kaldı |
| EXP-015 | İnternet stratejileri, universal alpha, edge miner | Backtest | 2026-06-25 → 06-26 | Hepsi günlük −%0.22 ile +%0.0 arası | Kaldı |
| EXP-016 | Harmonik çıkış optimizasyonu ve portföy adayı | Backtest | 2026-06-26 → 06-28 | ~209 varyant; portföy adayı 5 pencerede %0.84-1.59/gün; replay hatası düzeltilince −%3.9 ile −%6.1/gün | **Geçersiz** (replay hatası) |
| EXP-017 | Harmonik V2 taramaları (matris, ABCD, çıkış) | Backtest | 2026-07-05 → 07-07 | 50 sembolde hiçbir periyot/süre ortalamada pozitif değil (1h 1 yıl −%19) | Kaldı |
| EXP-018 | Harmonik dayanıklılık araması ve Yengeç nihai test | Backtest | 2026-07-08 | Train ve test'te PF>1 kalan 2 bearish pattern seçildi (test'te 46 ve 21 işlem) | Paper'da kaldı (EXP-007) |
| EXP-019 | Haziran adaylarının görülmemiş veride testi (a: DEMA long TRX, b: Donchian EMA-eğim ZEC, c: Donchian kırılım ZEC) | Backtest (deney raporu) | 2026-11-29 | Holdout'ta ort. R +0,16 ile +0,29 ama PF 1,10-1,17 (eşik 1,4); işlem sayısı da yetersiz | Kaldı |
| EXP-020 | Tarayıcı V2 HTF Onay'ın görülmemiş veride testi (380 sembol, Yengeç + 3 Basamak bearish, üst periyot onayı) | Backtest (deney raporu, portföy) | 2026-11-30 | Holdout'ta 100 işlem, ort. R −0,37, PF 0,54; maliyetsiz de negatif | Kaldı; kapatıldı |
| EXP-021 | Günlük trend, sadece long, 2018 sonunun en likit 10 coini (spot) | Backtest (deney raporu, portföy) | 2026-12-01 | Holdout'ta 110 işlem, ort. R +0,03, PF 0,89; pozitif pencere %47 | Kaldı |
| EXP-022 | 4h kanal kırılımı (turtle), long ve short, 2026-06-19'un en likit 30 vadelisi | Backtest (deney raporu, portföy) | 2026-12-02 | Holdout'ta 152 işlem, ort. R +0,62, PF 2,11; kârın %77'si veri sonunda açık short'lardan (kapananlarda +0,37R, PF 1,26) | Kaldı |
| EXP-023 | EXP-022 kuralının ileriye dönük paper testi, ayar değişmeden, 28 vadeli | Paper (çok sembollü paper portföy) | 2026-12-02 → | Paper 2026-12-02 04:35 UTC'de açıldı; ara kontrol en erken 2027-01-13, son karar 2027-06-02; 2026-12-16'da 6 kapanan (hepsi stop, −44 USDT), 23 açık, düşüş %9,2, bağımsız model birebir | İleriye dönük testte |
| EXP-024 | Sert hareketten sonra geri dönüş, iki yönlü, 4h, 58 vadeli | Backtest (deney raporu, portföy) | 2026-12-02 | Holdout'ta 125 işlem, ort. R +0,05, PF 1,01 (HOME çıkarılınca eksi); short'lar üç dönemde de eksi ya da başabaş | Kaldı |
| EXP-025 | Çöküşten sonra alış (EXP-024'ün long tarafı), 4h, 2020-07 → 2024-06, o günün likit vadelileri | Backtest (deney raporu, portföy, 5 blok) | 2026-12-03 | 1165 işlem, ort. R −0,10, PF 0,84, BTC'ye göre −%1,5; piyasa çapında çöküş günlerinde −0,13R; 2022'de −%16,8 | Kaldı, kapatıldı |
| EXP-026 | Listeleme sonrası düşüş (short), yeni USDT vadeliler, 1d, 2020-07 → 2023-05 listelemeleri | Backtest (deney raporu, portföy) | 2026-12-03 | 155 işlem, ort. R +0,11, PF 1,26; eski coin sepetine göre +%8,2; düşüş %25,5, pozitif pencere %52; 2023-06 → 2024-05 listelemelerinde (bilgi) −0,06R | Kaldı |
| EXP-027 | Delta-nötr fonlama (vadeli short + aynı adette spot long), 1d, 2020-07 → 2024-06, o günün likit vadelileri | Backtest (deney raporu, portföy, 5 blok, iki bacak) | 2026-12-03 | 265 çift; fonlama +415, komisyon 58, fiyat bacakları −6 USDT; bileşik +%38,8 (yıllık +%8,6, 1x), düşüş ≤ %0,24; 2022'de 4 çift, −%0,04 | Kaldı |
| EXP-028 | Turtle (EXP-022 kuralı aynen), 4h, risk bazlı büyüklük, 2020-07 → 2024-06, o günün likit vadelileri | Backtest (deney raporu, portföy, 5 blok) | 2026-12-03 | 3242 işlem, ort. R +0,41, PF 1,23; bileşik +%2258 (günde %0,22), ama bloklarda düşüş %40-79; 497 likidasyon | Kaldı |
| EXP-029 | Turtle + aynı anda en fazla 10 pozisyon, 4h, 2018-01 → 2020-06, spot fiyatları, o günün spot listesi | Backtest (deney raporu, portföy, 5 blok) | 2026-12-03 | 326 işlem, ort. R +0,60, PF 2,36; beş bloğun hepsi artı, bileşik +%346 (günde %0,16), düşüş ≤ %30,6 | Sağlam ama hedefin altında |
| EXP-030 | Sert yükselişten sonra aynı yönde long (24 saatte +%20), 4h, 2020-07 → 2024-06, o günün likit vadelileri | Backtest (deney raporu, portföy, 5 blok) | 2026-12-03 | 1656 işlem, ort. R +0,07, PF 1,08; sadece 2021 artı (+%109), BTC'ye göre −335 puan, düşüş %59 | Kaldı (ileri götürülmedi) |
| EXP-031 | Turtle + klasik ekleme (pyramiding), aynı anda en fazla 10 birim, 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli | Backtest (deney raporu, portföy, 2 × 5 blok + kontrol) | 2026-12-03 | A (2018-2020): 227 işlem, bileşik +%449 (günde %0,19), düşüş %35,5; B (2020-2024): ort. R −0,18, günde %0,08; aynı veride eklemesiz kontrol günde %0,13. Ekleme getiri / düşüş oranını iyileştirmedi | Kaldı, kapatıldı |
| EXP-032 | Turtle + trend filtresi (50 günlük EMA 100 günlüğün üstündeyse sadece long, altındaysa sadece short), 10 pozisyon, 4h, iki dönem | Backtest (deney raporu, portföy, 2 × 5 blok + kontrol) | 2026-12-03 | A (2018-2020): 203 işlem, günde %0,10, düşüş ≤ %19,8; B (2020-2024): 580 işlem, günde %0,11, düşüş %36,6. Aynı pencereyle filtresiz kontrole göre oran bir dönemde iyileşti, ötekinde kötüleşti | Kaldı |
| EXP-033 | Turtle ALT/BTC paritelerinde (göreli trend: altcoin long + BTC short ya da tersi), 10 pozisyon, 4h, iki dönem, iki bacak maliyeti | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-03 | A (2018-2020): 456 işlem, ort. R +0,16, günde %0,07, düşüş ≤ %25,2; B (2020-2024): 740 işlem, ort. R +0,18, günde %0,06, düşüş %37,0. Getiri / düşüş oranı USDT turtle'ının yarısı | Kaldı |
| EXP-034 | Turtle + aday puanı (yer azken aynı mumdaki kırılımlardan son 20 günde N cinsinden en çok gideni seç), 10 pozisyon, 4h, iki dönem | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-03 | A (2018-2020): 328 işlem, günde %0,14, düşüş ≤ %30,4 (EXP-029: %0,16 / %30,6); B (2020-2024): 764 işlem, günde %0,10, düşüş %52,5 (C: %0,13 / %41,1). Puanla seçim oranı iki dönemde de düşürdü | Kaldı |
| EXP-035 | Trend yönünde kısa geri çekilme (Connors RSI(2): 200 günlük ortalamanın üstünde RSI(2) < 10 long, altında > 90 short; 5 günlük ortalamada çıkış), 1d, 10 pozisyon, iki dönem | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-03 | A (2018-2020): 643 işlem, ort. R −0,06, bileşik −%32,9; B (2020-2024): 1922 işlem, ort. R −0,01, bileşik −%20,5. İki yönde de kenar yok | Kaldı, kapatıldı |
| EXP-036 | Turtle üç hızda (10/5, 20/10, 55/20 günlük kanal) ayrı alt portföyler, sermaye üçe bölünmüş, her biri 10 pozisyon, 4h, iki dönem | Backtest (deney raporu, portföy, 2 × 5 blok × 2 yeni hız + kontroller) | 2026-12-03 | A (2018-2020): günde %0,141, düşüş ≤ %21,7, oran 0,0065 (20/10: 0,0054); B (2020-2024): günde %0,148, düşüş %44,2, oran 0,0033 (C: 0,0031). Birleşim düşüşü azaltıyor ama oran A'da 1,21, B'de 1,09 kat; rapor aracında blok sonu hatası bulundu ve düzeltildi | Kaldı |
| EXP-037 | Turtle + fonlama kalabalık filtresi (son 3 günün yıllık fonlaması ≥ %50 ise long kırılım, ≤ −%50 ise short kırılım alınmaz), 10 pozisyon, 4h, 2020-07 → 2024-06 vadeli | Backtest (deney raporu, portföy, 5 blok + düzeltilmiş araçla kontrol) | 2026-12-03 | 743 işlem, günde %0,118, düşüş ≤ %37,1, oran 0,0032 (C′: %0,119 / %41,1 / 0,0029; 1,10 kat). Filtrenin attığı long'lar ort. +0,75R (kontrolün ortalamasından iyi): kalabalık long kırılımlar kötü değil | Kaldı, kapatıldı |
| EXP-038 | Turtle günlük mumda (kuralların yazıldığı hâli: 20 / 10 gün, stop 2N, sinyal günlük kapanışta), 10 pozisyon, iki dönem | Backtest (deney raporu, portföy, 2 × 5 blok + düzeltilmiş araçla 4h kontrol) | 2026-12-04 | A (2018-2020): 274 işlem, günde %0,098, düşüş ≤ %29,8, oran 0,0033 (4h A′: %0,164 / %30,6 / 0,0053); B (2020-2024): 625 işlem, günde %0,121, düşüş %38,4, oran 0,0032 (C′: 0,0029). 4h ile pencere korelasyonu 0,95-0,96 | Kaldı |
| EXP-039 | Turtle + hacim teyidi (kırılım ancak son 24 saatin hacmi önceki 20 günün ortalama günlük hacminin 1,5 katıysa alınır), 10 pozisyon, 4h, iki dönem | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-04 | A (2018-2020): 268 işlem, ort. R +0,52, günde %0,117, düşüş ≤ %29,6, oran 0,0040 (A′: 0,0053; 0,74 kat); B (2020-2024): 699 işlem, ort. R +0,50, günde %0,149, düşüş %37,2, oran 0,0040 (C′: 0,0029; 1,38 kat, artışın hepsi 2021'den) | Kaldı |
| EXP-040 | Turtle + turtle'ın para yönetimi kuralı (portföy zirvesinden her %10 düşüşte işlem riski %20 azalır), 10 pozisyon, 4h, iki dönem | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-04 | İşlemler kontrolle birebir aynı (sadece büyüklük). A (2018-2020): günde %0,145, düşüş ≤ %25,9, oran 0,0056 (A′: %0,164 / %30,6 / 0,0053; 1,04 kat); B (2020-2024): günde %0,101, düşüş %36,7, oran 0,0028 (C′: %0,119 / %41,1 / 0,0029; 0,95 kat) | Kaldı |
| EXP-041 | Turtle + yön sınırı (aynı yönde en fazla 6 pozisyon; turtle'ın yakın ilişkili piyasalarda birim sınırı), 10 pozisyon, 4h, iki dönem | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-04 | A (2018-2020): 271 işlem, günde %0,118, düşüş ≤ %23,1, oran 0,0051 (A′: 0,0053; 0,96 kat; 9/10); B (2020-2024): 610 işlem, günde %0,102, düşüş %36,7, oran 0,0028 (C′: 0,0029; 0,96 kat; 5/10). Sınırın attığı işlemler ortalamadan iyi; düşüş ve getiri birlikte iniyor | Kaldı |
| EXP-042 | Turtle aynı toplam riskle daha çok pozisyon (20 pozisyon × %0,5 risk; kontrol 10 × %1), 4h, iki dönem | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-04 | A (2018-2020): 500 işlem, günde %0,143, düşüş ≤ %19,7, oran 0,0073 (A′: 0,0053; 1,36 kat, ama ilk bloklarda sembol az, açık risk kontrolün yarısı); B (2020-2024): 1401 işlem, günde %0,112, düşüş %36,7, oran 0,0031 (C′: 0,0029; 1,06 kat, açık risk eşit) | Kaldı |
| EXP-043 | Turtle soup: başarısız kanal kırılımını ters yönde almak (Raschke), 10 pozisyon, 4h, iki dönem; turtle ile eşit sermayeli birleşim | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-04 | A (2018-2020): 645 işlem, ort. R −0,33, günde −%0,19; B (2020-2024): 2719 işlem, ort. R −0,18, günde −%0,30; ikisinde de 0/10. İşlemlerin üçte ikisi stopla kapanıyor. Turtle ile korelasyon negatif (−0,40 / −0,31) ama birleşimin oranı turtle'ın 0,29 ve 0,03 katı | Kaldı, kapatıldı |
| EXP-044 | Pozisyonlanma aşırılıkları (açık pozisyon, long/short oranları, taker oranı; Binance arşivi): 2022'de ölçüm ve seçim, 2023 → 2024-06'da portföy testi, 10 pozisyon, 4h; turtle ile eşit sermayeli birleşim | Ölçüm + backtest (deney raporu, portföy, 2 blok) | 2026-12-04 | 1. aşamada (2022, 75 sembol) uygun özellik çıkmadı: gla ve tkr'de S'nin işareti yarılar arasında değişiyor, oi1d'de |S| 0,86 < 1 (etki yalnızca ilk yarıda), büyük hesap metrikleri (tta, ttp) arşivde 2022'nin çoğunda boş (kapsam %2). 2. aşama çalışmadı | Kaldı, kapatıldı |
| EXP-045 | Büyük hesapların pozisyonlanması (büyük hesap oranları ve perakendeyle farkı; Binance arşivi): 2023-H1'de ölçüm ve seçim, 2023-07 → 2024-06'da portföy testi, 10 pozisyon, 4h; turtle ile eşit sermayeli birleşim | Ölçüm + backtest (deney raporu, portföy, 2 blok) | 2026-12-04 | 1. aşamada (2023-H1, 73 sembol) uygun özellik çıkmadı: üçünde de S'nin işareti iki çeyrekte aynı ama |S| 1 puanın altında (büyük hesapların hesap oranı 0,96, perakendeyle fark 0,56, pozisyon oranı 0,24). 2. aşama çalışmadı. Pozisyonlanma ailesi (EXP-044, 045) kapandı | Kaldı, kapatıldı |
| EXP-046 | Piyasa yönünden arındırılmış sembol arası momentum, haftalık (pazartesi: son 14 günde piyasaya göre en güçlü 5 sembol long, en zayıf 5 short), 4h, 2020-07 → 2024-06, o günün likit vadelileri; turtle ile eşit sermayeli birleşim | Backtest (deney raporu, portföy, 5 blok) | 2026-12-04 | 2010 işlem, ort. R +0,032, PF 1,16; bileşik +%83,9 (günde %0,042), en büyük blok düşüşü %14,2, oran 0,0030 (C′ 0,0029); long R +0,082, short −0,015; 6/10. Birleşimin oranı 0,0028 (turtle'ın 0,96 katı; eşik 1,2), korelasyon 0,22 | Kaldı |
| EXP-047 | Sembol arası fonlama, haftalık (pazartesi: son 7 günün fonlaması evren medyanının en çok altında olan 5 sembol long, en çok üstünde olan 5 short; taşıma + kalabalığın tersi), 4h, 2020-07 → 2024-06, o günün likit vadelileri; turtle ile eşit sermayeli birleşim | Backtest (deney raporu, portföy, 5 blok) | 2026-12-04 | 1955 işlem, ort. R +0,023, PF 1,10; bileşik +%53,0 (günde %0,029), en büyük blok düşüşü %13,8, oran 0,0021 (C′ 0,0029); alınan fonlama +324 USDT ama short'lar fiyatta −332; 6/10. Birleşim 1,00 kat, korelasyon 0,38. Haftalık kesitsel aile (EXP-046, 047) bırakıldı | Kaldı |
| EXP-048 | Harmonik formasyonlar (16 formasyon, 1h), 12 yeni çıkış/giriş ayarı (stop hedef mesafesinin 0,5 / 1,0'ı ya da X noktası; hedef 1 / 2; anında / teyitli giriş): 2026-08 → 2026-11 tarama, 50 vadeli; aday çıkarsa 2023 → 2024-04'te doğrulama | Backtest (deney raporu, portföy, 12 ayar) | 2026-12-04 | Hiçbir ayar aday olmadı: ortalama R −0,10 ile −0,58, PF 0,65-0,87, 4 ayda −%37 ile −%100. Maliyetsiz ortalama R −0,13 ile +0,04 (formasyonların brüt kenarı sıfıra yakın, komisyon ve kayma işlem başına 0,07-0,54R). Doğrulama çalışmadı | Kaldı, kapatıldı |
| EXP-049 | BTC'nin saatlik hareketinin altcoinlere gecikmeli yansıması (büyük BTC saatinde aynı saatte geride kalan altcoinleri BTC yönünde 1-4 saat tutmak; doğrudan ya da BTC'ye karşı korumalı), 1h, iki aşama: 2022'de ölçüm ve seçim, 2023 → 2024-06'da tekrar; o günün likit vadelileri | Ölçüm (olay çalışması, 12 ayar) | 2026-12-04 | Hiçbir ayar seçim kuralını geçmedi: geride kalanların brüt hareketi 1-25 bps, maliyet doğrudan 24, korumalı ~57 bps; net ×1,5 −11 ile −86 bps. Geride kalanlar önde gidenlerden ~9-21 bps fazla gidiyor (açığın %4-18'i); altcoinler beklenen tepkinin %91-100'ünü aynı saatte veriyor, ortalama gecikmeli beta ~0. 2. aşama çalışmadı | Kaldı, kapatıldı |
| EXP-050 | Çift ticareti (uzaklık yöntemi): her ay son 30 / 60 günde birlikte en yakın hareket eden 20 vadeli çifti; fark 2 / 2,5 standart sapma açılınca düşüğü long, yükseği short, kesişince ya da ay sonunda çıkış; 4h, iki aşama: 2022'de ölçüm ve seçim, 2023 → 2024-06'da tekrar; o günün likit vadelileri | Ölçüm (işlem simülasyonu, 4 ayar) | 2026-12-04 | Hiçbir ayar seçim kuralını geçmedi. 30 günlük oluşum eksi (net ×1,5 −40 / −32 bps). 60 günlük artı (+70 / +83 bps, 12 ayın 10 / 9'u artı, yılda taahhüt getirisi +%19,5 / +%18,6), ama t 1,09 / 1,13 (eşik 2,5): işlem getirileri çok dağınık (std ~1300 bps, tek işlemde −%145). Kesişmeyle kapananlar +700-990 bps, ay sonuna kalanlar −680 ile −1005. 2. aşama çalışmadı | Kaldı, kapatıldı |
| EXP-051 | Günde %5'ten fazla yükselen günlerin ortak özellikleri (kullanıcının isteği): 198 gösterge bir önceki kapanışta; yükseliş ve düşüş (−%5) günleriyle bütün günlerin karşılaştırması, 2020-07 → 2022 keşif, 2023 → 2024-06 teyit; birleşik skorla her gün en iyi 10 coin, açılışta al kapanışta sat | Ölçüm (gösterge taraması + lojistik model + sepet) | 2026-12-04 | Yükseliş günlerinden önce en çok farklı olan 20 göstergenin hepsi oynaklık göstergesi (ATR, önceki günün aralığı, Bollinger genişliği, yakın geçmişte %5'lik gün sayısı, genç coin) ve aynı fark düşüş günlerinden önce de var. Model büyük günü teyitte AUC 0,64-0,67 ile tanıyor ama yönünü tanıyamıyor (0,53; keşifte 0,69). En iyi 10 sepeti teyitte günde net ×1,5 −27 bps, evrene göre −5 bps; en kötü 10 ile aynı | Kaldı |
| EXP-052 | Günlük kesitsel kısa vadeli geri dönüş, piyasa yönünden bağımsız: her gün son 1 / 3 günde en çok düşen 5 / 10 vadeli long, en çok yükselen 5 / 10 short, açılışta gir kapanışta çık; iki aşama: 2020-07 → 2022'de seçim, 2023 → 2024-06'da tekrar; o günün likit vadelileri | Ölçüm (işlem simülasyonu, 4 ayar) | 2026-12-04 | Hiçbir ayar geçmedi: brüt fark günde −22 ile +7 bps (t −1,24 ile 0,61), maliyet ×1,5 sonrası −66 ile −94 bps. Dünün kazananları ertesi gün evrene göre ~15 bps geri veriyor ama kaybedenler düşmeye devam ediyor; 3 günlük bakışta işaret momentum yönünde. 2. aşama çalışmadı | Kaldı, kapatıldı |
| EXP-053 | Yıllık kırılım turtle'ı: günlük kapanış son 365 günün en yükseğini aşınca long, en düşüğünün altına inince short; 55 günlük ters kanalda çıkış, stop 2N; 10 pozisyon, günlük mum, iki dönem (A 2018-07 → 2020-06 spot, B 2021 → 2024-06 vadeli); sembol en az 440 günlük veriden sonra işlem açar | Backtest (deney raporu, portföy, 2 × 4 blok) | 2026-12-04 | A: 28 işlem, ort. R −0,13, bileşik −%4,4 (günde −%0,006); B: 150 işlem, ort. R −0,08, bileşik −%16,7 (günde −%0,014), 2021'de −%25 ve düşüş %46. Kırılımların %68-73'ü 2N stopla dönüyor; B'de maliyet öncesi sonuç ~0. 4h kontrolle pencere korelasyonu 0,18 / 0,08 | Kaldı, kapatıldı |
| EXP-054 | Genç coin turtle'ı: günlük turtle (20 / 10 gün, stop 2N) yalnız coin o piyasada 365 günden gençken giriş alır, çıkış her yaşta; 10 pozisyon, günlük mum, iki dönem (A 2018-2020 spot, B 2020-07 → 2024-06 vadeli); bilgi için tamamlayıcısı (yalnız 365 gün ve üstü) | Backtest (deney raporu, portföy, 2 × 5 blok + tamamlayıcı) | 2026-12-05 | A: 258 işlem, ort. R +0,43, günde %0,095, düşüş %26,9, oran 0,0035 (A′'nün 0,66 katı; tamamlayıcı 0,0047 daha iyi); B: 347 işlem, ort. R +0,63, günde %0,108, düşüş %33,6, oran 0,0032 (C′'nün 1,10 katı, günlük turtle'la aynı; tamamlayıcı 0,0022). İkisinde de 8/10 (K5, K10 kaldı) | Kaldı |
| EXP-055 | Turtle System 1 yazıldığı gibi: günlük turtle (20 / 10 gün, stop 2N) + son kırılım filtresi (alınsın alınmasın son kırılım kazandıysa yeni 20 günlük kırılım alınmaz) + 55 günlük kırılım her zaman alınır; 10 pozisyon, günlük mum, iki dönem (A 2018-2020 spot, B 2020-07 → 2024-06 vadeli) | Backtest (deney raporu, portföy, 2 × 5 blok + filtresiz kontrol) | 2026-12-05 | A: 240 işlem, ort. R +0,62, günde %0,130, düşüş %25,0, oran 0,0052 (günlük turtle 0,0033; A′ 0,0053), 9/10 sağlam; B: 604 işlem, ort. R +0,38, günde %0,107, düşüş %38,7, oran 0,0028 (günlük 0,0032; C′ 0,0029), 6/10. Filtre A'da yardım etti, B'de zarar verdi. Filtresiz kontrol EXP-038'le 10 blokta birebir | Kaldı |
| EXP-056 | Düşük oynaklık / betaya karşı bahis, piyasa yönünden bağımsız, haftalık: her pazartesi son 30 günde oynaklığı en düşük 5 / 10 vadeli long, en yüksek 5 / 10 short; dolar ya da beta dengeli; iki aşama: 2020-07 → 2022'de seçim, 2023 → 2024-06'da tekrar; o günün likit vadelileri | Ölçüm (işlem simülasyonu, 4 ayar) | 2026-12-05 | Hiçbir ayar geçmedi: haftalık net ×1,5 −36 ile +65 bps (t −0,30 ile 0,47); 2020H2'de dördü de artı, 2021'de yüksek oynaklıklı coinler öne geçti. Haftalık getiri çok dağınık: bileşik net −%11 ile −%83, düşüş %78-96. Devir haftada ~1 kat. 2. aşama çalışmadı | Kaldı, kapatıldı |
| EXP-057 | Günlük volatilite kırılımı (Larry Williams): gün içinde fiyat açılış + k × dünün aralığını aşınca long (iki yönlü ayarda açılış − k × aralığın altına inince short), gün kapanışında çıkış, stop yok; günde ilk 10 tetik, her biri sermayenin 1/10'u; k 0,5 / 0,8 × yalnız long / iki yön; iki aşama: 2020-07 → 2022'de seçim, 2023 → 2024-06'da tekrar; o günün likit vadelileri | Ölçüm (işlem simülasyonu, 4h mum, 4 ayar) | 2026-12-05 | Hiçbir ayar geçmedi: işlem başına brüt −18 ile +2 bps, günlük net ×1,5 −27 ile −51 bps (t −2,5 ile −4,0), bileşik −%89 ile −%99. Long'ların artısı boğa bloklarında piyasa yönünden (2022'de −70 bps); aşağı kırılımlar gün içinde geri dönüyor (short net ×1,5 işlem başına −100 bps). 2. aşama çalışmadı | Kaldı, kapatıldı |
| EXP-058 | Aşırı fonlamada ters yönde pozisyon: 4 saatin katındaki fonlama anında 8 saate çevrilmiş oran ≤ −eşik ise long (iki yönlü ayarda ≥ eşik ise short), fonlama normale dönünce (long'da ≥ 0, short'ta ≤ %0,01) ya da en geç 7 günde çıkış; en fazla 10 pozisyon, her biri sermayenin 1/10'u; eşik %0,05 / %0,10 × yalnız long / iki yön; iki aşama: 2020-07 → 2022'de seçim, 2023 → 2024-06'da tekrar; o günün likit vadelileri | Ölçüm (işlem simülasyonu, 4h mum, 4 ayar) | 2026-12-05 | Hiçbir ayar geçmedi: dördü de üç blokta artı ama birleşik t 1,30-2,25 (eşik 2,5). Negatif fonlamada long işlem başına net ×1,5 +165 / +301 bps, her blokta BTC'den iyi; ama seyrek (ortalama 1,6-3,1 pozisyon) ve çöken coinlerde ağır (LUNA −%95, 2022'de düşüş %52-58), oran 0,0026. Pozitif uçta short sıfır civarı. 2. aşama çalışmadı | Kaldı, kapatıldı |
| EXP-059 | Negatif fonlamada long + çöküş koruması: EXP-058'in yalnız long kuralı (8 saatlik fonlama ≤ −%0,05 / −%0,10, fonlama ≥ 0 olunca ya da en geç 7 günde çıkış), üstüne girişin %20 altında felaket stopu ve stoptan sonra o sembole 7 gün giriş yok; 1. aşama (2020-07 → 2022, kirli) yalnız iki eşik arasında seçim, temiz sınama 2023 → 2024-06; o günün likit vadelileri | Ölçüm (işlem simülasyonu, 4h mum, 2 ayar) | 2026-12-05 | 1. aşamada ikisi de üç blokta artı (t 2,11 / 2,10), stop düşüşü %58'den %39'a indirdi (oran 0,0026 → 0,0032) ama işlem başına neti de düşürdü (+165 → +113 bps). Seçilen e05_stop temiz dönemde: 2023 günde +18 bps (t 2,03), 2024H1 −7 bps (işlem başına −115); birleşik t 1,57 < 2 | Kaldı, kapatıldı |
| EXP-060 | Turtle (C′, 4h vadeli, 10 × %1) ile negatif fonlamada long'un (EXP-059 e05_stop) eşit sermayeli birleşimi; trend takibi ile çöküşte alış farklı anlarda kaybediyor mu; 2020-07 → 2024-06, günlük çözünürlük | Birleşim (mevcut seriler) | 2026-12-05 | Oran 0,0030 → 0,0037 (1,24 kat, eşik 1,2): günlük korelasyon 0,03. Ama beklenen koruma yok: birinin en kötü 10 gününde diğeri de eksi (−%1,06 ve −%0,72); kazanç ortalama ilişkisizlikten. Günde %0,124, düşüş %33,7; %0,5 için ~4 kat kaldıraç, düşüş ~%136 | Birleşim değer katıyor (yapı taşı adayı, paper değil) |
| EXP-061 | Turtle'a portföy düzeyinde haftalık oynaklık hedefleme: her pazartesi maruziyet = kırp(son 30 günün oynaklığının genişleyen medyanı / son 30 günün oynaklığı, 0,5, 2); iki dönem: 2018-01 → 2020-06 spot (A′) ve 2020-07 → 2024-06 vadeli (C′); bilgi olarak EXP-060 birleşimine | Büyüklük katmanı (mevcut seriler) | 2026-12-05 | Oran A'da 0,0057 → 0,0071 (1,25 kat), B'de 0,0030 → 0,0038 (1,27 kat); A'da düşüşü kesiyor (%28,9 → %19,5), B'de 2022 ve 2024H1'i artıya çeviriyor, 2021'i küçültüyor. Birleşimde 1,20 kat (0,0044) | Taban kuralı tuttu: varsayılan büyüklük katmanı |
| EXP-062 | Haftalık zaman serisi momentumu (TSMOM): her pazartesi bloğun bütün uygun coinlerinde son L günün getirisi artıysa long, eksiyse short; büyüklük coinin 30 günlük oynaklığıyla ters orantılı, toplam risk bütçesi turtle'ın 10 pozisyonuna eşit, brüt ≤ 3; L 28 / 84 gün; üstüne EXP-061 katmanı; iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06) | Ölçüm (günlük mum, 2 ayar) | 2026-12-05 | İkisi de turtle'ın çok altında: ölçekli oran A'da 0,0017 / −0,0001 (turtle 0,0071), B'de 0,0023 / 0,0005 (turtle 0,0038). Stopsuz, hep piyasada olan momentum yatay dönemlerde %35-64 düşüyor; turtle'ın kenarı çıkış yapısında | Kaldı |
| EXP-063 | Turtle'a chandelier çıkışı: pozisyondayken kapanış son 22 günün tepesinin 3N altına inerse (short'ta dibin 3N üstüne çıkarsa) çıkış; kanal çıkışı ve 2N stop aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok + nötr kontrol) | 2026-12-05 | Ölçekli oran A'da 0,0068 (turtle 0,0071; 0,96 kat), B'de 0,0052 (0,0038; 1,37 kat). B'de beş bloğun dördünde getiri artıp düşüş azalıyor (2021: %41 → %27); A'da ölçeksiz küçük kazanç (1,04 kat) oynaklık katmanıyla kayboluyor, 2020H1'in büyük trendinden erken çıkıyor (+%157 → +%104). Kriterler A 9/10, B 8/10. Nötr kontrol ve elle kontrol birebir | Kaldı (B'de güçlü, A'da yok) |
| EXP-064 | Turtle'a sıkışma filtresi: kırılım ancak sinyal günü hariç son 5 günün N'i son 20 günün N'inden büyük değilse alınır (oynaklık genişlemişken gelen kırılım atlanır); çıkış, stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok + nötr kontrol) | 2026-12-05 | Ölçekli oran A'da 0,0075 (turtle 0,0071; 1,06 kat), B'de 0,0038 (0,0038; 1,00 kat). Ölçeksiz A 1,12, B 1,22 kat: filtre işlem kalitesini artırıyor (B'de ort. R +0,33 → +0,41; atılanlar +0,29, yerine girenler +0,42) ama kazanç oynaklık katmanıyla kayboluyor. Kriterler A 9/10, B 8/10. Nötr kontrol ve elle kontrol birebir | Kaldı |
| EXP-065 | Oynaklık katmanının hızlı sürümü: 30 günlük eşit ağırlıklı sapma yerine RiskMetrics EWMA (λ 0,94); H haftalık (pazartesi), G günlük ve 0,25 bantlı; sınırlar 0,5-2; turtle'ın A ve B serileri (EXP-061'in eğrileri); EXP-061 katmanıyla karşılaştırma | Büyüklük katmanı (mevcut seriler, 2 varyant) | 2026-12-05 | İkisi de EXP-061 katmanından kötü: ölçekli oran H A 0,0059 / B 0,0035, G A 0,0064 / B 0,0037 (EXP-061: 0,0071 / 0,0038; 0,83-0,97 kat). Hızlı tahmin w'yi gürültülü oynatıyor; şoka erken tepki kazancı bunu karşılamıyor | Kaldı |
| EXP-066 | Turtle'a piyasa rejimi filtresi: long kırılım ancak piyasa endeksi (bloğun coinlerinin eşit ağırlıklı log endeksi) son 20 günde yükseldiyse, short ancak düştüyse alınır; çıkış, stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok + nötr kontrol) | 2026-12-05 | Ölçekli oran A'da 0,0054 (turtle 0,0071; 0,76 kat), B'de 0,0018 (0,0038; 0,48 kat); ölçeksiz A 0,78, B 0,60 kat. Piyasaya ters kırılımlar kötü değil: A'da atılanlar ort. +1,13R (turtle +0,60), B'de +0,25R (+0,33) ama yerine girenler +0,13R. Kriterler A 9/10, B 6/10. Nötr kontrol ve elle kontrol birebir | Kaldı |
| EXP-067 | EXP-063'ün B'deki sonucunun kesit dışında tekrarı: turtle ve chandelier'li turtle, B'nin 2022, 2023, 2024H1 bloklarında seride hiç kullanılmamış ikinci kademe vadelilerde (blok başında önceki ayın vadeli hacmine göre 81-160. sıralar, spot paritesi olanlar); 4h, 10 pozisyon; karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 3 blok) | 2026-12-05 | Chandelier'in ölçekli oranı 0,0030, turtle'ın 0,0084 (0,36 kat): tekrarlanmadı. Beklenmedik: turtle ikinci kademede birinci kademenin aynı bloklarından çok iyi (ölçekli 0,0084'e 0,0036), ama kâr birkaç işlemde yoğun ve kaldırılmış 11 kontrat veride yok. Elle kontrol birebir | Tekrarlanmadı |
| EXP-068 | Turtle'a zaman stopu: pozisyon 10 gündür açıkken kapanış giriş fiyatının üstünde değilse (short'ta altında değilse) çıkış; giriş, kanal çıkışı, stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0084 (turtle 0,0071; 1,19 kat), B'de 0,0052 (0,0038; 1,37 kat); ölçeksiz A 1,18, B 1,46 kat. Zaman stopuyla kapananlar ort. −0,2R, ama boşalan yerlere girenler iyi (A +0,95R, B +0,65R). A eşiğin hemen altında. Kriterler A 9/10, B 7/10. Elle kontrol birebir | Kaldı (sınırda) |
| EXP-069 | EXP-067'nin sonradan bulgusunun sınaması: turtle daha az likit vadelilerde mi daha iyi? (a) İkinci kademe ile birinci kademe 2022 → 2024H1'de spot fiyatlarıyla (kaldırılmış kontratlar da veride); (b) B'nin beş bloğunda listenin hacimce üst ve alt yarısı ayrı portföyler; 4h, 10 pozisyon, düz turtle; karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 3 + 2 × 5 blok) | 2026-12-05 | (a) İkinci kademe spot fiyatlarıyla ölçekli 0,0027, birinci kademe 0,0034 (0,79 kat): EXP-067'deki üstünlük fiyat kaynağı değişince kayboluyor, kaldırılmış kontratların katkısı küçük (+69 USDT). (b) B listelerinin alt yarısı üst yarıdan iyi (ölçekli 0,0042'ye 0,0027, 1,56 kat; 5 bloğun 3'ünde; alt yarı ölçeksiz 9/10 kriter). Elle kontrol 15 blokta birebir, birinde bir stopun mumu farklı (sermaye aynı) | Kaldı ((a) kaldı) |
| EXP-070 | EXP-068'in zaman stopunun kesit dışında tekrarı: zaman stoplu turtle ile turtle, seride hiç zaman stopuyla çalıştırılmamış ikinci kademe vadelilerde (EXP-067'nin listeleri, 2022 → 2024H1), vadeli ve spot fiyatlarıyla; 4h, 10 pozisyon; karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 3 blok) | 2026-12-05 | Zaman stoplunun ölçekli oranı vadelide 0,0048 (turtle 0,0084; 0,57 kat), spotta 0,0024 (0,0027; 0,89 kat); iki kurulumda da üç bloğun hepsinde turtle'dan kötü. Elle kontrol birebir (spot 2023'te EXP-069'daki stop eşitliği) | Tekrarlanmadı |
| EXP-071 | Turtle'a az likit öncelik: yer azken aynı mumdaki kırılımlardan son 20 günün hacmi (kapanış × hacim) en düşük olan önce alınır; giriş, çıkış, stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0079 (turtle 0,0071; 1,12 kat), B'de 0,0028 (0,0038; 0,76 kat). A'da öncelik daha iyi işlem seçti (eklenenler +0,54R, atılanlar +0,40R), B'de kötü (−0,06R, +0,00R). Kriterler A 9/10, B 6/10. Elle kontrol birebir | Kaldı |
| EXP-072 | Turtle'a kapanışta tetiklenen stop: 2N stop yalnız 4h mum kapanışı stopun ötesindeyse tetiklenir, çıkış o kapanıştan (motorun `stop_trigger_mode=close` seçeneği); giriş, kanal çıkışı, stop seviyesi, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0056 (turtle 0,0071; 0,80 kat), B'de 0,0049 (0,0038; 1,30 kat). B'de stop sayısı 293 → 187, ort. R +0,33 → +0,45; A'da +0,60 → +0,54. Stop çıkışları −1,15R (turtle −1,02R); likidasyon A 2, B 8. Kriterler A 8/10, B 7/10. Elle kontrol birebir | Kaldı |
| EXP-073 | Turtle'a geri çekilmede giriş: kırılım kovalanmaz; kapanış kırılım seviyesinin ±0,5N bandındaysa giriş, uzaktaysa en fazla 3 gün banda dönmesi beklenir; stop seviyenin 1,5N ötesinde; kanal çıkışı ve büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0078 (turtle 0,0071; 1,11 kat), B'de 0,0020 (0,0038; 0,52 kat). A'da geri çekilmede girilenler +0,84R (hemen girilenler +0,51R), B'de fark yok (+0,25 / +0,23R) ve stop 293 → 408. Kriterler A 9/10, B 6/10. Elle kontrol birebir | Kaldı |
| EXP-074 | Turtle'a hafta sonu filtresi: açılışı cumartesi ya da pazar (UTC) olan mumdaki kırılım alınmaz; çıkış, stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0064 (turtle 0,0071; 0,91 kat), B'de 0,0029 (0,0038; 0,77 kat). Turtle'ın hafta sonu sinyalli işlemleri gerçekten zayıf (A +0,48R / hafta içi +0,63R; B −0,02R / +0,42R), ama boşalan yerlere girenler de zayıf (B −0,02R). Kriterler A 9/10, B 6/10. Elle kontrol birebir | Kaldı |
| EXP-075 | Turtle'a short'ta hızlı çıkış: short pozisyon kapanış önceki 5 günün en yükseğini aşınca kapanır (long 10 gün, aynen); giriş, stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0048 (turtle 0,0071; 0,68 kat), B'de 0,0037 (0,0038; 0,98 kat); ölçeksiz A 0,90, B 1,18 kat. Short'lar kısaldı (A 21,5 → 12,8, B 20,1 → 10,1 gün) ama B'de iyileşmedi (+0,06R → −0,01R); A'da büyük düşüş trendleri kısaldı (2020H1 +%157 → +%107). Kriterler A 9/10, B 5/10. Elle kontrol birebir | Kaldı |
| EXP-076 | Üç hızlı turtle'a oynaklık katmanı: 10/5, 20/10, 55/20 günlük turtle'ın eşit sermayeli birleşimi (EXP-036), EXP-061'in haftalık katmanı birleşik eğriye; 4h, alt portföy başına 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar ölçekli oranla | Backtest (deney raporu, portföy, 2 × 2 × 5 blok + mevcut turtle eğrileri) | 2026-12-05 | Birleşimin ölçekli oranı A'da 0,0080 (ölçekli turtle 0,0071; 1,13 kat), B'de 0,0050 (0,0038; 1,33 kat); ölçeksiz A 1,20, B 1,11 kat (EXP-036 ile tutarlı). Katman ve çeşitlenme B'de üst üste biniyor, A'da kısmen. Hızlar arası günlük korelasyon A 0,71-0,83, B 0,47-0,74. Elle kontrol birebir | Kaldı |
| EXP-077 | Turtle'a portföy çöküş çıkışı: portföyün mark değeri son 3 günün en yükseğinden %10 düşünce bütün açık pozisyonlar sonraki açılışta kapanır (motora `--crash-exit-pct` / `--crash-exit-days`); giriş, çıkış, stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0068 (turtle 0,0071; 0,97 kat), B'de 0,0012 (0,0038; 0,33 kat). A'da tetik 5 kez, 2020H1'in düşüşünü kesiyor (%22,7 → %13,2); B'de 17 tetik, 2021'i bozuyor (+%110,5 → +%2,2, düşüş %52,5): çöküşte kapanan kârlı pozisyonların trendi sürüyor (turtle'da +3,4R, çıkışta +2,1R). Kriterler A 9/10, B 6/10. Elle kontrol birebir; motor seçeneği geri alındı | Kaldı |
| EXP-078 | Oynaklık katmanının yavaş sürümü: EXP-061'in haftalık katmanı 30 yerine 60 günlük sapmayla; turtle'ın A ve B günlük serileri (EXP-061) | Eğri üzerinde hesap (yeni çalıştırma yok) | 2026-12-05 | Ölçekli oran A'da 0,0065 (30 günlük katman 0,0071; 0,93 kat), B'de 0,0043 (0,0038; 1,15 kat). B'deki artışın çoğu 2023'ten (+%170 / +%124); A'da 2019H2 ve 2018H1 zayıfladı | Kaldı |
| EXP-079 | Turtle'a rotasyon: yer yokken gelen kırılım, en az 10 gündür açık ve kârda olmayan en eski pozisyonun yerini alır (o pozisyon sonraki açılışta kapanır; motora `--rotate-days`); giriş, çıkış, stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0077 (turtle 0,0071; 1,09 kat), B'de 0,0049 (0,0038; 1,30 kat). Rotasyonla kesilenler ort. −0,2R; yerine girenler A +0,97R, B +0,35R. Kesilenlerin turtle'daki karşılığı A'da +0,68R (toparlanıyorlar), B'de −0,37R. Kriterler A 9/10, B 7/10. Elle kontrol birebir; motor seçeneği geri alındı | Kaldı |
| EXP-080 | Oynaklık katmanının aşağı yönlü sürümü: EXP-061'in haftalık katmanında 30 günlük standart sapma yerine 30 günlük aşağı yarı sapma; turtle'ın A ve B günlük serileri (EXP-061) | Eğri üzerinde hesap (yeni çalıştırma yok) | 2026-12-05 | Ölçekli oran A'da 0,0067 (30 günlük toplam sapmalı katman 0,0071; 0,95 kat), B'de 0,0036 (0,0038; 0,95 kat). B'de 2022'yi eksiye çeviriyor (düşüş %44,3), 2023 ve 2024H1'de önde | Kaldı |
| EXP-081 | Turtle'a başabaş stopu: pozisyondayken kapanış girişin 2N ötesine geçince (~1R kâr) stop bir kez giriş fiyatına çekilir; giriş, kanal çıkışı, ilk stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0076 (turtle 0,0071; 1,08 kat), B'de 0,0041 (0,0038; 1,09 kat). Başabaşla kapananlar ort. ~0R (A 56, B 113 işlem); turtle'daki karşılıkları A'da +1,07R, B'de +0,21R: kesilenlerin çoğu girişe dönüp sonra trende devam ediyor. −0,9R altı kayıplar az azaldı (A 121 → 112, B 296 → 283). Kriterler A 9/10, B 7/10. Elle kontrol birebir | Kaldı |
| EXP-082 | Oynaklık katmanının geniş sınırlı sürümü: EXP-061'in haftalık katmanında kırpma 0,5-2,0 yerine 0,25-4,0; turtle'ın A ve B günlük serileri (EXP-061) | Eğri üzerinde hesap (yeni çalıştırma yok) | 2026-12-05 | Ölçekli oran A'da 0,0073 (0,5-2 sınırlı katman 0,0071; 1,03 kat), B'de 0,0029 (0,0038; 0,78 kat). B'nin iki büyük düşüşü (2020-08 → 11 %43,0, 2021-09 → 10) w'nin 2'nin üstüne çıktığı sakin haftalarda: sakin dönem turtle'ın testere dönemi; alt sınırın açılması A'da az kazandırdı | Kaldı |
| EXP-083 | Turtle 1h mumda: `donchian_turtle_ls` 1.0 aynen (kanallar ve N gün cinsinden: 20 / 10 / 20 gün = 480 / 240 / 480 mum), karar her saat kapanışında; 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0061 (4h turtle 0,0071; 0,86 kat), B'de 0,0037 (0,0038; 0,975 kat). Ölçeksizde EXP-086 gibi ayrışıyor: A 0,0046 (0,82 kat), B 0,0045 (1,52 kat; günde %0,166). Katman B'de düşüşü büyütüyor (2021 %36 → %45, 2022 %37 → %46). 1h girişi ~+30 bps daha iyi fiyattan alıyor, ama eşleşen işlemlerin R'si artmıyor; B'deki kazanç yalnız 1h'nin aldığı işlemlerden (ort. +0,48R, 4h'ninkiler +0,23R). A'da 2020H1'in büyük trendi +%157 → +%52. Kriterler A 9/10, B 7/10. Elle kontrol birebir | Kaldı |
| EXP-084 | Oynaklık katmanına strateji momentumu: EXP-061'in haftalık katmanı aynen, ek olarak pazartesi turtle'ın önceki 30 günlük (ölçeksiz) bileşik getirisi eksiyse w yarıya iner; turtle'ın A ve B günlük serileri (EXP-061) | Eğri üzerinde hesap (yeni çalıştırma yok) | 2026-12-05 | Ölçekli oran A'da 0,0087 (EXP-061 katmanı 0,0071; 1,23 kat), B'de 0,0045 (0,0038; 1,21 kat); düşüş A %12,9, B %29,7 (B'de her blok %35'in altında). Yarılanan hafta A 48 / 131, B 106 / 207. Uyarılar: aynı serilerde beşinci katman tanımı, B eşiğin hemen üstünde, kural B'nin düşüş aralıkları görüldükten sonra seçildi; kesit dışı tekrarı tutmadı (EXP-085: 0,91 / 0,69 kat) | Geçti, kesit dışı tekrarlanmadı; taban EXP-061 katmanı |
| EXP-085 | Momentumlu katmanın (EXP-084) kesit dışı tekrarı: ikinci kademe vadelilerde turtle (2022 → 2024H1; EXP-067'nin raporları vadeli fiyatla, EXP-069'unkiler spot fiyatla), aynı eğrilerde EXP-061 ve EXP-084 katmanı karşılaştırılır | Eğri üzerinde hesap (mevcut raporların model eğrileri; yeni motor çalışması yok) | 2026-12-05 | Kat (momentumlu / EXP-061 katmanı): (a) vadeli fiyat 0,91 (0,0076 / 0,0084), (b) spot fiyat 0,69 (0,0019 / 0,0027). Katman düşüşü az azaltıyor, getiriyi çok kesiyor. EXP-084'ün geçişi şansa yazıldı; taban EXP-061 katmanı. Elle kontrol birebir (b'de bilinen tek işlemlik fark) | Tekrarlanmadı |
| EXP-086 | Turtle'a doruk çıkışı: pozisyon yönünde bir günlük kapanış hareketi 3N'yi geçerse kapanışta çıkış; giriş, kanal çıkışı, stop, büyüklük aynen; 4h, 10 pozisyon, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0056 (turtle 0,0071; 0,80 kat), B'de 0,0043 (0,0038; 1,13 kat). Ölçeksizde ters yönde ayrışıyor: A 0,0045 (turtle 0,0057; 0,79 kat), B 0,0052 (0,0030; 1,74 kat; her blok artı, en büyük düşüş %34,5). Katman B'de oranı düşürüyor (2021 düşüşü %25 → %43). Doruk çıkışı kazananı kesiyor (erken kapananlar ort. A +2,18R / turtle'da +3,35R, B +2,95R / +3,48R); B'deki kazanç boşalan yerlere giren yeni işlemlerden. Kriterler A 9/10, B 8/10. Elle kontrol birebir | Kaldı |
| EXP-087 | Turtle ile delta-nötr fonlama taşımasının aynı sermayede yığılması: B'de turtle'ın EXP-061 katmanlı günlük getirisine EXP-027'nin taşıma getirisi eklenir (spot bacak sermayenin yarısı, vadeli bacaklar ve turtle aynı çapraz marjin cüzdanında); 2020-07 → 2024-06 (A'da vadeli yok) | Eğri üzerinde hesap (mevcut seriler ve raporlar; yeni çalıştırma yok) | 2026-12-05 | Oran (k = 1) 0,0044 (EXP-061 B tabanı 0,0038; 1,17 kat): günde %0,162, düşüş %36,8 (taban %0,139 / %37,0). Taşıma tek başına günde %0,023, turtle'la günlük korelasyon 0,04; getiri ekliyor, düşüşü kısmıyor (turtle'ın düşüşleri taşımanın sıfıra yakın olduğu 2022-2023'te ya da az kattığı aylarda). Portföy marjininde (k = 2, bilgi) 1,34 kat. Kontrol k = 0 birebir | Kaldı |
| EXP-088 | İkili momentum (mutlak + göreli), yalnız long, haftalık: pazartesi piyasa endeksi son 14 günde yükseldiyse piyasaya göre güçlü coinler long (en güçlü 10), stop 3N, hafta sonunda çıkış; 4h, iki dönem (A spot 2018-01 → 2020-06, B vadeli 2020-07 → 2024-06); karar EXP-061 katmanıyla ölçekli oranla | Backtest (deney raporu, portföy, 2 × 5 blok) | 2026-12-05 | Ölçekli oran A'da 0,0021 (turtle 0,0071; 0,30 kat), B'de 0,0012 (0,0038; 0,32 kat); günde %0,03-0,04. Ort. R +0,08 / +0,06, işlem başına kenar maliyetle neredeyse eşit; 2022 ve 2024H1 eksi, A'da 2018H2 ve 2019H2 eksi. Kapı her yükselişte açık, ama haftalık tutuş trendin yalnız başını alıyor; turtle'la günlük korelasyon 0,65-0,69. Kriterler A 5/10, B 6/10 (K6: B'de BTC al-tut'un altında). Elle kontrol birebir | Kaldı |
| EXP-089 | EXP-086'nın sonradan bulgusunun kesit dışı sınaması: doruk çıkışı (katmansız) ikinci kademe vadelilerde (2022 → 2024H1; (a) vadeli fiyat, (b) spot fiyat) aynı coinlerdeki düz turtle'dan (EXP-067 / 069) iyi mi | Backtest (deney raporu, portföy, 2 × 3 blok) | 2026-12-05 | Kat (doruk / turtle, ölçeksiz): (a) vadeli fiyat 0,60 (0,0030 / 0,0050), (b) spot fiyat 0,72 (0,0008 / 0,0012); katmanla 0,46 / 0,59. Doruk çıkışı büyük trendi kesiyor (2023 (a) +%206 → +%99, 2024H1 +%59 → +%24); düşüşü az kısaltıyor. EXP-086'nın B'deki ölçeksiz kazancı şansa yazıldı. Elle kontrol birebir ((b) 2023'te bilinen tek işlemlik fark) | Tekrarlanmadı |
| EXP-090 | Büyüklük (likidite) faktörü, haftalık, piyasa nötr: pazartesi 30 günlük ortalama işlem hacmi en küçük beşte bir long, en büyük beşte bir short (brüt 1); 2020-07 → 2024-06, o günün likit vadelileri (A'nın listeleri küçük); karar EXP-061 katmanıyla ölçekli oranla | Ölçüm (günlük vadeli mumlar ve fonlama, haftalık sepet) | 2026-12-06 | Ölçekli oran 0,0005 (turtle B 0,0038; 0,13 kat), ölçeksiz 0,0014 (günde %0,035, düşüş %25). Beş bloğun üçü eksi (2020H2 −%14, 2023 −%11, 2024H1 −%3); 2021 +%81, 2022 +%24. Long bacak (küçükler) 2021'de +%273, 2022'de −%45; faktör çoğunlukla beta ve dönem farkı. Turtle'la günlük korelasyon 0,05 ama kendi başına zayıf. Maliyet ×1,5'te 0,10 kat. Kontrol birebir | Kaldı |
| EXP-091 | Kalıntı (residual) momentum, haftalık, piyasa nötr: pazartesi her coinin son 90 günlük getirisi eşit ağırlıklı piyasa getirisine regresyonla ayrılır, son 28 günün kalıntı toplamı / kalıntı sapması en yüksek beşte bir long, en düşük beşte bir short (brüt 1); 2020-07 → 2024-06, o günün likit vadelileri; karar EXP-061 katmanıyla ölçekli oranla | Ölçüm (günlük vadeli mumlar ve fonlama, haftalık sepet) | 2026-12-06 | Ölçekli oran 0,0017 (turtle B 0,0038; 0,46 kat), ölçeksiz 0,0013 (günde %0,030, düşüş %22,9); ölçeksiz dört blok artı. Ham momentum aynı ayarla 0,18 kat: kalıntılaştırma oranı iki kattan fazla artırıyor ama getiri küçük, haftalık devir 0,94 (maliyet ×1,5'te 0,35 kat). Turtle'la korelasyon 0,21. Yürütme: ilk koşu indirme kopunca eksik veriyle çalıştı (kısmi sonuç görüldü, kullanılmadı); SXPUSDT API'den bugün kaldırıldı, 6 sembolün mum geçmişi API'de boş (yeniden listelenmiş); son listeler 28 / 74 / 75 / 73 / 69. Kontrol birebir | Kaldı |
| EXP-092 | Kripto dışı turtle + kripto turtle birleşimi: turtle kuralı (20 / 10 gün, stop 2N, %1 risk) günlük mumda altın, bakır, SPY, QQQ, EWJ, EWY'de (Binance'in 2025-12 → 2026-05 listelediği TradFi vadelilerinin karşılıkları; veri Yahoo Finance, kullanıcı onayıyla); günlük getirisi kripto turtle'ınkine (EXP-061) eklenir, aynı sermaye; iki dönem, karar EXP-061 katmanıyla A ve B'de ≥ 1,2 kat | Ölçüm (günlük simülasyon + eğri birleşimi) | 2026-12-06 | Birleşim katmanlı oranı A 0,0036 (kripto 0,0071; 0,50 kat), B 0,0018 (0,0038; 0,47 kat). TradFi turtle iki dönemde de eksi (günde −%0,031 / −%0,029; kazanan %31, medyan R ≈ −1); kriptoyla korelasyon 0,09-0,10 ama eksi akış oranı düşürüyor. Fonlama varsayımı zararın büyük kısmı, onsuz da eksi. Kaldıraç 2 ile 0,71 / 0,62, geniş evrenle 0,38 / 0,05 kat. Elle kontrol (sınamada) birebir | Kaldı |
| EXP-093 | EXP-061 oynaklık katmanı EXP-023 paper'ının günlük getirilerinde (ileriye dönük; paper açılıştan yeniden oynatılarak eğri çıkarılır, 6 aylık ısınma karar dışı); karar EXP-023 bittiğinde: ölçekli oran ≥ ölçeksiz ise Tutarlı | Ölçüm (paper eğrisi + katman) | 2026-12-06 → | Ön kayıt; yeniden oynatma gerçek paper'la birebir (2026-12-06, 12-16); 14 günde ölçekli oran ölçeksizin 1,23 katı (karar için anlamsız) | İleriye dönük testte |
| EXP-094 | Çok kaynaklı portföy araştırması (trend topluluğu, gün içi saat etkisi, kesitsel model, taşıma, birleşim); geliştirme 2020-07 → 2023-06, seçim 2023-07 → 2024-06, kilitli sınama 2024-07 → 2026-11 | Araştırma (saatlik panel simülasyonu) | 2026-12-19 | Kilitli 29 ayda (bir kez açıldı, 7 bps) günde +%0,249, Sharpe 1,96, düşüş %44,2; aynı motordaki taban (Donchian 20 / 10) +%0,052. Adayın %70'i ileriye yürüyen ağaç modeli (piyasa nötr), %30'u hızlı trend. Geliştirme ve seçimde Sharpe 4,6 idi. Tahmin gücü azalmadı; kayıp küçük coinlerdeki tek günlük hareketlerden. Coin başına oynaklık tavanı (v2) aynı, artık görülmüş dönemde günde +%0,290 ve düşüş %29,4 veriyor | İşe yarar, hedefin altında |
| EXP-095 | EXP-094 adayının iki sürümü, dondurulmuş kodla ileriye dönük: v1 (kilitli sınamadaki aday), v2 (coin başına oynaklık tavanı, günlük + 8 saatlik model ortalaması, oynaklık hedefi %35); her ay arşiv verisiyle yeniden oynatılır, süreç kurulmaz | İleriye dönük ölçüm (saatlik panel simülasyonu) | 2026-12-20 → 2027-06-30 | Ön kayıt | İleriye dönük testte |
| EXP-096 | DEMA 20 / 30 kesişimi (kullanıcının Pine kodu): kesişimden sonra patlama var mı, kesişimden önce girilebilir mi, %2 hedefle satış; olay ölçümü, önceden seçen model, portföy; geliştirme 2020-12 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış dönem 2024-07 → 2026-11 | Araştırma (saatlik panel simülasyonu) | 2026-12-20 | Kesişim, kesişim öncesi giriş ve %2 hedef tek başına işe yaramıyor. DEMA özellikleri modele eklenince (v3) geliştirme ve seçimde kazanç büyüktü, ayrılmış 29 ayda sıfır: v3 günde +%0,293, v2 +%0,290 (oynaklık hedefi %35; fark t 0,13). Hedef %50 ile v3 +%0,378, Sharpe 3,02, düşüş %40 | İşe yarar (kural gereği), ama DEMA'nın katkısı yok; kapatıldı |
| EXP-097 | Kesitsel modele fiyat dışı veri: prim (vadeli - endeks farkı), spot hacim ve spot alım baskısı, açık pozisyon ve long/short oranları; geliştirme 2021 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış dönem 2024-07 → 2026-11 (yeni veri ancak aday elemeyi geçerse indirilir) | Araştırma (saatlik panel simülasyonu) | 2026-12-20 | Pozisyon verisi (açık pozisyon / hacim, tüm hesap oranı) sıralama becerisini belirgin artırdı (48 saat IC geliştirmede +0,020, t 6,1; seçimde +0,015, t 3,1), ama portföy getirisi artmadı (fark −0,06 ile +0,05 puan, hepsi gürültü): yakaladığı coinler çoğunlukla düşüyor, arada patlıyor. Prim ve spot akışı seçimde bir şey eklemedi. Elemeyi geçen yok, ayrılmış dönem açılmadı | Kaldı, kapatıldı |
| EXP-098 | v2'nin emirlerini limit emirle doldurmak: maliyet dakikalık veriyle emir emir ölçülür, geçerse ucuz maliyetin taşıdığı daha hızlı kuruluş denenir; geliştirme 2021 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış dönem 2024-07 → 2026-11 | Araştırma (dakikalık dolum simülasyonu) | 2026-12-20 | Limit emir gerçek maliyeti düşürdü: ayrılmış 29 ayda 7,72'den 3,76 bps'e (fark −3,96, t −3,5), v2'nin günlük getirisi %50 hedefle +%0,376'dan +%0,434'e (düşüş %38), %35 hedefle +%0,290'dan +%0,334'e (düşüş %29). %0,5 hedefine ulaşmadı. Daha hızlı model seçimde kaldı | İşe yarar, hedefin altında; ileriye dönük ölçüme eklendi |
| EXP-099 | Dip merdiveni: coin piyasadan bağımsız sert düşünce önceden bekleyen derin limit emirle alış, en çok 30 dakika tutuş; geliştirme 2021 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış dönem 2024-07 → 2026-11 | Araştırma (dakikalık dolum simülasyonu) | 2026-12-20 | Ayrılmış 29 ayda tek başına günde +%0,108 (Sharpe 2,42); v2 (%42, limit emirle) ile birlikte **+%0,491**, Sharpe 4,02, düşüş %31,7 (dakikalık %32,5 - 36,5). Hedefin hemen altında; 2025-10-10 gibi çöküş en büyük risk | Hedefe ulaşmadı, işe yarıyor; ileriye dönük testte |
| EXP-100 | Vadeli fiyatın spot endeksinden kopması, bekleyen limit emirle; geliştirme 2021 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış dönem 2024-07 → 2026-11 | Araştırma (dakikalık dolum simülasyonu) | 2026-12-20 | EXP-099 ile aynı anlarda doluyor (ilişki +0,84 - 0,88), üstüne fayda eklemiyor; short taraf dengesiz. Seçim açılmadı | Kaldı, kapatıldı |
| EXP-101 | Çöküş dakikası kapandıktan sonra piyasa emriyle alış, 15 dakika tutuş; geliştirme 2021 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış dönem 2024-07 → 2026-11 | Araştırma (dakikalık simülasyon) | 2026-12-20 | Geliştirmede Sharpe 2,52, seçimde 2,18; ayrılmış dönemde −%0,005 / gün, dakikalık düşüşü %33'ten %68'e çıkarıyor | Kaldı, kapatıldı |
| EXP-102 | BTC / ETH'de delta korumalı opsiyon satışı (straddle, strangle); geliştirme 2024-12 → 2025-11 (Deribit işlemleri) | Araştırma (gerçek opsiyon işlemleriyle saatlik simülasyon) | 2026-12-20 | Satış oynaklığı gerçekleşenin altında kalmış, prim yok; 42 kuruluşun hiçbiri iki coinde birden artı değil. Seçim ve ayrılmış dönem açılmadı | Kaldı, kapatıldı |
| EXP-103 | Opsiyon piyasasından beş işaretle BTC / ETH yönü ve mevcut sistemin boyu; geliştirme 2024-12 → 2025-11 | Araştırma (günlük) | 2026-12-20 | 10 ölçümün hiçbiri elemeyi geçmedi | Kaldı, kapatıldı |
| EXP-104 | ETH opsiyon akışının tersine işlem, tek donmuş kural; ayrılmış 2025-12 → 2026-11 bir kez | Araştırma (saatlik) | 2026-12-20 | Geliştirme yılında Sharpe 2,62, ayrılmış yılda −1,21 | Kaldı, kapatıldı |
| EXP-105 | Emir defteri derinliği (bookDepth, ±%1 - %5) ile coinler arası günlük sıralama; geliştirme 2023-02 → 2023-12 | Araştırma (saatlik panel simülasyonu) | 2026-12-20 | Beş işaretin hiçbiri maliyeti aşmadı; en güçlüsü (defter / hacim, IC +0,089) v2'nin hacim ve oynaklık özelliklerinden arındırılınca +0,013'e iniyor | Kaldı, kapatıldı |
| EXP-106 | Dip merdivenine emir defteri süzgeci; geliştirme 2023 | Araştırma (dakikalık dolum simülasyonu) | 2026-12-20 | Hipotez ters çıktı: defter boşalmışken dolum daha kârlı (+309 / +118 bps), ama bunu piyasa çapındaki düşüş açıklıyor; dolum atmak her durumda getiri kaybettiriyor | Kaldı, kapatıldı |
| EXP-107 | Anlık oynaklığa uyan dip merdiveni; geliştirme 2021 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış dönem 2024-07 → 2026-11 | Araştırma (dakikalık dolum simülasyonu) | 2026-12-20 | Geliştirmede aynı oynaklıkta +0,048 (t 3,2), seçimde +0,004, ayrılmış dönemde −0,023 (t −1,6); v2 ile +%0,472, değişmemiş hali +%0,491 | Kaldı, kapatıldı |
| EXP-108 | Token kilit açılımından (ekip, yatırımcı) 7 gün önce short, 10 gün sonra çıkış, endekse karşı korumalı (DefiLlama takvimi); geliştirme 2021 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış dönem 2024-07 → 2026-11 | Araştırma (saatlik benzetim) | 2026-12-21 | Ayrılmış dönemde v2 + dip ile +%0,539 / gün, düşüş %33,9, fark +0,042 (t 2,1); arşivdeki o günkü takvimle +%0,520, düşüş %34,1, fark +0,023 (t 1,4); birkaç coin taşıyor | Hedefe ulaştı; ileriye dönük ölçümde |
| EXP-109 | Sürekli emisyon baskısı: önümüzdeki 30 günün açılımı / hacim en yüksek N coin haftalık short, endekse karşı (DefiLlama takvimi, küçük cliff + doğrusal) | Araştırma (saatlik benzetim) | 2026-12-22 | Geliştirmede 12 ayarın hepsinde tabana (v2 + dip + kilit) katkı eksi (fark −0,035 ile −0,131); göreli getiri ~0 | Kaldı |
| EXP-110 | Protokol geliri: gelir / hacim ya da gelir büyümesi en yüksek coinler haftalık long, endekse karşı (DefiLlama ücret / gelir) | Araştırma (saatlik benzetim) | 2026-12-22 | Geliştirmede 12 ayarın ve 4 ek kuruluşun hiçbiri t ≥ 2 vermedi (en iyisi fark +0,018, t 0,6); gelirli coinler topluca endeksi geçiyor (göreli +%0,68 / hafta, t 2,6) ama tabana katkısı ~0 | Kaldı |
| EXP-111 | Stablecoin arzı: toplam arz büyümesine göre piyasa zamanlaması ve stablecoin arzı hızla artan zincirin tokenı haftalık long (DefiLlama stablecoin) | Araştırma (saatlik benzetim) | 2026-12-22 | Geliştirmede 20 ayarın ve 4 ek kuruluşun hiçbiri t ≥ 2 vermedi (en iyisi: zamanlamada endeks long fark +0,048, t 1,7; kesitte arzı en hızlı büyüyen 3 zincir +0,031, t 1,1; ikisinin sonradan birleşimi +0,076, t 1,9) | Kaldı |
| EXP-112 | EXP-061'in haftalık oynaklık katmanı (donmuş kural) tabanın üstünde: bütün taban ya da yalnız v2 + kilit short ölçeklenir | Araştırma (saatlik benzetim) | 2026-12-22 | Geliştirmede iki ayar da sıfır: bütün taban fark +0,003 (t 0,2), yalnız v2 + kilit −0,003 (t −0,3); w ortalaması 1,02 - 1,03, sınırda hafta %0 - 3 | Kaldı |
| EXP-113 | Tanı: tabanın düşüşü nereden geliyor, öngörülebilir mi (v2 + dip merdiveni + kilit short; yalnız geliştirme ve seçim dönemleri incelendi) | Tanı (saatlik seri, kural yok) | 2026-12-22 | Düşüş üç dönemde de v2'den: geliştirmede taban %16,1 (aynı aralıkta v2 −%18,6, dip %0), seçimde %21,0 (v2 −%26,7, dip +%3); ayrılmış dönemde v2 tek başına %33,4 (EXP-099). v2'nin kayıp haftalarından sonraki hafta daha iyi (+%5,1'e +%4,2), betası ~0 ve kalıcı değil: zamanlama ya da beta dengesiyle düşüş azaltılamaz | Bilgi |
| EXP-114 | Dip merdivenine çöküş freni: piyasa topluca düşerken ya da çok sayıda coin aynı anda merdiveni tetiklerken yeni dolum yok (dakikalık) | Araştırma (dakikalık benzetim) | 2026-12-22 | Geliştirmede 8 ayarın hiçbiri üç şartı birlikte sağlamadı: frenler dakikalık kuyruğu üçte bir küçültüyor (W60 −%21,1 → −%14,1) ama dip getirisinin %28 - 84'ünü götürüyor; en yakını eşzamanlılık freni N 15 (W60 oranı 0,67, gün oranı 0,72 < 0,75, tabanda aynı oynaklıkta fark +0,054, t 2,0) | Kaldı |
| EXP-115 | EXP-114'ün eşzamanlılık freni (N 15) değiştirilmiş şartla seçim ve ayrılmış dönemde: dip getirisi şartı yerine tabanda aynı oynaklıkta fark (şart geliştirme sonuçlarından sonra değişti) | Araştırma (dakikalık benzetim) | 2026-12-22 | Seçimde kaldı: fren neredeyse hiç devreye girmedi (539 işlemden 11'i atıldı), W60 −%23,4 → −%22,2 (2024-01-03 çöküşünde 15 coin aynı anda tetiklenmedi), tabanda aynı oynaklıkta fark −0,008 (t −1,7) | Kaldı |
| EXP-116 | v2'nin oynaklık hedefini o anki ağırlıkların geçmiş getirisiyle (önsel) ölçmek; önce v2 düşüşlerinin bacak tanısı | Araştırma (saatlik benzetim) | 2026-12-22 | Geliştirmede 6 ayarın hiçbiri geçmedi: önsel ölçek Sharpe'ı değiştirmiyor (en iyisi 7 gün, fark +0,007, t 0,4). Ek tanı: v2'nin öngörülebilir betası yalnız trend parçasında (bilerek yönlü); model parçasının dönemsel betası kendi ağırlıklarından öngörülemiyor, genç coin short'ları düşüşü açıklamıyor | Kaldı |
| EXP-117 | v2 tarifi ikinci kademede: aynı özellikler, modeller ve sepet, ama o ayın hacimde 81 - 200. (ve 81 - 140.) vadelilerinde; trend parçası yok; tabana ayrı kaynak | Araştırma (saatlik benzetim) | 2026-12-22 | Geliştirmede iki kademe de kaldı: 12 bps'te kaynak Sh 0,22 / 0,27, DD %56; 7 bps'te bile Sh ~0,9. v2 ile korelasyon 0,04 ama getiri yok; tabanda aynı oynaklıkta fark −0,17 (t −2,7) | Kaldı |
| EXP-118 | Binance delist (spot, vadeli, marjin) ve izleme etiketi duyurusundan sonra vadeliyi endekse karşı short (duyuru arşivi, saatlik) | Araştırma (olay benzetimi) | 2026-12-23 | Geliştirmede kaldı: alınabilen 20 olayda short kazancı ort. −%7 ile −%13 (coinler endeksin önüne geçti; vadeli delistten sonra short sıkışması, 14 olay −%12 ile −%17); 55 olayın 31'i silinmiş vadeli geçmişi yüzünden ölçülemedi; izleme etiketi ve spot delist tasarım döneminde neredeyse yok | Kaldı |
| EXP-119 | İzleme etiketi ve spot delist duyurusundan sonra 7 gün endekse karşı short; ayrılmış dönemde tek atış (EXP-118 kodu) | Araştırma (olay benzetimi) | 2026-12-23 | Ayrılmış dönemde kaldı: 94 olay, 41 duyuru, short kazancı ort. −%0,28 (medyan +%13,7), duyuru t −0,61; tabanda fark −0,036 (t −0,7), aynı oynaklıkta DD %33,9 → %44,4. Tek olay (ALPACA, 7 günde ~17 kat) sermayenin %55'ini götürdü. İzleme etiketi tek başına +%11,5 (yalnız bilgi, sonradan bakılan alt küme) | Kaldı |
| EXP-120 | İzleme etiketi duyurusundan sonra 7 gün endekse karşı short, ileriye dönük ölçüm (EXP-118 benzetimi, donmuş) | İleriye dönük ölçüm (gerçek emir yok) | 2026-12-23 | Yalnız 2026-12-24'ten sonraki duyurular; karar en az 12 duyuru birikince (beklenen 2028 başı), 2027 Temmuz'da ara okuma | İleriye dönük testte |
| EXP-121 | v2'nin sepetini coinlerin korelasyonunu hesaba katarak kurmak (küçültülmüş korelasyonun tersi, 30 / 90 gün) | Araştırma (portföy) | 2026-12-23 | Geliştirmede kaldı: 6 ayarın 6'sında fark eksi (−0,001 ile −0,090, t −0,1 ile −2,5); korelasyon ne kadar çok hesaba katılırsa o kadar kötü, devir %4 - 19 artıyor | Kaldı |
| EXP-122 | Eş coin sinyali: en benzer 10 coinin son hareketi ve coinin onlardan geri kalması, v2 modeline 8 özellik olarak | Araştırma (kesitsel model) | 2026-12-23 | Geliştirmede kaldı: sinyal v2'nin tahmininden arındırılınca da öngörüyor (24 saatte IC +0,016, t 3,4) ama ikinci yarıda üçte birine iniyor; modele eklenince v2 Sh 5,16 → 5,45, tabanda fark +0,022 (t 1,1, eşik 2) | Kaldı |
| EXP-123 | Upbit (Güney Kore) yeni listeleme duyurusundan sonra coin vadelisini endekse karşı short, %30 zarar sınırıyla (Upbit duyuru arşivi, saatlik) | Araştırma (olay benzetimi) | 2026-12-23 | Tasarımı geçti, ayrılmış dönemde 5 şarttan 4'ü tuttu: 91 olayda ort. +%8,3 (duyuru t 3,5), tabanda fark +0,025 (t 1,4), DD %33,9 → %32,8; ama LPT tek başına sermayenin %5,28'ini götürdü (sınır %5). Fonlama ve maliyetten sonra olay başına +%4,2 (t 1,7) | Kaldı |
| EXP-124 | Upbit won pazarı listelemesinden 1 saat sonra 7 gün endekse karşı short, %30 zarar sınırı, yarım boy; ileriye dönük ölçüm (EXP-123 benzetimi, donmuş) | İleriye dönük ölçüm (gerçek emir yok) | 2026-12-24 | Yalnız 2026-12-25'ten sonraki duyurular; karar 40 duyuru birikince (beklenen 2028 başı), 2027 Temmuz'da ara okuma | İleriye dönük testte |
| EXP-125 | Bithumb (Güney Kore) won piyasası açıldıktan 1 saat sonra 7 gün endekse karşı short, %30 zarar sınırı, yarım boy; Upbit kuralının (EXP-123) ayrı olaylarda sınaması | Araştırma (olay benzetimi) | 2026-12-24 | Tasarımda kaldı: 68 olayda net +%0,45 (t 0,8, eşik 1,3), ikinci alt dönem eksi. Bithumb açılışı fiyatı az oynatıyor (medyan +%2,6; Upbit'te +%20 - 24), geri verilecek sıçrama yok. Ayrılmış dönem açılmadı | Kaldı |
| EXP-126 | Yeni listelenen USDT vadelileri ilk günlerinden sonra endekse karşı short (EXP-026'nın piyasa yönünden arındırılmış hali; v2'nin girmediği ilk 45 gün) | Araştırma (saatlik benzetim) | 2026-12-24 | Tasarımı kıl payı geçti (208 olay, net +%6,0, kaynak t 2,2), ayrılmış dönemde kaldı: 370 olayda net +%0,9, kaynak t 0,3, tabanda fark −0,011, DD %34,4. Etki 2025 ortasından sonra tersine döndü | Kaldı |
| EXP-127 | Zincir üstü verilerle (aktif adres, transfer, bakiyeli adres, arz, MVRV; CoinMetrics açık API) haftalık uzun-kısa, 7 sinyal | Araştırma (saatlik benzetim) | 2026-12-24 | Geliştirmede kaldı: 7 sinyalin en iyisi t 1,6 (adres büyümesi); 2 ek kuruluşun en iyisi (ucuzluk + düşük MVRV) t 1,95 ama tabanda fark t 0,6 (eşik 1). Sinyaller geçmiş fiyattan arındırılınca sıfıra yakın. Seçim ve ayrılmış dönem açılmadı | Kaldı |
| EXP-128 | Taban sistem (v2 + dip + kilit) 250 - 25.000 USDT'lik hesapta uygulanabilir mi: Binance'in en küçük emir tutarı ve adım kuralları | Uygulanabilirlik ölçümü (saatlik benzetim) | 2026-12-24 | Denenen bütün hesaplar yeterli: sınırsız hesaba göre günlük getiri 250 USDT'de %93, 500 ve üstünde ~%100. Tek net hesapta +%0,545 / gün, DD %35,7 (ayrı ayrı taban +%0,539, %33,9). Teminat ve likidasyon ölçülmedi | Uygulanabilir |
| EXP-129 | En sert günlerde (2021 → 2026) hesap likidasyona ne kadar yaklaşıyor, hangi pozisyon büyüklüğü güvenli | Risk ölçümü (dakikalık, işaret fiyatıyla) | 2026-12-24 | 26 en sert günde hiçbir senaryoda likidasyon yok; tam büyüklükte sermaye / brüt en düşük 0,21 (baskıda 0,09). Ama 2025-10-10'da borsa short'ları zorla kapatsaydı gün içi kayıp −%79 (hepsi birden −%89). Risk dip merdiveninde: yarıya inince günlük +%0,492, aynı baskıda −%50 | Ölçüt geçti; ölçüt yetersizdi |
| EXP-130 | Taban sistemin yarım dip merdivenli hâli (v2 %42 + 0,5 x dip + kilit), tam dipli satırla yan yana | İleriye dönük satır (mevcut günlük serilerden) | 2026-12-24 | Henüz ileri veri yok; geçmişte +%0,487 / gün (tam dip +%0,540) | İleriye dönük testte |
| EXP-131 | v2'nin günlük modelinin karar saatini bölmek: tek 00:00 UTC yerine günün 3 ya da 6 farklı saatinde karar veren eş parçalar | Araştırma (portföy) | 2026-12-25 | Geliştirmede kaldı: 3 saat fark +0,006 (t 0,5), 6 saat −0,006 (t −0,4). Yan bilgi: 00:00 altı saatin en iyisi (Sh 5,12, ortalama 4,81) | Kaldı |
| EXP-132 | Ani sıçramada alış: coin piyasadan bağımsız sert yükselince piyasa emriyle long, süreli çıkış (dip merdiveninin aynası) | Araştırma (dakikalık benzetim) | 2026-12-25 | Geliştirmede kaldı: 48 ayarın 48'i eksi, işlem başına kayıp maliyet kadar (−10 ile −38 bps). Orta boy sıçrama sürmüyor da dönmüyor da; aşırı sıçrama (6 - 8 σ) sönüyor (EXP-133) | Kaldı |
| EXP-133 | Aşırı sıçramadan sonra short: coin 15 - 60 dakikada 6 - 10 σ yükselince bir dakika sonra piyasa emriyle short, süreli çıkış | Araştırma (dakikalık benzetim) | 2026-12-25 | Geliştirmede güçlü (258 işlem, +195 bps, Sh 2,74), seçimde kaldı: 120 işlem, −19 bps, Sh −0,10. Kazanma %72 ama iki haber sıçraması (XRP −%62, XLM −%53; 2023-07) her şeyi sildi | Kaldı |
| EXP-134 | EXP-133'ün hatası düzeltilmiş hâli: sakin coinler (σ < %0,6) dışarıda, coin başına pay sınırlı, %30 zarar sınırı; ayrılmış dönemde tek atış | Araştırma (dakikalık benzetim) | 2026-12-25 | Tasarımı geçti (Sh 2,25 / 2,45), ayrılmış dönemde kaldı: 196 işlem, −119 bps, Sh −0,46, fark −0,047 (t −1,7), en kötü gün −%20,6 | Kaldı, kapatıldı |
| EXP-135 | v2'nin limit emirlerini daha derine koymak (0,5 - 1,5 σ, kademeli, zamanla yaklaşan); D240 (0,25 σ) ile karşılaştırma | Araştırma (dakikalık dolum) | 2026-12-25 | Aday M2 (yarı 0,25 + yarı 0,75 σ) geliştirme ve seçimi geçti (fark t 3,4 ve 2,2), ayrılmış dönemde yön doğru ama küçük: maliyet −0,36 bps (t −0,9), fark +0,006 (t 0,9) | Kaldı |
| EXP-136 | Hızlı sinyalle emir zamanlaması: 4 - 8 saat ufuklu model yeni işlem açmaz, yalnız v2'nin emirlerini bekletir ya da derinliğini seçer | Araştırma (kesitsel model + dakikalık dolum) | 2026-12-25 | Sinyal gerçek (4 saat IC +0,082, t 34) ama işe yaramıyor: C2 eşiği sayıca geçti (+0,025, t 3,1), sinyali ters çevirmek (+0,032) ya da karıştırmak (+0,026 - +0,031) aynı kazancı veriyor; kazanç derinlikten. Seçim açılmadı | Kaldı |
| EXP-137 | v2'nin ağaç modeline başka sınıftan bir model katmak: aynı özellik ve hedefle doğrusal (ridge) ya da küçük sinir ağı, tahminlerin ortalaması | Araştırma (kesitsel model) | 2026-12-25 | Birinci adımda kaldı: ağaç IC +0,065, ridge +0,023, ağ +0,030; ortalama sıralamayı bozuyor (t −4 ile −5,5). Ağ yetersiz eğitilmişti (→ EXP-138). Yan denetim: v2'nin ağacında sızıntı yok | Kaldı |
| EXP-138 | EXP-137'nin düzeltilmiş hâli: yeterince eğitilmiş geniş sinir ağını (256 - 64) v2'nin ağaçlarıyla ortalamak | Araştırma (kesitsel model) | 2026-12-25 | Birinci adımda kaldı: ağ tek başına iyi (IC +0,053, t 9,1; ağaçla ilişki 0,83) ama ortalama ağacın altında (½: +0,0616, ağaç +0,0650; fark t −2,0) | Kaldı, konu kapatıldı |
| EXP-139 | Saatlik model: her saat karar, 1 - 4 saat ufuk, yalnız beklenen kazanç maliyeti aşınca işlem (piyasa emri) | Araştırma (kesitsel model, saatlik benzetim) | 2026-12-25 | Tek başına güçlü (10 bps maliyetle Sh 3,5, +%0,44 - +%0,51 / gün; karıştırılmış sinyal batıyor) ama tabana katkısı eksi (en iyi −0,074, t −1,6); 2022 sonrası zayıf. Belirleyici maliyet: 3 - 5 bps'te katkı t 4 - 7 (→ EXP-140) | Kaldı |
| EXP-140 | Saatlik modelin emirlerini bekleyen limitle doldurmak: giriş yalnız limitten, çıkış önce limit; dakikalık dolum | Araştırma (kesitsel model, dakikalık dolum) | 2026-12-25 | Geliştirmede kaldı: limit maliyeti yarıya indiriyor (~5 bps), kaynak tek başına Sh 4,3'e çıkıyor ama 13 kuruluşun en iyisi tabana +0,030 (t 1,3) katıyor; bilginin çoğunu v2 zaten biliyor (ilişki 0,47) | Kaldı |
| EXP-141 | Dip merdiveninin boyunu saatlik modele göre dağıtmak: modelin geri dönüş beklediği coinde dolum büyük, beklemediğinde küçük | Araştırma (dakikalık benzetim) | 2026-12-25 | Birinci adımda kaldı: modelin üst ve alt üçte birindeki dolumlar aynı kazanıyor (+298 / +272 bps, t 0,5); v2 yönü de ayırmıyor (t −0,1) | Kaldı |
| EXP-142 | v2'ye uzun ufuk bacağı: aynı özellikler ve ağaç, hedef 5 - 14 gün | Araştırma (kesitsel model) | 2026-12-25 | Geliştirmede kaldı: bacak tek başına Sh 2,99, tabanla ilişki 0,46; eklenince fark −0,027 (t −1,4), yarım ağırlıkla −0,012 (t −1,1) | Kaldı |
| EXP-143 | Kısa hafızalı model (faktör momentumu): v2'nin özelliklerinden hangileri son 1 - 4 ayda çalıştıysa ona göre tahmin | Araştırma (kesitsel model) | 2026-12-25 | Birinci adımda kaldı: en iyisi (60 günlük ridge) v2 çıkınca IC +0,019, t 2,6 (şart 3), iki yarıda artı, v2 ile ilişki 0,21 (→ EXP-144) | Kaldı |
| EXP-144 | EXP-143'ün gürültüsü azaltılmış hâli: 8 saatlik ızgara, 3 ufuk ve 3 pencerenin ortalaması olan tek bir kısa hafızalı ridge | Araştırma (kesitsel model) | 2026-12-25 | Birinci adımda kaldı: IC +0,034 (t 4,3), v2 çıkınca +0,017 (t 2,2; şart 3); yarılar +0,011 / +0,023 | Kaldı, konu kapatıldı |
| EXP-145 | Kore primi: coinin Upbit (won) fiyatının Binance fiyatından farkı ve Upbit'teki hacim payı, v2'nin bilmediği bir kesit sinyali mi | Araştırma (kesitsel sinyal, başka borsa verisi) | 2026-12-25 | Geliştirmede kaldı: prim boş; hacim payı v2'den bağımsız ama bacak olarak −0,054 / −0,009, v2'ye özellik olarak +0,011 (t 0,8) (→ EXP-146, 147) | Kaldı |
| EXP-146 | Kore hacim payı şoku (yalnız K6): Upbit'teki hacim payı 30 günlük ortalamasının üstüne çıkan coini v2 içinde küçültmek | Araştırma (kesitsel sinyal, başka borsa verisi) | 2026-12-25 | Geliştirmede kaldı: en iyi kuruluş (Y3) fark +0,032 (t 1,65; şart 2); karıştırılmış üç denemeden biri de +0,031 (t 1,66) | Kaldı |
| EXP-147 | Kore sabahı: Kore'de en çok işlem gören 1 - 5 coini Upbit günlük sıfırlamasından önceki saatlerde tutmak (ve sonrasında tersini) | Araştırma (gün içi mevsimsellik) | 2026-12-25 | Geliştirmede kaldı: 72 hücrenin hiçbiri maliyet sonrası t ≥ 3 değil; en iyisi +30 bps (t 2,6), ikinci yarıda +4; Kore payı yüksek 3 coin ikinci yarıda −9 | Kaldı |
| EXP-148 | Amerika hacim payı şoku: coinin Coinbase'deki hacim payı kendi 30 günlük ortalamasının üstüne çıkınca v2 içinde küçültmek; tek başına ve Upbit payıyla (K6) birlikte | Araştırma (yeni veri türü) | 2026-12-25 | Geliştirmede kaldı (birinci adım): 48 saatte +12 bps (t +0,8), beklenen işaret eksiydi; Upbit'teki etki Amerika'da yok | Kaldı |
| EXP-149 | Coinbase - Binance fiyat farkı (coin başına, kesitte) v2'nin bilmediği bir şey söylüyor mu | Araştırma (yeni veri türü) | 2026-12-25 | Geliştirmede kesit sinyali güçlü (48 saatte +46 bps, t 4,2) ve tabana +0,046 (t 3,5) ama emir 1 saat gecikince +0,020 (t 1,5): ek şart tutmadı; dakikalık dolumla EXP-151'de ölçülecek | Kaldı |
| EXP-150 | Coinbase'de yeni açılan, vadelisi en az 35 günlük coini açılıştan 24 saat sonra endekse karşı 14 gün short | Araştırma (olay) | 2026-12-25 | Ayrılmış dönemde dört şart da tuttu ama katkı küçük: 26 olay, net +%9,2 (t 1,6), tabana +0,009 / gün (t 1,2) | İşe yarar (küçük) |
| EXP-151 | Coinbase - Binance fiyat farkı (F3), kapanış fiyatı yerine dakikalık gerçek dolumla | Araştırma (dolum) | 2026-12-25 | Geliştirmede +0,037 (t 2,8), seçimde +0,013 (t 0,5), ayrılmış dönemde −0,003 (t −0,2): kazanç 2023'ten sonra kaybolmuş | Kaldı |

Paper portföy sonuçları 2026-11-26 raporlarından; hepsinin planlanan süresi dolmuş ama işlem açmaya devam
ettikleri için rakamlar değişebilir.

---

## Ayrıntılar

### EXP-001 · Haziran strateji taraması

- **Durum:** Geçti (3 aday ileriye dönük teste önerildi)
- **Tarih:** 2026-06, özet 2026-06-12
- **Hedef:** Gerçekçi maliyetle sağlam günlük %0.8.
- **Yöntem:** NexusTrade backtest motoru; 2x kaldıraç; komisyon 10 bps, kayma 2 bps; 45 günlük örtüşmeyen
  pencereler; 540 gün geriye; 20-50 sembol; adaptif seçiciler için kör holdout.
- **Denenen aileler:** Donchian/ATR kırılım, DEMA, EMA trend/pullback, RSI ve Stoch RSI, Bollinger,
  Smart Money Concepts, arz/talep bölgeleri, günlük momentum, harmonik (Pine ve reees), QM/Wolfe,
  Orphan Market Reader, mined reversal, explosion catcher, TradingView popüler set, buy & hold,
  çoklu strateji karışımları.
- **Denenen varyant sayısı:** Kayıtlı değil (çok sayıda).
- **Sonuç:** %0.8'i sağlam şekilde veren yok. En iyi savunulabilir adaylar:

  | Profil | Günlük ort. | Pozitif pencere | Ort. düşüş |
  |---|---|---|---|
  | DEMA long TRXUSDT 1h 2x | %0.12 | %66.7 | %6.3 |
  | Donchian EMA-eğim ZECUSDT 1h 2x | %0.29 | %75.0 | %20.0 |
  | Donchian kırılım 0.30 ATR ZECUSDT 1h 2x | %0.33 | %75.0 | %25.2 |

  Aynı profiller tüm sembol evreninde ortalama negatif; ZEC ve TRX sonuçları sembole özgü hipotez.
- **Rapor:** `data/STRATEGY_RESEARCH_SUMMARY_20260612.md`
- **Sonraki adım (o zaman yazılan):** İleriye dönük paper test, parametre madenciliğini bırakmak. → EXP-004

### EXP-002 · Adaptif strateji seçici

- **Durum:** Kaldı
- **Sonuç:** Doğrulamada günlük +%0.03 ile +%0.14; kör holdout'ta günlük −%0.12 ile −%0.40.
- **Rapor:** `data/all_strategy_selector_holdout*_20260612.md`

### EXP-003 · Adaptif rejim yönlendirici

- **Durum:** Kaldı
- **Sonuç:** Trend/yatay geçişli varyantlarda 20 profilden 0-2'si kârlı. Strateji dosyası silinmiş, raporlar duruyor.
- **Rapor:** `data/STRATEGY_RESEARCH_SUMMARY_20260612.md` ("Adaptive Regime Router Result")

### EXP-004 · Haziran adaylarının ileriye dönük testi

- **Durum:** Yarım kaldı
- **Tarih:** 2026-06-12 → 2026-07-02
- **Sonuç:** TRXUSDT ve ZECUSDT botları birer işlem yaptı, sonra bırakıldı.
- **Tek işlemin sebebi (2026-11-27):** Paper bot stratejiye son 500 mumu verir. Stratejiler bekleme
  sayacını mum sırasıyla (`len(candles) - 1`) tutuyor; pencere dolunca bu sayı 499'da sabit kalıyor ve
  bekleme süresi hiç dolmuyor. Bot ilk sinyalden sonra backend yeniden başlayana kadar yeni giriş yapamıyor.
  DEMA botu için kesin (`dema_cross_trend.py` 31 Mayıs'tan beri değişmedi). Donchian dosyasının Haziran
  sürümü git'te yok, bugünkü sürümde aynı hata var. (Düzeltme 2026-11-29: Haziran sürümü `0477e23`'teki ile aynı, bkz. EXP-019.) Aynı mumlarda tam geçmişle 10 ve 20 işlem çıkan DEMA ve
  Donchian, 500 mumluk pencereyle 1'er işlem üretiyor. Yani bu test stratejileri ölçmedi. F1-8 ile düzeltildi:
  düzeltmeden sonra pencere ile tam geçmiş aynı işlemleri veriyor.
- **Not:** Bu adayların parametreleri 12 Haziran'da sabitlendi. O tarihten sonraki veri onlar için gerçekten
  görülmemiş veri; Faz 2'de ilk yeniden test edilecekler bunlar ([02-YOL-HARITASI.md](../02-YOL-HARITASI.md)).

### EXP-005 · Harmonik Portföy

- **Durum:** Kaldı
- **Strateji:** `harmonic_portfolio_candidate.py` (çekirdek `pine_harmonic_patterns.py` + 6 seçili
  pattern/zigzag/yön kombinasyonu, TP = target_2, SL = hedef mesafesinin 0.2'si)
- **Kurulum:** 50 sembol, 1h, en fazla 10 pozisyon, **12x** portföy kaldıracı, başlangıç 1000 $
- **Tarih:** 2026-07-19 başlangıç, planlanan bitiş 2026-08-03 (bitişten sonra da çalışmaya devam etti)
- **Sonuç:** 249 işlem, kazanma %11.7, −%46.6, en büyük düşüş ~%73.
- **Not:** 2026-11-26'ya kadar aynı pattern'e stop sonrası tekrar giriş yapılıyordu (son 100 işlemde
  11 fazla işlem); o tarihte düzeltildi.

### EXP-006 · Harmonik QualityTarget 4x / 10x

- **Durum:** Kaldı
- **Kurulum:** EXP-005 ile aynı strateji; en fazla 2 pozisyon, kaliteye ve hedefe göre sıralama; 4x ve 10x.
- **Sonuç:** 123 işlem, kazanma %10.6; 4x −%42.8, 10x −%94.8. Vadeli hesapta 10x büyük ihtimalle likide olurdu
  (simülasyonda likidasyon yok).

### EXP-007 · Harmonik Tarayıcı V2 (Yengeç + 3 Basamak, bearish)

- **Durum:** Kaldı
- **Seçim:** Pattern/yön/rejim kombinasyonları içinden train ve test döneminde PF>1 kalan bearish
  pattern'lerden ikisi: Yengeç (test'te 46 işlem, PF 2.57) ve 3 Basamak (test'te 21 işlem, PF 2.68)
  (`data/harmonic_robustness_search_v2_2026-07-08T00-23-10.md`, EXP-018). Denenen kombinasyon sayısı yüksek
  ama kayıtlı değil.
- **Kurulum:** 380 sembol, 1h + 4h, en fazla 15 pozisyon, 1x, sadece short.
- **Tarih:** 2026-07-08 →
- **Sonuç:** 183 işlem, kazanma %18.6, −%16.2. Hedef stop mesafesinin 5 katı olduğu için başa baş kazanma
  oranı maliyetsiz ~%17; maliyetlerle bunun üstüne çıkamadı.
- **Ders:** Çok sayıda kombinasyon içinden seçilen "tek geçen" aday, ileriye dönük testte tutmadı.

### EXP-008 · Harmonik Tarayıcı V2 HTF Onay

- **Durum:** Karar verilemez (yetersiz örnek). Aynı ayar görülmemiş veride kaldı ve kapatıldı (EXP-020,
  2026-11-30). Paper bu testte bir stopu kaçırmış ve saatlerin çoğunda çalışmamış; ayrıntı EXP-020'de.
- **Kurulum:** EXP-007 + üst periyotta aynı yönde onay şartı; 380 sembol. Girişler 1h ve 4h'de; 1h girişi
  4h ya da 1d'de, 4h girişi 1d'de, son 3 mum içinde aynı yönde sinyal ister (kayıtlı ayar:
  `data/harmonic_scanner_htf_confirm_paper_report.json`). En fazla 15 pozisyon, 1x.
- **Tarih:** 2026-07-21 →
- **Sonuç:** 4 ayda 8 işlem, kazanma %37.5, +%0.8.
- **Sonraki adım:** 8 Temmuz sonrası veride backtest ile işlem sayısını büyütüp protokole göre değerlendir.
  Bu paper testi eski script kurallarıyla koştu. Aynı ayarlar artık paper ile aynı kuralları kullanan
  portföy backtest'iyle (`portfolio_backtest`, F1-7) ölçülebilir.

### EXP-009 · Harmonik bot (filtresiz, BTCUSDT 1m)

- **Durum:** Kaldı
- **Strateji:** `pine_harmonic_patterns.py`, varsayılan ayarlar (tüm pattern'ler, zigzag 5-25, TP = target_1).
  Araştırmadaki filtrelerin hiçbiri yok; araştırma 1h/4h'de yapılmıştı, bot 1m'de.
- **Tarih:** 2026-05-31 → 2026-11-25 (durduruldu)
- **Sonuç:** 93 kapanan işlem, kazanma %47.3, −220 $ / 1000 $.

### EXP-010 · qwm3 / qwm5 (QM-Wolfe)

- **Durum:** Hipotez yazılmamış
- **Strateji:** `qm_wolfe_patterns.py`; qwm3 ETHUSDT 4h, qwm5 ADAUSDT 5m.
- **Tarih:** 2026-06-02 →
- **Sonuç (2026-11-26):** qwm3 kapanan işlem yok; qwm5 −61 $ / 1000 $.
- **Not:** Aynı strateji dosyası 13 Haziran'da 20-50 sembolde 30'dan fazla varyantla taranmıştı (EXP-012);
  hiçbir varyant ortalamada günlük %0.02'yi geçmedi. Bu botların avantajı olduğuna dair kayıtlı bir kanıt yok.
- **Paper sonucu stratejiyi ölçmüyor (2026-11-27):** `qm_wolfe_patterns.py` de bekleme sayacını mum
  sırasıyla tutuyor (EXP-004'teki hata). Botlar backend her başladığında en fazla bir giriş yapabiliyor.
  Log da bunu gösteriyor: backend 26 Kasım 22:26'da başladı, qwm5 22:55'te girdi; 27 Kasım 00:15'te yeniden
  başladı, qwm5 01:05'te girdi; sonra yeni giriş yok (saatler UTC).
- **Sonraki adım:** Durdurulması önerilir; ya da protokole göre hipotez ve bitiş kriteri yazılsın.

### EXP-011 · Orphan Market Reader

- **Durum:** Kaldı
- **Tarih:** 2026-05-21 → 05-31 (spot), 2026-06-18 (vadeli, EXP-014)
- **Strateji:** `orphan_market_reader.py`, 5m / 30m / 1h, 2-3x
- **Sonuç:**
  - Tek sembolde çok iyi görünen sonuç: ZECUSDT 30m günlük %0.75 (2x) - %1.08 (3x), ama **17 işlem**.
  - 50 sembolde yeniden tarama (31 Mayıs): ortalama günlük %0.03 (1x) - %0.07 (3x), medyan ~%0.
  - Walk-forward'da en iyi 10 profil: ortalama günlük −%0.07, 10 profilin 2'si pozitif.
  - 5m taramaları: 50 sembolün 0-2'si pozitif.
- **Ders:** 17 işlemlik tek sembol sonucu kaldıraçla büyütülünce hedefi aşıyor gibi görünür; genelleşmedi.
- **Rapor:** `data/orphan_market_reader_*.md`, `data/orphan_gate_*.md`

### EXP-012 · MOST, QM/Wolfe ve çoklu strateji karşılaştırması (50 sembol)

- **Durum:** Kaldı
- **Tarih:** 2026-06-13 → 06-14
- **Denenen:**
  - MOST (`most_rsi_stoch.py`): 1h / 2h / 4h / 15m, retest-red, flip, stop, cooldown, rejim, zamanlama
    varyantları; ATR/MOST parametre optimizasyonu. Toplam 40'tan fazla varyant.
  - QM/Wolfe (`qm_wolfe_patterns.py`): 30'dan fazla filtre varyantı, top-20 ve 50 sembol.
  - 50 sembolde Bollinger, DEMA, mined reversal, SMC, arz/talep, trend ATR, Orphan.
- **Sonuç:**
  - MOST: 4h varyantlarında sembol ortalaması günlük −%0.16 ile +%0.08 arası; 1h ve 15m'de −%0.18 ile
    −%0.69, birçok sembolde hesap sıfırlanıyor. ATR/MOST optimizasyonu: "hedefi geçen aday yok", en iyi aday
    medyan günlük ~%0.
  - QM/Wolfe: tüm varyantlar ortalama günlük −%0.08 ile +%0.02 arası; hiçbir sembol %0.8'e ulaşmadı.
  - Haziran adayı Donchian RR 3.5 top-50'ye uygulanınca: ortalama −%0.24/gün, 50 sembolün 13'ü pozitif.
- **Rapor:** `data/most_*.md`, `data/multi50_*.md`, `data/qm_*.md`, `data/atr_most_*.md`,
  `data/multi_strategy_50_symbol_comparison_*.md`

### EXP-013 · Kesitsel momentum, fonlama ve iç içe seçiciler

- **Durum:** Kaldı. Momentum ve fonlama kaldı; risk filtreli seçicinin sonucu geçersiz (pencere örtüşmesi,
  2026-12-01, aşağıda c).
- **Tarih:** 2026-06-14 → 06-25
- **Ortam:** 50 likit Binance USDT vadeli, 45 günlük bağımsız pencereler, her pencere için konfigürasyon
  sadece daha eski pencerelere bakılarak seçiliyor ("nested walk-forward").

**a) Kesitsel momentum (vadeli):**
- 14 Haziran, 7 pencere: "consistent momentum taker7" günlük %0.72, "refined momentum" %0.67 (7 pencerenin
  5'i pozitif, ortalama düşüş %45-50).
- 18-19 Haziran, temizlenmiş kripto evreni: aynı aile −%0.17 ile +%0.20.
- 25 Haziran, 15-19 pencere: %0.04-0.05; "flip" ve "refine" varyantları −%0.20 ile −%0.34.
- Ders: 7 pencerede görülen sonuç, pencere sayısı artınca kayboldu.

**b) Fonlama (funding carry):**
- 14 Haziran, 4 pencere: "carry confirmed" günlük %1.30, ama en kötü pencere −%1.67 ve düşüş %47-73.
- 19 Haziran, temiz test: ayar döneminde 7/7 pozitif (%0.33/gün); holdout −%0.23; sembol holdout'u −%0.17;
  iç içe seçici −%0.28.

**c) Risk filtreli iç içe strateji seçici:**
- Girdi: 16 strateji ailesinin (Donchian, Orphan, harmonik, QM, SMC, MOST vb.) 12 Haziran walk-forward
  sonuçları, top-20/50 sembol. Her kör pencerede 24.576 kural adayından biri sadece eski pencerelere bakılarak
  seçiliyor; seçilen plan neredeyse her pencerede "en iyi strateji ailesinin momentumu".
- Sonuç (14 kör pencere, 45 gün): düşüş limiti %20 ile günlük %0.49, 14'ün 13'ü pozitif, ortalama düşüş %12;
  limit %30 ile günlük %0.67, 14/14 pozitif, en kötü düşüş %32.
- **Dikkat:**
  - Girdi stratejilerin parametreleri aynı veride geliştirildi; kural seçimi kör, stratejiler değil.
  - Düşüş "tahmini"; portföy aynı anda birçok sembolde pozisyon taşıyınca gerçek düşüş farklı olabilir.
  - 24.576 aday çok sayıda deneme demek (protokol 4. bölüm).
- **Sonraki adım (2026-11, Faz 2'nin 3. maddesi):** 14 Haziran'da seçilen kuralı sabitleyip 14 Haziran
  sonrası veride çalıştırmak. Yapılmadı, aşağıdaki kontrol yüzünden.
- **Geçersiz (2026-12-01): sonuç pencere örtüşmesinden.**
  - Kaynak raporlarda pencereler 45 gün ama 15 günde bir kayıyor. Seçici "önceki pencere" olarak bir
    önceki satırı kullanıyor (`scripts/strategy_portfolio_blend.cjs`, `eligibleRows`: `windowIndex + 1`).
    Bu pencere kör pencereyle 30 gün ortak; yani kör pencerenin 2/3'ü seçim anında biliniyordu (geleceği
    görme). Geçmiş şartındaki diğer pencereler de kısmen örtüşüyor. Protokol 2. bölüm örtüşen pencereleri
    bu yüzden yasaklıyor.
  - Aynı profilde önceki ve şimdiki pencerenin günlük getirisi arasındaki korelasyon: 30 gün ortakken
    0,68 (7300 çift), ortak gün yokken (3 pencere geri) 0,18 (6414 çift). "Önceki pencere momentumu"
    büyük ölçüde ortak günler.
  - Haziran sonucu aynı kaynaklarla birebir yeniden üretildi (%20 sınırda 13/14, günlük %0,49; %30
    sınırda 14/14, %0,67). Sonra her 3. pencere alınarak örtüşme kaldırıldı (üç ayrı başlangıçla):

    | Ölçüm (Haziran verisi, örneklem içi) | Örtüşen pencereler | Örtüşmesiz pencereler |
    |---|---|---|
    | Sabit kural, %20 sınır: Top strategy momentum, 1 profil, en fazla %60 | 16/16 pozitif, günlük %0,52 | 6/16 pozitif, günlük −%0,19 |
    | Sabit kural, %30 sınır: Top strategy momentum, aile başına 3 profil, %100 | 16/16 pozitif, günlük %0,83 | 4/16 pozitif, günlük −%0,42 |
    | İç içe seçim (her kör pencerede 24.576 aday) | 13/14 pozitif, günlük %0,49 | 3 başlangıçtan birinde 1 kör pencere: −%0,16 |

    - Sabit kural: Haziran'ın en yeni kör pencerede seçtiği kural. Örtüşmesiz yolda "en az 6 geçmiş
      pencere" şartı yaklaşık aynı gün sayısına çevrildi (6 örtüşen pencere 120 gün, 2 örtüşmesiz pencere
      90 gün). Şart olduğu gibi bırakılınca 4 pencere kalıyor: %20'de 1/4 (−%0,09), %30'da 2/4 (+%0,11).
    - Örtüşmesiz pencerelerde iç içe seçim neredeyse hiç yapılamıyor: kaynakların çoğunda 270 gün, yani 6
      örtüşmesiz pencere var. Kuralın geçmiş şartı ve seçimin 4 doğrulama penceresi düşülünce kör pencere
      kalmıyor.
  - Kontrol script'i `scripts/nested_selector_overlap_check.cjs`. Sadece 2026-06-12/14 raporlarını okur,
    sonrasındaki veriye dokunmaz. Çıktı `data/experiments/EXP-013c_overlap_check/`.
- **Karar (2026-12-01):** risk filtreli seçicinin Haziran kanıtı örtüşmeden geliyor. Örtüşme kaldırılınca
  sonuç geliştirme verisinde (örneklem içi) bile negatif. Faz 2'nin 3. maddesi, bu kuralın 14 Haziran
  sonrası testi, bu yüzden yapılmadı: holdout'a ancak geliştirmede pozitif bir aday götürülür (protokol
  1. bölüm). 14 Haziran sonrası veri bu kural için görülmemiş kalıyor.

**d) Diğerleri (hepsi kaldı):**
- Günlük volatilite kırılımı −%0.14
- Order-flow kesitsel −%0.83
- Pairs trading −%0.06
- ML kesitsel −%0.04 / −%0.21
- Rejim kapılı seçici %0.16 (7 pencerenin 5'i pozitif, en kötü düşüş %69)
- Adaptive trend replikasyonu %0.00-0.08 (sadece ayar dönemi)
- Robust alpha −%0.19 / −%0.25

**e) Yavaş trend takibi (19 Haziran; kayda 2026-12-01'de eklendi):**
- 50 USD-M vadeli, 4h ve 6h, 1080 gün, örtüşmeyen 90 günlük pencereler. 3240 ayar: SMA/EMA/DEMA, kısa 5-20
  gün × uzun 30-120 gün, 1/4/8 mumda bir yeniden dengeleme, kaldıraç 0,75-2, long/short dengeli, hepsi ya da
  long ağırlıklı. Her kör pencerede ayar sadece daha eski pencerelere bakılarak seçiliyor (örtüşme yok).
  Maliyet tek yön 7 bps, fonlama yok, işlem sinyal mumunun kapanışından.
- 4h: 7 kör pencerenin 6'sı pozitif, günlük %0,22, ortalama düşüş %27, en kötü %42. Seçilen ayar çoğunlukla
  SMA 15 gün / 30 gün, 8 mumda bir dengeleme, 2x, dengeli.
- Aynı gün sembol listesi değişince sonuç tersine döndü: ilk listedeki geçmişi kısa 20 yeni coin (ör. HYPE,
  TRUMP, PUMP) yerine geçmişi uzun 20 coin girince 4/7 pozitif, günlük −%0,05, en kötü düşüş %69. 6h: 4/7,
  günlük %0,16, alt güven sınırı ~0.
- Ders: artı sonuç sembol listesine bağlı, büyük olasılıkla yeni listelenen coinlerdeki düşüşten (short
  tarafı). Bu ipucu ayrı bir hipotez olarak önerildi (2026-12-01, "listeleme sonrası düşüş").
  - 2026-12-02'de ertelendi: hipotez 2023 → Haziran 2026 verisinden çıktığı için temiz holdout
    2026-06-20'den başlar; o tarihten 2026-11-30'a Binance'te sadece 13 yeni kripto USDT vadeli listelendi
    (2025'te 246). Kural en fazla 13 işlem verir, protokol 30 ister. Sayım `exchangeInfo`'dan (kapanmış ama
    listede duran kontratlar dahil); sadece tarih sayıldı, fiyata bakılmadı.
- Script `scripts/archive/slow_trend_follow_research.cjs`; raporlar `data/slow_trend_follow_crypto50_*_20260619.*`.

- **Rapor:** `data/consistent_momentum_*.md`, `data/perp_*.md`, `data/funding_*.md`,
  `data/nested_selector_*.md`, `data/regime_*.md`

### EXP-014 · Vadeli Orphan ve kaldıraç taraması

- **Durum:** Kaldı
- **Tarih:** 2026-06-18
- **Sonuç:** Olgun 12 sembolde ABCD long 1h: 2x'te ortalama günlük −%0.005; 12x'te −%0.18, 14x'te −%0.24
  (84 vakanın 7'si %0.8'i geçiyor ama ortalama negatif). Seçili profiller 2x portföy: walk-forward %0.03-0.41,
  tutarsız. Tek sembol BNB 1h 8x: 7/7 pozitif, %0.64; tek sembol, 7 vaka.
- **Ders:** Kaldıraç kötü ortalamayı iyileştirmiyor; sadece birkaç şanslı vakayı %0.8'in üstüne taşıyor.
- **Rapor:** `data/orphan_futures_*_20260618.md`

### EXP-015 · İnternet stratejileri, universal alpha, edge miner

- **Durum:** Kaldı
- **Tarih:** 2026-06-25 → 06-26
- **Sonuç:** İnternet strateji karışımı ve tersi: 20 pencerede ~%0.00/gün. Universal alpha portföyleri:
  −%0.10 ile −%0.22. Universal rejim meta: −%0.13 (19 pencerenin 5'i pozitif). Edge miner: −%0.01.
  Donchian long/short top-50 örtüşmeyen 45 gün: −%0.14 / −%0.04.
- **Rapor:** `data/internet_strategy_*.md`, `data/universal_*.md`, `data/edge_miner_*.md`

### EXP-016 · Harmonik çıkış optimizasyonu ve portföy adayı

- **Durum:** Geçersiz. Backtest'teki portföy sonucu bir replay hatasından geliyordu (aşağıda); paper testte
  kaldı (EXP-005, EXP-006)
- **Tarih:** 2026-06-26 → 06-28
- **Yöntem:** `scripts/harmonic_exit_optimizer.cjs`, 15m / 1h / 4h, 50 sembol, 90 günlük pencereler ve
  90-270 gün kaydırılmış pencereler. 90 raporda yaklaşık **209 farklı varyant** (pattern filtresi, TP hedefi,
  SL oranı, ADX/HTF/DEMA filtreleri, "öğrenen" filtreler, repaint açık/kapalı).
- **Sembol başına sonuç:** 422 varyant satırının 130'u pozitif. Sonradan portföye alınan "detail_seed"
  filtresi sembol başına günlük −%0.02 ile −%0.04 arasında.
- **Portföy adayı (28 Haziran):** 6 pattern/zigzag/yön filtresi, TP = hedef 2, SL = hedef mesafesinin %20'si,
  en fazla 10 pozisyon, 12x. Beş 90 günlük pencerede günlük %0.84-1.59 (ortalama %1.12), kazanma oranı
  %27-32, gerçekleşmiş en büyük düşüş %42-71. Son pencere "görülmemiş holdout" olarak işaretli.
- **İleriye dönük sonuç:** Paper portföy (EXP-005) kazanma oranı %11.7, −%46.6.
- **Fark açıklandı (2026-11-27): portföy replay hatası.**
  - Backtest motoru (pool_worker `backtest`) sembol başına mumları sırayla işliyor; orada sorun yok.
    Sorun, sembol işlemlerini ortak sermayede birleştiren `replayPortfolio()`'daydı
    (`scripts/harmonic_exit_optimizer.cjs`): `exitTime > entryTime` filtresi giriş mumunda kapanan her
    işlemi listeden atıyordu. Giriş anında bunu bilmek mümkün değil, yani geleceği görme.
  - SL hedef mesafesinin %20'si olduğu için stop çok yakın; işlemlerin %48-51'i giriş mumunda kapanıyor
    ve neredeyse hepsi stop. Paper'da da aynı: 251 işlemin 130'u (%52) giriş mumunda kapandı, bunların
    kazanma oranı %4.6.
  - 28 Haziran'daki 5 pencere, kayıtlı işlem satırlarından (`data/harmonic_exit_optimizer_1h_90d_*50s_20260628T06*.json`)
    birebir yeniden üretildi; sonra filtre düzeltilerek tekrar hesaplandı:

    | Pencere | Raporlanan: günlük / kazanma / işlem / düşüş | Düzeltilmiş: günlük / kazanma / işlem / düşüş |
    |---|---|---|
    | Güncel | %1.585 / %31.6 / 580 / %42.5 | −%3.90 / %17.8 / 1198 / %97.4 |
    | 90 gün önce | %1.059 / %27.2 / 595 / %45.6 | −%4.13 / %16.2 / 1146 / %98.6 |
    | 180 gün önce | %0.836 / %28.8 / 580 / %58.6 | −%4.50 / %15.5 / 1145 / %98.5 |
    | 270 gün önce | %0.953 / %26.7 / 772 / %59.1 | −%6.06 / %14.5 / 1547 / %99.7 |
    | 360 gün önce (holdout) | %1.143 / %27.1 / 569 / %71.2 | −%4.03 / %16.2 / 1094 / %97.8 |

  - Kaldıraçsız (1x) bile güncel pencere günlük −%0.30. Yani strateji işlem başına zarar ediyor; sonucu
    kaldıraç değil, atılan işlemler pozitife çeviriyordu.
  - QualityTarget ayarları (2 pozisyon, kalite × √hedef sıralaması) da aynı replay'den geliyor: raporlanan
    günlük %0.50-1.73, düzeltilmiş 4x'te −%2.7 ile −%5.2, 10x'te −%8.4 ile −%14.1 (5 pencerenin hepsinde
    %95-100 düşüş).
  - Filtre düzeltildi (`>=`). Düzeltilmiş sonuçlar şu komutla yeniden üretilir:
    `node scripts/harmonic_exit_optimizer.cjs --replay-json=<dosya> --replay-combine=true --portfolio-replay=true --portfolio-score=target --portfolio-positions=10 --portfolio-extra-cost-bps=0`
- **Kalan küçük fark:** Düzeltilmiş backtest kazanma oranı %14.5-17.8, paper %11.6 (farklı dönemler).
  Motorlar arasında bilinen başka farklar da var, F1-6 altın testinde ölçülecek:
  - Backtest açık pozisyonun SL/TP'sini her mumda stratejinin son çıktısına göre güncelliyor
    (`pool_worker.py` `_apply_risk_update`); paper girişte sabitliyor.
  - Backtest tüm geçmişi görüyor; paper son 600 mumu.
  - Paper 130 günde 725 döngü çalıştı (saatlik 3120 mumun yaklaşık dörtte biri); bilgisayar kapalıyken
    sinyaller kaçtı.
- **Rapor:** `data/harmonic_exit_optimizer_*.md`, `data/harmonic_portfolio_candidate_20260628.md`

### EXP-017 · Harmonik V2 taramaları

- **Durum:** Kaldı
- **Tarih:** 2026-07-05 → 07-07
- **Sonuç:** V2 portföy matrisi (50 sembol, 15m / 1h / 4h, 3 ay - 2 yıl): hiçbir hücrede ortalama getiri
  pozitif değil; 1h 1 yılda −%19 (karlı sembol %10), 4h 1 yılda −%8 (karlı sembol %28). Kazanma oranı her
  yerde %15-20. ABCD ve çıkış taramalarında en iyi satırlar PF 0.98-1.31.
- **Rapor:** `data/harmonic_portfolio_matrix*.md`, `data/harmonic_*_sweep_v2_*.md`,
  `data/harmonic_pattern_breakdown_v2_*.md`

### EXP-018 · Harmonik dayanıklılık araması ve Yengeç nihai test

- **Durum:** Paper testte kaldı (EXP-007)
- **Tarih:** 2026-07-08
- **Sonuç:** Train/test ayrımında PF>1 kalan bearish pattern'ler: 3 Basamak (test'te 21 işlem), Yengeç
  (46 işlem), Derin Yengeç (129 işlem, test PF 1.02). Yengeç nihai test matrisi: 1h 1 yılda sembol başına
  ortalama 4.7 işlem, ortalama getiri %0.36, karlı sembol %33.
- **Ders:** Test'te 21-46 işlemlik PF, 380 sembollük bir portföyü başlatmak için yetersizdi; protokol
  eşikleri (holdout ≥30 işlem, çok varyant varsa PF ≥1.4 ve ≥200 işlem) o zaman olsaydı geçmezdi.
- **Rapor:** `data/harmonic_robustness_search_v2_*.md`, `data/harmonic_yengec_final_test_v2_*.md`

### EXP-019 · Haziran adaylarının görülmemiş veride testi

- **Durum:** Kaldı (üç aday da). Parametreler 2026-06-12'de sabitlendi; bu deneyde ayar yapılmadı.
- **Tarih:** başlangıç ve bitiş 2026-11-29 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-001'de 540 günlük veride seçilen üç profilin maliyet sonrası avantajı, seçimden sonraki
  5,5 ayda da sürüyor. Üçü de sembole özgü hipotez (aynı profiller tüm evrende ortalama negatifti).
  - **EXP-019a:** DEMA long TRXUSDT 1h. Trend takibi: DEMA 20/30 kesişimi, sadece long, TP yok, ters
    sinyalde çıkış.
  - **EXP-019b:** Donchian EMA-eğim ZECUSDT 1h. 55 mumluk kırılım, EMA 100 rejimi ve 48 mumda en az %0,5
    EMA eğimi, ADX ≥ 20, hacim ≥ 1,2 kat; stop 1,5 ATR, hedef 3,5R, sadece long.
  - **EXP-019c:** Donchian kırılım 0,30 ATR ZECUSDT 1h. 019b'nin eğim filtresi yerine kırılımın en az
    0,30 ATR olması şartı; geri kalanı aynı.
- **Strateji dosyası ve commit:** `python/strategies/dema_cross_trend.py` (a),
  `python/strategies/donchian_momentum.py` (b, c). Çalıştırmalar HEAD'i kayda yazar.
  - Haziran'da test edilen kod: DEMA dosyası `fb66ab1`'deki ile aynı. Donchian dosyası 2026-06-12
    08:35 UTC'de (filtre raporlarından bir dakika önce) kaydedilmiş, içeriği `0477e23`'teki ile aynı
    (sha256 karşılaştırıldı; EXP-004'teki "Haziran sürümü git'te yok" notu bu yüzden eksik).
  - O tarihten bu yana iki dosyada tek değişiklik F1-8 (`0855bed`): bekleme sayacı pencereden bağımsız
    mum numarasıyla; tam geçmişte işlemler aynı.
  - Altı çalıştırmanın kayıt satırında commit `d989e36`. Çalışma kopyasında F1-5 kirlilik kuralının eki
    vardı, commit'i sonra geldi (`bd4e08a`). Ek sadece holdout bakışlarının sayımını ve rapor metnini
    değiştirir; strateji, çekirdek ve backtest sonuçları `d989e36` ile aynı.
- **Semboller / periyot:** TRXUSDT 1h (a), ZECUSDT 1h (b, c); vadeli.
- **Veri bölümü:** 2024-12-19 → 2026-11-28.
  - 2024-12-19 Haziran raporlarının 540 günlük penceresinin başı. Haziran raporları 2026-06-12
    08:27-08:37 UTC'de üretildi; holdout bu yüzden 2026-06-13'ten başlar (`--holdout-from=2026-06-13`).
  - Holdout öncesi aracın varsayılanıyla 60:20 bölünür (geliştirme ve doğrulama). **İkisi de Haziran
    seçiminin verisi (örneklem içi);** tek görülmemiş parça holdout (2026-06-13 → 2026-11-28).
- **Parametreler (Haziran raporlarındaki gibi, hiçbiri aranmıyor):**
  - Hepsinde: `max_position_pct` 100, `stop_loss_mode` strategy, `exit_on_opposite_signal` true,
    kaldıraç 2x, büyüklük notional (sermayenin tamamı × kaldıraç).
  - a: `fast_period` 20, `slow_period` 30, `entry_mode` decc_cross, `cooldown_bars` 12, `allow_short`
    false, `use_take_profit` false.
  - b: `breakout_period` 55, `ema_period` 100, `ema_slope_lookback` 48, `min_ema_slope_pct` 0.5,
    `adx_min` 20, `min_volume_ratio` 1.2, `stop_atr` 1.5, `reward_risk` 3.5, `allow_long` true,
    `allow_short` false, `use_take_profit` true.
  - c: b ile aynı, eğim filtresi yerine `min_breakout_atr` 0.3 (`ema_slope_lookback` ve
    `min_ema_slope_pct` stratejinin varsayılanında: 24 ve 0).
  - Parametre komşuluğu (±%20, geliştirme + doğrulama): a için `fast_period`, `slow_period`,
    `cooldown_bars`; b için `breakout_period`, `ema_period`, `min_ema_slope_pct`, `stop_atr`,
    `reward_risk`; c için `breakout_period`, `ema_period`, `min_breakout_atr`, `stop_atr`,
    `reward_risk`.
- **Denenen varyant sayısı:** 1762, her aday için. Bu bir alt sınır: 2026-06-12 08:37 UTC'ye kadar
  üretilmiş 118 walk-forward raporundaki sembol × parametre kombinasyonu (`data/*.json`; 806'sı
  `donchian_momentum.py`, 114'ü `dema_cross_trend.py`). Üç aday bütün taramanın en iyileri olarak
  seçildi; bu yüzden sıkı eşikler geçerli.
- **Maliyet varsayımı:** komisyon 10 bps, kayma 2 bps, fonlama geçmiş (Binance), marjin izole (bakım
  %1), kaldıraç 2x.
- **Geçti/kaldı kriteri:** protokol 4. bölüm, sıkı eşiklerle: holdout PF ≥ 1,4 ve toplam işlem (üç
  parça) ≥ 200; ayrıca holdout ≥ 30 işlem, holdout ve maliyet ×1,5'te ortalama R > 0, pozitif pencere
  ≥ %60, holdout düşüşü ≤ geliştirmenin 1,5 katı, komşulukta PF > 1, holdout görülmemiş.
  - **Önceden bilinen:** Haziran'da 540 günde 86 (a), 82 (b), 108 (c) işlem vardı. Bu hızla 5,5 aylık
    holdout ile toplam 110-145 işlem beklenir; yani "toplam ≥ 200" büyük ihtimalle kalır ve aday bu
    veriyle "İleriye dönük teste hazır" olamaz. Deneyin asıl bilgisi holdout'un yönü (ortalama R, PF).
  - **Karar kuralı:** kriterlerin hepsi geçerse "İleriye dönük teste hazır", yoksa "Kaldı". Holdout'ta
    ortalama R ≤ 0 olan aday bu sembolde kapatılır.
- **Yürütme sırası:** üç aday holdout gizli çalıştırılır (kayda girer), sonra her birinin holdout'u bir
  kez gösterilir. Geliştirme ve doğrulama sonucu ne olursa olsun holdout gösterilir: ayar yapılmadığı
  için geliştirmeye dönülecek bir adım yok. b ve c aynı dosyayı kullanır; ikisi de holdout'a bakılmadan
  kayda girdiği için birbirini kirletmez (protokol 7. bölüm).
- **Sonuç:** maliyet ×1. Geliştirme 2024-12-19 → 2026-01-28, doğrulama 2026-01-29 → 2026-06-12, holdout
  2026-06-13 → 2026-11-28 (169 gün).

  **EXP-019a · DEMA long TRXUSDT 1h**

  | Dönem | İşlem | Ort. R | PF | Pozitif pencere | En büyük düşüş |
  |---|---|---|---|---|---|
  | Geliştirme | 70 | +0.601R | 1.49 | 6/9 | %15.5 |
  | Doğrulama | 20 | +0.196R | 1.21 | 2/3 | %8.8 |
  | Holdout | 23 | +0.286R | 1.10 | 2/4 | %15.3 |
  | Maliyet ×1,5 (holdout) | 23 | −0.051R | 0.91 | – | %17.2 |

  - Kalan kriterler: geliştirme + doğrulama 90 işlem (≥ 100), toplam 113 (≥ 200), holdout 23 (≥ 30),
    maliyet ×1,5'te ort. R ≤ 0, holdout PF 1,10 (≥ 1,4), komşuluk 4/6 (`slow_period` 24 ve 36'da PF ≤ 1).
  - Holdout getirisi %2,4 (günlük %0,014).

  **EXP-019b · Donchian EMA-eğim ZECUSDT 1h**

  | Dönem | İşlem | Ort. R | PF | Pozitif pencere | En büyük düşüş |
  |---|---|---|---|---|---|
  | Geliştirme | 68 | +0.345R | 1.53 | 5/9 | %47.3 |
  | Doğrulama | 21 | +0.588R | 1.67 | 3/3 | %31.3 |
  | Holdout | 30 | +0.158R | 1.13 | 2/4 | %42.9 |
  | Maliyet ×1,5 (holdout) | 30 | +0.116R | 1.08 | – | %43.7 |

  - Kalan kriterler: geliştirme + doğrulama 89 işlem (≥ 100), toplam 119 (≥ 200), holdout PF 1,13
    (≥ 1,4). Komşuluk 10/10.
  - Holdout getirisi %22,1 (günlük %0,118).

  **EXP-019c · Donchian kırılım 0,30 ATR ZECUSDT 1h**

  | Dönem | İşlem | Ort. R | PF | Pozitif pencere | En büyük düşüş |
  |---|---|---|---|---|---|
  | Geliştirme | 87 | +0.442R | 1.48 | 7/9 | %57.0 |
  | Doğrulama | 28 | +0.759R | 1.55 | 3/3 | %37.1 |
  | Holdout | 37 | +0.232R | 1.17 | 2/4 | %53.7 |
  | Maliyet ×1,5 (holdout) | 37 | +0.189R | 1.13 | – | %55.1 |

  - Kalan kriterler: toplam 152 işlem (≥ 200), holdout PF 1,17 (≥ 1,4). Gerisi geçti (komşuluk 10/10,
    pozitif pencere %75, holdout düşüşü geliştirmenin 1,5 katından az).
  - Holdout getirisi %44,0 (günlük %0,216).

- **Gözlemler:**
  - Yeni çekirdek Haziran'ı tutuyor: holdout öncesi 540 günde 90 / 89 / 115 işlem; Haziran'da eski
    motorla aynı aralıkta 86 / 82 / 108.
  - Avantaj görülmemiş veride sürdü ama zayıfladı. İşlem başına ort. R örneklem içine (geliştirme +
    doğrulama) göre %44-61 düştü: 0,51 → 0,29; 0,40 → 0,16; 0,52 → 0,23. PF 1,43-1,60'tan 1,10-1,17'ye
    indi; normal eşikle (PF ≥ 1,2) de geçmezdi.
  - Holdout'un 45 günlük dört penceresinin üçünde de ikisi pozitif, ikisi negatif.
  - Haziran'daki büyüklükle (sermayenin tamamı × 2x) Donchian'ın düşüşü %43-57; bu boyut canlıda
    taşınmaz. Risk bazlı büyüklükle getiri ve düşüş küçülür, R değişmez.
  - Fonlama küçük: holdout'ta 019a net 12,8 USDT aldı; 019b 31,9, 019c 78,6 USDT ödedi (1000 USDT
    başlangıç). Likidasyon yok.
- **Tuzak kontrol listesi:**
  - Otomatik doğrulandı: geleceği görme, repaint, kaldıraç (izole marjin, likidasyon 0), maliyet.
  - Hayatta kalan yanlılığı: tek sembol; sembole özgü hipotez.
  - Holdout'a bakış: her aday bir kez. 019c'nin raporundaki "2. bakış" 019b'nin bakışı (aynı dosya, başka
    deney). İki ayar da bakıştan önce kayıttaydı, bu yüzden kirletmez.
  - Az işlem: a ve b'de geliştirme + doğrulama 100'ün altında, a'da holdout 30'un altında.
- **Karar ve gerekçe:** üçü de **Kaldı** (önceden yazılan kural: kriterlerin hepsi geçmedi).
  - Hiçbirinde holdout ort. R ≤ 0 değil; "sembolde kapatılır" kuralı işlemedi.
  - Ama holdout PF eşiğin çok altında. Aynı ayarla daha uzun geçmişle tekrar çalıştırmak ayar değişikliği
    sayılmaz, ama kararı değiştiremez: işlem sayısı artar, holdout aynı kalır.
  - Bu adaylar Faz 3'e (ileriye dönük paper) geçmez.
- **Rapor dosyaları:** `data/experiments/EXP_019a_DEMA_long_TRXUSDT_1h_20261129-1614.md` (gizli) ve
  `-1622.md` (holdout gösterildi); 019b `-1618` / `-1626`, 019c `-1621` / `-1629` (aynı klasör, aynı ad
  biçimi). Çalıştırma kaydında 6 satır ([CALISTIRMALAR.md](CALISTIRMALAR.md)).
  - 019c'nin holdout raporundaki "önceki bakışlar aynı ayarla" ifadesi eksik; önceki bakış 019b'nindi.
    Rapor bundan sonra bunu ayrı yazıyor ("1 tanesi başka deneyde, bu ayar kayda girdikten sonra").
- **Sonraki adım:** Faz 2 listesinin 2. ve 3. maddesi ([02-YOL-HARITASI.md](../02-YOL-HARITASI.md)).
  - Bu iki strateji dosyası için 2026-06-13 sonrası veri artık görüldü. Aynı dosyalarla yeni bir ayar
    denenirse bu holdout kirli sayılır; görülmemiş veri bundan sonraki veri.

### EXP-020 · Tarayıcı V2 HTF Onay'ın görülmemiş veride testi

- **Durum:** Kaldı; Tarayıcı V2 HTF Onay kapatıldı. Ayarlar 2026-07-21'de sabitlendi; bu deneyde ayar
  yapılmadı.
- **Tarih:** başlangıç ve bitiş 2026-11-30 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Yengeç ve 3 Basamak bearish harmonik formasyonlarında short açan tarayıcı, üst periyotta
  aynı yönde formasyon onayı şartıyla, 380 sembollük portföyde maliyet sonrası pozitif beklenti veriyor.
  EXP-008'in paper testi 4 ayda 8 işlemle karar veremedi; bu deney aynı ayarı paper ile aynı çekirdekte
  (F1-7) ayarın sabitlendiği günden sonraki veride çalıştırıp işlem sayısını ve sonucu ölçer.
- **Strateji dosyası ve commit:** `python/strategies/harmonic_scanner_v2.py`, çekirdek
  `python/strategies/pine_harmonic_patterns.py`. Ayarlar dosyada kilitli: TP hedef 2, SL hedef
  mesafesinin 0,2'si, stop dokunuşla, en az 0,5 R/R, repaint açık, son 3 mumdaki formasyon, sadece
  Yengeç ve 3 Basamak bearish. Çalıştırmalar HEAD'i kayda yazar.
  - İki dosyanın bugünkü içeriği ana klasördeki dosyalarla aynı (sha256). Ana klasördeki son değişiklik
    tarihleri 2026-07-08 (tarayıcı) ve 2026-07-04 (çekirdek); yani paper testin (2026-07-21) kullandığı
    kod. Git'e ilk girişleri `0477e23`, o tarihten bu yana değişmediler.
  - Çalıştırma kaydındaki kod özeti sadece tarayıcı dosyasını kapsar, çekirdek dosyası özete girmez
    (aracın bilinen sınırı; çekirdek bu deneyde değişmedi).
  - HTF onayı Temmuz'da eski script'teydi (`scripts/harmonic_scanner_htf_confirm_paper.cjs`); bugün aynı
    kural portföy çekirdeğinde (`python/workers/portfolio_core.py`). Eski script'e göre farklar F1-7
    satırında: giriş ücreti girişte düşülüyor, giriş fiyatı hedefin maliyeti karşılayıp karşılamadığını
    da kontrol ediyor, kaçan mumların sinyali kaybolmuyor, pencere 600 yerine 500 mum.
- **Semboller / periyot:** paper testin kayıtlı 380 sembolü (`data/harmonic_scanner_htf_confirm_paper_report.json`,
  2026-07-21'de sabitlenmiş liste; bugünün hacmine göre yeniden seçilmiyor). Girişler 1h ve 4h. Onay: 1h
  girişi 4h ya da 1d'de, 4h girişi 1d'de, son 3 üst periyot mumu içinde aynı yönde formasyon ister. En
  fazla 15 pozisyon, pozisyon başına sermaye / 15, 1x, puan hedef uzaklığı, başlangıç 1000 USDT.
  - Mumlar Binance spot (paper testle aynı), fonlama Binance vadeli. Short ancak vadelide açılabildiği
    için fonlama zorunlu; vadeli kontratı olmayan semboller atlanır, sayısı raporda yazar.
- **Veri bölümü:** 2026-04-08 → 2026-11-29, `--holdout-from=2026-07-22`.
  - Ayar 2026-07-21 20:49 UTC'de paper test başlarken sabitlendi; holdout bu yüzden 2026-07-22'den
    başlar. HTF onayı o gün paper ile birlikte eklendi; 2026-07-08 → 07-21 arasındaki veri bu karar
    verilirken görülebiliyordu (V2 tarayıcının paper testi, EXP-007, o günlerde çalışıyordu).
  - Başlangıç 2026-04-08: Temmuz aramasının test döneminin (son 91 gün) başı. Holdout öncesi
    (2026-04-08 → 07-21, 105 gün) aracın varsayılanıyla 60:20 bölünür (geliştirme ve doğrulama). **İkisi
    de Temmuz seçiminin verisi (örneklem içi);** tek görülmemiş parça holdout (2026-07-22 → 2026-11-29,
    131 gün).
  - Neden daha uzun değil: tarayıcı her mumda 500 mumluk pencereyi baştan tarıyor (çağrı başına ~7 ms,
    zamanın tamamı zigzag hesabı). 380 sembolde 236 gün maliyet senaryosu başına ~5-6 saat sürer. Temmuz
    aramasının bütün yılı (2025-07-08'den) senaryo başına ~12 saat sürer ve worker isteği Node'un tek metin
    sınırına (~512 MB) dayanır.
- **Parametreler:** aranmıyor; strateji dosyasındaki kilitli ayarlar. `--params` verilmez.
  - Parametre komşuluğu ölçülmez: ana ayarlar dosyada kilitli (her çağrıda üstüne yazılır), ±%20
    değiştirilecek serbest bir ana parametre yok. "Komşulukta PF > 1" kriteri "ölçülmedi" kalır; bu
    yüzden aday bu deneyle "İleriye dönük teste hazır" olamaz.
- **Denenen varyant sayısı:** 311 (alt sınır). Temmuz'daki V2 yolu: 32 formasyon/yön kırılımı
  (`harmonic_pattern_breakdown_v2_2026-07-07*`), 32 çıkış ayarı (`harmonic_exit_sweep_v2_*`), 20 AB=CD
  ayarı (`harmonic_abcd_sweep_v2_*`), 18 formasyon × yön × rejim kombinasyonu (EXP-018) = 102. Aynı
  çekirdekle Haziran'daki çıkış optimizasyonu (EXP-016) yaklaşık 209 varyant. HTF onay ayarı (4h/1d,
  3 mum) için kayıtlı bir tarama yok; 2026-07-08 → 07-21 arasında `data/`'da harmonik rapor üretilmemiş.
  Sıkı eşikler geçerli.
- **Maliyet varsayımı:** komisyon 10 bps, kayma 2 bps, fonlama geçmiş (Binance vadeli), kaldıraç 1x
  (marjin modeli gerekmez).
- **Geçti/kaldı kriteri:** protokol 4. bölüm, sıkı eşiklerle: holdout PF ≥ 1,4 ve toplam işlem ≥ 200;
  ayrıca holdout ≥ 30 işlem, holdout ve maliyet ×1,5'te ortalama R > 0, pozitif pencere ≥ %60, holdout
  düşüşü ≤ geliştirmenin 1,5 katı, holdout görülmemiş. Komşuluk ölçülmediği için (yukarıda) en iyi sonuç
  "kriterler komşuluk dışında geçti" olur.
  - **Önceden bilinen:** eski paper testinde 131 günde 8 kapanan işlem ve 181 HTF onayından geçmeyen
    sinyal vardı. Yeni çekirdekte kaçan mum kaybolmadığı için sayı artabilir ama holdout ≥ 30 işlem
    büyük ihtimalle kalır. Deneyin asıl bilgisi işlem sayısı ve holdout'un yönü.
  - **Karar kuralı:** kriterlerin hepsi geçerse "İleriye dönük teste hazır" (burada komşuluk yüzünden
    mümkün değil), yoksa "Kaldı". Holdout'ta ortalama R ≤ 0 ise Tarayıcı V2 HTF Onay kapatılır ve paper
    portföyü yeniden açılmaz. Holdout pozitif ama işlem az ise karar "Kaldı (yetersiz örnek)"; ayar
    değiştirilmeden daha uzun ileriye dönük veri beklenir.
- **Yürütme sırası:** tek çalıştırma, holdout gösterilerek (`--show-holdout`).
  Ayarlar kilitli ve değiştirilecek bir şey yok; önce gizli çalıştırmak sadece süreyi ikiye katlar
  (protokol gizli ön çalıştırmayı şart koşmuyor). Satır holdout gösterilmeden önce kayda yazılır. Kayıtta
  bu deneyin ve bu strateji dosyasının önceki satırı yok; bakış 1. bakış olur.
  - `--jobs=2` (4 maliyet senaryosu ikişer paralel, toplam ~12 saat; worker başına ~2,5-3 GB bellek:
    ~3,4 milyon mum, 1140 strateji kopyası ve onların durumu), `--timeout-min=900`. Bu ayar aracın yeni seçeneği (worker süre sınırı,
    varsayılan 60 dakika); sonuçları etkilemez.
  - Hız için önceden bir deneme çalıştı: `--no-log`, ilk 20 sembol, 2026-03-01 → 04-30 (Temmuz seçiminin
    gördüğü veri, holdout yok). Sadece süre ölçüldü; sonucu bu deneyde kullanılmaz.
- **Sonuç:** maliyet ×1. Geliştirme 2026-04-08 → 06-25 (79 gün), doğrulama 06-26 → 07-21 (26 gün), holdout
  2026-07-22 → 11-29 (131 gün). 380 sembolün hiçbiri atlanmadı; işlemlerin hepsi short.

  | Dönem | İşlem | Ort. R | PF | Pozitif pencere | En büyük düşüş |
  |---|---|---|---|---|---|
  | Geliştirme | 93 | +0.165R | 1.44 | 1/2 | %4.5 |
  | Doğrulama | 9 | +1.570R | 1.20 | 1/1 | %2.5 |
  | Holdout | 100 | −0.372R | 0.54 | 0/3 | %9.8 |
  | Maliyet ×1,5 (holdout) | 100 | −0.429R | 0.52 | – | %10.1 |

  - Holdout getirisi −%8,4 (günlük −%0,067). Kazanma %13 (13/100); kazanan işlem ort. +4,54R, kaybeden
    −1,11R. Bu oranla başabaş için ~%20 kazanma gerekir; holdout öncesinde %23,5'ti.
  - Holdout ort. R maliyet senaryolarında: maliyetsiz −0,258R (PF 0,59), ×1 −0,372R, ×1,5 −0,429R,
    ×2 −0,486R. Kayıp maliyetten değil.
  - Kalan kriterler: holdout ort. R (×1 ve ×1,5), holdout PF 0,54 (≥ 1,4), pozitif pencere %33 (≥ %60),
    holdout düşüşü %9,8 (≤ geliştirmenin 1,5 katı, %6,7). İşlem sayıları geçti: 102 / 202 / 100.
    Komşuluk ölçülmedi.
- **Gözlemler:**
  - İşlem sayısı sorunu çözüldü: holdout'ta 100 işlem, 70 sembolde (90'ı 1h, 10'u 4h; 87 stop, 12 hedef,
    1 test sonunda açık).
  - Holdout öncesindeki artının tamamı Temmuz seçiminden hemen önceki iki aydan. 2026-04-08 → 05-22
    penceresinde 71 işlem −0,36R (PF 0,76); 05-23 → 07-21 arasında 31 işlem +1,77R. Holdout'un 45 günlük
    üç penceresi −0,56R, −0,26R ve −0,01R.
  - Fonlama küçük: holdout'ta net 1,78 USDT alındı (1000 USDT başlangıç). Likidasyon yok (1x).
  - Eski paper (EXP-008) aynı 131 günde 8 kapanan işlem ve 1 açık pozisyon kaydetti, backtest 100. Paper
    script'i 3144 saatin sadece 732'sinde çalıştı (raporundaki döngü sayısı) ve kaçan mumları sonradan
    taramıyordu.
    - Paper'ın 8 işleminden 6'sı backtest'te aynı saatte aynı sonuçla var (QTUM, LUMIA ×2, XRP, PSG, ME).
      ENSO'da giriş saati farklı, ikisinde de stop.
    - TURBO'da paper 2026-10-30'da hedef yazdı (+5,96 USDT); backtest 2026-08-04 16:00'da stop. O mumun
      tepesi 0,00084, stop 0,00082461: stop gerçekten vurulmuş, paper kaçırmış. Doğru işlense paper'ın
      gerçekleşen sonucu +5,13 yerine yaklaşık −2,2 USDT olurdu.
  - Rapordaki kod özeti (`sha256 36971fa98fed`) çalışma kopyasının CRLF satır sonlu hali
    (`core.autocrlf=true`). Satır sonları LF'e çevrilince `8c9771ce…`: ana klasördeki dosya ve `0477e23`
    ile aynı, kod aynı. Kod özetinin satır sonuna bağlı olması aracın sınırı: aynı ayarı LF'li bir
    kopyadan çalıştırmak farklı ayar sayılır (temkinli yönde hata, holdout'u kirli gösterir).
  - Çalıştırma 14,3 saat sürdü (51 602 sn; 4 senaryo ikişer paralel). Commit `9e11119`; çalışma
    kopyasında commit edilmemiş `--timeout-min` değişikliği vardı (sadece süre sınırı, sonucu etkilemez).
- **Tuzak kontrol listesi:**
  - Otomatik doğrulandı: geleceği görme, repaint (her mumda son 500 mum, paper ile aynı), kaldıraç (1x),
    az işlem, maliyet.
  - Hayatta kalan yanlılığı: paper için 2026-07-21'de sabitlenmiş 380 sembol; bugünün listesine göre
    seçilmedi. Hepsi veri verdi.
  - Holdout'a bakış: 1. bakış, kayıtta önceki satır yok.
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: holdout ort. R ≤ 0 (−0,37) olduğu için
  Tarayıcı V2 HTF Onay kapatıldı; paper portföyü yeniden açılmaz.
  - Sonuç yetersiz örnekten değil: holdout'ta 100 işlem var, 45 günlük üç pencerenin hiçbiri pozitif değil.
  - Temmuz'un harmonik adaylarının hepsi artık kaldı: EXP-006, EXP-007 ve EXP-008 (bu deneyle).
- **Rapor dosyası:** `data/experiments/EXP_020_Tarayici_V2_HTF_Onay_20261130-1924.md` / `.json`. Çalıştırma
  kaydında 1 satır ([CALISTIRMALAR.md](CALISTIRMALAR.md)).
- **Sonraki adım:** Faz 2 listesinin 3. maddesi, EXP-013c ([02-YOL-HARITASI.md](../02-YOL-HARITASI.md)).
  - Eski HTF onay paper script'i hâlâ 1 açık pozisyonu izliyor (yeni işlem açmıyor). Bu kararla yeniden
    açılmaz.
  - Bu strateji dosyası için 2026-07-22 sonrası veri artık görüldü.

### EXP-021 · Günlük trend, sadece long, büyük coinler (spot)

- **Durum:** Kaldı. Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-01 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Günlük kapanış 100 günlük basit ortalamayı yukarı kesince açılan, kapanış ortalamanın altına
  inince kapanan long pozisyon, 2018 sonunun en likit 10 coininde maliyet sonrası pozitif beklenti veriyor.
  - Gerekçe: kayıtta görülmemiş veride pozitif yönünü koruyan tek aile trend takibi (EXP-019: üç aday
    holdout'ta ort. R +0,16 ile +0,29). 1h'de maliyet ve gürültü avantajı yiyordu; günlükte işlem az,
    maliyetin payı küçük.
  - Bu kural bu projede hiç çalıştırılmadı.
- **Strateji dosyası ve commit:** `python/strategies/daily_trend_sma_long.py` (yeni). Çalıştırmalar HEAD'i
  kayda yazar.
  - Giriş: önceki kapanış önceki SMA'nın altında ya da eşit, son kapanış SMA'nın üstünde → sonraki açılışta
    long.
  - Çıkış: kapanış SMA'nın altında → sonraki açılışta; ya da ilk stop.
  - İlk stop: sinyal kapanışı − 3 × ATR(14). ATR gerçek aralığın son 14 mumluk basit ortalaması. Stop
    sonradan taşınmaz. Kâr hedefi ve short yok.
  - Testler: `tests/dailyTrendSma.test.ts` (3 test: kesişim ve çıkış, stop, tohumlu rastgele yürüyüşte her
    işlemin testin kendi modeliyle aynı olması) ve 500 mumluk pencere ile tüm geçmişin aynı işlemleri
    vermesi (`tests/executionParity.test.ts`). Kod 8 yerden bilerek bozuldu, hepsi yakalandı.
- **Parametrelerin kaynağı:** 100 günlük ortalama ve 3 ATR yaygın kullanılan değerler; bu projenin verisinde
  aranmadı. Ayarı yazan (Claude) piyasanın 2019-2026 seyrini genel hatlarıyla biliyor; bu bilgiyle ayar
  aranmadı ya da değiştirilmedi.
- **Semboller / periyot:** 1d. Binance spot USDT paritelerinin Aralık 2018 USDT hacmine göre ilk 10'u,
  2019-01-01'den önce en az 150 günlük verisi olanlar arasından: BTC, ETH, XRP, EOS, TRX, BNB, ADA, XLM,
  LTC, NEO.
  - Sıralama bugünün listesine bakmaz; Binance'te işlemi kapanmış pariteler de girdi (`exchangeInfo`'da
    BREAK durumundakiler). 2018-11-16'da listelenen BCHABC (3.) ve BCHSV (6.) 150 günlük veri şartı
    yüzünden dışarıda.
  - EOSUSDT'nin verisi 2025-05-26'da bitiyor (işlem kapandı). Açık pozisyonu varsa son mumunun
    kapanışından kapanır (`end_of_test`, çıkış tarihine göre holdout'a yazılır).
  - Portföy: en fazla 10 pozisyon (her sembol kendi yerinde), pozisyon başına sermaye / 10, spot, 1x,
    başlangıç 1000 USDT.
- **Veri bölümü:** 2019-01-01 → 2026-11-30, `--holdout-from=2025-04-01` (holdout 609 gün, ~%21).
  - Öncesi aracın varsayılanıyla 60:20 bölünür (geliştirme ~2019-01 → 2023-08, doğrulama ~2023-08 →
    2025-03).
  - Pencereler 90 gün, örtüşmeyen (`--window-days=90`).
  - `--history-bars=150`: strateji 102 mum ister. Varsayılan 500 olsaydı 2018'de listelenen semboller 2019
    sonuna kadar işlem yapamazdı. Pencereden bağımsızlık testle doğrulandı.
- **Parametreler:** `sma_period` 100, `atr_period` 14, `stop_atr` 3. Komşuluk: `sma_period` ve `stop_atr`
  ±%20 (geliştirme + doğrulama).
- **Denenen varyant sayısı:** 1. Normal eşikler.
- **Maliyet varsayımı:** komisyon 10 bps, kayma 2 bps; spot, fonlama ve kaldıraç yok.
- **Geçti/kaldı kriteri:** protokol 4. bölüm, normal eşikler: geliştirme + doğrulama ≥ 100 işlem, holdout
  ≥ 30 işlem, holdout ve maliyet ×1,5'te ortalama R > 0, holdout PF ≥ 1,2, pozitif pencere ≥ %60, holdout
  düşüşü ≤ geliştirmenin 1,5 katı, komşulukta PF > 1, sadece long.
  - **Önceden bilinen:** yok.
  - **Karar kuralı:**
    - Kriterlerin hepsi geçerse "İleriye dönük teste hazır" (Faz 3, paper).
    - Holdout'ta ortalama R ≤ 0 ise kapatılır.
    - Holdout pozitif ama 30 işlemden az ise "Kaldı (yetersiz örnek)"; ayar değiştirilmeden ileriye dönük
      veri beklenir.
    - Diğer durumlarda "Kaldı".
    - Geliştirme + doğrulamada ortalama R ≤ 0 çıkarsa holdout gösterilmez ve kapatılır; holdout başka bir
      ayar için harcanmaz.
- **Yürütme sırası:**
  1. Holdout gizli çalıştırma (komşulukla birlikte). İşlemler elle kontrol edilir: giriş ve çıkış zamanları,
     stop, EOS'un sonu. Amaç hata aramak, ayar değil. Hata bulunursa düzeltilip kayda yazılır; parametre
     değişmez.
  2. Geliştirme + doğrulamada ortalama R > 0 ise holdout bir kez gösterilir.
- **Sonuç:** maliyet ×1. Geliştirme 2019-01-01 → 2023-09-08, doğrulama 2023-09-09 → 2025-03-31, holdout
  2025-04-01 → 2026-11-30 (609 gün). 10 sembolün hiçbiri atlanmadı; işlemlerin hepsi long.

  | Dönem | İşlem | Ort. R | PF | Pozitif pencere (90 gün) | En büyük düşüş | Getiri |
  |---|---|---|---|---|---|---|
  | Geliştirme | 374 | +0.768R | 1.44 | 10/19 | %69.0 | +%320 |
  | Doğrulama | 136 | +0.962R | 2.94 | 3/6 | %34.8 | +%114 |
  | Holdout | 110 | +0.026R | 0.89 | 2/7 | %26.4 | −%3,9 |
  | Maliyet ×1,5 (holdout) | 110 | +0.014R | 0.86 | – | %27.1 | – |

  - Holdout'ta kazanma %18; ortanca işlem −0,23R. En iyi iki işlem çıkarılınca ort. R −0,08. Maliyetsiz
    de PF 0,96 (ort. R +0,05).
  - Kalan kriterler: holdout PF 0,89 (≥ 1,2), pozitif pencere %47 (32 pencerenin 15'i; ≥ %60). Pozitif
    pencere holdout'tan önce de kalıyordu (%52).
  - Geçenler: işlem sayıları (510 / 110), holdout ort. R > 0 (+0,026) ve ×1,5'te > 0 (+0,014), holdout
    düşüşü (%26,4; geliştirmenin 1,5 katı %104, eşik geliştirmedeki büyük düşüş yüzünden anlamsız),
    komşuluk 4/4 (`sma_period` 80/120, `stop_atr` 2,4/3,6; PF 1,79-1,85), sadece long.
- **Gözlemler:**
  - Holdout öncesindeki artı birkaç büyük trendden. Ortalama +0,82R'nin çoğu 2020-21 boğasındaki işlemlerden
    (ETH, BTC, ADA, BNB: +40R ile +70R) ve 2024 sonundaki iki işlemden (XRP, XLM: +27R, +31R). Kazanma oranı
    her dönemde %17-18. Bu çapta bir trend gelmeyince sonuç başabaş; holdout'un en iyi işlemi +5,9R.
  - R ile para farklı: holdout ort. R hafif artı ama PF 0,89 ve getiri −%3,9. Büyüklük riske göre değil
    sermayeye göre (sermaye / 10); stop mesafesi geniş işlemlerde 1R daha çok para. Holdout'taki stoplu
    kayıplar bunlardan (ör. 2025-10-10 ADA, −1R, −151 USDT).
  - Geliştirmedeki %69 düşüş 1x spotta bile büyük. Raporda sermaye eğrisi yok, zamanı kesin değil; ama
    2021-09 → 2022-12 arasındaki beş pencerenin hepsi eksi (toplam yaklaşık −%50) ve 2021 Mart-Haziran
    penceresinin kendi içindeki düşüşü %45. Ayı piyasasında yanlış kesişimler üst üste zarar ediyor.
  - Pencere getirisi ile pencere R'si ters düşebiliyor: işlem çıkış tarihinin penceresine yazılıyor, getiri
    ise açık pozisyonların piyasa değeriyle. Uzun süren kazançlı işlemler bu yüzden başka pencerelerde
    görünüyor (ör. pencere 9: kapanan işlemler eksi, getiri +%177).
  - EOS'un verisi 2025-05-26'da bitti; o gün açık olan pozisyon son kapanıştan kapandı (`end_of_test`,
    +147 USDT, holdout'ta).
- **Elle kontrol (gizli çalıştırmadan sonra, holdout'tan önce):** BTC ve EOS'un geliştirme + doğrulama
  işlemleri Binance günlük mumlarından bağımsız bir modelle yeniden hesaplandı; 41 ve 52 işlemin giriş,
  çıkış tarihleri ve çıkış sebepleri raporla birebir aynı. Hata bulunmadı, kod ve ayar değişmedi.
- **Tuzak kontrol listesi:**
  - Otomatik doğrulandı: geleceği görme, repaint (strateji son 150 mumu görüyor; pencereden bağımsızlık
    testle doğrulandı), kaldıraç (yok), az işlem, maliyet.
  - Hayatta kalan yanlılığı: liste Aralık 2018 hacmine göre, kapanmış pariteler de sıralamaya girdi; iki BCH
    çatalı veri şartıyla dışarıda kaldı (yukarıda). EOS'un işlem kapanışı teste dahil.
  - Holdout'a bakış: 1. bakış; önce gizli çalıştırma (kayıtta 2 satır, aynı ayar).
- **Karar ve gerekçe:** **Kaldı** (önceden yazılan kural: kriterlerin hepsi geçmedi; holdout ort. R > 0 ve
  ≥ 30 işlem olduğu için "kapatılır" ve "yetersiz örnek" kuralları işlemedi).
  - Holdout'ta avantaj fiilen sıfır: ort. R +0,03, PF 0,89, 7 pencerenin 2'si pozitif.
  - Kural büyük trend yıllarında kazanıyor, arada para kaybediyor; holdout'taki 20 ayda o çapta bir
    trend yoktu. İleriye dönük teste geçmez.
- **Rapor dosyaları:** `data/experiments/EXP_021_Gunluk_trend_SMA_long_20261201-1551.md` (gizli) ve
  `-1552.md` (holdout gösterildi), `.json` ile. Çalıştırma kaydında 2 satır ([CALISTIRMALAR.md](CALISTIRMALAR.md)).
  - Kayıt satırları `@ 5fcb6f8 (commit edilmemiş değişiklik)` diyor: strateji dosyası çalıştırmadan sonra
    commit edildi (`5f175b4`). Rapordaki kod özeti (`sha256 df3c0f3a1306`) commit edilen dosyayla aynı.
- **Sonraki adım:** önerilen ikinci hipotez (listeleme sonrası düşüş, short). Bu strateji dosyası için
  2025-04-01 sonrası veri artık görüldü.

### EXP-022 · 4 saatlik kanal kırılımı (turtle), long ve short, 30 likit vadeli

- **Durum:** Kaldı. Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-02 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı; bitiş tarihi
  çalıştırmadan önce 2026-12-01'den 11-30'a çekildi, çünkü araç bugünden önceki bir gün istiyor ve makinenin
  UTC tarihi henüz 12-01'di)
- **Hipotez:** 4 saatlik mumlarda kapanış önceki 20 günün en yükseğini kırınca long, en düşüğünü kırınca
  short açan, ters yönde 10 günlük kanal kırılınca kapanan kural ("turtle" System 1, filtresiz),
  2026-06-19'un en likit 30 Binance vadeli kontratında maliyet ve fonlama sonrası pozitif beklenti veriyor.
  - Gerekçe: kayıtta görülmemiş veride yönünü artıda tutan tek aile trend takibi (EXP-019: holdout ort. R
    +0,16 ile +0,29, PF 1,10-1,17). EXP-021'den (günlük, sadece long, 10 büyük coin, holdout'ta başabaş)
    farkları: short tarafı, 30 sembol, 4h (aynı gün sayısıyla daha erken tepki).
  - Bu kural bu projede hiç çalıştırılmadı. Yakın aileler: EXP-013 e) (4h ortalama kesişimi, volatiliteye
    göre ağırlık; Haziran'da sembol listesine bağlı çıktı) ve EXP-019b/c (Donchian, sadece long, tek sembol,
    filtreli).
- **Strateji dosyası ve commit:** `python/strategies/donchian_turtle_ls.py` (yeni). Çalıştırmalar HEAD'i
  kayda yazar.
  - Giriş: kapanış önceki 20 günün (4h'de 120 mum, sinyal mumu hariç) en yükseğinin üstünde → sonraki
    açılışta long; en düşüğünün altında → short.
  - Çıkış: long'da kapanış önceki 10 günün (60 mum) en düşüğünün altında, short'ta en yükseğinin üstünde →
    sonraki açılışta; ya da ilk stop. Aynı mumda ters yöne geçiş yok; yeni giriş yeni bir 20 günlük
    kırılım ister.
  - İlk stop: sinyal kapanışı ∓ 2N. N: son 20 günün günlük eşdeğer gerçek aralığının ortalaması (son 120
    mum sondan 6'şar mumluk 20 gruba bölünür; her grubun aralığı önceki grubun kapanışına göre). 1d mumda
    bu klasik 20 günlük ATR. Stop sonradan taşınmaz. Kâr hedefi yok.
  - Testler: `tests/donchianTurtle.test.ts` (3 test: 4h ve 1d'de kırılım, çıkış ve stop; long ve short
    stop; açılış boşluklu tohumlu rastgele yürüyüşte her işlemin testin kendi modeliyle aynı olması) ve
    500 mumluk pencere ile tüm geçmişin aynı işlemleri vermesi (`tests/executionParity.test.ts`, 1h veride
    kısa günlerle). Kod 10 yerden bilerek bozuldu, hepsi yakalandı.
- **Parametrelerin kaynağı:** 20 / 10 gün ve 2N turtle kuralının bilinen değerleri; bu projenin verisinde
  aranmadı. 4h periyodu ve N'nin 4h'de günlük eşdeğerle hesaplanması çalıştırmadan önce seçildi. Ayarı
  yazan (Claude) piyasanın Haziran 2026'ya kadarki seyrini genel hatlarıyla biliyor; holdout bu yüzden
  2026-06-20'den başlıyor (Haziran çalışmalarından da sonra).
- **Semboller / periyot:** 4h, vadeli (USDT perpetual). 2026-05-20 → 06-19 vadeli USDT hacmine göre ilk 30
  kontrat; stabil coinler, TradFi ve endeks kontratları hariç, o pencerede Binance spot'ta aynı adla en az
  25 gün işlem görmüş olanlar: BTC, ETH, SOL, ZEC, XRP, WLD, BNB, NEAR, DOGE, XLM, SUI, ALLO, ADA, TAO, ENA,
  ONDO, TON, FIL, AVAX, LINK, BCH, ASTER, TRUMP, EDEN, INJ, HOME, UNI, STG, OPN, FIDA.
  - Sıralama bugünün listesine bakmaz; sonradan kapanan kontratlar da girdi (TON ve STG bugün kapalı).
    Verisi biten sembolde açık pozisyon son mumunun kapanışından kapanır (`end_of_test`).
  - Spot şartı aracın sınırı: araç fiyatı spot'tan, fonlamayı vadeliden alıyor. Hacimde ilk 43'ün 13'ü bu
    yüzden dışarıda: HYPE ve LIT (o pencerede aynı adlı spot işlem görmemiş), 1000PEPE, LAB, BEAT, H, BSB,
    VELVET, ESPORTS, PLAY, SKYAI, SIREN, VVV (spot paritesi yok). Liste bu yüzden spot'u olan, görece eski
    coinlere kayık.
  - Liste 2026-06-19'a göre: geliştirme ve doğrulama için hayatta kalan yanlılığı var (o gün likit olan
    coinler), holdout için yok.
  - Holdout öncesi 2026 verisinde (2026-01-01 → 06-19) giriş sayımı ayda ~30 (stopsuz, sadece sayı;
    getiri hesaplanmadı). Holdout'ta beklenen ~150 işlem.
  - Portföy: en fazla 30 pozisyon (her sembol kendi yerinde), pozisyon başına sermaye / 30, 1x, başlangıç
    1000 USDT.
  - Seçim ve sayım script'leri: ana klasörde `data/experiments/EXP-022_hazirlik/`.
- **Veri bölümü:** 2024-06-20 → 2026-11-30, `--holdout-from=2026-06-20` (holdout 164 gün).
  - Öncesi aracın varsayılanıyla 60:20 bölünür (geliştirme ~2024-06 → 2025-12, doğrulama ~2025-12 →
    2026-06). İkisi de ayarı yazanın genel bilgisinin içinde; tek görülmemiş parça holdout.
  - Pencereler 45 gün, örtüşmeyen (varsayılan).
  - `--history-bars=150`: strateji 121 mum ister. Pencereden bağımsızlık testle doğrulandı.
- **Parametreler:** `entry_days` 20, `exit_days` 10, `atr_days` 20, `stop_n` 2. Komşuluk: `entry_days`,
  `exit_days` ve `stop_n` ±%20 (geliştirme + doğrulama).
- **Denenen varyant sayısı:** 1. Normal eşikler.
- **Maliyet varsayımı:** komisyon 10 bps, kayma 2 bps, fonlama geçmiş (Binance vadeli), kaldıraç 1x
  (marjin modeli gerekmez).
- **Geçti/kaldı kriteri:** protokol 4. bölüm, normal eşikler: geliştirme + doğrulama ≥ 100 işlem, holdout
  ≥ 30 işlem, holdout ve maliyet ×1,5'te ortalama R > 0, holdout PF ≥ 1,2, pozitif pencere ≥ %60, holdout
  düşüşü ≤ geliştirmenin 1,5 katı, komşulukta PF > 1.
  - **Önceden bilinen:** EXP-019 (trend takibi holdout'ta hafif artı, PF eşiğin altında), EXP-021 (günlük
    long-only trend 2025-04 → 2026-11'de başabaş), EXP-013 e).
  - **Karar kuralı:**
    - Kriterlerin hepsi geçerse "İleriye dönük teste hazır" (Faz 3, paper).
    - Holdout'ta ortalama R ≤ 0 ise kapatılır.
    - Holdout pozitif ama 30 işlemden az ise "Kaldı (yetersiz örnek)"; ayar değiştirilmeden ileriye dönük
      veri beklenir.
    - Diğer durumlarda "Kaldı".
    - Geliştirme + doğrulamada ortalama R ≤ 0 çıkarsa holdout gösterilmez ve kapatılır; holdout başka bir
      ayar için harcanmaz.
- **Yürütme sırası:**
  1. Holdout gizli çalıştırma (komşulukla birlikte). İşlemler elle kontrol edilir: BTC'nin ve 2025'te
     listelenen bir coinin geliştirme + doğrulama işlemleri Binance 4h mumlarından bağımsız bir modelle
     yeniden hesaplanır (yön, giriş, çıkış, sebep, stop). Amaç hata aramak, ayar değil. Hata bulunursa
     düzeltilip kayda yazılır; parametre değişmez.
  2. Geliştirme + doğrulamada ortalama R > 0 ise holdout bir kez gösterilir.
- **Sonuç:** maliyet ×1. Geliştirme 2024-06-20 → 2025-12-19, doğrulama 2025-12-20 → 2026-06-19, holdout
  2026-06-20 → 2026-11-30 (164 gün). 30 sembolün hiçbiri atlanmadı.

  | Dönem | İşlem (long/short) | Ort. R | PF | Pozitif pencere (45 gün) | En büyük düşüş | Getiri |
  |---|---|---|---|---|---|---|
  | Geliştirme | 495 (225/270) | +0.163R | 0.95 | 5/12 | %35.8 | +%7,9 |
  | Doğrulama | 204 (101/103) | +0.210R | 1.26 | 2/4 | %22.3 | +%7,4 |
  | Holdout | 152 (73/79) | +0.617R | 2.11 | 3/4 | %13.1 | +%22,1 |
  | Holdout, sadece kapanan işlemler | 126 | +0.368R | 1.26 | – | – | +78 USDT |
  | Maliyet ×1,5 (holdout) | 152 | +0.605R | 2.08 | – | %13.2 | – |

  - Kalan kriterler: pozitif pencere %50 (20 pencerenin 10'u; ≥ %60) ve komşuluk 4/6 (`exit_days` 8 ve
    12'de PF 0,94). İkisi de holdout'tan önce kalmıştı (pencere 16'nın 7'si).
  - Geçenler: işlem sayıları (699 / 152), holdout ort. R > 0 ve maliyet ×1,5'te > 0, holdout PF 2,11,
    holdout düşüşü (%13,1; eşik %53,7).
- **Gözlemler:**
  - **Holdout'un başlık rakamları çoğunlukla açık pozisyonlardan.** 152 işlemin 26'sı veri bittiğinde
    (2026-11-30) açık olan short'lar; son kapanıştan kapatıldılar (`end_of_test`). Holdout kârının %77'si
    (+262 / +340 USDT) bunlardan. Çoğu Ekim-Kasım'da açılmış; Kasım'daki genel düşüşün kesildiği yerdeki
    değerleri, sonuçları kesin değil.
  - Sadece kapanan holdout işlemleri: 126 işlem, ort. R +0,37, PF 1,26, +78 USDT (5,4 ayda ~%7,8).
    Geliştirme + doğrulamadan iyi (ort. R +0,18, PF 1,03), PF eşiğin (1,2) hemen üstünde.
  - Kâr az sayıda işlemde (trend takibinin olağan profili): holdout'ta ortanca işlem −0,38R; en iyi iki
    işlem (NEAR ve ZEC long, +16,8R ve +16,3R) çıkarılınca ort. R +0,40, en iyi 10 çıkarılınca +0,10.
  - Çıkış ayına göre holdout: Haziran'ın son 10 günü +55, Temmuz −49, Ağustos −49, Eylül +47, Ekim +54,
    Kasım +282 USDT. Temmuz ve Ağustos'ta zarar; Eylül-Ekim'de long'lar, Kasım'da short'lar kazandı.
    Kasım'da 30 sembolün hepsi aynı yönde olduğu için o işlemler birbirinden bağımsız değil, fiilen tek bir
    piyasa yönü.
  - Kazanan yön dönemden döneme değişiyor: geliştirmede long'lar +373, short'lar −429 USDT; doğrulamada
    long'lar −94, short'lar +203; holdout'ta ikisi de artı (+118 / +222).
  - Holdout'ta 30 sembolün 24'ü artı; en çok NEAR (+62) ve ZEC (+42), en kötü INJ (−33 USDT).
  - R ile para yine farklı: geliştirmede ort. R +0,16 ama PF 0,95. Büyüklük sermayeye göre (sermaye / 30);
    stopu dar işlemler büyük R'li ama küçük tutarlı, geniş stoplu kayıplar daha çok para götürüyor.
  - Fonlama küçük: holdout'ta net 8 USDT ödendi, doğrulamada 53 USDT alındı.
- **Elle kontrol (gizli çalıştırmadan sonra, holdout'tan önce):** BTC, ASTER (2025'te listelendi) ve TON
  (sonradan kapandı) geliştirme + doğrulama işlemleri Binance spot 4h mumlarından bağımsız bir modelle
  yeniden hesaplandı; 30, 8 ve 20 işlemin yönü, giriş ve çıkış zamanları ve çıkış sebepleri raporla birebir
  aynı (long, short ve stoplu çıkışlar dahil). Model sadece doğrulama sonuna kadarki veriyi çekti. Hata
  bulunmadı, kod ve ayar değişmedi.
- **Tuzak kontrol listesi:**
  - Otomatik doğrulandı: geleceği görme, repaint (strateji son 150 mumu görüyor; pencereden bağımsızlık
    testle doğrulandı), kaldıraç (yok), az işlem, maliyet.
  - Hayatta kalan yanlılığı: liste 2026-06-19 hacmine göre; geliştirme ve doğrulama için yanlı, holdout
    için değil. Sonradan kapanan TON ve STG dahil.
  - Holdout'a bakış: 1. bakış; önce gizli çalıştırma (kayıtta 2 satır, aynı ayar izi).
  - Veri sonunda açık pozisyonlar: holdout sonucunun çoğu bunlardan (yukarıda).
- **Karar ve gerekçe:** **Kaldı** (önceden yazılan kural: kriterlerin hepsi geçmedi; holdout ort. R > 0 ve
  ≥ 30 işlem olduğu için "kapatılır" ve "yetersiz örnek" kuralları işlemedi).
  - Kalan iki kriter (pozitif pencere, komşuluk) holdout'tan önce kalmıştı; holdout bunları değiştirmedi.
  - Görülmemiş veride yön artı: kapanan işlemlerde ort. R +0,37, PF 1,26. Ama başlıktaki PF 2,11 ve
    +%22 çoğunlukla Kasım sonunda açık duran short'lardan, yani tek bir piyasa hareketinden.
  - Protokolde bu durum için (holdout artı, örneklem içi kriterler kalmış) ileriye dönük teste geçiş yolu
    yok. Kural değiştirilmeden ileriye dönük veriyle izlemek ayrı bir karar; önce kayda yazılır.
- **Rapor dosyaları:** `data/experiments/EXP_022_Turtle_4h_long_short_30_vadeli_20261201-2358.md` (gizli)
  ve `..._20261202-0000.md` (holdout gösterildi), `.json` ile. Çalıştırma kaydında 2 satır
  ([CALISTIRMALAR.md](CALISTIRMALAR.md)).
  - Kayıt satırları `@ 1bc0fd3 (commit edilmemiş değişiklik)` diyor: strateji dosyası çalıştırmadan sonra
    commit edildi (`db1e900`). Rapordaki kod özeti (`sha256 92ce583abfc7`) commit edilen dosyayla aynı.
- **Sonraki adım:** kullanıcı 2026-12-02'de kuralın değiştirilmeden ileriye dönük izlenmesine karar verdi:
  EXP-023 (paper, 6 ay). Diğer öneri: 19 Haziran yavaş trend kuralının ileriye dönük testi. Bu strateji
  dosyası için 2026-06-20 sonrası veri artık görüldü.

### EXP-023 · EXP-022 kuralının ileriye dönük paper testi (ayar değişmeden)

- **Durum:** İleriye dönük testte (bu bölüm paper portföy açılmadan önce yazıldı)
- **Tarih:** başlangıç 2026-12-02; son karar 2027-06-02
- **Hipotez:** EXP-022 kuralı (4h kanal kırılımı, long ve short) yeni veride de maliyet ve fonlama sonrası
  pozitif beklenti veriyor.
  - Neden ayrı kayıt: EXP-022 "Kaldı". Pozitif pencere oranı ve parametre komşuluğu holdout'tan önce
    kalmıştı; geliştirmede PF 0,95. Holdout yönü artı (kapanan işlemlerde ort. R +0,37, PF 1,26), ama
    başlıktaki sonucun çoğu veri sonunda açık kalan short'lardan.
  - Protokolde bu durum için ileriye dönük teste geçiş yolu yok. Bu test kullanıcının kararıyla
    (2026-12-02) istisna olarak açıldı; kayıt veri gelmeden önce yazıldı.
  - Bu test, kalmış örneklem içi kriterleri geçmiş saymaz. Sonuç onlarla birlikte okunur.
- **Strateji dosyası:** `python/strategies/donchian_turtle_ls.py`, EXP-022 ile aynı dosya (sha256
  `92ce583abfc7…`). Parametreler varsayılan: `entry_days` 20, `exit_days` 10, `atr_days` 20, `stop_n` 2.
  - Test boyunca kod ve ayar değişmez. Değişirse test biter ("Yarım kaldı"), yeni kayıt gerekir.
  - Paper her çalıştırmada stratejiyi o anki dosyadan yükler. Bu yüzden her kontrolde dosyanın sha256'sı
    kontrol edilir. Ortak çekirdek (`python/workers/portfolio_core.py`) bir hata düzeltmesiyle değişirse
    kayda yazılır.
- **Araç:** çok sembollü paper portföy (`scripts/paper_portfolio.cjs`, F1-7). Backtest ile aynı Python
  çekirdeğini kullanır.
  - Her çalıştırmada son işlenen mumdan bu yana kapanan bütün mumları sırayla işler. Sonuç çalıştırma
    sıklığına bağlı değil (F1-7 testleri). Bu yüzden zamanlanmış görev yok; kontrol elle yapılır.
  - Paper, açıldıktan sonra kapanan ilk mumdan itibaren karar verir ve boş başlar. EXP-022'de 30 Kasım'da
    açık kalan short'lar bu teste girmez.
  - Strateji penceresi 500 mum (EXP-022 raporunda 150). Strateji pencereden bağımsız; testle doğrulandı.
  - Durum ve rapor dosyaları ana klasörde, `data/experiments/EXP-023_paper/` altında. Çalışan backend bu
    klasörü taramaz.
- **Semboller / periyot:** 4h, vadeli. EXP-022'nin listesinden TON ve STG çıkarıldı: 2026-12-02'de vadeli
  kontratları `SETTLING`, spot'ları `BREAK` (işlem görmüyorlar, `exchangeInfo`).
  - Kalan 28: BTC, ETH, SOL, ZEC, XRP, WLD, BNB, NEAR, DOGE, XLM, SUI, ALLO, ADA, TAO, ENA, ONDO, FIL, AVAX,
    LINK, BCH, ASTER, TRUMP, EDEN, INJ, HOME, UNI, OPN, FIDA.
  - Liste test boyunca değişmez. Test sırasında işlemi duran bir sembolün açık pozisyonu, son mumunun
    kapanışından kapanmış sayılır; kayda yazılır.
- **Portföy ayarları (EXP-022 ile aynı):** en fazla 30 pozisyon, pozisyon başına sermaye / 30, 1x, başlangıç
  1000 USDT, komisyon 10 bps, kayma 2 bps, fonlama geçmiş (Binance vadeli), marjin modeli yok.
- **Backtest beklentisi** (protokol 5. bölüm). Kaynak EXP-022'nin holdout'u gösterilmiş raporu
  (2024-06-20 → 2026-11-30). Veri sonunda açık kalan işlemler hariç.
  - Kapanan işlem başına ortalama R +0,21 (geliştirme +0,16, doğrulama +0,21, holdout +0,37). Medyan R
    −0,61; para PF 1,07; kazanan işlem %28.
  - Ayda ~28 kapanan işlem. En büyük düşüş %35,8 (geliştirme).
  - R çok çarpık: standart sapma 4,2, tek işlemde +75R'ye kadar. Sonucu birkaç büyük trend belirliyor.
  - Backtest'te her gün başlayan 42 günlük pencereler (o pencerede kapanan işlemler, en az 15):
    - %49'unda ort. R > 0, %39'unda PF ≥ 1,2.
    - Ort. R'nin alt %10'u −0,54.
  - Aynı hesap 182 günlük pencerelerde: %81'inde ort. R > 0, %45'inde PF ≥ 1,2. Alt %10 −0,11.
  - Okunuşu: backtest doğru olsa bile 6 haftalık bir test yarı yarıya eksi çıkar. Kısa test hata ve
    backtest'le tutarsızlık yakalar, avantajı kanıtlamaz. Son karar bu yüzden 6 ay sonra.
  - Hesap script'i: ana klasörde `data/experiments/EXP-023_paper/beklenti.py`.
- **Ölçüm:**
  - Karar kümesi: karar anına kadar kapanan işlemler (stop ya da sinyalle). Açık pozisyonlar karara
    girmez, ayrıca raporlanır.
  - Düşüş: paper'ın piyasa fiyatıyla ölçülen en büyük düşüşü (`markMaxDrawdownPct`), testin başından beri.
- **Ara kontrol (K1):** açılıştan en az 42 gün geçtiği ve en az 30 işlem kapandığı ilk an; hangisi daha
  geç dolarsa (en erken 2027-01-13).
  - "Kaldı" ve test biter: karar kümesinde ortalama R ≤ −0,54 (backtest'in alt %10'u) ya da düşüş %35,8'i
    aştı.
  - Yoksa test sürer. K1'de "Geçti" verilmez.
- **Son karar (K2):** açılıştan 182 gün sonra (paper'ın planlanan bitişi, 2027-06-02). O andan sonra yeni
  işlem açılmaz.
  - **Geçti:** kapanan işlem ≥ 100, ortalama R > 0, para PF ≥ 1,2 ve düşüş hiç %35,8'i aşmadı.
    - Alt %10 şartı (182 günde −0,11) ortalama R > 0 ile zaten karşılanır.
    - PF eşiği protokolün 5. bölümünde yok; burada eklendi. Bu stratejide ortalama R artıyken para
      kaybedilebiliyor, çünkü büyüklük riske göre değil (EXP-022 geliştirme: ort. R +0,16, PF 0,95).
  - Kapanan işlem 100'den azsa "Kaldı (yetersiz örnek)". Diğer durumlarda "Kaldı".
  - Geçerse durum "Geçti (örneklem içi kriterleri kalmış)". Küçük canlıya geçiş ayrı bir karar; bu kayıtla
    otomatik değil.
  - Düşüş kuralı her an geçerli: %35,8 aşılırsa test erken biter, "Kaldı".
- **Kontrol:** ayda bir ya da istendiğinde. Ara bakışlar kararı ve ayarı değiştirmez.
  - İlk kontrolde (en az 2 hafta sonra) paper işlemleri, EXP-022 elle kontrolündeki gibi bağımsız bir
    modelle Binance spot 4h mumlarından yeniden hesaplanır. Fark çıkarsa sebebi kayda yazılır; kural
    değişmez.
- **Açılış (kayıttan sonra):** paper 2026-12-02 04:35:52 UTC'de açıldı; planlanan bitiş 2027-06-02 04:35:52
  UTC. İlk karar 08:00 UTC'de kapanan mumda.
  - Ayar izi (durum dosyasında): 28 sembol, 4h, en fazla 30 pozisyon, 1x, 1000 USDT, komisyon 10 bps,
    kayma 2 bps, fonlama geçmiş, strateji parametreleri varsayılan, pencere 500 mum.
  - Açılış komutu (worktree'den):
    `node scripts/paper_portfolio.cjs --action=create --name=EXP023_Turtle_4h --state=D:/nexustrade-pro-v2/data/experiments/EXP-023_paper/exp023_turtle_4h_paper_state.json
    --strategy=donchian_turtle_ls.py --intervals=4h --list=<28 sembol> --positions=30 --capital=1000
    --leverage=1 --fee-bps=10 --slippage-bps=2 --funding=historical --days=182`
- **Kontrol komutları:** önce paper'ı ilerlet, sonra K1 / K2 kurallarını uygula. Komutlar PR'lar
  birleşene kadar worktree'den, sonra ana klasörden çalışır.
  - `node scripts/paper_portfolio.cjs --action=once --state=D:/nexustrade-pro-v2/data/experiments/EXP-023_paper/exp023_turtle_4h_paper_state.json`
  - `python -I D:/nexustrade-pro-v2/data/experiments/EXP-023_paper/kontrol.py D:/nexustrade-pro-v2/data/experiments/EXP-023_paper/exp023_turtle_4h_paper_state.json .`
    (son argüman repo klasörü; strateji dosyasının sha256'sını da kontrol eder)
  - Aynı kontrolde EXP-093 (bu paper'ın günlük getirilerinde EXP-061 oynaklık katmanı) da ölçülür; komutları
    EXP-093'te.
- **Teknik kontrol (açılışta, kayıttan önceki veriyle):** durum dosyasının bir kopyası 2026-10-01'e geri
  tarihlenip 2026-12-02 00:00 mumuna kadar çalıştırıldı. Gerçek paper'a dokunulmadı.
  - 28 sembolün hepsinde kapanan 18 işlem ve açık 22 pozisyon bağımsız modelle birebir aynı (yön, giriş
    ve çıkış zamanı, sebep).
  - Boş başlangıçtan 62 günde 18 işlem kapandı, çünkü trendde pozisyonlar uzun açık kalıyor. Backtest'in
    ayda ~28'i sürekli çalışmadan; K1 (30 kapanan işlem) 6 haftadan geç gelebilir. Backtest'in 182 günlük
    pencerelerinde kapanan işlem en az 142.
  - Bu kopya ve karşılaştırma script'i EXP-023 sonucuna girmez.
- **Ara bakış (2026-12-06, kullanıcının isteğiyle; kararı ve ayarı değiştirmez):**
  - Strateji sha256 aynı (`92ce583abfc7`, `kontrol.py`).
  - Ortak çekirdek ve paper betikleri açılıştan sonra hedef serisi için değişti: `portfolio_core.py`'ye 12 commit'te
    varsayılanı kapalı seçenekler eklendi (spot bacak, ekleme, düşüşte risk azaltma, yön sınırı, giriş zamanı vb.).
    Eşdeğerlik sınandı: durum dosyasının iki kopyası açılıştaki kodla (db1e900 = 1bc0fd3 + strateji) ve bugünkü
    kodla (642cfdf) ayrı ayrı ilerletildi. Pozisyonlar, sermaye, sayaçlar ve günlük birebir aynı; tek fark yeni kodun
    iki yeni sayacı (`side_capped`, `hedge_missing`, ikisi 0). Gerçek paper sonra kayıttaki komutla ilerletildi.
  - 28 sembolün hepsi vadelide ve spotta işlemde (`exchangeInfo`, 2026-12-06).
  - Durum (4,16 gün): kapanan işlem 0, açık 25, hepsi short (girişler 12-03 08:00 → 12-05 00:00 UTC). Gerçekleşen
    −%0,11 (komisyon ve fonlama; fonlama 0,23 USDT), açık işlemler dahil +%4,30, en büyük düşüş %4,53, likidasyon 0.
  - K1 en erken 2027-01-13 04:35 UTC (30 kapanan işlem gerekiyor), K2 2027-06-02. Bütün pozisyonların aynı yönde
    olması beklenen bir durum: kural piyasa çapındaki kırılımda çoğu sembolde birlikte giriyor; sonuç büyük ölçüde
    birkaç büyük hareketin yönüne bağlı (backtest'te de öyle).
  - Erken teknik kontrol (ek; 2026-12-16 sonrasındaki ilk kontrolün yerine geçmez): gerçek paper'ın açılışından
    2026-12-06 04:00 mumuna kadar bütün kararları bağımsız modelle (`teknik_kontrol.py`'deki model) Binance spot 4h
    mumlarından yeniden hesaplandı. 28 sembolün 28'i birebir aynı (25 açık short'un yönü ve giriş zamanı, 3 sembolde
    pozisyon yok); 25 ilk stop da aynı (göreli fark 0). Betik `EXP-023_paper/canli_kontrol.py` (sha256 1ab8a334a7c6;
    `teknik_kontrol.py`'nin modeli aynen, başlangıç paper'ın açılışı, bitiş son çalışmadan önce kapanan mum, stoplar
    da karşılaştırılıyor). Sonraki kontroller: önce paper'ı ilerlet, sonra
    `python -I D:/nexustrade-pro-v2/data/experiments/EXP-023_paper/canli_kontrol.py compare <durum dosyası>`.
- **Kontrol (2026-12-16, ilk planlı teknik kontrol; kararı ve ayarı değiştirmez):**
  - Strateji sha256 aynı (`92ce583abfc7`, `kontrol.py`). Ortak çekirdek ve paper betikleri, 2026-12-06'da eşdeğerliği
    sınanan koddan (642cfdf) beri değişmedi (`git diff 642cfdf abed469 -- python scripts src` boş). PR'lar
    birleşmediği için komutlar worktree'den çalıştı.
  - Paper kayıttaki komutla ilerletildi: 2026-12-16 10:02 UTC, 14,2 gün. Önceki çalışma 12-06 08:31'deydi; aradaki
    mumlar toplu işlendi.
  - Kapanan 6 işlemin hepsi stopla kapandı (ort. R −1,01, net −44,07 USDT):
    - 12-05 00:00'da açılan 5 short (EDEN, ENA, FIDA, ALLO, HOME), 12-07 → 12-09 arasında.
    - ALLO'nun 12-09 20:00'de açılan long'u, 12-10 08:00'de.
  - Açık 23 pozisyon: 22 short, 1 long (EDEN). Arada açılanlar: NEAR ve ZEC short, EDEN ve ALLO long.
  - Gerçekleşen −%4,19, açık işlemler dahil +%2,48. En büyük düşüş (piyasa fiyatıyla) %9,19; likidasyon 0.
  - Fonlamada net 3,06 USDT alındı; pozitif fonlamada short'lar alıyor.
  - Düşüş kuralı tetiklenmedi (%9,19 < %35,8). K1 en erken 2027-01-13 04:35 UTC; 24 kapanan işlem daha gerekiyor.
  - Teknik kontrol (kayıttaki ilk kontrol): `canli_kontrol.py` (sha256 1ab8a334a7c6), açılıştan 2026-12-16 04:00
    mumuna kadar. 28 sembolün 28'i birebir:
    - 6 kapanan işlemin yönü, giriş ve çıkış zamanı ve sebebi aynı.
    - 23 açık pozisyonun yönü ve girişi aynı.
    - 23 ilk stop aynı (en büyük göreli fark 1,4e-16).
  - Teknik kontrolde fark çıkmadı; kural değişmez.
  - Okunuş: 5 stop, en son açılan short'ların (12-05 00:00, düşüşün dibine yakın) tepki yükselişinde kapanması.
    Backtest'te medyan R −0,61 ve kazanan oranı %28; arka arkaya stop beklenen bir durum.
- **Sonuç:** (K1 ve K2'de doldurulacak)

### EXP-024 · Sert hareketten sonra geri dönüş, iki yönlü, 4h, 58 likit vadeli

- **Durum:** Kaldı. Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-02 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Binance'in likit USDT vadeli kontratlarında 24 saatte %20'den fazla yükselen coinde short, %20'den
  fazla düşen coinde long açıp en fazla 3 gün tutmak, maliyet ve fonlama sonrası pozitif beklenti veriyor; bu
  getiri piyasanın (BTC'nin) aynı süredeki hareketinden gelmiyor.
  - Mekanizma: kaldıraçlı alımlar / satışlar ve likidasyon zincirleri fiyatı makul seviyenin ötesine itiyor;
    zincir bitince fiyat bir kısmını geri veriyor.
  - Bu aile bu projede hiç çalıştırılmadı (2026-12-02 önerisinde H6; sadece short olan H5'in yerine).
    Uzak akraba: EXP-011/014 "Orphan" (formasyon tabanlı dönüş, kaldı).
- **Neden iki yönlü ve BTC'ye göre kriter:** ayarı yazan (Claude) holdout döneminin piyasa yönünü önceki
  deneylerden biliyor: EXP-021'de büyük coinler 2025-04 → 2026-11'de yatay; EXP-022'de Ekim-Kasım 2026'da genel
  düşüş ve short'lar kazandı (EXP-023'ün teknik kontrolü de Ekim-Kasım işlemlerini gösterdi). Sadece short bir
  kural bu holdout'ta temiz test edilemez. Bu kural iki yönlü ama holdout öncesi sayımda girişlerin ~2/3'ü
  short; bu yüzden her işlemin getirisi BTC'nin aynı süredeki hareketine göre de ölçülür ve bu bir kriterdir.
- **Strateji dosyası ve commit:** `python/strategies/spike_reversal.py` (yeni; sha256 a24d9b6288c9).
  Çalıştırmalar HEAD'i kayda yazar.
  - Değişim: son kapanış / 24 saat (4h'de 6 mum) önceki kapanış − 1.
  - Giriş: değişim bu mumda +%20'yi yukarı geçerse (önceki mumda altındaydı) sonraki açılışta short; −%20'yi
    aşağı geçerse long. Eşiğin ötesinde kalınan mumlarda tekrar giriş yok; yeni giriş yeni bir geçiş ister.
  - İlk stop: sinyal kapanışından hareketin yarısı kadar ters yönde (short: kapanış × (1 + 0,5 × |değişim|);
    +%20'de %10 yukarıda). Sonradan taşınmaz. Kâr hedefi yok.
  - Çıkış: pozisyon yönündeki son geçişten 72 saat (18 mum) sonra kapanışta karar, sonraki açılışta çıkış.
    Pozisyondayken aynı yönde yeni bir geçiş olursa süre ondan sayılır. Pozisyondayken yeni giriş yok, aynı
    mumda ters yöne geçiş yok.
  - Strateji durum tutmaz; tutma süresi mumlardan hesaplanır. Paper her çalışmada stratejiyi yeniden
    yüklediği için bu şart; kural paper'a aynı kodla geçebilir.
  - Testler: `tests/spikeReversal.test.ts` (3 test: 4h'de long ve short giriş, 18 mumda çıkış, süre
    yenilenmesi ve stop seviyesi; long ve short stop; açılış boşluklu ve sert sıçramalı tohumlu rastgele
    yürüyüşte 4h ve 1h'de her işlemin testin kendi modeliyle aynı olması, 120 mumluk pencereyle de) ve 500
    mumluk pencere ile tüm geçmişin aynı işlemleri vermesi (`tests/executionParity.test.ts`). Kod 15 yerden
    bilerek bozuldu, hepsi yakalandı.
- **Parametrelerin kaynağı:** hiçbir getiri hesaplanmadan seçildi. 24 saat ve 3 gün yuvarlak değerler; stop
  "hareketin yarısı" yuvarlak değer. Eşik %20, holdout öncesi olay sayısına göre seçildi (2024-06-20 →
  2026-06-19, sadece sayı): ≥ %20'de 551, ≥ %25'te 289, ≥ %30'da 180 olay (24 saatlik kapanış değişimi, 3 gün
  arayla). Daha yüksek eşik holdout'ta 30 işlem şartını riske atıyordu.
- **Semboller / periyot:** 4h, vadeli (USDT perpetual). EXP-022'nin 2026-06-19 sıralamasında (2026-05-20 →
  06-19 vadeli USDT hacmi; stabil, TradFi ve endeks kontratları hariç; sonradan kapananlar dahil) ilk 80
  kontrattan, o pencerede Binance spot'ta aynı adla en az 25 gün işlem görmüş 58'i:
  BTC, ETH, SOL, ZEC, XRP, WLD, BNB, NEAR, DOGE, XLM, SUI, ALLO, ADA, TAO, ENA, ONDO, TON, FIL, AVAX, LINK,
  BCH, ASTER, TRUMP, EDEN, INJ, HOME, UNI, STG, OPN, FIDA, DOT, FET, LTC, XPL, PORTAL, JTO, AAVE, PUMP, TRX,
  HEI, 币安人生, GENIUS, PENGU, RENDER, ICP, OPG, DASH, HBAR, VIRTUAL, CHZ, SAHARA, ARB, NIL, WLFI, APT, PROVE,
  ID, OP.
  - 22'si spot şartından dışarıda (HYPE, LIT, XMR ve RE o pencerede spot'ta işlem görmemiş ya da çok az; 18'inin
    spot paritesi yok: 1000PEPE, LAB, BEAT, H, BSB, VELVET, ESPORTS, PLAY, SKYAI, SIREN, VVV, BTW, BILL, GUA,
    UB, EVAA, FARTCOIN, GRASS). Sert hareketlerin bir kısmı tam bu spot'u olmayan coinlerde olur; sonuç
    onları kapsamaz.
  - Liste 2026-06-19'a göre: geliştirme ve doğrulama için hayatta kalan yanlılığı var (o gün likit olan,
    çoğu önceden yükselmiş coinler), holdout için yok.
  - Holdout öncesi giriş sayımı (kuralın girişleri, stopsuz, sadece sayı): 24 ayda 515 (ayda ~21,5); short 340,
    long 175. Yarıyıllara göre 142, 100, 124, 148. 2026'nın ilk yarısında short 124, long 24. BTC'de hiç olay
    yok; olayların ~%30'u 8 sembolde (ZEC, WLD, ENA, FIDA, PORTAL, DASH, SUI, JTO).
  - Portföy: en fazla 58 pozisyon (her sembol kendi yerinde, sinyal atlanmaz), pozisyon başına sermaye / 58,
    1x, başlangıç 1000 USDT. Getiri yüzdesi bu yüzden küçük çıkar; karar R, PF ve BTC'ye göre getiriyle.
  - Seçim, sayım ve BTC script'leri: ana klasörde `data/experiments/EXP-024_hazirlik/`.
- **Veri bölümü:** 2024-06-20 → 2026-11-30, `--holdout-from=2026-06-20` (holdout 164 gün; EXP-022 ile aynı).
  - Öncesi aracın varsayılanıyla 60:20 bölünür (geliştirme ~2024-06 → 2025-12, doğrulama ~2025-12 → 2026-06).
    İkisi de ayarı yazanın genel bilgisinin içinde; tek görülmemiş parça holdout (yönü yukarıdaki kadar
    biliniyor).
  - Pencereler 45 gün, örtüşmeyen (varsayılan). `--history-bars=60` (strateji en az 25, komşulukta 29 mum
    ister).
- **Parametreler:** `threshold_pct` 20, `move_hours` 24, `hold_hours` 72, `stop_frac` 0,5. Komşuluk:
  `threshold_pct`, `hold_hours` ve `stop_frac` ±%20 (geliştirme + doğrulama).
- **Denenen varyant sayısı:** 1. Normal eşikler.
- **Maliyet varsayımı:** komisyon 10 bps, kayma 2 bps, fonlama geçmiş (Binance vadeli), kaldıraç 1x. Sert
  hareket anında gerçek kayma daha büyük olabilir; maliyet ×1,5 ve ×2 senaryoları raporda.
- **Komut:** `node scripts/experiment_report.cjs --name="EXP-024 Sert hareket geri donus 4h 58 vadeli"
  --strategy=spike_reversal.py --symbols=<58 sembol> --intervals=4h --positions=58 --start=2024-06-20
  --end=2026-11-30 --holdout-from=2026-06-20 --variants=1 --funding=historical --leverage=1 --capital=1000
  --fee-bps=10 --slippage-bps=2 --history-bars=60 --neighbors=threshold_pct,hold_hours,stop_frac`
- **Geçti/kaldı kriteri:** protokol 4. bölüm, normal eşikler: geliştirme + doğrulama ≥ 100 işlem, holdout ≥ 30
  işlem, holdout ve maliyet ×1,5'te ortalama R > 0, holdout PF ≥ 1,2, pozitif pencere ≥ %60, holdout düşüşü ≤
  geliştirmenin 1,5 katı, komşulukta PF > 1.
  - **Ek kriter (bu deney için):** holdout'ta ortalama BTC'ye göre fazla getiri > 0. Tanım
    `btc_goreli.py`'de: işlem başına yön × coin getirisi − yön × BTC getirisi (aynı giriş ve çıkış anları;
    komisyon ve fonlama hariç; beta 1 kabul). Alt coinlerin betası 1'den büyük olduğu için düşen piyasada
    short'lara yine de bir miktar pay kalır; bu sınır kabul edildi.
  - **Önceden bilinen:** EXP-019 ve EXP-022 (trend takibi holdout'ta artı), EXP-021 (büyük coinler yatay),
    holdout'un Ekim-Kasım düşüşü (yukarıda). Holdout'taki olay sayısına bakılmadı.
  - **Karar kuralı:**
    - Kriterlerin hepsi geçerse "İleriye dönük teste hazır" (Faz 3, paper).
    - Holdout'ta ortalama R ≤ 0 ya da BTC'ye göre fazla getiri ≤ 0 ise kapatılır.
    - Holdout pozitif ama 30 işlemden az ise "Kaldı (yetersiz örnek)".
    - Diğer durumlarda "Kaldı".
    - Geliştirme + doğrulamada ortalama R ≤ 0 çıkarsa holdout gösterilmez ve kapatılır.
- **Yürütme sırası:**
  1. Holdout gizli çalıştırma (komşulukla birlikte). İşlemler elle kontrol edilir: ZEC'in (en çok olay) ve
     2025'te listelenip geliştirme + doğrulamada en çok işlemi olan coinin işlemleri Binance spot 4h
     mumlarından bağımsız bir modelle yeniden hesaplanır (yön, giriş, çıkış, sebep, stop). Amaç hata aramak,
     ayar değil. Hata bulunursa düzeltilip kayda yazılır; parametre değişmez.
  2. BTC'ye göre kontrol geliştirme + doğrulamada çalıştırılır (bilgi; kriter holdout'ta).
  3. Geliştirme + doğrulamada ortalama R > 0 ise holdout bir kez gösterilir ve BTC'ye göre kontrol holdout'ta
     çalıştırılır.
- **Sonuç:** maliyet ×1. Geliştirme 2024-06-20 → 2025-12-19, doğrulama 2025-12-20 → 2026-06-19, holdout
  2026-06-20 → 2026-11-30 (164 gün). 58 sembolün hiçbiri atlanmadı.

  | Dönem | İşlem (long/short) | Ort. R | PF | Pozitif pencere (45 gün) | En büyük düşüş | Getiri | BTC'ye göre fazla getiri |
  |---|---|---|---|---|---|---|---|
  | Geliştirme | 414 (153/261) | +0.256R | 1.60 | 6/12 | %7.2 | +%22,0 | +%2,21 |
  | Doğrulama | 192 (36/156) | −0.005R | 0.94 | 3/4 | %8.5 | −%0,3 | −%0,93 |
  | Holdout | 125 (23/102) | +0.053R | 1.01 | 1/4 | %3.8 | −%0,9 | +%0,91 |
  | Maliyet ×1,5 (holdout) | 125 | +0.043R | 0.99 | – | %3.9 | – | – |

  - Kalan kriterler: holdout PF 1,01 (≥ 1,2) ve pozitif pencere %50 (20 pencerenin 10'u; ≥ %60). Pencere
    kriteri holdout'tan önce de kalmıştı (16'nın 9'u).
  - Geçenler: işlem sayıları (606 / 125), holdout ort. R > 0 ve maliyet ×1,5'te > 0, holdout düşüşü (%3,8;
    eşik %10,8), komşuluk 6/6 (PF 1,04-1,34), BTC'ye göre fazla getiri > 0.
  - Getiri yüzdeleri küçük, çünkü pozisyon başına sermaye / 58.
- **Gözlemler:**
  - **İki yön çok farklı.** Short (yükselişten sonra): geliştirmede 261 işlem, ort. R −0,10, PF 0,76;
    doğrulamada 156, −0,03, PF 0,90; holdout'ta 102, +0,01, PF 0,97. Hipotezin yükseliş tarafı üç dönemde de
    çalışmadı. Long (düşüşten sonra): geliştirmede 153 işlem, +0,87R, PF 6,8; doğrulamada 36, +0,12R, PF
    1,14; holdout'ta 23, +0,24R, PF 1,22.
  - **Long kârı birkaç çöküş gününden.** Geliştirmedeki 153 long 29 farklı günde açıldı. Piyasa çapındaki 4
    çöküş günü (2024-08-05, 2024-12-20, 2025-02-03, 2025-10-11) 110 işlem ve +295 USDT'nin +268'i. Long
    tarafının kanıtı fiilen 4 olay. Doğrulama ve holdout'ta böyle bir gün yok; long'lar orada küçük artı.
  - **Holdout tek sembole bağlı:** HOME +41,8 USDT (holdout'un en iyi üç işlemi HOME'da: +8,2R, +3,4R,
    +2,5R). Çıkarılınca holdout işlemlerinin toplamı eksi (~−40 USDT). En kötü HEI (−11,5), TRUMP (−9,0),
    PORTAL (−8,7).
  - Holdout çıkış ayına göre: Haziran sonu +1,9, Temmuz +20,6, Ağustos −11,0, Eylül −12,4, Ekim +12,3, Kasım
    −9,7 USDT.
  - BTC'ye göre: holdout'ta işlemlerin tutulduğu sürelerde BTC, işlem yönünün tersine gitti (aynı yönde ort.
    −%0,58; işlemlerin %82'si short). Fazla getirinin (+%0,91) çoğu bundan; coinin kendi hareketi (+%0,32,
    maliyet öncesi) maliyeti ancak karşılıyor. Holdout'un Ekim-Kasım düşüşü bu kurala belirgin avantaj
    sağlamadı (Kasım −9,7 USDT).
  - Dönemden döneme zayıflama: ort. R +0,26 → −0,005 → +0,05. Maliyet belirleyici değil (holdout'ta ×2'de
    bile +0,03R); sorun kenarın kendisi.
  - Holdout'ta 125 işlemin 56'sı stopla kapandı, 1'i veri sonunda açıktı. Fonlama küçük (net 0,5 USDT ödendi).
- **Elle kontrol (gizli çalıştırmadan sonra, holdout'tan önce):** ZEC (en çok işlem, 33), NIL (2025'te
  listelenip en çok işlemi olan, 19) ve 币安人生 (2025-10'da listelendi, 14) geliştirme + doğrulama işlemleri
  Binance spot 4h mumlarından bağımsız bir modelle yeniden hesaplandı; model sadece doğrulama sonuna kadarki
  veriyi çekti.
  - İlk karşılaştırmada NIL ve 币安人生'nin ilk işlemleri farklıydı. Sebep aracın kuralı: araç (paper ile
    aynı) sembolün ilk 60 mumunda, pencere dolana kadar stratejiyi çalıştırmıyor. Model buna uyarlanınca 66
    işlemin hepsi (yön, giriş, çıkış, sebep) birebir aynı. Strateji ve ayar değişmedi.
  - Bu kural yüzünden yeni listelenen coinlerin ilk 10 günü teste girmiyor.
- **Tuzak kontrol listesi:**
  - Otomatik doğrulandı: geleceği görme, repaint (strateji son 60 mumu görüyor; pencereden bağımsızlık
    testle doğrulandı), kaldıraç (yok), az işlem, maliyet.
  - Hayatta kalan yanlılığı: liste 2026-06-19 hacmine göre; geliştirme ve doğrulama için yanlı, holdout
    için değil. Sonradan kapanan TON ve STG dahil.
  - Holdout'a bakış: 1. bakış; önce gizli çalıştırma (kayıtta 2 satır, aynı ayar izi).
  - Holdout yönünün bilinmesi: yukarıda. BTC'ye göre kriter geçti; karar başka kriterlerden.
- **Karar ve gerekçe:** **Kaldı** (önceden yazılan kural: kriterlerin hepsi geçmedi; holdout ort. R > 0, BTC'ye
  göre fazla getiri > 0 ve ≥ 30 işlem olduğu için "kapatılır" ve "yetersiz örnek" kuralları işlemedi).
  - Holdout'ta para olarak başabaş (PF 1,01, getiri −%0,9); ort. R'nin artı olması tek sembolden.
  - Yükselişten sonra short üç dönemde de eksi ya da başabaş: hipotezin bu yarısı reddedildi.
  - Düşüşten sonra long üç dönemde artı, ama kanıtı birkaç piyasa çapında çöküş günü. Bu ancak ayrı bir
    hipotez olarak ileriye dönük veriyle test edilebilir; olay yılda birkaç kez olduğu için karar uzun sürer.
- **Rapor dosyaları:** `data/experiments/EXP_024_Sert_hareket_geri_donus_4h_58_vadeli_20261202-1654.md`
  (gizli) ve `..._20261202-1657.md` (holdout gösterildi), `.json` ile. Çalıştırma kaydında 2 satır
  ([CALISTIRMALAR.md](CALISTIRMALAR.md)).
  - Kayıt satırları `@ b277f69 (commit edilmemiş değişiklik)` diyor: strateji dosyası çalıştırmadan sonra
    commit edildi (`ed52804`). Rapordaki kod özeti (`sha256 a24d9b6288c9`) commit edilen dosyayla aynı.
  - Sembol seçimi, sayım, elle kontrol ve BTC'ye göre kontrol script'leri ana klasörde
    `data/experiments/EXP-024_hazirlik/`.
- **Sonraki adım:** kural ileriye taşınmıyor. Bu strateji dosyası için 2026-06-20 sonrası veri artık görüldü.

### EXP-025 · Çöküşten sonra alış (EXP-024'ün long tarafı), 4h, 2020-07 → 2024-06, o günün likit vadelileri

- **Durum:** Kaldı, kapatıldı. Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Binance'in likit USDT vadeli kontratlarında 24 saatte %20'den fazla düşen coinde long açıp en fazla
  3 gün (son düşüş geçişinden) tutmak, maliyet ve fonlama sonrası pozitif beklenti veriyor; bu getiri BTC'nin aynı
  süredeki hareketinden gelmiyor.
  - Mekanizma: zincirleme likidasyonlar fiyatı makul seviyenin altına itiyor; zincir bitince fiyat bir kısmını
    geri alıyor. Düşüşte alan, o anda likidite sağladığı için ödül alıyor.
  - Kaynak (2026-12-02 önerisinde H7): EXP-024'ün long tarafı üç dönemde de artıydı (PF 6,8 / 1,14 / 1,22), ama
    geliştirmedeki kârın çoğu 4 piyasa çapında çöküş gününden. Bu kural EXP-024'ün sonuçları bölünerek bulundu
    (seçilmiş alt küme); ön kanıtı zayıf.
- **Neden bu dönem ve sızıntı:** 2024-06-20 → 2026-11-30 bu kuralla görüldü; 2026-06-20 → 11-30 holdout'u üç
  deneyde kullanıldı. 2020-07-01 → 2024-06-19 bu projede bu kuralla (ve bu ailedeki hiçbir kuralla) hiç
  çalıştırılmadı.
  - Ayarı yazan (Claude) bu dönemin genel seyrini biliyor: 2020 sonu-2021 yükseliş, Mayıs 2021 çöküşü, 2022 düşüşü
    (LUNA Mayıs, FTX Kasım), 2023 toparlanma, 2024 başı yükseliş. Ayar EXP-024'ten aynen alındı; bu dönemde hiçbir
    getiri hesaplanmadı ve ayar seçilmedi.
  - Sızıntı kontrolü: BTC'ye göre fazla getiri bir kriter (piyasanın genel toparlanmasını bilmek işe yaramasın
    diye); sonuç tek bloğa ve birkaç güne bağlı olmamalı (kriter 4-6).
  - 2020'nin ilk yarısı dışarıda: 2020-01-01'de Binance'te sadece 3 USDT vadeli kontrat vardı (Aralık 2019 vadeli
    API'si; BTC, ETH, BCH), 8'i Ocak 2020'de eklendi. Mart 2020 çöküşü bu yüzden teste girmiyor; sonucu (hızlı
    toparlanma) bilindiği için bu, hipotezin aleyhine bir eksik.
- **Strateji dosyası ve commit:** `python/strategies/spike_reversal.py` sürüm 1.1 (sha256 826029607e90),
  `sides: "long"`. Çalıştırmalar HEAD'i kayda yazar.
  - Kural EXP-024 ile aynı: değişim son kapanış / 24 saat (6 mum) önceki kapanış − 1; −%20'yi aşağı geçince
    (önceki mumda üstündeydi) sonraki açılışta long; ilk stop sinyal kapanışı × (1 − 0,5 × |değişim|), taşınmaz;
    son düşüş geçişinden 72 saat (18 mum) sonra kapanışta karar, sonraki açılışta çıkış; pozisyondayken yeni
    düşüş geçişi süreyi yeniler.
  - Yeni `sides` ayarı: "both" (varsayılan, EXP-024 değişmedi), "long", "short"; açılmayan yöndeki geçiş yok
    sayılır, bilinmeyen değer hata verir. EXP-024'ün long'larından tek fark: açık bir short artık long'u
    engellemiyor.
  - Testler: `tests/spikeReversal.test.ts`'e 1 test (sadece long / sadece short testin kendi modeliyle aynı,
    120 mumluk pencereyle de; ters pozisyon kilidi olan özel bir seride iki yönde short, sadece long'da long;
    varsayılan "both" ile aynı; bilinmeyen değer hata).
- **Araç değişikliği: `--max-gap-hours`** (deney raporu, `scripts/lib/experiment_report.cjs`). Bir sembolün
  mumlarında bu kadar saatten uzun boşluk varsa sembol o anda listeden çıkmış sayılır (delist, yeniden
  adlandırma ya da aynı sembolün başka bir coine verilmesi). Teste uzanan ilk parça tutulur, öncesi ve ilk
  boşluktan sonrası atılır; açık pozisyon çekirdeğin veri sonu kuralıyla boşluktan önceki son mumun kapanışından
  kapanır. Boşluklar raporda (`dataGaps`) ve tuzak listesinde. Varsayılan kapalı; verilmedikçe ayar izine girmez
  (eski kayıtların izi aynı, testle sabit).
  - Testler: `tests/experimentReport.test.ts`'e 3 test (ayar doğrulaması ve iz; kesme kuralı; boşluklu
    sembolle uçtan uca rapor doğrudan `portfolio_backtest` ile aynı), `tests/experimentLog.test.ts`'e 1 test
    (eski iz sabit). Strateji ve araçta 16 yer bilerek bozuldu, hepsi yakalandı. Testler 162/162, tsc temiz.
- **Neden gerekti (veri kontrolü, işlem sonucuna bakılmadan):** blokların sembollerinde 4h kapanışın bir mumda
  2,5 kattan fazla değiştiği yerler ve 24 saatten uzun boşluklar tarandı (`data_check.py`).
  - LUNA: eski LUNA 2022-05-13 00:00'da 0,00005'te bitiyor; aynı sembol 2022-05-31'de yeni LUNA olarak 8,6'dan
    devam ediyor. Kesilmezse eski LUNA'da açık bir long yeni LUNA'nın fiyatıyla kapanırdı.
  - BNX: 2023-02-16 → 02-22 boşluk ve 1:100 bölünme (175,5 → 1,68). Kesilmezse −%99'luk sahte bir düşüş long
    açtırırdı.
  - Diğer büyük mum değişimleri LUNA'nın Mayıs 2022 çöküşünün kendisi (gerçek). Boşluk sonrası atılan veri: LUNA
    2022-05-31 → 12-31, BNX 2023-02-22 → 12-31.
- **Semboller / periyot:** 4h, vadeli (USDT perpetual), fiyat Binance spot (araç, EXP-022/024 ile aynı). Beş blok;
  her bloğun listesi bloğun başında o gün bilinen bilgiyle seçildi, sonradan kapanan kontratlar dahil
  (`universe.py`):
  - Seçim: bloktan önceki takvim ayının vadeli USDT hacmine (data.binance.vision aylık arşivi; sonradan kapanan
    kontratlar da orada) göre ilk 80 kontrat; stabil/fiat/emtia tabanlılar hariç; Binance spot'ta aynı adla USDT
    paritesi olan ve o ay spot'ta en az 25 gün işlem görmüşler. Fiyat hareketine bakılmadı.
  - **2020-07-01 → 2020-12-31** (hacim 2020-06; o ay verisi olan 30 vadeli; 28 sembol): BTC, ETH, ADA, BCH, LINK, VET, EOS, XRP, XTZ, LTC, ETC, IOST, TRX, XLM, BNB, ONT, BAT, ZEC, NEO, THETA, ALGO, ATOM, ZIL, XMR, DASH, QTUM, IOTA, ZRX. Spot şartından dışarıda: KNC (19 gün), COMP (6 gün).
  - **2021-01-01 → 2021-12-31** (hacim 2020-12; o ay verisi olan 80 vadeli; 77 sembol): BTC, ETH, XRP, LTC, LINK, BCH, YFI, SUSHI, XLM, ADA, EOS, BNB, DOT, UNI, ZIL, AAVE, EGLD, THETA, TRX, ETC, COMP, WAVES, FIL, CRV, VET, YFII, XMR, SNX, SXP, MKR, BAND, XTZ, ZEC, ALGO, OMG, AVAX, DASH, KSM, ATOM, CVC, AXS, SOL, NEO, DOGE, RSR, BZRX, TRB, RUNE, BEL, NEAR, CTK, KAVA, REN, SRM, BAL, SKL, ALPHA, ZEN, ONT, IOTA, BAT, OCEAN, FLM, QTUM, RLC, KNC, IOST, ICX, ZRX, TOMO, LRC, FTM, STORJ, HNT, BLZ, MATIC, ENJ. Spot şartından dışarıda: GRT (15 gün), 1INCH (7 gün), DEFI (0 gün).
  - **2022-01-01 → 2022-12-31** (hacim 2021-12; o ay verisi olan 138 vadeli; 78 sembol): BTC, ETH, LUNA, SAND, MATIC, SOL, GALA, AVAX, MANA, NEAR, XRP, BNB, ADA, DOGE, DOT, FTM, SUSHI, ATOM, LINK, EOS, LTC, CRV, LRC, ALICE, XTZ, DYDX, FIL, AXS, EGLD, YFI, ALGO, BTT, AAVE, GTC, ICP, ONE, SFP, ENJ, TLM, CHR, UNI, BCH, ETC, VET, 1INCH, CELR, XLM, ZEC, THETA, BAT, TRX, CTK, IOTX, SXP, CHZ, RUNE, LINA, IOTA, DENT, REN, BLZ, ICX, STORJ, OMG, HOT, RSR, WAVES, AR, GRT, COTI, OCEAN, MASK, HBAR, HNT, C98, RLC, QTUM, BEL. Spot şartından dışarıda: 1000SHIB (0 gün), BZRX (20 gün).
  - **2023-01-01 → 2023-12-31** (hacim 2022-12; o ay verisi olan 154 vadeli; 75 sembol): BTC, ETH, DOGE, BNB, XRP, LTC, SOL, AXS, MASK, MATIC, APE, LINK, CHZ, BNX, FTM, DYDX, ETC, ADA, WAVES, OCEAN, APT, EOS, DOT, OP, FIL, REN, BAND, NEAR, AVAX, RLC, GMT, CRV, MTL, LIT, SAND, CELO, BCH, ATOM, TRX, SUSHI, MANA, PEOPLE, DASH, GRT, XMR, GALA, ALGO, UNI, TRB, ANT, SFP, RUNE, ZEC, YFI, UNFI, SNX, AAVE, CTSI, KAVA, JASMY, ICP, EGLD, THETA, 1INCH, DENT, KNC, DGB, AR, FLOW, NEO, XLM, NKN, COMP, ENS, LDO. Spot şartından dışarıda: 1000LUNC (0 gün), 1000SHIB (0 gün), HNT (0 gün), FOOTBALL (0 gün), LUNA2 (0 gün).
  - **2024-01-01 → 2024-06-19** (hacim 2023-12; o ay verisi olan 251 vadeli; 69 sembol): BTC, ETH, SOL, ORDI, AVAX, TRB, DOGE, XRP, ADA, OP, TIA, MATIC, BNB, LINK, INJ, ARB, BAKE, DOT, SEI, FIL, NEAR, JTO, WLD, MEME, ICP, ATOM, STX, DYDX, LTC, BCH, ETC, FTM, APT, SUI, BLUR, GALA, STORJ, MINA, GMT, APE, SAND, IMX, FET, UNI, IOTA, RUNE, AXS, EOS, RNDR, AAVE, CFX, EGLD, ALGO, AUCTION, LDO, BEAMX, SNX, CRV, ALPHA, MASK, SUPER, NTRN, WOO, SUSHI, KSM, ASTR, IOTX, MANA, CAKE. Spot şartından dışarıda: 1000BONK (0 gün), BIGTIME (0 gün), 1000LUNC (0 gün), 1000SATS (20 gün), 1000PEPE (0 gün), 1000SHIB (0 gün), ACE (14 gün), BSV (0 gün), PYTH (0 gün), 1000RATS (0 gün), LUNA2 (0 gün).
  - Bloklar içinde biten seriler (sonradan delist): BZRX 2021-12-20, BTT (eski) 2022-01-17, HNT 2022-10-14,
    LUNA (eski) 2022-05-13. Fonlama geçmişi 327 sembol-bloğun hepsinde var; atlanacak sembol beklenmiyor.
  - Giriş sayımı (kuralın girişleri, stopsuz, sadece sayı; `count_events.py`): ~918 giriş, 117 farklı gün.
    Bloklara göre ~40 (7 gün), ~581 (53 gün), ~212 (29 gün), ~46 (18 gün), ~39 (10 gün). 2021 girişlerin ~%63'ü;
    5'ten fazla sembolün aynı gün girdiği günler 2021'de 15, 2022'de 9.
- **Portföy:** her blok ayrı çalıştırma, başlangıç 1000 USDT, `--positions=80` (her blokta pozisyon başına
  sermaye / 80, bloklar arasında aynı büyüklük), 1x, sinyal atlanmaz (sembol sayısı ≤ 80). Getiri yüzdesi küçük
  çıkar; karar R, PF ve BTC'ye göre getiriyle.
- **Veri bölümü:** bloğun tamamı test verisi. Araç her bloğu kendi varsayılanıyla 60:20:20 böler; bu parçalar
  kararda kullanılmaz (sadece komşuluk aracın kuralıyla geliştirme + doğrulama parçasında, ~%80). Her blok bir kez,
  `--show-holdout` ile çalıştırılır. Pencereler 45 gün, örtüşmeyen. `--history-bars=60` (EXP-024 ile aynı; yeni
  listelenen coinin ilk 60 mumu teste girmez).
- **Parametreler:** `threshold_pct` 20, `move_hours` 24, `hold_hours` 72, `stop_frac` 0,5, `sides` "long".
  Komşuluk: `threshold_pct`, `hold_hours`, `stop_frac` ±%20.
- **Denenen varyant sayısı:** 1.
- **Maliyet varsayımı:** komisyon 10 bps, kayma 2 bps, fonlama geçmiş (Binance vadeli), kaldıraç 1x. Stop mum
  içinde stop fiyatından, açılış stopun altındaysa açılıştan dolar. Çöküş anında gerçek kayma daha büyük olabilir;
  maliyet ×1,5 ve ×2 raporda.
- **Komut (her blok):** `node scripts/experiment_report.cjs --name="EXP-025 Cokus sonrasi alis 4h <blok>"
  --exp=EXP-025 --strategy=spike_reversal.py --params={"sides":"long"} --symbols=<blok listesi> --intervals=4h
  --positions=80 --start=<blok başı> --end=<blok sonu> --variants=1 --funding=historical --leverage=1
  --capital=1000 --fee-bps=10 --slippage-bps=2 --history-bars=60 --max-gap-hours=24
  --neighbors=threshold_pct,hold_hours,stop_frac --show-holdout --timeout-min=120`
- **Geçti/kaldı kriteri** (beş blok birlikte, maliyet ×1 aksi yazılmadıkça; `kriterler.py`, çalıştırmalardan
  önce yazıldı, sha256 3178efdcdb6b):
  1. Toplam ≥ 100 işlem ve ≥ 30 farklı giriş günü.
  2. Ortalama R > 0 (maliyet ×1 ve ×1,5).
  3. PF ≥ 1,2 (toplam brüt kâr / toplam brüt zarar).
  4. Blokların en az 3'ünde ortalama R > 0.
  5. En iyi blok (toplam R) çıkarılınca ortalama R > 0 ve PF ≥ 1,0.
  6. En iyi 3 giriş günü (o gün açılan işlemlerin net kârı) çıkarılınca ortalama R > 0.
  7. İşlem olan 45 günlük pencerelerin en az %60'ı pozitif (işlemsiz pencereler sayılmaz: kural seyrek işlem
     açar).
  8. Komşuluk: altı komşunun hepsinde (blokların geliştirme + doğrulama parçaları toplamında) PF > 1.
  9. BTC'ye göre ortalama fazla getiri > 0: işlem başına coin getirisi − BTC getirisi (aynı giriş ve çıkış
     anları; BTC girişi giriş mumunun açılışı, çıkışı "signal" çıkışta çıkış mumunun açılışı, diğerlerinde
     kapanışı; komisyon ve fonlama hariç; beta 1 kabul).
  10. Her blokta en büyük düşüş ≤ %25.
  - **Karar kuralı:**
    - Hepsi geçerse "İleriye dönük teste hazır": bugünün likit vadelilerinde ayrı kayıtlı bir paper testi
      önerilir (EXP-023 gibi; karar en az 6 ay sonra).
    - Ortalama R ≤ 0 ya da BTC'ye göre fazla getiri ≤ 0 ise "Kaldı, kapatılır": çöküşte alış bu kuralla
      sürdürülmez.
    - Diğer durumlarda "Kaldı".
- **Yürütme sırası:**
  1. Beş blok sırayla, her biri bir kez (komşulukla).
  2. Elle kontrol: eski LUNA (2022, boşluk kesmesi), BNX (2023, bölünme) ve 2021'de en çok işlemi olan sembolün
     işlemleri Binance spot 4h mumlarından bağımsız bir modelle yeniden hesaplanır (yön, giriş, çıkış, sebep).
     Amaç hata aramak. Hata bulunursa düzeltilip kayda yazılır ve beş blok yeniden çalıştırılır; ayar değişmez.
  3. `kriterler.py` beş raporla çalıştırılır; karar yukarıdaki kurala göre.
- **Sonuç:** maliyet ×1, beş blok, 327 sembol-blok; hiçbir sembol atlanmadı. İki boşluk kesmesi (LUNA, BNX)
  beklendiği gibi uygulandı.

  | Blok | Sembol | İşlem | Ort. R | PF | En büyük düşüş | Getiri | BTC'ye göre fazla getiri |
  |---|---|---|---|---|---|---|---|
  | 2020-07 → 12 | 28 | 44 | +0.320R | 2.10 | %2.5 | +%1,9 | +%0,10 |
  | 2021 | 77 | 766 | +0.012R | 1.00 | %26.5 | −%0,05 | −%0,90 |
  | 2022 | 78 | 272 | −0.461R | 0.35 | %20.5 | −%16,8 | −%3,46 |
  | 2023 | 75 | 41 | +0.146R | 1.65 | %1.1 | +%0,9 | +%0,83 |
  | 2024-01 → 06-19 | 69 | 42 | −0.452R | 0.40 | %4.4 | −%2,5 | −%3,62 |
  | **Toplam** | | **1165** | **−0.099R** | **0.84** | | net −165,8 USDT | **−%1,50** |

  - Maliyet: maliyetsiz −0.078R (PF 0,87), ×1,5 −0.109R, ×2 −0.119R. Maliyetsiz de eksi.
  - Kriterler: geçen 2 (işlem/gün sayısı: 1165 işlem, 117 gün; blokların 3/5'inde ort. R > 0, 2021 +0.012R
    ile sınırda). Kalan 9: ort. R (×1 ve ×1,5), PF 0,84, en iyi blok (2020 sonu) çıkınca −0.115R / PF 0,81,
    en iyi 3 gün (2021-04-23, 05-23, 01-11) çıkınca −0.273R, işlemli pencerelerin 14/28'i pozitif (%50),
    komşuluk (6'nın 5'inde PF < 1: `hold_hours` 58 / 86 → 0,79 / 0,91; `stop_frac` 0,4 / 0,6 → 0,70 / 0,84;
    `threshold_pct` 16 / 24 → 0,88 / 1,32), BTC'ye göre fazla getiri −%1,50, 2021'de düşüş %26,5 (sınır %25).
  - Çıkışlar: 662 stop, 502 süre dolumu, 1 veri sonu (CFX, 2024-06-19'da açık). Eski LUNA'nın iki işlemi boşluktan önce kapanmıştı (biri süre dolumu, biri 2022-05-09'da giriş mumunda stop).
- **Gözlemler (karardan sonra, bilgi):**
  - Hipotezin özü kaybetti: aynı gün 10'dan fazla girişin olduğu 27 piyasa çapında çöküş günü 1002 işlem,
    ort. R −0.127, −178 USDT. Diğer günlerin 163 işlemi +0.075R, +12,5 USDT (küçük örnek).
  - Çöküş günleri iki uçlu: düşüşün ilk ayağında alınırsa düşüş sürüp stop gelir (2021-05-19: 79 işlem, ort.
    R −1,01, −145 USDT; 2022-05-11 LUNA günü 55 işlem, −71 USDT), dipte alınırsa toparlanma kazanır
    (2021-05-23: +83 USDT; 2021-04-23: +97 USDT). Kural ilk −%20 geçişinde aldığı için hangisine denk
    geleceğini seçemiyor.
  - 2022 düşüş yılında kural ağır kaybetti (−%16,8; LUNA ve FTX dahil); 2021 yükseliş yılında başabaş. BTC'ye
    göre de dört bloğun ikisinde eksi: kâr, bilinen piyasa yönünden bile gelmiyor.
  - EXP-024'te long tarafının artısı (2024-06 → 2026-11) bu dönemde tekrarlanmadı: o dönemin 4 çöküş günü
    dipte alınan günlerdi.
- **Elle kontrol:** eski LUNA (2022; 2 işlem, boşluk kesmesiyle), BNX (2023; 0 işlem: bölünme sahte sinyal
  üretmedi) ve 2021'in en çok işlemli üç sembolü BLZ (17), FTM (16), AXS (15) Binance spot 4h mumlarından
  bağımsız bir modelle yeniden hesaplandı (`elle_kontrol.py`): 50 işlemin hepsi (yön, giriş, çıkış, sebep)
  birebir aynı. Hata bulunmadı; yeniden çalıştırma yok.
- **Tuzak kontrol listesi:**
  - Otomatik doğrulandı: geleceği görme, repaint (strateji son 60 mumu görüyor), kaldıraç (yok), maliyet.
  - Hayatta kalan yanlılığı: yok sayılabilir; her blok kendi başında o gün bilinen hacimle seçildi, sonradan
    kapananlar dahil (eski LUNA, BTT, BZRX, HNT bloklarda).
  - Veri boşluğu: LUNA 2022-05-13 → 05-31 ve BNX 2023-02-16 → 02-22, sonrası atıldı (raporda ve tuzak
    listesinde).
  - Çalıştırma kaydı: 5 satır, her blok bir kez ve holdout'u gösterilerek. Kayıt "5 farklı ayar" diyor: her
    bloğun sembol listesi farklı olduğu için ayar izi farklı (varyant "kayıtta 5"); parametreler aynı.
  - Dönemin yönünün bilinmesi: yukarıda. BTC'ye göre kriter de kaldı.
- **Karar ve gerekçe:** **Kaldı, kapatıldı** (önceden yazılan kural: toplam ort. R ≤ 0 ve BTC'ye göre fazla
  getiri ≤ 0). Çöküşten sonra alış bu kuralla sürdürülmüyor; ileriye dönük paper testi önerilmiyor.
- **Rapor dosyaları:** `data/experiments/EXP_025_Cokus_sonrasi_alis_4h_2020H2_20261202-2105.md`,
  `..._2021_20261202-2106.md`, `..._2022_20261202-2107.md`, `..._2023_20261202-2108.md`,
  `..._2024H1_20261202-2108.md` (`.json` ile; zaman damgası UTC). Çalıştırma kaydında 5 satır
  ([CALISTIRMALAR.md](CALISTIRMALAR.md)).
  - Kayıt satırları `@ a24e093 (commit edilmemiş değişiklik)` diyor: strateji ve araç değişikliği
    çalıştırmadan sonra commit edildi (`71399f2`, `23d6d26`). Rapordaki kod özeti (`sha256 826029607e90`)
    commit edilen dosyayla aynı.
  - Sembol seçimi, veri kontrolü, sayım, kriter (`kriter_sonucu.json`) ve elle kontrol script'leri ana
    klasörde `data/experiments/EXP-025_hazirlik/`.
- **Sonraki adım:** bu aile (sert hareketten sonra geri dönüş) iki yönde de kapandı. Yöntem olarak kazanç:
  2024-06 öncesi veri, o günün listesiyle (sonradan kapananlar dahil, data.binance.vision) ve `--max-gap-hours`
  ile, sonradan bulunan bir kuralı hızlıca sınamak için kullanılabilir; dönemin yönü bilindiği için BTC'ye göre
  kriter gerekir.

### EXP-026 · Listeleme sonrası düşüş (short), yeni USDT vadeliler, 1d, 2020-07 → 2023-05 listelemeleri

- **Durum:** Kaldı. Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Binance'te yeni listelenen bir USDT vadeli kontratı listelemenin ertesi günü açılışta short edip 30 gün
  tutmak (stop sinyal kapanışının %40 üstü) maliyet ve fonlama sonrası pozitif beklenti veriyor; bu getiri piyasanın
  genel yönünden gelmiyor (aynı anlarda eski coin sepetini short etmekten daha iyi).
  - Mekanizma: yeni coinde dolaşımdaki arz zamanla artıyor (kilit açılımları, airdrop ve erken yatırımcı satışı),
    listeleme anındaki ilgi sönüyor.
  - Kaynak: EXP-013 e) (19 Haziran yavaş trend): artı sonuç, yeni listelenen coinler listeden çıkınca eksiye döndü.
    2026-12-01'de "listeleme sonrası düşüş" olarak önerildi, 2026-12-02'de temiz holdout'ta sadece 13 listeleme
    olduğu için ertelendi (H2); 2026-12-03'te H9 olarak yeniden önerildi ve seçildi.
- **Neden bu dönem ve sızıntı:**
  - İpucu Haziran çalışmasının 1080 günlük verisinden (yaklaşık 2023-06 → 2026-06) çıktı. Karar penceresi bu yüzden
    2020-07-01 → 2023-05-31 listelemeleri: bu projede listeleme olaylarıyla ve bu kuralla hiç çalışılmadı.
    2023-06-01 → 2024-05-31 listelemeleri ayrı bir çalıştırmada, sadece bilgi için (kararda yok).
  - Ayarı yazan (Claude) dönemin genel seyrini biliyor (2020 sonu-2021 yükseliş, 2022 düşüşü, 2023 başı toparlanma)
    ve genel bilgide "yeni coinler zayıf" görüşü var (özellikle 2024'teki düşük dolaşım / yüksek değerleme
    tartışması). Bu dönemde hiçbir getiri hesaplanmadı; ayar önceden ve tek seçildi (ertesi gün giriş, 30 gün, stop
    %40). Olay listesi sadece listeleme tarihlerine ve adlara bakılarak çıkarıldı.
  - Sızıntı kontrolü: kontrol sepetine göre fazla getiri bir kriter (2022 düşüşünü bilmek işe yaramasın diye) ve
    parçaların çoğunda tutmalı (kriter 5, 11); sonuç birkaç işleme bağlı olmamalı (kriter 7).
- **Strateji dosyası ve commit:** `python/strategies/listing_short.py` sürüm 1.0 (sha256 84facb8edec8). Çalıştırmalar
  HEAD'i kayda yazar.
  - Sembolün ilk mumu listeleme sayılır; yaş = son mumun listeleme mumundan sonraki sırası. `entry_bar - 1`. mumun
    kapanışında karar, `entry_bar`. mumun açılışında short (1: listeleme gününden sonraki ilk tam günün açılışı).
    İlk stop sinyal kapanışı × (1 + `stop_pct` / 100), taşınmaz. Stop olmazsa `entry_bar + hold_bars - 1`. mumun
    kapanışında karar, sonraki açılışta çıkış. Sembol başına tek giriş; kâr hedefi ve trend filtresi yok.
  - Testler: `tests/listingShort.test.ts`, 4 test (giriş, çıkış, stop fiyatı ve dolumlar; stopta çıkış ve tekrar
    giriş olmaması; ayarlar ve alt sınırlar; portföyde kısa pencereyle yeni sembolün ilk mumdan işlem görmesi, eski
    sembolün hiç görmemesi, pencere kuralı açıkken yeni sembolün de beklemesi).
- **Araç değişikliği** (deney raporu, `scripts/lib/experiment_report.cjs`, `paper_portfolio.cjs`, `experiment_log.cjs`):
  - `--price-source=futures`: mumlar Binance USD-M vadeliden (fapi; delist olmuş kontratlar dahil). Varsayılan
    spot (eski davranış). Spot piyasayla birlikte verilemez. Gerekçe: yeni vadelilerin bir kısmının spot paritesi
    yok ya da spot'ta çok daha eski.
  - `--allow-short-window`: çok sembolde strateji sembolün ilk `--history-bars` mumunda da çalışır, elindeki kadarını
    görür (normalde bu mumlar beklenir; paper hâlâ bekler). Tek sembolde hata verir. Tuzak listesindeki "repaint"
    satırı bunu yazar.
  - İkisi de varsayılanda kapalı ve sadece verildiğinde ayar izine girer (eski kayıtların izi aynı, testle sabit).
  - Testler: `tests/experimentReport.test.ts`'e 3 test (ayar doğrulaması ve iz; spot / fapi adresi; yeni sembolle
    uçtan uca: vadeli mum istenir, kısa pencereyle sadece yeni sembolde ve listeleme mumundan sonraki açılışta
    giriş, pencere kuralı açıkken giriş yok), `tests/experimentLog.test.ts`'e 3 satır. Strateji ve araçta 16 yer
    bilerek bozuldu, hepsi yakalandı. Testler 169/169, tsc temiz.
- **Olaylar / periyot:** 1d, vadeli (USDT perpetual), fiyat Binance vadeli günlük mumları. Olay listesi ana klasörde
  `data/experiments/EXP-026_hazirlik/` (`listings.py`, `events.py`), fiyat getirisine bakılmadan:
  - Kaynak: data.binance.vision'daki bütün USDT vadeli kontratlar (935, sonradan kapananlar dahil); her birinin
    vadeli günlük mumlarının 2019-09 → 2024-07 arasındaki zaman damgaları. 3 günden uzun boşluk yeni parça; olay =
    parçanın ilk günü.
  - Dışarıda: endeks / sepet ve stabil kontratlar (7: DEFI, DOTECO, BTCDOM, FOOTBALL, BLUEBIRD, USDC, USTC); aynı coinin daha önce USDT
    vadelisi olanlar (4: AAVE, 1000BTTC, 1000LUNC, DODOX; LEND → AAVE göçü, BTT → 1000BTTC bölünmesi, LUNA → 1000LUNC
    yeniden adlandırma, DODO → DODOX kontrat yenilemesi; T, KEEP ve NU birleşmesi, yeni coin sayıldı); vadeli API'de
    geçmişi eksik olanlar (3: ICP, BNX, TLM): data.binance.vision aylık arşivinde vadeli API'nin
    ilk gününden aylar önce var (kontrat yeniden kurulunca API eski geçmişi vermiyor; BNX 2023-02 bölünmesi gibi),
    yani yeni listeleme değil (`archive_check.py`; olayların hepsi arşivle karşılaştırıldı).
  - **Temiz pencere (karar): 155 olay** (2020: 46, 2021: 51, 2022: 20, 2023: 38). En yoğun günde 20 açık
    olay. Spot'ta aynı coinin USDT paritesi 90 günden eski olan 79, spot paritesi olmayan 1. Listeleme
    sonrası 31 günden kısa yaşayan (delist) 0: yok.
    OMG, DOGE, LEND, KAVA, BAND, RLC, WAVES, MKR, SNX, DOT, YFI, BAL, CRV, TRB, YFII, RUNE, SUSHI, BZRX, SRM, EGLD, SOL, ICX, STORJ, BLZ, UNI, AVAX, FTM, HNT, ENJ, FLM, TOMO, REN, KSM, NEAR, FIL, LRC, RSR, MATIC, OCEAN, BEL, AXS, ALPHA, ZEN, SKL, GRT, 1INCH, AKRO, CHZ, SAND, ANKR, LUNA, BTS, DODO, UNFI, REEF, RVN, SFP, XEM, COTI, CHR, MANA, ALICE, HBAR, ONE, LINA, STMX, DENT, CELR, HOT, MTL, OGN, BTT, NKN, SC, DGB, 1000SHIB, BAKE, GTC, KEEP, IOTX, AUDIO, RAY, C98, MASK, ATA, DYDX, 1000XEC, GALA, CELO, AR, KLAY, ARPA, CTSI, LPT, ENS, PEOPLE, ROSE, DUSK, FLOW, IMX, API3, ANC, GMT, APE, WOO, FTT, JASMY, DAR, GAL, OP, INJ, STG, SPELL, LUNA2, LDO, APT, QNT, FET, FXS, HOOK, MAGIC, T, RNDR, HIGH, MINA, ASTR, AGIX, PHB, GMX, CFX, COCOS, STX, ACH, SSV, CKB, PERP, TRU, LQTY, ARB, ID, JOE, AMB, LEVER, RDNT, HFT, XVS, BLUR, EDU, IDEX, SUI, 1000PEPE, 1000FLOKI, RAD, UMA, KEY.
  - **Bilgi penceresi: 90 olay** (2023: 56, 2024: 34), en yoğun günde 22 açık.
  - Yeniden listelenen (ikinci parça) olay: yok.
  - Gözlem (kriter değil): sonuç spot yaşına göre ayrı yazılır (spot paritesi listelemeden 90 günden eski "eski
    coin", diğerleri "yeni coin").
- **Portföy:** başlangıç 1000 USDT, `--positions=25` (en yoğun gündeki açık olaydan fazla: hiçbir sinyal
  atlanmasın), pozisyon başına sermaye / 25, 1x. Getiri yüzdesi küçük çıkar; karar R, PF ve kontrol sepetiyle.
- **Veri bölümü:** aralığın tamamı test verisi. Araç kendi varsayılanıyla 60:20:20 böler; bu parçalar kararda
  kullanılmaz (sadece komşuluk aracın kuralıyla geliştirme + doğrulama parçasında). Bir kez, `--show-holdout` ile
  çalıştırılır. Pencereler 45 gün, örtüşmeyen. `--history-bars=400` (yaş penceresi; 31 mumdan uzun olmalı) ve
  `--allow-short-window`. `--max-gap-hours=72` (3 günden uzun boşlukta sembol listeden çıkmış sayılır).
- **Parametreler:** `entry_bar` 1, `hold_bars` 30, `stop_pct` 40. Komşuluk: `hold_bars` (24 / 36), `stop_pct`
  (32 / 48). `entry_bar` komşuluğa girmez (0 geçersiz).
- **Denenen varyant sayısı:** 1.
- **Maliyet varsayımı:** komisyon 10 bps, kayma 2 bps, fonlama geçmiş (Binance vadeli; yeni kontratlarda short'lar
  fonlama ödeyebilir), kaldıraç 1x. Stop gün içinde stop fiyatından, açılış stopun üstündeyse açılıştan dolar. Yeni
  listelemede gerçek kayma daha büyük olabilir; maliyet ×1,5 ve ×2 raporda.
- **Komut:** `node scripts/experiment_report.cjs --name="EXP-026 Listeleme sonrasi short 1d 2020-07 2023-05"
  --exp=EXP-026 --strategy=listing_short.py --symbols=<temiz pencere listesi> --intervals=1d --positions=25
  --start=2020-07-01 --end=2023-07-05 --variants=1 --funding=historical --leverage=1 --capital=1000 --fee-bps=10
  --slippage-bps=2 --price-source=futures --history-bars=400 --allow-short-window --max-gap-hours=72
  --neighbors=hold_bars,stop_pct --show-holdout --timeout-min=120`. Bilgi penceresi aynı komutla
  (`--start=2023-06-01 --end=2024-07-05`, kendi listesi ve adıyla).
- **Geçti/kaldı kriteri** (temiz pencere, maliyet ×1 aksi yazılmadıkça; `kriterler.py`, çalıştırmadan önce yazıldı,
  sha256 6937d015726b). Parçalar giriş tarihine göre: 2020-07 → 12, 2021, 2022, 2023-01 → 06-01.
  1. Toplam ≥ 100 işlem ve ≥ 30 farklı giriş günü.
  2. Ortalama R > 0 (maliyet ×1; fonlama dahil).
  3. Ortalama R > 0 (maliyet ×1,5).
  4. PF ≥ 1,2.
  5. Dört parçanın en az 3'ünde ortalama R > 0.
  6. En iyi parça (toplam R) çıkarılınca ortalama R > 0 ve PF ≥ 1,0.
  7. En iyi 5 işlem (net kâr) çıkarılınca ortalama R > 0.
  8. İşlem olan 45 günlük pencerelerin en az %60'ı pozitif.
  9. Komşuluk: dört komşunun hepsinde (geliştirme + doğrulama) PF > 1.
  10. Kontrol sepetine göre ortalama fazla getiri > 0: işlem başına short getirisi (1 − çıkış / giriş) − kontrol
      sepetinin aynı anlardaki short getirisi. Sepet: giriş günü, listelemesi en az 180 gün önce olan ve o gün işlem
      gören vadelilerden önceki 30 günün USDT hacmine göre ilk 10'u (endeks / stabil hariç), eşit ağırlık. Sepet
      girişi giriş mumunun açılışı; çıkışı "signal" çıkışta çıkış mumunun açılışı, diğerlerinde kapanışı. Komisyon ve
      fonlama hariç; beta 1 kabul (yeni coinlerin betası daha yüksek olabilir: düşüş yılında bu kriter kurala
      yarar, yükseliş yılında zarar; bu yüzden kriter 11).
  11. Kontrol sepetine göre fazla getiri dört parçanın en az 3'ünde > 0.
  12. En büyük düşüş ≤ %25.
  - **Karar kuralı:**
    - Hepsi geçerse "İleriye dönük teste hazır": bugünün yeni listelemelerinde ayrı kayıtlı bir paper testi önerilir
      (2026'da ayda 2-8 listeleme var; 30 işlem için aylar gerekir).
    - Ortalama R ≤ 0 ya da kontrol sepetine göre fazla getiri ≤ 0 ise "Kaldı, kapatılır": listeleme sonrası short bu
      kuralla sürdürülmez.
    - Diğer durumlarda "Kaldı".
- **Yürütme sırası:**
  1. Temiz pencere bir kez (komşulukla).
  2. Elle kontrol (`elle_kontrol.py`): her olayın bir işlemi var mı (atlanan sinyal olmamalı); ilk 3 ve son 3 olayın,
     stopla çıkan ilk 2 işlemin ve veri sonuyla kapanan işlemlerin sembolleri Binance vadeli günlük mumlarından
     bağımsız bir modelle yeniden hesaplanır (yön, giriş, çıkış, sebep). Hata bulunursa düzeltilip kayda yazılır ve
     yeniden çalıştırılır; ayar değişmez.
  3. `kriterler.py`; karar yukarıdaki kurala göre.
  4. Bilgi penceresi bir kez (karardan sonra; kararı değiştirmez).
- **Sonuç:** maliyet ×1, temiz pencere: 155 olay, 155 işlem (atlanan sinyal, atlanan sembol ve veri boşluğu yok).
  Çıkışlar: 99 süre dolumu, 56 stop (%36).

  | Parça (giriş) | İşlem | Ort. R | PF | Toplam R | Kontrol sepetine göre fazla getiri |
  |---|---|---|---|---|---|
  | 2020-07 → 12 | 46 | +0.083R | 1.13 | +3,8 | +%12,2 |
  | 2021 | 50 | +0.008R | 0.98 | +0,4 | +%12,3 |
  | 2022 | 21 | +0.533R | 3.87 | +11,2 | +%5,7 |
  | 2023-01 → 06-01 | 38 | +0.037R | 1.09 | +1,4 | −%0,8 |
  | **Toplam** | **155** | **+0.109R** | **1.26** | **+16,8** | **+%8,15** (medyan +%15,6) |

  - Getiri +%24,3 (1000 → 1243 USDT, 3 yıl, 1x, pozisyon başına sermaye / 25), en büyük düşüş %25,5. Fonlama
    −19,3 USDT (short'lar net ödedi). Medyan R +0,31.
  - Maliyet: maliyetsiz +0.115R (PF 1,28), ×1,5 +0.106R (PF 1,25), ×2 +0.103R (PF 1,24). Maliyete az duyarlı
    (günlük periyot, sembol başına tek işlem).
  - Aracın parçaları (kararda yok): geliştirme 104 işlem +0.023R, PF 1,00; doğrulama 13 işlem +1.006R; holdout 38
    işlem +0.037R, PF 1,09.
  - Kriterler: 12'den 10'u geçti. Kalan 2: işlemli 45 günlük pencerelerin 12/23'ü pozitif (%52, eşik %60); en
    büyük düşüş %25,5 (sınır %25). Geçenler: 155 işlem / 140 giriş günü; ort. R ×1 +0.109, ×1,5 +0.106; PF 1,26;
    4/4 parçada ort. R > 0 (2021 +0.008 ile sınırda, PF 0,98); en iyi parça (2022) çıkınca +0.042R, PF 1,06; en iyi
    5 işlem (CRV, PEOPLE, 1000PEPE, GAL, SUSHI) çıkınca +0.049R; komşuluk 4/4 (`hold_bars` 24 / 36 → PF 1,31 /
    1,45; `stop_pct` 32 / 48 → 1,26 / 1,31); sepete göre fazla getiri +%8,15 ve 3/4 parçada artı.
- **Gözlemler (karardan sonra, bilgi; `gozlem.py`):**
  - Kural mutlak olarak zayıf, göreli olarak güçlü: yeni listelemenin short'u ortalama +%4,2 kazandı, aynı anlarda
    eski coin sepetinin short'u −%4,0 kaybetti. Kayıplar güçlü altcoin yükselişlerinde toplandı: 2021 Ocak-Şubat
    (en kötü iki giriş ayı, −165 USDT), 2020 Temmuz, 2023 Ocak. Düşüş ve kötü pencereler bu aylardan.
  - Yeni coinler (spot paritesi listelemeden 90 günden yeni ya da yok; 76 işlem) +0.171R, PF 1,37; spot'ta eski
    coinler (79 işlem) +0.049R, PF 1,14. İkisinde de sepete göre fazla getiri artı (+%8,9 / +%7,4).
  - Bilgi penceresi (2023-06 → 2024-05 listelemeleri, 90 işlem; Haziran çalışmasının verisinde, kararda yok):
    −0.057R, PF 0,84, −93 USDT (2024: −0.114R, PF 0,71). Dönem güçlü bir yükseliş; sepete göre fazla getiri yine
    artı (+%7,1, medyan +%14,3): yeni listelemeler eski coinlerden kötü gitti, ama short'ları yine de zarar etti.
  - Kontrol sepetinin betası 1 kabul edildi: 2022'deki fazla getirinin bir kısmı yeni coinlerin yüksek betasından
    olabilir; 2020 ve 2021 yükselişlerinde ise beta kurala karşı çalışır ve fazla getiri orada +%12.
- **Elle kontrol:** 155 olayın hepsinde işlem var (pozisyon sınırı yüzünden atlanan yok). İlk 3 olay (OMG, DOGE,
  LEND), son 3 olay (RAD, UMA, KEY) ve stopla çıkan ilk 2 işlemin sembolü (LEND, KAVA; veri sonuyla kapanan işlem
  yok) Binance vadeli günlük mumlarından bağımsız bir modelle yeniden hesaplandı (`elle_kontrol.py`): 7 sembolün
  hepsi (yön, giriş, çıkış, sebep) birebir aynı. Hata bulunmadı; yeniden çalıştırma yok.
- **Tuzak kontrol listesi:**
  - Otomatik doğrulandı: geleceği görme, repaint (strateji listelemeden bu yana elindeki mumları görüyor;
    `--allow-short-window`), kaldıraç (yok), maliyet.
  - Hayatta kalan yanlılığı: yok sayılabilir; olaylar o gün bilinen listelemeler, sonradan kapananlar dahil (BZRX,
    eski LUNA, BTT, ANC, KEEP gibi); fiyat vadeli API'den, delist olanlar dahil.
  - Vadeli API'nin eksik geçmişi: ICP, BNX, TLM arşivle yakalandı, çalıştırmadan önce çıkarıldı.
  - Çalıştırma kaydı: 2 satır (temiz pencere ve bilgi penceresi, her biri bir kez, holdout gösterilerek). Bilgi
    penceresinin satırı "kayıtta 2" diyor: sembol listesi farklı olduğu için ayar izi farklı; parametreler aynı.
  - Dönemin yönünün bilinmesi: sepete göre kriterler geçti; 2023 parçasında fazla getiri eksi.
- **Karar ve gerekçe:** **Kaldı** (önceden yazılan kural: "ileriye dönük teste hazır" için 12 kriterin hepsi
  gerekir; ortalama R ve sepete göre fazla getiri artı olduğu için "kapatılır" değil). Kalan iki kriter kuralın
  yapısından: kural piyasa yükselirken de short'ta kalıyor ve güçlü altcoin yükselişlerinde toplu stop yiyor. Bu
  kuralla ileriye dönük paper testi önerilmiyor; ayar bu veride değiştirilmeyecek.
- **Rapor dosyaları:** `data/experiments/EXP_026_Listeleme_sonrasi_short_1d_2020_07_2023_05_20261202-2237.md`
  (temiz pencere) ve `EXP_026_Listeleme_sonrasi_short_1d_2023_06_2024_05_bilgi_20261202-2241.md` (`.json` ile;
  zaman damgası UTC). Çalıştırma kaydında 2 satır ([CALISTIRMALAR.md](CALISTIRMALAR.md)).
  - Kayıt satırları `@ 10b176e (commit edilmemiş değişiklik)` diyor: strateji ve araç değişikliği
    çalıştırmadan sonra commit edildi (`71dce99`, `2ba1a4c`). Rapordaki kod özeti (`sha256 84facb8edec8`)
    commit edilen dosyayla aynı.
  - Listeleme tarihleri, olay listesi, arşiv kontrolü, kriter (`kriter_sonucu.json`), elle kontrol ve gözlem
    script'leri ana klasörde `data/experiments/EXP-026_hazirlik/`.
- **Sonraki adım:** göreli etki (yeni listeleme eski coinlerden kötü gidiyor) iki pencerede de görüldü, mutlak short
  getirisi görülmedi. Buradan çıkan yeni hipotez, piyasa yönünden arındırılmış hali (yeni listelemeyi short + aynı
  tutarda eski coin sepetini long), bu verilerle sınanamaz (ikisi de artık görüldü): ancak ayrı kayıtlı bir ileriye
  dönük paper testiyle. 2026'da ayda 2-8 listeleme olduğu için 30 işlem 4-15 ay sürer; paper portföyün sepet
  bacağını taşıması için araç işi gerekir.

### EXP-027 · Delta-nötr fonlama (vadeli short + spot long), 1d, 2020-07 → 2024-06, o günün likit vadelileri

- **Durum:** Kaldı. Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Binance USDT vadelilerinde son 3 günün fonlaması yıllık %15'in üstündeyken vadeli short + aynı adette
  spot long kurup, fonlama yıllık %5'in altına inince ikisini birden kapatmak; komisyon, kayma ve iki bacağın fiyat
  farkı (baz) sonrası pozitif ve istikrarlı getiri veriyor. Getiri fiyat yönünden değil, fonlama ödemesinden geliyor.
  - Mekanizma: kaldıraçlı long talebi vadeli fiyatı spot'un üstüne itiyor; Binance farkı fonlamayla kapatıyor ve
    short taraf fonlamayı alıyor. Talep sürdükçe fonlama yüksek kalıyor ve çift taşınıyor.
  - Kaynak: 2026-12-03 önerisinde H8. EXP-013 b) (Haziran 2026) fonlamaya dayalı kuralları denedi ve dağıldı; orada
    spot bacak yoktu, yani getiri fiyat yönüne bağlıydı. Bu deney yön riskini spot bacakla kaldırıyor.
  - Beklenti: bu bir taşıma getirisi; hedefteki günlük %0,8'e ulaşamaz (fonlama yıllık %30 olsa ve sermayenin
    tamamı bağlı kalsa bile 1x iki bacakla yılda ~%15). Sorulan: fiyat yönünden bağımsız, düşük düşüşlü bir getiri
    kaynağı var mı.
- **Neden bu dönem ve sızıntı:**
  - 2020-07-01 → 2024-06-19 bu projede bu kuralla (iki bacaklı fonlama taşıması) hiç çalıştırılmadı. Bloklar ve
    listeleri EXP-025'ten (çöküşten sonra alış); orada fonlama sadece maliyetti, fonlama düzeyine göre işlem
    seçilmedi ve fonlama dağılımına bakılmadı.
  - EXP-013 b) fonlama kurallarını yaklaşık 2023-06 → 2026-06 verisinde denedi: 2023 bloğunun ikinci yarısı ve
    2024 bloğu o verinin içinde. Ayar oradan alınmadı (o çalışmanın ayarları kayıtlı değil).
  - Ayarı yazan (Claude) dönemin fonlama düzeyini genel olarak biliyor: 2021 yükselişinde altcoin fonlaması uzun
    süre yüksekti, 2022 ve 2023'ün çoğunda taban ya da altı, 2024 başında yine yüksek. Kuralın 2021'de kazanacağı
    genel bilgiyle tahmin edilebilir. Bu yüzden her blok ayrı artı olmalı (kriter 1), en iyi blok çıkınca da artı
    kalmalı (kriter 8) ve pencerelerin çoğu artı olmalı (kriter 6).
  - Ayar önceden ve tek seçildi: giriş %15, tabanın (8 saatte %0,01, yılda ~%10,95) belirgin üstü; çıkış %5; 3 gün;
    stop %40. Bu dönemde hiçbir fonlama değeri ya da getiri hesaplanmadı; veri kontrolü sadece varlık ve zaman
    damgalarına baktı.
  - Kod denemeleri test döneminin dışında, 2025-01 → 2025-03'te yapıldı (BTC, ETH, SOL, DOGE; `--no-log`, kayda
    yazılmadı): `fr`'nin gerçek veriye eklendiğini ve iki bacağın açıldığını görmek için.
- **Strateji dosyası ve commit:** `python/strategies/funding_carry.py` sürüm 1.0 (sha256 08a03d7492dd). Çalıştırmalar
  HEAD'i kayda yazar.
  - Fonlama: her mumun `fr` alanı, mumun (açılış, kapanış] aralığındaki fonlama oranlarının toplamı. Günlük mumda
    08:00, 16:00 ve ertesi 00:00 fonlamaları. Sonuncusu kapanışla aynı an: kapanıştan sonra verilen kararda
    biliniyor, yeni açılan pozisyona yazılmıyor. Sembolün fonlama geçmişinin dışındaki mumlarda `fr` yok (sıfır
    değil) ve strateji işlem yapmaz.
  - Yıllık oran = son `lookback_bars` mumun `fr` ortalaması × yıldaki mum sayısı × 100. Pozisyon yokken oran ≥
    `entry_apr` ise kapanışta karar, sonraki açılışta vadeli short; çekirdek aynı adette spot long açar.
    Pozisyondayken oran < `exit_apr` ise sonraki açılışta iki bacak birden kapanır.
  - İlk stop vadeli bacakta sinyal kapanışının %`stop_pct` üstü, taşınmaz. 1x izole marjinde likidasyon ~%99
    yükselişte; stop çifti ondan önce kapatır (çift fiyattan etkilenmez, stop dengeleme içindir).
  - Puan (`quality`) yıllık oran: yer kalmazsa en yüksek fonlamalılar girer. Açık çift, daha iyisi çıktı diye
    kapanmaz.
- **Araç değişikliği** (`python/workers/portfolio_core.py`, `pool_worker.py`, `scripts/lib/experiment_report.cjs`,
  `experiment_log.cjs`):
  - Portföy çekirdeğinde `hedge: spot` (deney raporunda `--hedge=spot`): her vadeli short girişinde aynı adette spot
    long. Spot girişi spot açılışı × (1 + kayma), çıkışı × (1 − kayma), iki bacakta da komisyon.
    - Spot çıkış fiyatı: sinyal çıkışında spot açılışı, veri sonunda spot kapanışı.
    - Mum içi çıkışta (stop, likidasyon): vadeli çıkış fiyatı × spot açılışı / vadeli açılışı. O mumun açılıştaki
      bazı korunur; yaklaşık.
    - Spot mumu yoksa giriş yapılmaz; çıkışta son bilinen spot kapanışı kullanılır. İkisi de `hedge_missing`
      sayacında ve tuzak listesinde. Long sinyali reddedilir.
  - Sermaye: izole marjin ve spot tutarı boş sermayeden ödenir. Çift başına vadeli tutar = sermaye / pozisyon ×
    kaldıraç / (1 + kaldıraç); 1x'te sermaye / pozisyonun yarısı. Piyasa değeri iki bacağın toplamı. İşlem satırı
    iki bacağın toplamı; vadeli bacak `perp`, spot bacak `hedge` altında.
  - Deney raporu: spot mumları ayrıca yüklenir (`--max-gap-hours` iki bacağa da uygulanır). `--funding=historical`
    ile `fr` mumlara eklenir. `--hedge=spot` sadece çok sembolde ve `--price-source=futures` ile verilebilir; paper
    henüz desteklemiyor (hata verir). Ayar izine sadece `spot` iken girer (eski izler aynı, testle sabit).
  - Testler:
    - `tests/fundingCarry.test.ts`, 10 test. Çekirdek tarafı:
      - Çift, testin kendi modeliyle aynı (fonlama ve piyasa değeri dahil).
      - Mum içi stopta baz oranı ve veri sonunda kapanış.
      - Long ve spotsuz giriş reddedilir; çıkışta spot yoksa son kapanış kullanılır.
      - Sermaye sınırı ve paper koruması.
    - Aynı dosyada strateji tarafı:
      - Giriş, çıkış, stop ve puan; eksik `fr`.
      - Sıralama ve ayar sınırları.
    - `tests/experimentReport.test.ts`'e 3 test:
      - Ayar doğrulaması ve iz.
      - `fr` ekleme kuralı.
      - Uçtan uca rapor doğrudan `portfolio_backtest` ile aynı.
    - `tests/experimentLog.test.ts`'e 1 satır.
    - 24 yer bilerek bozuldu, hepsi yakalandı. Testler 182/182, tsc temiz.
- **Semboller / periyot:** 1d. Vadeli bacak USDT perpetual (fiyat Binance vadeli günlük mumları), spot bacak aynı
  adlı USDT spot paritesi.
  - Beş blok ve listeleri EXP-025'ten (`universe.json`, sha256 e93c64316fba): bloğun başında o gün bilinen hacimle
    seçildi, sonradan kapananlar dahil, spot paritesi şartlı.
  - Blok başına sembol: 2020-07 → 12 (28), 2021 (77), 2022 (78), 2023 (75), 2024-01 → 06-19 (69). Toplam 327
    sembol-blok.
  - Veri kontrolü (`data_check.py`, sadece varlık ve zaman damgası; fiyat ve fonlama değerine bakılmadı):
    - Vadeli API'de hiç mumu olmayan 8 sembol, araç bunları atlayacak:
      - 2021: SXP, CVC, CTK.
      - 2022: TLM, CTK, SXP.
      - 2023: LIT, ANT (bu ikisinin fonlaması da yok).
      - Hayatta kalan yanlılığı: sonradan kapanan ya da yeniden kurulan bu kontratlar düşüyor.
    - Geç başlayanlar:
      - ICP 2022: vadeli 2022-09-27'den başlıyor; öncesinde işlem yok.
      - BNX 2023: vadeli 2023-02-22'den başlıyor. Spot'ta 02-16 → 02-22 boşluk ve 1:100 bölünme var. Spot bacak
        boşlukta kesildiği için BNX'te hiç çift kurulmaz.
      - ZRX 2020: vadeli 2020-06-24'ten başlıyor; ısınma 3 gün kısalıyor.
    - Blok içinde bitenler:
      - BZRX 2021-12-19.
      - Eski LUNA 2022-05-13 (spot da orada kesilir).
      - BTT: vadeli 2022-01-26'da, spot 01-17'de bitiyor; aradaki 9 gün spot yok.
      - HNT: spot 2022-10-14'te bitiyor, vadeli sürüyor; sonrasında spot yok.
    - Kalan 319 sembol-bloğun hepsinde iki bacak ve fonlama bloğun tamamında var.
- **Portföy:** her blok ayrı çalıştırma, başlangıç 1000 USDT, `--positions=10`, izole marjin 1x, `--score=quality`.
  Çift başına vadeli tutar ~50 USDT (sermaye / 10 / 2), spot da aynı adette; on çift açıkken sermayenin tamamı
  bağlı. Sembol sayısı 10'dan fazla olduğu için sinyal atlanabilir: en yüksek fonlamalılar girer.
- **Veri bölümü:** bloğun tamamı test verisi. Araç her bloğu 60:20:20 böler; bu parçalar kararda kullanılmaz
  (sadece komşulukta, aracın kuralıyla geliştirme + doğrulama). Her blok bir kez, `--show-holdout` ile çalıştırılır.
  Pencereler 45 gün, örtüşmeyen. `--history-bars=10`, `--max-gap-hours=48`.
- **Parametreler:** `lookback_bars` 3, `entry_apr` 15, `exit_apr` 5, `stop_pct` 40.
  - Komşuluk ±%20: `lookback_bars` 2 / 4, `entry_apr` 12 / 18, `exit_apr` 4 / 6, `stop_pct` 32 / 48.
- **Denenen varyant sayısı:** 1.
- **Maliyet varsayımı:**
  - Komisyon 10 bps ve kayma 2 bps, iki bacakta da: çift başına gidiş-dönüş tutarın ~%0,48'i. Binance vadeli
    taker komisyonu 5 bps olduğu için vadeli bacakta ihtiyatlı.
  - Fonlama geçmiş (Binance), mum açılış fiyatından. Gerçekte o anın işaret fiyatından; günlük mumda 08:00 ve
    16:00 olayları için yaklaşık.
  - Spot'ta borç yok (spot alınıyor). Maliyet ×1,5 ve ×2 raporda.
- **Komut** (her blok; `run_blocks.py`, sha256 3d10821ba20b):
  `node scripts/experiment_report.cjs --name="EXP-027 Delta notr fonlama 1d <blok>" --exp=EXP-027
  --strategy=funding_carry.py --symbols=<blok listesi> --intervals=1d --positions=10 --score=quality
  --start=<blok başı> --end=<blok sonu> --variants=1 --market=futures --price-source=futures --hedge=spot
  --funding=historical --margin=isolated --leverage=1 --capital=1000 --fee-bps=10 --slippage-bps=2
  --history-bars=10 --max-gap-hours=48 --neighbors=lookback_bars,entry_apr,exit_apr,stop_pct --show-holdout
  --timeout-min=120`
- **Geçti/kaldı kriteri:** beş blok birlikte, maliyet ×1 aksi yazılmadıkça, her bloğun tamamı. `kriterler.py`
  çalıştırmalardan önce yazıldı (sha256 6874ebce47dc).
  1. Her blokta getiri > 0 (piyasa değeriyle; blok sonunda açık çiftler kapanır).
  2. Blokların bileşik getirisi yıllıklandırılınca ≥ %5.
  3. Maliyet ×2 ile bileşik getiri > 0.
  4. Alınan fonlama − (komisyon + kayma) > 0. Fiyat bacakları hariç; kayma ≈ komisyon × 2 / 10.
  5. Her blokta en büyük düşüş ≤ %10.
  6. 45 günlük pencerelerin (beş blok) en az %60'ı pozitif.
  7. Toplam net kârı en yüksek 3 sembol çıkarılınca toplam net kâr > 0.
  8. En iyi blok çıkarılınca kalan blokların bileşik getirisi > 0.
  9. Komşuluk: sekiz komşunun her birinde beş bloğun geliştirme + doğrulama net kârı toplamı > 0 ve PF > 1.
  10. Likidasyon yok.
  - **Karar kuralı:**
    - Hepsi geçerse "İleriye dönük teste hazır": ayrı kayıtlı bir paper testi önerilir. Önce paper aracına spot
      bacak eklenmeli.
    - Bileşik getiri ≤ 0 ya da kriter 4 kalırsa "Kaldı, kapatılır".
    - Diğer durumlarda "Kaldı".
  - Kararda R kullanılmıyor: çiftin riski fiyat değil, stop zararı vadeli bacakla sınırlamıyor. Karar getiri, düşüş
    ve fonlama eksi maliyetle veriliyor.
- **Yürütme sırası:**
  1. Beş blok sırayla, her biri bir kez (komşulukla; `run_blocks.py`).
  2. Elle kontrol (`elle_kontrol.py`, çalıştırmadan sonra yazılır). Binance vadeli ve spot günlük mumları ve fonlama
     geçmişinden bağımsız bir modelle şu çiftler yeniden hesaplanır:
     - 2021 bloğunun ilk 2 çifti.
     - Stopla kapanan ilk çift (varsa).
     - Veri sonuyla kapanan bir çift.
     - Eski LUNA (2022, işlem varsa).
     - Karşılaştırılan: giriş ve çıkış günü, iki bacağın fiyatları, adet, alınan fonlama, komisyon, net.
     - Hata bulunursa düzeltilip kayda yazılır ve yeniden çalıştırılır; ayar değişmez.
  3. `kriterler.py`; karar yukarıdaki kurala göre.
- **Çalıştırma sırasında araç düzeltmesi (2026-12-03, 2021 bloğundan önce):** 2020H2 bloğu çalıştı ve kayda
  yazıldı. 2021 bloğu ise vadeli mumları yüklerken durdu: Binance, vadeli kontratı olmayan bir sembol için
  `HTTP 400` (`-1121 Invalid symbol`) döndü (rapora göre SXP; CVC ve CTK boş sayfa döndü). Araç boş sayfayı
  atlıyordu, bu cevabı atlamıyordu. Durma strateji çalışmadan önceydi; kayda satır yazılmadı ve holdout'a
  bakılmadı.
  - Düzeltme (`scripts/lib/experiment_report.cjs`): çok sembolde `-1121` cevabı alan sembol boş sayfa gibi
    atlanır (sebep `1d borsada yok (Invalid symbol)`, spot bacakta `1d spot borsada yok`). Başka her hata
    raporu yine durdurur; tek sembolde de durdurur. Kayıtta "araç atlayacak" diye yazılan davranış bu.
  - Test: `tests/experimentReport.test.ts`'deki uçtan uca spot bacağı testine eklendi. Vadelide ve spot'ta
    atlanır, işlemler sembol hiç verilmemiş gibi; HTTP 500 raporu durdurur. 3 bozmanın hepsi yakalandı.
  - 2020H2'de bu yol hiç çalışmadı (blok hatasız bitti), sonucu değişmez; yeniden çalıştırılmadı. Kalan dört
    blok aynı komutla (`run_blocks.py`, `universe.json`'un 2021-2024 blokları aynen; `universe_kalan.json`).
- **Sonuç:** maliyet ×1, beş blok, 265 çift. Atlanan 8 sembol-blok veri kontrolündeki gibi (2021 CVC, CTK, SXP;
  2022 TLM, CTK, SXP; 2023 LIT, ANT). Spot mumu olmayan an: 2022'de 1, 2023'te 5 (giriş yapılmadı ya da çıkışta
  son spot kapanışı kullanıldı). Likidasyon yok.

  | Blok | Çift | Çıkış: sinyal / stop / veri sonu | Ort. açık çift (/10) | Fonlama | Komisyon | Fiyat bacakları | Net | Getiri | Yıllık | Düşüş |
  |---|---|---|---|---|---|---|---|---|---|---|
  | 2020-07 → 12 | 61 | 25 / 26 / 10 | 9,3 | +86,0 | 13,3 | −3,6 | +69,2 | +%6,98 | +%14,3 | %0,11 |
  | 2021 | 99 | 40 / 57 / 2 | 7,2 | +242,5 | 23,5 | −2,0 | +217,0 | +%21,73 | +%21,7 | %0,24 |
  | 2022 | 4 | 4 / 0 / 0 | 0,1 | +0,3 | 0,7 | +0,1 | −0,3 | −%0,04 | −%0,03 | %0,06 |
  | 2023 | 68 | 34 / 24 / 10 | 3,9 | +36,3 | 14,3 | −0,8 | +21,3 | +%2,15 | +%2,15 | %0,17 |
  | 2024-01 → 06-19 | 33 | 18 / 9 / 6 | 7,3 | +49,6 | 6,4 | −0,1 | +43,2 | +%4,38 | +%9,6 | %0,13 |
  | **Toplam** | **265** | **121 / 116 / 28** | | **+414,8** | **58,2** | **−6,3** | **+350,3** | **bileşik +%38,8** | **+%8,6** | |

  - Tutarlar USDT; her blok 1000 USDT'den başlar. "Fiyat bacakları" iki bacağın fiyat kârı toplamı, yani baz ve
    kayma (net − fonlama + komisyon).
  - Bileşik getiri maliyetsiz +%47,8, ×1 +%38,8, ×1,5 +%34,5, ×2 +%30,4 (1450 gün).
  - Kriterler: 10'dan 9'u geçti. Kalan: kriter 1, 2022 bloğu −%0,04 (4 çift; kural o yıl neredeyse hiç girmedi).
    Geçenler:
    - Yıllık bileşik +%8,61; maliyet ×2 ile +%30,4.
    - Fonlama − (komisyon + kayma) +344,9 USDT.
    - Bloklarda düşüş en fazla %0,24.
    - Pozitif pencere 22/35 (%62,9).
    - En iyi 3 sembol (XLM, EGLD, ZRX) çıkınca net +298,8.
    - En iyi blok (2021) çıkınca kalan bileşik +%14,0.
    - Komşuluk 8/8: net +278 ile +309, PF 11 ile 59 arası.
    - Likidasyon yok.
- **Gözlemler (karardan sonra, bilgi; `gozlem.py`):**
  - Getiri fonlamadan geliyor; fiyat riski kapanmış. Alınan fonlama 414,8 USDT, komisyon 58,2, iki bacağın fiyat
    kârı toplamı −6,3. Düşüş hiçbir blokta %0,24'ü geçmedi.
  - Getiri fonlamanın düzeyine bağlı ve dönemden döneme çok değişiyor. Sermaye kullanımı da öyle: ortalama açık
    çift 2020 ikinci yarısında 9,3/10, 2022'de 0,1/10. 2022'de taban fonlama girişin altında kaldı; kural
    neredeyse hiç girmedi, getiri sıfır ama zarar da yok.
  - Stop 116 kez çalıştı (çiftlerin %44'ü), çoğu 2021'de. Vadeli fiyat %40 yükselince çift kapanıyor, fonlama
    yüksek kaldıysa ertesi gün yeniden kuruluyor. Her biri bir gidiş-dönüş maliyeti; toplam komisyon fonlamanın
    %14'ü.
  - Hedefe göre: yılda %8,6, günde ~%0,023 (1x, sermayenin yarısı vadeli marjin, yarısı spot). Hedefteki günlük
    %0,8'in ~35'te biri. Vadeli bacakta kaldıraç sermaye başına getiriyi artırır (3x'te ~1,5 kat), ama
    likidasyon payı küçülür ve stop daha sık çalışır; test edilmedi.
  - Modelle gerçek arasındaki farklar:
    - Binance vadeli taker komisyonu 5 bps; modelde 10 bps, yani ihtiyatlı.
    - Fonlama gerçekte işaret fiyatından alınıyor, modelde günlük açılıştan.
    - Vadeli ve spot ayrı cüzdanlarda; bacakları kurmak için cüzdanlar arası transfer gerekiyor.
    - Delist olan coinde spot bacak erken bitebilir (HNT, BTT örnekleri).
    - Mum içi stopta spot fiyatı yaklaşık (açılıştaki baz korunuyor).
- **Elle kontrol** (`elle_kontrol.py`, Binance vadeli ve spot günlük mumları ve fonlama geçmişinden bağımsız
  model): 4 çift. Giriş sinyali, çıkış günü ve sebebi, iki bacağın giriş ve çıkış fiyatları, alınan fonlama
  (38-401 fonlama anı) ve vadeli bacağın neti birebir aynı (en büyük fark 0,0001 USDT):
  - 2021'in ilk iki çifti: ATOM (stop) ve BNB (sinyal). İkisinde de tutar 50,00 USDT.
  - Stopla kapanan ilk çift: ZEC, 2020-07.
  - Veri sonuyla kapanan ilk çift: ALGO, 2020-08 → 12, 401 fonlama anı.
  - 2022'de LUNA çifti yok.
  - Hata bulunmadı; yeniden çalıştırma yok. Mum içi stopta spot fiyatı yaklaşımı iki modelde aynı. Bu kontrol
    yaklaşımın doğru uygulandığını gösteriyor, gerçekçi olduğunu değil.
- **Tuzak kontrol listesi:**
  - Otomatik doğrulandı: geleceği görme, repaint, kaldıraç (1x izole, likidasyon 0), maliyet. 2022'de maliyet
    uyarısı var: 4 çift, maliyet ×1,5'te ortalama eksi.
  - Hayatta kalan yanlılığı: listeler bloğun başında o gün bilinen hacimle seçildi; sonradan kapananlar dahil
    (BZRX, eski LUNA, BTT, HNT). Vadeli API'de olmayan 8 sembol-blok atlandı.
  - Spot bacak: mum içi çıkış yaklaşımı (yukarıda). İki bacağın fiyat kârı toplamı −6,3 USDT; etki fonlamaya göre
    küçük.
  - Çalıştırma kaydı: 5 satır, her blok bir kez ve holdout gösterilerek. 2021'in ilk denemesi veri yüklenirken
    durdu, kayda satır yazılmadı. Satırlar "kayıtta 2-5 farklı ayar" diyor: sembol listeleri farklı, holdout
    aralıkları örtüşmüyor; parametreler aynı.
  - Dönemin bilinmesi: en iyi bloğun 2021 olacağı genel bilgiyle tahmin edilebilirdi. 2021 çıkınca kalan bileşik
    +%14,0 (kriter 8 geçti).
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kurala göre "ileriye dönük teste hazır" için 10 kriterin hepsi
  gerekir; 2022 bloğu −%0,04 ile kaldı. Bileşik getiri artı ve fonlama maliyeti karşıladığı için "kapatılır" değil.
  Kalan kriter kuralın yapısından: fonlama düşükken kural girmiyor, o dönemde getiri sıfır. Ayar bu veride
  değiştirilmeyecek.
- **Rapor dosyaları:** `data/experiments/EXP_027_Delta_notr_fonlama_1d_<blok>_<zaman>.md` (`.json` ile; zaman
  damgası UTC): `2020H2_20261203-1008`, `2021_20261203-1012`, `2022_20261203-1012`, `2023_20261203-1013`,
  `2024H1_20261203-1013`. Çalıştırma kaydında 5 satır ([CALISTIRMALAR.md](CALISTIRMALAR.md)).
  - Kayıt satırları `@ d4e6a23 (commit edilmemiş değişiklik)` diyor: strateji ve araç değişikliği çalıştırmadan
    sonra commit edildi (`97837fa`, `646270e`). Rapordaki kod özeti (`sha256 08a03d7492dd`) commit edilen
    dosyayla aynı.
  - Veri kontrolü, çalıştırma, kriter (`kriter_sonucu.json`), elle kontrol ve gözlem script'leri ana klasörde
    `data/experiments/EXP-027_hazirlik/` idi; deney bitince silindi (kullanıcı talimatı, 2026-12-03: her
    hipotezden sonra gerekmeyen dosyalar silinir). Kriterler, kural ve sonuçlar bu kayıtta.
- **Sonraki adım:** fonlama taşıması bu veride çalışıyor: düşük düşüşlü, fiyat yönünden bağımsız bir getiri
  kaynağı. Ama küçük (1x'te yılda ~%8,6) ve fonlama düzeyine bağlı; günlük %0,8 hedefine ana yol olamaz. Boşta
  duran sermayeye getiri olarak düşünülebilir.
  - Kurala göre ileriye dönük paper testi önerilmiyor.
  - Yapılacaksa (kullanıcı kararıyla, EXP-023 gibi istisna) önce paper aracına spot bacak eklenmeli.

### Faz 2 hedef serisi (EXP-028 ve sonrası): ortak kurallar

- **Neden:** kullanıcı 2026-12-03'te hipotezlerin, günde %0,5'in üstüne çıkabilen bir sistem bulunana kadar,
  onay beklemeden arka arkaya denenmesini istedi. Bu bölüm serinin her deneyinde aynen geçerli; çalıştırmalardan
  önce yazıldı. Bir deney bunlardan farklı bir şey kullanırsa kendi kaydında, çalıştırmadan önce yazılır.
- **Durum (2026-12-06):** seri kullanıcının kararıyla durduruldu (EXP-028 → 092). 2026-12-19'da kullanıcı araştırmanın
  sürmesini istedi; yeni düzen EXP-094'te. Hiçbir kural hedefe yaklaşmadı;
  en iyi sağlam sonuç turtle + EXP-061 oynaklık katmanı (günde ~%0,14). Odak EXP-023 ileriye dönük paper testi.
- **Veri:** EXP-025'in beş bloğu ve listeleri (`universe.json`; bloğun başında, önceki ayın vadeli hacmine göre ilk
  80, spot paritesi olanlar, sonradan kapananlar dahil): 2020-07-01 → 12-31, 2021, 2022, 2023, 2024-01-01 →
  06-19 (1450 gün). Fiyat Binance vadeli mumlarından (`--price-source=futures`), fonlama geçmiş,
  `--max-gap-hours=24`. Borsada olmayan ya da mumu olmayan sembol atlanır ve rapora yazılır.
  - Sızıntı: ayarı yazan (Claude) bu dönemin genel seyrini biliyor (2020 sonu-2021 yükseliş, 2022 düşüşü, 2023
    toparlanma, 2024 başı yükseliş) ve EXP-025/027'de bu blokların bazı sonuçlarını gördü (çöküşten sonra alış,
    fonlama düzeyleri). Bu yüzden kriterlerde en iyi blok, tek yön ve en iyi semboller ayrıca çıkarılıyor
    (K3, K4, K6, K7).
  - Aynı beş blokta her yeni deney, şans eseri geçen bir kuralın çıkma olasılığını artırır. Seriden "hedefe
    ulaştı" çıkan bir kural canlıya değil, önce ileriye dönük paper teste gider.
- **Maliyet:** komisyon 10 bps, kayma 2 bps (her dolum), fonlama geçmiş; senaryolar ×0, ×1, ×1,5, ×2.
- **Büyüklük (yönlü kurallar):** risk bazlı, işlem başına sermayenin %1'i (`--sizing=risk --risk-pct=1`), izole
  marjin, kaldıraç 5x, başlangıç 1000 USDT. Pozisyon sayısı bloğun sembol sayısı (her sinyal alınır; aracın
  pozisyon tavanı sermaye / pozisyon × kaldıraç, stopu çok dar işlemde risk %1'in altında kalır). Likidasyon
  fiyatı stoptan yakınsa önce likidasyon olur; kaybı marjin kadardır.
- **Çalıştırma:** her blok bir kez, holdout gösterilerek (blok içinde aracın 60:20:20 bölümü; kriterler bloğun
  tamamıyla), komşulukla (`_seri/run_blocks.py`, ana klasörde `data/experiments/_seri/`).
- **Kriterler** (`_seri/kriterler.py`, sha256 f5a571f0462d; beş blok birlikte, maliyet ×1, aksi yazılmadıkça):
  - Düzeltme (2026-12-03, EXP-031 kaydında): burada önce sha256 16c5c9e3db1b yazılmıştı. O, aynı komutta hesaplanan
    `run_blocks.py`'nin ilk sürümünün hash'iydi; iki satır karıştı. `kriterler.py` yazıldığından beri değişmedi:
    dosyanın zamanı yazıldığı an, hash'i de o komutun çıktısındaki ilk satırla aynı.
  1. Toplam ortalama R > 0 ve maliyet ×1,5'te > 0.
  2. Toplam PF (para) ≥ 1,2.
  3. Bileşik getiri > 0 ve en iyi blok çıkınca kalanların bileşik getirisi > 0.
  4. En az 4 blokta getiri > 0.
  5. 45 günlük pencerelerin en az %60'ı pozitif.
  6. Yön sızıntısına karşı: iki yönlü kuralda long ve short ayrı ayrı ortalama R > 0; tek yönlü kuralda bloklarda
     (strateji getirisi − aynı yönde BTC al-tut getirisi) toplamı > 0.
  7. Toplam net kârı en yüksek 3 sembol çıkınca net > 0.
  8. Komşuluk (parametreler ±%20): her komşuda beş bloğun geliştirme + doğrulama net kârı > 0 ve PF > 1.
  9. Her blokta en büyük düşüş ≤ %35.
  10. **Hedef:** beş bloğun bileşik getirisi güne çevrilince ≥ %0,5.
- **Karar kuralı:**
  - Hepsi geçerse "Hedefe ulaştı": ileriye dönük paper teste hazır (canlı değil).
  - 1-9 geçer, 10 kalırsa "Sağlam ama hedefin altında": yapı taşı olarak not edilir.
  - Toplam ortalama R ≤ 0 ya da bileşik getiri ≤ 0 ise "Kaldı, kapatılır".
  - Diğerleri "Kaldı".
  - Bilgi (karar değil): R/gün = toplam R / gün; günde %0,5 için gereken işlem başı risk ≈ 0,5 / (R/gün) %.
- **Elle kontrol:** her deneyde en az iki işlem Binance mumlarından bağımsız bir modelle yeniden hesaplanır
  (çalıştırmadan sonra, karardan önce; amaç hata aramak).
- **Dosyalar:** kullanıcı talimatıyla (2026-12-03), kapatılan ya da ileri götürülmeyen deneyin strateji dosyası ve
  testi doküman commit'inde silinir (kayıttaki commit'ten geri alınabilir); deneye özel script'ler ve önbellekler
  deney bitince silinir. Rapor dosyaları kalır.

### EXP-028 · Turtle (EXP-022 kuralı aynen), 4h, risk bazlı büyüklük, 2020-07 → 2024-06, o günün likit vadelileri

- **Durum:** Kaldı. Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-022'nin turtle kuralı (4h, 20 günlük kanal kırılımında long ya da short, 10 günlük ters kanalda
  çıkış, ilk stop 2N), hiç görmediği 2020-07 → 2024-06 döneminde, o günün likit vadelilerinde maliyet ve fonlama
  sonrası pozitif beklenti veriyor; ve %1 riskle hedefin (günde %0,5) ne kadar yakınına geldiği.
  - Neden bu: kayıtta görülmemiş veride yönünü artıda tutan tek aile trend takibi (EXP-019, EXP-022 holdout'u
    kapanan işlemlerde +0,37R). EXP-022 kuralı ileriye dönük paper testte (EXP-023); bu deney aynı kuralı dört yıllık
    başka bir dönemde sınıyor. Ayrıca R/gün, hedefe hangi riskle varılacağını gösteriyor.
  - Sızıntı: trend takibinin 2020 sonu-2022'deki güçlü trendlerde iyi gittiği genel bilgiyle tahmin edilebilir.
    Bu yüzden en iyi blok çıkınca (K3), 5 bloğun 4'ü (K4) ve long ile short ayrı ayrı (K6) aranıyor.
- **Strateji dosyası:** `python/strategies/donchian_turtle_ls.py` sürüm 1.0 (sha256 92ce583abfc7, EXP-022 ile
  aynı; testleri `tests/donchianTurtle.test.ts`). Değişiklik yok. Parametreler varsayılan: `entry_days` 20,
  `exit_days` 10, `atr_days` 20, `stop_n` 2. Komşuluk: `entry_days`, `exit_days`, `stop_n` ±%20 (6 komşu).
- **EXP-022'den farklar** (çalıştırmadan önce seçildi): fiyat vadeli mumlarından (EXP-022'de spot; araç o zaman
  vadeli fiyatı desteklemiyordu), büyüklük sermaye / 30 yerine risk %1 ve 5x izole, semboller bloğun listesi
  (28-78), `--history-bars=150`.
- **Semboller / periyot:** 4h; seri verisi (yukarıda). Komut: `run_blocks.py`, ayar
  `{"strategy":"donchian_turtle_ls.py","params":{},"interval":"4h","historyBars":150,
  "neighbors":"entry_days,exit_days,stop_n","positions":"all"}` + seri ayarları (`--price-source=futures
  --sizing=risk --risk-pct=1 --margin=isolated --leverage=5 --funding=historical --fee-bps=10 --slippage-bps=2
  --capital=1000 --max-gap-hours=24 --variants=1 --timeout-min=180`).
- **Kriterler ve karar:** serinin ortak kuralları (yukarıda), iki yönlü (K6: long ve short ayrı ayrı).
- **Bilgi olarak (karar değil, önceden yazıldı):** her bloğun hacimce ilk 30 sembolündeki işlemlerin ortalama R'si
  (EXP-022/023'ün 30 sembollük kurulumuna yakın).
- **Yürütme sırası:**
  1. Beş blok sırayla, her biri bir kez.
  2. Elle kontrol: 2021 bloğunda BTC'nin ve bir altcoinin ilk işlemleri Binance vadeli 4h mumlarından bağımsız
     bir modelle (yön, giriş, çıkış, sebep, stop, adet).
  3. Kriterler, karar, gözlemler.
- **Sonuç:** maliyet ×1, beş blok, 3242 işlem. Atlanan 8 sembol-blok, hepsi vadeli API'de yok (2021 SXP, CVC,
  CTK; 2022 TLM, CTK, SXP; 2023 LIT, ANT). Veri boşluğu yok.

  | Blok | Sembol | İşlem (long/short) | Ort. R | PF | Getiri | Düşüş | R/gün | Likidasyon |
  |---|---|---|---|---|---|---|---|---|
  | 2020-07 → 12 | 28 | 184 (106/78) | +0,33 | 1,55 | +%58,0 | %40,5 | 0,33 | 17 |
  | 2021 | 74 | 866 (516/350) | +0,70 | 1,24 | +%472,7 | %69,9 | 1,65 | 291 |
  | 2022 | 75 | 946 (368/578) | +0,03 | 0,94 | −%20,3 | %74,7 | 0,08 | 110 |
  | 2023 | 73 | 846 (477/369) | +0,65 | 1,42 | +%193,4 | %79,0 | 1,52 | 24 |
  | 2024-01 → 06-19 | 69 | 400 (199/201) | +0,23 | 1,08 | +%11,5 | %57,6 | 0,54 | 55 |
  | **Toplam** | | **3242 (1666/1576)** | **+0,41** | **1,23** | **bileşik +%2258** | | **0,92** | **497** |

  - Kriterler: 10'dan 7'si geçti. Kalanlar:
    - K5: pozitif pencere 18/35 (%51,4).
    - K9: her blokta düşüş %40'ın üstünde (%40,5 - %79,0).
    - K10: bileşik getiri günde %0,218.
  - Geçenler:
    - K1: +0,413R (maliyet ×1,5 ile +0,400R).
    - K2: PF 1,231.
    - K3: 2021 çıkınca kalan bileşik +%311,8.
    - K4: 5 bloğun 4'ü artı.
    - K6: long +0,71R, short +0,10R.
    - K7: en iyi üç sembol (FTM, LRC, AXS) çıkınca net +2776 USDT.
    - K8: 6/6 komşu artı (PF 1,24-1,45).
  - Bilgi (önceden yazılan): bloğun hacimce ilk 30 sembolünde ortalama R 2020H2 +0,33, 2021 +0,43, 2022 +0,07,
    2023 +0,73, 2024H1 +0,19.
- **Elle kontrol** (`elle_kontrol.py`, Binance vadeli 4h mumları ve fonlama geçmişinden bağımsız model): 2021
  bloğunda BTC'nin ve ADA'nın ilk üçer işlemi (long, short, sinyal ve stop çıkışları). 6/6 birebir aynı: yön,
  giriş ve çıkış zamanı, fiyatlar, sebep ve fonlama dahil net kâr (adet rapordaki R'den; en büyük fark 0,001 USDT).
  - İlk denemede modelin fonlaması eksik çıktı: Binance'in eski fonlama zamanları milisaniye kaymalı ve model
    anları tam saatle eşliyordu. Model düzeltildi; araçta hata yok.
- **Gözlemler (karardan sonra, bilgi):**
  - Kenar var ve dört yılda tutarlı görünüyor. Ortalama R +0,41, komşuların hepsi artı, 2022 hariç her blokta
    R/gün 0,3-1,7. Kural EXP-022'nin aynısı ve bu veride hiç ayarlanmadı.
  - Ama düşüş kabul edilemez. %1 riskle bloğun hemen bütün sembolleri aynı anda açık kalıyor (eşzamanlı en fazla
    27-74 pozisyon). Altcoinler birlikte hareket ettiği için bu, tek bir büyük pozisyon gibi davranıyor.
    Aritmetik R/gün 0,92 (%1 riskle günde ~%0,9), ama bileşik günlük getiri %0,22: oynaklık getirinin çoğunu yiyor.
  - 497 likidasyon (2021'de 291). 5x izolede likidasyon fiyatı ~%19 uzakta; 2021 altcoinlerinde 2N stop daha
    uzaktaydı. Likidasyonun kaybı marjin kadar (1R'den az), yani stopu daraltmış gibi davrandı.
  - Fonlama: 4101 USDT ödendi, çoğu 2021'de long'larda. Komisyon 1137 USDT.
  - Yön dönemle değişiyor: long'lar 2020H2, 2021 ve 2023'te güçlü (+0,87 / +1,28 / +1,12R), short'lar 2022'de
    (+0,35R). Bu, trend takibinin bilinen profili ve genel bilgiyle tahmin edilebilirdi; K3 ve K6 bu yüzden vardı,
    ikisi de geçti.
  - Para ile R ayrışıyor: short'lar ortalama +0,10R ama net −3779 USDT. Büyüklük sermayeyle büyüdüğü için büyük
    kayıplar sermaye büyükken (2021 sonu, 2022) geldi.
- **Karar ve gerekçe:** **Kaldı** (7/10). Toplam ortalama R ve bileşik getiri artı olduğu için "kapatılır" değil.
  Hedefe giden en güçlü iz bu. Sorun kenar değil, aynı anda açık toplam risk.
- **Rapor dosyaları:** `data/experiments/EXP_028_Turtle_4h_<blok>_<zaman>.md` (`.json` ile; zaman damgası UTC):
  `2020H2_20261203-1504`, `2021_20261203-1505`, `2022_20261203-1507`, `2023_20261203-1508`,
  `2024H1_20261203-1509`. Çalıştırma kaydında 5 satır (`@ 70fa11e`, temiz ağaç).
  - `donchian_turtle_ls.py` silinmedi: EXP-023 paper testi onu kullanıyor. Deneye özel script'ler (`_seri/EXP-028/`)
    sonuç yazıldıktan sonra silindi.
- **Sonraki adım:** aynı kural, aynı anda açık pozisyon sayısına tavanla (portföy riskini sınırlamak). Bu tavan
  EXP-028'in sonucunu gördükten sonra düşünüldüğü için bu beş blokta sınanamaz. Bu deneyde hiç kullanılmamış
  dönemde sınanır: 2018-01 → 2020-06, Binance spot fiyatları, o günün spot listesi (EXP-029).

### EXP-029 · Turtle + aynı anda en fazla 10 pozisyon, 4h, 2018-01 → 2020-06, spot fiyatları, o günün spot listesi

- **Durum:** Sağlam ama hedefin altında (10 kriterden 9'u). Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-028'deki turtle kenarı, aynı anda açık pozisyon sayısı 10 ile sınırlanınca (toplam açık risk en
  fazla ~%10) düşüşü %35'in altına indirirken artı kalıyor; ve bu haliyle günde %0,5'e ne kadar yaklaşıyor.
  - Kaynak: EXP-028'de kenar vardı (ort. R +0,41), ama 70'e yakın sembol aynı anda açık kaldığı için bloklarda
    düşüş %40-79 oldu. Tavan EXP-028'in sonucunu gördükten sonra düşünüldü; bu yüzden o beş blokta sınanamaz.
- **Neden bu dönem ve sızıntı:** 2018-01-01 → 2020-06-30 bu projede hiçbir kuralla çalıştırılmadı (Binance'in o
  dönem vadeli kontratı çok az: 2020-01-01'de 3 USDT vadeli). Fiyat Binance spot 4h mumlarından; short da spot
  fiyatıyla, sanki vadeli varmış gibi hesaplanır.
  - Ayarı yazan (Claude) dönemin genel seyrini biliyor: 2018 düşüşü (~%80), 2019 ilk yarısı yükseliş, 2019 ikinci
    yarısı düşüş, Mart 2020 çöküşü ve toparlanma. Kriterlerdeki en iyi blok, 4/5 blok ve iki yön ayrı ayrı (K3,
    K4, K6) bu yüzden.
  - 2018'in başında Binance'te USDT paritesi azdı (2017-12'de 6 parite); ilk blokların listeleri küçük.
- **Strateji dosyası:** `python/strategies/donchian_turtle_ls.py` sürüm 1.0 (sha256 92ce583abfc7), değişiklik yok;
  parametreler varsayılan. Komşuluk `entry_days`, `exit_days`, `stop_n` ±%20 (6 komşu).
- **EXP-028'den farklar** (çalıştırmadan önce seçildi):
  - Aynı anda en fazla 10 pozisyon (`--positions=10`). Bir mumda yer olandan çok sinyal gelirse aracın sırası:
    puan yok, sembol adına göre. Bu keyfi ama geleceğe bakmıyor; önceki mumlarda gelen sinyal yerini korur.
  - Kaldıraç 2x izole: pozisyon tavanı sermaye / 10 × 2 = %20, likidasyon fiyatı ~%49 uzakta (EXP-028'deki 5x'in
    stoptan önce likidasyonları olmasın diye). Risk yine işlem başına %1.
  - Fiyat spot, fonlama sabit 8 saatte 1 bps (Binance'in taban oranı; o dönemin altcoin vadeli fonlaması yok).
  - `--max-gap-hours=48`: veri kontrolünde 2018-02-08'de Binance'in 32 saatlik kesintisi bütün sembollerde var;
    24 saatte bütün 2018 başı listesi kesilirdi. 48 saat BCC'nin 2018-11-15'teki 104 saatlik boşluğunu (çatallanma)
    yine keser.
- **Semboller / periyot:** 4h, beş altı aylık blok. Her bloğun listesi bloğun başında o gün bilinen bilgiyle
  (`universe.py`): bloktan önceki takvim ayının Binance spot USDT hacmine (1d mumlar) göre ilk 50 parite, o ay en
  az 25 gün işlem görmüş; stabil/fiat/emtia tabanlılar ve kaldıraçlı tokenlar hariç; sembol evreni
  data.binance.vision spot arşivinin listesi (sonradan kapananlar dahil). Fiyat hareketine bakılmadı. Eski USDS
  stabil coini (`USDSOLD`) kuraldan kaçtığı için elle çıkarıldı.
  - **2018-01 → 06** (hacim 2017-12; o ay verisi olan 6 USDT paritesi; 5 sembol): BTC, ETH, BCC, NEO, BNB. 25 gün şartından dışarıda: LTC (19 gün).
  - **2018-07 → 12** (hacim 2018-06; o ay verisi olan 17 USDT paritesi; 12 sembol): BTC, EOS, ETH, BNB, BCC, XRP, ADA, LTC, IOTA, NEO, XLM, QTUM. 25 gün şartından dışarıda: ONT (23 gün), TRX (20 gün), ETC (19 gün), ICX (18 gün), VEN (9 gün).
  - **2019-01 → 06** (hacim 2018-12; o ay verisi olan 19 USDT paritesi; 19 sembol): BTC, ETH, XRP, BCHABC, EOS, BCHSV, TRX, BNB, ADA, XLM, LTC, NEO, ETC, ONT, VET, ICX, IOTA, QTUM, NULS.
  - **2019-07 → 12** (hacim 2019-06; o ay verisi olan 44 USDT paritesi; 41 sembol): BTC, ETH, BNB, XRP, LTC, EOS, BCHABC, TRX, LINK, ONE, MATIC, ADA, FET, BTT, NEO, ETC, ATOM, VET, ONT, CELR, XLM, ZIL, QTUM, IOTA, ICX, ZEC, HOT, TFUEL, MITH, BAT, XMR, IOST, WAVES, NULS, OMG, NANO, DASH, ENJ, THETA, ZRX, ONG. 25 gün şartından dışarıda: ALGO (9 gün), FTM (20 gün).
  - **2020-01 → 06** (hacim 2019-12; o ay verisi olan 83 USDT paritesi; 50 sembol): BTC, ETH, MATIC, BNB, TRX, XRP, EOS, LTC, BCH, VET, LINK, ATOM, BTT, TROY, XTZ, ETC, FET, WIN, ADA, TOMO, IOST, ZEC, XMR, WAVES, ONT, XLM, NEO, ALGO, RVN, DASH, BAT, ENJ, QTUM, ONE, KAVA, IOTA, ERD, ZIL, THETA, ARPA, STX, BEAM, CELR, HBAR, HOT, DUSK, COCOS, FTM, DOGE, BAND. 25 gün şartından dışarıda: FTT (12 gün).
  - Veri kontrolü (`data_check.py`, strateji çalıştırılmadan): tek mumda 2,5 kattan büyük değişim yok. Blok bitmeden
    verisi biten: BCC (2018-11-20, BCH çatallanması), BCHSV (2019-04-22, Binance'ten kaldırıldı), BCHABC
    (2019-11-28, BCH adına geçti); açık pozisyon son kapanışından kapanır.
- **Komut:** `run_blocks.py`, ayar `{"strategy":"donchian_turtle_ls.py","params":{},"interval":"4h","historyBars":150,
  "neighbors":"entry_days,exit_days,stop_n","positions":10}` + `--sizing=risk --risk-pct=1 --margin=isolated
  --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=48
  --variants=1 --timeout-min=180` (fiyat spot, aracın varsayılanı).
- **Kriterler ve karar:** serinin ortak kuralları (EXP-028'in üstündeki bölüm), iki yönlü.
- **Yürütme sırası:** beş blok sırayla, her biri bir kez; elle kontrol (2019-07 → 12 bloğunda BTC'nin ve ETH'nin
  ilk işlemleri, Binance spot 4h mumlarından bağımsız modelle; ayrıca tavanın uygulandığı, yani 10 pozisyon
  doluyken gelen bir sinyalin alınmadığı bir an); kriterler, karar, gözlemler.
- **Sonuç:** maliyet ×1, beş blok, 326 işlem. Atlanan sembol yok; BCC'nin 2018-11-15 boşluğundan sonrası atıldı.
  Likidasyon yok.

  | Blok | Sembol | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş | R/gün |
  |---|---|---|---|---|---|---|---|
  | 2018-01 → 06 | 5 | 28 (11 +0,13 / 17 +0,55) | +0,38 | 2,29 | +%11,1 | %10,7 | 0,06 |
  | 2018-07 → 12 | 12 | 78 (35 −0,74 / 43 +1,20) | +0,33 | 1,29 | +%13,4 | %30,6 | 0,14 |
  | 2019-01 → 06 | 19 | 73 (43 +0,96 / 30 −0,46) | +0,38 | 1,70 | +%24,9 | %22,7 | 0,15 |
  | 2019-07 → 12 | 41 | 83 (34 −0,56 / 49 +0,65) | +0,15 | 1,28 | +%11,5 | %17,4 | 0,07 |
  | 2020-01 → 06 | 50 | 64 (39 +2,86 / 25 +0,32) | +1,87 | 6,25 | +%154,5 | %22,7 | 0,66 |
  | **Toplam** | | **326 (162 +0,67 / 164 +0,53)** | **+0,60** | **2,36** | **bileşik +%346** | | **0,22** |

  - Kriterler: 10'dan 9'u geçti. Kalan: K10, bileşik getiri günde %0,164 (912 gün; hedef %0,5).
  - Geçenler:
    - K1: +0,602R (maliyet ×1,5 ile +0,593R).
    - K2: PF 2,363.
    - K3: 2020H1 çıkınca kalan bileşik +%75,4.
    - K4: beş bloğun hepsi artı.
    - K5: pozitif pencere 13/20 (%65).
    - K6: long +0,67R, short +0,53R.
    - K7: en iyi üç sembol (ERD, ADA, DASH) çıkınca net +1288 USDT.
    - K8: 6/6 komşu artı (PF 1,33-1,91).
    - K9: düşüş en fazla %30,6.
  - Bilgi: R/gün 0,22; günde %0,5 için gereken işlem başı risk ≈ %2,3 (doğrusal varsayımla; düşüş de aşağı yukarı
    aynı oranda büyür).
- **Elle kontrol** (`elle_kontrol.py`, Binance spot 4h mumlarından bağımsız model, tavan dahil): 2019-07 → 12
  bloğunda BTC'nin bütün 5 işlemi ve ETH'nin 1 işlemi modelle aynı. İlk 4 işlemde yön, zaman, fiyatlar, sebep ve
  fonlama dahil net kâr birebir (en büyük fark 0,0005 USDT).
  - Tavan: model, diğer sembollerde 10 pozisyon doluyken gelen 21 BTC ve ETH sinyalini almadı. Rapor da almamış.
    Raporda aynı anda en fazla 10 pozisyon açık.
  - Hata bulunmadı.
- **Gözlemler (karardan sonra, bilgi):**
  - Kenar dokunulmamış veride de var: dört yıllık 2020-2024'ten (EXP-028) sonra iki buçuk yıllık 2018-2020'de de
    ortalama R +0,6, her blok artı. Kural iki dönemde de hiç ayarlanmadı.
  - Tavan düşüşü yarıya indirdi (EXP-028'de %40-79, burada %11-31). Ama sermaye başına getiri de düştü: R/gün
    0,92'den 0,22'ye. Tavan, sonradan gelen artı beklentili sinyalleri de dışarıda bırakıyor.
  - Getirinin büyük kısmı 2020 ilk yarısından: Mart çöküşünden sonraki toparlanmada long'lar +2,86R. Bu blok
    çıkınca kalan +%75 (dört blokta iki yıl).
  - Yön dönemle değişiyor: 2018 ikinci yarısı ve 2019 ikinci yarısı short'larla, 2019 ilk yarısı ve 2020 ilk yarısı
    long'larla kazanıldı. İki yönlü olmak kuralı her rejimde artıda tuttu.
  - Fonlama ve komisyon küçük: sabit fonlamada 50 USDT ödendi, komisyon 51 USDT.
  - Hedefe göre: %1 riskle günde ~%0,16, yılda kabaca +%80. Günde %0,5 için riski ~2,3 katına çıkarmak gerekir;
    düşüş de %30'lardan %60-70'lere çıkar. Bu yüzden tek başına hedefe yetmiyor.
- **Karar ve gerekçe:** **Sağlam ama hedefin altında** (önceden yazılan kural: K1-K9 geçti, K10 kaldı). Serideki
  ilk sağlam yapı taşı: turtle + 10 pozisyon tavanı + %1 risk.
- **Rapor dosyaları:** `data/experiments/EXP_029_Turtle_10_pozisyon_spot_<blok>_<zaman>.md` (`.json` ile; zaman
  damgası UTC): `2018H1_20261203-1518`, `2018H2_20261203-1519`, `2019H1_20261203-1519`, `2019H2_20261203-1519`,
  `2020H1_20261203-1519`. Çalıştırma kaydında 5 satır.
  - Listeler sonraki deneyler için `_seri/universe_2018_2020.json`'da tutuldu (seçim kuralı yukarıda). Liste,
    veri kontrolü ve elle kontrol script'leri (`_seri/EXP-029/`) sonuç yazıldıktan sonra silindi.
- **Sonraki adım:** sermaye başına getiriyi artırmak, düşüşü büyütmeden. Seçenekler: klasik turtle'ın kârdaki
  pozisyona ekleme kuralı (pyramiding; araç işi gerekiyor), ilişkisi düşük ikinci bir kural (EXP-030: sert
  yükselişten sonra aynı yönde işlem), daha kısa periyot. İleriye dönük paper için aday: bu kurulum (EXP-023'ün
  sermaye / 30 büyüklüğü yerine).

### EXP-030 · Sert yükselişten sonra aynı yönde long (24 saatte +%20), 4h, 2020-07 → 2024-06, o günün likit vadelileri

- **Durum:** Kaldı; ileri götürülmedi. Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** 24 saatte %20'den fazla yükselen likit vadelide aynı yönde (long) girip son yükseliş geçişinden 72
  saat tutmak, maliyet ve fonlama sonrası pozitif beklenti veriyor ve bu getiri BTC'nin aynı dönemdeki
  yükselişinden gelmiyor.
  - Kaynak: EXP-024'te (2024-06 → 2026-11) yükselişi short'layan taraf üç dönemde de zarar ya da başabaş oldu, yani
    yükselişler geri dönmedi. Bu kural onun aynası. Kanıtı zayıf: başabaş short'un aynası maliyetten sonra eksi de
    olabilir.
  - Mekanizma: dikkat ve momentum; sert yükselen altcoine yeni alıcı gelir, açık short'lar kapanır.
  - Sadece long: aynı kuralın short tarafı (sert düşüşten sonra short), EXP-025'te bu bloklarda sınanan çöküşten
    sonra alışın aynası; sonucu bilindiği için dışarıda.
- **Neden bu dönem ve sızıntı:** seri verisi (EXP-025'in beş bloğu ve listeleri). Bu kural ve bu yön bu bloklarda
  hiç çalıştırılmadı. Ama bu bloklarda turtle long'larının 2020 sonu, 2021 ve 2023'te güçlü olduğunu (EXP-028) ve
  genel yükselişi biliyorum. Bu yüzden K6 tek yönlü haliyle: blok getirisi − BTC al-tut getirisi toplamı > 0. BTC
  al-tut (vadeli günlük mumlar, bloğun ilk açılışından son kapanışına): 2020H2 +%216,8, 2021 +%59,6, 2022
  −%64,2, 2023 +%155,9, 2024H1 +%53,5 (toplam +%421,6). Yani kuralın blok getirilerinin toplamı %421,6'yı
  geçmeli.
- **Strateji dosyası:** `python/strategies/spike_reversal.py` sürüm 1.2 (sha256 b4e8577bc58a, commit `9e1fda2`),
  `{"mode":"momentum","sides":"long"}`; diğer parametreler EXP-024'ün değerleri: `threshold_pct` 20,
  `move_hours` 24, `hold_hours` 72, `stop_frac` 0,5. Komşuluk: `threshold_pct`, `hold_hours`, `stop_frac` ±%20
  (6 komşu).
  - Kural: değişim = son kapanış / 24 saat (6 mum) önceki kapanış − 1; +%20'yi yukarı geçince (önceki mumda
    altındaydı) sonraki açılışta long. İlk stop sinyal kapanışı × (1 − 0,5 × değişim), taşınmaz. Son yükseliş
    geçişinden 72 saat (18 mum) sonra kapanışta karar, sonraki açılışta çıkış; pozisyondayken yeni bir yükseliş
    geçişi süreyi yeniler.
  - Testler: `tests/spikeReversal.test.ts`'e 1 test (momentum, iki yön ve tek yön, testin kendi modeliyle; 120
    mumluk pencere; "reversal" varsayılanla aynı; bilinmeyen mod hata). 3 bilerek bozma yakalandı.
- **Semboller, büyüklük, maliyet, çalıştırma:** serinin ortak kuralları (vadeli fiyat, %1 risk, 5x izole, bloğun
  bütün sembolleri, `--max-gap-hours=24`). `--history-bars=60`.
- **Kriterler ve karar:** serinin ortak kuralları, tek yönlü (K6: BTC'ye göre, yukarıda).
- **Yürütme sırası:** beş blok sırayla, her biri bir kez; elle kontrol (2021 bloğunun ilk iki işlemi ve stopla
  kapanan ilk işlem, Binance vadeli 4h mumlarından bağımsız modelle); kriterler, karar, gözlemler.
- **Sonuç:** maliyet ×1, beş blok, 1656 işlem; atlananlar serinin diğer deneyleriyle aynı 8 sembol-blok.

  | Blok | İşlem | Ort. R | PF | Getiri | BTC al-tut | Düşüş | Likidasyon |
  |---|---|---|---|---|---|---|---|
  | 2020-07 → 12 | 58 | +0,03 | 1,05 | +%1,6 | +%216,8 | %17,8 | 0 |
  | 2021 | 1025 | +0,13 | 1,14 | +%108,7 | +%59,6 | %59,4 | 15 |
  | 2022 | 264 | −0,06 | 0,84 | −%15,0 | −%64,2 | %39,0 | 2 |
  | 2023 | 187 | −0,01 | 0,93 | +%2,2 | +%155,9 | %22,8 | 4 |
  | 2024-01 → 06-19 | 122 | −0,10 | 0,79 | −%11,2 | +%53,5 | %15,1 | 3 |
  | **Toplam** | **1656** | **+0,07** | **1,08** | **bileşik +%63,4** | | | **24** |

  - Kriterler: 10'dan 1'i geçti (K1: +0,065R, maliyet ×1,5 ile +0,055R).
  - Kalanlar:
    - K2: PF 1,08.
    - K3: 2021 çıkınca kalan bileşik −%21,7.
    - K4: 5 bloğun 3'ü artı.
    - K5: pozitif pencere %48,6.
    - K6: BTC'ye göre toplam −335 puan.
    - K7: AXS, FTM, DOGE çıkınca net −385 USDT.
    - K8: `threshold_pct` 16'da PF 0,98.
    - K9: 2021'de düşüş %59,4, 2022'de %39,0.
    - K10: günde %0,034.
- **Elle kontrol** (`elle_kontrol.py`, Binance vadeli 4h mumları ve fonlama geçmişinden bağımsız model): 2021
  bloğunun ilk iki işlemi (CRV ve NEAR, ikisi de stop) ve sinyalle kapanan ilk işlem (AVAX). 3/3 birebir: çıkış
  zamanı, sebep, fiyatlar ve fonlama dahil net. Üç sembolün bloktaki bütün işlemleri de modelle aynı (16, 17, 18).
- **Gözlemler:** getiri neredeyse tamamen 2021'in genel yükselişinden: 1025 işlemin çoğu orada ve 2021 çıkınca
  bileşik eksi. Diğer bloklarda yükselişten sonra fiyat devam etmedi. Yükselişi short'lamanın zarar etmesi
  (EXP-024), aynı yönde girmenin kazandıracağı anlamına gelmiyor: iki yön de maliyet sonrası başabaş civarında.
- **Karar ve gerekçe:** **Kaldı** (önceden yazılan kural: ortalama R ve bileşik getiri artı olduğu için "kapatılır"
  değil). Kriterlerin dokuzu kaldı; ileri götürülmüyor.
- **Rapor dosyaları:** `data/experiments/EXP_030_Sert_yukselis_sonrasi_long_4h_<blok>_<zaman>.md` (`.json` ile).
  Çalıştırma kaydında 5 satır.
  - `mode: momentum` (`spike_reversal.py` 1.2 ve testi, commit `9e1fda2`) ileri götürülmediği için doküman
    commit'inde geri alındı (dosya 1.1'e döndü; 1.2 commit'ten geri alınabilir). Elle kontrol script'i silindi.

### EXP-031 · Turtle + klasik ekleme (pyramiding), aynı anda en fazla 10 birim, 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı, kapatıldı. Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-029'daki turtle kenarı, kârdaki pozisyona klasik turtle kuralıyla ekleme yapılınca, aynı toplam
  risk tavanında (aynı anda en fazla 10 birim, birim başına %1 risk) düşüşü büyütmeden sermaye başına getiriyi
  artırıyor. Ayrıca: bu haliyle günde %0,5'e ne kadar yaklaşıyor.
  - Ekleme kuralı: fiyat son birimin girişinden 0,5N lehte gidince bir birim daha, en fazla 4 birim; bütün
    birimlerin stopu son eklemenin 2N gerisi.
  - Kaynak: EXP-029'da kenar sağlamdı ama günde %0,16'da kaldı; tavan, sonradan gelen artı beklentili sinyalleri
    dışarıda bırakıyordu. Trend takipte kârın çoğu birkaç büyük trendden gelir; ekleme, riski kazanan trendlere
    kaydırır.
  - Kural, orijinal Turtle kuralının ekleme bölümü (Curtis Faith, *Way of the Turtle*): 0,5N aralık, 4 birim, 2N
    stop. Parametreler oradan; bu verilerde ayarlanmadı.
- **Neden bu dönemler ve sızıntı:** iki veri setinin ikisi de bu seride kullanıldı. Ekleme kuralı ikisinde de hiç
  çalıştırılmadı. Karar iki veri setinde ayrı ayrı kriterle.
  - **A: 2018-01 → 2020-06, spot.** Listeler ve ayarlar EXP-029'un aynısı (`_seri/universe_2018_2020.json`, sha256
    c37d67b82ee1). Turtle'ın burada eklemesiz sonucunu biliyorum: beş blok artı, en güçlüsü 2020 ilk yarısı.
  - **B: 2020-07 → 2024-06, vadeli.** Serinin verisi (EXP-025'in listeleri, sha256 e93c64316fba). Turtle'ın burada
    tavansız sonucunu biliyorum (EXP-028). Tavan ve kaldıraç burada ilk kez A'daki gibi: 10 birim, 2x.
  - Bu yüzden eklemenin katkısı bilgi olarak, aynı veride eklemesiz kuralla karşılaştırılıyor: A'da EXP-029, B'de
    kontrol C.
- **Strateji dosyası:** `python/strategies/donchian_turtle_pyramid.py` sürüm 1.0 (sha256 c184cabac15a).
  - Giriş, çıkış ve ilk stop `donchian_turtle_ls.py` 1.0 ile aynı. O dosya EXP-023 paper'ında çalıştığı için
    değiştirilmedi; bu kopya ona ekleme kuralını ekler.
  - Parametreler varsayılan: `entry_days` 20, `exit_days` 10, `atr_days` 20, `stop_n` 2, `add_n` 0,5,
    `max_units` 4. Komşuluk: `add_n`, `max_units`, `stop_n` ±%20 (6 komşu; `max_units` 3 ve 5).
  - N girişin sinyal mumunda hesaplanır ve girişin meta'sına yazılır; eklemeler aynı N'yi kullanır.
  - Ekleme: pozisyondayken çıkış yoksa ve birim sayısı 4'ten azsa, long'da kapanış ≥ son birimin dolum fiyatı
    (kayma dahil) + 0,5N ise sonraki açılışta bir birim (short'ta aynası). Eklemenin stopu sinyal kapanışı ∓ 2N;
    ekleme olunca bütün birimlerin stopu bu olur.
  - Çıkış (ters kanal ya da stop) bütün birimleri birlikte kapatır.
- **Araç değişikliği** (portföy çekirdeği, `portfolio_core._add_unit`):
  - Açık pozisyonla aynı yönde, meta'sında `pyramid: true` olan sinyal bir birim ekler. Eski stratejilerin hiçbiri
    bu işareti vermiyor; davranışları değişmedi.
  - Birim yeni giriş gibi büyüklenir: açılış fiyatından (kayma dahil) sinyalin stopuna kadar o anki sermayenin
    %1'i. Tavan yine sermaye / 10 × kaldıraç; izole marjinde boş sermaye de sınır.
  - Pozisyonla birleşir (borsadaki gibi tek pozisyon): adet toplanır, giriş fiyatı adet ağırlıklı ortalama, marjin
    ve komisyon toplanır, likidasyon fiyatı yeniden hesaplanır.
  - Stop bu açılışın ters tarafında kaldıysa (boşluk) ya da birim kurulamazsa ekleme olmaz ve stop taşınmaz.
  - Her birim bir yer: `--positions=10` aynı anda en fazla 10 birim demek. Eklemeler ve yeni girişler aynı
    kuyrukta yer bekler; turtle'da puan yok, sıra aracın sırası (sembol adı).
  - İşlemin R'i = net kâr / birimlerin kendi girişlerindeki risklerinin toplamı. İşlem kaydında `units` alanı.
  - Sadece portföy çekirdeğinde; tek sembollü `backtest` eklemeyi bilmez.
  - Testler: `tests/turtlePyramid.test.ts`, 4 test.
    - Rastgele yürüyüşte her işlem, testin kendi modeliyle aynı: yön, zamanlar, sebep, birim sayısı, ortalama
      giriş, adet, son stop, risk, net.
    - `max_units` 1 ile `donchian_turtle_ls.py`'nin işlemleri aynen çıkıyor.
    - Tek yerde ekleme yok, iki yerde en fazla iki birim.
    - İzole marjinde birleşen pozisyonun likidasyon fiyatı ortalama girişe göre.
  - 4 bilerek bozma yakalandı: stop taşınmıyor, birimler yer saymıyor, giriş ortalanmıyor, likidasyon yeniden
    hesaplanmıyor. Bütün testler 186/186, tip kontrolü temiz.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 e80318129f90; EXP-029 için 2018-2020 blok adları eklenmişti),
  her blok bir kez, `--show-holdout`, komşulukla.
  - **A:** ayar `{"strategy":"donchian_turtle_pyramid.py","params":{},"interval":"4h","historyBars":150,
    "neighbors":"add_n,max_units,stop_n","positions":10}` + `--sizing=risk --risk-pct=1 --margin=isolated
    --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=48 --variants=1 --timeout-min=180` (fiyat spot). EXP-029 ile tek fark strateji dosyası.
  - **B:** aynı strateji ve ayar, `--price-source=futures --funding=historical --max-gap-hours=24` (serinin
    vadeli ayarları), `--leverage=2`, `--positions=10`.
  - **C (kontrol, bilgi):** B'nin ayarlarıyla `donchian_turtle_ls.py` (eklemesiz), komşuluk `entry_days`,
    `exit_days`, `stop_n`.
- **Kriterler ve karar:** serinin ortak kuralları (yukarıda), iki yönlü (K6: long ve short ayrı ayrı), A ve B'de
  ayrı ayrı `kriterler.py` (sha256 f5a571f0462d).
  - İki veri setinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
  - İkisinde de K1-K9 → "Sağlam ama hedefin altında".
  - Birinde toplam ortalama R ≤ 0 ya da bileşik getiri ≤ 0 → "Kaldı, kapatılır".
  - Diğerleri "Kaldı".
- **Bilgi olarak (karar değil, önceden yazıldı):**
  - Eklemenin katkısı: A'da EXP-029'a, B'de C'ye göre bileşik günlük getiri, en büyük blok düşüşü ve oranları.
  - Birim dağılımı: 1, 2, 3, 4 birimli işlemlerin sayısı ve ortalama R'leri.
- **Yürütme sırası:**
  1. A'nın beş bloğu, sonra B'nin beş bloğu, sonra C'nin beş bloğu; her biri bir kez.
  2. Elle kontrol (`elle_kontrol.py`, çalıştırmadan sonra yazılır), Binance mumlarından bağımsız modelle: A'da ve
     B'de en az iki birimli ilk işlem (B'de fonlama dahil). Giriş ve ekleme zamanları, ortalama giriş, son stop,
     çıkış ve net.
  3. Kriterler, karar, gözlemler.
- **Sonuç:** maliyet ×1. Likidasyon yok (A ve B).

  **A: 2018-01 → 2020-06, spot** (EXP-029 ile tek fark ekleme). 10 kriterden 8'i geçti.

  | Blok | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş | 1 / 2 / 3 / 4 birim |
  |---|---|---|---|---|---|---|
  | 2018-01 → 06 | 26 (10 −0,15 / 16 +0,30) | +0,13 | 3,02 | +%29,6 | %24,4 | 7 / 6 / 3 / 10 |
  | 2018-07 → 12 | 58 (28 −0,78 / 30 +0,87) | +0,07 | 1,05 | +%2,4 | %35,5 | 25 / 21 / 6 / 6 |
  | 2019-01 → 06 | 44 (23 −0,01 / 21 −0,30) | −0,15 | 1,36 | +%10,1 | %24,5 | 18 / 12 / 8 / 6 |
  | 2019-07 → 12 | 54 (22 −0,68 / 32 +0,51) | +0,02 | 1,31 | +%10,2 | %25,2 | 25 / 16 / 11 / 2 |
  | 2020-01 → 06 | 45 (22 +1,87 / 23 −0,09) | +0,86 | 10,27 | +%240,9 | %20,9 | 21 / 15 / 3 / 6 |
  | **Toplam** | **227** | **+0,18** | **2,98** | **bileşik +%449 (günde %0,187)** | | **96 / 70 / 31 / 30** |

  - Geçenler: K1 (+0,181R, ×1,5 ile +0,173R), K2 (PF 2,98), K3 (2020H1 çıkınca +%61), K4 (beşi de artı), K5
    (13/20), K6 (long +0,02R, short +0,32R), K7 (ERD, NEO, BTC çıkınca +761 USDT), K8 (6/6 komşu artı; en zayıfı
    `stop_n` 2,4: PF 1,03).
  - Kalanlar: K9 (2018 ikinci yarısında düşüş %35,5), K10 (günde %0,187).
  - EXP-029'a göre (eklemesiz, aynı veri ve ayar): günde %0,164 → %0,187, en büyük blok düşüşü %30,6 → %35,5.
    Getiri / düşüş oranı aynı kaldı (0,0054 → 0,0053).

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 3'ü geçti.

  | Blok | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş | 1 / 2 / 3 / 4 birim |
  |---|---|---|---|---|---|---|
  | 2020-07 → 12 | 54 (33 +0,64 / 21 −0,47) | +0,21 | 1,86 | +%36,6 | %44,2 | 22 / 20 / 7 / 5 |
  | 2021 | 147 (96 −0,11 / 51 −0,41) | −0,21 | 1,35 | +%57,5 | %39,2 | 72 / 40 / 24 / 11 |
  | 2022 | 121 (63 −0,60 / 58 +0,23) | −0,20 | 0,89 | −%8,4 | %31,0 | 59 / 35 / 17 / 10 |
  | 2023 | 128 (80 −0,12 / 48 −0,19) | −0,15 | 1,65 | +%158,2 | %32,4 | 74 / 33 / 10 / 11 |
  | 2024-01 → 06-19 | 90 (49 −0,77 / 41 +0,07) | −0,39 | 0,34 | −%36,4 | %44,6 | 63 / 18 / 8 / 1 |
  | **Toplam** | **540** | **−0,18** | **1,28** | **bileşik +%223 (günde %0,081)** | | **290 / 146 / 66 / 38** |

  - Geçenler: K2 (PF 1,28), K3 (2023 çıkınca +%25), K7 (AXS, TRB, ETH çıkınca +67 USDT).
  - Kalanlar: K1 (−0,182R), K4 (3 blok artı), K5 (%54,3), K6 (long −0,23R, short −0,11R), K8 (`add_n` 0,4'te PF
    0,92), K9 (2020H2 %44,2, 2021 %39,2, 2024H1 %44,6), K10 (günde %0,081).
  - Ortalama R eksi ama para artı: R işlem başına (birimlerin risk toplamına bölünmüş), para ise birim sayısıyla
    büyüyor. Çok birimli az sayıdaki kazanç, tek birimli çok sayıdaki kaybı parada karşılıyor, R ortalamasında
    karşılamıyor.

  **C: kontrol, B'nin ayarlarıyla eklemesiz turtle** (bilgi, karar değil). 10 kriterden 7'si.
  - 752 işlem, ort. R +0,33, PF 1,49, bileşik +%516 (günde %0,126). Bloklar +%41,2 / +%109,1 / +%4,1 / +%118,3 /
    −%8,2; düşüş %29,0 / %41,1 / %31,7 / %37,1 / %26,2; 1 likidasyon.
  - Kalanlar: K5 (pozitif pencere %40), K9 (2021 ve 2023), K10. Long +0,52R; short +0,06R, net −11 USDT.
  - C'nin 2023 bloğu ilk denemede Node süreci çöktüğü için (çıkış kodu 0xC0000409, rapor ve çalıştırma kaydı
    satırı yok) aynı komutla yeniden çalıştırıldı; 2024H1 de ardından. Çökme sonuca bakmadan oldu.
- **Eklemenin katkısı (önceden yazılan bilgi):**

  | Veri | Eklemesiz: günde / en büyük düşüş | Eklemeli: günde / en büyük düşüş |
  |---|---|---|
  | A (2018-2020 spot) | %0,164 / %30,6 (EXP-029) | %0,187 / %35,5 |
  | B (2020-2024 vadeli) | %0,126 / %41,1 (C) | %0,081 / %44,6 |

  - Birim dağılımı (A + B): 4 birimli işlemler ort. +2,0R ve +1,9R, kazanma %70-74; 3 birimli +0,2R ve +0,3R;
    2 birimli +0,07R ve −0,17R; tek birimde kalanlar −0,32R ve −0,58R (çoğu ilk stopta).
- **Elle kontrol** (`elle_kontrol_portfoy.py`, bütün portföyün Binance mumlarından bağımsız modeli: turtle girişi,
  ekleme, 10 birim tavanı, sembol adına göre sıra, risk bütçesi ve tavan o anki sermayeyle, izole 2x marjin,
  fonlama, blok sonunda kapanış):
  - A 2019-07 → 12 (41 sembol, sabit fonlama): 54/54 işlem birebir (yön, zamanlar, sebep, birim sayısı, ortalama
    giriş, net; en büyük net farkı 0,0000 USDT). Rapordaki tek "fark" BTT'nin 8 haneye yuvarlanmış fiyatı. Bitiş
    sermayesi iki tarafta da 1104,93.
  - B 2020-07 → 12 (28 sembol, geçmiş fonlama): 54/54 birebir; bitiş sermayesi 1361,00.
  - Önce tek sembollü bir modelle bakıldı (`elle_kontrol.py`): üç işlemin üçü de farklı çıktı. Sebep tavan:
    model eklemelerin hep yer bulduğunu varsayıyordu; raporda 10 birim doluyken ekleme reddedilip sonraki mumlarda
    daha yüksek fiyattan yapılıyor. Bütün portföy modeli bunu birebir veriyor. Hata bulunmadı.
- **Gözlemler (karardan sonra, bilgi):**
  - Ekleme, getiri / düşüş oranını iyileştirmedi: A'da getiri ve düşüş birlikte arttı, B'de getiri düştü, düşüş
    arttı.
  - Sebep 1, yer: eklemeler 10 birimlik tavanı dolduruyor, yeni girişler azalıyor (A 227 işlem, EXP-029 326; B 540,
    C 752). Turtle'ın kenarı çok sayıda girişten geliyor.
  - Sebep 2, stop: her eklemeyle bütün birimlerin stopu son eklemenin 2N gerisine çekiliyor, ortalama girişe
    yaklaşıyor. Geri çekilmede 2-3 birimli pozisyonlar başabaş civarında ya da zararla kapanıyor; 4 birime ulaşan az
    sayıdaki trend büyük kazanıyor.
  - Eklemesiz turtle iki veride de günde %0,13-0,16 civarında, düşüş %30-41 (C ve EXP-029). Günde %0,5 için
    getiri / düşüş oranının ~2,7 kat iyileşmesi gerekiyor. Bu deneydeki hiçbir varyant oranı değiştirmedi.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** Önceden yazılan kural: B'de toplam ortalama R ≤ 0 (−0,18). A tek
  başına 10 kriterden 8'ini geçti ama eklemesiz haline göre bir şey kazandırmadı.
- **Rapor dosyaları:** `data/experiments/EXP_031_Turtle_ekleme_spot_<blok>_20261203-1543/1544`,
  `EXP_031_Turtle_ekleme_vadeli_<blok>_20261203-1544…1549`, `EXP_031_Kontrol_eklemesiz_vadeli_<blok>_20261203-1549…1555`
  (`.md` ve `.json`). Çalıştırma kaydında 15 satır.
  - Ekleme özelliği (`portfolio_core._add_unit`, `donchian_turtle_pyramid.py`, `tests/turtlePyramid.test.ts`,
    commit `203971c`) ileri götürülmediği için bu sonuç commit'inde geri alındı; gerekirse o commit'ten geri
    getirilir. Ayar, kriter çıktıları ve elle kontrol script'leri (`_seri/EXP-031/`) sonuç yazıldıktan sonra
    silindi.

### EXP-032 · Turtle + trend filtresi (EMA 50 / 100 gün), aynı anda en fazla 10 pozisyon, 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A ve B'de 10 kriterden 8). Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** turtle girişleri uzun vadeli trend yönüne sınırlanınca (50 günlük EMA 100 günlüğün üstündeyse sadece
  long, altındaysa sadece short) ters trend kırılımları elenir; getiri / düşüş oranı eklemesiz turtle'a göre
  iyileşir. Ayrıca: bu haliyle günde %0,5'e ne kadar yaklaşıyor.
  - Filtre Andreas Clenow'un trend takip sisteminin filtresi (*Following the Trend*, 2013): 50 ve 100 günlük
    üstel ortalama. Parametreler oradan; bu verilerde ayarlanmadı.
- **Neden bu dönemler ve sızıntı:** EXP-031'in iki veri seti, aynı listeler ve ayarlar. Filtre ikisinde de hiç
  çalıştırılmadı. Ama bu filtreyi, eklemesiz turtle'ın bu bloklardaki long / short sonuçlarını gördükten sonra
  seçtim: kayıpların büyük kısmı ters trend girişlerinden (ayı dönemlerinde long kırılımlar: 2018H2 −0,78R,
  2019H2 −0,56R, 2024H1 −0,77R; boğada short'lar: 2020H2 −0,43R, 2021 −0,29R). Yani filtrenin bu verilerde işe
  yarayacağını kısmen biliyorum; sonuç iyimser okunmalı. Karşılaştırma aynı veride filtresiz kuralla: A'da
  EXP-029, B'de EXP-031'in kontrolü C.
- **Strateji dosyası:** `python/strategies/donchian_turtle_trend.py` sürüm 1.0 (sha256 ccd75241e968).
  - Giriş, çıkış ve ilk stop `donchian_turtle_ls.py` 1.0 ile aynı. O dosya EXP-023 paper'ında çalıştığı için
    değiştirilmedi.
  - Filtre: günlük kapanışlar son mumdan geriye her 6 mumda bir (4h). EMA'lar bu kapanışlarla eskiden yeniye:
    ilk değer ilk kapanış, sonra ema += 2 / (gün + 1) × (kapanış − ema). Pencerede olan bütün günler kullanılır.
  - Pencerede en az 100 gün (601 mum) yoksa giriş yok. Çıkış ve stop filtreden bağımsız.
  - Parametreler: `entry_days` 20, `exit_days` 10, `atr_days` 20, `stop_n` 2, `fast_days` 50, `slow_days` 100.
    Komşuluk: `fast_days`, `slow_days`, `stop_n` ±%20 (6 komşu: 40 / 60, 80 / 120, 1,6 / 2,4).
  - EMA pencerenin uzunluğuna bağlı; pencere `--history-bars=1200` (200 gün).
  - Testler: `tests/turtleTrend.test.ts`, 2 test.
    - Rastgele yürüyüşte her işlem testin kendi modeliyle aynı: 4h ve 1d, bütün geçmiş ve sınırlı pencere. Filtre
      her senaryoda filtresiz kuralın en az 4 girişini eliyor.
    - 100 günden kısa veride giriş yok.
  - 4 bilerek bozma yakalandı: filtre yönü ters, EMA katsayısı 1 / gün, günlük kapanışlar baştan hizalı, yetersiz
    veri sınırı hızlı EMA'ya göre.
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla. Ayar
  `{"strategy":"donchian_turtle_trend.py","params":{},"interval":"4h","historyBars":1200,
  "neighbors":"fast_days,slow_days,stop_n","positions":10}`.
  - **A:** + `--sizing=risk --risk-pct=1 --margin=isolated --leverage=2 --funding=fixed --funding-bps=1
    --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=48 --variants=1 --timeout-min=180` (fiyat spot;
    EXP-029'un ayarı).
  - **B:** + `--price-source=futures --sizing=risk --risk-pct=1 --margin=isolated --leverage=2
    --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=24 --variants=1
    --timeout-min=180` (EXP-031 C'nin ayarı).
  - Pencere 1200 mum olduğu için yeni listelenen sembol ancak 100 gün sonra girebilir (filtresizde 20 gün).
    **Düzeltme (sonuçtan sonra):** yanlış; 200 gün. Araç çok sembolde stratejiyi pencere dolana kadar
    çalıştırmıyor (`requireFullWindow`, varsayılan): yeni sembol 1200 mum (200 gün) bekliyor. Filtresiz EXP-029 ve
    C'de pencere 150 mum, bekleme 25 gün. Bkz. "Sonuç"taki kontrol D.
- **Kriterler ve karar:** serinin ortak kuralları, iki yönlü, A ve B'de ayrı ayrı `kriterler.py` (sha256
  f5a571f0462d).
  - İki veri setinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
  - İkisinde de K1-K9 → "Sağlam ama hedefin altında".
  - Birinde toplam ortalama R ≤ 0 ya da bileşik getiri ≤ 0 → "Kaldı, kapatılır".
  - Diğerleri "Kaldı".
- **Bilgi olarak (karar değil, önceden yazıldı):** filtresiz kurala göre (A: EXP-029, B: C) bileşik günlük
  getiri, en büyük blok düşüşü ve oranları; işlem sayısı; %0,5 için gereken risk.
- **Yürütme sırası:**
  1. A'nın beş bloğu, sonra B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol: bütün portföyün Binance mumlarından bağımsız modeli (EXP-031'deki modelin filtreli hali),
     A'da 2019-07 → 12 ve B'de 2020-07 → 12 blokları; bütün işlemler.
  3. Kriterler, karar, gözlemler.
- **Sonuç:** maliyet ×1, her blok bir kez. A'da atlanan sembol yok, BCC'nin 2018-11-15 boşluğundan sonrası atıldı.
  B'de EXP-031 C ile aynı semboller atlandı (2021 ve 2022'de SXP borsada yok, CVC / CTK / TLM mum yok; 2023'te LIT ve
  ANT mum yok). Likidasyon B'de 2: REN short (2021), WAVES short (2022).

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 8'i geçti.

  | Blok | Sembol | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş | R/gün |
  |---|---|---|---|---|---|---|---|
  | 2018-01 → 06 | 5 | 8 (1 −1,02 / 7 +0,80) | +0,57 | 4,75 | +%4,9 | %1,9 | 0,03 |
  | 2018-07 → 12 | 12 | 27 (0 / 27 +1,42) | +1,42 | 4,19 | +%34,2 | %13,9 | 0,21 |
  | 2019-01 → 06 | 19 | 44 (30 +0,83 / 14 −0,34) | +0,46 | 2,22 | +%22,9 | %17,3 | 0,11 |
  | 2019-07 → 12 | 41 | 61 (8 −0,99 / 53 +0,28) | +0,11 | 1,18 | +%4,7 | %18,7 | 0,04 |
  | 2020-01 → 06 | 50 | 63 (37 +0,84 / 26 +0,35) | +0,64 | 2,61 | +%42,2 | %19,8 | 0,22 |
  | **Toplam** | | **203 (76 +0,62 / 127 +0,50)** | **+0,54** | **2,29** | **bileşik +%158 (günde %0,104)** | | **0,12** |

  - Geçenler: K1 (+0,542R, ×1,5 ile +0,533R), K2, K3 (2020H1 çıkınca +%81), K4 (beşi de artı), K5 (15/20), K6, K7
    (ERD, BTC, BNB çıkınca +607 USDT), K9 (en büyük düşüş %19,8).
  - Kalanlar: K8 (6 komşudan 4'ü PF < 1: `fast_days` 60 PF 0,88, `slow_days` 120 PF 0,83, `stop_n` 1,6 PF 0,92,
    `stop_n` 2,4 PF 0,94), K10 (günde %0,104).

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 8'i geçti.

  | Blok | Sembol | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş | R/gün |
  |---|---|---|---|---|---|---|---|
  | 2020-07 → 12 | 28 | 59 (47 +0,65 / 12 −0,54) | +0,41 | 1,68 | +%23,8 | %23,2 | 0,13 |
  | 2021 | 74 | 159 (109 +0,64 / 50 −0,28) | +0,35 | 1,51 | +%59,2 | %28,3 | 0,15 |
  | 2022 | 75 | 127 (28 −0,78 / 99 +0,50) | +0,22 | 1,47 | +%25,4 | %19,0 | 0,08 |
  | 2023 | 73 | 144 (82 +1,02 / 62 +0,17) | +0,66 | 2,41 | +%131,8 | %36,6 | 0,26 |
  | 2024-01 → 06-19 | 69 | 91 (69 −0,16 / 22 +0,33) | −0,04 | 0,83 | −%8,7 | %36,2 | −0,02 |
  | **Toplam** | | **580 (335 +0,45 / 245 +0,19)** | **+0,34** | **1,62** | **bileşik +%423 (günde %0,114)** | | **0,14** |

  - Geçenler: K1 (+0,343R, ×1,5 ile +0,334R), K2, K3 (2023 çıkınca +%126), K4 (4 blok artı), K5 (21/35, tam %60),
    K6, K7 (SOL, ADA, BTC çıkınca +1011 USDT), K8 (6/6 komşu artı, PF 1,23-1,37).
  - Kalanlar: K9 (2023 %36,6, 2024H1 %36,2), K10 (günde %0,114). %0,5 için gereken risk ~%3,6.

  **D: kontrol, filtresiz turtle aynı 1200 mumluk pencereyle** (çalıştırmadan önce kayıtta yoktu; A ve B'nin
  sonuçlarını gördükten sonra, 100 / 200 gün hatası fark edilince eklendi; bilgi, karar değil). Ayar A ve B ile aynı,
  strateji `donchian_turtle_ls.py`, komşuluk `entry_days`, `exit_days`, `stop_n`.
  - D-A: 279 işlem, +0,748R, PF 2,82, bileşik +%373 (günde %0,171); bloklar +%10,2 / +%7,7 / +%44,2 / +%1,0 /
    +%174,0; düşüş %3,6 / %23,2 / %18,2 / %22,6 / %17,4. 10 kriterden 9'u (K10 kaldı).
  - D-B: 720 işlem, +0,227R, PF 1,41, bileşik +%264 (günde %0,089); bloklar +%17,2 / +%71,1 / +%3,3 / +%117,7 /
    −%19,2; düşüş %28,5 / %24,1 / %31,7 / %36,4 / %26,7. 10 kriterden 7'si (K5, K9, K10 kaldı).
- **Filtrenin katkısı (önceden yazılan bilgi + D):**

  | Veri | Filtresiz, pencere 150 | Filtresiz, pencere 1200 (D) | Filtreli, pencere 1200 |
  |---|---|---|---|
  | A: günde / en büyük düşüş / oran | %0,164 / %30,6 / 0,0054 (EXP-029) | %0,171 / %23,2 / 0,0074 | %0,104 / %19,8 / 0,0052 |
  | B: günde / en büyük düşüş / oran | %0,126 / %41,1 / 0,0031 (C) | %0,089 / %36,4 / 0,0025 | %0,114 / %36,6 / 0,0031 |
  | İşlem (A / B) | 326 / 752 | 279 / 720 | 203 / 580 |

  - Aynı pencerede (D'ye göre) filtre oranı A'da kötüleştirdi (0,0074 → 0,0052), B'de iyileştirdi (0,0025 → 0,0031).
    Tutarlı bir iyileşme yok.
  - Pencerenin kendi etkisi (150 → 1200, yani yeni listelenen sembolün 25 yerine 200 gün beklemesi) de iki veride
    ters yönde: A'da oran 0,0054 → 0,0074, B'de 0,0031 → 0,0025. Gürültü sayıyorum; hipotez değil.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, bütün portföyün Binance mumlarından bağımsız modeli, kural `trend`,
  pencere 1200):
  - İlk denemede eşleşmedi (A 2019H2 ve B 2020H2'de işlemlerin hiçbiri). Sebep modeldeydi: araç çok sembolde
    stratejiyi pencere dolana kadar çalıştırmıyor (yukarıdaki düzeltme); model pencere dolmadan da çalıştırıyordu.
    Bu kural modele eklenince:
  - A 2019-07 → 12 (41 sembol, sabit fonlama): 61/61 işlem birebir (yön, zamanlar, sebep, giriş / çıkış, net).
  - B 2020-07 → 12 (28 sembol, geçmiş fonlama): 59/59 birebir.
  - Aynı model EXP-029'un 2019-07 → 12 bloğunda (`turtle`, pencere 150) 83/83. Araçta hata bulunmadı.
- **Gözlemler (karardan sonra, bilgi):**
  - Filtre ters trend girişlerini eliyor (A'da 2018H2'de long hiç yok, 2019H2'de 8), ama trend dönüşlerinin ilk
    kırılımlarını da eliyor: EMA 50 / 100 dönüşü haftalar sonra onaylıyor. A'daki en büyük kayıp 2020H1'in
    long'ları (D +%174, filtreli +%42; long R toplamı 115 → 31): D'nin 2020-01-05/06 kırılımları (ZEC, DASH, ETC,
    ETH, IOTA, EOS, LTC, ADA, XMR) ve Nisan başı (ERD +29,8R, ADA +7,6R) filtrede yok.
  - A'da komşuların 4'ü PF < 1: sonuç EMA uzunluklarına duyarlı.
  - Turtle ailesinde getiri / düşüş oranı A'da ~0,005-0,007, B'de ~0,0025-0,0031 bandından çıkmadı. Günde %0,5 ve
    düşüş ≤ %35 için ~0,014 gerekiyor.
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0 (kapatma
  şartı yok), ama K1-K9'u ikisi birden geçmedi (A'da K8, B'de K9 kaldı). Filtre aynı pencereyle karşılaştırınca
  oranı tutarlı iyileştirmedi; ileri götürülmüyor.
- **Rapor dosyaları:** `data/experiments/EXP_032_Turtle_trend_filtresi_spot_<blok>_20261203-1606/1607`,
  `EXP_032_Turtle_trend_filtresi_vadeli_<blok>_20261203-1608…1616`,
  `EXP_032_Bilgi_filtresiz_pencere1200_spot_<blok>_20261203-1624/1625`,
  `EXP_032_Bilgi_filtresiz_pencere1200_vadeli_<blok>_20261203-1626…1635` (`.md` ve `.json`). Çalıştırma kaydında 20
  satır.
  - `donchian_turtle_trend.py` ve `tests/turtleTrend.test.ts` (commit `8c3158d`) ileri götürülmediği için bu sonuç
    commit'inde silindi; gerekirse o commit'ten geri getirilir. Ayar ve kriter çıktıları (`_seri/EXP-032/`) silindi.

### EXP-033 · Turtle ALT/BTC paritelerinde (göreli trend), aynı anda en fazla 10 pozisyon, 4h, iki dönem: 2018-01 → 2020-06 ve 2020-07 → 2024-06, o günün BTC paritesi listesi

- **Durum:** Kaldı (A'da 10 kriterden 8, B'de 7). Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** turtle kuralı (EXP-022, aynen) altcoinin BTC cinsinden fiyatında (ALT/BTC) çalışınca piyasanın genel
  yönünden büyük ölçüde arınmış bir göreli trend kenarı yakalar. USDT paritelerinde 10 pozisyon aynı ortak harekete
  bağlı (hepsi BTC'yle birlikte iniyor ya da çıkıyor); ALT/BTC'de bu ortak hareketin büyük kısmı çıkıyor. Beklenti:
  getiri / düşüş oranı USDT turtle'ına göre iyileşir. Ayrıca: bu haliyle günde %0,5'e ne kadar yaklaşıyor.
  - Kaynak: EXP-029, 031, 032'de oran ~0,003-0,007'de kaldı; blok düşüşleri çoğu pozisyonun aynı anda ters
    gitmesinden. ALT/BTC'deki uzun eğilimler (BTC hakimiyetinin arttığı yıllar, altcoin sezonları) piyasada genel
    bilgi; bu projede sınanmadı.
- **Gerçek uygulama ve yaklaşım:** ALT/BTC long = ALT vadeli long + aynı USDT tutarında BTC vadeli short; short
  tersi. Backtest Binance spot ALT/BTC 4h mumlarıyla; kâr / zarar ve sermaye BTC cinsinden. İki bacaklı pozisyonun
  USDT getirisi buna birinci dereceden eşit (çapraz terim, yani ALT/BTC değişimi × BTC değişimi × tutar, ve
  bacaklar arası tutar kayması yok sayılıyor).
  - 2018-2019'da altcoinlerin çoğunun vadelisi yoktu; o yıllar için bu bir araştırma yaklaşımı (spot BTC
    paritesinde marjinle de kurulabilirdi).
  - **Maliyet:** iki bacak için işlem başına komisyon 20 bps, kayma 4 bps (serinin tek bacak ayarının iki katı).
    Fonlama sabit 8 saatte 1 bps (EXP-029 ile aynı; long öder, short alır). Gerçekte iki bacağın fonlama farkı;
    işareti dönemden döneme değişir, işlem başına etkisi ~0,05R'nin altında.
  - Kaldıraç 2x izole (EXP-029): tavan sermaye / 10 × 2 = %20. Gerçekte iki bacak, her biri 4x ile aynı marjin.
    Modeldeki likidasyon ALT/BTC'nin ~%49 ters gitmesi; gerçekte bacaklar ayrı ayrı likide olabilir. Stoplar çok
    daha yakın olduğu için önemli sayılmadı.
- **Neden bu dönemler ve sızıntı:** serinin bütün verisi; USDT paritelerinde A'yı EXP-029, 031, 032, B'yi EXP-028,
  030, 031, 032 kullandı. ALT/BTC paritelerinde bu projede hiçbir kural çalıştırılmadı. Ama ayarı yazan (Claude)
  dönemlerin genel ALT/BTC seyrini biliyor: 2018 ve 2019'da altcoinlerin çoğu BTC'ye göre çok düştü, 2021'in ilk
  yarısında altcoin sezonu, 2022-2023'te yine BTC'ye göre düşüş. Short tarafının artı çıkacağını kısmen biliyorum;
  K6 (long ve short ayrı ayrı artı) bu yüzden önemli.
- **Strateji dosyası:** `python/strategies/donchian_turtle_ls.py` sürüm 1.0 (sha256 92ce583abfc7), değişiklik yok;
  parametreler varsayılan (`entry_days` 20, `exit_days` 10, `atr_days` 20, `stop_n` 2). Komşuluk `entry_days`,
  `exit_days`, `stop_n` ±%20 (6 komşu).
- **Semboller / periyot:** 4h. A = 2018-01 → 2020-06 (beş altı aylık blok), B = 2020-07 → 2024-06-19 (EXP-025'in
  blokları: 2020H2, 2021, 2022, 2023, 2024H1). Her bloğun listesi bloğun başında o gün bilinen bilgiyle
  (`_seri/EXP-033/universe.py`; çıktı `universe_btc.json`, sha256 65e8aad9aec0):
  - Evren data.binance.vision spot arşivindeki BTC pariteleri (489 parite, sonradan kapananlar dahil).
  - Bloktan önceki takvim ayında en az 25 gün işlem görmüş; taban stabil / fiat / emtia / sarılı BTC değil (WBTC,
    PAXG, USDS, USDC, TUSD, PAX, BUSD, USDT, EUR, GBP, AUD, TRY, BRL, RUB, DAI, FDUSD, BTCB, BKRW, IDRT, BIDR, UST,
    USDP, XAUT, SUSD, USDSB) ve kaldıraçlı token değil (UP, DOWN, BULL, BEAR ile biten).
  - O ayın son günlük kapanışı ≥ 1000 satoşi: fiyat adımı (1 satoşi) ≤ %0,1. Daha ucuz paritelerde adım kırılımları
    ve stopları bozar; gerçek uygulamada (USDT vadelileri) bu sorun yok, yani bu şart sadece verinin kalitesi için.
  - Bunlar arasında o ayın BTC hacmine (1d mumların quote hacmi) göre ilk 30. Fiyat hareketine bakılmadı.
  - **2018-01 → 06** (hacim 2017-12; kurala uyan 78 BTC paritesi): ETH, XRP, XVG, IOTA, BCC, LTC, ADA, NEO, EOS, QTUM, ETC, HSR, DASH, VEN, BNB, POWR, MCO, OMG, QSP, STRAT, WTC, SNT, BTS, XMR, LSK, REQ, SALT, ZEC, STORJ, YOYO. 1000 satoşi altı diye atlanan: TRX, POE, MANA.
  - **2018-07 → 12** (hacim 2018-06; kurala uyan 133 BTC paritesi): EOS, ETH, BNB, ONT, ICX, XLM, BCC, XRP, ADA, LTC, ETC, ARN, IOTA, THETA, SKYCOIN, VEN, QKC, NEO, NANO, CMT, ZIL, ZRX, WAVES, GVT, XMR, WAN, LUN, INS, NAV, DASH. 1000 satoşi altı diye atlanan: TRX, IOTX, BCN.
  - **2019-01 → 06** (hacim 2018-12; kurala uyan 146 BTC paritesi): ETH, XRP, BCHABC, WAVES, BCHSV, EOS, BNB, XLM, ADA, LTC, MITH, MDA, STRAT, NEO, QKC, ONT, ETC, XMR, DASH, ZEC, MANA, ICX, ZRX, LINK, IOTA, ARN, NANO, GVT, BAT, THETA. 1000 satoşi altı diye atlanan: TRX, ZIL, VET, REN, RVN, IOST.
  - **2019-07 → 12** (hacim 2019-06; kurala uyan 148 BTC paritesi): BNB, ETH, XRP, LINK, LTC, BCHABC, EOS, FET, NEO, ATOM, XMR, ZEC, WAVES, GXS, BAT, ICX, ONT, NULS, IOTA, HC, ETC, QTUM, NANO, MTL, NAS, THETA, DASH, WTC, ENJ, EVX. 1000 satoşi altı diye atlanan: ONE, MATIC, ADA, TRX, CELR, ZIL, RVN, VET, XLM, BTT, QKC, MITH, TFUEL, PHB, TNT, MTH, FUEL, MFT, HOT, IOST, AST, POE, DENT.
  - **2020-01 → 06** (hacim 2019-12; kurala uyan 166 BTC paritesi): ETH, BNB, XRP, TOMO, LINK, XTZ, WAVES, XMR, LTC, ENJ, ATOM, EOS, BCH, BAT, ZEC, NEO, ALGO, THETA, ETC, DASH, KAVA, IOTA, MTL, ONT, STRAT, INS, QTUM, ENG, STX, KNC. 1000 satoşi altı diye atlanan: MATIC, VET, FET, TROY, RVN, TRX, ONE, ADA, IOST, ERD, DATA, AION, DOCK, ARPA, XVG, ZIL, XLM, CHZ, FTM, CELR, DUSK, GO, VIB.
  - **2020-07 → 12** (hacim 2020-06; kurala uyan 174 BTC paritesi): ETH, BNB, LINK, KNC, XRP, BCH, XTZ, LTC, EOS, XMR, BAT, THETA, ZEC, ENJ, ONT, ZRX, NEO, OGN, LEND, ATOM, REN, KAVA, ONG, BNT, REP, ETC, ALGO, NANO, WRX, OMG. 1000 satoşi altı diye atlanan: ADA, ZIL, VET, MATIC, TFUEL, XVG, ERD, XLM, IOST, RVN, TRX, SC, CHR, DREP, CHZ, LTO, LRC, CTSI.
  - **2021** (hacim 2020-12; kurala uyan 227 BTC paritesi): ETH, LTC, BCH, LINK, BNB, YFI, XMR, DOT, SUSHI, EOS, EGLD, THETA, AAVE, UNFI, WAVES, SNX, UNI, INJ, FIL, ATOM, XTZ, NEO, DASH, ALGO, BNT, CRV, HARD, OMG, SXP, ZEC. 1000 satoşi altı diye atlanan: XRP, ADA, XEM, ZIL, XLM, VET, TFUEL, TRX, SKL, ROSE, CHZ, IOST, ANKR, NBS, CVC, COTI.
  - **2022** (hacim 2021-12; kurala uyan 302 BTC paritesi): ETH, LUNA, MATIC, BNB, SOL, ADA, DOT, SAND, XRP, AVAX, LINK, MANA, LTC, GXS, FTM, NEAR, ATOM, SUSHI, XMR, LRC, ENJ, AAVE, CRV, CTXC, UNI, BRD, XTZ, NULS, EGLD, AXS. 1000 satoşi altı diye atlanan: DOGE, GALA, XLM, COS, VET, ROSE, REQ.
  - **2023** (hacim 2022-12; kurala uyan 283 BTC paritesi): ETH, BNB, XRP, LTC, XMR, SOL, MATIC, HOOK, ADA, DOT, LINK, FTM, TWT, APE, WAVES, FIL, AVAX, APT, AXS, PYR, NEAR, SAND, YFII, QNT, ATOM, SNM, UNI, RUNE, TKO, RLC. 1000 satoşi altı diye atlanan: DOGE, QLC, CHZ, OAX, WABI, TRX, FET, CTXC, AGIX.
  - **2024-01 → 06-19** (hacim 2023-12; kurala uyan 280 BTC paritesi): ETH, SOL, BNB, AVAX, XRP, ADA, MATIC, LINK, XMR, ORDI, DOT, LTC, FTM, SEI, INJ, ARB, TIA, NEAR, OP, RNDR, ATOM, WLD, STX, FET, FIL, ICP, BAKE, RUNE, SUI, QNT. 1000 satoşi altı diye atlanan: DOGE.
  - Bloğun başında zaten kapanmış: YFII (2023 listesi; verisi 2022-12-27'de bitiyor). Araç "mum yok" diye atlar,
    yerine sembol eklenmez.
  - 2022'den sonra BTC paritelerinin hacmi düşük (30. sırada ayda ~1100-1500 BTC); mumlar USDT paritelerinden daha
    gürültülü olabilir. Gerçek uygulamanın likiditesi vadeli bacaklarda.
- **Veri kontrolü** (`_seri/EXP-033/data_check.py`, strateji çalıştırılmadan; her blok + 150 mum öncesi):
  - Blok bitmeden verisi biten: BCC (2018-11-15'te 104 saatlik boşluk, sonrası atılır), VEN (2018-07-23'te 88
    günlük boşluk, VET'e geçiş; sonrası atılır), BCHSV (2019-04-22), BCHABC (2019-11-28), LEND (2020-10-12), LUNA
    (2022-05-13, çöküş), GXS (2022-04-25), BRD (2022-08-11), SNM (2023-08-22), XMR (2024-02-20). Açık pozisyon
    sembolün son kapanışından kapanır.
  - Tek mumda en yüksek / en düşük > 2 (hatalı fitil olabilir): WAVES 2019-04-17 (5163 kat, düşük fiyat ~0), CMT
    2018-11-30 (58 kat), THETA 2018-11-30, NAV, REP, SUSHI, ALGO, NEAR, AXS (2-2,6 kat); blok öncesinde ZEC
    2017-12-11 (101 kat), QTUM, HSR (8,5 kat); LUNA 2022-05 (gerçek çöküş). Hiçbiri çıkarılmıyor: araç mum içi
    stopu stop fiyatından kapatıyor (fitil stopu tetikleyebilir, kayıp ~1R); fitil kanalı ve N'yi 20 gün bozar.
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla. Ayar
  `{"strategy":"donchian_turtle_ls.py","params":{},"interval":"4h","historyBars":150,
  "neighbors":"entry_days,exit_days,stop_n","positions":10}` + `--sizing=risk --risk-pct=1 --margin=isolated
  --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=20 --slippage-bps=4 --capital=1000 --max-gap-hours=48
  --variants=1 --timeout-min=180` (fiyat spot; EXP-029'un ayarı, maliyet iki katı). Yeni listelenen parite 150 mum
  (25 gün) bekler.
- **Kriterler ve karar:** serinin ortak kuralları, iki yönlü, A ve B'de ayrı ayrı `kriterler.py` (sha256
  f5a571f0462d). K1'deki ×1,5 maliyet bu deneyde tek bacak ayarının 3 katı.
  - İki veri setinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
  - İkisinde de K1-K9 → "Sağlam ama hedefin altında".
  - Birinde toplam ortalama R ≤ 0 ya da bileşik getiri ≤ 0 → "Kaldı, kapatılır".
  - Diğerleri "Kaldı".
- **Bilgi olarak (karar değil, önceden yazıldı):**
  - Getiri / düşüş oranı USDT turtle'ına göre: A'da EXP-029 (0,0054), B'de EXP-031 C (0,0031).
  - 45 günlük pencere getirilerinin USDT turtle'ıyla korelasyonu (A: EXP-029, B: C; pencereler aynı): düşükse iki
    kenar birlikte kullanılabilir.
  - Long / short ayrı; %0,5 için gereken risk.
- **Yürütme sırası:**
  1. A'nın beş bloğu, sonra B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol: `_seri/portfoy_modeli.py` (sha256 c387a998da4a; komisyon ve kayma artık raporun ayarından),
     kural `turtle`, pencere 150. A'da 2019-07 → 12, B'de 2022 (LUNA, GXS, BRD kapanışları); bütün işlemler.
  3. Kriterler, karar, gözlemler.
- **Sonuç:** maliyet ×1 (iki bacak), her blok bir kez. Atlanan tek sembol YFII (2023, bloktan önce kapanmış). Veri
  boşluğu kesilen: BCC ve VEN (2018H2). Likidasyon 1: BTS short (2018-01-17 → 01-25, ALT/BTC %49 yükseldi; stop
  2N daha uzaktaydı, −0,65R).
  - 2020H2 bloğu ilk denemede Node süreci çöktüğü için (çıkış kodu 0xC0000409; veri yüklenirken, rapor ve çalıştırma
    kaydı satırı yok) aynı komutla yeniden çalıştırıldı, ardından kalan dört blok. Çökme sonuca bakmadan oldu.

  **A: 2018-01 → 2020-06.** 10 kriterden 8'i geçti.

  | Blok | Sembol | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş | R/gün |
  |---|---|---|---|---|---|---|---|
  | 2018-01 → 06 | 30 | 87 (45 +0,29 / 42 +0,22) | +0,26 | 1,61 | +%23,8 | %16,0 | 0,12 |
  | 2018-07 → 12 | 30 | 90 (44 −0,03 / 46 +0,39) | +0,18 | 1,33 | +%15,6 | %17,2 | 0,09 |
  | 2019-01 → 06 | 30 | 85 (45 −0,11 / 40 +0,75) | +0,30 | 1,56 | +%25,4 | %13,9 | 0,14 |
  | 2019-07 → 12 | 30 | 98 (46 −0,52 / 52 +0,28) | −0,10 | 0,81 | −%9,5 | %25,2 | −0,05 |
  | 2020-01 → 06 | 30 | 96 (50 +0,38 / 46 −0,01) | +0,19 | 1,34 | +%16,1 | %19,0 | 0,10 |
  | **Toplam** | | **456 (230 +0,01 / 226 +0,32)** | **+0,16** | **1,31** | **bileşik +%89 (günde %0,070)** | | **0,08** |

  - Geçenler: K1 (+0,160R, ×1,5 ile +0,139R), K2 (PF 1,31), K3 (2019H1 çıkınca +%50), K4 (4 blok artı), K5
    (13/20), K6 (long +0,006R, net +8; short +0,32R), K7 (ETH, WAVES, EOS çıkınca +194), K9 (en büyük
    düşüş %25,2).
  - Kalanlar: K8 (`exit_days` 8 PF 0,94, `exit_days` 12 PF 0,84, `stop_n` 1,6 PF 0,84), K10 (günde %0,070).

  **B: 2020-07 → 2024-06.** 10 kriterden 7'si geçti.

  | Blok | Sembol | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş | R/gün |
  |---|---|---|---|---|---|---|---|
  | 2020-07 → 12 | 30 | 86 (46 −0,03 / 40 +0,85) | +0,38 | 1,86 | +%33,5 | %17,7 | 0,18 |
  | 2021 | 30 | 195 (100 +0,84 / 95 −0,30) | +0,28 | 1,31 | +%40,4 | %35,6 | 0,15 |
  | 2022 | 30 | 186 (91 −0,33 / 95 +0,15) | −0,08 | 0,83 | −%15,4 | %37,0 | −0,04 |
  | 2023 | 29 | 191 (89 +0,22 / 102 +0,27) | +0,25 | 1,39 | +%42,4 | %20,2 | 0,13 |
  | 2024-01 → 06-19 | 30 | 82 (38 −0,17 / 44 +0,50) | +0,19 | 1,33 | +%13,0 | %13,4 | 0,09 |
  | **Toplam** | | **740 (364 +0,18 / 376 +0,19)** | **+0,18** | **1,28** | **bileşik +%155 (günde %0,065)** | | **0,09** |

  - Geçenler: K1 (+0,184R, ×1,5 ile +0,160R), K2 (PF 1,28), K3 (2023 çıkınca +%79), K4 (4 blok artı), K6 (long
    +0,18R, short +0,19R), K7 (BNB, RUNE, FTM çıkınca +320), K8 (6/6 komşu artı, PF 1,05-1,29).
  - Kalanlar: K5 (20/35, %57,1), K9 (2021 %35,6, 2022 %37,0), K10 (günde %0,065).
- **Önceden yazılan bilgi:**

  | Veri | USDT turtle: günde / en büyük düşüş / oran | ALT/BTC turtle: günde / en büyük düşüş / oran | 45 günlük pencere korelasyonu |
  |---|---|---|---|
  | A (2018-2020) | %0,164 / %30,6 / 0,0054 (EXP-029) | %0,070 / %25,2 / 0,0028 | 0,43 (20 pencere) |
  | B (2020-2024) | %0,126 / %41,1 / 0,0031 (C) | %0,065 / %37,0 / 0,0017 | 0,10 (35 pencere) |

  - %0,5 için gereken işlem başı risk: A ~%6,3, B ~%5,3.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 c387a998da4a, kural `turtle`, pencere 150, sabit fonlama,
  komisyon 20 / kayma 4 bps raporun ayarından):
  - A 2019-07 → 12 (30 sembol): 98/98 işlem birebir (yön, zamanlar, sebep, giriş / çıkış, net; en büyük net farkı
    0,0000); bitiş sermayesi iki tarafta da 908,03.
  - B 2022 (30 sembol; LUNA 2022-05-13'te, GXS 04-25'te, BRD 08-11'de bitiyor): 186/186 işlem birebir; bitiş sermayesi iki tarafta da 846,91. Araçta hata bulunmadı.
- **Gözlemler (karardan sonra, bilgi):**
  - ALT/BTC'de trend kenarı USDT paritelerine göre çok küçük: ort. R A'da +0,60 → +0,16, B'de +0,33 → +0,18;
    long tarafı A'da sıfır (+0,006R). Düşüş ise orantılı küçülmedi (%25-37). Yani USDT turtle'ının kenarının büyük
    kısmı piyasanın (BTC'nin) kendi trendi; BTC'yi çıkarınca kenar da gidiyor.
  - Short tarafı A'da artı (+0,32R): 2018-2019'da altcoinlerin BTC'ye göre düşüşü. Bu, kayıtta bildiğimi yazdığım
    dönem bilgisiyle uyumlu; B'de long ve short eşit.
  - B'de USDT turtle'ıyla korelasyon düşük (0,10), ama ALT/BTC'nin oranı yarı olduğu için eşit riskle birleşim
    USDT turtle'ının tek başına oranı düzeyinde kalır (kaba hesap: (1 + 0,5) / √(2 + 2 × 0,1) ≈ 1,0; sınanmadı).
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0 (kapatma
  şartı yok), ama K1-K9'u ikisi birden geçmedi (A'da K8, B'de K5 ve K9 kaldı). Hipotezin beklentisi (oranın
  iyileşmesi) iki dönemde de tutmadı: oran yarıya indi. İleri götürülmüyor.
- **Rapor dosyaları:** `data/experiments/EXP_033_Turtle_ALTBTC_<blok>_20261203-1645…` (`.md` ve `.json`; 2020H2 ve
  sonrası yeniden çalıştırmadan). Çalıştırma kaydında 10 satır.
  - Strateji dosyası değişmediği için silinecek kod yok. Listeler, veri kontrolü, ayar ve kriter çıktıları
    (`_seri/EXP-033/`) sonuç yazıldıktan sonra silindi.

### EXP-034 · Turtle + aday puanı (en güçlü kırılımı seç), aynı anda en fazla 10 pozisyon, 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A'da 10 kriterden 9, B'de 7). Ayar çalıştırmadan önce sabitlendi; değiştirilmedi.
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** 10 pozisyonluk turtle'da aynı mumda boş yerden çok kırılım gelince araç adayları sembol adına göre
  seçiyor (EXP-029'da yazıldığı gibi keyfi). Bunun yerine son 20 günde N cinsinden en çok gideni seçmek ("en güçlü
  trendi al") ortalama R'yi ve getiri / düşüş oranını artırır. Ayrıca: bu haliyle günde %0,5'e ne kadar yaklaşıyor.
  - Kaynak: trend takipte yaygın uygulama (göreli güçle seçim). Bu projede sınanmadı; kaç sinyalin yer bulamadığını
    bilmiyorum (araç rapora yazmıyor).
- **Neden bu dönemler ve sızıntı:** EXP-029 (A) ve EXP-031 C (B) ile aynı veri, liste ve ayar; tek fark puan. Bu
  iki koşunun hangi işlemlerinin kazandığını gördüm, ama hangi mumda hangi adayların yer bulamadığını görmedim.
  Karşılaştırma tam kontrollü: A'da EXP-029, B'de C.
- **Strateji dosyası:** `python/strategies/donchian_turtle_ranked.py` sürüm 1.0 (sha256 c9bd9571a3fb).
  - Giriş, çıkış ve ilk stop `donchian_turtle_ls.py` 1.0 ile aynı (o dosya EXP-023 paper'ında çalıştığı için
    değiştirilmedi).
  - Giriş sinyaline puan: quality = yön × (son kapanış − `entry_days` gün önceki kapanış) / N; yön long +1, short
    −1. O kapanış kanalın ilk mumunun kapanışı, yani kırılımda puan hep artı. `set_meta(quality=...)` ile verilir.
  - Portföy `--score=quality`: aynı mumdaki adaylar puana göre sıralanır, eşitlikte sembol adı. Yer bol iken ve
    tek sembolde işlemler turtle ile aynı. Pencere ihtiyacı değişmedi (121 mum; `--history-bars=150`).
  - Parametreler varsayılan (20 / 10 / 20 / 2). Komşuluk `entry_days`, `exit_days`, `stop_n` ±%20 (6 komşu;
    `entry_days` puanın bakış süresini de değiştirir).
  - Testler: `tests/turtleRanked.test.ts`, 2 test.
    - Rastgele yürüyüşte (4h ve 1d) işlemler `donchian_turtle_ls.py` ile birebir aynı; her girişin puanı testin
      kendi tanımıyla aynı ve artı.
    - Portföy, tek yer: aynı mumda kıran iki sembolden puanı yüksek olan alınıyor; puansız seçimde (aracın
      varsayılanı) adı önce gelen.
  - 4 bilerek bozma yakalandı: short puanının işareti ters, 20 gün önceki mum bir kayık, puan verilmiyor, puan
    N² ile bölünüyor.
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla. Ayar
  `{"strategy":"donchian_turtle_ranked.py","params":{},"interval":"4h","historyBars":150,
  "neighbors":"entry_days,exit_days,stop_n","positions":10}`.
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + `--sizing=risk --risk-pct=1 --margin=isolated
    --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=48
    --variants=1 --timeout-min=180 --score=quality` (fiyat spot; EXP-029'un ayarı + puan).
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + `--price-source=futures --sizing=risk
    --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=24 --variants=1 --timeout-min=180 --score=quality` (EXP-031 C'nin ayarı + puan).
- **Kriterler ve karar:** serinin ortak kuralları, iki yönlü, A ve B'de ayrı ayrı `kriterler.py` (sha256
  f5a571f0462d).
  - İki veri setinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
  - İkisinde de K1-K9 → "Sağlam ama hedefin altında".
  - Birinde toplam ortalama R ≤ 0 ya da bileşik getiri ≤ 0 → "Kaldı, kapatılır".
  - Diğerleri "Kaldı".
- **Bilgi olarak (karar değil, önceden yazıldı):** kontrole göre (A: EXP-029, B: C) bileşik günlük getiri, en büyük
  blok düşüşü, oran, ortalama R; kontrolde olmayan işlem sayısı (puanın değiştirdiği girişler).
- **Yürütme sırası:**
  1. A'nın beş bloğu, sonra B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol: `_seri/portfoy_modeli.py` (sha256 7ab72eb616b7; `ranked` kuralı eklendi: adaylar puana göre,
     eşitlikte ada göre), A'da 2019-07 → 12 ve B'de 2021; bütün işlemler.
  3. Kriterler, karar, gözlemler.
- **Sonuç:** maliyet ×1, her blok bir kez. Atlanan semboller kontrollerle aynı (A'da yok; B'de 2021 ve 2022'de 3,
  2023'te 2). Likidasyon B'de 1 (2022).

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 9'u geçti (K10 kaldı).

  | Blok | Sembol | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş | Kontrolde olmayan işlem |
  |---|---|---|---|---|---|---|---|
  | 2018-01 → 06 | 5 | 28 (11 +0,13 / 17 +0,55) | +0,38 | 2,29 | +%11,1 | %10,7 | 0 / 28 |
  | 2018-07 → 12 | 12 | 78 (35 −0,74 / 43 +1,21) | +0,33 | 1,29 | +%13,5 | %30,4 | 3 / 78 |
  | 2019-01 → 06 | 19 | 73 (43 +1,05 / 30 −0,45) | +0,44 | 1,65 | +%23,6 | %17,4 | 16 / 73 |
  | 2019-07 → 12 | 41 | 76 (31 −0,53 / 45 +0,85) | +0,28 | 1,63 | +%20,7 | %14,4 | 30 / 76 |
  | 2020-01 → 06 | 50 | 73 (45 +1,50 / 28 +0,27) | +1,03 | 3,09 | +%86,9 | %18,7 | 40 / 73 |
  | **Toplam** | | **328 (165 +0,43 / 163 +0,57)** | **+0,50** | **1,94** | **bileşik +%252 (günde %0,138)** | | **89 / 328** |

  - Kriterler: K1 (+0,503R, ×1,5 ile +0,494R), K2-K9 geçti (K8: 6/6 komşu artı, PF 1,31-1,82); K10 günde %0,138.

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 7'si geçti.

  | Blok | Sembol | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş | Kontrolde olmayan işlem |
  |---|---|---|---|---|---|---|---|
  | 2020-07 → 12 | 28 | 90 (55 +1,11 / 35 −0,39) | +0,53 | 2,01 | +%49,2 | %28,7 | 28 / 90 |
  | 2021 | 74 | 199 (131 +0,70 / 68 −0,28) | +0,36 | 1,27 | +%48,9 | %52,5 | 94 / 199 |
  | 2022 | 75 | 186 (94 −0,29 / 92 +0,39) | +0,05 | 1,06 | +%4,9 | %28,8 | 67 / 186 |
  | 2023 | 73 | 181 (112 +0,71 / 69 +0,06) | +0,46 | 1,74 | +%106,3 | %38,3 | 78 / 181 |
  | 2024-01 → 06-19 | 69 | 108 (65 −0,09 / 43 +0,10) | −0,02 | 0,88 | −%6,7 | %31,9 | 41 / 108 |
  | **Toplam** | | **764 (457 +0,43 / 307 +0,04)** | **+0,28** | **1,37** | **bileşik +%349 (günde %0,104)** | | **308 / 764** |

  - Geçenler: K1 (+0,275R, ×1,5 ile +0,266R), K2, K3 (2023 çıkınca +%118), K4, K6 (short +0,04R, net −39 USDT ama
    ort. R artı), K7, K8 (6/6 komşu artı, PF 1,21-1,56).
  - Kalanlar: K5 (17/35, %48,6), K9 (2021 %52,5, 2023 %38,3), K10 (günde %0,104).
- **Kontrole göre (önceden yazılan bilgi):**

  | Veri | Kontrol (puansız): işlem / ort. R / günde / en büyük düşüş / oran | Puanlı: işlem / ort. R / günde / en büyük düşüş / oran |
  |---|---|---|
  | A | 326 / +0,60 / %0,164 / %30,6 / 0,0054 (EXP-029) | 328 / +0,50 / %0,138 / %30,4 / 0,0045 |
  | B | 752 / +0,33 / %0,126 / %41,1 / 0,0031 (C) | 764 / +0,28 / %0,104 / %52,5 / 0,0020 |

- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 7ab72eb616b7, kural `ranked`): A 2019-07 → 12 (41 sembol, sabit fonlama): 76/76 işlem birebir (yön, zamanlar, sebep, giriş / çıkış, net); bitiş sermayesi iki tarafta da 1207,63. B 2021 (74 sembol, geçmiş fonlama): 199/199 birebir; bitiş sermayesi 1494,44. B kontrolü, modele 1d desteği ve `rsi2` kuralı eklendikten sonra başlamış olabilir (sha256 8f593c0a4c7f); 4h ve `ranked` için iki sürüm aynı hesaplıyor. Araçta hata bulunmadı.
- **Gözlemler (karardan sonra, bilgi):**
  - Puan işlemlerin %27'sini (A) ve %40'ını (B) değiştirdi; ortalama R ikisinde de düştü.
  - Sonuç tek tük büyük işlemlere bağlı: A'nın 2020H1'inde kontrolün en büyük işlemi ERD long (+29,8R) puanlıda
    yok (o mumda yer başka adaylara gitti); 2019H2'de ise puanlı +%20,7, kontrol +%11,5. Bu yüzden seçimin kenarı
    olduğuna dair bir işaret yok; iki dönemde de oran düştü.
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0, ama
  K1-K9'u ikisi birden geçmedi (B'de K5, K9). Puanla seçim hipotezin beklediğinin tersine oranı iki dönemde de
  düşürdü; ileri götürülmüyor.
- **Rapor dosyaları:** `data/experiments/EXP_034_Turtle_puanli_spot_<blok>_20261203-1655/1656` ve
  `EXP_034_Turtle_puanli_vadeli_<blok>_20261203-1656…1701` (`.md` ve `.json`). Çalıştırma kaydında 10 satır.
  - `donchian_turtle_ranked.py` ve `tests/turtleRanked.test.ts` (commit `a80e077`) bu sonuç commit'inde silindi;
    gerekirse o commit'ten geri getirilir. Ayar ve kriter çıktıları (`_seri/EXP-034/`) silindi.

### EXP-035 · Trend yönünde kısa geri çekilme (Connors RSI(2)), günlük mum, aynı anda en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı, kapatıldı (A'da 10 kriterden 1, B'de 2). Ayar çalıştırmadan önce sabitlendi; tek değişiklik B'nin
  boşluk sınırı (aşağıda, B çalışmadan önce).
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** uzun vadeli trend yönünde (200 günlük ortalamanın üstünde long, altında short) 2 günlük RSI uca
  gidince (< 10 ya da > 90) girip 5 günlük ortalamaya dönüşte çıkmak, kısa süreli aşırı hareketlerin geri
  dönüşünü yakalar. Kırılım turtle'ından farklı bir kenar: işlemler kısa (birkaç gün), girişler trendin içindeki
  düşüşlerde. Beklenti: turtle'la ilişkisi düşük (45 günlük pencerelerde), kendi başına artı. Ayrıca: günde
  %0,5'e ne kadar yaklaşıyor.
  - Kaynak: Larry Connors ve Cesar Alvarez, *Short Term Trading Strategies That Work* (2008); hisse endeksleri
    için yazıldı. Parametreler oradan; bu verilerde ayarlanmadı. Kitapta stop yok; risk bazlı büyüklük için 3N
    stop eklendi (seçim benim; uzak tutuldu ki kuralı az değiştirsin).
  - Haziran'daki taramalarda (DENEY-KAYDI "Denenen aileler") RSI ve EMA pullback aileleri 1h'de birkaç sembolde,
    kayıtsız denendi ve dağıldı. Bu kural orada yoktu (günlük mum, 200 günlük trend, portföy).
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. Bu kural bu verilerde hiç çalışmadı.
  Dönemlerin genel yönünü biliyorum (A: 2018 düşüş, 2019 ilk yarı yükseliş, Mart 2020; B: 2021 yükseliş, 2022
  düşüş, 2023 toparlanma); kural her iki yönde işlem açtığı için K6 (long ve short ayrı ayrı artı) önemli.
- **Strateji dosyası:** `python/strategies/rsi2_trend_pullback.py` sürüm 1.0 (sha256 8e9a7a4a8982).
  - Günlük mum. Trend: kapanış > 200 günlük basit ortalama ise sadece long, < ise sadece short.
  - Giriş: RSI(2) < 10 long, > 90 short; sinyal kapanışta, işlem sonraki açılışta.
  - Çıkış: long'da kapanış > 5 günlük basit ortalama, short'ta < (kapanışta; sonraki açılışta kapanır).
  - Stop: giriş sinyalinin kapanışından 3N (N: 20 günlük ortalama gerçek aralık), bir kez konur, taşınmaz.
  - RSI Wilder'in yöntemiyle, penceredeki bütün kapanışlarla (ilk ortalama ilk 2 değişimden; 2 günlükte
    başlangıcın etkisi her mumda yarıya iniyor, 200 mumda yok).
  - Parametreler: `trend_days` 200, `exit_days` 5, `rsi_days` 2, `rsi_low` 10, `rsi_high` 90, `atr_days` 20,
    `stop_n` 3. Komşuluk: `trend_days`, `exit_days`, `stop_n` ±%20 (6 komşu: 160 / 240, 4 / 6, 2,4 / 3,6). RSI
    eşikleri komşulukta yok (90'ın %20 üstü anlamsız).
  - Testler: `tests/rsi2TrendPullback.test.ts`, 2 test.
    - Rejimli rastgele yürüyüşte her işlem testin kendi modeliyle aynı (yön, giriş / çıkış zamanı, sebep, stop):
      bütün geçmiş, 260 mumluk pencere ve farklı ayar; her senaryoda long, short, stop ve sinyal çıkışı var.
    - 200 günden kısa veride giriş yok.
  - 5 bilerek bozma yakalandı: RSI yumuşatması farklı, trend ortalaması bir gün kayık, çıkış ortalaması 6 gün, ATR
    bir gün kayık, short eşiği yanlış.
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla. Ayar
  `{"strategy":"rsi2_trend_pullback.py","params":{},"interval":"1d","historyBars":210,
  "neighbors":"trend_days,exit_days,stop_n","positions":10}`.
  - **A:** `universe_2018_2020.json` + `--sizing=risk --risk-pct=1 --margin=isolated --leverage=2 --funding=fixed
    --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=48 --variants=1 --timeout-min=180`
    (EXP-029'un ayarı).
  - **B:** `EXP-025_hazirlik/universe.json` + `--price-source=futures --sizing=risk --risk-pct=1 --margin=isolated
    --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=24 --variants=1
    --timeout-min=180` (C'nin ayarı).
    **Düzeltme (B'nin hiçbir bloğu çalışmadan önce):** araç günlük mumda `--max-gap-hours=24`'ü reddetti (sınır en
    uzun periyottan uzun olmalı); B `--max-gap-hours=48` ile çalıştırıldı (bir günlük mum eksikse sembol kesilir).
    A'nın beş bloğu bu sırada bitmişti; B'nin sonucu görülmeden değişti.
  - Pencere 210 gün: araç çok sembolde stratejiyi pencere dolmadan çalıştırmıyor, yeni listelenen sembol 210 gün
    bekler. 2018'in ilk bloğu için gereken veri 2017-06'dan başlıyor; o tarihte verisi olmayan semboller (Binance
    2017-07'de açıldı) ancak 210 gün dolunca girer.
- **Kriterler ve karar:** serinin ortak kuralları, iki yönlü, A ve B'de ayrı ayrı `kriterler.py` (sha256
  f5a571f0462d).
  - İki veri setinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
  - İkisinde de K1-K9 → "Sağlam ama hedefin altında".
  - Birinde toplam ortalama R ≤ 0 ya da bileşik getiri ≤ 0 → "Kaldı, kapatılır".
  - Diğerleri "Kaldı".
- **Bilgi olarak (karar değil, önceden yazıldı):** turtle'a göre (A: EXP-029, B: C) günlük getiri, en büyük blok
  düşüşü, oran; 45 günlük pencere getirilerinin turtle'la korelasyonu; ortalama işlem süresi.
- **Yürütme sırası:**
  1. A'nın beş bloğu, sonra B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol: `_seri/portfoy_modeli.py` (sha256 8f593c0a4c7f; `rsi2` kuralı ve 1d desteği eklendi), A'da 2019-07
     → 12 ve B'de 2022; bütün işlemler.
  3. Kriterler, karar, gözlemler.
- **Sonuç:** maliyet ×1, her blok bir kez. Atlanan semboller kontrollerle aynı (B'de 2021 ve 2022'de 3, 2023'te 2).
  Likidasyon A'da 1 (2020H1), B'de 3 (2021). Ortalama işlem süresi 3,1-3,8 gün.

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 1'i geçti (K9).

  | Blok | Sembol | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş |
  |---|---|---|---|---|---|---|
  | 2018-01 → 06 | 5 | 12 (4 −0,03 / 8 −0,14) | −0,10 | 0,49 | −%1,2 | %2,9 |
  | 2018-07 → 12 | 12 | 61 (3 −0,36 / 58 +0,02) | +0,00 | 0,97 | −%0,3 | %10,2 |
  | 2019-01 → 06 | 19 | 140 (58 +0,07 / 82 −0,15) | −0,06 | 0,73 | −%5,8 | %14,0 |
  | 2019-07 → 12 | 41 | 173 (41 −0,27 / 132 +0,01) | −0,05 | 0,72 | −%10,7 | %15,5 |
  | 2020-01 → 06 | 50 | 257 (83 −0,01 / 174 −0,11) | −0,08 | 0,59 | −%18,9 | %27,4 |
  | **Toplam** | | **643 (189 −0,05 / 454 −0,06)** | **−0,06** | **0,70** | **bileşik −%32,9** | |

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 2'si geçti (K5, K9).

  | Blok | Sembol | İşlem (long / short, ort. R) | Ort. R | PF | Getiri | Düşüş |
  |---|---|---|---|---|---|---|
  | 2020-07 → 12 | 28 | 124 (96 +0,02 / 28 −0,18) | −0,02 | 0,82 | −%3,3 | %9,7 |
  | 2021 | 74 | 480 (286 −0,00 / 194 −0,06) | −0,02 | 0,82 | −%12,5 | %26,4 |
  | 2022 | 75 | 512 (77 −0,19 / 435 +0,06) | +0,02 | 1,14 | +%11,3 | %15,1 |
  | 2023 | 73 | 588 (246 +0,04 / 342 −0,05) | −0,01 | 0,88 | −%10,9 | %21,7 |
  | 2024-01 → 06-19 | 69 | 218 (157 −0,09 / 61 +0,16) | −0,02 | 0,82 | −%5,2 | %17,3 |
  | **Toplam** | | **1922 (862 −0,02 / 1060 +0,00)** | **−0,01** | **0,93** | **bileşik −%20,5** | |

  - Maliyetsiz de kenar küçük: ×1,5 maliyetle ort. R A'da −0,065, B'de −0,013; maliyet ×1 ile farkı ~0,005R.
  - Komşulardan `trend_days` 240 hiç işlem açmadı: pencere 210 gün, 240 günlük ortalama için yetmiyor. Kayıt hatası
    (pencere en büyük komşuya göre seçilmeliydi); karar değişmiyor, kalan beş komşunun hepsi PF < 1.
- **Önceden yazılan bilgi:** 45 günlük pencere getirilerinin turtle'la korelasyonu A'da −0,70 (20 pencere, EXP-029),
  B'de −0,01 (35 pencere, C). A'da turtle'ın kazandığı pencerelerde bu kural kaybediyor; ama kendisi eksi olduğu
  için birleşim turtle'ı iyileştirmez.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, kural `rsi2`, pencere 210): A 2019-07 → 12 (41 sembol, sabit fonlama): 173/173 işlem birebir (yön, zamanlar, sebep, giriş / çıkış, net); bitiş sermayesi iki tarafta da 902,41. B 2022 (75 sembol, geçmiş fonlama): 512/512 birebir; bitiş 1111,89. Model sürümü kayıttakinin (8f593c0a4c7f) devamı: aynı koşuda piyasa değerli sermaye eğrisi çıktısı ve turtle kanal günleri için ayar eklendi (sha256 18d6517dc019; `rsi2` kuralı değişmedi). Eğrinin en büyük düşüşü raporla aynı: A %15,52 / rapor %15,5, B %15,09 / %15,1. Araçta hata bulunmadı.
- **Gözlemler (karardan sonra, bilgi):**
  - Kriptoda günlük mumda 2 günlük aşırı düşüş / yükseliş trend içinde de geri dönmüyor: girişlerin ortalaması sıfır
    civarı, maliyetle eksi. Hisse endeksleri için yazılan kural burada çalışmıyor.
  - Haziran'daki kayıtsız RSI / pullback taramalarının sonucu ile uyumlu (aile kapalı sayılabilir).
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** Önceden yazılan kural: A'da toplam ortalama R ≤ 0 ve bileşik ≤ 0 (B'de
  de).
- **Rapor dosyaları:** `data/experiments/EXP_035_RSI2_geri_cekilme_spot_<blok>_20261203-1709` ve
  `EXP_035_RSI2_geri_cekilme_vadeli_<blok>_20261203-1710…1712` (`.md` ve `.json`). Çalıştırma kaydında 10 satır (B'nin
  reddedilen ilk denemesi rapor ve kayıt satırı yazmadı).
  - `rsi2_trend_pullback.py` ve `tests/rsi2TrendPullback.test.ts` (commit `c28e670`) bu sonuç commit'inde silindi;
    gerekirse o commit'ten geri getirilir. Ayar ve kriter çıktıları (`_seri/EXP-035/`) silindi.

### EXP-036 · Turtle üç hızda (10/5, 20/10, 55/20 günlük kanal) ayrı alt portföyler, sermaye üçe bölünmüş, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A'da 10 kriterden 8, B'de 6); taban kuralı tutmadı (oran A'da 1,21, B'de 1,09 kat). Ayar
  çalıştırmadan önce sabitlendi; tek değişiklik `stop_n` komşuları (aşağıda, B çalışmadan önce).
- **Tarih:** başlangıç ve bitiş 2026-12-03 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** farklı kanal uzunlukları farklı trendleri yakalar: 10 günlük kanal kısa salınımları, 55 günlük kanal
  uzun trendleri. Üç hızın 45 günlük pencere getirileri tam ilişkili değilse, eşit sermayeli birleşimin getiri /
  düşüş oranı tek başına 20/10'unkinden yüksek olur. Kaldıraç ve risk ayarı bu oranı değiştirmediği için serideki
  ölçü bu: hedef (günde %0,5, düşüş ≤ %35) için ~0,014 gerekiyor; turtle 20/10 A'da ~0,0052, B'de ~0,0031.
  - **Beklenti (önceden yazıldı):** hızlar arası pencere korelasyonu 0,5-0,8; oran 1,1-1,3 kat. Hedefe yetmez
    (A'da ~2,7, B'de ~4,5 kat gerekiyor); amaç sonraki denemeler için daha iyi bir taban bulmak.
  - Kaynak: Richard Dennis / William Eckhardt turtle kuralları (System 1: 20/10, System 2: 55/20; Curtis Faith,
    *Way of the Turtle*, 2007). 10/5 benim seçimim (20/10'un yarısı, simetrik). Bu verilerde ayarlanmadı.
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. 20/10 bu verilerde çalıştı (EXP-029, C);
  sonuçlarını biliyorum. 10/5 ve 55/20 bu verilerde çalışmadı. Dönemlerin genel yönünü biliyorum; turtle iki yönlü
  olduğu için K6 önemli.
- **Strateji:** `python/strategies/donchian_turtle_ls.py` (sha256 92ce583abfc7, EXP-023 paper testinin dosyası;
  değişmiyor), parametrelerle:
  - Hızlı: `entry_days` 10, `exit_days` 5, `atr_days` 20, `stop_n` 2. Pencere 150 mum (20/10 ile aynı).
  - Orta: 20/10, 20, 2. Yeni çalışmıyor: A'da EXP-029'un, B'de EXP-031 kontrolünün (C) raporları.
  - Yavaş: `entry_days` 55, `exit_days` 20, `atr_days` 20, `stop_n` 2. Pencere 400 mum: en büyük komşu (66 gün =
    396 mum + 1) sığsın diye (EXP-035'teki pencere hatası tekrar etmesin). Yeni listelenen sembol 400 mum (~67 gün)
    bekler; bu yavaş hızın kuralının parçası sayılır.
  - Komşuluk: `entry_days`, `exit_days`, `stop_n` ±%20 (hızlı: 8 / 12, 4 / 6, 1,6 / 2,4; yavaş: 44 / 66, 16 / 24,
    1,6 / 2,4).
  - **Düzeltme (B'nin hiçbir bloğu çalışmadan önce):** ilk ayarda parametreleri `{"entry_days", "exit_days",
    "atr_days": 20, "stop_n": 2}` olarak verdim. Araç komşu değerini parametrenin Python tipine göre üretiyor; `2`
    tam sayı sayıldı ve `stop_n` komşuları 1,6 / 2,4 yerine 1 / 3 oldu (EXP-029'da varsayılan 2.0 ondalıktı). Hızlı
    A'nın beş bloğu ve yavaş A'nın ilk üç bloğu bu ayarla çalıştı; hızlı A'nın kriter sonucunu gördüm (K8 kaldı,
    `exit_days` 6 komşusu yüzünden; `stop_n` komşuları geçti). Düzeltme: `atr_days` ve `stop_n` ayardan çıkarıldı
    (varsayılanları 20 ve 2.0, aynı değer). B bu ayarla çalışır; hızlı A ve yavaş A aynı ayarla bir kez daha
    çalıştırılır. Ana senaryo deterministik, değişen yalnızca `stop_n` komşuları; ilk koşuların raporları karar için
    kullanılmaz (çalıştırma kaydında satırları kalır).
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 e80318129f90), her blok bir kez, `--show-holdout`, komşulukla.
  Alt portföy başına 10 pozisyon, işlem başına alt sermayenin %1'i risk.
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + EXP-029'un ayarı (`--sizing=risk --risk-pct=1
    --margin=isolated --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=48 --variants=1 --timeout-min=180`).
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + C'nin ayarı (`--price-source=futures
    --sizing=risk --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2
    --capital=1000 --max-gap-hours=24 --variants=1 --timeout-min=180`).
- **Birleşim:** `_seri/kombine.py` (sha256 11cce2c840de).
  - Her bloğun başında sermaye üçe bölünür, blok sonunda yeniden eşitlenir. Birleşik blok getirisi = üç alt
    getirinin ortalaması.
  - Birleşik sermaye eğrisi = üç alt portföyün piyasa değerli eğrilerinin ortalaması. Eğriler bağımsız modelden
    (`_seri/portfoy_modeli.py`, sha256 18d6517dc019, kural `turtle`, `EGRI` ve `ENTRY_DAYS` / `EXIT_DAYS` ile; A
    `spot 48`, B `futures 24`; pencere 150 ya da 400). Model aynı koşuda bütün işlemleri raporla karşılaştırır:
    30 alt bloğun hepsinde elle kontrol.
  - Bir bloğun eğrisi modelde raporla birebir değilse (işlem ya da bitiş sermayesi farklı) o blok için birleşim
    yapılmaz; önce fark açıklanır.
- **Kriterler ve karar:** serinin kuralları, birleşime uyarlanmış hâliyle (`kombine.py`), A ve B'de ayrı ayrı.
  - K1 bütün alt portföylerin işlemleri birlikte; K2 para toplamları birlikte; K3 / K4 / K10 birleşik blok
    getirileri; K5 birleşik eğride 45 günlük pencereler (üç altta da uygun olanlar); K6 / K7 işlemler birlikte;
    K8 her alt portföyün kendi komşuluğu (`kriterler.py`, sha256 f5a571f0462d); K9 birleşik eğrinin blok düşüşü.
  - Serinin karar kuralı: ikisinde de 10/10 → "Hedefe ulaştı"; ikisinde de K1-K9 → "Sağlam ama hedefin altında";
    birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Taban kuralı (önceden yazıldı):** birleşik oran iki dönemde de orta hızın (20/10) oranının en az 1,2 katıysa
    sonraki deneylerde taban üç hızlı birleşim olur; değilse turtle 20/10 taban kalır.
- **Bilgi olarak (karar değil, önceden yazıldı):** her hızın kendi günlük getirisi, en büyük blok düşüşü ve oranı;
  hızlar arası 45 günlük pencere korelasyonu; eğri getirisi ile ortalama getiri farkı (≈ 0 olmalı).
- **Yürütme sırası:**
  1. Hızlı A, yavaş A, hızlı B, yavaş B; her blok bir kez.
  2. Model eğrileri ve elle kontrol: 30 alt blok (orta hızın 10 bloğu dahil).
  3. `kriterler.py` her alt portföy ve dönem için (K8); `kombine.py` A ve B; karar.
- **Sonuç:** maliyet ×1, her blok bir kez (A'nın iki hızı düzeltmeden sonra bir kez daha; aşağıda). Atlanan
  semboller kontrollerle aynı (B'de 2021 ve 2022'de 3, 2023'te 2). Likidasyon: A'da yavaşta 1; B'de hızlıda 1,
  ortada 1, yavaşta 3. İşlem: A hızlı 591 / orta 326 / yavaş 184; B 1304 / 752 / 448.

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 8'i geçti (K8 ve K10 kaldı; K8 hızlının `exit_days` 6 komşusu:
  net −80,7, PF 0,96).

  | Blok | Birleşik getiri | Birleşik düşüş | Hızlı | Orta (EXP-029) | Yavaş |
  |---|---|---|---|---|---|
  | 2018-01 → 06 | +%7,7 | %7,7 | +%17,0 | +%11,1 | −%5,1 |
  | 2018-07 → 12 | +%29,4 | %21,7 | +%34,6 | +%13,4 | +%40,1 |
  | 2019-01 → 06 | +%38,1 | %17,3 | +%41,6 | +%24,9 | +%48,0 |
  | 2019-07 → 12 | +%2,1 | %16,8 | −%18,3 | +%11,5 | +%13,2 |
  | 2020-01 → 06 | +%84,4 | %19,0 | +%44,1 | +%154,5 | +%54,7 |
  | **Günlük / en büyük blok düşüşü / oran** | **%0,141 / %21,7 / 0,0065** | | %0,106 / %24,9 / 0,0043 | %0,164 / %30,6 / 0,0054 | %0,136 / %25,2 / 0,0054 |

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 6'sı geçti (K4, K5, K9, K10 kaldı).

  | Blok | Birleşik getiri | Birleşik düşüş | Hızlı | Orta (C) | Yavaş |
  |---|---|---|---|---|---|
  | 2020-07 → 12 | +%50,0 | %30,5 | +%32,5 | +%41,2 | +%76,1 |
  | 2021 | +%236,0 | %44,2 | +%130,5 | +%109,1 | +%468,3 |
  | 2022 | −%7,4 | %28,7 | −%18,7 | +%4,1 | −%7,5 |
  | 2023 | +%117,7 | %36,3 | +%160,2 | +%118,3 | +%74,7 |
  | 2024-01 → 06-19 | −%16,5 | %31,5 | −%20,6 | −%8,2 | −%20,7 |
  | **Günlük / en büyük blok düşüşü / oran** | **%0,148 / %44,2 / 0,0033** | | %0,113 / %37,7 / 0,0030 | %0,125 / %41,1 / 0,0031 | %0,176 / %57,5 / 0,0031 |

  - Blok getirileri raporların `returnPct`'i (kayıttaki ölçü); düşüş birleşik eğriden. 2023 satırı için aşağıdaki
    araç hatasına bakın.
  - Kendi başına K1-K10: hızlı A 8/10, B 5/10; yavaş A 9/10 (K10 kaldı), B 7/10.
- **Önceden yazılan bilgi:** 45 günlük pencere korelasyonları A'da hızlı-orta 0,84, hızlı-yavaş 0,83, orta-yavaş
  0,90; B'de 0,85, 0,52, 0,57. Beklentinin (0,5-0,8) A'da üstünde, B'de içinde.
- **Araç hatası (sonuçtan sonra bulundu, düzeltildi):** birleşik eğrinin getirisi alt getirilerin ortalamasıyla
  aynı olmalıydı (kayıttaki iç kontrol); B 2023'te 21 puan farklı çıktı.
  - Sebep: portföy motoru sermaye noktasını mumun kapanışından 1 ms sonraya (sonraki mumun açılışı)
    damgalıyor, rapor aracı ise noktayı zamanına göre kesiyordu. Portföy raporlarında her bloğun son 4 saatlik
    mumu ve test sonu kapanışları bloğun dışında kalıyordu.
  - 2023'ün son mumunda TRB (üç hızda da long) sert yükselişten geri döndü; üç alt portföy o mumda ~200 USDT
    kaybetti. Raporlar 2023'ü hızlıda +%160,2 / orta +%118,3 / yavaş +%74,7 gösterdi; işlemlerin toplamı
    +%138,4 / +%96,7 / +%54,6. Diğer 27 alt blokta fark 1,5 puanın altında (A 2019H1 yavaşta −4,3, A 2020H1
    ortada +2,5).
  - Düzeltme `596dc7e` (`scripts/lib/experiment_report.cjs`, `portfolioEquity`): portföy noktaları 1 ms geri
    alınır, test sonu kapanışlarından sonraki sermaye sona eklenir. Birim testi ve gerçek motorla uçtan uca
    test (dönem sonu sermayesi = başlangıç + işlemlerin net toplamı); ikisi de hatayı bozunca yakalıyor.
  - Düzeltilmiş getirilerle (model eğrisinin son değeri): A birleşik günde %0,140, oran 0,0064, orta 0,0053
    (1,21 kat); B birleşik %0,141, oran 0,0032, orta 0,0029 (1,10 kat). Karar ve taban kuralının sonucu
    değişmiyor.
  - Serinin önceki sonuçları (EXP-028 → 035) eski ölçüyle; fark çoğu blokta 1 puanın altında, en büyüğü C'nin
    2023'ü (+%118,3 yerine +%96,7; B'de C'nin günlüğü %0,125 yerine %0,119). Hiçbir kararı değiştirmiyor (hepsi
    hedefin çok altında); bundan sonraki raporlar düzeltilmiş ölçüyle.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 18d6517dc019, kural `turtle`): 30 alt bloğun hepsinde
  işlemler birebir (yön, zamanlar, sebep, giriş / çıkış, net) ve bitiş sermayesi iki tarafta aynı. A'nın ilk
  koşusu ile düzeltmeden sonraki koşusunun ana senaryosu (işlemler, maliyet ×1 ve ×1,5) birebir aynı.
- **Gözlemler (karardan sonra, bilgi):**
  - A'da hızlar yüksek ilişkili olsa da en kötü blokları farklı (ortanın %30,6'lık düşüşü 2018H2'de, o blokta
    yavaş %13,8); birleşik düşüş %21,7'ye indi. B'de yavaş 2021'de %57,5 düştü; birleşim %44,2.
  - Çeşitlendirmenin getirisi beklenen aralıkta (1,1-1,2 kat). Hedef için A'da ~2,2, B'de ~4,2 kat daha
    gerekiyor; hız çeşitlemesi bu farkı kapatmıyor.
  - 55/20 tek başına A'da 9/10 (K10 hariç hepsi) ve B'de en yüksek günlük getiri (%0,176), ama B'deki düşüşü
    (%57,5) en büyük.
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0, ama
  K1-K9'u ikisi birden geçmedi (A'da K8; B'de K4, K5, K9). Taban kuralı (iki dönemde de ≥ 1,2 kat) B'de tutmadı;
  sonraki deneylerde taban turtle 20/10 kalır.
- **Rapor dosyaları:** `data/experiments/EXP_036_Turtle_hizli_10_5_spot_<blok>_20261203-1735/1736`,
  `EXP_036_Turtle_yavas_55_20_spot_<blok>_20261203-1736…1738`, `EXP_036_Turtle_hizli_10_5_vadeli_<blok>_20261203-1723…1727`,
  `EXP_036_Turtle_yavas_55_20_vadeli_<blok>_20261203-1727…1735` (`.md` ve `.json`). Çalıştırma kaydında 30 satır:
  20'si karar için, 10'u A'nın `stop_n` düzeltmesinden önceki ilk koşusu (raporları silindi).
  - Strateji dosyası değişmedi. Ayar, eğri ve kriter çıktıları (`_seri/EXP-036/`) silindi; `kombine.py` ve
    `portfoy_modeli.py` `_seri/`'de kalıyor.

### EXP-037 · Turtle + fonlama kalabalık filtresi, aynı anda en fazla 10 pozisyon, 4h, 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı, kapatıldı (10 kriterden 6; taban kuralı tutmadı: oran 1,10 kat). Ayar çalıştırmadan önce
  sabitlendi, değişiklik yok.
- **Tarih:** başlangıç 2026-12-03, bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** vadelide fonlama oranı bir yönün kalabalığını gösterir. Fonlama yüksekken (long'lar short'lara
  çok ödüyorken) gelen long kırılım, kaldıraçlı long'ların tasfiyesine açık; bu girişlerin ortalama R'si düşük
  ve büyük düşüşlerin (Mayıs 2021 çöküşü, kısa sıkışmaların geri dönüşü) payı yüksek. Bu girişleri almamak getiri
  / düşüş oranını yükseltir. Short tarafı simetrik (fonlama çok eksiyken short kırılım alınmaz).
  - **Beklenti (önceden yazıldı):** long girişlerin %10-25'i elenir, çoğu 2021'de; oran C'ye göre 0,9-1,3 kat.
    Yön belirsiz: güçlü trendlerde fonlama da yüksek olduğu için filtre en iyi işlemleri de atabilir.
  - Hedefe yetmesi beklenmiyor (B'de ~4,5 kat gerekiyor); turtle'a yeni bir bilgi kaynağı (fonlama) ekliyor.
- **Neden bu dönem ve sızıntı:** fonlama geçmişi yalnızca vadeli dönemde var (B: 2020-07 → 2024-06); A spot ve
  sabit fonlamalı, filtre orada çalışmaz. B'yi turtle'la defalarca kullandım (C, EXP-031 → 036).
  - **Önemli:** hipotez bu verideki gözlemlerden doğdu: EXP-036'da 2023'ün son mumunda TRB'nin sıkışma sonrası
    geri dönüşü ve Mayıs 2021 çöküşünden önce fonlamanın yüksek olduğunu genel olarak biliyorum. B bu fikirden
    bağımsız değil; geçse bile kanıt zayıf sayılır, ileriye dönük test gerekir.
- **Strateji dosyası:** `python/strategies/donchian_turtle_funding.py` sürüm 1.0 (sha256 68f9570848d7, commit
  `a19eb35`). `donchian_turtle_ls.py`'nin (EXP-023 paper testinin dosyası; değişmedi) kopyası, tek fark giriş
  filtresi.
  - Mumun fonlaması `fr`: mumun (açılış, kapanış] aralığındaki fonlama oranlarının toplamı (deney raporu
    `--funding=historical` ile ekler; `funding_carry.py` ile aynı okuma).
  - Yıllık oran: son `funding_days` gün (18 mum) `fr` ortalaması × yıldaki mum sayısı × 100. Long kırılım oran
    ≥ `funding_max_apr` ise alınmaz; short kırılım oran ≤ −`funding_max_apr` ise. Pencerede `fr`'si olmayan mum
    varsa filtre yok. Alınmayan kırılımdan sonra fiyat kanalın dışında kalıp filtre açılınca giriş olur.
  - Parametreler: turtle'ınkiler (20 / 10 / 20 / 2.0) ve `funding_days` 3, `funding_max_apr` 50 (Binance'in taban
    fonlaması yılda ~%11; %50 ~4,6 katı, 8 saatte ~%0,046). Eşik bu veride ayarlanmadı (yuvarlak sayı).
  - Komşuluk: `entry_days`, `exit_days`, `stop_n`, `funding_days`, `funding_max_apr` ±%20 (16 / 24, 8 / 12,
    1,6 / 2,4, 2 / 4 (tam sayı), 40 / 60); 10 komşu. Ayarda yalnızca boş `params` (varsayılanların tipi korunur;
    EXP-036'daki `stop_n` hatası tekrar etmesin).
  - Testler: `tests/turtleFunding.test.ts`, 3 test: fonlama verisi yokken işlemler `donchian_turtle_ls.py` ile
    birebir; fonlama rejimlerinde her işlem testin kendi modeliyle aynı ve filtre iki yönde ve eksik veride
    (filtresiz) çalışıyor; eşik sınırı. 4 bilerek bozma yakalandı (pencere bir mum kayık, short işareti, eksik
    veri 0 sayılır, yıllık çarpan günlük mumla).
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla, B'nin listeleri
  (`EXP-025_hazirlik/universe.json`, sha256 e93c64316fba) ve C'nin ayarı (`--price-source=futures --sizing=risk
  --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000
  --max-gap-hours=24 --variants=1 --timeout-min=180`), pencere 150 mum, 10 pozisyon.
  - **Kontrol C′:** turtle (`donchian_turtle_ls.py`, boş `params`), aynı ayar, düzeltilmiş araçla (`596dc7e`)
    yeniden. C'nin işlemleriyle birebir aynı olmalı; değişen yalnızca blok sonu ölçüsü. Karşılaştırma C′ ile.
- **Kriterler ve karar:** serinin kuralları (`_seri/kriterler.py`, sha256 f5a571f0462d), yalnız B.
  - K1-K9 geçerse "Sağlam ama hedefin altında (yalnız B)"; toplam ortalama R ≤ 0 ya da bileşik ≤ 0 ise "Kaldı,
    kapatılır"; diğerleri "Kaldı". K10 geçerse bile tek dönem ve yukarıdaki sızıntı yüzünden ileriye dönük teste
    gider, canlıya değil.
  - **Taban kuralı (önceden yazıldı):** oran (günlük bileşik / en büyük blok düşüşü) C′'nün en az 1,2 katıysa
    filtre vadeli tabana girer; değilse girmez.
- **Bilgi olarak (karar değil, önceden yazıldı):** C′'de olup filtrede olmayan girişlerin sayısı, yönü, bloğu ve
  ortalama R'si (filtrenin attığı işlemler); filtrede olup C′'de olmayan girişler (yer açılınca gelenler); blok
  getirileri ve düşüşleri C′ ile yan yana.
- **Yürütme sırası:**
  1. C′'nün beş bloğu, sonra filtrenin beş bloğu; her biri bir kez.
  2. Elle kontrol: `_seri/portfoy_modeli.py` (sha256 2d68ebb986bc; `turtle_funding` kuralı eklendi), filtrenin beş
     bloğunun hepsi, `futures 24 150 turtle_funding`; C′ için 2023 bloğu (`turtle`).
  3. Kriterler, karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Atlanan semboller C ile aynı (2021 ve 2022'de 3, 2023'te 2); likidasyon
  ikisinde de 1.
  - **C′ (düzeltilmiş araçla turtle):** işlemler C ile birebir (2020H2'de 91/91 karşılaştırıldı, 2023'te elle
    kontrol 176/176). 10 kriterden 7'si (K5, K9, K10 kaldı): 752 işlem, ort. R +0,33, PF 1,49, bileşik +%460,1,
    günde %0,119, en büyük blok düşüşü %41,1, oran 0,0029. Eski ölçüyle C günde %0,125 / oran 0,0031'di; fark
    2023'ün son mumu (+%118,3 → +%96,7) ve pencere sınırları (K5 14/35 → 16/35).
  - **Filtre:** 10 kriterden 6'sı (K4, K5, K9, K10 kaldı): 743 işlem, ort. R +0,33, PF 1,53, bileşik +%450,8,
    günde %0,118, en büyük blok düşüşü %37,1, oran 0,0032 (C′'nün 1,10 katı). K8'in 10 komşusu da geçti.

  | Blok | C′ getiri / düşüş | Filtre getiri / düşüş | Atılan giriş (long / short, ort. R) | Yerine gelen (ort. R) |
  |---|---|---|---|---|
  | 2020-07 → 12 | +%41,0 / %29,0 | +%45,1 / %29,3 | 13 (10 / 3, +0,16) | 13 (+0,43) |
  | 2021 | +%110,5 / %41,1 | +%143,1 / %33,1 | 56 (48 / 8, +0,48) | 50 (+0,80) |
  | 2022 | +%4,4 / %31,7 | −%5,8 / %30,9 | 12 (3 / 9, +0,69) | 11 (−0,17) |
  | 2023 | +%96,7 / %37,1 | +%102,0 / %37,1 | 3 (2 / 1, +3,25) | 3 (+4,56) |
  | 2024-01 → 06-19 | −%8,1 / %26,2 | −%17,9 / %25,5 | 19 (14 / 5, +0,48) | 17 (−0,29) |

- **Önceden yazılan bilgi:** filtre C′'nün 103 girişini attı: 77 long (C′'nün long girişlerinin %17,3'ü; beklenen
  %10-25 aralığında), 26 short. Atılan long'ların ortalaması **+0,75R** (C′'nün long ortalaması +0,52R), atılan
  short'ların −0,04R. Boşalan yerlere 94 başka giriş geldi (ort. +0,56R).
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 2d68ebb986bc, kural `turtle_funding`): beş bloğun hepsinde
  işlemler birebir (91, 191, 180, 176, 105; toplam 743) ve bitiş sermayesi iki tarafta aynı. C′ 2023 (`turtle`)
  176/176. Düzeltilmiş araçta raporun 2023 getirisi (+%101,98) modelin bitiş sermayesiyle (2019,77) aynı.
- **Gözlemler (karardan sonra, bilgi):**
  - Hipotezin mekanizması tutmadı: fonlama yüksekken gelen long kırılımlar ortalamadan **iyi** (+0,75R). Güçlü
    trendlerde fonlama da yüksek; kalabalık, tasfiyeden önce uzun süre kazandırıyor.
  - 2021'deki iyileşme (getiri +%110 → +%143, düşüş %41 → %33) atılan işlemlerin kötü olmasından değil, boşalan
    yerlere gelen işlemlerin o yıl daha iyi çıkmasından (+0,80R); 2022 ve 2024H1'de aynı yer değişimi kaybettirdi.
    Yani fark yer sırasının şansı, filtrenin kenarı değil.
  - Hipotez bu verideki olaylardan doğduğu halde geçmedi; fonlama ailesi turtle'a giriş filtresi olarak kapanır.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** Önceden yazılan kural: toplam ortalama R > 0 ve bileşik > 0, ama
  K1-K9'u geçmedi (K4, K5, K9) → "Kaldı". Taban kuralı (≥ 1,2 kat) tutmadı (1,10); mekanizma tersine çıktığı için
  ailesiyle kapatıldı.
- **Rapor dosyaları:** `data/experiments/EXP_037_Kontrol_turtle_vadeli_<blok>_20261203-2036…2041` ve
  `EXP_037_Turtle_fonlama_filtresi_vadeli_<blok>_20261203-2041…2048` (`.md` ve `.json`). Çalıştırma kaydında 10
  satır.
  - `donchian_turtle_funding.py` ve `tests/turtleFunding.test.ts` (commit `a19eb35`) bu sonuç commit'inde silindi;
    gerekirse o commit'ten geri getirilir. Ayar ve kriter çıktıları (`_seri/EXP-037/`) silindi. Bundan sonraki
    vadeli karşılaştırmalarda kontrol C′ (düzeltilmiş ölçü): günde %0,119, oran 0,0029.

### EXP-038 · Turtle günlük mumda, aynı anda en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A'da 10 kriterden 8, B'de 6); taban kuralı tutmadı (oran A'da 0,62, B'de 1,09 kat). Ayar
  çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** turtle kuralları günlük mum için yazıldı (Curtis Faith, *Way of the Turtle*; System 1: 20 günlük
  kırılım, 10 günlük ters kanalda çıkış, stop 2N). Serideki turtle 4 saatlik mumda çalışıyor: kırılım ve stop gün
  içinde, günde 6 kez bakılıyor. Gün içi fitiller sahte kırılım ve erken stop üretir; günlük kapanış bu gürültüyü
  süzer, işlem ve maliyet azalır. Beklenti: işlem sayısı 4h'nin ~%50-70'i, ortalama R biraz yüksek, oran 0,9-1,3
  kat. Hedefe yetmesi beklenmiyor (A'da ~2,7, B'de ~4,8 kat gerekiyor).
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. 4h turtle'ın bu verilerdeki sonuçlarını
  biliyorum; günlük mumda turtle bu verilerde çalışmadı.
- **Strateji:** `python/strategies/donchian_turtle_ls.py` (sha256 92ce583abfc7; değişmiyor), boş `params`
  (20 / 10 / 20 / 2.0). Dosya günleri mum sayısına periyottan çeviriyor: 1d'de 1 mum = 1 gün, N klasik 20 günlük
  ATR. Komşuluk `entry_days`, `exit_days`, `stop_n` ±%20 (16 / 24, 8 / 12, 1,6 / 2,4).
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla, 10 pozisyon, `1d`,
  pencere 30 mum (en büyük komşu 24 gün + 1 mum ister; yeni listelenen sembol 30 gün bekler, 4h'de 25 gündü).
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + EXP-029'un ayarı (`--sizing=risk --risk-pct=1
    --margin=isolated --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=48 --variants=1 --timeout-min=180`).
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + C'nin ayarı, tek fark `--max-gap-hours=48`
    (araç günlük mumda 24'ü reddeder; EXP-035'teki gibi): `--price-source=futures --sizing=risk --risk-pct=1
    --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000 --variants=1
    --timeout-min=180`.
  - **Kontroller (düzeltilmiş araçla, 4h):** A′ = EXP-029'un aynısı yeniden (`donchian_turtle_ls.py`, 4h, pencere
    150, aynı ayar); B: C′ (EXP-037'de yeniden çalıştı; günde %0,119, en büyük blok düşüşü %41,1, oran 0,0029).
- **Kriterler ve karar:** serinin kuralları, iki yönlü, A ve B'de ayrı ayrı (`_seri/kriterler.py`, sha256
  f5a571f0462d).
  - İkisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); ikisinde de K1-K9 → "Sağlam
    ama hedefin altında"; birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Taban kuralı (önceden yazıldı):** oran (günlük bileşik / en büyük blok düşüşü) iki dönemde de kontrolün
    (A′, C′) en az 1,2 katıysa sonraki deneylerde taban günlük turtle olur; değilse 4h turtle kalır.
- **Bilgi olarak (karar değil, önceden yazıldı):** işlem sayısı, ortalama R, ortalama işlem süresi, stop ile
  çıkan işlemlerin payı ve maliyetin (komisyon + kayma + fonlama) net kâra oranı, 4h kontrolle yan yana; 45 günlük
  pencere getirilerinin 4h kontrolle korelasyonu.
- **Yürütme sırası:**
  1. A′'nün beş bloğu, günlük A'nın beş bloğu, günlük B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol: `_seri/portfoy_modeli.py` (sha256 895f8843af38; periyoda göre günde mum sayısı eklendi, 4h'de
     davranış aynı), günlük blokların hepsi (`spot 48 30 turtle`, `futures 48 30 turtle`); A′ için 2019-07 → 12.
  3. Kriterler, karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Atlanan semboller 4h ile aynı (B'de 2021 ve 2022'de 3, 2023'te 2).

  **A: 2018-01 → 2020-06, spot.** Günlük 10 kriterden 8'i (K5 10/20 ve K10 kaldı); A′ (4h, düzeltilmiş araç) 9/10.

  | Blok | Günlük: işlem, ort. R, PF, getiri, düşüş | 4h A′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2018-01 → 06 | 23, +0,33, 2,01, +%7,5, %11,3 | 28, +0,38, 2,30, +%10,7, %10,7 |
  | 2018-07 → 12 | 66, +0,26, 1,25, +%9,6, %29,8 | 78, +0,33, 1,29, +%13,3, %30,6 |
  | 2019-01 → 06 | 68, +0,12, 1,17, +%5,7, %19,9 | 73, +0,38, 1,70, +%23,4, %22,7 |
  | 2019-07 → 12 | 65, +0,08, 1,11, +%3,7, %19,5 | 83, +0,15, 1,28, +%11,5, %17,4 |
  | 2020-01 → 06 | 52, +1,42, 5,75, +%88,9, %23,1 | 64, +1,87, 6,25, +%157,0, %22,7 |
  | **Toplam** | **274, +0,41, 1,87, bileşik +%144,1; günde %0,098, oran 0,0033** | **326, +0,60, 2,36, +%343,5; günde %0,164, oran 0,0053** |

  **B: 2020-07 → 2024-06, vadeli.** Günlük 10 kriterden 6'sı (K4, K5, K9, K10 kaldı); C′ 7/10.

  | Blok | Günlük: işlem, ort. R, PF, getiri, düşüş | 4h C′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2020-07 → 12 | 73, +0,73, 2,27, +%54,4, %29,6 | 91, +0,44, 1,84, +%41,0, %29,0 |
  | 2021 | 152, +0,73, 1,82, +%119,4, %28,1 | 197, +0,57, 1,55, +%110,5, %41,1 |
  | 2022 | 161, −0,05, 0,85, −%12,0, %35,0 | 181, +0,05, 1,05, +%4,4, %31,7 |
  | 2023 | 136, +0,96, 2,73, +%163,9, %34,1 | 176, +0,53, 1,82, +%96,7, %37,1 |
  | 2024-01 → 06-19 | 103, −0,28, 0,50, −%26,4, %38,4 | 107, −0,04, 0,85, −%8,1, %26,2 |
  | **Toplam** | **625, +0,41, 1,72, bileşik +%479,1; günde %0,121, oran 0,0032** | **752, +0,33, 1,49, +%460,1; günde %0,119, oran 0,0029** |

- **Önceden yazılan bilgi:**
  - İşlem sayısı 4h'nin %84'ü (A) ve %83'ü (B); beklenen %50-70'ten fazla. Ortalama işlem süresi 22,9 / 21,0 gün
    (4h: 20,4 / 18,3). Stop (ve likidasyon) ile çıkan işlem payı %41 / %43 (4h: %35 / %39): günlük mumda stop daha
    sık, beklenenin tersi.
  - Maliyet (komisyon + fonlama) net kârın %7'si (A) ve %24'ü (B); 4h'de %5 ve %29.
  - 45 günlük pencere getirilerinin 4h kontrolle korelasyonu A'da 0,96, B'de 0,95: aynı strateji, farklı örnekleme.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 895f8843af38, kural `turtle`): günlük blokların hepsinde
  işlemler birebir (A 274/274, B 625/625) ve bitiş sermayesi aynı. A′ 2019-07 → 12 (4h) 83/83.
- **Gözlemler (karardan sonra, bilgi):**
  - İki dönemde ters yönde: A'da günlük mum ortalama R'yi düşürdü (+0,60 → +0,41), B'de yükseltti (+0,33 →
    +0,41). B'de 2021'in düşüşü %41'den %28'e indi ama 2024H1 %38'e çıktı (K9 kaldı).
  - Fark örnekleme kaynaklı ve dönemden döneme işaret değiştiriyor; sistematik bir kenar görünmüyor.
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0, ama
  K1-K9'u ikisi birden geçmedi (A'da K5; B'de K4, K5, K9). Taban kuralı iki dönemde de tutmadı (0,62 ve 1,09 kat);
  taban 4h turtle kalır.
- **Rapor dosyaları:** `data/experiments/EXP_038_Kontrol_turtle_4h_spot_<blok>_20261203-2108/2109`,
  `EXP_038_Turtle_gunluk_spot_<blok>_20261203-2109`, `EXP_038_Turtle_gunluk_vadeli_<blok>_20261203-2109/2110`
  (`.md` ve `.json`; dosya adındaki zaman UTC). Çalıştırma kaydında 15 satır. Strateji dosyası değişmedi; ayar ve
  kriter çıktıları (`_seri/EXP-038/`) silindi. Bundan sonraki spot karşılaştırmalarında kontrol A′ (düzeltilmiş
  ölçü): günde %0,164, oran 0,0053.

### EXP-039 · Turtle + hacim teyidi, aynı anda en fazla 10 pozisyon, 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A'da da B'de de 10 kriterden 7); taban kuralı tutmadı (oran A'da 0,74, B'de 1,38 kat). Ayar
  çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** gerçek kırılımın arkasında yeni para olur: fiyat kanalı yüksek hacimle kırarsa trend sürer, düşük
  hacimli kırılım daha çok sahte kırılım ya da stop avıdır ve geri döner. Teknik analizin eski kuralı (kırılım hacimle
  teyit edilmeli). Filtre sahte kırılımları atarsa ortalama R yükselir, işlem ve düşüş azalır. Beklenti: işlem sayısı
  kontrolün %40-60'ı, ortalama R yüksek, oran 0,9-1,3 kat. Risk: trend takibinde kazancı birkaç büyük işlem taşır;
  EXP-037'de giriş filtresi tam bu işlemleri attı. Hedefe yetmesi beklenmiyor (A'da ~2,7, B'de ~4,8 kat gerekiyor).
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. Turtle'ın bu verilerdeki sonuçlarını
  biliyorum; hacim filtresi bu verilerde hiç çalışmadı, hacim istatistiklerine bakmadım. Eşik 1,5 ve 20 gün önceden
  seçildi (yaygın varsayılan), ayar aranmadı.
- **Strateji:** `python/strategies/donchian_turtle_volume.py` (sha256 10e5639cc53f; d75d7fc), boş `params`
  (20 / 10 / 20 / 2.0, `volume_days` 20, `volume_mult` 1.5). Turtle kuralı aynen; tek fark: kırılım mumunda son
  günün hacmi (kırılım mumu dahil son 6 mum = 24 saat, `v`, baz varlık hacmi) önceki 20 günün (120 mum) ortalama
  günlük hacminin en az 1,5 katı değilse giriş yok. Çıkış, stop, N aynı. A'da spot hacmi, B'de vadeli hacmi
  (`--price-source=futures`). Komşuluk `entry_days`, `exit_days`, `stop_n`, `volume_days`, `volume_mult` ±%20
  (16 / 24, 8 / 12, 1,6 / 2,4, 16 / 24, 1,2 / 1,8): 10 komşu (`neighborCount` 10).
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla, 10 pozisyon, `4h`,
  pencere 150 mum (kontrollerle aynı; `volume_days` 24 komşusu 25 × 6 = 150 mum ister, sığıyor).
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + EXP-029'un ayarı (`--sizing=risk --risk-pct=1
    --margin=isolated --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=48 --variants=1 --timeout-min=180`).
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + C'nin ayarı (`--price-source=futures
    --sizing=risk --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2
    --capital=1000 --max-gap-hours=24 --variants=1 --timeout-min=180`).
  - **Kontroller (düzeltilmiş araç, yeniden çalışmıyor):** A′ (EXP-038 raporları: günde %0,164, en büyük blok
    düşüşü %30,6, oran 0,0053) ve C′ (EXP-037 raporları: %0,119 / %41,1 / 0,0029). Ayar ve pencere aynı; fark
    sadece filtre.
- **Kriterler ve karar:** serinin kuralları, iki yönlü, A ve B'de ayrı ayrı (`_seri/kriterler.py`, sha256
  f5a571f0462d).
  - İkisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); ikisinde de K1-K9 → "Sağlam
    ama hedefin altında"; birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Taban kuralı (önceden yazıldı):** oran (günlük bileşik / en büyük blok düşüşü) iki dönemde de kontrolün
    (A′, C′) en az 1,2 katıysa sonraki deneylerde taban hacim teyitli turtle olur; değilse düz turtle kalır.
- **Bilgi olarak (karar değil, önceden yazıldı):** işlemler kontrolle sembol, yön ve giriş zamanından eşlenir:
  kontrolün filtrede olmayan işlemlerinin payı ve ortalama R'si (atılanlar), filtrede olup kontrolde olmayanların
  sayısı ve ortalama R'si (boşalan yere girenler), ortak işlemlerin ortalama R'si. Beklenti doğruysa atılanların
  ortalama R'si kontrolün ortalamasından düşük olmalı.
- **Yürütme sırası:**
  1. A'nın beş bloğu, B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol: `_seri/portfoy_modeli.py` (sha256 7ce905ae599b; `turtle_volume` kuralı ve mum hacmi eklendi,
     diğer kurallarda davranış aynı), blokların hepsi (`spot 48 150 turtle_volume`, `futures 24 150 turtle_volume`).
  3. Kriterler, karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Semboller ve atlananlar kontrollerle aynı.

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 7'si (K4, K5, K10 kaldı); A′ 9/10.

  | Blok | Hacim teyitli: işlem, ort. R, PF, getiri, düşüş | 4h A′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2018-01 → 06 | 21, −0,16, 0,69, −%3,3, %8,9 | 28, +0,38, 2,30, +%10,7, %10,7 |
  | 2018-07 → 12 | 42, +0,82, 2,34, +%27,8, %12,3 | 78, +0,33, 1,29, +%13,3, %30,6 |
  | 2019-01 → 06 | 53, +0,80, 2,85, +%42,9, %21,6 | 73, +0,38, 1,70, +%23,4, %22,7 |
  | 2019-07 → 12 | 93, −0,27, 0,50, −%22,3, %29,6 | 83, +0,15, 1,28, +%11,5, %17,4 |
  | 2020-01 → 06 | 59, +1,55, 4,93, +%111,9, %24,8 | 64, +1,87, 6,25, +%157,0, %22,7 |
  | **Toplam** | **268, +0,52, 2,22, bileşik +%190,5; günde %0,117, oran 0,0040** | **326, +0,60, 2,36, +%343,5; günde %0,164, oran 0,0053** |

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 7'si (K5, K9, K10 kaldı); C′ 7/10.

  | Blok | Hacim teyitli: işlem, ort. R, PF, getiri, düşüş | 4h C′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2020-07 → 12 | 82, +0,51, 1,95, +%39,7, %33,0 | 91, +0,44, 1,84, +%41,0, %29,0 |
  | 2021 | 177, +1,26, 1,93, +%243,4, %35,0 | 197, +0,57, 1,55, +%110,5, %41,1 |
  | 2022 | 176, +0,02, 1,00, +%0,4, %27,5 | 181, +0,05, 1,05, +%4,4, %31,7 |
  | 2023 | 162, +0,53, 1,81, +%93,2, %37,2 | 176, +0,53, 1,82, +%96,7, %37,1 |
  | 2024-01 → 06-19 | 102, −0,03, 0,87, −%6,7, %31,7 | 107, −0,04, 0,85, −%8,1, %26,2 |
  | **Toplam** | **699, +0,50, 1,67, bileşik +%767,2; günde %0,149, oran 0,0040** | **752, +0,33, 1,49, +%460,1; günde %0,119, oran 0,0029** |

- **Önceden yazılan bilgi** (kontrolle sembol, yön ve giriş zamanından eşleme):
  - A: kontrolün 326 işleminden 241'i (%74) filtrede yok; atılanların ort. R'si +0,46 (kontrol +0,60; long +0,61,
    short +0,36). Boşalan yere 183 yeni işlem girdi, ort. +0,30R; ortak 85 işlem filtrede +1,00R.
  - B: 752 işlemden 498'i (%66) filtrede yok; atılanlar ort. +0,19R (kontrol +0,33; long +0,31, short +0,07).
    445 yeni işlem, ort. +0,44R; ortak 254 işlem +0,61R.
  - İki dönemde de atılanlar kontrolün ortalamasından düşük (hipotezin yönü), ama yerine girenler A'da daha kötü,
    B'de daha iyi. Kontrolün en iyi 10 işleminden filtrede kalan: A'da 7, B'de 5.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 7ce905ae599b, kural `turtle_volume`): blokların hepsinde
  işlemler birebir ve bitiş sermayesi aynı (A 268/268, B 699/699; B'nin son blokları kontrol sürerken EXP-040 için genişletilen dosyayla çalıştı: sha256 dcbb7d6e00e9, `DD_STEP` verilmeyince davranış aynı, A 2018-07 → 12 bu dosyayla yeniden 42/42).
- **Gözlemler (karardan sonra, bilgi):**
  - "Atılan" işlemlerin bir kısmı aslında gecikmiş giriş: filtre kırılımı reddedince fiyat kanalın dışında kalırsa
    sonraki mumlarda hacim gelince giriliyor. Yeni girenlerden 10 gün içinde aynı sembol ve yönde atılan bir
    kırılımı izleyenler A'da 53 (+0,41R), B'de 78 (+0,30R).
  - B'deki iyileşmenin tamamı 2021'den (+%243 / +%110); 2021 çıkınca bileşik filtrede +%153, C′'de +%166.
    Diğer dört blok iki tarafta neredeyse aynı. A'da 2019H2 (−%22 / +%12) ve 2020H1 (+%112 / +%157) aleyhte.
  - İki dönemde oran aynı yere geldi (0,0040): filtre dönemden döneme işaret değiştiren bir yer değişimi
    üretiyor, sistematik kenar görünmüyor (EXP-038'deki gibi).
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0, ama
  K1-K9'u ikisi birden geçmedi (A'da K4, K5; B'de K5, K9). Taban kuralı A'da tutmadı (0,74 kat); taban düz turtle
  kalır.
- **Rapor dosyaları:** `data/experiments/Turtle_hacim_teyidi_spot_<blok>_20261203-2127…2129` ve
  `Turtle_hacim_teyidi_vadeli_<blok>_20261203-2128…2134` (`.md` ve `.json`; dosya adında deney numarası yok, ad
  ayarına yazılmamış; zaman UTC). Çalıştırma kaydında 10 satır. Strateji dosyası ve testi kaldırıldı (git
  geçmişinde: d75d7fc); ayar ve kriter çıktıları (`_seri/EXP-039/`) silindi.

### EXP-040 · Turtle + düşüşte risk azaltma (turtle'ın para yönetimi kuralı), 10 pozisyon, 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A'da 10 kriterden 8, B'de 7); taban kuralı tutmadı (oran A'da 1,04, B'de 0,95 kat). Ayar
  çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** turtle kurallarının para yönetimi kısmı seride hiç uygulanmadı: turtle'lar hesap her %10 düştüğünde
  işlem büyüklüğünün hesaplandığı sermayeyi %20 küçültürdü (Curtis Faith, *Way of the Turtle*). Trend takibinde
  kayıplar kümelenir (yatay piyasa dönemleri); düşüş derinleştikçe riski azaltmak düşüşün devamını sığlaştırır,
  toparlanma biraz yavaşlar. Giriş ve çıkışlar değişmez, sadece büyüklük: işlemler kontrolle neredeyse aynı olmalı.
  Beklenti: en büyük blok düşüşü kontrolün ~%75-85'i, günlük bileşik ~%85-95'i, oran 1,0-1,25 kat. Hedefe yetmesi
  beklenmiyor.
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. Turtle'ın bu verilerdeki düşüş yollarını
  biliyorum (blok düşüşleri A′'de %10-31, C′'de %26-41); kuralın %10 / %20 değerleri kitaptan, ayar aranmadı.
- **Kural (motor seçeneği, `9215352`):** `--dd-step-pct=10 --dd-cut-pct=20`. Giriş kararının verildiği mumun
  kapanışında portföyün piyasa değerli sermayesi (açık pozisyonların gerçekleşmemiş kâr / zararı dahil) o ana kadarki
  zirvesinin (blok başı 1000 dahil) d puan altındaysa işlem riski %1 × max(0, 1 − ⌊d / 10⌋ × 0,2): %10'a kadar ×1,
  %10-20 ×0,8, %20-30 ×0,6, %30-40 ×0,4, %40-50 ×0,2, %50 ve üstü giriş yok. Kitaptaki kural sermayeyi
  küçültüyor (%10 düşüşte risk mevcut sermayenin ~%0,89'u); burada risk doğrudan çarpılıyor (%0,8), biraz daha sert.
  Zirve her blokta sıfırlanıyor (blok başında 1000); canlıda zirve taşınırdı.
- **Strateji:** `python/strategies/donchian_turtle_ls.py` (sha256 92ce583abfc7; değişmiyor), boş `params`. Komşuluk
  `entry_days`, `exit_days`, `stop_n` ±%20 (komşular da ölçekle); 6 komşu (`neighborCount` 6).
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla, 10 pozisyon, `4h`, pencere
  150 mum. Ayarlar A′ ve C′ ile aynı, üstüne `--dd-step-pct=10 --dd-cut-pct=20`.
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + `--sizing=risk --risk-pct=1 --margin=isolated
    --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=48
    --variants=1 --timeout-min=180`.
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + `--price-source=futures --sizing=risk
    --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=24 --variants=1 --timeout-min=180`.
  - **Kontroller (yeniden çalışmıyor):** A′ (EXP-038 raporları: günde %0,164, en büyük blok düşüşü %30,6, oran
    0,0053) ve C′ (EXP-037 raporları: %0,119 / %41,1 / 0,0029).
- **Kriterler ve karar:** serinin kuralları, iki yönlü, A ve B'de ayrı ayrı (`_seri/kriterler.py`, sha256
  f5a571f0462d).
  - İkisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); ikisinde de K1-K9 → "Sağlam
    ama hedefin altında"; birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Taban kuralı (önceden yazıldı):** oran iki dönemde de kontrolün (A′, C′) en az 1,2 katıysa düşüş ölçeği
    sonraki deneylerin varsayılan büyüklük kuralı olur; değilse kapalı kalır.
- **Bilgi olarak (karar değil, önceden yazıldı):** işlemlerin kontrolle (sembol, yön, giriş ve çıkış zamanı) aynı
  olan payı; blok blok en büyük düşüş ve getiri kontrolle yan yana; ölçek kademelerine göre giriş sayısı ve bu
  girişlerin ortalama R'si (modelden).
- **Yürütme sırası:**
  1. A'nın beş bloğu, B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol: `_seri/portfoy_modeli.py` (sha256 a6a4054a945f; `DD_STEP` / `DD_CUT` eklendi, verilmezse
     davranış aynı), blokların hepsi (`DD_STEP=10 DD_CUT=20`, `spot 48 150 turtle`, `futures 24 150 turtle`).
  3. Kriterler, karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Semboller ve atlananlar kontrollerle aynı.

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 8'i (K5 11/20 ve K10 kaldı); A′ 9/10.

  | Blok | Ölçekli: işlem, ort. R, PF, getiri, düşüş | 4h A′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2018-01 → 06 | 28, +0,38, 2,29, +%10,7, %10,7 | 28, +0,38, 2,30, +%10,7, %10,7 |
  | 2018-07 → 12 | 78, +0,33, 1,18, +%7,1, %25,9 | 78, +0,33, 1,29, +%13,3, %30,6 |
  | 2019-01 → 06 | 73, +0,38, 1,80, +%23,3, %22,0 | 73, +0,38, 1,70, +%23,4, %22,7 |
  | 2019-07 → 12 | 83, +0,15, 1,23, +%9,0, %16,2 | 83, +0,15, 1,28, +%11,5, %17,4 |
  | 2020-01 → 06 | 64, +1,87, 5,90, +%134,9, %22,2 | 64, +1,87, 6,25, +%157,0, %22,7 |
  | **Toplam** | **326, +0,60, 2,30, bileşik +%274,2; günde %0,145, oran 0,0056** | **326, +0,60, 2,36, +%343,5; günde %0,164, oran 0,0053** |

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 7'si (K5 14/35, K9 ve K10 kaldı); C′ 7/10.

  | Blok | Ölçekli: işlem, ort. R, PF, getiri, düşüş | 4h C′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2020-07 → 12 | 91, +0,44, 1,97, +%34,7, %25,6 | 91, +0,44, 1,84, +%41,0, %29,0 |
  | 2021 | 197, +0,57, 2,02, +%106,8, %36,7 | 197, +0,57, 1,55, +%110,5, %41,1 |
  | 2022 | 181, +0,05, 1,02, +%1,3, %26,3 | 181, +0,05, 1,05, +%4,4, %31,7 |
  | 2023 | 176, +0,53, 1,86, +%74,3, %30,9 | 176, +0,53, 1,82, +%96,7, %37,1 |
  | 2024-01 → 06-19 | 107, −0,04, 0,74, −%11,9, %23,8 | 107, −0,04, 0,85, −%8,1, %26,2 |
  | **Toplam** | **752, +0,33, 1,60, bileşik +%333,7; günde %0,101, oran 0,0028** | **752, +0,33, 1,49, +%460,1; günde %0,119, oran 0,0029** |

- **Önceden yazılan bilgi:**
  - İşlemler (sembol, yön, giriş ve çıkış zamanı) kontrolle birebir aynı: A 326/326, B 752/752; ort. R de aynı.
    Fark sadece büyüklükte (PF dolar ağırlıklı olduğu için değişiyor).
  - En büyük blok düşüşü kontrolün %85'i (A) ve %89'u (B); günlük bileşik %89'u ve %85'i. Beklenti düşüş
    %75-85, getiri %85-95 idi: A beklentinin sınırında, B'de düşüş beklenenden az azaldı.
  - Ölçek kademelerine göre giriş sayısı ve ortalama R (modelden; blok başına yuvarlanmış değerlerden, yaklaşık):
    A'da ×1 196 işlem (~+0,47R), ×0,8 95 (~+0,64R), ×0,6 35 (~+1,25R); B'de ×1 174 (~+0,86R), ×0,8 225
    (~+0,07R), ×0,6 234 (~+0,28R), ×0,4 119 (~+0,14R).
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 a6a4054a945f, `DD_STEP=10 DD_CUT=20`, kural `turtle`):
  blokların hepsinde işlemler birebir ve bitiş sermayesi aynı (A 326/326, B 752/752).
- **Gözlemler (karardan sonra, bilgi):**
  - Küçültülmüş riskle girilen işlemlerin ortalama R'si A'da ×1'dekilerden yüksek, B'de düşük: kümelenen
    kayıplardan sonra gelen işlemlerin daha kötü olduğu dönemden döneme değişiyor. B'de girişlerin %77'si küçültülmüş
    riskle (2021'de 197 işlemin 119'u ×0,4): düşüş uzun sürünce ölçek zirveye dönmeden toparlanma işlemleri de küçük
    kalıyor. Net etki kaldıraç azaltmaya yakın: düşüş ve getiri birlikte iniyor.
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0, ama
  K1-K9'u ikisi birden geçmedi (A'da K5; B'de K5, K9). Taban kuralı tutmadı (1,04 ve 0,95 kat); düşüş ölçeği
  varsayılan olarak kapalı kalır (motor seçeneği duruyor).
- **Rapor dosyaları:** `data/experiments/EXP_040_Turtle_dusus_olcegi_spot_<blok>_20261203-2154…2155` ve
  `EXP_040_Turtle_dusus_olcegi_vadeli_<blok>_20261203-2154…2159` (`.md` ve `.json`; zaman UTC). Çalıştırma
  kaydında 10 satır. Strateji dosyası değişmedi; ayar ve kriter çıktıları (`_seri/EXP-040/`) silindi.

### EXP-041 · Turtle + yön sınırı (aynı yönde en fazla 6 pozisyon), 10 pozisyon, 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A'da 10 kriterden 9, B'de 5); taban kuralı tutmadı (oran iki dönemde de 0,96 kat). Ayar
  çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** turtle'ların ikinci para yönetimi kuralı birim sınırları: yakın ilişkili piyasalarda en fazla 6
  birim, bir yönde en fazla 12 (Curtis Faith, *Way of the Turtle*). Kriptoda altcoinlerin hepsi BTC ile birlikte
  hareket ediyor; aynı yönde 10 pozisyon fiilen tek büyük bahis, piyasa dönünce stoplar birlikte patlıyor (seri
  boyunca en büyük blok düşüşleri böyle). Her sembol bir birim, hepsi yakın ilişkili sayılır: aynı yönde en fazla
  6 pozisyon. Kalan yerler yalnız ters yöne gidebilir. Beklenti: en büyük blok düşüşü kontrolün ~%80-90'ı, günlük
  bileşik ~%85-95'i, oran 0,95-1,15 kat. Hedefe yetmesi beklenmiyor.
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. Turtle'ın bu verilerdeki sonuçlarını
  biliyorum; kontrolde aynı yönde 6'dan fazla pozisyonun ne sıklıkta olduğuna bakmadım. 6 kitaptan, ayar
  aranmadı.
- **Kural (motor seçeneği, `fbbecf1`):** `--max-side-positions=6`. Aynı yönde açık + kabul edilmiş giriş 6 ise o
  yöndeki aday atlanır, sıradaki aday (ters yön) denenir; atlananlar `side_capped` sayılır.
- **Strateji:** `python/strategies/donchian_turtle_ls.py` (sha256 92ce583abfc7; değişmiyor), boş `params`. Komşuluk
  `entry_days`, `exit_days`, `stop_n` ±%20 (komşular da sınırla); 6 komşu (`neighborCount` 6).
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla, 10 pozisyon, `4h`, pencere
  150 mum. Ayarlar A′ ve C′ ile aynı, üstüne `--max-side-positions=6` (düşüş ölçeği kapalı).
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + `--sizing=risk --risk-pct=1 --margin=isolated
    --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=48
    --variants=1 --timeout-min=180`.
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + `--price-source=futures --sizing=risk
    --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=24 --variants=1 --timeout-min=180`.
  - **Kontroller (yeniden çalışmıyor):** A′ (EXP-038 raporları: günde %0,164, en büyük blok düşüşü %30,6, oran
    0,0053) ve C′ (EXP-037 raporları: %0,119 / %41,1 / 0,0029).
- **Kriterler ve karar:** serinin kuralları, iki yönlü, A ve B'de ayrı ayrı (`_seri/kriterler.py`, sha256
  f5a571f0462d).
  - İkisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); ikisinde de K1-K9 → "Sağlam
    ama hedefin altında"; birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Taban kuralı (önceden yazıldı):** oran iki dönemde de kontrolün (A′, C′) en az 1,2 katıysa yön sınırı
    sonraki deneylerin varsayılanı olur; değilse kapalı kalır.
- **Bilgi olarak (karar değil, önceden yazıldı):** kontrolde aynı yönde 6'dan fazla pozisyonun açık olduğu zaman
  payı; sınır yüzünden atlanan aday sayısı (modelden); kontrolle aynı işlemlerin payı, atılan işlemlerin
  (kontrolde olup sınırlıda olmayan) ve yeni girenlerin ortalama R'si; blok blok düşüş ve getiri.
- **Yürütme sırası:**
  1. A'nın beş bloğu, B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol: `_seri/portfoy_modeli.py` (sha256 c4186eb39794; `SIDE_CAP` eklendi, verilmezse davranış
     aynı), blokların hepsi (`SIDE_CAP=6`, `spot 48 150 turtle`, `futures 24 150 turtle`).
  3. Kriterler, karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Semboller ve atlananlar kontrollerle aynı.

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 9'u (yalnız K10 kaldı); A′ 9/10.

  | Blok | Yön sınırlı: işlem, ort. R, PF, getiri, düşüş | 4h A′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2018-01 → 06 | 28, +0,38, 2,29, +%10,7, %10,7 | 28, +0,38, 2,30, +%10,7, %10,7 |
  | 2018-07 → 12 | 60, +0,30, 1,28, +%9,8, %23,1 | 78, +0,33, 1,29, +%13,3, %30,6 |
  | 2019-01 → 06 | 53, +0,70, 2,81, +%36,9, %14,6 | 73, +0,38, 1,70, +%23,4, %22,7 |
  | 2019-07 → 12 | 70, +0,07, 1,11, +%4,3, %13,3 | 83, +0,15, 1,28, +%11,5, %17,4 |
  | 2020-01 → 06 | 60, +1,01, 3,23, +%69,0, %13,8 | 64, +1,87, 6,25, +%157,0, %22,7 |
  | **Toplam** | **271, +0,48, 1,98, bileşik +%193,5; günde %0,118, oran 0,0051** | **326, +0,60, 2,36, +%343,5; günde %0,164, oran 0,0053** |

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 5'i (K4, K5, K6, K9, K10 kaldı; K6: short tarafı net −141 USDT);
  C′ 7/10.

  | Blok | Yön sınırlı: işlem, ort. R, PF, getiri, düşüş | 4h C′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2020-07 → 12 | 68, +0,54, 2,26, +%37,9, %18,7 | 91, +0,44, 1,84, +%41,0, %29,0 |
  | 2021 | 151, +0,49, 1,64, +%80,2, %36,7 | 197, +0,57, 1,55, +%110,5, %41,1 |
  | 2022 | 154, −0,06, 0,88, −%9,1, %26,5 | 181, +0,05, 1,05, +%4,4, %31,7 |
  | 2023 | 145, +0,79, 2,27, +%117,5, %21,9 | 176, +0,53, 1,82, +%96,7, %37,1 |
  | 2024-01 → 06-19 | 92, −0,11, 0,75, −%11,4, %22,5 | 107, −0,04, 0,85, −%8,1, %26,2 |
  | **Toplam** | **610, +0,34, 1,58, bileşik +%335,5; günde %0,102, oran 0,0028** | **752, +0,33, 1,49, +%460,1; günde %0,119, oran 0,0029** |

- **Önceden yazılan bilgi:**
  - Kontrolde aynı yönde 6'dan fazla pozisyonun açık olduğu 4h mum payı: A′ %54,7, C′ %77,6 (en çok 10 long ve
    10 short). Sınır zamanın çoğunda devrede.
  - Sınır yüzünden atlanan aday (modelden; aynı kırılım her mumda yeniden sayılır): A 2263, B 11698.
  - İşlem eşleme (sembol, yön, giriş zamanı): A'da kontrolün 326 işleminden 127'si (%39) yok, ort. +0,70R (long
    +1,12, short +0,34; kontrol +0,60); yeni giren 72 işlem +0,33R; ortak 199 işlem +0,54R. B'de 752'den 395'i
    (%53) yok, ort. +0,36R (long +0,47, short +0,19; kontrol +0,33); yeni giren 253 işlem +0,40R; ortak 357
    +0,30R. Kontrolün en iyi 10 işleminden kalan: A'da 6, B'de 4.
  - En büyük blok düşüşü kontrolün %75'i (A) ve %89'u (B); günlük bileşik %72'si ve %85'i. B'de üç blokta
    düşüş belirgin indi (2020H2 %29 → %19, 2022 %32 → %27, 2023 %37 → %22), 2021 %36,7'de kaldı.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, `SIDE_CAP=6`, kural `turtle`; A sha256 c4186eb39794 ile, B
  EXP-042 için `RISK_PCT` eklenmiş hâliyle, 343329bc8947, verilmezse risk %1): blokların
  hepsinde işlemler birebir ve bitiş sermayesi aynı (A 271/271, B 610/610).
- **Gözlemler (karardan sonra, bilgi):**
  - Sınırın attığı işlemler (çoğu aynı yönün 7.-10. pozisyonu) kontrolün ortalamasından iyi: güçlü ortak trendde
    fazladan pozisyon kârın kaynağı. Düşüş ve getiri birlikte iniyor; oran iki dönemde de 0,96 kat.
  - EXP-040 ve EXP-041 turtle'ın iki para yönetimi kuralı; ikisi de kaldıraç azaltmaya benzer çalıştı. Turtle'ın
    getiri / düşüş oranı (A'da ~0,005, B'de ~0,003) bu kurallarla değişmiyor.
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0; A
  K1-K9'u geçti ama B geçmedi (K4, K5, K6, K9). Taban kuralı tutmadı (0,96 ve 0,96 kat); yön sınırı varsayılan
  olarak kapalı kalır (motor seçeneği duruyor).
- **Rapor dosyaları:** `data/experiments/EXP_041_Turtle_yon_siniri_spot_<blok>_20261203-2219…2221` ve
  `EXP_041_Turtle_yon_siniri_vadeli_<blok>_20261203-2220…2225` (`.md` ve `.json`; zaman UTC). Çalıştırma
  kaydında 10 satır. Strateji dosyası değişmedi; ayar ve kriter çıktıları (`_seri/EXP-041/`) silindi.

### EXP-042 · Turtle, 20 pozisyon × işlem başına %0,5 risk (aynı toplam risk), 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A'da 10 kriterden 8, B'de 7); taban kuralı tutmadı (oran A'da 1,36, B'de 1,06 kat). Ayar
  çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** kontrol portföyü zamanın çoğunda dolu (aynı yönde 6'dan fazla pozisyon A′'de mumların %55'inde,
  C′'de %78'inde; EXP-041'in bilgisi). Dolu portföyde aynı mumdaki kırılımlardan hangisinin alınacağı puan eşit
  olduğu için sembol adına göre, yani keyfi. Yer sayısını ikiye katlayıp işlem riskini yarıya indirmek toplam
  riski aynı tutar (en fazla %10), ama riski iki kat fazla sembole böler: keyfi seçim azalır, tek sembolün
  etkisi yarıya iner. Kriptoda semboller birlikte hareket ettiği için çeşitlendirme kazancı sınırlı. Beklenti:
  işlem sayısı kontrolün ~1,5-1,9 katı, ortalama R biraz düşük, düşüş kontrole yakın ya da biraz düşük, oran
  1,0-1,2 kat. Hedefe yetmesi beklenmiyor.
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. Turtle'ın 10 pozisyonlu sonuçlarını ve
  kontrolün doluluk payını biliyorum; 20 pozisyonla çalıştırmadım. 20 / %0,5 toplam riski sabit tutan tek seçim,
  ayar aranmadı.
- **Strateji:** `python/strategies/donchian_turtle_ls.py` (sha256 92ce583abfc7; değişmiyor), boş `params`. Komşuluk
  `entry_days`, `exit_days`, `stop_n` ±%20; 6 komşu (`neighborCount` 6).
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla, **20 pozisyon**, `4h`,
  pencere 150 mum. Ayarlar A′ ve C′ ile aynı, tek fark `--risk-pct=0.5` (düşüş ölçeği ve yön sınırı kapalı). Tavan
  tutar sermaye / 20 × 2: işlem başına riskle aynı oranda küçülüyor, tavana takılma sınırı (stop mesafesi < %5)
  kontrolle aynı.
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + `--sizing=risk --risk-pct=0.5 --margin=isolated
    --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=48
    --variants=1 --timeout-min=180`.
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + `--price-source=futures --sizing=risk
    --risk-pct=0.5 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=24 --variants=1 --timeout-min=180`.
  - **Kontroller (yeniden çalışmıyor):** A′ (EXP-038 raporları: günde %0,164, en büyük blok düşüşü %30,6, oran
    0,0053) ve C′ (EXP-037 raporları: %0,119 / %41,1 / 0,0029).
- **Kriterler ve karar:** serinin kuralları, iki yönlü, A ve B'de ayrı ayrı (`_seri/kriterler.py`, sha256
  f5a571f0462d).
  - İkisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); ikisinde de K1-K9 → "Sağlam
    ama hedefin altında"; birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Taban kuralı (önceden yazıldı):** oran iki dönemde de kontrolün (A′, C′) en az 1,2 katıysa sonraki
    deneylerde taban 20 × %0,5 olur; değilse 10 × %1 kalır.
- **Bilgi olarak (karar değil, önceden yazıldı):** kontrolle aynı işlemlerin payı; yeni işlemlerin (kontrolde
  olmayan) sayısı ve ortalama R'si; aynı anda açık pozisyon sayısının ortalaması; blok blok düşüş ve getiri.
- **Yürütme sırası:**
  1. A'nın beş bloğu, B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol: `_seri/portfoy_modeli.py` (sha256 343329bc8947), blokların hepsi (`spot 48 150 turtle 20`,
     `futures 24 150 turtle 20`; risk %0,5 için modele `RISK_PCT` eklenir, verilmezse %1).
  3. Kriterler, karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Semboller ve atlananlar kontrollerle aynı.

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 8'i (K5 11/20 ve K10 kaldı); A′ 9/10.

  | Blok | 20 × %0,5: işlem, ort. R, PF, getiri, düşüş | 4h A′ (10 × %1): işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2018-01 → 06 | 28, +0,38, 2,29, +%5,4, %5,6 | 28, +0,38, 2,30, +%10,7, %10,7 |
  | 2018-07 → 12 | 81, +0,33, 1,39, +%9,2, %17,6 | 78, +0,33, 1,29, +%13,3, %30,6 |
  | 2019-01 → 06 | 112, +0,45, 1,83, +%23,1, %19,0 | 73, +0,38, 1,70, +%23,4, %22,7 |
  | 2019-07 → 12 | 162, +0,14, 1,27, +%10,8, %12,0 | 83, +0,15, 1,28, +%11,5, %17,4 |
  | 2020-01 → 06 | 117, +1,80, 6,75, +%134,3, %19,7 | 64, +1,87, 6,25, +%157,0, %22,7 |
  | **Toplam** | **500, +0,64, 2,54, bileşik +%267,6; günde %0,143, oran 0,0073** | **326, +0,60, 2,36, +%343,5; günde %0,164, oran 0,0053** |

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 7'si (K5 18/35, K9 ve K10 kaldı); C′ 7/10.

  | Blok | 20 × %0,5: işlem, ort. R, PF, getiri, düşüş | 4h C′ (10 × %1): işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2020-07 → 12 | 156, +0,47, 1,92, +%37,1, %22,5 | 91, +0,44, 1,84, +%41,0, %29,0 |
  | 2021 | 365, +0,52, 1,52, +%90,8, %36,7 | 197, +0,57, 1,55, +%110,5, %41,1 |
  | 2022 | 354, +0,04, 1,04, +%3,7, %28,7 | 181, +0,05, 1,05, +%4,4, %31,7 |
  | 2023 | 334, +0,58, 1,94, +%108,7, %35,6 | 176, +0,53, 1,82, +%96,7, %37,1 |
  | 2024-01 → 06-19 | 192, −0,08, 0,78, −%10,0, %27,0 | 107, −0,04, 0,85, −%8,1, %26,2 |
  | **Toplam** | **1401, +0,32, 1,50, bileşik +%409,6; günde %0,112, oran 0,0031** | **752, +0,33, 1,49, +%460,1; günde %0,119, oran 0,0029** |

- **Önceden yazılan bilgi:**
  - İşlem sayısı kontrolün 1,53 (A) ve 1,86 (B) katı. Kontrolün işlemlerinden (sembol, yön, giriş zamanı) A'da
    %84'ü, B'de %80'i burada da var; yeni işlemler A'da 226 (ort. +0,76R), B'de 801 (+0,28R).
  - Aynı anda açık pozisyon (4h mum ortalaması, işlemlerden) ve açık risk (pozisyon × işlem riski):
    - A: 3,6 / 6,4 / 12,3 / 17,4 / 18,4 pozisyon, risk %1,8 / 3,2 / 6,2 / 8,7 / 9,2; A′ 3,6 / 6,1 / 8,1 / 9,2 / 9,4,
      risk aynı sayılar (%).
    - B: 15,7 / 18,6 / 18,2 / 18,5 / 18,0 pozisyon, risk %7,9 / 9,3 / 9,1 / 9,3 / 9,0; C′ 9,1 / 9,7 / 9,4 / 9,5 /
      9,6.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 343329bc8947, `RISK_PCT=0.5`, 20 yer, kural `turtle`):
  blokların hepsinde işlemler birebir ve bitiş sermayesi aynı (A 500/500, B 1401/1401). Kontrol sürerken modele
  EXP-043'ün `soup` kuralı eklendi: B'nin 2023 bloğu 7f4fc81607f7, 2024H1 bloğu 2e29db456291 ile çalıştı; turtle
  yolu değişmedi.
- **Gözlemler (karardan sonra, bilgi):**
  - Hipotezin "aynı toplam risk" varsayımı A'nın ilk üç bloğunda tutmadı: sembol az (2018H1'de 5, 2018H2'de 12)
    olduğu için 20 yerin çoğu boş kaldı, açık risk kontrolün yarısı ile dörtte üçü arasındaydı. A′'nün en büyük
    düşüşü (%30,6) tam bu blokta (2018H2); burada düşüş %17,6. A'daki 1,36 katın çoğu bu düşük riskten geliyor.
    Açık riskin eşit olduğu son iki blokta fark küçük (2019H2'de düşüş %17,4 → %12,0; 2020H1'de oran aynı).
  - B'de açık risk kontrolle neredeyse eşit; temiz karşılaştırma bu: 1,06 kat. Çeşitlendirme kazancı küçük,
    beklendiği gibi (semboller birlikte hareket ediyor).
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0, ama
  K1-K9'u ikisi birden geçmedi (A'da K5; B'de K5, K9). Taban kuralı B'de tutmadı (1,06 kat); taban 10 × %1 kalır.
- **Rapor dosyaları:** `data/experiments/EXP_042_Turtle_20_pozisyon_spot_<blok>_20261203-2244…2245` ve
  `EXP_042_Turtle_20_pozisyon_vadeli_<blok>_20261203-2244…2249` (`.md` ve `.json`; zaman UTC). Çalıştırma kaydında
  10 satır. Strateji dosyası değişmedi; ayar ve kriter çıktıları (`_seri/EXP-042/`) silindi.

### EXP-043 · Turtle soup (başarısız kanal kırılımını ters yönde almak), aynı anda en fazla 10 pozisyon, 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli; turtle ile eşit sermayeli birleşim

- **Durum:** Kaldı, kapatıldı (iki dönemde de 10 kriterden 0; ortalama R ve bileşik negatif). Taban kuralı tutmadı;
  taban turtle tek başına kalır. Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-031 → 042'nin hepsi turtle'ın kendisiydi ve oran kontrolün 0,6-1,4 katında kaldı; para yönetimi
  ve çeşitlendirme kaldıraç gibi davrandı. Turtle'ın kayıplarının çoğu tutmayan kırılımlardan geliyor. Turtle soup
  (L. Raschke, Street Smarts, 1995) tam bunu alır: fiyat 20 günlük kanalın dışına taşar ama mum kanalın içinde
  kapanırsa ters yönde girer. Yapısı turtle'dan farklı (ortalamaya dönüş, birkaç gün tutma, dar stop) ve turtle'ın
  kaybettiği yerde kazanması beklenir. İki soru: (1) tek başına pozitif mi; (2) turtle ile eşit sermayeli birleşim
  orana bir şey katıyor mu. Beklenti: tek başına ortalama R 0 civarı (−0,10 ile +0,15 arası; kriptoda kırılımların
  çoğu tutmasa da tutanlar büyük ve soup onlarda stop oluyor), turtle ile 45 günlük getiri korelasyonu negatif ya da
  sıfıra yakın, birleşimin oranı turtle'ın 0,9-1,2 katı. Hedefe yetmesi beklenmiyor.
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. Turtle'ın bu dönemlerdeki sonuçlarını
  biliyorum; soup'u hiçbir dönemde çalıştırmadım. Ayarlar Raschke'nin günlük kuralından (20 gün, önceki dip en az 4
  gün önce) ve tutma süresi onun "2-3 gün"ünden; stop tabanı (0,5N) çok dar stoplarda maliyetin R'yi yemesini önleyen
  mekanik bir sınır. Ayar aranmadı.
- **Strateji:** `python/strategies/turtle_soup.py` (sha256 99d1aca4eae7, yeni; commit 9781c40), boş `params`
  (varsayılanlar `entry_days` 20, `prior_days` 4, `hold_days` 3, `atr_days` 20, `min_stop_n` 0,5).
  - Long: sinyal mumunun en düşüğü önceki 20 günün (sinyal mumu hariç; 4h'de 120 mum) en düşüğünün altında, kapanışı
    o seviyenin üstünde; o dip en az 4 gün (24 mum) önce yapılmış (eşit diplerde en yakını sayılır). Short tersi;
    ikisi aynı mumda olursa giriş yok.
  - Giriş sonraki açılışta. Stop sinyal mumunun ucu, ama kapanıştan en az 0,5N (N: turtle'daki 20 günlük gerçek
    aralık); taşınmaz. Kâr hedefi yok. Giriş mumu dahil 3 günlük mum (18) dolunca kapanışta kapat, sonraki açılışta
    çıkış. Açılış stopun ötesindeyse motor stopu kabul etmez ve risk boyutlamasında işlem açılmaz.
  - Motor: zaman çıkışı için stratejinin gördüğü portföy bilgisine açık pozisyonun giriş zamanı eklendi
    (`entry_time`, aynı commit). Bu alanı okumayan stratejiler (turtle dahil) aynı; test takımı 200/200.
  - Komşuluk `entry_days`, `prior_days`, `hold_days` ±%20 (16/24, 3/5, 2/4 gün); 6 komşu (`neighborCount` 6).
- **Çalıştırma:** `_seri/run_blocks.py`, her blok bir kez, `--show-holdout`, komşulukla, 10 pozisyon, `4h`, pencere 150
  mum. Ayarlar A′ ve C′ ile aynı (risk %1, izole marjin, kaldıraç 2).
  - **Tavan tutar:** sermaye / 10 × 2 = sermayenin %20'si. Soup'un stopu dar (çoğunlukla 0,5N, kabaca %2-4); %1 risk
    için %25-50 tutar gerekir, bu yüzden girişlerin çoğu tavana takılır ve gerçek işlem riski %1'in altında kalır.
    Serinin ayarı bilerek değiştirilmedi; oran ölçekten büyük ölçüde bağımsız. Tavana takılan girişlerin payı
    bilgi olarak yazılır.
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + `--sizing=risk --risk-pct=1 --margin=isolated
    --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=48
    --variants=1 --timeout-min=180`.
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + `--price-source=futures --sizing=risk
    --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=24 --variants=1 --timeout-min=180`.
  - **Kontroller (yeniden çalışmıyor):** A′ (EXP-038 raporları: günde %0,164, en büyük blok düşüşü %30,6, oran
    0,0053) ve C′ (EXP-037 raporları: %0,119 / %41,1 / 0,0029).
- **Kriterler ve karar:**
  - **Soup tek başına:** serinin kuralları, iki yönlü, A ve B'de ayrı ayrı (`_seri/kriterler.py`, sha256
    f5a571f0462d). İkisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); ikisinde de K1-K9
    → "Sağlam ama hedefin altında"; birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır";
    diğerleri "Kaldı".
  - **Birleşim (taban kuralı, önceden yazıldı):** `_seri/kombine.py` (sha256 11cce2c840de) ile turtle (A′ / C′) ve
    soup eşit sermaye, her blok başında yeniden eşitlenir; `base` turtle. Birleşik oran iki dönemde de turtle'ın kendi
    oranının en az 1,2 katıysa ve soup "Kaldı, kapatılır" değilse sonraki deneylerde taban turtle + soup olur; değilse
    turtle tek başına kalır. Birleşimin kriterleri (kombine.py) bilgi olarak yazılır.
- **Bilgi olarak (karar değil, önceden yazıldı):** turtle ile 45 günlük pencere getirilerinin korelasyonu
  (kombine.py); çıkış nedenlerinin payı (süre / stop) ve her birinin ortalama R'si; long ve short ortalama R;
  tavana takılan girişlerin payı; adım başına ortalama açık pozisyon; blok blok getiri ve düşüş.
- **Yürütme sırası:**
  1. A'nın beş bloğu, B'nin beş bloğu; her biri bir kez.
  2. Elle kontrol ve eğriler: `_seri/portfoy_modeli.py` (sha256 2e29db456291; `soup` kuralı bu deney için eklendi),
     blokların hepsi `spot 48 150 soup` ve `futures 24 150 soup`, `EGRI` ile soup eğrileri. Turtle eğrileri aynı
     modelle A′ ve C′ raporlarından (`spot 48 150 turtle`, `futures 24 150 turtle`, `EGRI`); bu da kontrollerin
     yeniden elle kontrolü (hepsi birebir aynı olmalı).
  3. Kriterler (`kriterler.py`; A′ / C′ için de), birleşim (`kombine.py`), karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Semboller ve atlananlar kontrollerle aynı.

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 0.

  | Blok | Soup: işlem, ort. R, PF, getiri, düşüş | 4h A′ (turtle): işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2018-01 → 06 | 28, −0,52, 0,37, −%12,0, %14,3 | 28, +0,38, 2,30, +%10,7, %10,7 |
  | 2018-07 → 12 | 54, −0,31, 0,63, −%10,5, %20,5 | 78, +0,33, 1,29, +%13,3, %30,6 |
  | 2019-01 → 06 | 99, −0,48, 0,37, −%28,8, %29,9 | 73, +0,38, 1,70, +%23,4, %22,7 |
  | 2019-07 → 12 | 214, −0,08, 0,78, −%19,5, %25,8 | 83, +0,15, 1,28, +%11,5, %17,4 |
  | 2020-01 → 06 | 250, −0,47, 0,36, −%61,8, %64,6 | 64, +1,87, 6,25, +%157,0, %22,7 |
  | **Toplam** | **645, −0,33, 0,52, bileşik −%82,7; günde −%0,192** | **326, +0,60, 2,36, +%343,5; günde %0,164, oran 0,0053** |

  **B: 2020-07 → 2024-06, vadeli.** 10 kriterden 0.

  | Blok | Soup: işlem, ort. R, PF, getiri, düşüş | 4h C′ (turtle): işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2020-07 → 12 | 153, +0,01, 0,98, −%1,4, %25,8 | 91, +0,44, 1,84, +%41,0, %29,0 |
  | 2021 | 729, −0,24, 0,56, −%82,8, %84,9 | 197, +0,57, 1,55, +%110,5, %41,1 |
  | 2022 | 763, −0,20, 0,60, −%74,6, %79,6 | 181, +0,05, 1,05, +%4,4, %31,7 |
  | 2023 | 797, −0,24, 0,66, −%73,4, %75,8 | 176, +0,53, 1,82, +%96,7, %37,1 |
  | 2024-01 → 06 | 277, +0,08, 1,14, +%19,5, %30,3 | 107, −0,04, 0,85, −%8,1, %26,2 |
  | **Toplam** | **2719, −0,18, 0,74, bileşik −%98,6; günde −%0,295** | **752, +0,33, 1,49, +%460,1; günde %0,119, oran 0,0029** |

  Maliyet ×1,5'te ortalama R −0,36 ve −0,21 (×1'den sadece 0,03 düşük): kayıp maliyetten değil. Altı komşunun
  hepsi zararda (PF A'da 0,46-0,57, B'de 0,64-0,73).

  **Birleşim (turtle + soup, eşit sermaye, her blok başında yeniden eşit; `kombine.py`):**

  | Dönem | Birleşim: günde, en büyük blok düşüşü, oran, kriter | Turtle tek başına | Kat | 45 günlük korelasyon |
  |---|---|---|---|---|
  | A | %0,036, %23,4, 0,0015, 2/10 | %0,164, %30,6, 0,0053 | 0,29 | −0,40 |
  | B | %0,003, %41,6, 0,0001, 1/10 | %0,119, %41,1, 0,0029 | 0,03 | −0,31 |

- **Bilgi (önceden yazılan):**
  - Çıkış nedenleri: A'da 426 stop (%66, ortalama −1,06R), 216 süre dolumu (%33, +1,10R), 3 blok sonu; B'de 1694
    stop (%62, −1,05R), 1012 süre dolumu (%37, +1,27R), 13 blok sonu.
  - Yön: A long 349 işlem −0,25R, short 296 −0,43R; B long 1329 −0,14R, short 1390 −0,22R. İki yön de zararda.
  - Tavana takılan girişler: A 411/645 (%64), B 1630/2719 (%60); gerçek işlem riski çoğunlukla %1'in altında.
  - Adım başına ortalama açık pozisyon: A 0,2 / 0,7 / 0,7 / 1,9 / 1,8; B 1,4 / 2,9 / 3,2 / 3,5 / 2,9 (turtle 3,6-9,6).
    Kurulum seyrek; portföy çoğu zaman boş.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 2e29db456291): soup A 645/645, B 2719/2719 birebir ve bitiş
  sermayesi aynı. Turtle eğrileri için kontroller de yeniden çalıştı: A′ 326/326, C′ 752/752. Birleşik eğri blok
  getirileriyle tutarlı (`curveCheck` farkı en fazla 0,0004 puan).
- **Gözlemler (karardan sonra, bilgi):**
  - Başarısız kırılım mumu kriptoda 4 saatlikte dönüş sinyali değil: işlemlerin üçte ikisinde fiyat 3 gün içinde
    mumun ucunu (ya da 0,5N'yi) yeniden geçiyor. "Kanalın içine kapanış" çoğu zaman devam öncesi bir duraklama.
    Bu, turtle'ın (kırılımın devamı) çalıştığı bulgusuyla tutarlı.
  - Korelasyon beklendiği gibi negatif, ama kendini ödemeyen bir karşı strateji birleşimi bozuyor: oran 0,29 ve 0,03
    kat. Turtle'ın düşüşünü dengeleyecek ikinci kenarın kendi başına pozitif olması gerekiyor.
  - Tersini (başarısız kırılımdan sonra kırılım yönünde girmek) bu deney bu veride gösterdi; aynı dönemlerde denemek
    sızıntılı olur. Denenecekse ileriye dönük veriyle.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** Önceden yazılan kural: iki dönemde de toplam ortalama R ≤ 0 ve bileşik
  ≤ 0. Taban kuralı soup kapatıldığı için uygulanmaz (birleşim de 1,2 katın çok altında); taban turtle tek başına.
- **Rapor dosyaları:** `data/experiments/EXP_043_Turtle_soup_spot_<blok>_20261203-2305…2306` ve
  `EXP_043_Turtle_soup_vadeli_<blok>_20261203-2306…2311` (`.md` ve `.json`; zaman UTC). Çalıştırma kaydında 10 satır
  (ilk 6'sı, çalıştırma sürerken EXP-042'nin sonuç commit'ine girdi). `turtle_soup.py` ve testi silindi; motordaki
  `entry_time` alanı da geri alındı (başka kullanan yok; kod 9781c40'ta). Modelde `soup` kuralı kalıyor. Ayar, eğri ve
  kriter çıktıları (`_seri/EXP-043/`) silindi.

### EXP-044 · Pozisyonlanma aşırılıkları (açık pozisyon, long/short oranları, taker oranı), iki aşama: 2022'de ölçüm ve seçim, 2023 → 2024-06'da portföy testi (10 pozisyon, 4h, vadeli); turtle ile eşit sermayeli birleşim

- **Durum:** Kaldı, kapatıldı (1. aşamada seçim kuralını geçen özellik yok; 2. aşama çalışmadı). Ayar çalıştırmadan
  önce sabitlendi; tek değişiklik `asama1.py`'nin mum indirmesinde (aşağıda), ölçüm aynı.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez (H11):** vadeli piyasada pozisyonlanma (hesapların ne kadarı long, büyük hesaplar nerede, açık pozisyon ne
  hızla artıyor, taker'lar alıyor mu satıyor mu) fiyattan ayrı bir bilgi. Bir tarafın aşırı kalabalıklaşması sonraki
  günlerde fiyatla bağlantılı olabilir, ama işareti önceden bilinmiyor: perakende hesapların long oranı ters gösterge
  diye anlatılır, açık pozisyonun fiyatla birlikte artması ise trend teyidi diye. EXP-028 → 043 hep fiyat kalıplarıydı
  ve turtle ailesi tükendi; bu veri projede hiç kullanılmadı. Sorular: (1) beş metrikten biri 2022'de 3 günlük göreli
  getiriyi ayırıyor mu; (2) seçilen kural 2023 → 2024-06'da maliyet sonrası pozitif mi; (3) turtle ile birleşim orana
  bir şey katıyor mu.
  - Beklenti: 1. aşamada bir metrik eşiği geçer (yarı yarıya); 2. aşamada ortalama R 0 ile +0,10 arası, turtle ile
    korelasyon sıfıra yakın. Hedefe yetmesi beklenmiyor.
- **Veri:**
  - Kaynak: Binance'in açık arşivi data.binance.vision,
    `data/futures/um/daily/metrics/<SEMBOL>/<SEMBOL>-metrics-<gün>.zip` (USD-M vadeli, 5 dakikalık anlık değerler;
    altcoinlerde 2021-12-01'den, BTC'de 2020-09'dan). Kullanıcı indirmeyi 2026-12-04'te onayladı.
  - İndirilen: `universe.json`'un (sha256 e93c64316fba) 2022, 2023 ve 2024-01 → 06-19 bloklarının sembolleri (131
    sembol); her blok için başlangıçtan 31 gün önce → blok sonu, arşivde olan günler: 70.691 dosya (~800 MB). Zip'ler
    diske yazılmadı; saatlik özet `data/binance_metrics/1h/<SEMBOL>.csv` (ana klasör, git dışı). Betikler
    `_seri/EXP-044/`: liste `liste.py` (sha256 941f3fa28567), indirme ve özet `indir.py` (1bb118185b4d).
  - Sütunlar (son günlerde API ile birebir karşılaştırıldı, LINKUSDT 2026-12-02 12:00):
    - `count_long_short_ratio`: tüm hesapların long/short hesap oranı (gla).
    - `count_toptrader_long_short_ratio`: büyük hesapların hesap oranı (tta).
    - `sum_toptrader_long_short_ratio`: büyük hesapların pozisyon oranı (ttp).
    - `sum_open_interest`: açık pozisyon, kontrat (oi); `sum_open_interest_value` USDT (oiv).
    - `sum_taker_long_short_vol_ratio`: taker alış/satış hacmi oranı, damgadan önceki 5 dakika (tkr).
    - Damga UTC ve o anın durumu: oiv/oi damgadaki mark fiyatıyla birebir (BTCUSDT 2022-03-01).
  - Saatlik özet (H saat kapanışı): anlık değerler H − 10 dakikadaki satırdan (yoksa saatin içinde ondan önceki en
    son satır); tkr, saatin H − 60 … H − 10 dakika satırlarının ln(oran) ortalaması (n satır). Son 10 dakika yayın
    gecikmesine pay olarak kullanılmıyor.
  - 4h mum (açılış t, kapanış C): gla, tta, ttp, oi, oiv H = C satırından; tkr, H ∈ (t, C] saatlerinin n ağırlıklı
    ortalaması. oiv/oi mum kapanışından %10'dan fazla ayrılırsa (sembolün başka coine verilmesi, yeniden
    adlandırma) o mum metriksiz sayılır.
  - Sızıntı: 2022'nin ve 2023 → 2024-06'nın genel seyrini biliyorum (2022 düşüş, 2023-2024 başı yükseliş).
    Pozisyonlanma verisine bakmadım (indirmeden önce iki örnek dosyanın ilk satırları ve API karşılaştırması). Yön
    sızıntısına karşı 1. aşamada göreli getiri (evren ortalaması çıkarılıyor), 2. aşamada K6 (long ve short ayrı).
- **1. aşama (ölçüm, 2022):** `_seri/EXP-044/asama1.py` (sha256 8791eedadfea), `universe.json`'un 2022 bloğu (78
  sembol), Binance vadeli 4h mumları (fapi).
  - Özellikler (her 4h kapanışta): gla, tta, ttp için ln(değer); oi1d = ln(oi) − 6 mum önceki ln(oi); tkr mumun
    değeri. z = (son değer − son 120 değerin ortalaması) / standart sapma (20 gün, son dahil; 120'sinin hepsi var ve
    mumlar ardışık olmalı).
  - İleri getiri: sonraki mumun açılışından 18 mum (3 gün) sonraki açılışa ln getiri; göreli getiri = getiri − aynı
    andaki tüm sembollerin ortalaması. Sinyal kapanışı 2022-01-01 … 2022-12-28 (ileri pencere 2022'de biter).
  - Her özellik için z ≥ 2 (hi) ve z ≤ −2 (lo) mumlarının ortalama göreli getirisi; S = lo − hi (yüzde puan); 2022H1
    (kapanış ≤ 07-01) ve H2 ayrı.
  - **Seçim kuralı:** uygun özellik = z hesaplanabilen mum payı ≥ %50; her yarıda her uçta ≥ 200 olay; S'nin işareti
    iki yarıda aynı; tüm yılda |S| ≥ 1,0 puan. Uygunlar arasında |S| en büyük olan seçilir. S > 0 ise "ters" (z ≤ −2
    long, z ≥ 2 short), S < 0 ise "peşi" (z ≥ 2 long, z ≤ −2 short). Uygun yoksa deney burada biter: "Kaldı,
    kapatıldı".
- **2. aşama (portföy testi, 2023 ve 2024-01 → 06-19):**
  - Strateji: `python/strategies/crowding_signal.py` (yeni, 1. aşamadan sonra yazılacak; kurallar burada).
    Parametreler `feature` (seçilen), `direction` (`fade` / `follow`), `z_days` 20, `entry_z` 2, `hold_days` 3,
    `atr_days` 20, `stop_n` 2.
    - z 1. aşamadaki gibi (pencere `z_days` gün; ardışıklık şartı yok, motorun boşluk kuralı var).
    - Pozisyon yokken z ≥ `entry_z` ya da z ≤ −`entry_z` ise yönüne göre giriş, sonraki açılışta. Puan |z| (yer
      kalmazsa en büyükler girer).
    - Stop sinyal kapanışından `stop_n` × N (turtle'ın N'i), taşınmaz. Kâr hedefi yok. Giriş mumu dahil `hold_days`
      günlük mum dolunca kapanışta kapat, sonraki açılışta çıkış (soup'taki gibi). Motora `entry_time` geri eklenecek
      (9781c40'taki kod). Pozisyondayken başka karar yok.
    - Metrik eksikse karar yok (pozisyondaysa süre ve stop sürer).
  - Araç: deney raporuna `--metrics=<klasör>` eklenecek. Mumlara yukarıdaki alanlar eklenir; metrik dosyası olmayan
    sembol atlanır ve rapora yazılır.
  - Çalıştırma: `_seri/run_blocks.py` (sha256 e80318129f90), her blok bir kez, `--show-holdout`. 10 pozisyon, 4h,
    pencere 150 mum.
    - Ayarlar C′ ile aynı: `--price-source=futures --sizing=risk --risk-pct=1 --margin=isolated --leverage=2
      --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=24 --timeout-min=180`.
    - Ek olarak `--variants=10` (1. aşamada 5 özellik × 2 yön arasından seçildi) ve `--metrics`.
    - Komşuluk `z_days`, `entry_z`, `hold_days` ±%20 (16/24 gün, 1,6/2,4, 2/4 gün): 6 komşu.
  - 2022 bloğu da aynı ayarla çalışır ama geliştirme dönemi: sonucu yalnızca bilgi, kararda yok.
- **Kriterler ve karar (2. aşama):**
  - Serinin K1-K10'u, 2023 ve 2024H1 birlikte. `kriterler.py`'ye blok sayısı ayarı eklenecek; beş blokta davranış
    aynı kalır. K4 "iki blokta da getiri > 0"; K10 iki bloğun bileşiği güne çevrilince ≥ %0,5. Karar kuralı
    serininki.
  - Turtle kontrolü C′'nün aynı iki bloğu (EXP-037 raporları; yeniden çalışmıyor).
  - Birleşim (taban kuralı): `kombine.py` (sha256 11cce2c840de) ile turtle C′ ve bu kural eşit sermaye, iki blok.
    Birleşik oran turtle'ın aynı iki bloktaki oranının en az 1,2 katıysa ve kural "Kaldı, kapatılır" değilse taban
    turtle + bu kural olur.
- **Bilgi olarak (önceden yazıldı):** 1. aşamanın tüm tablosu (ham ve göreli getiri, olay ve sembol sayıları); 2.
  aşamada çıkış nedenleri (süre / stop), long ve short ortalama R, adım başına açık pozisyon, turtle ile 45 günlük
  korelasyon, 2022 (geliştirme) sonucu.
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye (sha256 2e29db456291) kural eklenecek; metrikleri aynı dosyalardan
  okur. Blokların hepsinde birebir olmalı.
- **Yürütme sırası:**
  1. 1. aşama, seçim.
  2. Uygun özellik varsa strateji, araç, testler; commit.
  3. 2. aşama blokları (2022, 2023, 2024H1), elle kontrol.
  4. Kriterler, birleşim, karar, bilgi.
- **Veri (indirme bitti):** 131 sembolün hepsi, 70.691 gün dosyası; saatlik özet 153 MB (`data/binance_metrics/1h/`;
  dosyaların sha256'larının listesinin sha256'sı a016da963fbc, aracın `--metrics` özetiyle aynı yöntem).
- **Çalıştırmadan önce düzeltme:** `asama1.py`'nin vadeli mum indirmesi hata yutuyordu: Binance'in hız sınırı (HTTP 429)
  boş sayfa sayılıyor, eksik mumlar önbelleğe yazılıyordu (ilk denemede ENJ, IOTA, REN boş, ALGO yarım geldi). Şimdi
  yeniden deniyor, sadece HTTP 400 (sembol yok) boş sayılıyor; önbellek silinip yeniden indirildi. Ölçüm kodu
  değişmedi. sha256 8791eedadfea → 005887e8d033.
- **Sonuç (1. aşama, 2022):** 75 sembol. TLM, CTK, SXP'nin vadeli API'de mumu yok (EXP-026'daki gibi); LUNA (2022-05'e
  kadar), BTT (2022-01'e kadar), ICP (kontrat 2022-09'da yeniden açıldı) kısmi. Çıktı `asama1.json` (sha256
  1942a34b0380).

  | Özellik | Kapsam | 2022H1 hi / lo: olay, göreli getiri | 2022H2 hi / lo | S: H1 / H2 / yıl (puan) | Uygun |
  |---|---|---|---|---|---|
  | gla | %83,2 | 1509, +%0,10 / 3541, +%0,04 | 1872, +%0,07 / 4699, +%0,49 | −0,06 / +0,42 / +0,22 | Hayır: işaret değişiyor, \|S\| < 1 |
  | tta | %2,2 | 21, −%2,63 / 363, +%1,06 | olay yok | +3,69 / – / +3,69 | Hayır: kapsam; H1'de hi 21 olay |
  | ttp | %2,2 | 285, +%1,25 / 91, +%0,13 | olay yok | −1,11 / – / −1,11 | Hayır: kapsam |
  | oi1d | %93,8 | 2848, −%1,44 / 1923, +%0,41 | 3398, +%0,18 / 1792, +%0,18 | +1,85 / +0,00 / +0,86 | Hayır: \|S\| < 1 |
  | tkr | %58,1 | 285, +%0,11 / 415, −%0,26 | 2237, +%0,13 / 2430, +%0,13 | −0,37 / +0,01 / −0,05 | Hayır: işaret değişiyor, \|S\| < 1 |

- **Bilgi (önceden yazılan): ham 3 günlük getiri, hi / lo** (yıl; H1; H2): gla −%3,62 / −%0,42 (−%5,16 / −%1,40;
  −%2,38 / +%0,32); oi1d −%2,00 / −%2,36 (−%4,23 / −%2,80; −%0,13 / −%1,90); tkr −%0,73 / −%1,57 (−%4,07 / −%5,80;
  −%0,31 / −%0,85); tta ve ttp sadece H1: tta −%0,21 / +%7,46, ttp +%8,57 / +%6,73.
- **Gözlemler (karardan sonra, bilgi):**
  - Arşivin kapsamı (bütün sembollerin saatlik satırları, aylık): büyük hesap sütunları (tta, ttp) 2021-12'de dolu,
    2022'nin çoğunda boş (Şubat-Mayıs %1-2, Haziran %79, Ağustos-Ekim %0, Aralık %56), 2023-01'den 2024-06'ya tam.
    tkr 2022-01 → 05 boş, 2022-06'dan tam. gla ve oi her ay tam. Yani büyük hesapların pozisyonlanması bu deneyde
    sınanamadı; 2023 ve sonrası için ayrı bir deney gerekir.
  - gla'nın göreli etkisi sıfıra yakın ama ham farkı büyük ve iki yarıda da aynı yönde (yüksek z'den sonra 3 günde
    −%3,6, düşükten sonra −%0,4). Perakende long oranı sembollerde aynı anda yükseliyor (çoğunlukla düşüşten sonra,
    dipten alım). Bu sembol seçimi değil piyasa zamanlaması bilgisi ve 2022'nin düşüş trendinde "düşüş sürüyor"
    demek; kayıt yön sızıntısına karşı göreli getiriyi seçmişti. Ham etki ayrı ve sızıntılı bir soru (2022'nin yönü
    biliniyor).
  - oi1d: açık pozisyonu bir günde hızla artan semboller ilk yarıda 3 günde evrenin 1,4 puan altında kaldı, ikinci
    yarıda fark yok.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** Önceden yazılan seçim kuralını geçen özellik yok (kapsam, işaret
  tutarlılığı ya da |S| ≥ 1); 2. aşama çalışmadı, birleşim ve taban kuralı uygulanmaz.
- **Kod ve araçlar:** 2. aşama için strateji (`crowding_signal.py`), deney raporuna `--metrics`, motora `entry_time`
  (9781c40'taki kod) ve testleri 1. aşamadan önce hazırlanmıştı (commit edilmedi; testler 208/208, stratejiye 16 ve
  araca 3 bilerek bozma, hepsi yakalandı). Turtle C′'nün 2023 ve 2024H1 eğrileri modelle yeniden üretildi (176/176,
  107/107; `portfoy_modeli.py` sha256 d4efbdd620b4, `crowd` kuralı eklendi, turtle yolu aynı). `kriterler.py`
  (0247cb56a98d) ve `kombine.py` (2e6fe1f63908) blok sayısı ayarı aldı; beş blokta C′ yine 7/10.
- **Dosyalar:** deney raporu çalıştırılmadı (çalıştırma kaydında satır yok). `_seri/EXP-044/` (betikler, mum önbelleği,
  `asama1.json`) silindi. Saatlik özet (`data/binance_metrics/1h/`), hazırlanan kod ve model kuralı EXP-045 için
  kalıyor; EXP-045'in 1. aşaması da geçmezse silinir.

### EXP-045 · Büyük hesapların pozisyonlanması (hesap oranı, pozisyon oranı, perakendeyle farkı), iki aşama: 2023-H1'de ölçüm ve seçim, 2023-07 → 2024-06'da portföy testi (10 pozisyon, 4h, vadeli); turtle ile eşit sermayeli birleşim

- **Durum:** Kaldı, kapatıldı (1. aşamada seçim kuralını geçen özellik yok; 2. aşama çalışmadı). Ayar çalıştırmadan
  önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez (H11'in ikinci kolu):** Binance'in "büyük hesaplar" (top trader) metrikleri, perakende hesaplardan daha bilgili
  bir grubun pozisyonunu gösteriyor olabilir. Bunların kendi geçmişine göre aşırı değerleri ya da perakendeden
  ayrışması, sonraki 3 günün göreli getirisiyle bağlantılı olabilir; işaret önceden bilinmiyor. EXP-044 bunları
  sınayamadı (arşivde 2022'nin çoğunda boş); 2023-01'den 2024-06'ya tam. Sorular EXP-044'ünkiyle aynı: (1) bir
  özellik 2023-H1'de göreli getiriyi ayırıyor mu; (2) seçilen kural 2023-07 → 2024-06'da maliyet sonrası pozitif mi;
  (3) turtle ile birleşim orana bir şey katıyor mu.
  - Beklenti: 1. aşamada bir özellik eşiği geçer (yarıdan az); 2. aşamada ortalama R 0 civarı. Hedefe yetmesi
    beklenmiyor.
- **Veri:** EXP-044'ün saatlik özeti (`data/binance_metrics/1h/`, a016da963fbc; sütunlar, zaman kuralı ve 4h muma
  ekleme orada). 2023 ve sonrasındaki metrik değerlerine bakmadım; EXP-044'te bu dönemden sadece sütunların aylık
  dolu oranını saydım.
  - Sızıntı: 2023-H1'in ve 2023-07 → 2024-06'nın genel seyrini biliyorum (2023 başında toparlanma, 2023 sonu-2024 Mart
    güçlü yükseliş, sonra düşüş). Yön sızıntısına karşı 1. aşamada göreli getiri, 2. aşamada K6.
  - Seçim sayısı: EXP-044'ün 5 özellik × 2 yönü ve bunun 3 × 2'si aynı aile; 2. aşamada `--variants=16`.
- **1. aşama (ölçüm, 2023-01 → 06):** `_seri/EXP-045/asama1.py` (sha256 5d6d9283f470; EXP-044'ün betiğinin kopyası,
  sadece dönem, bölme ve özellikler farklı), `universe.json`'un 2023 bloğu (75 sembol), Binance vadeli 4h mumları
  (2022-12-01 → 2023-07-01).
  - Özellikler: tta (büyük hesapların hesap oranı) ve ttp (pozisyon oranı) için ln(değer); div = ln(ttp) − ln(gla)
    (büyük hesapların pozisyon oranının tüm hesapların oranına göre farkı). z, ileri getiri ve göreli getiri
    EXP-044'teki gibi (20 gün, 3 gün, evren ortalaması çıkarılır).
  - Sinyal kapanışı 2023-01-01 … 2023-06-27; yarılar kapanış ≤ 2023-04-01 (H1) ve sonrası (H2).
  - **Seçim kuralı (EXP-044'ün aynısı):** kapsam ≥ %50; her yarıda her uçta ≥ 200 olay; S'nin işareti iki yarıda
    aynı; |S| ≥ 1,0 puan; uygunlar arasında |S| en büyük olan; S > 0 "ters" (`fade`), S < 0 "peşi" (`follow`).
    Uygun yoksa deney burada biter: "Kaldı, kapatıldı".
- **2. aşama (portföy testi):** iki blok, `_seri/EXP-045/universe_045.json` (sha256 930356e289d3):
  - 2023-07-01 → 12-31: `universe.json`'un 2023 listesi (2023-01-01 seçimi, 75 sembol). Liste blok başından önce
    seçildiği için ileriye bakma yok.
  - 2024-01-01 → 06-19: 2024 listesi (69 sembol).
  - Strateji: EXP-044 için hazırlanan `crowding_signal.py` (kurallar EXP-044 kaydında), `feature`'a `div` eklenecek
    (ln ttp − ln gla, ikisi de > 0 olmalı). Parametreler varsayılan (`z_days` 20, `entry_z` 2, `hold_days` 3,
    `atr_days` 20, `stop_n` 2) + 1. aşamanın seçtiği `feature` ve `direction`.
  - Araç: EXP-044 için hazırlanan `--metrics`; motorda `entry_time`. Çalıştırma `_seri/run_blocks.py` (sha256
    d24f5c483121; "2023H2" etiketi eklendi), her blok bir kez, `--show-holdout`, 10 pozisyon, 4h, pencere 150 mum.
    - Ayarlar C′ ile aynı (`--price-source=futures --sizing=risk --risk-pct=1 --margin=isolated --leverage=2
      --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=24 --timeout-min=180`).
    - Ek olarak `--variants=16 --score=quality --metrics=<saatlik özet>`. `--score=quality`, kayıttaki "puan |z|"
      kuralının motordaki karşılığı (varsayılan puan kâr hedefi mesafesi; bu kuralda hedef yok).
    - Komşuluk `z_days`, `entry_z`, `hold_days` ±%20: 6 komşu.
  - Turtle kontrolü: 2024H1 için C′ (EXP-037 raporu); 2023-07 → 12 için aynı kural ve ayarla bir kontrol bloğu
    (`donchian_turtle_ls.py`, C′'nün ayarları, `--variants=1`, komşuluk C′'deki gibi `entry_days,exit_days,stop_n`).
- **Kriterler ve karar (2. aşama):** EXP-044'ün 2. aşamasının aynısı: serinin K1-K10'u iki blok birlikte
  (`kriterler.py` sha256 0247cb56a98d, `blocks` 2, `minPositiveBlocks` 2); karar kuralı serininki. Birleşim
  (`kombine.py` 2e6fe1f63908, iki blok): birleşik oran turtle'ın aynı iki bloktaki oranının en az 1,2 katıysa ve kural
  "Kaldı, kapatılır" değilse taban turtle + bu kural.
- **Bilgi olarak (önceden yazıldı):** 1. aşamanın tüm tablosu (ham ve göreli getiri); 2. aşamada çıkış nedenleri,
  long ve short ortalama R, adım başına açık pozisyon, turtle ile 45 günlük korelasyon.
- **Elle kontrol:** `_seri/portfoy_modeli.py` `crowd` kuralı (`div` eklenecek), blokların hepsinde birebir olmalı.
- **Yürütme sırası:**
  1. 1. aşama, seçim.
  2. Uygun özellik varsa (seçilen `div` ise stratejiye, testlere ve modele eklenir) strateji, araç ve testler
     commit.
  3. Turtle kontrol bloğu (2023-07 → 12) ve 2. aşamanın iki bloğu; elle kontrol.
  4. Kriterler, birleşim, karar, bilgi.
- **Sonuç (1. aşama, 2023-01 → 06):** 73 sembol (LIT ve ANT'nin vadeli API'de mumu yok). Çıktı `asama1.json` (sha256
  a7e7ad971ee5).

  | Özellik | Kapsam | H1 (Ocak-Mart) hi / lo: olay, göreli getiri | H2 (Nisan-Haziran) hi / lo | S: H1 / H2 / tüm (puan) | Uygun |
  |---|---|---|---|---|---|
  | tta | %84,9 | 1555, +%0,43 / 2302, −%0,51 | 991, +%0,50 / 1184, −%0,49 | −0,93 / −0,99 / −0,96 | Hayır: \|S\| < 1 |
  | ttp | %98,3 | 2871, −%0,51 / 1823, −%0,64 | 2034, +%0,09 / 2654, −%0,41 | −0,14 / −0,50 / −0,24 | Hayır: \|S\| < 1 |
  | div | %97,7 | 2421, −%0,40 / 1282, +%0,13 | 1949, −%0,21 / 1108, +%0,37 | +0,53 / +0,58 / +0,56 | Hayır: \|S\| < 1 |

- **Bilgi (önceden yazılan): ham 3 günlük getiri, hi / lo** (tüm; H1; H2): tta −%0,40 / +%0,89 (+%0,55 / +%2,20;
  −%1,89 / −%1,65); ttp +%0,74 / −%0,68 (+%2,00 / +%0,75; −%1,03 / −%1,67); div +%0,82 / −%0,84 (+%1,97 / +%0,08;
  −%0,62 / −%1,90).
- **Gözlemler (karardan sonra, bilgi):**
  - Üç özellikte de işaret iki çeyrekte aynı, ama etkiler küçük. En büyüğü tta: büyük hesapların long hesap oranı kendi
    geçmişine göre yüksek olan semboller 3 günde evrenin ~0,5 puan üstünde, düşük olanlar ~0,5 puan altında (yani
    büyük hesapların peşinden gitmek). Eşik 1 puandı, çünkü iki yönlü kuralda bacak başına ~0,5 puanlık fark, işlem
    başına ~%0,24'lük gidiş-dönüş maliyetinden sonra hedefe bir şey katamaz.
  - Göreli ve ham getirinin farklı olması, aşırı değerlerin zamanda kümelendiğini gösteriyor (bütün sembollerde aynı
    anda); EXP-044'teki gla'da olduğu gibi.
  - Pozisyonlanma verisi (EXP-044, 045) bu evrende ve 3 günlük ufukta sembol seçimi için zayıf; aile kapandı.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** Önceden yazılan seçim kuralını geçen özellik yok (|S| ≥ 1 şartı). 2.
  aşama, birleşim ve taban kuralı uygulanmaz.
- **Dosyalar:** deney raporu çalıştırılmadı (çalıştırma kaydında satır yok). EXP-044 ve 045'in 2. aşaması için
  hazırlanan kod (`crowding_signal.py` ve testi, deney raporuna `--metrics`, motorda `entry_time`) e1f96e9'da
  commit edildi ve bu commit'te geri alındı (gerçek veride hiç çalışmadı). `_seri/EXP-045/` ve saatlik özet
  (`data/binance_metrics/`) silindi. Modelde `crowd` kuralı, `run_blocks.py`'de "2023H2" etiketi, `kriterler.py` ve
  `kombine.py`'de blok sayısı ayarı kalıyor.

### EXP-046 · Piyasa yönünden arındırılmış sembol arası momentum, haftalık (pazartesi: son 14 günde piyasaya göre en güçlü 5 sembol long, en zayıf 5 short), 4h, 2020-07 → 2024-06 vadeli; turtle ile eşit sermayeli birleşim

- **Durum:** Kaldı (10 kriterden 6; ortalama R ve bileşik pozitif, short tarafı eksi). Taban kuralı tutmadı;
  taban turtle tek başına kalır. Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Seri, turtle'la ilişkisi düşük ve kendi başına pozitif ikinci bir kenar arıyor (EXP-043: karşı strateji
  kendini ödemeli). Sembol arası (kesitsel) momentum, zaman serisi trendinden (turtle) farklı bir şeye bahis: piyasanın
  yönüne değil, sembollerin birbirine göre gidişine. Long ve short eşit sayıda olduğu için piyasa yönüne açıklık
  küçük. Kripto literatüründe 1-4 haftalık geçmiş getirinin sonraki haftanın getirisini sembol arasında ayırdığı
  raporlandı (Liu, Tsyvinski ve Wu, "Common Risk Factors in Cryptocurrency", Journal of Finance, 2022; çoğu küçük
  coin, 2014-2018). Sorular: (1) o günün likit vadelilerinde, 2020-2024'te, maliyet sonrası pozitif mi; (2) turtle
  ile eşit sermayeli birleşim orana bir şey katıyor mu.
  - Önceki kanıt (aleyhte): EXP-013a (2026-06), 50 likit vadelide kesitsel momentum aileleri 7 pencerede günde
    %0,67-0,72; pencere sayısı artınca %0,04-0,05, temizlenmiş evrende −%0,17 ile +%0,20. O testler başka araçla
    (eski seçiciler, bugünün listesi) ve başka dönemde (2024-2026) yapıldı; bu deney serinin aracıyla, o günün
    listesiyle ve serinin bloklarında.
  - Beklenti: ortalama R 0 civarı (−0,05 ile +0,10), turtle ile 45 günlük korelasyon düşük ya da negatif, birleşimin
    oranı turtle'ın 0,9-1,2 katı. Hedefe yetmesi beklenmiyor.
- **Neden bu dönem ve sızıntı:** B (2020-07 → 2024-06, o günün likit vadelileri). A'nın listeleri (2018-2019'da 5-19
  sembol) 5'e 5 seçim için küçük, A çalıştırılmıyor. Turtle'ın bu dönemdeki sonuçlarını ve dönemin genel seyrini
  biliyorum; sembol arası momentumu bu dönemde çalıştırmadım (EXP-013 2024-2026'daydı). Ayarlar literatürden ve
  sabit: 14 gün (1-4 haftanın ortası), haftalık tutma, stop 3N (sadece aşırı hareketlere karşı; hafta içinde nadiren
  dolsun diye). Ayar aranmadı. Yön sızıntısına karşı K6 (long ve short ayrı ayrı ortalama R > 0).
- **Strateji:** `python/strategies/xs_momentum.py` (sha256 8c2375d52068, yeni; commit ed62610), boş `params`
  (varsayılanlar `lookback_days` 14, `atr_days` 20, `stop_n` 3).
  - Piyasa endeksi: deney raporu `--market-index` ile (aynı commit) her muma `mkt` ekler: blokta testteki sembollerin
    eşit ağırlıklı log endeksi. Her adımda, önceki mumu tam bir mum aralığı önce olan sembollerin log getirisi
    ortalaması kadar değişir. Sadece o ana kadarki kapanışlardan; liste blok başında seçildiği için ileriye bakma yok.
  - Pozisyon yokken, kapanışı pazartesi 00:00 UTC olan mumda (pazar 20:00 mumu): RS = ln(c / c_L) − (mkt − mkt_L),
    L 14 gün (84 mum; o mum tam 14 gün önce olmalı). RS > 0 long, RS < 0 short, puan |RS|. Giriş sonraki açılışta
    (pazartesi 00:00).
  - Stop sinyal kapanışından 3N (N: turtle'daki 20 günlük gerçek aralık); taşınmaz. Kâr hedefi yok.
  - Çıkış: kapanışı pazar 20:00 olan mumda karar, pazar 20:00 açılışında çıkış; pazartesi kapanışında bütün yerler boş.
    Bu mum eksikse pozisyon sonraki haftanın çıkışına kadar taşınır.
  - Seçimi motor yapar: `--score=quality` ile adaylar |RS|'ye göre sıralanır, `--max-side-positions=5` ile aynı yönde
    en fazla 5. Yani pazartesi piyasaya göre en güçlü 5 sembol long, en zayıf 5 short.
  - Komşuluk `lookback_days` (11 / 17 gün) ve `stop_n` (2,4 / 3,6) ±%20: 4 komşu (`neighborCount` 4).
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez, `--show-holdout`, komşulukla, 10
  pozisyon, `4h`, pencere 150 mum. `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + C′'nün ayarları
  (`--price-source=futures --sizing=risk --risk-pct=1 --margin=isolated --leverage=2 --funding=historical
  --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=24 --variants=1 --timeout-min=180`) + `--score=quality
  --max-side-positions=5 --market-index`.
  - `--variants=1`: bu kuralın ilk çalıştırması. EXP-013'teki momentum aileleri başka araç ve dönemdeydi; kayıtta
    bilgi olarak duruyor.
  - **Tavan tutar:** sermaye / 10 × 2 = sermayenin %20'si. 3N stop kabaca fiyatın %10-25'i; %1 risk için tutar
    sermayenin %4-10'u, tavana nadiren takılır. Brüt açıklık kabaca sermayenin %50-80'i, net açıklık 0'a yakın.
  - **Kontrol (yeniden çalışmıyor):** C′ (EXP-037 raporları: günde %0,119, en büyük blok düşüşü %41,1, oran 0,0029).
- **Kriterler ve karar:**
  - **Tek başına:** serinin kuralları, iki yönlü (`_seri/kriterler.py`, sha256 0247cb56a98d; `sides` both,
    `neighborCount` 4, beş blok). 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); K1-K9 →
    "Sağlam ama hedefin altında"; toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Birleşim (taban kuralı, önceden yazıldı):** `_seri/kombine.py` (sha256 2e6fe1f63908) ile turtle (C′) ve bu kural
    eşit sermaye, her blok başında yeniden eşitlenir; `base` turtle. Birleşik oran turtle'ın kendi oranının en az 1,2
    katıysa ve bu kural "Kaldı, kapatılır" değilse sonraki deneylerde taban turtle + bu kural olur; değilse turtle tek
    başına kalır. Birleşimin kriterleri bilgi olarak yazılır.
- **Bilgi olarak (karar değil, önceden yazıldı):** turtle ile 45 günlük pencere getirilerinin korelasyonu; çıkış
  nedenlerinin payı (süre / stop) ve ortalama R'leri; long ve short ortalama R; blok blok getiri ve düşüş; adım başına
  ortalama açık pozisyon; haftada açılan long ve short sayısı.
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 2d4195963d78; `xsmom` kuralı bu deney için eklendi; endeksi
  kendisi hesaplar), beş blok `futures 24 150 xsmom` ve `SIDE_CAP=5 STOP_N=3`, `EGRI` ile eğriler. Turtle eğrileri aynı
  modelle C′ raporlarından (`futures 24 150 turtle`, `EGRI`); bu da kontrolün yeniden elle kontrolü. Hepsi birebir
  aynı olmalı.
- **Yürütme sırası:**
  1. Beş blok, her biri bir kez.
  2. Elle kontrol ve eğriler.
  3. Kriterler (C′ için de), birleşim, karar, bilgi.
- **Sonuç (beş blok, raporlar `data/experiments/EXP_046_Kesitsel_momentum_<blok>_20261204-06xx`):**

  | Blok | İşlem | Getiri | En büyük düşüş |
  |---|---|---|---|
  | 2020H2 | 260 | +%32,12 | %8,5 |
  | 2021 | 518 | +%1,79 | %14,2 |
  | 2022 | 472 | +%4,75 | %7,8 |
  | 2023 | 520 | +%43,96 | %12,8 |
  | 2024H1 | 240 | −%9,31 | %14,0 |

  | Kriter | Değer | |
  |---|---|---|
  | K1 ort. R > 0, ×1,5'te > 0 | +0,032R / +0,028R (2010 işlem) | Geçti |
  | K2 PF ≥ 1,2 | 1,163 | Kaldı |
  | K3 bileşik > 0, en iyi blok çıkınca > 0 | +%83,94; 2023 çıkınca +%27,77 | Geçti |
  | K4 en az 4 blok artı | 4/5 | Geçti |
  | K5 pozitif pencere ≥ %60 | 19/35 (%54,3) | Kaldı |
  | K6 long ve short ayrı ayrı ort. R > 0 | long 980 işlem +0,082 (net +942); short 1030 işlem −0,015 (net −209) | Kaldı |
  | K7 en iyi 3 sembol çıkınca net > 0 | +733; TRB, RUNE, FTM çıkınca +236 | Geçti |
  | K8 komşuluk | `lookback_days` 11: +420, PF 1,12; 17: +388, PF 1,11; `stop_n` 2,4: +676, PF 1,15; 3,6: +495, PF 1,17 | Geçti |
  | K9 her blokta düşüş ≤ %35 | en büyüğü %14,2 | Geçti |
  | K10 günde ≥ %0,5 | %0,042 (1450 gün) | Kaldı |

  - Oran (günlük bileşik / en büyük blok düşüşü) 0,0030; C′ 0,0029 (1,03 kat). R/gün +0,045; %0,5/gün için işlem
    başına risk ~%11 gerekirdi. Fonlama +134 USDT (alınan), komisyon 171 USDT.
  - **Birleşim** (`kombine.py`, turtle C′ ile eşit sermaye): 10 kriterden 8 (K5 14/35 ve K10 kaldı), günde %0,086,
    en büyük blok düşüşü %31,1, oran 0,0028; turtle'ın 0,96 katı (eşik 1,2). 45 günlük pencere korelasyonu 0,22.
    Eğri kontrolü (birleşik eğrinin blok sonu ile raporların farkı) en fazla 0,0003 puan.
  - **Elle kontrol:** model (`xsmom`, endeksi kendisi hesaplar) beş blokta birebir: 260/260, 518/518, 472/472,
    520/520, 240/240, en büyük net farkı 0,0000. Turtle C′ aynı modelle: 91/91, 197/197, 181/181, 176/176, 107/107.
- **Bilgi (önceden yazılan):**
  - Çıkış: süre (pazar) 1785 işlem (%88,8), ort. +0,136R; stop 164 (%8,2), −1,00R; tasfiye 22 (%1,1; 19'u short),
    −0,67R; veri sonu 39 (%1,9), +0,03R.
  - Adım başına ortalama açık pozisyon 8,99-9,41. Yön sınırı yüzünden atlanan aday 32 / 138 / 174 / 76 / 52.
  - 206 hafta: 156'sında 5 long + 5 short, 50'sinde 4 long + 5 short (aşağıda).
  - Haftalık sepet (işlemlerin giriş-çıkış fiyatından, eşit ağırlık): long sepeti ortalama +%1,93, short sepeti +%0,90;
    fark +%1,04, haftaların %52'sinde artı.
- **Gözlemler (karardan sonra, bilgi):**
  - Momentum farkı var ama gürültülü: long sepeti short sepetini ortalama haftada ~1 puan geçiyor, ama haftaların
    sadece yarısında. Kârın hepsi long tarafından; short sepeti de çoğu blokta yükseldiği için short'lar başabaş
    altında (K6).
  - Tek başına oran turtle'ınkiyle aynı (0,0030 ve 0,0029), korelasyon düşük (0,22). Eşit sermayede bu kuralın riski
    turtle'ın kabaca üçte biri (blok düşüşü %14 ve %41); birleşim getiriyi de düşüşü de aynı oranda azalttı.
    Riskleri dengeleyen ağırlıkla bile korelasyon 0,22'de çeşitlendirme oranı en fazla ~√(2 / 1,22) ≈ 1,28 kat
    artırabilir; hedef için gereken ~5 kat (0,0029 → ~0,014).
  - **Veri sonu ve yer:** verisi blok içinde biten sembolde (BZRX 2021-12-19, eski BTT 2022-01-26) açık pozisyon
    motorun veri sonu kuralıyla sembolün son kapanışından kapanıyor ama yeri blok sonuna kadar dolu kalıyor; 2022'nin
    48 haftasında 4 long açıldı (2021'de 2 hafta). Motorun mevcut kuralı, model de aynısını yapıyor; etkisi küçük.
  - **Tasfiyeler:** çok oynak sembollerde (ör. XRP, 2021-01) 3N stop, 2x izole marjinin tasfiye noktasından (~%50)
    uzak; pozisyon stoptan önce tasfiye oluyor, zarar 1R'nin altında (ort. −0,67R).
- **Karar ve gerekçe:** **Kaldı.** K1, K3, K4, K7, K8, K9 geçti; K2 (PF 1,16), K5 (%54), K6 (short −0,015R) ve K10
  kaldı. Ortalama R ve bileşik pozitif olduğu için "kapatılır" değil. Birleşim turtle'ın 0,96 katı: taban turtle tek
  başına kalır.
- **Dosyalar:** strateji (`xs_momentum.py`), testi ve deney raporunun `--market-index` ayarı ed62610'da; EXP-047
  (aynı haftalık kesitsel çerçeve, fonlamayla) kullanacağı için kalıyor; aile kapanırsa silinecek. `_seri/` altında
  ayar, kriter, birleşim ve model çıktıları (`_seri/EXP-046/`) birleşim bitince silindi; raporlar
  `data/experiments/` altında (git dışı). Modelde `xsmom` kuralı kalıyor.

### EXP-047 · Sembol arası fonlama, haftalık (pazartesi: son 7 günün fonlaması evren medyanının en çok altında olan 5 sembol long, en çok üstünde olan 5 short), 4h, 2020-07 → 2024-06 vadeli; turtle ile eşit sermayeli birleşim

- **Durum:** Kaldı (10 kriterden 6; ortalama R ve bileşik pozitif, short tarafı eksi). Taban kuralı tutmadı; taban
  turtle tek başına kalır. Haftalık kesitsel aile (EXP-046, 047) burada bırakıldı, kodu silindi. Ayar çalıştırmadan
  önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-046'nın haftalık, piyasa yönünden arındırılmış çerçevesinde başka bir kenar: fonlama. Fonlaması
  evrenin geri kalanından yüksek olan vadelide long'lar kalabalık; short'u fonlama alır. Fonlaması düşük (çoğu zaman
  eksi) olanda short'lar kalabalık; long'u fonlama alır. Kural iki bacakta da taşıma kazanıyor ve kalabalığın tersinde
  duruyor. Sorular: (1) maliyet ve fiyat hareketi sonrası pozitif mi; (2) turtle ile birleşim orana bir şey katıyor mu.
  - Önceki kanıt: delta-nötr fonlama (EXP-027) fonlamayı topluyor ama küçük (4 yılda +%38,8, 1x); fonlama taşıması
    EXP-013b'de holdout'ta eksi; kalabalık long kırılımlar turtle'da kötü değil (EXP-037: +0,75R); pozisyonlanma
    verisi 3 günde zayıf (EXP-044, 045); EXP-046'da güçlü sembolleri long almak kârlıydı. Fonlaması yüksek semboller
    çoğunlukla son dönemin güçlüleri; short bacağının fiyat tarafı EXP-046'nın tersine düşebilir.
  - Beklenti: alınan fonlama artı (iki bacakta), fiyat bacağı eksi; ortalama R −0,10 ile +0,05 arası, turtle ile
    korelasyon düşük ya da eksi, birleşimin oranı turtle'ın 0,8-1,1 katı. Hedefe yetmesi beklenmiyor.
- **Neden bu dönem ve sızıntı:** EXP-046 ile aynı (B; A'nın listeleri küçük ve 2018-2019'da vadeli fonlama yok).
  Fonlama kesitini bu dönemde sıralamadım; EXP-037'de turtle'ın kırılım anındaki fonlamasına baktım. Ayarlar sabit: 7
  gün (bir haftalık fonlama: Binance'te 21 ödeme), takvim, stop ve seçim EXP-046'nın aynısı. Ayar aranmadı. Yön
  sızıntısına karşı K6.
- **Strateji:** `python/strategies/xs_momentum.py` 1.1 (sha256 a5a3cadd849f; commit 0b09f61), `params` {"signal":
  "funding"} (varsayılanlar `funding_days` 7, `atr_days` 20, `stop_n` 3; `lookback_days` kullanılmıyor).
  - Fonlama: `--funding=historical` her mumun `fr` alanına mumun (açılış, kapanış] aralığındaki fonlama oranlarının
    toplamını yazar (EXP-027). `--market-index` aynı mumda testteki sembollerin `fr` medyanını `mfr` olarak ekler
    (aynı commit). Medyan, çünkü sakin haftalarda sembollerin çoğu taban fonlamada (8 saatte %0,01). Ortalamaya göre
    hepsi eşit puan alır ve motor eşitliği ada göre bozardı; medyana göre farkları tam 0 ve girmezler.
  - Pozisyon yokken, kapanışı pazartesi 00:00 UTC olan mumda: FR = son 7 günün 42 mumunda (sinyal mumu dahil,
    kesintisiz) (fr − mfr) toplamı. Bir mumda biri yoksa giriş yok. FR < 0 long, FR > 0 short, FR = 0 giriş yok; puan
    |FR|. Giriş sonraki açılışta.
  - Stop 3N, çıkış (pazar 20:00), seçim (`--score=quality --max-side-positions=5`) EXP-046'daki gibi.
  - Komşuluk `funding_days` (6 / 8) ve `stop_n` (2,4 / 3,6) ±%20: 4 komşu (`neighborCount` 4).
- **Çalıştırma:** EXP-046'nın aynısı (`_seri/run_blocks.py` d24f5c483121, `EXP-025_hazirlik/universe.json`
  e93c64316fba, C′'nün ayarları + `--score=quality --max-side-positions=5 --market-index`, `--variants=1`, 10 pozisyon,
  4h, pencere 150 mum, her blok bir kez, `--show-holdout`), sadece `params` {"signal": "funding"}.
  - `--variants=1`: bu kuralın ilk çalıştırması (EXP-013b'nin taşıması başka araç, dönem ve kuraldı).
  - Kontrol (yeniden çalışmıyor): C′ (günde %0,119, en büyük blok düşüşü %41,1, oran 0,0029).
- **Kriterler ve karar:** EXP-046'nın aynısı. Tek başına `kriterler.py` (0247cb56a98d; `sides` both, `neighborCount`
  4); birleşim `kombine.py` (2e6fe1f63908) turtle C′ ile, taban kuralı aynı (oran turtle'ın en az 1,2 katı ve kural
  "Kaldı, kapatılır" değil).
- **Bilgi olarak (karar değil, önceden yazıldı):** alınan fonlama (toplam, long ve short ayrı); çıkış nedenleri ve
  ortalama R'leri; long ve short ortalama R; blok blok getiri ve düşüş; haftada açılan long ve short sayısı; turtle ile
  45 günlük korelasyon; aynı hafta EXP-046'nın long aldığı sembollerden bu kuralın short aldıklarının payı (ve tersi).
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 1d0b955de68a; `xsmom` kuralına `SIGNAL=funding` eklendi; medyanı
  kendisi hesaplar), beş blok `futures 24 150 xsmom` ve `SIGNAL=funding SIDE_CAP=5 STOP_N=3`, `EGRI` ile eğriler.
  Turtle eğrileri EXP-046'daki gibi C′ raporlarından yeniden. Hepsi birebir aynı olmalı.
- **Yürütme sırası:** beş blok; elle kontrol ve eğriler; kriterler, birleşim, karar, bilgi.
- **Sonuç (beş blok, raporlar `data/experiments/EXP_047_Kesitsel_fonlama_<blok>_20261204-07xx`):**

  | Blok | İşlem | Getiri | En büyük düşüş |
  |---|---|---|---|
  | 2020H2 | 255 | +%16,80 | %8,0 |
  | 2021 | 507 | +%21,07 | %11,5 |
  | 2022 | 463 | +%6,03 | %7,2 |
  | 2023 | 502 | −%0,70 | %13,8 |
  | 2024H1 | 228 | +%2,73 | %9,1 |

  | Kriter | Değer | |
  |---|---|---|
  | K1 ort. R > 0, ×1,5'te > 0 | +0,023R / +0,018R (1955 işlem) | Geçti |
  | K2 PF ≥ 1,2 | 1,104 | Kaldı |
  | K3 bileşik > 0, en iyi blok çıkınca > 0 | +%52,96; 2021 çıkınca +%26,34 | Geçti |
  | K4 en az 4 blok artı | 4/5 | Geçti |
  | K5 pozitif pencere ≥ %60 | 19/35 (%54,3) | Kaldı |
  | K6 long ve short ayrı ayrı ort. R > 0 | long 1030 işlem +0,058 (net +620); short 925 işlem −0,016 (net −161) | Kaldı |
  | K7 en iyi 3 sembol çıkınca net > 0 | +459; BNB, THETA, TRB çıkınca +181 | Geçti |
  | K8 komşuluk | `funding_days` 6: +517, PF 1,15; 8: +360, PF 1,11; `stop_n` 2,4: +592, PF 1,14; 3,6: +347, PF 1,12 | Geçti |
  | K9 her blokta düşüş ≤ %35 | en büyüğü %13,8 | Geçti |
  | K10 günde ≥ %0,5 | %0,029 (1450 gün) | Kaldı |

  - Oran 0,0021; C′ 0,0029 (0,74 kat). R/gün +0,031; %0,5/gün için işlem başına risk ~%16 gerekirdi. Alınan fonlama
    +324 USDT (long +153, short +172), komisyon 176 USDT.
  - **Birleşim** (turtle C′ ile eşit sermaye): 10 kriterden 8 (K5 17/35 ve K10 kaldı), günde %0,081, en büyük blok
    düşüşü %28,1, oran 0,0029; turtle'ın 1,00 katı (eşik 1,2). 45 günlük pencere korelasyonu 0,38. Eğri kontrolü en
    fazla 0,0003 puan.
  - **Elle kontrol:** model (`xsmom`, `SIGNAL=funding`, medyanı kendisi hesaplar) beş blokta birebir: 255/255, 507/507,
    463/463, 502/502, 228/228, en büyük net farkı 0,0000. Turtle C′ yine 752/752.
- **Bilgi (önceden yazılan):**
  - Fiyat ve fonlama, yöne göre: long'lar fiyatta +467, fonlamada +153 (net +620); short'lar fiyatta −332, fonlamada
    +172 (net −161).
  - Çıkış: süre 1735 (%88,7), +0,137R; stop 183 (%9,4), −0,99R; tasfiye 7 (%0,4), −0,72R; veri sonu 30 (%1,5), −0,18R.
  - Adım başına ortalama açık pozisyon 8,62-9,19. Yön sınırı yüzünden atlanan aday 148 / 765 / 1505 / 1327 / 353.
  - 206 hafta: 143'ünde 5 + 5; 50'sinde 5 long + 4 short; 13'ünde 0-3 short (7 haftada hiç).
  - Haftalık sepet (iki yönün de olduğu 199 hafta): long sepeti +%1,55, short sepeti +%0,48; fark +%1,07, haftaların
    %51'inde artı.
  - EXP-046 ile örtüşme (aynı hafta, aynı sembol): bu kuralın long'larının %19'u EXP-046'da da long, %10'u short;
    short'larının %11'i EXP-046'da da short, %9'u long. İki kural büyük ölçüde farklı semboller seçiyor.
  - Turtle ile korelasyon 0,38.
- **Gözlemler (karardan sonra, bilgi):**
  - Taşıma çalışıyor ama küçük: iki bacak da fonlama alıyor (4 yılda +324 USDT, 1000'lik sermayede). Short bacağı
    fiyatta kaybediyor: fonlaması yüksek semboller medyanın üstünde ama yine de yükselen piyasada yükselmiş. Medyana
    göre fark (long − short) haftada ~1 puan, ama haftaların yarısında.
  - Short adayı az olan haftalar: sakin haftalarda sembollerin çoğu tam taban fonlamada (FR = 0, giriş yok), medyanın
    üstünde kalan az.
  - **Haftalık kesitsel aile (EXP-046, 047):** ikisi de kendi başına artı (günde %0,042 ve %0,029) ama oranları
    turtle'ınkini geçmiyor (0,0030 ve 0,0021); birleşimler 0,96 ve 1,00 kat. Korelasyon 0,22-0,38'de riskleri
    dengeleyen ağırlıkla bile çeşitlendirmenin üst sınırı ~1,2-1,3 kat; hedef ~5 kat istiyor. Aile burada bırakıldı.
- **Karar ve gerekçe:** **Kaldı.** K1, K3, K4, K7, K8, K9 geçti; K2 (PF 1,10), K5 (%54), K6 (short −0,016R) ve K10
  kaldı. Birleşim turtle'ın 1,00 katı: taban turtle tek başına kalır.
- **Dosyalar:** strateji (`xs_momentum.py` 1.0 ve 1.1), testi ve deney raporunun `--market-index` ayarı (`mkt`, `mfr`)
  ed62610 ve 0b09f61'de commit edildi; aile bırakıldığı için bu commit'te geri alındı (kod e5847fc ile aynı). Modelde
  `xsmom` kuralı kalıyor. `_seri/EXP-047/` silindi; raporlar `data/experiments/` altında (git dışı).

### EXP-048 · Harmonik formasyonlarda yeni çıkış ve giriş ayarları: 4 aylık tarama (2026-08 → 2026-11, 50 vadeli, 1h), aday çıkarsa 2023 → 2024-04'te doğrulama

- **Durum:** Kaldı, kapatıldı. 12 ayarın hiçbiri aday olmadı (hepsi yalnızca E1'i geçti); doğrulama çalışmadı. Ayar
  çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Kullanıcının isteği (2026-12-04): harmonikte yeni ayarlar denensin, önce 4 aylık getiriye bakılsın; orada
  hedefi verirse uzun döneme geçilsin. Harmonik Portföy'ün güzel backtest'i replay hatasıydı (EXP-016); düzeltilince 1x'te
  bile işlem başına zarar. Sebebi büyük ölçüde stop: hedef mesafesinin %20'si kadar yakın, işlemlerin %48-51'i giriş
  mumunda stop. Soru: daha geniş stop, farklı hedef ya da girişte teyit harmonik formasyonları kârlı yapar mı?
  - Önceki kanıt zayıf: EXP-016 düzeltilmiş (günde −%3,9 ile −%6,1, 12x), EXP-017 (50 sembolde 1h, 1 yıl −%19), EXP-020
    (PF 0,54), paper'lar (EXP-005-009) zararda.
  - Beklenti: ayarların çoğunda ortalama R −0,15 ile +0,05 arası; hedefi geçen ayar beklenmiyor. 12 ayarda biri şansla
    geçebilir; bu yüzden aday doğrulamasız kabul edilmez.
- **Neden bu dönem ve sızıntı:** 2026-08-01 → 2026-11-30 (122 gün), en yeni 4 ay (kullanıcının isteği).
  - Bu dönem EXP-021/022/024'te gösterildi (piyasanın yönü biliniyor). Eski harmonik ayarlar bu dönemde paper'da koştu
    (EXP-005-008). Buradaki 12 ayar bu dönemde hiç çalışmadı.
  - Dönem bir tarama dönemi, holdout değil: deney raporunun 60/20/20 bölmesine bakılmaz, `--show-holdout` ile tamamı
    görülür, karar pencerenin tamamıyla. Görülmemiş veri adımı doğrulamadır (aşağıda).
  - Duman testi (bu kayıttan önce): 2026-07-20 → 07-24, tek ayar (S05-T2-O), `--no-log`; motorun çalıştığını ve süreyi
    görmek için. Sonucu kararda yok.
- **Strateji:** `python/strategies/pine_harmonic_patterns.py` (sha256 6b39c98eda5d; son değişiklik 0477e23), dosya
  değişmiyor; ayarlar `--params` ile.
  - Ortak: `recent_signal_bars` 3, `min_reward_risk` 0,5, `exit_mode` single. Gerisi varsayılan: 16 formasyon (ikili
    tepe/dip kapalı), zigzag 5/10/15/20/25, hata payı %10, repaint açık, trend/ADX/HTF filtreleri kapalı, formasyon
    seçimi yok.
  - 12 ayar = stop × hedef × giriş:
    - Stop: **S05** hedef mesafesinin 0,5'i (RR 2), **S10** 1,0'ı (RR 1), **SX** X noktası (formasyonun geçersizleştiği
      yer). D'nin X'in ötesinde olduğu formasyonlarda (ör. Yengeç) X stopu ters tarafta kalır, giriş olmaz.
    - Hedef: **T1** ilk hedef (çoğu formasyonda AD'nin %38,2 geri çekilmesi), **T2** ikinci hedef (%61,8).
    - Giriş: **A** anında (sinyal mumunun kapanışı, sonraki açılışta dolum), **O** teyitli (fiyat 8 mum içinde kapanışla
      hedefe giden yolun %10'unu geçince; önce stop seviyesi görülürse iptal).
  - Eski aday (EXP-016) S=0,2, T2, anında ve 6 seçili formasyondu; burada yok.
- **Çalıştırma:** `_seri/EXP-048/calistir48.py` (sha256 e4b3e625a00b), her ayar bir kez, başlangıçlar 120 sn arayla
  (Binance istek sınırı), her rapor `--jobs=2`.
  - Evren `_seri/EXP-048/universe_2026_08.json` (sha256 e20ed4ae4dfa): 2026-08-01 itibarıyla USDT-M perpetual (coin
    dayanaklı, stabil ve altın tabanlar hariç, 2026-07-01'den önce listelenmiş), Temmuz 2026 hacmine göre ilk 50. Binance
    fapi'den (exchangeInfo + günlük mumlar); 643 aday, 1'i (GAIB) mum vermedi. VANRY sonradan delist (SETTLING).
  - Ayarlar: `--price-source=futures --sizing=risk --risk-pct=1 --margin=isolated --leverage=5 --funding=historical
    --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=24`, 10 pozisyon, `--score=quality`, 1h, pencere 500
    mum, `--variants=12`.
  - Kaldıraç 5x (serideki 2x değil): 10 pozisyonda pozisyon tavanı 2x'te sermayenin %20'si. 1h harmonik stoplarının
    çoğunda (%1-5) bu tavan risk bazlı büyüklüğü keser, sonuç riskle ölçeklenmez. 5x'te tavan %50; tasfiye ~%19 ters
    harekette.
  - Komşuluk yok (tarama); doğrulamada var.
- **Kriterler (tarama):** `_seri/EXP-048/tarama48.py` (sha256 31e6c8c07c8f), maliyet ×1, pencerenin tamamı:
  - E1 ≥ 100 kapanan işlem. E2 maliyet ×1,5'te ortalama R > 0. E3 PF (para) ≥ 1,3. E4 günlük bileşik getiri / en büyük
    düşüş ≥ 0,0167 (risk ölçeklenince günde %0,5'e en fazla %30 düşüşle).
  - Dördü de → "Aday"; değilse "Kaldı". Hiç aday yoksa deney "Kaldı" ve harmonik bu 12 ayarla kapanır.
- **Doğrulama (yalnızca aday varsa):** oranı en yüksek en fazla 3 aday, ayar değişmeden.
  - 2023-01-01 → 2024-04-30, dört 4 aylık pencere. Evren B'nin o yılki listesi (`EXP-025_hazirlik/universe.json`
    e93c64316fba): 2023 pencerelerinde 2023 listesi, 2024-01 → 04'te 2024H1 listesi. Aynı ayarlar, artı komşuluk
    (`stop_loss_target_ratio` ±%20; SX'te `error_percent` ±%20).
  - Harmonik bu dönemde test edilmedi (Haziran 2026 pencereleri 2025-04'ten başlıyor).
  - Geçme: dört pencere birlikte E1-E4 (bileşik günlük getiri / en büyük pencere düşüşü), en az 3 pencerede getiri > 0,
    her komşunun dört penceredeki toplam net kârı > 0. Geçen ayar ileriye dönük paper teste önerilir (kullanıcı karar
    verir).
- **Bilgi (karar değil):** long ve short ortalama R; kazanma oranı; giriş mumunda kapanan işlem payı (EXP-016'da %48-51);
  çıkış nedenleri; tasfiye; fonlama ve komisyon; stop, hedef ve girişin ortalama etkisi.
- **Elle kontrol:** formasyon tespiti bağımsız olarak yeniden yazılamayacak kadar büyük (2400 satır), kontrol iki yoldan:
  - Geleceği görme testi: en iyi ayar `--end=2026-10-15` ile yeniden çalışır; o güne kadar kapanan işlemler tam ayrıca
    aynı olmalı (giriş/çıkış zamanı, fiyat, sebep). Sonra gelen mumlar önceki kararları değiştirmemeli.
  - Hesap: her raporda işlemlerin net kârları toplamı = bitiş − başlangıç sermayesi (açık pozisyon kalmadıysa).
- **Yürütme sırası:** 12 ayar; tarama kriterleri; kontrol; aday varsa doğrulama; karar, bilgi, temizlik.
- **Sonuç (12 ayar, raporlar `data/experiments/EXP_048_Harmonik_tarama_<ayar>_20261204-15xx`; maliyet ×1, pencerenin
  tamamı, 122 gün):**

  | Ayar | İşlem | Kazanma | Ort. R | ×1,5'te R | PF | Getiri | Günlük | En büyük düşüş | Oran |
  |---|---|---|---|---|---|---|---|---|---|
  | S05-T1-A | 4699 | %28,7 | −0,547 | −0,671 | 0,67 | −%99,9 | −%5,40 | %99,9 | −0,054 |
  | S05-T1-O | 4330 | %28,8 | −0,550 | −0,687 | 0,66 | −%99,7 | −%4,77 | %99,8 | −0,048 |
  | S05-T2-A | 1020 | %30,1 | −0,244 | −0,290 | 0,73 | −%80,4 | −%1,33 | %84,2 | −0,016 |
  | S05-T2-O | 1164 | %30,8 | −0,262 | −0,337 | 0,75 | −%81,3 | −%1,37 | %82,1 | −0,017 |
  | S10-T1-A | 2483 | %45,8 | −0,283 | −0,336 | 0,65 | −%95,3 | −%2,47 | %95,7 | −0,026 |
  | S10-T1-O | 2477 | %44,5 | −0,312 | −0,373 | 0,71 | −%97,0 | −%2,84 | %97,4 | −0,029 |
  | S10-T2-A | 476 | %46,6 | −0,135 | −0,152 | 0,79 | −%42,4 | −%0,45 | %50,0 | −0,009 |
  | S10-T2-O | 707 | %45,0 | −0,191 | −0,200 | 0,74 | −%63,6 | −%0,82 | %68,6 | −0,012 |
  | SX-T1-A | 1960 | %40,9 | −0,577 | −0,716 | 0,74 | −%86,7 | −%1,64 | %87,4 | −0,019 |
  | SX-T1-O | 1219 | %46,6 | −0,189 | −0,261 | 0,73 | −%77,5 | −%1,21 | %79,3 | −0,015 |
  | SX-T2-A | 1024 | %35,7 | −0,386 | −0,523 | 0,77 | −%62,0 | −%0,79 | %67,9 | −0,012 |
  | SX-T2-O | 793 | %45,3 | −0,096 | −0,157 | 0,87 | −%36,9 | −%0,38 | %46,8 | −0,008 |

  - E1 (≥ 100 işlem) hepsinde geçti; E2, E3, E4 hiçbirinde. En iyisi SX-T2-O (X stopu, ikinci hedef, teyitli giriş):
    −%36,9.
  - Atlanan sembol yok; VANRY'nin verisi delistte bitiyor (veri sonu kuralı).
- **Bilgi (önceden yazılan):**
  - Maliyetsiz (komisyon ve kayma yok, fonlama var) ortalama R: S05-T1 −0,13; S05-T2 −0,08/−0,07; S10-T1 −0,09/−0,13;
    S10-T2 −0,04/−0,12; SX-T1 −0,04/−0,01; SX-T2 −0,003 (A) ve +0,036 (O, PF 1,05, +%16,1). Formasyonların brüt kenarı
    sıfıra yakın; komisyon ve kayma işlem başına 0,07-0,54R (stop ne kadar yakınsa R cinsinden o kadar büyük).
  - Giriş mumunda kapanan işlem: S05-T1 %49-51 (EXP-016'daki sorunun aynısı: ilk hedefin yarısı çok yakın), S10-T1
    %34-37, SX-T1 %16-37, T2'li ayarlar %7-22.
  - Ortalama etki (ort. R; parantezde maliyetsiz): stop S05 −0,40 (−0,10), S10 −0,23 (−0,10), SX −0,31 (−0,00); hedef T1
    −0,41 (−0,09), T2 −0,22 (−0,05); giriş anında −0,36 (−0,07), teyitli −0,27 (−0,07).
  - Long ve short her ayarda ayrı ayrı eksi (long −0,09 ile −0,59, short −0,09 ile −0,56).
  - Tasfiye: ayar başına 2-17 işlem, ortalama −0,61 ile −0,85R (5x izolede stopu ~%19'dan uzak oynak coinler).
  - Fonlama küçük (−20 ile +5 USDT); komisyon 193-720 USDT (1000'lik sermayede).
- **Elle kontrol:**
  - Hesap: 12 raporun hepsinde işlemlerin net kâr toplamı = sermaye farkı (en büyük fark 0,006 USDT).
- Geleceği görme testi: SX-T2-O `--end=2026-10-15` ile yeniden çalıştı (rapor `EXP_048_Harmonik_kesik_SX_T2_O_20261204-1551`).
    O güne kadar kapanan 494 işlemin 494'ü tam rapordakiyle birebir aynı (sembol, yön, giriş/çıkış zamanı ve fiyatı,
    sebep); net kâr farkı 0,0000. Sonra gelen mumlar önceki kararları değiştirmiyor.
- **Gözlemler (karardan sonra, bilgi):** Harmonik formasyonların 1h'de, 50 likit vadelide brüt kenarı sıfır civarında.
  Stopu genişletmek giriş mumundaki stopları azaltıyor ama kenar yaratmıyor; maliyet her ayarda farkı eksiye çeviriyor.
  Eski 12x portföyün paper sonucu (−%46,6, EXP-005) ve düzeltilmiş backtest'i (EXP-016) ile uyumlu.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** Hiçbir ayar E2-E4'ü geçmedi; aday yok, doğrulama çalışmadı. Harmonik
  formasyonlar bu 12 ayarla kapandı.
- **Dosyalar:** strateji dosyası değişmedi. `_seri/EXP-048/` (evren, çalıştırıcı, kriter ve kontrol script'leri,
  günlükler) silindi; raporlar `data/experiments/` altında (git dışı).

### EXP-049 · BTC'nin saatlik hareketinin altcoinlere gecikmeli yansıması, iki aşama: 2022'de ölçüm ve seçim, 2023 → 2024-06'da ölçümün tekrarı (1h, vadeli, o günün listeleri)

- **Durum:** Kaldı, kapatıldı (1. aşamada seçim kuralını geçen ayar yok; 2. aşama çalışmadı). Ayar çalıştırmadan önce
  sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** BTC bir saatte büyük hareket yaptığında bazı altcoinler o saatte BTC'ye olağan tepkilerinin altında kalır
  ve sonraki saatlerde arayı kapatır. Geride kalanları BTC'nin yönünde (doğrudan ya da BTC'ye karşı korumalı) 1-4 saat
  tutmak maliyetten sonra pozitif mi? Seri boyunca kurallar 4h/1d fiyat kalıplarıydı; saatlik, BTC'ye bağlı bir kenar
  ölçülmedi. Pozisyonlar saatler sürdüğü için turtle'la ilişkisi düşük olur.
  - Önceki kanıt: bu tür gecikmenin çoğu dakikalar içinde kapanır; 1h'de büyük kısmı aynı saatte biter. 1h'de yakın
    stoplu kurallar maliyete yenildi (EXP-048: işlem başına 0,07-0,54R).
  - Beklenti: geride kalanların sonraki 1-4 saatteki BTC yönündeki brüt hareketi 0-15 bps; maliyet ×1,5 (doğrudan 36
    bps, korumalı ~65 bps) sonrası eksi. Seçim kuralını geçen ayar beklenmiyor.
- **Neden bu dönem ve sızıntı:** EXP-044'ün iki aşamalı çerçevesi. 1. aşama 2022 (`EXP-025_hazirlik/universe.json`,
  sha256 e93c64316fba, 2022 bloğu, 78 sembol); 2. aşama 2023 (75) ve 2024-01 → 06-19 (69) blokları.
  - Bu dönemlerin genel seyrini biliyorum (2022 düşüş, 2023-2024 başı yükseliş); seri 4h/1d mumlarını çok kullandı.
    1h mumlarında altcoinlerin BTC'ye göre gecikmesine hiç bakmadım.
  - Yön sızıntısına karşı: işlem BTC'nin yönünde ve iki yönde simetrik; seçimde yukarı ve aşağı saatler ayrı ayrı pozitif
    olmalı.
- **Ölçüm:** `_seri/EXP-049/asama.py` (sha256 9cd961abdbd1), Binance vadeli 1h mumları (fapi; ilk çalıştırmada indirilip
  `_seri/EXP-049/mum/` altına yazılır).
  - Olay: BTC'nin saatlik log getirisi rb, son 168 saatin (o saat hariç) standart sapmasının en az Z katı; s = rb'nin
    işareti. Bir ayarda olaylar çakışmaz: olay ancak önceki sayılan olaydan en az H saat sonraysa sayılır.
  - Her altcoin için son 168 saatte aynı saatin betası b0 ve bir saat gecikmeli betası b1. Gecikme g = s × ((b0 + b1)
    × rb − altcoinin o saatki getirisi). Toplam beta, çünkü sürekli bir saat geç tepki veren coin aynı saatin betasına
    göre geride görünmez (script sahte veriyle sınanırken görüldü, ilk hâli b0'dı). Uygun altcoin: o saatten 170 önce ile
    5 sonrası arasındaki mumların hepsi var; en az 9 uygun altcoin yoksa saat sayılmaz.
  - Geride kalanlar: g'ye göre ilk üçte bir (eşitlikte ada göre). Giriş sonraki saatin açılışı, çıkış H saat sonraki
    açılış. Doğrudan: s × altcoinin getirisi. Korumalı: ondan b0 × s × BTC'nin aynı aralıktaki getirisi çıkarılır.
  - Maliyet (gidiş-dönüş): bacak başına 2 × (10 + 2) = 24 bps, serinin komisyon ve kaymasıyla aynı; korumalıda 24 ×
    (1 + |b0|). Fonlama yok sayılır (en fazla 4 saat; 8 saatlik ödeme ortalamada ~1 bps).
  - Saat değeri: geride kalanların ortalaması (brüt, net, net ×1,5). İstatistik saat değerleri üzerinden, çünkü aynı
    saatteki altcoinler birbirine bağlı.
  - 12 ayar: Z {2, 3} × H {1, 2, 4} × biçim {doğrudan, korumalı}.
- **Seçim kuralı (1. aşama):** uygun ayar = her yarıda (sinyal kapanışı 2022-07-01'den önce / sonra) en az 50 olay
  saati ve net ×1,5 ortalaması > 0; tüm yılda net ×1,5 > 0 ve t ≥ 3; yukarı ve aşağı saatlerde ayrı ayrı net ×1,5 > 0.
  Uygunlardan tüm yıl net ×1,5'i en büyük olan seçilir. Uygun yoksa deney burada biter: "Kaldı, kapatıldı".
- **2. aşama (seçilen ayar, ayar değişmeden):** 2023 ve 2024H1 bloklarında aynı ölçüm. Her blokta net ×1,5 > 0 ve
  birleşik t ≥ 2 ise "Ölçüm tuttu": portföy testi EXP-050 olarak ayrıca kaydedilir (araçta stratejiye BTC mumlarını
  veren ayar gerekir; kurallar o zaman yazılır). Değilse "Kaldı, kapatıldı".
- **Kontrol:**
  - Kesme: 2022 mumları 2022-10-01 00:00'da kesilip 1. aşama yeniden; kesimden önce biten olaylar (sinyal kapanışı + 5
    saat ≤ kesim) her ayarda birebir aynı olmalı (saat, yön, z, geride kalanlar, brüt).
  - Bağımsız hesap: seçilen ayardan (yoksa Z2-H1 doğrudan) rastgele 5 olay ham mumlardan ayrı yazılmış kısa bir kodla
    yeniden; geride kalanlar ve brüt aynı olmalı.
- **Bilgi (karar değil, önceden yazıldı):** bütün uygun altcoinlerin ve önde gidenlerin (son üçte bir) ortalaması
  (gecikmeye göre eğim var mı); ortalama b0 ve b1, geride kalanların b1'i; aynı saatte alınan pay (s × altcoin getirisi
  toplamı / |(b0 + b1) × rb| toplamı); olay başına |rb| ve gecikme; ayar başına olay saati ve işlem sayısı.
- **Yürütme sırası:** 1. aşama; kontrol; seçim; (varsa) 2. aşama; karar, bilgi.
- **Sonuç (1. aşama, 2022; `asama.py` çıktısı; 78 sembolden 75'inin mumu var, TLM, CTK ve SXP'nin vadeli API'de mumu
  yok (EXP-044'teki gibi); atlanan saat yok):**

  | Ayar | Olay saati | İşlem | Brüt (bps) | Maliyet | Net ×1,5 | t | H1 / H2 net ×1,5 |
  |---|---|---|---|---|---|---|---|
  | Z2-H1 doğrudan | 500 | 12.040 | +8,3 | 24,0 | −27,7 | −4,09 | −26,2 / −29,5 |
  | Z2-H1 korumalı | 500 | 12.040 | +1,5 | 56,9 | −83,9 | −21,18 | −90,4 / −75,9 |
  | Z2-H2 doğrudan | 433 | 10.426 | +5,7 | 24,0 | −30,3 | −3,13 | −27,6 / −33,5 |
  | Z2-H2 korumalı | 433 | 10.426 | −1,3 | 56,7 | −86,4 | −14,07 | −94,9 / −76,4 |
  | Z2-H4 doğrudan | 372 | 8.958 | +7,1 | 24,0 | −28,9 | −2,20 | −11,8 / −47,8 |
  | Z2-H4 korumalı | 372 | 8.958 | +3,6 | 56,5 | −81,1 | −10,53 | −79,6 / −82,7 |
  | Z3-H1 doğrudan | 188 | 4.530 | +11,9 | 24,0 | −24,1 | −1,74 | −29,9 / −17,8 |
  | Z3-H1 korumalı | 188 | 4.530 | +5,6 | 57,5 | −80,7 | −9,92 | −89,2 / −71,5 |
  | Z3-H2 doğrudan | 170 | 4.098 | +24,6 | 24,0 | −11,4 | −0,66 | −10,2 / −12,8 |
  | Z3-H2 korumalı | 170 | 4.098 | +14,3 | 57,3 | −71,6 | −6,84 | −83,9 / −58,4 |
  | Z3-H4 doğrudan | 157 | 3.784 | +5,0 | 24,0 | −31,0 | −1,53 | −1,4 / −65,0 |
  | Z3-H4 korumalı | 157 | 3.784 | +12,9 | 57,5 | −73,3 | −5,68 | −74,1 / −72,4 |

  - Hiçbir ayar uygun değil: net ×1,5 her ayarda, her yarıda ve iki yönde (yukarı ve aşağı saatler) eksi. Maliyet ×1'de
    tek artı Z3-H2 doğrudan (+0,6 bps). 2. aşama çalışmadı.
  - **Kontrol:** bağımsız hesap (Z2-H1 doğrudan, tohum 49, 5 olay) 5/5 aynı (z, yön, 24-25 geride kalan, brüt). Kesme
    (2022-10-01): 12 ayarın hepsinde kesimden önce biten olaylar birebir aynı (387 / 331 / 285 / 140 / 127 / 120 olay;
    fark eden ayar 0).
- **Bilgi (önceden yazılan):**
  - Gecikmeye göre eğim var ama küçük (doğrudan, brüt bps; geride / hepsi / önde): Z2-H1 +8,3 / +3,8 / −0,6; Z2-H2 +5,7 /
    +1,2 / −4,7; Z2-H4 +7,1 / +3,4 / −4,0; Z3-H1 +11,9 / +5,2 / −1,3; Z3-H2 +24,6 / +14,2 / +3,6; Z3-H4 +5,0 / −1,7 / −11,3.
    Geride kalanlar önde gidenlerden ~9-21 bps fazla gidiyor; olay saatinde geride kalanların ortalama açığı Z2'de ~100,
    Z3'te ~138 bps; sonraki saatlerde açığın %4-18'i (çoğu ayarda %6-9) kapanıyor.
  - Betalar: ortalama b0 1,29-1,32 (altcoinler saatte BTC'nin ~1,3 katı oynuyor; korumalı maliyet bu yüzden ~57 bps),
    ortalama b1 −0,01 ile −0,03, geride kalanların b1'i 0,01-0,03. Saatlik mumda sürekli geç tepki veren altcoin yok.
  - Aynı saatte alınan pay: Z2'de %97-100, Z3'te %91. Olay başına |rb| Z2'de ~188, Z3'te ~253 bps. Saat başına ~72 uygun
    altcoin, 24-25'i geride kalan.
- **Gözlemler (karardan sonra, bilgi):**
  - BTC'nin hareketi altcoinlere neredeyse tamamen aynı saat içinde geçiyor. Kalan küçük yetişme (~10 bps) taker
    komisyonu ve kaymayla (gidiş-dönüş 24 bps) alınamıyor; BTC'ye karşı korumak maliyeti ikiye katlıyor.
  - Bu kenar ancak dakika altı ve düşük maliyetli (maker) bir yürütmeyle alınabilir: ayrı altyapı, ayrı hipotez; bu
    projenin mum tabanlı araçlarının dışında.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** 1. aşamada seçim kuralını geçen ayar yok (en iyisi Z3-H2 doğrudan, net ×1,5
  −11,4 bps, t −0,66). 2. aşama çalışmadı.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-049/` (`asama.py`, `kontrol49.py`, 1h mum önbelleği, çıktılar ve
  loglar) silindi. Deney raporu aracı kullanılmadı, `CALISTIRMALAR.md`'ye satır eklenmedi.

### EXP-050 · Çift ticareti (uzaklık yöntemi), iki aşama: 2022'de ölçüm ve seçim, 2023 → 2024-06'da tekrar (4h, vadeli, o günün listeleri)

- **Durum:** Kaldı, kapatıldı (1. aşamada seçim kuralını geçen ayar yok; 2. aşama çalışmadı). Ayar çalıştırmadan önce
  sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Geçmişte birlikte hareket eden iki vadelinin fiyatları birbirinden açıldığında, açılan fark sonraki
  günlerde kapanma eğiliminde. Düşüğü long, yükseği short almak piyasa yönünden bağımsız bir getiri verir. Seri boyunca
  kurallar tek sembollüydü ya da kesitseldi (EXP-046, 047); iki bacaklı göreli fiyat dönüşü sınanmadı. Turtle trend
  izliyor, bu kural farkın tersine oynuyor: ilişkisinin düşük ya da eksi olması beklenir.
  - Önceki kanıt: hisselerde uzaklık yöntemi (aylık işlem dönemi, ilk 20 çift) maliyet öncesi ayda ~%1 verdi, yıllar
    içinde azaldı. Kriptoda saatlik ve daha kısa periyotta kârlı, günlükte zayıf sonuçlar anlatılır. Bu veride
    kesitsel momentum (EXP-046) kârlıydı: bu, kısa vadede açılan farkın sürdüğünü, kapanmadığını düşündürüyor.
  - Beklenti: kesişmeyle kapanan işlemler kârlı, ay sonuna kalanlar zararlı; işlem başına net ×1,5 −50 ile +30 bps.
    Seçim kuralını geçen ayar beklenmiyor.
- **Neden bu dönem ve sızıntı:** EXP-049 ile aynı çerçeve (`EXP-025_hazirlik/universe.json`, sha256 e93c64316fba;
  1. aşama 2022 bloğu, 78 sembol; 2. aşama 2023 ve 2024H1 blokları). Dönemlerin genel seyrini ve 4h mumlarını
  biliyorum; çiftlerin fiyat farkına hiç bakmadım. Kural piyasa yönünden bağımsız (her işlem bir long, bir short), yön
  sızıntısı küçük. 2022'de LUNA çöküşü (Mayıs) ve FTT (Kasım) çiftlerde uç zararlar üretebilir; ayıklanmaz.
- **Ölçüm:** `_seri/EXP-050/cift.py` (sha256 08e9b585a20f), Binance vadeli 4h mumları ve fonlama geçmişi (fapi; ilk
  çalıştırmada indirilip `_seri/EXP-050/veri/` altına yazılır).
  - İşlem dönemleri blokların takvim ayları (2024H1'in son dönemi 06-19'da biter). Her dönem başında (T0) oluşum
    penceresi: önceki F günün 4h mumları. Uygun sembol: oluşum mumlarının hepsi ve T0 mumu var.
  - Normalize fiyat = kapanış / oluşumun ilk mumunun kapanışı. Bütün uygun çiftlerde SSD = Σ (normA − normB)²; en
    küçük 20 çift (eşitlikte ada göre; bir sembol birden fazla çiftte olabilir). σ = oluşumdaki (normA − normB)'nin
    standart sapması.
  - Dönemde fark d = C_A / O_A,T0 − C_B / O_B,T0. Pozisyon yokken |d| ≥ K × σ ise düşüğü long, yükseği short (1'er
    birim), sonraki mumun açılışında (dönem içinde olmalı). d'nin işareti girişinkinin tersine dönerse ya da 0 olursa
    sonraki açılışta çıkış (kesişme). Dönem sonunda açık olan T1 açılışında kapanır (dönem); o mum iki sembolden birinde
    yoksa iki bacak da verisi önce biten sembolün son kapanışında (veri; ör. kotasyondan kalkma). Aynı dönemde yeniden
    açılabilir. Stop yok (yöntemin kendisi).
  - Getiri (birim başına): long bacağın getirisi − short bacağın getirisi; fonlama: long'un (giriş, çıkış] aralığındaki
    oranları ödenir, short'unki alınır. Maliyet 4 × (10 + 2) = 48 bps. net = brüt − maliyet + fonlama; net ×1,5 =
    brüt − 1,5 × maliyet + fonlama.
  - Taahhüt edilen sermaye getirisi: her ay o dönemin işlemlerinin net toplamı / 20 (çift başına 1 birim long + 1
    birim short).
  - 4 ayar: F {30, 60} gün × K {2,0, 2,5}.
  - Script sahte veriyle sınandı (8'i ortalamaya dönen, 7'si rastgele 15 çift ve dönem ortasında kotasyondan kalkan bir
    sembol). Sınarken veri sonu çıkışında bir hata düzeltildi (öteki bacak dönem sonuna kadar açık kalıyordu). Gerçek
    veriye bakılmadı.
- **Seçim kuralı (1. aşama):** uygun ayar = en az 100 işlem; her yarıda (giriş 2022-07-01'den önce / sonra) işlem başına
  net ×1,5 > 0; tüm yılda net ×1,5 > 0 ve t ≥ 2,5 (işlem başına); 12 ayın en az 8'inde taahhüt getirisi > 0.
  Uygunlardan yıllık taahhüt getirisi (aylık toplam) en büyük olan seçilir. Uygun yoksa "Kaldı, kapatıldı".
- **2. aşama (seçilen ayar, ayar değişmeden):** 2023 ve 2024H1 bloklarında aynı simülasyon. Her blokta net ×1,5 > 0 ve
  taahhüt getirisi > 0, birleşik t ≥ 2 ise "Ölçüm tuttu": portföy testi EXP-051 olarak ayrıca kaydedilir (araçta iki
  bacaklı pozisyon gerekir). Değilse "Kaldı, kapatıldı".
- **Kontrol:** `_seri/EXP-050/kontrol50.py` (sha256 eaf457a29c10).
  - Kesme: 2022 verisi (mum ve fonlama) 2022-10-01 00:00'da kesilip 1. aşama yeniden; çıkışı kesimden önce olan
    işlemler her ayarda birebir aynı olmalı (çift, yön, giriş, çıkış, neden, brüt, fonlama).
  - Bağımsız hesap: seçilen ayarda (yoksa F60-K2,0) rastgele 4 ay (tohum 50) ayrı yazılmış kodla; çift seçimi ve
    işlemler aynı olmalı.
- **Bilgi (karar değil, önceden yazıldı):** çıkış nedenlerine göre işlem sayısı ve ortalama brüt; ortalama süre;
  ortalama fonlama; aylık taahhüt getirileri; en büyük 5 zarar ve çiftleri; çiftlerde en sık geçen semboller.
- **Yürütme sırası:** 1. aşama; kontrol; seçim; (varsa) 2. aşama; karar, bilgi.
- **Sonuç (1. aşama, 2022; `cift.py` çıktısı; 78 sembolden 75'inin mumu var, TLM, CTK ve SXP'nin vadeli API'de mumu
  yok):**

  | Ayar | İşlem | Brüt (bps) | Fonlama | Net ×1,5 | t | H1 / H2 net ×1,5 | Taahhüt getirisi (yıl) | Artı ay |
  |---|---|---|---|---|---|---|---|---|
  | F30-K2,0 | 527 | +28,4 | +3,9 | −39,7 | −0,69 | +17,8 / −110,5 | −%4,13 | 5/12 |
  | F30-K2,5 | 460 | +35,7 | +4,4 | −32,0 | −0,49 | +18,7 / −93,3 | −%1,83 | 5/12 |
  | F60-K2,0 | 417 | +141,6 | 0,0 | +69,6 | 1,09 | +101,8 / +33,6 | +%19,51 | 10/12 |
  | F60-K2,5 | 349 | +153,9 | +0,9 | +82,8 | 1,13 | +120,7 / +40,0 | +%18,63 | 9/12 |

  - Hiçbir ayar uygun değil. F30'lar net eksi ve H2'de eksi. F60'lar diğer bütün şartları geçiyor ama t ≥ 2,5'u
    geçmiyor (1,09 / 1,13). 2. aşama çalışmadı.
  - **Kontrol:** bağımsız hesap (F60-K2,0, tohum 50; aylar 4, 5, 6, 8) 4/4 ay aynı (24 / 35 / 44 / 26 işlem; çift seçimi,
    yön, giriş, çıkış, neden, brüt, fonlama). Kesme (2022-10-01): 4 ayarın hepsinde çıkışı kesimden önce olan işlemler
    birebir aynı (385 / 334 / 295 / 244; fark eden ayar 0).
- **Bilgi (önceden yazılan):**
  - Çıkış nedenleri (işlem, ortalama brüt bps): F30-K2,0 kesişme 318 / +707, dönem 209 / −1005; F30-K2,5 259 / +816, 201 /
    −970; F60-K2,0 231 / +863, 186 / −754; F60-K2,5 174 / +989, 175 / −676. Veri sonu çıkışı yok (seçilen çiftlerde açık
    pozisyon varken kotasyondan kalkan sembol olmadı).
  - Ortalama süre 240-282 saat (10-12 gün). Ortalama fonlama işlem başına 0 ile +4,4 bps (önemsiz).
  - İşlem getirileri çok dağınık: net ×1,5'in standart sapması 1300-1400 bps; medyan +380 ile +480 bps, ortalamayı sol
    kuyruk aşağı çekiyor.
  - Aylık taahhüt getirileri (%): F60-K2,0 +9,55, +0,17, +0,69, +2,13, +0,91, +0,39, +0,06, +5,96, −1,28, +0,55, +2,00,
    −1,62; F30-K2,0 +3,42, −3,85, +6,29, −5,48, +8,46, −2,78, −5,96, +4,22, −6,27, +0,74, −1,66, −1,28.
  - En büyük zararlar (net bps): F60'ta RLC/RUNE (03-01) −14.520; ötekiler −3300 ile −4300 (XTZ/YFI, BTC/XRP, LTC/XRP,
    BCH/LTC, FIL/SOL). F30'da ETC/LRC (07-16) −11.281, ICX/RUNE (03-10) −10.293, CELR/MASK (10-27) −8905.
  - Çiftlerde en sık geçen semboller: VET, QTUM, OMG, ICX, EOS, BAT (F30); VET, DOT, ICX, OMG, IOTA, QTUM (F60). Çoğu
    düşük oynaklıklı eski coinler (normalize fiyatları birbirine yakın kalan).
- **Gözlemler (karardan sonra, bilgi):**
  - Çiftlerin çoğu kapanıyor (kesişme %50-60, ortalama +700-990 bps), ama kapanmayanlar ay sonunda ortalama −680 ile −1005
    bps kaybediyor ve tek bir çift (RLC/RUNE, ICX/RUNE: RUNE'un 2022 Mart'taki ayrışması) bütün yılın kârını silebiliyor.
    Stopsuz uzaklık yönteminin bilinen kuyruğu.
  - 60 günlük oluşumda kâğıt üzerinde bir kenar olabilir (12 ayın 10'u artı), ama 2022'de tek yılda ayırt edilemiyor.
    Gerçek olsa bile büyüklüğü hedefe uzak: yılda +%19,5, çift başına 1 birim long + 1 birim short taahhütle; kaldıraçsız
    günde ~%0,05. Günde %0,5 için iki bacakta ~10x kaldıraç gerekirdi; tek işlemde −%145'lik bir kuyrukla bu tasfiye demek.
  - Aynı veride stop ya da başka oluşum süresi eklemek veri madenciliği olur; önceden kayıtlı olmadan denenmeyecek.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** 1. aşamada seçim kuralını geçen ayar yok (F60'lar yalnızca t ≥ 2,5'ta kaldı,
  F30'lar eksi). 2. aşama çalışmadı.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-050/` (`cift.py`, `kontrol50.py`, 4h mum ve fonlama önbelleği,
  çıktılar ve loglar) silindi. Deney raporu aracı kullanılmadı, `CALISTIRMALAR.md`'ye satır eklenmedi.

### EXP-051 · Günde %5'ten fazla yükselen günlerin ortak özellikleri: 198 gösterge, 2020-07 → 2022 keşif, 2023 → 2024-06 teyit (günlük, vadeli, o günün listeleri)

- **Durum:** Kaldı (ortak özellikler oynaklık; yön teyitte tutmadı, sepet eksi). Ayar çalıştırmadan önce sabitlendi,
  değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez (kullanıcının isteği, 2026-12-04):** "bütün coinlerin bir günde %5 üzeri kazandırdığı günleri inceleyip ...
  200 indikatörde ortak yönleri neler bunu tespit edebilir miyiz?" Sorular: (1) %5'ten fazla yükselen günlerden önce
  göstergeler bütün günlerden farklı mı ve nasıl; (2) aynı fark %5'ten fazla düşen günlerden önce de var mı (o zaman
  yönü değil oynaklığı gösterir); (3) göstergeler birleştirilince yükseliş günü düşüş gününden önceden ayırt edilebiliyor
  mu ve bu, maliyetten sonra işlem yapılabilir bir kenar mı.
  - Beklenti: yükseliş günlerinden önce en çok farklı olan göstergeler oynaklık göstergeleri (son günlerin oynaklığı,
    ATR, yakın geçmişte %5'lik günlerin sayısı, küçük hacim, yeni listeleme). Aynıları düşüş günlerinden önce de aynı
    yönde farklı olacak: %5'lik bir günü önceden bilmek kolay, yönünü bilmek zor. Model yükseliş gününü AUC ~0,70 ile
    ayırır, ama yükselişi düşüşten ayırma AUC'si 0,50-0,55. Teyit döneminde sepetin evrene göre fazlası sıfıra yakın,
    kriterler kalır.
- **Veri:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) beş bloğunun 145 sembolü; Binance vadeli günlük
  mumları (fapi 1d: açılış, yüksek, düşük, kapanış, hacim, USDT hacmi, işlem sayısı, taker alış hacmi) ve fonlama
  geçmişi, 2019-09-01 → 2024-06-21. `_seri/EXP-051/indir.py` (sha256 d39b57b81037), `_seri/EXP-051/veri/` altına. Veri
  bu kayıttan önce indirilmeye başlandı; içeriğine bakılmadı.
- **Neden bu dönem ve sızıntı:** keşif 2020-07-01 → 2022-12-31 (blok 2020H2, 2021, 2022), teyit 2023-01-01 → 2024-06-19
  (2023, 2024H1). Bir günün evreni o günün bloğunun listesi. Dönemlerin genel seyrini biliyorum (2021 yükseliş, 2022
  düşüş, 2023-2024 başı yükseliş); bu veride günlük %5'lik günlerin öncesine hiç bakmadım. Yön sızıntısına karşı sepet
  evrenin aynı günkü ortalamasıyla karşılaştırılıyor.
- **Ölçüm:** `_seri/EXP-051/analiz.py` (sha256 97dfb45ff485), Python 3.13 (numpy, pandas).
  - Olay günü d (UTC günlük mum). Göstergeler d − 1 kapanışında, o ana kadarki veriyle. Yükseliş günü C_d / C_d−1 − 1 ≥
    %5, düşüş günü ≤ −%5. İşlem getirisi açılıştan kapanışa (C_d / O_d − 1); maliyet 2 × (10 + 2) = 24 bps; fonlama
    o günün (açılış, kapanış] aralığındaki oranlar (long öder).
  - Sembolün verisinde 7 günden uzun boşluk varsa seri orada bölünür (sembolün başka coine verilmesi, uzun kesinti);
    göstergeler parçada hesaplanır.
  - 198 gösterge:
    - Getiri ve oynaklık: getiri 1, 2, 3, 5, 7, 10, 14, 20, 30, 60, 90, 180 gün; oynaklık 5, 10, 20, 60 ve oranları;
      ATR 7, 14, 28; çarpıklık, basıklık 20, 60; en büyük / küçük günlük getiri 10, 20; otokorelasyon 20, 60; verimlilik
      oranı 10, 20.
    - Osilatörler: RSI 2, 3, 7, 14, 21, 28; stokastik 5, 14, 28; CCI 14, 20; MACD (12, 26, 9) ve (5, 35, 5) çizgi,
      sinyal, histogram; MFI 14; CMF 20; ADX 14 ve +DI − −DI; Aroon 25 yukarı / aşağı.
    - Trend ve konum: SMA 5, 10, 20, 50, 100, 200 ve EMA 8, 21, 55, 144'e uzaklık; SMA 20, 50, 200 eğimi; SMA 20/50,
      50/200; Bollinger %b ve genişlik 10, 20, 50; Keltner 20; Donchian konumu 10, 20, 55, 100; 10, 20, 55, 100, 200
      günlük tepe ve dibe uzaklık; 20 ve 55 günlük tepe / dipten beri geçen gün; 20 günlük yeni tepe / dip; Ichimoku
      (tenkan, kijun, bulut).
    - Mum: son iki günün gövde, üst / alt fitil, aralık, kapanış konumu; 3 günlük aralık / ATR; boşluk; ardışık
      yükselen / düşen gün; son 10 / 20 günde yükselen gün payı.
    - Hacim ve akış: hacim / 5, 10, 20, 50 günlük ortalama; hacim z 20; USDT hacmi (log); hacim eğilimi 5/20, 20/60;
      OBV 10, 20; taker alış oranı (gün, 5, 20 günlük ve sapma); işlem sayısı ve ortalama işlem büyüklüğü oranı.
    - Fonlama: son oran; 1, 3, 7, 30 günlük toplam; 7 günlüğün 60 günlük z'si; değişim.
    - Geçmiş büyük günler: son 10, 30, 90 günde %5'lik yükseliş ve düşüş günü sayısı; listelenmeden beri gün.
    - BTC ve göreli: BTC getirisi 1, 3, 7, 14, 30, 90 ve coinin BTC'ye göre fazlası; BTC oynaklık 20, SMA 50 ve 200'e
      uzaklık, RSI 14, Donchian 20, fonlama 7 gün; 60 günlük beta, korelasyon, kalan oynaklık.
    - Piyasa ve kesit (günün evreni): ortalama getiri 1, 3, 7, 30; SMA 20, 50, 200 üstündeki pay; yükselen pay; yeni
      tepe payı; getiri dağılımı 1, 7; önceki gün %5 yükselen / düşen pay; coinin kesitteki sırası (getiri 1, 3, 7, 30,
      90, oynaklık 20, hacim oranı 20, fonlama 7, USDT hacmi).
    - Takvim: olay gününün haftanın günü (7 ikili).
  - **Tek tek tarama (keşif ve teyit ayrı):** her göstergede (keşfin %1-%99 aralığına kırpılmış) yükseliş ve düşüş
    günlerindeki ortalamanın bütün günlerden standart farkı (d_up, d_dn). Keşfin ondalık dilimlerinde (sınırlar keşiften)
    P(yükseliş), P(düşüş), ortalama işlem getirisi; en iyi dilim = P(yükseliş) − P(düşüş) en büyük olan.
    - Sınıflama (bilgi): d_up ile d_dn aynı işaretli ve |d_dn| ≥ |d_up| / 2 ise "oynaklık işareti", değilse "yön
      işareti".
    - En iyi dilimine göre ilk 10 gösterge; teyitte aynı dilimde P(yükseliş) − P(düşüş) dönemin tabanından büyük ve
      ortalama işlem getirisi dönemin ortalamasından büyük mü (tekrar sayısı).
  - **Birleşik model:** keşifte iki ridge cezalı lojistik regresyon (yükseliş günü, düşüş günü), göstergeler keşfin %1-%99
    aralığına kırpılıp keşfin ortalama ve sapmasıyla ölçeklenir, eksik değer 0; ceza λ = 500 (veriye bakmadan,
    sabit; sahte veride ilişkili göstergelerin katsayıları birbirini götürdüğü için 10'dan yükseltildi). Skor = p(yükseliş)
    − p(düşüş).
  - **Sepet:** her gün skoru en yüksek 10 coin (eşitlikte ada göre), açılışta al, kapanışta sat; günlük getiri onların
    ortalaması (brüt, net, net ×1,5). Evren = o günün bütün satırlarının ortalama açılış-kapanış getirisi; fazla = sepet
    brüt − evren.
- **Kriterler (teyit dönemi, hepsi):**
  - K1: sepetin günlük net ×1,5 ortalaması > 0 ve t ≥ 2.
  - K2: evrene göre fazlanın ortalaması > 0 ve t ≥ 2.
  - K3: 2023 ve 2024H1'de ayrı ayrı net ×1,5 > 0 ve fazla > 0.
  - Üçü de → "Kenar var": portföy testi EXP-052 olarak ayrıca kaydedilir. Ayrıca bileşik net günde ≥ %0,5 ve en büyük
    düşüş ≤ %35 ise "Hedef düzeyinde". Değilse "Kaldı".
- **Kontrol:** `_seri/EXP-051/kontrol51.py` (sha256 05b4bb23adb2).
  - Kesme: veri 2022-06-01 00:00'da kesilip panel yeniden; o tarihten önceki bütün satırlar ve 198 göstergenin hepsi
    birebir aynı olmalı.
  - Bağımsız hesap: tam panelden rastgele 5 satır (tohum 51) pandas'sız, ham JSON'dan: getiri 7, oynaklık 20, RSI 14, SMA
    50'ye uzaklık, Donchian 20, hacim oranı 20, taker sapması, fonlama 7, %5 günü sayısı 30, BTC getirisi 7, BTC'ye göre
    fazla 7, SMA 50 üstü pay, getiri 7 sırası ve etiketler (16 değer) aynı olmalı.
  - Script'ler sahte veriyle sınandı (taker oranına konmuş bir iz tek tek taramada ve modelde bulundu; boşluk, geç
    listeleme ve ms kaymalı fonlama zamanları var). Kontrol script'indeki iki hata (bir gösterge hesaplanamayınca
    sembolün bütün değerlerinin atılması) düzeltildi.
- **Bilgi (karar değil, önceden yazıldı):** yükseliş ve düşüş günü taban oranları; d_up'a göre ilk 20 gösterge ve d_dn,
  teyitteki değerleri ve sınıfları; ilk 10 dilimin tekrarı; AUC'ler (yükseliş, düşüş, skorun yükselişi ayırması, büyük
  günler içinde yükselişi düşüşten ayırması) keşif ve teyitte; skoru en düşük 10 coin sepeti; yalnız p(yükseliş)'e göre
  sepet; en büyük 15 katsayı farkı.
- **Yürütme sırası:** panel; kontrol (kesme, bağımsız hesap); analiz; karar, bilgi.
- **Sonuç (`analiz.py` çıktısı `sonuc.json`):** 145 sembolün 140'ının vadeli mumu var (ANT, CTK, CVC, LIT, SXP'nin yok);
  panel 97.073 coin-gün (keşif 58.683, teyit 38.390), 198 gösterge (hepsi modelde).
  - Taban: keşifte günlerin %17,4'ü %5'ten fazla yükseliş, %17,5'i düşüş; teyitte %10,4 ve %10,0. Ortalama açılış-kapanış
    getirisi +22 / +17 bps.
  - **Ortak özellikler (d_up'a göre ilk 20, keşif → teyit; d_up / d_dn):** ATR 7 +0,41 / +0,33 → +0,57 / +0,48; önceki
    günün aralığı +0,39 / +0,29 → +0,48 / +0,46; ATR 14 +0,38 / +0,31 → +0,53 / +0,47; piyasa dağılımı (1 gün) +0,38 /
    +0,17 → +0,35 / +0,18; Bollinger genişliği 10 +0,35 / +0,31 → +0,43 / +0,36; piyasa dağılımı (7 gün); oynaklık 5, 10,
    20, 60; son 10, 30, 90 günde %5'lik yükseliş sayısı; önceki günün alt fitili; ATR 28; Bollinger genişliği 20; önceki
    iki günün aralığı; listelenmeden beri gün (−0,31 / −0,16 → −0,25 / −0,27: genç coin); BTC'den bağımsız oynaklık; BTC
    oynaklığı. Hepsi oynaklık: keşifte 20'nin 19'u, teyitte 20'si "oynaklık işareti" (düşüş günlerinden önce de aynı
    yönde, en az yarısı kadar fark).
  - Keşifte |d_up| ≥ 0,1 olan 96 göstergenin 78'i oynaklık, 18'i yön işareti.
  - Yön farkı (d_up − d_dn) en büyük olanlar, keşif → teyit: piyasa dağılımı 1 gün +0,20 → +0,18; BTC'nin SMA 200'e
    uzaklığı +0,19 → −0,18 (işaret döndü); BTC 90 gün +0,18 → −0,15 (döndü); önceki gün %5 düşen coin payı +0,18 →
    +0,12; coinin önceki günkü getirisi −0,16 → −0,13 ve gövdesi −0,16 → −0,13 (önceki gün düşen ertesi gün daha çok
    yükseliyor); BTC 30 gün +0,16 → +0,15; listelenmeden beri gün −0,15 → +0,02.
  - **Yön dilimi ilk 10, teyitte tekrar: 5/10.** Tekrar edenler: piyasanın 3 günlük getirisinin en düşük dilimi (keşif
    P(yük.) %31,0 / P(düş.) %20,0, teyit %12,2 / %8,0); SMA 20 üstündeki pay en düşük dilim (teyit %17,6 / %13,3); coinin
    SMA 20'ye uzaklığı en düşük dilim (teyit %21,3 / %13,5); BTC 14 günün en yüksek dilimi; piyasa dağılımının 9. dilimi.
    Tekrar etmeyenler: yükselen pay 2. dilim, genç coin, BTC'nin önceki günü, BTC 90 gün ve SMA 200 (teyitte o dilim yok).
  - **Model:** AUC keşif / teyit: yükseliş günü 0,71 / 0,67; düşüş günü 0,71 / 0,64; skorun yükselişi ayırması 0,63 /
    0,52; büyük günler içinde yükselişi düşüşten ayırma 0,69 / 0,53.
  - **Sepet (günde en iyi 10, açılış → kapanış):**

    | Dönem | Gün | Brüt (bps) | Net ×1,5 (t) | Evrene göre (t) | Bileşik net / gün | En büyük düşüş |
    |---|---|---|---|---|---|---|
    | Keşif (kendi verisi) | 914 | +67,2 | +26,6 (1,42) | +42,5 (7,34) | +%0,222 | %89,1 |
    | Teyit | 536 | +11,5 | −27,3 (−1,74) | −5,3 (−1,06) | −%0,219 | %83,3 |
    | Teyit 2023 | | | −14,1 | −1,5 | −%0,075 | |
    | Teyit 2024H1 | | | −55,6 | −13,3 | −%0,528 | |

    - Teyitte skoru en düşük 10: brüt +12,1 bps (en iyi 10 ile aynı), net ×1,5 −22,8. Yalnız p(yükseliş)'e göre en iyi 10:
      brüt +14,1, net ×1,5 −23,8, evrene göre −2,7.
  - **Kriterler:** K1 (net ×1,5 −27,3, t −1,74), K2 (−5,3, t −1,06), K3 (iki blokta da eksi) kaldı. **Kaldı.**
  - **Kontrol:** bağımsız hesap 5/5 satır aynı (her birinde 16 değer: UNI 2021-12-28, LINK 2023-04-09, GRT 2023-07-08, BZRX
    2021-08-06, ETH 2022-01-02). Kesme (2022-06-01): 43.181 satır, anahtarlar aynı, 198 göstergeden fark eden sütun 0.
- **Bilgi (önceden yazılan):** en büyük katsayı farkları (p(yükseliş) − p(düşüş) modeli): CCI 14 +0,29, kapanış konumu
  +0,26, piyasa dağılımı +0,26, getiri 5 −0,24, Bollinger %b 10 +0,24, BTC 3 gün +0,24, BTC 14 gün −0,23; ilişkili
  göstergelerde işaretler birbirini götürüyor, tek tek yorumlanmaz.
- **Gözlemler (karardan sonra, bilgi):**
  - %5'ten fazla yükselen günlerin ortak yönü var ve güçlü: oynaklık. Son günlerde çok oynamış, yakın geçmişte büyük
    günleri olmuş, genç ve oynak bir coin, piyasada dağılımın yüksek olduğu bir günde. Ama aynı tablo %5'ten fazla
    düşen günlerden önce de var. Göstergeler "büyük bir gün geliyor"u söylüyor, yönünü söylemiyor.
  - Keşifteki ayrım (yön AUC 0,69, sepet evrene göre günde +42 bps, t 7,3) 198 göstergeyle kendi verisine uydurulmuş;
    teyitte yazı tura (0,53) ve sepetin en iyisi ile en kötüsü aynı.
  - Teyitte tekrar eden yön ipuçları çoğunlukla piyasa çapında kısa vadeli geri dönüş (3 günlük düşüşten, SMA 20 üstünde
    az coin kalmasından, önceki gün çok coin düşmesinden sonra). Gün düzeyinde (aynı gündeki coinler bir sayılınca)
    teyitte 20-130 güne dayanıyor ve hiçbiri anlamlı değil (günlük net t 0,06-1,51; ör. piyasanın 3 günlük getirisinin en
    düşük dilimi 21 gün, +63 bps, t 0,70). Aynı aile 4h'de EXP-025'te kaldı (çöküşten sonra alış −0,10R).
  - BTC'nin trendi (SMA 200, 90 gün) iki dönem arasında işaret değiştirdi: keşifte yükseliş günlerini, teyitte düşüş
    günlerini önceden gösterdi.
  - Büyük günü önceden tanımak (AUC 0,64-0,67) yön bilmeden ancak oynaklık alım satımıyla (opsiyon) kullanılabilir; bu
    projenin vadeli araçlarının dışında.
- **Karar ve gerekçe:** **Kaldı.** Ortak özellikler bulundu ama yön göstermiyor; birleşik skorun sepeti teyitte maliyet
  sonrası ve evrene göre eksi.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-051/` (`indir.py`, `analiz.py`, `kontrol51.py`, günlük mum ve fonlama
  önbelleği, panel ve çıktılar) silindi. Deney raporu aracı kullanılmadı, `CALISTIRMALAR.md`'ye satır eklenmedi.

### EXP-052 · Günlük kesitsel kısa vadeli geri dönüş (dünün kaybedenleri long, kazananları short), iki aşama: 2020-07 → 2022'de seçim, 2023 → 2024-06'da tekrar (günlük, vadeli, o günün listeleri)

- **Durum:** Kaldı, kapatıldı (1. aşamada seçim kuralını geçen ayar yok; 2. aşama çalışmadı). Ayar çalıştırmadan önce
  sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Bir günde piyasadan çok düşen coin ertesi gün bir kısmını geri alır, çok yükselen bir kısmını geri verir
  (likidite sağlayıcının kazancı, aşırı tepki). Kaybedenleri long, kazananları short almak piyasa yönünden bağımsız bir
  getiri verir. Seri haftalık kesitsel momentumda (EXP-046, 14 gün) güçlüleri long almakla kazandı; burada ufuk 1-3 gün
  ve yön ters.
  - Önceki kanıt: EXP-051'in tek tek taramasında coinin önceki günkü getirisi ve mum gövdesi, %5 yükseliş günlerinden
    önce düşüş günlerinden daha düşüktü (d_up − d_dn keşifte −0,16, teyitte −0,13). Yani bu iki dönemde ilişki bir ölçüde
    görüldü (aşağıda sızıntı). Kısa ufukta yakın stoplu kurallar maliyete yenildi (EXP-048, 049).
  - Beklenti: brüt fark günde 0-40 bps, maliyet (iki bacak gidiş-dönüş 48 bps, ×1,5'te 72) sonrası eksi. Seçim kuralını
    geçen ayar beklenmiyor.
- **Neden bu dönem ve sızıntı:** EXP-051 ile aynı evren (`EXP-025_hazirlik/universe.json`, sha256 e93c64316fba).
  1. aşama 2020H2, 2021, 2022 blokları; 2. aşama 2023, 2024H1.
  - **Sızıntı:** EXP-051 bu iki dönemde önceki günün getirisi ile %5'lik günler arasındaki ilişkiyi gösterdi (fark
    küçük ve yalnız büyük günlerde). Uzun-kısa sepetin maliyet sonrası büyüklüğüne bakılmadı. 2. aşama bu yüzden temiz bir
    teyit değil. Geçen kural backtest'te ileri götürülmez, önce ileriye dönük paper testine gider.
  - Ayarlar en yaygın tanımlardan (1 gün; 3 gün); sepet büyüklüğü evrenin ~%7 ve ~%14'ü. Ayar aranmadı.
- **Veri:** 145 sembolün Binance vadeli günlük mumları ve fonlama geçmişi, 2020-05-01 → 2024-06-21
  (`_seri/EXP-052/indir.py`, sha256 17eff710b194; `_seri/EXP-052/veri/`). Veri bu kayıttan önce indirilmeye başlandı;
  içeriğine bakılmadı.
- **Ölçüm:** `_seri/EXP-052/geri.py` (sha256 1a598c5a8c12).
  - Gün d'de evren: d'nin bloğunun listesindeki, d−1−L … d mumlarının hepsi olan semboller; en az 2N + 5 yoksa gün sayılmaz.
    Sinyal S = ln(C_d−1 / C_d−1−L).
  - Long: S'si en düşük N (eşitlikte ada göre); short: S'si en yüksek N. d'nin açılışında giriş, kapanışında çıkış.
  - Günlük getiri (her tarafa 1 birim): brüt = long ortalaması − short ortalaması. Fonlama: long'lar d'nin (açılış,
    kapanış] aralığındaki oranları öder, short'lar alır. Maliyet 2 bacak × 24 bps = 48 bps. net = brüt − 48 bps +
    fonlama; net ×1,5 = brüt − 72 bps + fonlama.
  - Bilgi için evren = o günün bütün sembollerinin ortalama açılış-kapanış getirisi; long fazlası = long − evren, short
    fazlası = evren − short.
  - 4 ayar: L {1, 3} gün × N {5, 10}.
- **Seçim kuralı (1. aşama):** uygun ayar = üç blokta da günlük net ×1,5 ortalaması > 0; üç blokta birlikte t ≥ 2,5;
  long ve short fazlası ayrı ayrı > 0. Uygunlardan birleşik net ×1,5'i en büyük olan seçilir. Uygun yoksa "Kaldı,
  kapatıldı".
- **2. aşama (seçilen ayar, ayar değişmeden):** 2023 ve 2024H1'de her blokta net ×1,5 > 0 ve birleşik t ≥ 2 ise "Ölçüm
  tuttu": ileriye dönük paper testi ayrıca kaydedilir (araç işi gerekir). Değilse "Kaldı, kapatıldı".
- **Kontrol:** `_seri/EXP-052/kontrol52.py` (sha256 4cb97ba118a1).
  - Kesme: 1. aşama 2022-06-01 00:00'da kesilmiş veriyle yeniden; o tarihten önceki günler her ayarda birebir aynı
    (long ve short listeleri, brüt, fonlama).
  - Bağımsız hesap: seçilen ayarda (yoksa L1-N10) rastgele 5 gün (tohum 52) ayrı kodla.
  - Script'ler sahte veriyle sınandı (önceki günün sembole özgü hareketinin %30'unu geri veren bir iz; boşluk ve ms
    kaymalı fonlama zamanları); iz bulundu, kontroller birebir.
- **Bilgi (karar değil, önceden yazıldı):** long ve short fazlası; fonlama; artı gün payı; bileşik net ve en büyük düşüş
  (her tarafa 1 birim); blok blok değerler.
- **Yürütme sırası:** 1. aşama; kontrol; seçim; (varsa) 2. aşama; karar, bilgi.
- **Sonuç (1. aşama, 2020-07 → 2022; `geri.py` çıktısı; 145 sembolden 140'ının mumu var, ANT, CTK, CVC, LIT ve SXP'nin
  yok; 914 gün, atlanan gün yok):**

  | Ayar | Brüt (bps, t) | Net ×1,5 (t) | Long fazlası (t) | Short fazlası (t) | 2020H2 / 2021 / 2022 net ×1,5 | Artı gün |
  |---|---|---|---|---|---|---|
  | L1-N5 | +2,2 (0,12) | −70,6 (−4,06) | −15,2 (−1,66) | +17,4 (1,37) | −53,7 / −81,3 / −68,5 | %47 |
  | L1-N10 | +6,7 (0,61) | −65,6 (−5,93) | −7,8 (−1,33) | +14,5 (1,96) | −66,9 / −68,4 / −62,1 | %44 |
  | L3-N5 | −21,9 (−1,24) | −94,2 (−5,34) | −5,6 (−0,63) | −16,3 (−1,24) | −144,2 / −111,5 / −51,7 | %45 |
  | L3-N10 | −10,0 (−0,84) | −82,3 (−6,89) | −5,1 (−0,84) | −4,9 (−0,62) | −113,6 / −81,5 / −67,3 | %40 |

  - Hiçbir ayar uygun değil: net ×1,5 her ayarda ve her blokta eksi. 2. aşama çalışmadı.
  - **Kontrol:** bağımsız hesap (L1-N10, tohum 52) 5/5 gün aynı (long ve short listeleri, brüt, fonlama). Kesme
    (2022-06-01): 4 ayarda o tarihten önceki 700 gün birebir aynı (fark eden ayar 0).
- **Bilgi (önceden yazılan):**
  - Fonlama günde −0,2 ile −0,8 bps (önemsiz). Her tarafa 1 birimle bileşik net günde −%0,47 ile −%0,85; en büyük düşüş
    %98,7-100.
  - Blok blok brüt / long fazlası / short fazlası (bps): L1-N5 2020H2 +19,7 / +21,6 / −1,9, 2021 −8,1 / −28,5 / +20,5,
    2022 +3,6 / −20,5 / +24,1; L1-N10 2021 +4,1 / −16,6 / +20,7, 2022 +9,9 / −7,4 / +17,3.
- **Gözlemler (karardan sonra, bilgi):**
  - Günlük ufukta geri dönüş simetrik değil. Dünün en çok yükselenleri ertesi gün evrenden ~15-17 bps geride kalıyor (2021
    ve 2022'de tutarlı), ama en çok düşenler toparlanmıyor, evrenden 8-15 bps daha düşüyor. Uzun-kısa fark sıfır.
  - Yalnız short bacağı (dünün kazananlarını short, evrene karşı) brüt ~15 bps; tek bacak gidiş-dönüş maliyeti 24 bps.
    Maliyetten sonra o da eksi.
  - 3 günlük bakışta işaret ters (momentum): EXP-046'nın 14 günlük momentumuyla uyumlu.
  - EXP-051'deki "önceki gün düşen ertesi gün daha sık %5 yükselir" ilişkisi, düşüş günlerinin de sık olduğu oynak
    coinlerin işareti; ortalama getiride geri dönüş yok.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** 1. aşamada seçim kuralını geçen ayar yok; brüt fark sıfır, maliyet her ayarı
  eksiye çeviriyor.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-052/` (`indir.py`, `geri.py`, `kontrol52.py`, günlük mum ve fonlama
  önbelleği, çıktılar ve loglar) silindi. Deney raporu aracı kullanılmadı, `CALISTIRMALAR.md`'ye satır eklenmedi.

### EXP-053 · Yıllık kırılım turtle'ı (365 günlük kanal, 55 günlük çıkış), günlük mum, en fazla 10 pozisyon, iki dönem: 2018-07 → 2020-06 spot ve 2021 → 2024-06 vadeli

- **Durum:** Kaldı, kapatıldı (A'da 10 kriterden 1, B'de 0; ikisinde de ortalama R ve bileşik eksi); taban kuralı
  tutmadı (oran iki dönemde de eksi). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-04 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Fiyatın bir yılın en yükseğini (ya da en düşüğünü) kırması 20 günlük kırılımdan daha seyrek ve daha
  anlamlı bir olaydır: hisselerde 52 haftalık zirveye yakın olanlar sonraki aylarda üstün getiri verir (George ve
  Hwang, 2004), kriptoda da yeni zirve yapan coinlerin trendi uzun sürer. 20 günlük kırılımların çoğu yatay piyasada
  sahte; yıllık kırılım bunları dışarıda bırakır. Çıkış 55 günlük ters kanal (turtle System 2'nin kanal uzunluğu), stop
  2N aynı: kazanan işleme uzun yer, kaybedeni kısa stop.
  - Beklenti: işlem sayısı günlük turtle'ın %10-25'i, ortalama R +1 ile +3, ortalama işlem süresi 2-4 ay, maliyetin
    payı küçük. Oran kontrolün 0,8-1,5 katı. Hedefe yetmesi beklenmiyor (aynı bloklarda A'da ~2,3, B'de ~5,3 kat
    gerekiyor).
  - Risk: az işlem, kazancı birkaç işlem taşır; sembol en az 440 günlük veri isteyince genç coinler (çoğu büyük
    trend) dışarıda kalır.
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. 20 / 10 turtle'ın bu verilerdeki sonuçlarını
  biliyorum; 365 günlük kanal bu verilerde hiç çalışmadı. Dönemlerin genel seyrini (2019 ortası yükselişi, 2020 sonu →
  2021 boğası, 2022 düşüşü) biliyorum. Ayar önceden ve tek: 365 gün (52 haftalık zirvenin tanımı), 55 gün; ayar aranmadı.
  - **Bloklar:** pencere 440 günlük veri istiyor. A'nın 2018H1 bloğu sayılmaz: Binance spot verisi 2017-07'de başlıyor,
    hiçbir sembol bu blokta 440 günü dolduramaz. B'nin 2020H2 bloğu sayılmaz: vadeli verisi 2019-09'da başlıyor, blokta
    yalnız BTC (2020-11 sonundan) işlem açabilir. Değerlendirme A'da 2018H2, 2019H1, 2019H2, 2020H1; B'de 2021, 2022,
    2023, 2024H1. 2018H2'de yalnız BTC ve ETH 2018-11'den itibaren, B'nin 2021'inde 2020-01'de listelenenler 2021-03 /
    04'ten itibaren işlem açabilir.
- **Strateji:** `python/strategies/donchian_turtle_ls.py` (sha256 92ce583abfc7; değişmiyor), `params`
  `{"entry_days": 365, "exit_days": 55}` (`atr_days` 20, `stop_n` 2.0 varsayılan). 1d'de 1 mum = 1 gün. Komşuluk
  `entry_days`, `exit_days`, `stop_n` ±%20 (292 / 438, 44 / 66, 1,6 / 2,4): 6 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez, `--show-holdout`, komşulukla, 10
  pozisyon, `1d`, pencere 440 mum (en büyük komşu 438 + 1 mum ister; sembol 440 günlük veri birikene kadar işlem
  açmaz). Ayar dosyaları `_seri/EXP-053/ayar_A.json` (sha256 5c0154e33137) ve `ayar_B.json` (4a6fd2b67288).
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + EXP-038'in A ayarı (`--sizing=risk --risk-pct=1
    --margin=isolated --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=48 --variants=1 --timeout-min=180`).
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + EXP-038'in B ayarı (`--price-source=futures
    --sizing=risk --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2
    --capital=1000 --max-gap-hours=48 --variants=1 --timeout-min=180`).
  - **Kontroller (mevcut raporlar, aynı dört blok):** A′ (4h turtle, A): günde %0,190, en büyük blok düşüşü %30,6,
    oran 0,0062. C′ (4h turtle, B): günde %0,109, %41,1, oran 0,0027. Bilgi için günlük turtle (EXP-038): A 0,0038,
    B 0,0027.
- **Kriterler ve karar:** serinin kuralları, iki yönlü, A ve B'de ayrı ayrı (`_seri/kriterler.py`, sha256
  0247cb56a98d; `kriter_A.json` = `kriter_B.json`, sha256 1e8413919be4: `sides` both, `neighborCount` 6, `blocks` 4,
  `minPositiveBlocks` 3; K4 dört bloğun en az üçünde getiri > 0).
  - İkisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); ikisinde de K1-K9 → "Sağlam ama
    hedefin altında"; birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Taban kuralı (önceden yazıldı):** oran (günlük bileşik / en büyük blok düşüşü) iki dönemde de kontrolün (A′
    0,0062, C′ 0,0027) en az 1,2 katıysa sonraki deneylerde taban yıllık kırılım olur; değilse 4h turtle kalır.
- **Bilgi (karar değil, önceden yazıldı):** işlem sayısı, ortalama R, ortalama işlem süresi, stop ile çıkan
  işlemlerin payı, long / short ayrı ortalama R, maliyetin net kâra oranı; blok başına işlem açan sembol sayısı; 45
  günlük pencere getirilerinin 4h kontrolle korelasyonu.
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 1d0b955de68a), kural `turtle`, `ENTRY_DAYS=365 EXIT_DAYS=55`,
  bütün bloklar (`spot 48 440 turtle`, `futures 48 440 turtle`): işlemler ve bitiş sermayesi birebir olmalı.
- **Yürütme sırası:** A'nın dört bloğu, B'nin dört bloğu, her biri bir kez; elle kontrol; kriterler, karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Atlanan semboller B'de 2021 ve 2022'de 3, 2023'te 2 (4h ile aynı).

  **A: 2018-07 → 2020-06, spot.** 10 kriterden 1'i (yalnız K9).

  | Blok | Yıllık kırılım: işlem, ort. R, PF, getiri, düşüş | 4h A′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2018-07 → 12 | 2, +2,02, kayıpsız, +%4,0, %4,2 | 78, +0,33, 1,29, +%13,3, %30,6 |
  | 2019-01 → 06 | 4, +1,96, 6,65, +%7,8, %4,8 | 73, +0,38, 1,70, +%23,4, %22,7 |
  | 2019-07 → 12 | 10, −0,35, 0,47, −%3,4, %6,1 | 83, +0,15, 1,28, +%11,5, %17,4 |
  | 2020-01 → 06 | 12, −1,00, 0,00, −%11,8, %11,8 | 64, +1,87, 6,25, +%157,0, %22,7 |
  | **Toplam** | **28, −0,13, 0,83, bileşik −%4,4; günde −%0,006, oran eksi** | **298, bileşik +%300,5; günde %0,190, oran 0,0062** |

  **B: 2021 → 2024-06-19, vadeli.** 10 kriterden 0.

  | Blok | Yıllık kırılım: işlem, ort. R, PF, getiri, düşüş | 4h C′: işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2021 | 31, −0,95, 0,20, −%25,1, %46,3 | 197, +0,57, 1,55, +%110,5, %41,1 |
  | 2022 | 43, +0,26, 1,38, +%9,3, %15,3 | 181, +0,05, 1,05, +%4,4, %31,7 |
  | 2023 | 44, +0,36, 1,42, +%10,8, %21,9 | 176, +0,53, 1,82, +%96,7, %37,1 |
  | 2024-01 → 06-19 | 32, −0,31, 0,69, −%8,0, %24,9 | 107, −0,04, 0,85, −%8,1, %26,2 |
  | **Toplam** | **150, −0,08, 0,88, bileşik −%16,7; günde −%0,014, oran eksi** | **661, bileşik +%297,3; günde %0,109, oran 0,0027** |

  K8 ikisinde de kaldı: altı komşunun hepsi geliştirme + doğrulama bölümlerinde eksi (A'da bu bölümlerde kazanan
  işlem yok, PF ~0; kazanan işlemler blokların son bölümünde).
- **Önceden yazılan bilgi:**
  - İşlem sayısı günlük turtle'ın %11'i (A, 28 / 251) ve %27'si (B, 150 / 552); beklenen aralıkta. Ortalama R eksi
    (beklenen +1 ile +3). Ortalama işlem süresi 20,6 / 35,6 gün (beklenen 2-4 ay). Stop ile çıkan işlem payı %68 /
    %73: yıllık kırılımların çoğu 2N stopla geri dönüyor.
  - Long / short: A'da long 6 işlem, ort. R +0,97; short 22 işlem, −0,43. B'de long 84 işlem, −0,14; short 66 işlem,
    −0,01.
  - Maliyet: A'da komisyon + kayma 3,5 USDT, fonlama −1,9 (alındı). B'de komisyon + kayma 20,1, fonlama 114,0 USDT,
    net −131,3: maliyet öncesi sonuç ~+3 USDT, brüt kenar yok. Fonlamanın çoğu 2021 (70,7) ve 2024H1 (43,8)
    long'larında.
  - İşlem açan sembol sayısı: A'da 2 / 3 / 7 / 12, B'de 18 / 31 / 38 / 25.
  - 45 günlük pencere getirilerinin 4h kontrolle korelasyonu A'da 0,18 (16 pencere), B'de 0,08 (31 pencere); günlük
    turtle ile 0,18 / 0,10.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 1d0b955de68a, kural `turtle`, `ENTRY_DAYS=365 EXIT_DAYS=55`):
  bütün bloklarda işlemler birebir (A 28/28, B 150/150), bitiş sermayesi aynı.
- **Gözlemler (karardan sonra, bilgi):**
  - Kriptoda yıllık zirve kırılımı çoğu zaman trendin başı değil sonu. B'nin 2021'inde 31 işlemin hepsi long ve
    17'si Nisan-Mayıs'ta açıldı; Mayıs çöküşünde stopla kapandılar (ort. R −0,95). Short tarafta A'nın 2020-03
    çöküşündeki 10 yıllık dip kırılımı V dönüşte −1R ile kapandı.
  - Kazanç birkaç geç trendde: SOL +10,6R ve RUNE +9,9R (2023-10 / 11), BNB +13,7R (2024-02), A'da BNB +7,7R (2019).
    En iyi 3 sembol çıkınca net A'da −154, B'de −390 USDT.
  - Düşük korelasyon (0,08-0,18) aranan özellikti, ama kural kendi başına eksi.
  - 440 günlük veri şartı genç coinleri dışarıda bıraktı; serinin büyük hareketleri çoğunlukla genç coinlerde
    (EXP-051). 20 günlük turtle'ın kenarı kısmen bu coinlerden geliyor olabilir (ölçülmedi).
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** Önceden yazılan kural: A'da ve B'de toplam ortalama R < 0 ve bileşik
  < 0. Taban kuralı tutmadı (oran iki dönemde de eksi); taban 4h turtle kalır.
- **Rapor dosyaları:** `data/experiments/EXP_053_Yillik_kirilim_spot_<blok>_20261204-2018`,
  `EXP_053_Yillik_kirilim_vadeli_<blok>_20261204-2018/2019/2020` (`.md` ve `.json`; dosya adındaki zaman UTC).
  Çalıştırma kaydında 8 satır. Strateji dosyası değişmedi; ayar ve kriter çıktıları (`_seri/EXP-053/`) silindi.

### EXP-054 · Genç coin turtle'ı: günlük turtle yalnız 365 günden genç coinlerde giriş alır, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A'da da B'de de 10 kriterden 8; K5 ve K10 kaldı); taban kuralı tutmadı (oran A'da 0,66, B'de
  1,10 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** yeni listelenen coinde fiyat henüz keşif aşamasında: sahiplik dağınık, değerleme oturmamış, haber ve
  likidite akışı güçlü. Bu yüzden genç coinin trendleri yaşlı coinlerinkinden daha uzun ve tek yönlü olur; turtle'ın
  kenarı büyük ölçüde genç coinlerden gelir. Yaşlı coinlerin işlemleri kenarı sulandırıp düşüşü büyütüyorsa yalnız
  genç coinlerde işlem oranı yükseltir.
  - Önceki ipuçları: EXP-051'de büyük günlerden (±%5) önce en çok farklı olan özelliklerden biri genç coin; EXP-053'te
    yalnız 440 günden yaşlı coinlerde yıllık kırılım iki dönemde de eksi.
  - Beklenti: işlem sayısı günlük turtle'ın %40-60'ı, ortalama R daha yüksek, oran günlük turtle'ın 0,8-1,5 katı.
    Hedefe yetmesi beklenmiyor (A'da ~2,7, B'de ~4,8 kat gerekiyor).
  - Risk: genç coinin listeleme sonrası düşüşü (EXP-026) short tarafı besler ama sert sıçramalar stopları da sık
    tetikler; bloklar ilerledikçe genç coin sayısı azalır.
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. Günlük turtle'ın (EXP-038) bu verilerdeki
  sonuçlarını biliyorum; işlemlerini yaşa göre ayırmadım. EXP-051 B'nin verisinde (2020-07 → 2024-06) genç coinlerin
  büyük gün ürettiğini gösterdi, yönünü değil; A'nın verisi (2018-2020) EXP-051'de kullanılmadı, bu yüzden A daha temiz
  bir sınama. Ayar önceden ve tek: 365 gün (bir yıl), turtle değerleri EXP-038'in aynısı.
- **Yaş tanımı:** coinin o piyasadaki (A'da spot, B'de vadeli) ilk mumundan bu yana geçen gün. B'de bu vadeli
  kontratın yaşı; spotta daha önce listelenmiş coin vadelide genç sayılır (araç spot geçmişini vadeli çalıştırmada
  görmüyor). 48 saati aşan veri boşluğu sembolün mumlarını bölerse yaş boşluktan sonra yeniden başlar (araç ve model
  aynı).
- **Strateji:** `python/strategies/donchian_turtle_age.py` (sha256 8d3163dcc91d; yeni), boş `params` (20 / 10 / 20 /
  2.0, `min_age_days` 0, `max_age_days` 365, `min_days` 30). `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark
  girişte yaş = `len(candles) - 1` gün, `[min_age_days, max_age_days)` aralığında olmalı. Pozisyon açıldıktan sonra yaş
  çıkışı etkilemez. Yeni sembol ilk 30 gün bekler (EXP-038'deki 30 mumluk pencere kuralının karşılığı).
  - Sahte mumlarla sınandı: 364 gün → giriş, 365 → yok; 25 mum → bekler, 30 → giriş; pencere dolu (440 mum) → yaşlı,
    giriş yok ama pozisyonun çıkışı işler; tamamlayıcı ayarda tersi.
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `max_age_days` ±%20 (16 / 24, 8 / 12, 1,6 / 2,4, 292 / 438): 8 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez, `--show-holdout`, komşulukla, 10
  pozisyon, `1d`, pencere 440 mum ve `--allow-short-window` (strateji sembolün ilk mumundan çalışır; ilk mumu
  pencereden önce olan sembol 439 gün görünür, en büyük komşu 438'den yaşlı). Ayar dosyaları `_seri/EXP-054/`:
  `ayar_A.json` (sha256 ae8b067f2e31), `ayar_B.json` (522fd1b360ae).
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + EXP-038'in A ayarı (`--sizing=risk --risk-pct=1
    --margin=isolated --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=48 --variants=1 --timeout-min=180`).
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + EXP-038'in B ayarı (`--price-source=futures
    --sizing=risk --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2
    --capital=1000 --max-gap-hours=48 --variants=1 --timeout-min=180`).
  - **Tamamlayıcı (bilgi):** aynı ayar, `params` `{"min_age_days": 365, "max_age_days": 100000}` (yalnız 365 gün ve
    üstü), komşuluk yalnız `stop_n`; `ayar_A_yasli.json` (sha256 f6370ea2453a), `ayar_B_yasli.json` (e347caeaed26).
  - **Kontroller (mevcut raporlar, beş blok):** taban A′ (4h turtle, A): günde %0,164, oran 0,0053; C′ (4h turtle, B):
    günde %0,119, oran 0,0029. Doğrudan karşılaştırma günlük turtle (EXP-038): A 0,0033, B 0,0032.
- **Kriterler ve karar:** serinin kuralları, iki yönlü, A ve B'de ayrı ayrı (`_seri/kriterler.py`, sha256
  0247cb56a98d; `kriter.json`, sha256 9a7a281faae6: `sides` both, `neighborCount` 8; beş blok, K4 en az dördünde).
  - İkisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); ikisinde de K1-K9 → "Sağlam ama
    hedefin altında"; birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Taban kuralı (önceden yazıldı):** oran (günlük bileşik / en büyük blok düşüşü) iki dönemde de kontrolün (A′
    0,0053, C′ 0,0029) en az 1,2 katıysa sonraki deneylerde taban genç coin turtle'ı olur; değilse 4h turtle kalır.
- **Bilgi (karar değil, önceden yazıldı):** tamamlayıcının sonuçları (işlem, ortalama R, bileşik, düşüş, oran) genç
  kuralla ve günlük turtle'la yan yana; işlem sayısı, ortalama R, long / short ayrı ortalama R, stop payı; blok başına
  işlem açan sembol sayısı; 45 günlük pencere getirilerinin günlük turtle ve 4h kontrolle korelasyonu.
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 061485ba699e; `turtle_age` kuralı eklendi: `MIN_AGE_DAYS`,
  `MAX_AGE_DAYS`, `MIN_DAYS`, varsayılan 0 / 365 / 30; diğer kurallar aynı), genç kuralın bütün blokları (`spot 48 440
  turtle_age`, `futures 48 440 turtle_age`) ve tamamlayıcının birer bloğu (A 2019H2, B 2022): işlemler ve bitiş
  sermayesi birebir olmalı. Modelin değişmeyen turtle yolu EXP-038'in B 2022 bloğunda yeniden sınanır (161 işlem).
- **Yürütme sırası:** genç kuralın A ve B'deki beş bloğu, tamamlayıcının A ve B'deki beş bloğu, her biri bir kez; elle
  kontrol; kriterler, karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 8'i (K5 11/20 ve K10 kaldı).

  | Blok | Genç: işlem, sembol, ort. R, PF, getiri, düşüş | Tamamlayıcı (yaşlı): işlem, getiri, düşüş |
  |---|---|---|
  | 2018-01 → 06 | 23, 5, +0,33, 2,00, +%7,5, %11,3 | 0, %0, %0 |
  | 2018-07 → 12 | 56, 12, +0,12, 1,09, +%3,1, %26,0 | 13, +%9,9, %6,3 |
  | 2019-01 → 06 | 58, 14, −0,06, 0,84, −%5,1, %26,9 | 39, +%29,3, %10,5 |
  | 2019-07 → 12 | 65, 23, +0,05, 1,07, +%2,3, %17,9 | 68, −%3,3, %25,4 |
  | 2020-01 → 06 | 56, 30, +1,73, 5,46, +%120,0, %24,3 | 49, +%114,6, %22,9 |
  | **Toplam** | **258, +0,43, 1,96, bileşik +%136,7; günde %0,095, oran 0,0035** | **169, ort. R +0,82; +%194,9; günde %0,119, düşüş %25,4, oran 0,0047** |

  **B: 2020-07 → 2024-06-19, vadeli.** 10 kriterden 8'i (K5 18/35 ve K10 kaldı).

  | Blok | Genç: işlem, sembol, ort. R, PF, getiri, düşüş | Tamamlayıcı (yaşlı): işlem, getiri, düşüş |
  |---|---|---|
  | 2020-07 → 12 | 73, 28, +0,43, 1,72, +%30,9, %33,6 | 4, +%25,3, %3,0 |
  | 2021 | 106, 43, +1,35, 2,43, +%163,3, %28,4 | 120, +%61,7, %28,5 |
  | 2022 | 59, 18, +0,13, 1,30, +%7,1, %15,4 | 159, −%11,4, %37,4 |
  | 2023 | 39, 9, +1,06, 2,84, +%38,9, %17,2 | 136, +%181,6, %33,5 |
  | 2024-01 → 06-19 | 70, 19, −0,10, 0,80, −%7,2, %21,5 | 98, −%25,3, %41,2 |
  | **Toplam** | **347, +0,63, 1,98, bileşik +%376,1; günde %0,108, oran 0,0032** | **517, ort. R +0,36; +%277,8; günde %0,092, düşüş %41,2, oran 0,0022** |

  Karşılaştırma (aynı beş blok): günlük turtle A 274 işlem, ort. R +0,41, oran 0,0033; B 625, +0,41, 0,0032. 4h A′
  0,0053, C′ 0,0029. K8 ikisinde de geçti (8 komşunun hepsi artı, A'da PF 1,09-1,44, B'de 1,91-2,49).
- **Önceden yazılan bilgi:**
  - İşlem sayısı günlük turtle'ın %94'ü (A) ve %56'sı (B); A'da beklenen %40-60'ın çok üstü: Binance spotu 2017-07'de
    başladığı için A'da coinlerin çoğu blokların büyük kısmında genç. A'da genç kural günlük turtle'la neredeyse aynı
    (45 günlük pencere korelasyonu 0,96).
  - Ortalama R: A'da genç +0,43, yaşlı +0,82 (hipotezin tersi); B'de genç +0,63, yaşlı +0,36 (hipotez yönünde).
  - Long / short: A'da genç long +0,48, short +0,38. B'de genç long 193 işlem +1,10, short 154 işlem +0,04: B'deki fark
    genç coinlerin long'larından; genç coinin short'u (listeleme sonrası düşüş) turtle'la kazandırmıyor.
  - Stop payı genç %43 / %42, yaşlı %38 / %40; ortalama işlem süresi ~22-23 gün, hepsinde benzer.
  - B'de genç kuralın fonlama gideri 584 USDT, 455'i 2021'de (long'lar).
  - İşlem açan sembol sayısı: A'da 5 / 12 / 14 / 23 / 30, B'de 28 / 43 / 18 / 9 / 19.
  - 45 günlük pencere korelasyonu: genç ~ günlük turtle A 0,96, B 0,92; genç ~ 4h kontrol 0,94 / 0,92; genç ~ yaşlı
    0,87 / 0,38.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 061485ba699e, kural `turtle_age`): genç kuralın bütün bloklarında
  işlemler birebir (A 258/258, B 347/347), bitiş sermayesi aynı; tamamlayıcı A 2019H2 68/68, B 2022 159/159. Modelin
  turtle yolu EXP-038 B 2022'de 161/161.
- **Gözlemler (karardan sonra, bilgi):**
  - B'de işlem başına kenar genç coinlerde gerçekten daha büyük (ort. R 1,7 kat), ama oran günlük turtle'la aynı: daha
    az işlem daha az bileşik getiri, düşüş biraz azalıyor; ikisi birbirini götürüyor. A'da fark yok ya da ters.
  - B'deki farkın çoğu tek bir rejimden: 2021'in genç coin long'ları (+%163). 2022-2024'te genç kural 9-19 sembolde
    işlem açıyor; 2023'ün yaşlı coinleri (+%182) genç kuraldan çok daha iyi.
  - Genç ve yaşlı coinlerin pencere korelasyonu B'de 0,38: iki parça farklı zamanlarda kazanıyor, ama ikisini birlikte
    işlemek zaten günlük turtle (oran 0,0032).
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: ikisinde de toplam ortalama R > 0 ve bileşik > 0, ama K1-K9'u
  geçmedi (ikisinde de K5). Taban kuralı tutmadı (oran A′'nün 0,66, C′'nün 1,10 katı); taban 4h turtle kalır.
- **Dosyalar:** rapor dosyaları `data/experiments/EXP_054_Genc_coin_turtle_<spot|vadeli>_<blok>_*` ve
  `EXP_054_Yasli_coin_turtle_<spot|vadeli>_<blok>_*` (`.md` ve `.json`; dosya adındaki zaman UTC). Çalıştırma kaydında
  20 satır. Strateji dosyası `donchian_turtle_age.py` kayıt commit'inde (31bbf8c) kaldı, sonra silindi; modelin
  `turtle_age` kuralı serinin aracında kalıyor. Ayar ve kriter çıktıları (`_seri/EXP-054/`) silindi.

### EXP-055 · Turtle System 1 yazıldığı gibi (son kırılım filtresi + 55 günlük güvenlik kırılımı), günlük mum, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (A'da 10 kriterden 9, "sağlam ama hedefin altında"; B'de 6); taban kuralı tutmadı (oran A′'nün
  0,98, C′'nün 0,95 katı). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** turtle'ların System 1'inde 20 günlük kırılım, o piyasadaki son kırılım kazandıysa alınmaz (Curtis Faith,
  *Way of the Turtle*). Gerekçe: kazanan bir trendin hemen ardından gelen kırılım daha çok yatay piyasada sahte kırılım
  olur. Büyük trendi kaçırmamak için 55 günlük kırılım filtreye bakılmadan alınır. Serinin turtle'ı (EXP-038 dahil) bu
  filtre olmadan çalıştı. Filtre sahte kırılımları atarsa ortalama R yükselir, düşüş azalır.
  - Beklenti: işlem sayısı günlük turtle'ın %70-85'i, ortalama R biraz yüksek, oran günlük turtle'ın 0,9-1,2 katı.
    Faith'e göre filtre bazı dönemlerde yardım eder, bazılarında zarar verir. Hedefe yetmesi beklenmiyor (A'da ~2,7,
    B'de ~4,8 kat gerekiyor).
- **Neden bu dönemler ve sızıntı:** serinin iki veri seti, aynı listeler. Günlük turtle'ın (EXP-038) bu verilerdeki
  sonuçlarını biliyorum; işlemlerini önceki kırılımın sonucuna göre ayırmadım. Filtre kitaptaki gibi, ayar aranmadı.
- **Strateji:** `python/strategies/donchian_turtle_s1.py` (sha256 de61483b2431; yeni), boş `params` (20 / 10 / 20 /
  2.0, `failsafe_days` 55, `min_days` 30).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark pozisyon yokken girişte.
  - **Varsayımsal işlem:** alınsın alınmasın her kırılım bir varsayımsal işlem başlatır ve gerçek kurallarla yürür:
    sonraki açılışta giriş, stop sinyal kapanışından 2N (giriş mumunda da mum içinde, boşlukta açılıştan), ters 10
    günlük kanal kapanışta kırılırsa sonraki açılışta çıkış. Varsayımsal işlem açıkken aynı yöndeki yeni zirve yeni
    kırılım değildir. Stopla kapandığı mumun kapanışında yeni kırılım olabilir. Kazanç: çıkış fiyatı girişten işlem
    yönünde iyi (maliyetsiz).
  - **Giriş:** kapanış 20 günlük kanalı kırarsa ve karar anında tamamlanmış son varsayımsal işlem kazanç değilse (ya
    da hiç yoksa) giriş. Kapanış 55 günlük kanalı da kırıyorsa filtreye bakılmaz.
  - Varsayımsal işlemler stratejiye verilen pencerenin (300 gün) ilk mumundan hesaplanır; işlem ~20 gün sürdüğü için
    pencerenin başı sonucu pratikte etkilemez.
  - Yeni sembol ilk 30 gün bekler (`--allow-short-window` ile; EXP-038'deki 30 mumluk pencere kuralının karşılığı).
  - Sahte mumlarla sınandı: kazanan kırılımdan sonraki 20 günlük kırılım alınmıyor, kaybedenden sonra alınıyor, 55
    günlük kırılım alınıyor; rastgele 40 seride 18 800 son işlem durumu ve 2 977 kırılım kararı elle kontrol modeliyle
    birebir.
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `failsafe_days` ±%20 (16 / 24, 8 / 12, 1,6 / 2,4, 44 / 66): 8 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez, `--show-holdout`, komşulukla, 10
  pozisyon, `1d`, pencere 300 mum ve `--allow-short-window`. Ayar dosyaları `_seri/EXP-055/`: `ayar_A.json` (sha256
  ac704a01ef18), `ayar_B.json` (af32acd71f0c).
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1) + EXP-038'in A ayarı (`--sizing=risk --risk-pct=1
    --margin=isolated --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000
    --max-gap-hours=48 --variants=1 --timeout-min=180`).
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba) + EXP-038'in B ayarı (`--price-source=futures
    --sizing=risk --risk-pct=1 --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2
    --capital=1000 --max-gap-hours=48 --variants=1 --timeout-min=180`).
  - **Filtresiz kontrol (araç kontrolü):** aynı ayar, `failsafe_days` 20 (her kırılım güvenlik kırılımı sayılır, filtre
    hiç çalışmaz), komşuluk yalnız `stop_n`; `ayar_A_filtresiz.json` (sha256 359e1722463c), `ayar_B_filtresiz.json`
    (519242b8c174). Her blokta işlemleri ve bitiş sermayesi EXP-038'in günlük turtle'ıyla birebir olmalı; değilse
    kurulum farkı var demektir, sonuç yorumlanmadan önce açıklanır.
  - **Kontroller (mevcut raporlar, beş blok):** taban A′ (4h turtle, A): oran 0,0053; C′ (4h turtle, B): 0,0029.
    Doğrudan karşılaştırma günlük turtle (EXP-038): A 0,0033, B 0,0032.
- **Kriterler ve karar:** serinin kuralları, iki yönlü, A ve B'de ayrı ayrı (`_seri/kriterler.py`, sha256
  0247cb56a98d; `kriter.json`, sha256 9a7a281faae6: `sides` both, `neighborCount` 8; beş blok, K4 en az dördünde).
  - İkisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil); ikisinde de K1-K9 → "Sağlam ama
    hedefin altında"; birinde toplam ortalama R ≤ 0 ya da bileşik ≤ 0 → "Kaldı, kapatılır"; diğerleri "Kaldı".
  - **Taban kuralı (önceden yazıldı):** oran (günlük bileşik / en büyük blok düşüşü) iki dönemde de kontrolün (A′
    0,0053, C′ 0,0029) en az 1,2 katıysa sonraki deneylerde taban System 1 turtle'ı olur; değilse 4h turtle kalır.
- **Bilgi (karar değil, önceden yazıldı):** günlük turtle'la yan yana işlem sayısı, ortalama R, long / short ayrı
  ortalama R, stop payı, ortalama işlem süresi, blok blok getiri ve düşüş; 45 günlük pencere getirilerinin günlük turtle
  ve 4h kontrolle korelasyonu; filtrenin attığı işlemler (günlük turtle'da olup S1'de olmayan sembol + giriş zamanları)
  ve eklediği işlemler (S1'de olup günlük turtle'da olmayanlar) ayrı ayrı sayı ve ortalama R.
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 52293b9959f5; `turtle_s1` kuralı eklendi, `FAILSAFE_DAYS`
  varsayılan 55, ayrı kodla; diğer kurallar aynı), S1'in bütün blokları (`spot 48 300 turtle_s1`, `futures 48 300
  turtle_s1`): işlemler ve bitiş sermayesi birebir olmalı.
- **Yürütme sırası:** filtresiz kontrolün A ve B'deki beş bloğu, S1'in A ve B'deki beş bloğu, her biri bir kez; filtresiz
  kontrolün EXP-038'le karşılaştırması; elle kontrol; kriterler, karar, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.
  - **Filtresiz kontrol:** 10 bloğun hepsinde işlemler ve bitiş sermayesi EXP-038'in günlük turtle'ıyla birebir (A
    274/274, B 625/625). Kurulum farkı yok; aşağıdaki fark yalnız filtreden.

  **A: 2018-01 → 2020-06, spot.** 10 kriterden 9'u (K10 kaldı): "sağlam ama hedefin altında".

  | Blok | S1: işlem, ort. R, PF, getiri, düşüş | Günlük turtle (EXP-038): işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2018-01 → 06 | 18, −0,14, 0,68, −%2,6, %11,6 | 23, +0,33, 2,01, +%7,5, %11,3 |
  | 2018-07 → 12 | 49, +0,61, 1,95, +%24,5, %24,1 | 66, +0,26, 1,25, +%9,6, %29,8 |
  | 2019-01 → 06 | 56, +0,49, 2,04, +%25,8, %17,3 | 68, +0,12, 1,17, +%5,7, %19,9 |
  | 2019-07 → 12 | 61, +0,16, 1,25, +%7,6, %20,7 | 65, +0,08, 1,11, +%3,7, %19,5 |
  | 2020-01 → 06 | 56, +1,48, 4,77, +%98,7, %25,0 | 52, +1,42, 5,75, +%88,9, %23,1 |
  | **Toplam** | **240, +0,62, 2,33, bileşik +%226,3; günde %0,130, oran 0,0052** | **274, +0,41, 1,87, +%144,1; günde %0,098, oran 0,0033** |

  **B: 2020-07 → 2024-06-19, vadeli.** 10 kriterden 6'sı (K4, K5 17/35, K9 ve K10 kaldı).

  | Blok | S1: işlem, ort. R, PF, getiri, düşüş | Günlük turtle (EXP-038): işlem, ort. R, PF, getiri, düşüş |
  |---|---|---|
  | 2020-07 → 12 | 74, +0,60, 2,05, +%43,3, %33,6 | 73, +0,73, 2,27, +%54,4, %29,6 |
  | 2021 | 139, +0,91, 1,99, +%143,5, %35,7 | 152, +0,73, 1,82, +%119,4, %28,1 |
  | 2022 | 146, −0,03, 0,89, −%8,2, %37,1 | 161, −0,05, 0,85, −%12,0, %35,0 |
  | 2023 | 145, +0,65, 1,93, +%102,6, %38,7 | 136, +0,96, 2,73, +%163,9, %34,1 |
  | 2024-01 → 06-19 | 100, −0,30, 0,47, −%27,2, %36,1 | 103, −0,28, 0,50, −%26,4, %38,4 |
  | **Toplam** | **604, +0,38, 1,60, bileşik +%372,8; günde %0,107, oran 0,0028** | **625, +0,41, 1,72, +%479,1; günde %0,121, oran 0,0032** |

  4h kontroller (aynı beş blok): A′ günde %0,164, oran 0,0053; C′ %0,119, 0,0029. K8 ikisinde de geçti (8 komşunun
  hepsi artı; A'da PF 1,19-1,57, B'de 1,27-1,61).
- **Önceden yazılan bilgi:**
  - İşlem sayısı günlük turtle'ın %88'i (A) ve %97'si (B); beklenen %70-85'in üstü: atlanan kırılımın yerine çoğu kez
    55 günlük kırılımla ya da boşalan yerle başka bir işlem giriyor.
  - Ortalama R: A'da +0,62 (günlük +0,41), B'de +0,38 (+0,41). Long / short: A'da +0,64 / +0,59, B'de +0,56 / +0,12.
  - Stop payı A'da %38 (günlük %41), B'de %44 (%43); ortalama işlem süresi 24,1 / 21,0 gün (günlük 22,9 / 21,0).
  - Filtrenin attığı işlemler (günlük turtle'da olup S1'de olmayan): A'da 116, ort. R +0,30, net +468 USDT; B'de 255,
    +0,22, net +724. Eklenenler (S1'de olup günlük turtle'da olmayan): A'da 82, +0,85, net +836; B'de 234, +0,13, net
    +327. Portföy yeri değiştiği için iki liste de filtrenin doğrudan attığından büyük.
  - 45 günlük pencere korelasyonu: S1 ~ günlük turtle A 0,94, B 0,98; S1 ~ 4h kontrol 0,96 / 0,95.
- **Elle kontrol** (`_seri/portfoy_modeli.py`, sha256 52293b9959f5, kural `turtle_s1`): bütün bloklarda işlemler
  birebir (A 240/240, B 604/604), bitiş sermayesi aynı.
- **Gözlemler (karardan sonra, bilgi):**
  - Filtre dönemden döneme işaret değiştiriyor (Faith'in de yazdığı gibi): A'nın yatay ve dağınık 2018H2-2019'unda
    ortalama R'yi 0,1-0,26'dan 0,5-0,6'ya çıkardı; B'de 2023'ün güçlü trendinde getiriyi +%164'ten +%103'e indirdi,
    2021'de artırdı. Toplamda B'de etkisi hafif eksi.
  - A'da günlük turtle'ı 4h turtle'ın oranına taşıdı (0,0052 / 0,0053) ama geçmedi; B'de blok düşüşleri %34-39 (K9).
  - Sonuç günlük turtle'la çok yakın ilişkili (0,94-0,98): aynı kenar, biraz farklı örnekleme; hedefe (~0,014) uzak.
- **Karar ve gerekçe:** **Kaldı.** Önceden yazılan kural: A'da K1-K9 geçti ama B'de geçmedi (K4, K5, K9); ikisinde de
  toplam ortalama R > 0 ve bileşik > 0. Taban kuralı tutmadı (oran A′'nün 0,98, C′'nün 0,95 katı); taban 4h turtle kalır.
- **Dosyalar:** rapor dosyaları `data/experiments/EXP_055_Turtle_S1_<spot|vadeli>_<blok>_*` ve
  `EXP_055_Filtresiz_kontrol_<spot|vadeli>_<blok>_*` (`.md` ve `.json`; dosya adındaki zaman UTC). Çalıştırma kaydında
  20 satır. Strateji dosyası `donchian_turtle_s1.py` kayıt commit'inde (16f9931) kaldı, sonra silindi; modelin
  `turtle_s1` kuralı serinin aracında kalıyor. Ayar ve kriter çıktıları (`_seri/EXP-055/`) silindi.

### EXP-056 · Düşük oynaklık / betaya karşı bahis (BAB), haftalık, piyasa yönünden bağımsız, iki aşama: 2020-07 → 2022'de seçim, 2023 → 2024-06'da tekrar (günlük mum, vadeli, o günün listeleri)

- **Durum:** Kaldı, kapatıldı (1. aşamada seçim kuralını geçen ayar yok; 2. aşama çalışmadı). Ayar çalıştırmadan önce
  sabitlendi, değişiklik yok. İlk çalıştırma eksik veriyle yapıldı ve geçersiz sayıldı (aşağıda).
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** hisselerde düşük oynaklıklı / düşük betalı varlıklar riskine göre yüksek betalılardan iyi getiri verir
  (Frazzini ve Pedersen, 2014: kaldıraç kısıtlı yatırımcı yüksek betalıya yığılır, fiyatını şişirir). Kriptoda bu
  kısıt daha da güçlü olabilir (perakende, piyango benzeri coinler). Düşük oynaklıklı vadelileri long, yüksekleri short
  alan, betası dengelenmiş bir sepet piyasa yönünden ve turtle'dan bağımsız bir getiri verir. Seri şimdiye kadar
  turtle'ın kenarını yeniden örnekledi (EXP-053-055, korelasyon 0,9+); aranan turtle'la ilişkisi düşük ikinci bir kenar.
  - Beklenti: kriptoda kanıt karışık; brüt fark haftada 0-50 bps, devir düşük (oynaklık sırası kalıcı). Seçim kuralını
    geçen ayar beklenmiyor (olasılık ~%15). Dolar dengeli sepet büyük eksi beta taşır (yüksek oynaklıklı coinin betası
    yüksek); piyasa yönünden arınmak için beta dengeli ayar asıl aday.
- **Neden bu dönem ve sızıntı:** EXP-052 ile aynı evren (`EXP-025_hazirlik/universe.json`, sha256 e93c64316fba);
  1. aşama 2020H2, 2021, 2022 blokları; 2. aşama 2023, 2024H1.
  - **Sızıntı:** EXP-051 bu dönemde oynaklık göstergelerinin büyük günleri iki yönde de öngördüğünü gösterdi (yükseliş
    ve düşüş günlerinden önce aynı fark); oynaklığın ortalama getiriyle ilişkisine bakılmadı. EXP-046 / 047 haftalık
    sepet yapısını bu veride kullandı (momentum, fonlama). 2. aşama bu yüzden tam temiz bir teyit değil. Geçen kural
    backtest'te ileri götürülmez, önce ileriye dönük paper testine gider.
  - Ayarlar en yaygın tanımlardan (30 günlük oynaklık, 60 günlük beta, haftalık yenileme); sepet evrenin ~%7 ve ~%14'ü.
    Ayar aranmadı.
- **Veri:** 145 sembolün Binance vadeli günlük mumları ve fonlama geçmişi, 2020-04-01 → 2024-06-21
  (`_seri/EXP-056/indir.py`, sha256 816c02c7e48f; `_seri/EXP-056/veri/`). Veri bu kayıttan önce indirilmeye başlandı;
  içeriğine bakılmadı.
- **Ölçüm:** `_seri/EXP-056/bab.py` (sha256 167c7e01104f).
  - Her pazartesi d (00:00 UTC) evren: d'nin bloğunun listesindeki, d−61 … d−1 günlerinin hepsinin ve d'nin mumu olan
    semboller. Oynaklık: son 30 günün günlük log getirilerinin standart sapması. Beta: son 60 günün log getirilerinin
    piyasaya (o haftanın uygun sembollerinin eşit ağırlıklı ortalaması) göre eğimi.
  - Long: oynaklığı en düşük N, short: en yüksek N (eşitlikte ada göre). Uygun sembol 2N + 5'ten azsa hafta yok
    (pozisyonlar kapanır).
  - Ağırlık: dolar (long +1/N, short −1/N) ya da beta (long +1/N ÷ max(β_L, 1/3), short −1/N ÷ max(β_S, 1/3); β_L, β_S
    bacağın ortalama betası). Sermaye 1 birim; dolar dengelide brüt 2 kat, beta dengelide bacak en çok 3 kat.
  - d'nin açılışında giriş, d+7'nin açılışında çıkış (d+7 mumu yoksa son mumun kapanışında). Fonlama: (d, çıkış]
    aralığındaki oranlar (dakikaya yuvarlanmış); long öder, short alır.
  - Maliyet: her pazartesi |w_yeni − w_önceki| × 12 bps (×1,5'te 18), aşamanın son haftasında çıkış. Haftalık net =
    brüt + fonlama − maliyet.
  - 4 ayar: N {5, 10} × ağırlık {dolar, beta}.
- **Seçim kuralı (1. aşama):** uygun ayar = üç blokta da haftalık net ×1,5 ortalaması > 0; üç blokta birlikte t ≥ 2,5;
  long fazlası (long bacağın ortalaması − piyasa) ve short fazlası (piyasa − short bacağın ortalaması) ayrı ayrı > 0.
  Uygunlardan birleşik net ×1,5'i en büyük olan seçilir. Uygun yoksa "Kaldı, kapatıldı".
- **2. aşama (seçilen ayar, ayar değişmeden):** 2023 ve 2024H1'de her blokta net ×1,5 > 0 ve birleşik t ≥ 2 ise "Ölçüm
  tuttu": ileriye dönük paper testi ayrıca kaydedilir (araç işi gerekir), turtle'la birleşimi bilgi olarak hesaplanır.
  Değilse "Kaldı, kapatıldı".
- **Kontrol:** `_seri/EXP-056/kontrol56.py` (sha256 14f61ffb1a09).
  - Kesme: 1. aşama 2022-06-01 00:00'da kesilmiş veriyle yeniden; o tarihten önce biten haftalar (kesilmişin son haftası
    hariç) her ayarda birebir (long ve short listeleri, brüt, fonlama, devir).
  - Bağımsız hesap: seçilen ayarda (yoksa N10_beta) rastgele 5 hafta (tohum 56) numpy ile ayrı kodla.
  - Script'ler sahte veriyle sınandı (40 sembol, oynaklığa göre günde ±%0,2 prim, oynaklıkla artan beta, boşluklar ve ms
    kaymalı fonlama zamanları): beta dengeli ayarlar primi buldu (N10 t 3,66), dolar dengeli büyük eksi beta yüzünden
    bulamadı (t 0,15-0,71); kesme 392 / 392 ve bağımsız hesap 5 / 5 birebir.
- **Bilgi (karar değil, önceden yazıldı):** brüt, fonlama, ortalama devir; long ve short fazlası; haftalık brütün
  piyasaya göre betası; bacakların ortalama betası; bileşik net ve en büyük düşüş; blok blok değerler.
- **Yürütme sırası:** 1. aşama; kontrol; seçim; (varsa) 2. aşama; karar, bilgi.
- **Eksik veriyle ilk çalıştırma (geçersiz):** indirme SXPUSDT'de durdu: Binance bu sembolün mumlarında "Invalid
  symbol" (HTTP 400) döndü, script hata verdi, çıkış kodu boruda (`| tail`) görünmedi. 1. aşama 145 yerine 122 sembolle
  (TRX, XRP, XLM, VET, ZEC, THETA, UNI dahil 23 sembol eksik) çalıştı. Eksiklik sonuçlardan sonra fark edildi; sonuç
  geçersiz sayıldı. `indir.py` düzeltildi (400'de "veri yok", sha256 9c96fcfe1b3e), eksik 23 sembol indirildi (mumu
  olmayanlar önceden bilinen ANT, CTK, CVC, LIT ve SXP), ölçüm, kesme ve bağımsız hesap tam veriyle yeniden yapıldı;
  ayar ve kural değişmedi. Bilgi: eksik veriyle de hiçbir ayar geçmemişti (dördü de eksi, net ×1,5 −13 ile −117 bps).
- **Sonuç (tam veri):** haftalık, maliyet ×1,5, bps; t üç bloğun haftalarıyla.

  | Ayar | Hafta | 2020H2 | 2021 | 2022 | Birlikte (t) | Brüt | Fonlama | Devir | Bileşik net, düşüş |
  |---|---|---|---|---|---|---|---|---|---|
  | N5 dolar | 130 | +222 | −316 | +116 | −36 (−0,30) | −6 | −10 | 1,10 | −%83, %96 |
  | N5 beta | 130 | +441 | −49 | −9 | +65 (0,47) | +115 | −26 | 1,33 | −%44, %94 |
  | N10 dolar | 127 | +136 | −140 | +105 | +10 (0,11) | +35 | −7 | 1,00 | −%40, %79 |
  | N10 beta | 127 | +245 | +31 | −24 | +47 (0,46) | +86 | −18 | 1,14 | −%11, %78 |

  N10'da 2020H2'nin ilk 3 haftası uygun sembol 25'ten az olduğu için yok. Hiçbir ayar üç blokta da artı değil, t'lerin
  hepsi 0,5'in altında: seçim kuralını geçen yok, 2. aşama çalışmadı.
- **Önceden yazılan bilgi:**
  - Long fazlası (düşük oynaklıklı bacak − piyasa): N5 +34 bps/hafta (t 0,66), N10 +8 (0,18). Short fazlası (piyasa −
    yüksek oynaklıklı bacak): N5 −40 (−0,41), N10 +27 (0,42). İkisi de gürültü içinde.
  - Bacakların ortalama betası: düşük oynaklıklı 0,70-0,78, yüksek 1,16-1,18; beklenenden yakın. Haftalık brütün
    piyasaya göre betası dolar dengelide −0,12, beta dengelide +0,28 / +0,37: beta ölçeği fazla düzeltiyor (geçmiş
    60 günlük beta haftalık betayı küçük tahmin ediyor).
  - Devir haftada 1,0-1,33 kat (beklenen "düşük" değil): oynaklık sırası haftadan haftaya çok değişiyor; maliyet
    haftada 12-16 bps, ×1,5'te 18-24.
  - Fonlama eksi (long bacak öder): dolar −7 / −10, beta −18 / −26 bps/hafta.
  - Haftalık brütün standart sapması ~%10: ortalama artı olan ayarlarda bile bileşik net eksi (oynaklık sürüklemesi).
- **Kontrol** (`_seri/EXP-056/kontrol56.py`, sha256 14f61ffb1a09): kesme (2022-06-01) 392 hafta-ayar birebir; bağımsız
  hesap N10_beta'da 5 / 5 hafta birebir (uygun sembol sayısı, listeler, brüt, fonlama).
- **Gözlemler (karardan sonra, bilgi):**
  - Kriptoda düşük oynaklık primi bu dönemde görünmüyor: 2020H2'de dört ayar da artı, 2021 boğasında yüksek oynaklıklı
    coinler öne geçti, 2022 karışık. İşaret rejime bağlı, kalıcı bir kenar yok.
  - Sepet tek başına işlenemeyecek kadar oynak (haftada ~%10); turtle'la birleşimde de düşüşü büyütürdü.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** 1. aşamada seçim kuralını geçen ayar yok.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-056/` (`indir.py`, `bab.py`, `kontrol56.py`, günlük mum ve fonlama
  önbelleği, çıktılar ve loglar) silindi. Deney raporu aracı kullanılmadı, `CALISTIRMALAR.md`'ye satır eklenmedi.

### EXP-057 · Günlük volatilite kırılımı (Larry Williams), gün içi giriş, gün sonu çıkış, iki aşama: 2020-07 → 2022'de seçim, 2023 → 2024-06'da tekrar (4h mum, vadeli, o günün listeleri)

- **Durum:** Kaldı, kapatıldı (1. aşamada seçim kuralını geçen ayar yok; 2. aşama çalışmadı). Ayar çalıştırmadan önce
  sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** gün içinde dünün aralığının belli bir kesrini aşan hareket gün sonuna kadar sürer (gün içi momentum:
  stopların ve geç kalan alıcıların zinciri). Kural Larry Williams'ın volatilite kırılımı; Kore kripto topluluğunda BTC
  için yaygın (k 0,5). Pozisyon yalnız gün içinde tutulur: turtle'ın çok günlük trendlerinden farklı bir ufuk, ilişkisi
  düşük olabilir.
  - Beklenti: işlem başına brüt 0-30 bps; maliyet gidiş-dönüş 24 bps (×1,5'te 36). Kısa ufuklu kurallar seride
    maliyete yenildi (EXP-048, 049, 052). Seçim kuralını geçen ayar beklenmiyor (olasılık ~%10).
- **Neden bu dönem ve sızıntı:** EXP-052 / 056 ile aynı evren (`EXP-025_hazirlik/universe.json`, sha256
  e93c64316fba); 1. aşama 2020H2, 2021, 2022; 2. aşama 2023, 2024H1.
  - **Sızıntı:** EXP-051 bu dönemde önceki günün aralığının büyük günleri iki yönde de öngördüğünü gösterdi; gün içi
    kırılımdan sonraki hareket ölçülmedi. EXP-049 saatlik tepkileri, EXP-052 kapanıştan kapanışa ertesi günü ölçtü. 2.
    aşama bu yüzden tam temiz bir teyit değil; geçen kural önce ileriye dönük paper testine gider.
  - Ayarlar yaygın tanımlardan (k 0,5 ve 0,8; yalnız long ve iki yön); ayar aranmadı.
- **Veri:** 145 sembolün Binance vadeli 4h mumları ve fonlama geçmişi, 2020-06-01 → 2024-06-21 (`_seri/EXP-057/indir.py`,
  sha256 5924c4953c4b; `_seri/EXP-057/veri/`; geçersiz sembolde boş liste, hata olursa çıkış kodu 1 ve indirme logu
  kontrol edilir). Veri bu kayıttan önce indirilmeye başlandı; içeriğine bakılmadı. Çalıştırmadan önce 145 sembolün
  dosyalarının hepsi olmalı (mumu olmayanlar önceden bilinen ANT, CTK, CVC, LIT, SXP).
- **Ölçüm:** `_seri/EXP-057/vb.py` (sha256 15d511eeeba6).
  - Gün d (UTC) evren: d'nin bloğunun listesindeki, d−1'in altı 4h mumunun hepsi ve d'nin ilk mumu olan semboller.
    R = d−1'in en yükseği − en düşüğü (R > 0); O = d'nin açılışı; L = O + kR, S = O − kR.
  - d'nin mumları sırayla (ilk boşluğa kadar): yüksek ≥ L ise long tetik, dolum max(L, mumun açılışı); iki yönlü ayarda
    düşük ≤ S ise short tetik, dolum min(S, açılış). İlk tetik yönü belirler; aynı mumda ikisi birden belirsiz, işlem
    yok (sayılır). Çıkış d'nin son mumunun kapanışında. Stop yok, sembol başına günde tek işlem.
  - Portföy: her gün tetik sırasına (mum sırası, eşitlikte sembol adı) göre ilk 10 işlem; her biri sermayenin 1/10'u,
    kaldıraçsız. İşlem neti = brüt − 24 bps (×1,5'te 36) + fonlama ((tetik mumunun açılışı, çıkış] aralığı, dakikaya
    yuvarlanmış; long öder, short alır). Günlük getiri = işlem netleri toplamı / 10; işlem yoksa 0.
  - 4 ayar: k {0,5, 0,8} × {yalnız long, iki yön}.
- **Seçim kuralı (1. aşama):** uygun ayar = üç blokta da günlük net ×1,5 ortalaması > 0; üç blokta birlikte t ≥ 2,5;
  iki yönlü ayarda long ve short işlemlerin net ×1,5 ortalaması ayrı ayrı > 0 (yalnız long ayarında K6 gibi: her
  blokta günlük net ×1,5 − aynı günlerde BTC'nin açılış-kapanış getirisinin %10'u toplamı > 0; yani BTC'nin gün içi
  yönüne 0,1 kat maruziyetten iyi). Uygunlardan birleşik net ×1,5'i en büyük olan seçilir. Uygun yoksa "Kaldı,
  kapatıldı".
- **2. aşama (seçilen ayar, ayar değişmeden):** 2023 ve 2024H1'de her blokta net ×1,5 > 0 ve birleşik t ≥ 2 ise "Ölçüm
  tuttu": ileriye dönük paper testi ayrıca kaydedilir (araç işi gerekir), turtle'la ilişkisi bilgi olarak hesaplanır.
  Değilse "Kaldı, kapatıldı".
- **Kontrol:** `_seri/EXP-057/kontrol57.py` (sha256 6eb78e31735e).
  - Kesme: 1. aşama 2022-06-01 00:00'da kesilmiş veriyle yeniden; o tarihten önceki günler (kesilmişin son günü hariç:
    çıkış anındaki 00:00 fonlaması kesimde yok) her ayarda birebir (semboller, net, brüt).
  - Bağımsız hesap: seçilen ayarda (yoksa k0.5_iki) rastgele 5 işlemli gün (tohum 57) ayrı kodla: tetik, dolum, çıkış,
    fonlama, ilk 10'un listesi, günlük net.
  - Script'ler sahte veriyle sınandı (30 sembol, gün içi momentum izi, boşluklar, ms kaymalı fonlama): iz bulundu; kesme
    2 796 / 2 796 (ilk denemede son günün fonlama farkı görüldü, kontrol buna göre düzeltildi) ve bağımsız hesap 5 / 5
    birebir.
- **Bilgi (karar değil, önceden yazıldı):** işlem sayısı, long / short, işlem başına brüt, isabet oranı, fonlama,
  belirsiz gün sayısı; bileşik net ve en büyük düşüş; blok blok değerler.
- **Yürütme sırası:** veri tamlık kontrolü; 1. aşama; kontrol; seçim; (varsa) 2. aşama; karar, bilgi.
- **Veri tamlığı:** indirme çıkış kodu 0; 145 sembolün dosyalarının hepsi var, mumu olmayanlar önceden bilinen 5 sembol
  (ANT, CTK, CVC, LIT, SXP).
- **Sonuç:** 914 gün (2020-07-01 → 2022-12-31); günlük net ×1,5 bps, t blokun günleriyle.

  | Ayar | İşlem (long / short) | İşlem başına brüt | 2020H2 | 2021 | 2022 | Birlikte (t) | Bileşik net, düşüş |
  |---|---|---|---|---|---|---|---|
  | k0,5 long | 7 972 / 0 | −0,8 | −13 | +13 | −96 | −36 (−2,77) | −%95, %99 |
  | k0,5 iki yön | 5 499 / 3 459 | −13,1 | −44 | −29 | −76 | −51 (−3,74) | −%99, %99 |
  | k0,8 long | 6 370 / 0 | +1,7 | +0 | +3 | −71 | −27 (−2,48) | −%89, %98 |
  | k0,8 iki yön | 5 289 / 2 754 | −18,2 | −21 | −41 | −74 | −50 (−4,00) | −%99, %99 |

  Hiçbir ayar üç blokta da artı değil, birleşik t'lerin hepsi eksi: seçim kuralını geçen yok, 2. aşama çalışmadı.
- **Önceden yazılan bilgi:**
  - Günde ortalama 7-10 işlem (aday 14-47); isabet oranı %41-43. Fonlama işlem başına −2,5 ile −4,6 bps.
  - Long işlemlerin brütü blok blok: 2020H2 +25 / +43, 2021 +60 / +49, 2022 −74 / −70 bps (k0,5 / k0,8): artı bloklar
    piyasanın yükseldiği bloklar.
  - Short işlemlerin net ×1,5'i işlem başına −101 / −102 bps: aşağı kırılım gün içinde geri dönüyor.
  - Aynı mumda iki yön birden tetiklenen (belirsiz) sembol-gün: k0,5'te 281, k0,8'de 47.
- **Kontrol** (`_seri/EXP-057/kontrol57.py`, sha256 6eb78e31735e): kesme (2022-06-01) 2 796 gün-ayar birebir; bağımsız
  hesap k0.5_iki'de 5 / 5 gün birebir (aday sayısı, ilk 10'un listesi, günlük net).
- **Gözlemler (karardan sonra, bilgi):**
  - Bu evrende gün içi momentum yok: kırılımdan sonra gün sonuna kadar ortalama hareket sıfır civarı. Long tarafın
    boğadaki artısı kuraldan değil piyasa yönünden; 2022'de aynı kural günde −70 bps.
  - Seride kısa ufuklu kuralların hepsi (EXP-048, 049, 052, 057) aynı yerde kaldı: brüt kenar ya yok ya da maliyetten
    küçük.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** 1. aşamada seçim kuralını geçen ayar yok.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-057/` (`indir.py`, `vb.py`, `kontrol57.py`, 4h mum ve fonlama önbelleği,
  çıktılar ve loglar) silindi. Deney raporu aracı kullanılmadı, `CALISTIRMALAR.md`'ye satır eklenmedi.

### EXP-058 · Aşırı fonlamada ters yönde pozisyon (negatif fonlamada long, iki yönlü ayarda pozitifte short), iki aşama: 2020-07 → 2022'de seçim, 2023 → 2024-06'da tekrar (4h mum, vadeli, o günün listeleri)

- **Durum:** Kaldı, kapatıldı (1. aşamada seçim kuralını geçen ayar yok: dördü de üç blokta artı ama birleşik t
  1,30-2,25 < 2,5; 2. aşama çalışmadı). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** fonlama oranı çok negatifse short tarafı kalabalık: short'lar long'lara ödüyor ve fiyat döndüğünde
  sıkışıyor (short squeeze). Long pozisyon hem fonlamayı alır hem sıkışmadan kazanır. İki yönlü ayar tersini de dener:
  oran çok pozitifken long'lar kalabalık, short fonlamayı alır.
  - Turtle'dan farklı bir kaynak (konumlanma ve fonlama), ufuk günler: maliyet (gidiş-dönüş 24 bps) beklenen hareketin
    küçük bir parçası olmalı. Seride fonlama yalnız delta-nötr (EXP-027), filtre (EXP-037) ve haftalık kesitsel medyan
    ayrımı (EXP-047) olarak denendi; aşırı uçta yönlü pozisyon denenmedi.
  - Beklenti: EXP-047'de fonlaması yüksek coinler yükselmeye devam etti (short bacak fiyatta kaybetti), EXP-037'de
    yüksek fonlama güçlü trendle birlikteydi: pozitif uçta short'un kaybetmesi beklenir. Negatif uçta momentum (düşen
    coin düşmeye devam eder) ile sıkışma yarışıyor; yön önceden belli değil. Seçim kuralını geçen ayar olasılığı ~%15.
- **Neden bu dönem ve sızıntı:** EXP-052 / 056 / 057 ile aynı evren (`EXP-025_hazirlik/universe.json`, sha256
  e93c64316fba); 1. aşama 2020H2, 2021, 2022; 2. aşama 2023, 2024H1.
  - **Sızıntı:** EXP-027'de bu dönemin fonlama düzeylerini (2022'de düşük), EXP-037 / 047'de yüksek fonlamalı coinlerin
    seyrini gördüm. Negatif uçtan sonraki fiyat hareketi ölçülmedi. Büyük çöküşlerden (2021-05, LUNA 2022-05, FTX
    2022-11) sonra fonlamanın çok negatif olduğu genel bilgi. Eşikler yuvarlak değerler (temel oran %0,01'in 5 ve 10
    katı); ayar aranmadı.
- **Veri:** 145 sembolün Binance vadeli 4h mumları ve fonlama geçmişi, 2020-06-01 → 2024-06-21 (`_seri/EXP-058/indir.py`,
  sha256 39c28d406b6c; `_seri/EXP-058/veri/`; geçersiz sembolde boş liste, başka hatada çıkış kodu 1). Veri bu kayıttan
  önce indirilmeye başlandı; içeriğine bakılmadı. Çalıştırmadan önce: indirme çıkış kodu 0, 145 sembolün iki dosyası da
  var, mumu olmayanlar önceden bilinen 5 sembol (ANT, CTK, CVC, LIT, SXP).
- **Ölçüm:** `_seri/EXP-058/fon.py` (sha256 ab76e4e3b66d).
  - Fonlama zamanları dakikaya yuvarlanır. Sinyal yalnız 4 saatin katına düşen fonlama anlarında (T): f8 = oran × 8 /
    önceki fonlamadan bu yana geçen saat (1, 2, 4, 8 dışındaysa 8; 2023'ten sonra bazı semboller 4 saatlik). Long:
    f8 ≤ −eşik; iki yönlü ayarda short: f8 ≥ eşik.
  - Giriş T'de açılan 4h mumun açılışında (oran T'de kesinleşiyor). Sembol bloğun listesinde, elde değil, aynı T'de
    çıkmamış olmalı. En fazla 10 pozisyon; adaylar |f8| büyükten küçüğe, eşitlikte sembol adı.
  - Çıkış (4h mum açılışında): long'da f8 ≥ 0, short'ta f8 ≤ %0,01 olan ilk fonlama anı; en geç 7 gün; blok sonunda
    hepsi (sonraki bloğun ilk açılışında). Mum eksikse önceki mumun kapanışında zorunlu çıkış (kapanan semboller dahil).
  - Fonlama (giriş, çıkış] aralığındaki bütün kayıtlar; long oran pozitifse öder, negatifse alır; short tersi. Maliyet
    dolum başına 12 bps (×1,5'te 18).
  - Portföy: her 4h adımda açık pozisyonların adım getirisi (açılıştan açılışa, fonlama ve maliyet dahil) toplamı / 10;
    ağırlıklar her adımda 1/10 (yaklaşım: işlem neti ile portföy katkısı bileşik farkı kadar ayrışır). Günlük getiri
    altı adımın bileşiği; pozisyon yoksa 0. Düşüş adım bazlı bileşik sermayeden.
  - t: günlük net ×1,5'in Newey-West t'si (7 gün gecikme; pozisyonlar günlerce sürdüğü için günler bağımsız değil).
  - 4 ayar: eşik {%0,05, %0,10} (8 saatlik) × {yalnız long, iki yön}.
- **Seçim kuralı (1. aşama):** uygun ayar = üç blokta da günlük net ×1,5 ortalaması > 0; üç blokta birlikte t ≥ 2,5;
  iki yönlü ayarda long ve short işlemlerin net ×1,5 ortalaması ayrı ayrı > 0 (üç blok birlikte); yalnız long ayarında
  her blokta Σ (işlem neti ×1,5 − aynı aralıkta BTC'nin açılıştan açılışa getirisi) > 0 (aynı süre BTC tutmaktan iyi).
  Uygunlardan birleşik günlük net ×1,5'i en büyük olan seçilir. Uygun yoksa "Kaldı, kapatıldı".
- **2. aşama (seçilen ayar, ayar değişmeden):** 2023 ve 2024H1'de her blokta günlük net ×1,5 ortalaması > 0 ve birleşik
  t ≥ 2 ise "Ölçüm tuttu": ileriye dönük paper testi ayrıca kaydedilir (araç işi gerekir), turtle'la ilişkisi ve hedefe
  uzaklığı bilgi olarak hesaplanır. Değilse "Kaldı, kapatıldı".
- **Kontrol:** `_seri/EXP-058/kontrol58.py` (sha256 2299ff45df8c).
  - Kesme: 1. aşama 2022-06-01 00:00'da kesilmiş veriyle yeniden; 2020H2 ve 2021 tamamen, 2022'de 2022-05-31'den önceki
    günler ve 2022-05-31 00:00'dan önce kapanan işlemler her ayarda birebir (kesimde açık pozisyonlar son gün zorunlu
    kapanıyor, o yüzden son gün hariç).
  - Bağımsız hesap: seçilen ayarda (yoksa e05_iki) rastgele 5 işlem ve 5 işlemli gün (tohum 58) ham dosyalardan ayrı
    kodla: liste, f8 ve yön, giriş, çıkış anı ve nedeni, fiyatlar, fonlama, net, yer (10 sınırı); günlerde altı adımın
    getirisi.
  - Script'ler sahte veriyle sınandı (`sahte.py`, sha256 f6524b8e666a: 30 sembol + BTC, negatif fonlamadan sonra
    yükseliş izi, ms kaymalı fonlama, üç sembol 2023'ten 4 saatlik, boşluklar, 2022-05-10'da kapanan sembol): iz bulundu
    (dört ayar da artı); kesme 7 319 / 7 319, bağımsız hesap iki aşamada 10 / 10 birebir; dört çıkış nedeni (fonlama,
    süre, eksik mum, blok sonu) ve 4 saatlik fonlamada girişler oluştu.
- **Bilgi (karar değil, önceden yazıldı):** işlem sayısı, long / short, işlem başına brüt, fonlama, net ×1,5; isabet;
  ortalama tutma süresi ve açık pozisyon sayısı; çıkış nedenleri; bileşik net ve en büyük düşüş; blok blok değerler; en
  çok kazandıran 3 sembol çıkınca net.
- **Yürütme sırası:** veri tamlık kontrolü; 1. aşama; kontrol; seçim; (varsa) 2. aşama; karar, bilgi.
- **Veri tamlığı:** indirme çıkış kodu 0; 145 sembolün iki dosyası da var; mumu olmayanlar önceden bilinen 5 sembol
  (ANT, CTK, CVC, LIT, SXP; ANT ve LIT'in fonlaması da yok).
- **Sonuç:** 914 gün (2020-07-01 → 2022-12-31); blok sütunları günlük net ×1,5 bps (Newey-West t).

  | Ayar | İşlem (long / short) | İşlem başına brüt / fonlama / net ×1,5 (bps) | 2020H2 | 2021 | 2022 | Birlikte (t) | Bileşik net, düşüş |
  |---|---|---|---|---|---|---|---|
  | e05 long | 1 332 / 0 | +155 / +46 / +165 | +21 (2,76) | +37 (2,40) | +6 (0,31) | +21 (2,11) | +%301, %58 |
  | e05 iki yön | 1 259 / 869 | +70 / +57 / +91 | +24 (1,06) | +22 (1,06) | +6 (0,31) | +16 (1,30) | +%93, %58 |
  | e10 long | 608 / 0 | +260 / +78 / +301 | +15 (2,29) | +30 (2,79) | +6 (0,38) | +17 (2,25) | +%244, %52 |
  | e10 iki yön | 586 / 426 | +106 / +97 / +167 | +19 (1,01) | +20 (1,30) | +7 (0,43) | +14 (1,52) | +%116, %52 |

  Dört ayar da üç blokta artı ve yalnız long ayarları her blokta aynı süre BTC tutmaktan iyi (Σ fark +1,1 ile +8,0), ama
  birleşik t'lerin hiçbiri 2,5'e ulaşmadı; e05 iki yönde short'lar da eksi (−8,5 bps). Seçim kuralını geçen yok, 2. aşama
  çalışmadı.
- **Önceden yazılan bilgi:**
  - İsabet %51-56; ortalama tutma 2,2-2,9 gün; ortalama açık pozisyon (10 yerden) e05 long 3,1, e05 iki 5,6, e10 long
    1,6, e10 iki 3,2. Çıkışların %80-88'i fonlama normale dönünce, %11-19'u 7 günde, %1-2'si blok sonunda.
  - Long işlemlerin net ×1,5'i blok blok: e05 +250 / +242 / +83, e10 +300 / +420 / +194 bps (2020H2 / 2021 / 2022).
    Fonlama geliri işlem başına +46 / +78 bps. İki yönlü ayarlarda short'lar −8,5 (e05) ve +8,0 bps (e10); 2022'de
    neredeyse hiç short yok (7 ve 1).
  - En çok kazandıran 3 sembol (e05: BEL, THETA, RSR; e10: BEL, RSR, WAVES) çıkınca işlem netleri toplamı (her işlem
    sermayenin 1/10'u) e05 long'da 21,9'dan 13,8'e, e10 long'da 18,3'ten 11,6'ya iniyor; artı kalıyor.
  - Blok düşüşleri: 2020H2 %5 (long) ve %34-37 (iki yön), 2021 %34-52, 2022 %52-58.
- **Kontrol** (`_seri/EXP-058/kontrol58.py`, sha256 2299ff45df8c): kesme (2022-06-01) 6 601 gün ve işlem birebir;
  bağımsız hesap e05_iki'de (seçilen ayar yok) 5 işlem ve 5 gün, 10 / 10 birebir.
- **Gözlemler (karardan sonra, bilgi):**
  - Seride işlem başına en büyük kenar bu: negatif fonlamada long maliyet ×1,5'ten sonra +165 / +301 bps, üç blokta da
    artı, her blokta BTC'den iyi, en iyi 3 sembol çıkınca da artı. Pozitif uçta short sıfır civarı: EXP-047 ve 037 ile
    aynı, yüksek fonlama trendin işareti.
  - Kalmasının iki nedeni: (1) seyrek: zamanın çoğunda 1-3 pozisyon açık, günlük getiri ince (17-21 bps) ve dağınık;
    (2) çöken coinler: kural fonlaması en negatif coini alıyor. En kötü işlem LUNA (2022-05-10 → 13, −%95); WAVES
    2022-04 / 05 / 06'da üç işlemde −%36 ile −%55; portföy 2022-05-11 ve 12'de günde −%24 ile −%30, FTX haftasında
    (2022-11-09) −%22 ile −%24. 2022'de t 0,3-0,4.
  - Oran (günlük bileşik / en büyük blok düşüşü): e05 long %0,152 / %58,2 = 0,0026, e10 long %0,135 / %52,0 = 0,0026;
    turtle'ın B'deki 0,0029-0,0032'sinin altında. Düşüşün çoğu çöküşlerden: bir felaket stopu ya da çöküşteki coini
    dışlayan bir kural oranı değiştirebilir. Ama o kural bu sonucu gördükten sonra tasarlanır; 1. aşama onun için temiz
    değil, temiz sınama 2023 → 2024-06 (bu kural ailesinin sonucuna hiç bakılmadı).
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** 1. aşamada seçim kuralını geçen ayar yok: dört ayar da üç blokta artı,
  ama birleşik t'ler 1,30-2,25 (eşik 2,5).
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-058/` içinde sahte veri, kesik çalıştırma, `secim.py` ve loglar
  silindi; `indir.py`, `fon.py`, `kontrol58.py`, veri önbelleği ve 1. aşama çıktısı (`asama1.json`) EXP-059'un tasarımına
  kadar duruyor (aynı veriyi kullanırsa); kullanmazsa silinir. Deney raporu aracı kullanılmadı, `CALISTIRMALAR.md`'ye
  satır eklenmedi.

### EXP-059 · Negatif fonlamada long + çöküş koruması (%20 felaket stopu, stoptan sonra 7 gün bekleme): 2020-07 → 2022'de eşik seçimi, temiz sınama 2023 → 2024-06 (4h mum, vadeli, o günün listeleri)

- **Durum:** Kaldı, kapatıldı (temiz dönemde 2024H1 eksi, birleşik t 1,57 < 2). Ayar çalıştırmadan önce sabitlendi,
  değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-058'de negatif fonlamada long işlem başına büyük kenar verdi (maliyet ×1,5'ten sonra +165 / +301 bps,
  üç blokta artı, her blokta BTC'den iyi), ama düşüşü çöken coinlerden geldi (LUNA −%95, WAVES üç işlemde −%36 ile
  −%55; 2022'de düşüş %52-58) ve t 2,5'e ulaşmadı. Kalabalık short'un sıkışması birkaç gün içinde beklenir; fiyat
  girişten %20 daha düşerse tez bozulmuştur (çöküş), çıkılır ve o coine bir süre girilmez. Beklenti: kenarın çoğu
  kalır, düşüş belirgin azalır.
  - **Sızıntı (açık):** koruma EXP-058'in 1. aşama sonucunu gördükten sonra tasarlandı; 2020-07 → 2022 onun için temiz
    değil. Değerler önceden ve yuvarlak seçildi (stop %20; bekleme 7 gün, en uzun tutma süresiyle aynı); ayar aranmadı.
    Temiz sınama 2023 ve 2024H1: bu kural ailesinin o dönemdeki sonucuna hiç bakılmadı (seride bu bloklar turtle ve
    diğer kurallarda kullanıldı; fonlama düzeyleri EXP-027'de 2024-06'ya kadar görüldü).
  - Olasılık: 2. aşamayı geçmesi ~%20. Geçse bile oran hedefe (~0,014) tek başına yetmez; turtle'la birleşim bilgi
    olarak hesaplanır.
- **Veri:** EXP-058'in önbelleği (`_seri/EXP-058/veri/`, `indir.py` sha256 39c28d406b6c; 145 sembol, tamlığı EXP-058'de
  kontrol edildi).
- **Ölçüm:** `_seri/EXP-059/fon59.py` (sha256 1c8416ea37e8). EXP-058'in `fon.py`'si, yalnız long, iki değişiklikle:
  - Stop: pozisyonun her 4h mumunda (giriş mumu dahil) düşük ≤ giriş × 0,8 ise çıkış o mumda, fiyat min(açılış, stop)
    (açılış stopun altındaysa açılıştan). O mumun sonundaki fonlama sayılmaz; çıkış maliyeti o adımda; yer bir sonraki 4h
    anda boşalır. Aynı anda önce açılıştaki çıkışlar (eksik mum, 7 gün, fonlama ≥ 0), sonra girişler, sonra mum içi stop.
  - Bekleme: stop olan sembole stop mumunun bitişinden itibaren 7 gün giriş yok (blok içinde; bloklar bağımsız).
  - Geri kalan her şey EXP-058 ile aynı (giriş, fonlama, maliyet 12 bps / dolum, ×1,5'te 18; 10 yer, 1/10 ağırlık;
    Newey-West t, 7 gün gecikme). 2 ayar: `e05_stop` (eşik %0,05), `e10_stop` (%0,10).
- **1. aşama (2020H2, 2021, 2022; kirli, yalnız eşik seçimi):** üç blokta da günlük net ×1,5 ortalaması > 0 olan ayarlardan
  birleşik t'si büyük olan seçilir. Hiçbiri üç blokta artı değilse "Kaldı, kapatıldı".
- **2. aşama (2023, 2024H1; temiz; yalnız seçilen ayar çalıştırılır):** her blokta günlük net ×1,5 ortalaması > 0, birleşik
  t ≥ 2 ve her blokta Σ (işlem neti ×1,5 − aynı aralıkta BTC'nin getirisi) > 0 ise "Ölçüm tuttu": ileriye dönük paper testi
  ayrıca kaydedilir; oran ve turtle'la ilişki bilgi olarak hesaplanır. Değilse "Kaldı, kapatıldı".
- **Kontrol:** `_seri/EXP-059/kontrol59.py` (sha256 9680fe46f833).
  - Kesme: 1. aşama 2022-06-01'de kesilmiş veriyle; 2020H2, 2021 tamamen, 2022'de 2022-05-31'den önceki günler ve
    kapanan işlemler birebir.
  - Bağımsız hesap (tohum 58): seçilen ayarın 2. aşamasında (2. aşama yoksa 1. aşamada `e05_stop`) rastgele 5 işlem, 2
    stoplu işlem ve 5 işlemli gün, ham dosyalardan ayrı kodla (stop, dolum, bekleme dahil).
  - Script'ler sahte veriyle sınandı (`sahte59.py`, sha256 0e258c8981f5: negatif fonlamadan sonra %90 yükseliş izi, %10 çöküş,
    stopun altında açılan mumlar, 4 saatlik fonlama, boşluklar, kapanan sembol): iz bulundu (iki aşamada iki ayar da
    artı); kesme 3 361 / 3 361, bağımsız hesap 12 / 12 ve 12 / 12 birebir; stopların bir kısmı stopun altında
    açılışta dolduruldu; bekleme içinde giriş yok (blok sınırını aşan 2 giriş beklendiği gibi).
- **Bilgi (karar değil, önceden yazıldı):** işlem sayısı, brüt, fonlama, net ×1,5, isabet, stop sayısı ve stoplu
  işlemlerin ortalaması; blok blok günlük net, t, bileşik, düşüş; 1. aşamada aynı eşikteki EXP-058 sonucuyla (stopsuz)
  yan yana düşüş ve oran.
- **Yürütme sırası:** 1. aşama; kesme kontrolü; seçim; 2. aşama (seçilen ayar); bağımsız hesap; karar, bilgi.
- **Sonuç:** maliyet ×1,5; günlük net bps (Newey-West t).

  | Aşama, ayar | Blok | İşlem (stop) | İşlem başına brüt / fonlama / net | Günlük net (t) | Bileşik, düşüş |
  |---|---|---|---|---|---|
  | 1, e05_stop | 2020H2 | 151 (3) | +231 / +39 / +234 | +19,1 (2,64) | +%40, %5 |
  | | 2021 | 535 (50) | +181 / +28 / +173 | +25,3 (1,85) | +%111, %35 |
  | | 2022 | 693 (71) | +39 / +38 / +41 | +6,6 (0,49) | +%6, %39 |
  | | **Birlikte** | **1 379 (124)** | **+115 / +34 / +113** | **+16,6 (2,11)** | **+%213, %39** |
  | 1, e10_stop | Birlikte | 608 (72) | +141 / +60 / +165 | +10,7 (2,10) | +%125, %36 |
  | 2, e05_stop | 2023 | 370 (17) | +140 / +75 / +179 | +18,2 (2,03) | +%87, %20 |
  | | 2024H1 | 114 (4) | −99 / +20 / −115 | −7,4 (−1,64) | −%12, %13 |
  | | **Birlikte** | **484 (21)** | **+84 / +62 / +110** | **+10,0 (1,57)** | **+%64, %20** |

  1. aşamada iki ayar da üç blokta artı; birleşik t'si büyük olan e05_stop seçildi (2,11 / 2,10). 2. aşamada 2024H1
  eksi, birleşik t 1,57 < 2; 2024H1'de aynı süre BTC tutmaktan da kötü (Σ fark −1,67). Kural tutmadı.
- **Önceden yazılan bilgi:**
  - Stoplu işlemler 1. aşamada 124 (e05) ve 72 (e10), ortalama net ×1,5 −%20 civarı; 2. aşamada 21. Çıkışların
    %77-86'sı fonlama normale dönünce.
  - Aynı eşikte stopsuz EXP-058 ile 1. aşama: e05 düşüş %58,2 → %39,0, işlem başına net +165 → +113 bps, günlük net
    21,4 → 16,6 bps; oran 0,0026 → 0,0032. e10 düşüş %52,0 → %36,0, net +301 → +165 bps, oran 0,0026 → 0,0025. Stop
    çöküşü kesiyor ama sonradan dönen işlemleri de kesiyor.
  - 2. aşamada e05_stop'un oranı %0,092 / %19,8 = 0,0047 (2023'ün katkısı).
- **Kontrol** (`_seri/EXP-059/kontrol59.py`, sha256 9680fe46f833): kesme (2022-06-01) 2 746 / 2 746 birebir; bağımsız
  hesap 2. aşamada e05_stop'un 5 işlemi, 2 stoplu işlemi ve 5 günü, 12 / 12 birebir.
- **Gözlemler (karardan sonra, bilgi):**
  - Negatif fonlamada long'un işlem başına kenarı beş bloğun dördünde artı (2020H2, 2021, 2022, 2023), 2024H1'de eksi:
    2024 başının yükselişinde fonlaması negatif kalan coinler düşmeye devam etti; kayıp yeni ve eski coinlere
    yayılı (en kötüler IOTX, ALGO, WOO, BEAMX, AUCTION, AXS; AXS 15, BLUR 13 işlem). Kenar rejime bağlı ve seyrek; günlük t iki aşamada da eşiğe ulaşmadı.
  - Fonlama ailesi (EXP-027 taşıma, 037 filtre, 047 kesitsel, 058 / 059 aşırı uç) bu noktada kapatılıyor: yalnız
    delta-nötr taşıma istikrarlı, o da küçük.
- **Karar ve gerekçe:** **Kaldı, kapatıldı.** Seçilen e05_stop temiz dönemde 2024H1'de eksi ve birleşik t 1,57 (eşik 2).
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-058/` (veri önbelleği ve script'ler) ve `_seri/EXP-059/` içindeki
  script'ler, sahte veri ve kesik çalıştırma silindi; e05_stop'un günlük serileri (`asama1.json`, `asama2.json`)
  EXP-060 (turtle ile birleşim) için duruyor. Deney raporu aracı kullanılmadı.

### EXP-060 · Turtle (C′) + negatif fonlamada long (EXP-059 e05_stop), eşit sermayeli birleşim, 2020-07 → 2024-06

- **Durum:** Birleşim değer katıyor (oran 1,24 kat, eşik 1,2; kıl payı). Fonlama bacağı kendi testinde kaldığı için
  paper teste değil, yapı taşı adayı notuna gidiyor. Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** turtle ile negatif fonlamada long farklı anlarda kaybediyor. Turtle yatay ve dönen piyasada kaybeder,
  çöküşte short'larıyla kazanır. Fonlama long'u çöküşte kaybeder (LUNA, FTX), sıkışmada kazanır. Eşit sermayeli
  birleşimin getiri / düşüş oranı turtle'ınkinden belirgin yüksek olur.
  - Beklenti: korelasyon düşük ya da eksi; oran 1,1-1,4 kat. Hedefe (oran ~0,014) yetmesi beklenmiyor; soru,
    çeşitlendirmenin ne kadar kazandırdığı.
  - **Sızıntı:** iki bileşenin blok sonuçları görüldü (C′ EXP-037'den beri; e05_stop EXP-059'un iki aşamasında). Görülmeyen:
    günlük birlikte hareketleri. Ağırlık önceden ve tek (yarı yarıya, `kombine.py` gibi blok başında eşit, blok içinde
    yeniden eşitleme yok); ağırlık aranmadı.
- **Veri:**
  - Turtle: C′ raporları (`EXP_037_Kontrol_turtle_vadeli_<blok>_…`, 4h, 10 pozisyon, %1 risk); günlük değer
    `_seri/portfoy_modeli.py` (sha256 52293b9959f5, `EGRI`, `futures 24 150 turtle`) piyasa değerli eğrisinden, maliyet ×1. Model
    her blokta raporu birebir üretmeli (işlemler ve bitiş sermayesi).
  - Fonlama long'u: EXP-059 `e05_stop`'un günlük net ×1 serisi (`_seri/EXP-059/asama1.json`, `asama2.json`).
- **Ölçüm:** `_seri/EXP-060/birlesim60.py` (sha256 29f0b2734352). Her blok başında sermaye yarı yarıya; gün sonu değerleri (turtle
  bloğun son günü eğrinin son noktası, kapanışlardan sonra). Üç seri için blok getirisi, günlük çözünürlükte en büyük
  düşüş; oran = beş bloğun bileşiğinin günlüğü / en büyük blok düşüşü (üçü aynı yöntemle).
- **Karar kuralı (önceden):** birleşimin oranı turtle'ınkinin en az 1,2 katıysa "Birleşim değer katıyor". Fonlama bacağı
  kendi testinde (EXP-059) kaldığı için bu, paper teste değil, yalnız "yapı taşı adayı" notuna gider. Değilse "Kaldı".
- **Kontrol:** model çıktısındaki birebir satırları; turtle'ın eğriden blok getirisi raporun getirisiyle aynı; fonlama
  blok getirisi günlük serilerden ayrı kodla; rastgele 3 günde birleşik değer iki serinin ortalaması (tohum 60).
  Script sahte seriyle sınandı (doğrusal artan / azalan eğri ve sabit günlük getiri): blok getirileri, düşüş ve
  birleşim analitik değerlerle aynı.
- **Bilgi (karar değil, önceden yazıldı):** günlük ve haftalık korelasyon; turtle'ın en kötü 10 gününde fonlama long'unun
  ortalaması ve tersi; blok blok getiri ve düşüş; günde %0,5 için gereken kaldıraç ve o kaldıraçta beklenen düşüş
  (oranla).
- **Yürütme sırası:** turtle eğrileri (model); birleşim; kontroller; karar, bilgi.
- **Sonuç:** maliyet ×1, günlük çözünürlük; blok getirisi / en büyük düşüş.

  | Blok | Turtle (C′) | Negatif fonlama long'u (e05_stop) | Eşit sermayeli birleşim |
  |---|---|---|---|
  | 2020H2 | +%41,0 / %28,8 | +%43,0 / %4,5 | +%42,0 / %13,1 |
  | 2021 | +%110,5 / %40,0 | +%124,9 / %32,2 | +%117,7 / %33,7 |
  | 2022 | +%4,4 / %30,6 | +%14,9 / %35,9 | +%9,6 / %21,8 |
  | 2023 | +%96,7 / %35,5 | +%95,8 / %16,6 | +%96,2 / %19,5 |
  | 2024H1 | −%8,1 / %23,4 | −%11,2 / %11,4 | −%9,7 / %15,6 |
  | **Toplam** | **+%460; günde %0,119; %40,0; oran 0,0030** | **+%542; %0,128; %35,9; 0,0036** | **+%501; %0,124; %33,7; 0,0037** |

  Birleşimin oranı turtle'ınkinin 1,237 katı: eşiği (1,2) geçiyor.
- **Önceden yazılan bilgi:**
  - Günlük getirilerin korelasyonu 0,03, haftalık 0,14.
  - Turtle'ın en kötü 10 gününde fonlama long'unun ortalaması −%1,06; fonlama long'unun en kötü 10 gününde turtle'ın
    ortalaması −%0,72. Kötü günler ortak: hipotezdeki "çöküşte biri kazanır" koruması yok; kazanç ortalama
    ilişkisizlikten.
  - Günde %0,5 için birleşimde ~4,0 kat kaldıraç gerekir; o kaldıraçta düşüş ~%136 (oranla). Oran 0,0037, hedef ~0,014.
- **Kontrol:** model beş blokta da C′ raporunu birebir üretti (91 / 197 / 181 / 176 / 107 işlem, bitiş sermayeleri aynı);
  turtle'ın eğriden blok getirileri raporlarla 0,001 puan içinde aynı; günlük düşüş raporun 4h düşüşünün altında (beklenen);
  fonlama blok getirileri ayrı kodla birebir; rastgele 3 günde birleşik değer iki serinin ortalaması.
- **Gözlemler (karardan sonra, bilgi):**
  - Birleşimin katkısı en çok 2020H2 ve 2022'de: iki bileşenin düşüşleri farklı zamanlarda (2022'de birleşim %21,8,
    bileşenler %30,6 ve %35,9).
  - Fonlama long'u maliyet ×1'de B'de turtle'dan biraz iyi oranda (0,0036), ama ×1,5'te ve 2024H1'de kendi testini geçemedi
    (EXP-059).
- **Karar ve gerekçe:** **Birleşim değer katıyor** (önceden yazılan kural: oran ≥ 1,2 kat; 1,237). Paper teste gitmiyor
  (fonlama bacağı EXP-059'da kaldı); yapı taşı adayı olarak not edildi. Hedefe uzak: oran 0,0037.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-060/` (eğriler, `birlesim60.py`, sahte veri, sonuç ve log) EXP-061 için
  eğriler ve birleşim serisi alındıktan sonra silinecek.

### EXP-061 · Turtle'a portföy düzeyinde haftalık oynaklık hedefleme (volatility-managed), iki dönem: 2018-01 → 2020-06 spot (A′) ve 2020-07 → 2024-06 vadeli (C′)

- **Durum:** Taban kuralı tuttu (oran A'da 1,245, B'de 1,268 kat): oynaklık hedefleme sonraki deneylerin varsayılan
  büyüklük katmanı. Hedefe yetmiyor. Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** oynaklık kümelenir: son haftaların yüksek oynaklığı yakın geleceğin oynaklığını öngörür ama getirisini
  artırmaz. Maruziyeti son 30 günün oynaklığıyla ters orantılı ölçeklemek getiri / düşüş oranını yükseltir (Moreira ve Muir
  2017, "Volatility-Managed Portfolios"; momentumda Barroso ve Santa-Clara 2015). Turtle her işlemi ATR'ye göre boyutluyor
  ama kriptoda pozisyonlar birlikte hareket ettiği için portföyün oynaklığı dönemden döneme çok değişiyor.
  - EXP-040'tan farkı: o kural düşüşe göre yalnız küçültüyordu; bu kural oynaklığa göre iki yönde ölçekliyor (sakin
    dönemde büyütür).
  - Beklenti: oran 0,9-1,3 kat. Risk: kriptoda oynaklık rejimleri 30 günlük pencereden hızlı değişirse ölçek geride
    kalır (sahte veride 6 haftalık rejimlerde oran 0,49 kat, 13 haftalıkta 2,2 kat).
  - **Sızıntı:** iki dönemin turtle sonuçları ve düşüş yolları biliniyor; oynaklık rejimlerinin kabaca zamanı da (2021
    yüksek, 2023 düşük) genel bilgi. Değerler literatürün yaygın seçimleri (30 gün, haftalık, sınırlar 0,5-2); ayar
    aranmadı.
- **Veri:** turtle'ın günlük getirileri `_seri/portfoy_modeli.py` (sha256 52293b9959f5, `EGRI`) piyasa değerli
  eğrilerinden, maliyet ×1.
  - A′: `EXP_038_Kontrol_turtle_4h_spot_<blok>_…` (`spot 48 150 turtle`); model beş blokta da raporla birebir (28 / 78 /
    73 / 83 / 64 işlem, bitiş sermayeleri aynı).
  - C′: `EXP_037_Kontrol_turtle_vadeli_<blok>_…` (EXP-060'ın eğrileri, `futures 24 150 turtle`).
  - Bilgi olarak EXP-060'ın eşit sermayeli birleşim serisi (turtle + negatif fonlama long'u, B).
  - Eğrilerden çıkan blok getirileri raporlarla yuvarlama farkı içinde aynı (A ve B'nin on bloğu).
- **Ölçüm:** `_seri/EXP-061/vol61.py` (sha256 1b7f534b2193).
  - Her pazartesi (UTC) w = kırp(m / s30, 0,5, 2,0). s30 = önceki 30 günün günlük getirilerinin standart sapması (pazar
    dahil). m = önceki pazartesilerde hesaplanan s30'ların medyanı (genişleyen, dönem boyunca, bloklar arasında sürer).
    En az 8 önceki değer ya da 30 günlük geçmiş yoksa w = 1. w hafta boyunca sabit.
  - Ölçekli günlük getiri = w × r. Pazartesi maliyeti |w − w_önceki| × %0,24 (brüt pozisyon ~2 kat sermaye × 12 bps;
    yaklaşım).
  - Blok başında sermaye yeniden 1000 (seri gibi); oran = blokların bileşiğinin günlüğü / en büyük blok düşüşü, ölçekli
    ve ölçeksiz aynı yöntemle (günlük çözünürlük).
- **Taban kuralı (önceden):** ölçekli oran A'da ve B'de ölçeksizin en az 1,2 katıysa oynaklık hedefleme sonraki
  deneylerin varsayılan büyüklük katmanı olur (hedefe yetmesi beklenmiyor); değilse "Kaldı".
- **Kontrol:** eğrilerin model kontrolü (yukarıda); rastgele 3 pazartesinin w'si ayrı kodla (tohum 61); sahte veriyle
  sınandı (sakin ve oynak rejimler; w yalnız pazartesi değişiyor, ilk haftalarda 1, sınırlar içinde; eğri dönüşümü
  EXP-060'ın hesabıyla aynı).
- **Bilgi (karar değil, önceden yazıldı):** blok blok getiri ve düşüş (ölçeksiz / ölçekli); w'nin ortalaması ve
  sınırlarda geçen hafta payı; EXP-060 birleşimine aynı katman.
- **Yürütme sırası:** ölçüm (A, B, birleşim); kontrol; karar, bilgi.
- **Sonuç:** maliyet ×1, günlük çözünürlük; blok getirisi / en büyük düşüş.

  | Blok | Ölçeksiz | Ölçekli |
  |---|---|---|
  | A 2018H1 | +%10,7 / %10,6 | +%15,9 / %10,6 |
  | A 2018H2 | +%13,3 / %28,9 | +%19,6 / %19,5 |
  | A 2019H1 | +%23,4 / %22,7 | +%19,9 / %11,9 |
  | A 2019H2 | +%11,5 / %17,0 | +%4,9 / %17,0 |
  | A 2020H1 | +%157,0 / %22,4 | +%101,7 / %13,3 |
  | **A toplam** | **+%344; günde %0,163; %28,9; oran 0,0057** | **+%252; %0,138; %19,5; 0,0071** |
  | B 2020H2 | +%41,0 / %28,8 | +%39,3 / %35,7 |
  | B 2021 | +%110,5 / %40,0 | +%63,5 / %35,2 |
  | B 2022 | +%4,4 / %30,6 | +%35,8 / %27,3 |
  | B 2023 | +%96,7 / %35,5 | +%123,9 / %37,0 |
  | B 2024H1 | −%8,1 / %23,4 | +%8,7 / %23,7 |
  | **B toplam** | **+%460; %0,119; %40,0; 0,0030** | **+%653; %0,139; %37,0; 0,0038** |

  Ölçekli oran A'da 1,245, B'de 1,268 kat: iki dönemde de eşiğin (1,2) üstünde.
- **Önceden yazılan bilgi:**
  - w ortalaması A'da 0,81 (haftaların %22'si alt sınırda, hiç üst sınırda değil), B'de 1,23 (%7 alt, %16 üst sınırda).
  - EXP-060 birleşimine aynı katman: oran 0,0037 → 0,0044 (1,198 kat); 2023 +%96 → +%184, 2021 +%118 → +%67.
- **Kontrol:** eğrilerin model kontrolü birebir (A 28 / 78 / 73 / 83 / 64, B 91 / 197 / 181 / 176 / 107 işlem); rastgele 3
  pazartesinin w'si ayrı kodla, A ve B'de 6 / 6 birebir.
- **Gözlemler (karardan sonra, bilgi):**
  - A'da kazanç düşüşten: oynaklık yükselince küçülüyor (2018H2 düşüşü %28,9 → %19,5, 2020H1 %22,4 → %13,3), getiri de
    biraz düşüyor. B'de kazanç sakin dönemlerden: 2022 ve 2024H1'de büyütülmüş pozisyonlar artı getirdi, 2021'in yüksek
    oynaklığında küçültülmüş pozisyonlar getirinin bir kısmını kaçırdı. İki dönemde kazancın kaynağı farklı; etkinin
    büyüklüğü (1,25 kat) bu yüzden kesin değil.
  - Maliyet yaklaşımı kaba (|Δw| × %0,24); w haftalık ortalama ~0,1-0,2 değişiyor, yıllık maliyet ~%1-2.
- **Karar ve gerekçe:** **Taban kuralı tuttu** (önceden yazılan: iki dönemde de ≥ 1,2 kat). Sonraki deneylerde
  karşılaştırma ölçekli turtle'la (A 0,0071, B 0,0038) yapılır. Hedef oran ~0,014; en iyisi hâlâ ~2-3,7 kat uzakta.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-061/` (`vol61.py`, eğriler, seriler, sahte veri, sonuçlar) ve
  `_seri/EXP-060/` sonraki deneylerin karşılaştırması için tutuluyor (`vol61.py` katman olarak kullanılacak; eğriler yeniden
  üretmek ~15 dakikalık indirme istiyor); sahte veriler silindi.

### EXP-062 · Haftalık zaman serisi momentumu (TSMOM), varlık başına oynaklıkla boyutlanmış, long / short, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (iki ayar da iki dönemde ölçekli turtle'ın çok altında). Ayar çalıştırmadan önce sabitlendi,
  değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** turtle'ın kenarı trend; aynı kenarı zaman serisi momentumuyla (Moskowitz, Ooi, Pedersen 2012; kriptoda
  1-4 haftalık momentum, Liu ve Tsyvinski 2021) daha verimli almak mümkün. Turtle'dan farkları: (1) bloğun bütün uygun
  coinlerine eşit risk (10 yer için yarışma yok), (2) her zaman piyasada, sinyal yön değiştirince ters döner, (3) haftalık
  dengeleme, daha az devir. Oranın ölçekli turtle'ınkinden belirgin yüksek olması bekleniyor; turtle'la korelasyon yüksek
  olabilir (aynı kenar).
  - Beklenti: oran turtle'ın 0,8-1,3 katı; geçme olasılığı ~%20.
  - **Sızıntı:** iki dönemin genel seyri ve turtle'ın bu dönemlerdeki sonuçları biliniyor. L değerleri literatürün yaygın
    seçimleri (4 ve 12 hafta); risk bütçesi turtle'ınkine eşitlendi; ayar aranmadı.
- **Veri:** `_seri/EXP-062/indir62.py` (sha256 bda26fc218ab): A için `universe_2018_2020.json`'un 61 sembolünün spot günlük
  mumları (2017-07 → 2020-07), B için `EXP-025_hazirlik/universe.json`'un 145 sembolünün vadeli günlük mumları
  (2020-01 → 2024-06-21) ve fonlama geçmişi. İndirme çıkış kodu 0; A'nın 61 sembolünün hepsinde mum var; B'de mumu
  olmayanlar önceden bilinen 5 sembol. Veriye çalıştırmadan önce bakılmadı.
- **Ölçüm:** `_seri/EXP-062/tsmom62.py` (sha256 2e57b3f66557).
  - Dengeleme günleri: bloğun ilk günü ve blok içindeki her pazartesi (UTC 00:00). Ağırlıklar bir önceki güne kadarki
    kapanışlarla hesaplanır, bir sonraki dengelemeye kadar sabit kalır.
  - Uygun sembol: bloğun listesinde ve son max(L, 30) + 1 günün mumları eksiksiz. Sinyal = işaret(kapanış[D−1] /
    kapanış[D−1−L] − 1); o = son 30 günlük getirilerin standart sapması.
  - Ağırlık = sinyal × 0,005 / o × 10 / N (N uygun sembol sayısı): toplam risk bütçesi turtle'ın 10 pozisyon × ~%0,5
    günlük oynaklığına eşit. Toplam |ağırlık| 3'ü aşarsa orantılı küçültülür.
  - Günlük getiri: Σ ağırlık × günlük kapanış getirisi; mumu olmayan gün 0. Ağırlıklar hafta içinde sabit (her gün
    maliyetsiz yeniden eşitleme varsayımı; yaklaşım).
  - Fonlama: B'de gerçek oranlar ((gün, gün+1] anları, long pozitif oranı öder); A'da sabit +1 bps / 8 saat (motorun
    fixed modu gibi). Maliyet: dengeleme günü Σ |Δağırlık| × 12 bps (×1,5'te 18); bloğun son günü kalanların kapanışı.
  - Ayarlar: L = 28 ve 84 gün. Bloklar ayrı (blok başında sermaye 1000, blok sonunda pozisyonlar kapanır).
- **Karar kuralı (önceden):** `_seri/EXP-062/analiz62.py` (sha256 7e9e376e2338). Oranlar EXP-061'in yöntemiyle (blok
  bileşiği, günlük çözünürlük, maliyet ×1), EXP-061 katmanı uygulanmış hâlde (`vol61.olc`).
  - Bir ayar "geçer": ölçekli oranı ölçekli turtle'ınkinin (A 0,0071, B 0,0038) en az 1,2 katı ve en az 4 blokta getirisi
    artı (ölçeksiz), A'da ve B'de ayrı ayrı. Geçen varsa (ikisi de geçerse iki dönemdeki katlarının küçüğü büyük olan)
    "TSMOM yeni taban": sonraki deneyler turtle yerine onunla karşılaştırılır. Yoksa "Kaldı".
- **Kontrol:** `_seri/EXP-062/kontrol62.py` (sha256 765a94da40c2).
  - Kesme: A 2019-03-01'de, B 2022-06-01'de kesilmiş veriyle; kesimden önceki günler (kesik çalışmanın son günü hariç)
    her ayarda birebir.
  - Bağımsız hesap (tohum 62): her dönem ve ayarda rastgele 3 dengeleme gününün ağırlıkları ve 3 günün neti, ham
    dosyalardan ayrı kodla.
  - Script'ler sahte veriyle sınandı (`sahte62.py`, sha256 755755e25e82: 60-120 günlük eğilim rejimleri, boşluklar, 4
    saatlik fonlama): iz bulundu (iki dönemde on bloğun hepsi artı); kesme 846 / 846 ve 1 398 / 1 398, bağımsız hesap 12 / 12
    ve 12 / 12 birebir; brüt sınırı ayrıca düşük oynaklıklı iki sembolle sınandı (brüt tam 3).
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran, maliyet ×1,5'te ölçekli oran, blok blok getiri ve düşüş, long ve
  short katkısı, fonlama, yıllık devir, ortalama brüt, turtle'la günlük korelasyon, turtle'la eşit sermayeli birleşimin
  ölçekli oranı.
- **Yürütme sırası:** A ve B; kesme; bağımsız hesap; karar (`analiz62.py`), bilgi.
- **Sonuç:** maliyet ×1, günlük çözünürlük; blok getirisi / en büyük düşüş (ölçeksiz).

  | Blok | L28 | L84 |
  |---|---|---|
  | A 2018H1 | −%1,3 / %41,8 | −%21,0 / %49,7 |
  | A 2018H2 | −%7,9 / %46,3 | +%86,6 / %30,8 |
  | A 2019H1 | +%18,7 / %40,9 | +%36,1 / %26,7 |
  | A 2019H2 | −%12,8 / %38,2 | +%24,9 / %27,4 |
  | A 2020H1 | +%51,4 / %34,1 | −%62,0 / %64,1 |
  | **A oran (ölçeksiz / ölçekli)** | **0,0008 / 0,0017** | **−0,0001 / −0,0001** |
  | B 2020H2 | +%31,3 / %16,0 | +%20,2 / %36,1 |
  | B 2021 | +%134,4 / %27,2 | +%54,4 / %61,8 |
  | B 2022 | +%4,7 / %36,4 | −%4,6 / %58,9 |
  | B 2023 | +%49,8 / %36,5 | −%41,3 / %57,5 |
  | B 2024H1 | +%37,0 / %19,7 | +%28,6 / %37,3 |
  | **B oran (ölçeksiz / ölçekli)** | **0,0036 / 0,0023** | **0,0003 / 0,0005** |

  Ölçekli turtle: A 0,0071, B 0,0038. Katlar: L28 A 0,24, B 0,62; L84 A −0,01, B 0,15. Hiçbiri geçmedi.
- **Önceden yazılan bilgi:**
  - Maliyet ×1,5'te ölçekli oran: L28 A 0,0016, B 0,0022; L84 A ve B ~0.
  - Long / short katkısı (basit toplam): A L28 +%39 / +%65, L84 +%9 / +%44; B L28 +%317 / −%10, L84 +%241 / −%86.
    Fonlama A +%3 / +%9 (sabit oranda short'lar alıyor), B −%30 / −%34.
  - Yıllık devir 23-33 kat (maliyet yılda ~%3-4); ortalama brüt 1,0-1,1.
  - Turtle'la günlük korelasyon L28 0,47 / 0,42, L84 0,24 / 0,24. Turtle'la eşit sermayeli birleşimin ölçekli oranı turtle'ın
    0,54 / 0,94 (L28) ve 0,99 / 0,48 (L84) katı: birleşim de bir şey katmıyor.
  - B L28'in ölçeksiz oranı (0,0036) turtle'ınkinden (0,0030) yüksek, ama oynaklık katmanı onu düşürüyor (0,0023): TSMOM'un
    kazancı yüksek oynaklık dönemlerinde (2021).
- **Kontrol** (`kontrol62.py`): kesme A 846 / 846, B 1 398 / 1 398 birebir; bağımsız hesap A ve B'de 12 / 12 birebir (her
  ayarda 3 dengeleme günü ağırlıkları ve 3 günün neti).
- **Gözlemler (karardan sonra, bilgi):**
  - Aynı trend kenarı stopsuz ve hep piyasada alınınca yatay dönemlerde ağır kaybediyor (blok düşüşleri %27-64). Turtle'ın
    farkı çıkış yapısı: kaybedeni 2N'de kesip kazananı kanal çıkışına kadar taşıyor (pozitif çarpıklık). Kenarın büyük kısmı
    yön tahmininde değil, bu asimetride.
  - L84 2020H1'de (Mart 2020 çöküşü) −%62: yavaş sinyal çöküşte long kaldı.
- **Karar ve gerekçe:** **Kaldı.** İki ayar da iki dönemde eşiğin (1,2 kat) çok altında.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-062/` (script'ler, veri, sahte veri, çıktılar) silindi.

### EXP-063 · Turtle'a chandelier çıkışı (son 22 günün tepesinden 3N geride izleyen stop), 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli oran B'de 1,37 kat, A'da 0,96 kat; kural iki dönemde de 1,2 kat istiyordu). Ayar
  çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-062'nin gözlemi: turtle'ın kenarı çıkış yapısında (kaybedeni 2N'de kesip kazananı taşıyor). Ama
  kazananın çıkışı 10 günlük ters kanal: güçlü bir yükselişten sonra 10 günlük dip tepeden çok uzakta kalabiliyor ve açık
  kârın büyük kısmı geri veriliyor. Chandelier çıkışı (Chuck LeBeau: tepe − 3 × ATR) izleyen stopu oynaklığa göre tepeye
  yakın tutar. Kanal çıkışından önce gelirse açık kârın daha çoğu korunur; gelmezse hiçbir şey değişmez (kanal çıkışı ve
  ilk stop aynen). Beklenen etki: büyük kazananların geri verdiği kâr ve blok düşüşleri azalır. Bedeli: trendin
  ortasındaki sert geri çekilmede erken çıkış (ve sonraki kırılımda yeniden giriş, ek maliyet).
  - Beklenti: işlem sayısı turtle'ın %100-115'i, ortalama R biraz düşük, düşüş biraz düşük; ölçekli oran turtle'ın
    0,9-1,25 katı; geçme olasılığı ~%25. Hedefe yetmesi beklenmiyor.
  - **Sızıntı:** iki dönemin turtle sonuçları ve büyük trendleri biliniyor. 22 gün ve 3 kat LeBeau'nun yaygın
    varsayılanları; ayar aranmadı. Turtle'ın bu verilerde açık kârı ne kadar geri verdiğine bakmadım.
- **Strateji:** `python/strategies/donchian_turtle_ch.py` (sha256 365378ae8be6; yeni), boş `params` (20 / 10 / 20 / 2,0,
  `ch_days` 22, `ch_n` 3,0).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen (giriş, ilk stop, kanal çıkışı, ısınma süresi). Tek fark pozisyondayken
    ikinci çıkış koşulu: long'da kapanış < son `ch_days` günün (sinyal mumu dahil; 4h'te 132 mum) en yükseği − `ch_n` × N,
    short'ta kapanış > en düşüğü + `ch_n` × N ise kapanışta karar, sonraki açılışta çıkış. N girişteki gibi 20 günlük, o
    mumdaki değer. Tepe girişten öncesini de kapsayabilir (LeBeau'nun 22 günlük tanımı).
  - Sahte mumlarla sınandı (8 seri, 22 800 karar): `ch_n` 1000'de kararlar `donchian_turtle_ls`'le birebir; `ch_n` 3'te
    pozisyondaki her karar ayrı kodla birebir, 22 çıkış yalnız chandelier'den.
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `ch_n` ±%20 (16 / 24, 8 / 12, 1,6 / 2,4, 2,4 / 3,6): 8 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez, `--show-holdout`, komşulukla, 10
  pozisyon, `4h`, pencere 150 mum: A′ (EXP-038'in 4h kontrolü) ve C′ (EXP-037'nin kontrolü) ile aynı kurulum. Ayar
  dosyaları `_seri/EXP-063/`: `ayar_A.json` (sha256 668f5a5a682b), `ayar_B.json` (98d02045d77c).
  - **A:** `universe_2018_2020.json` (sha256 c37d67b82ee1), `--sizing=risk --risk-pct=1 --margin=isolated --leverage=2
    --funding=fixed --funding-bps=1 --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=48 --variants=1
    --timeout-min=180`.
  - **B:** `EXP-025_hazirlik/universe.json` (sha256 e93c64316fba), `--price-source=futures --sizing=risk --risk-pct=1
    --margin=isolated --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=24
    --variants=1 --timeout-min=180`.
  - **Nötr kontrol (araç kontrolü):** aynı ayar, `ch_n` 1000 (chandelier hiç çalışmaz), komşuluk yalnız `stop_n`;
    `ayar_A_notr.json` (sha256 46641aeec7b1), `ayar_B_notr.json` (52fb967eb8f9). Her blokta işlemler ve bitiş sermayesi
    A′ (`EXP_038_Kontrol_turtle_4h_spot_<blok>_…`) ve C′ (`EXP_037_Kontrol_turtle_vadeli_<blok>_…`) ile birebir olmalı;
    değilse kurulum farkı var demektir, sonuç yorumlanmadan önce açıklanır.
- **Karar (önceden):** EXP-061'in yöntemiyle: elle kontrol modelinin piyasa değerli eğrileri (`EGRI`, maliyet ×1) →
  `_seri/EXP-061/vol61.py` (sha256 1b7f534b2193) `egri` ve `olc`; oran = blokların bileşiğinin günlüğü / en büyük blok
  düşüşü, günlük çözünürlük, EXP-061 katmanıyla (ölçekli).
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**: sonraki
    deneylerde turtle yerine chandelier'li turtle kullanılır. Değilse "Kaldı".
  - Serinin kriterleri de (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 b4c305322ce4: `sides` both,
    `neighborCount` 8; beş blok, K4 en az dördünde), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye
    dönük paper'a hazır, canlı değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 e4c37e6ad748; `turtle_ch` kuralı eklendi, `CH_DAYS` 22 ve `CH_N`
  3 varsayılan, ayrı kodla; diğer kurallar aynı): chandelier'li turtle'ın 10 bloğu (`spot 48 150 turtle_ch`, `futures 24
  150 turtle_ch`); işlemler ve bitiş sermayesi birebir olmalı. Çalıştırmadan önce: model `CH_N=1000`'de A′ 2019H1 ve C′
  2021 raporlarıyla turtle'ı veriyor mu sınandı: A′ 2019H1'de 73 / 73 işlem ve bitiş sermayesi birebir; C′ 2021 kayıt sırasında sürüyordu, sonucu "Sonuç"ta.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te oran; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short ortalama R; turtle'la aynı sembol ve giriş zamanlı işlemlerden
  chandelier'in erken kapattıklarının payı ve bunlarda R farkı; erken çıkıştan sonra 5 gün içinde aynı yönde yeniden
  girişlerin sayısı; ortalama işlem süresi.
- **Yürütme sırası:** nötr kontrolün A ve B'deki beş bloğu, chandelier'li turtle'ın A ve B'deki beş bloğu, her biri bir
  kez; nötr kontrolün A′ / C′ ile karşılaştırması; elle kontrol (eğriler dahil); oranlar ve karar; kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.
  - **Nötr kontrol:** 10 bloğun hepsinde işlemler ve bitiş sermayesi A′ ve C′ ile birebir (A 326 / 326, B 752 / 752
    işlem). Model `CH_N=1000`'de C′ 2021'de de birebir (197 / 197). Kurulum farkı yok; aşağıdaki fark yalnız chandelier'den.

  | Blok | Turtle: getiri / düşüş (rapor) | Chandelier: getiri / düşüş (rapor) | Chandelier ölçekli (günlük) |
  |---|---|---|---|
  | A 2018H1 | +%10,7 / %10,7 | +%12,2 / %9,1 | +%16,4 / %9,0 |
  | A 2018H2 | +%13,3 / %30,6 | +%18,7 / %27,8 | +%13,7 / %20,1 |
  | A 2019H1 | +%23,4 / %22,7 | +%32,3 / %16,7 | +%28,2 / %11,4 |
  | A 2019H2 | +%11,5 / %17,4 | +%19,1 / %16,7 | +%20,1 / %13,0 |
  | A 2020H1 | +%157,0 / %22,7 | +%104,4 / %17,7 | +%69,4 / %9,7 |
  | B 2020H2 | +%41,0 / %29,0 | +%57,2 / %19,1 | +%55,4 / %26,9 |
  | B 2021 | +%110,5 / %41,1 | +%141,6 / %27,0 | +%105,4 / %32,3 |
  | B 2022 | +%4,4 / %31,7 | +%7,5 / %21,4 | +%24,3 / %29,8 |
  | B 2023 | +%96,7 / %37,1 | +%130,9 / %33,7 | +%220,6 / %30,2 |
  | B 2024H1 | −%8,1 / %26,2 | −%24,5 / %33,5 | −%11,8 / %27,9 |

  - **Oranlar (karar; günlük çözünürlük, model eğrileri):** A ölçeksiz 0,0059 (turtle 0,0057; 1,04 kat), ölçekli
    **0,0068** (turtle 0,0071; **0,96 kat**; günde %0,136, düşüş %20,1). B ölçeksiz 0,0042 (turtle 0,0030; 1,42 kat),
    ölçekli **0,0052** (turtle 0,0038; **1,37 kat**; günde %0,167, düşüş %32,3).
  - **Kriterler:** A 9/10 (K10 kaldı): "sağlam ama hedefin altında". B 8/10 (K5: 45 günlük pencerelerin %37'si artı; K10):
    "Kaldı".
- **Önceden yazılan bilgi:**
  - Maliyet ×1,5 (rapor düşüşüyle): A oranı 0,0056 (×1'de 0,0058), B 0,0038 (0,0040).
  - İşlem sayısı A 375 (turtle 326), B 900 (752). Ortalama R A +0,49 (turtle +0,60), B +0,31 (+0,33). Long / short A
    +0,44 / +0,55 (turtle +0,68 / +0,53), B +0,48 / +0,03 (+0,52 / +0,06).
  - Ortalama işlem süresi A 16,3 gün (turtle 20,4), B 14,8 (18,3).
  - Turtle'la aynı sembol, yön ve giriş zamanlı işlemlerden chandelier'in erken kapattıkları: A 68 (işlemlerin %18'i),
    B 136 (%15). Bu işlemlerde ortalama R A +1,36 (turtle'da +1,37), B +1,80 (+1,70): erken çıkış bu kazananlarda
    ortalamada az şey değiştiriyor. Erken çıkıştan sonra 5 gün içinde aynı yönde yeniden giriş A'da 1, B'de 3.
- **Kontrol:** elle kontrol (`turtle_ch`, `CH_DAYS` 22, `CH_N` 3) 10 blokta işlemler ve bitiş sermayesi birebir (A 29 /
  80 / 87 / 91 / 88, B 105 / 239 / 210 / 227 / 119 işlem).
- **Gözlemler (karardan sonra, bilgi):**
  - Farkın çoğu yol bağımlılığından: erken kapanan pozisyon yer açıyor (B'de yerler çoğu zaman dolu, ortalama 9,1-9,5
    açık pozisyon), sonraki işlemler değişiyor; işlem sayısı %15-20 artıyor.
  - İki dönem ayrışıyor. B'de (vadeli, 2020-07 → 2024-06) chandelier beş bloğun dördünde getiriyi artırıp düşüşü
    azaltıyor; artış tek bir bloktan gelmiyor (EXP-039'un hacim filtresinde B'deki 1,38 katın hepsi 2021'dendi). A'da
    (spot, 2018 → 2020-06) dört blok iyileşiyor ama 2020H1'in büyük trendinde chandelier erken çıkıyor (+%157 → +%104)
    ve oynaklık katmanı A'daki düşüş kazancını zaten sağlıyordu.
  - 2024H1 chandelier'de daha kötü (−%8 → −%25).
  - Temiz veri kalmadı (2018-01 → 2024-06 serinin bütün verisi kullanıldı). Chandelier'i yeniden değerlendirmenin yolu
    ileriye dönük veri; bu kayıt bir paper önerisi değil.
- **Karar ve gerekçe:** **Kaldı.** Ölçekli oran B'de 1,37 kat ama A'da 0,96 kat; taban kuralı iki dönemde de 1,2 kat
  istiyordu. Taban turtle (EXP-061 katmanıyla) kalıyor.
- **Dosyalar:** strateji `donchian_turtle_ch.py` silindi (f68d612'de duruyor); modeldeki `turtle_ch` kuralı duruyor.
  `_seri/EXP-063/` (ayarlar, eğriler, sonuçlar, `karsilastir63.py`, `bilgi63.py`) EXP-064 ve EXP-066'nın nötr
  kontrolünde kullanıldı; EXP-066'dan sonra silindi.

### EXP-064 · Turtle'a sıkışma (oynaklık daralması) filtresi, 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli oran A'da 1,06, B'de 1,00 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** oynaklık daralmasından sonra gelen kırılım, oynaklık zaten genişlemişken gelen kırılımdan daha güvenilir
  (Toby Crabel'in daralma-genişleme gözlemi, Bollinger "squeeze", Minervini'nin daralma formasyonu). Genişlemiş
  oynaklıkta gelen 20 günlük kırılım çoğu zaman sert bir hareketin ya da dönüşün içinde: stop (2N) geniş, kırılım
  geri dönmeye yatkın. Filtre bu kırılımları atarsa ortalama R yükselir, yer (10 pozisyon) daha iyi kırılımlara kalır.
  - Beklenti: işlem sayısı turtle'ın %55-80'i; ortalama R biraz yüksek; ölçekli oran turtle'ın 0,85-1,25 katı; geçme
    olasılığı ~%20. Hedefe yetmesi beklenmiyor. Ters yönde de makul bir argüman var (genişleme momentumun başı); yön
    önceden belli değil.
  - **Sızıntı:** iki dönemin turtle sonuçları biliniyor. Turtle işlemlerini girişteki oynaklık oranına göre hiç
    ayırmadım. 5 / 20 gün ve 1 kat ayar aranmadan seçildi (kısa ve uzun N'in doğal karşılaştırması).
- **Strateji:** `python/strategies/donchian_turtle_sq.py` (sha256 7e8a967f2caf; yeni), boş `params` (20 / 10 / 20 / 2,0,
  `sq_short` 5, `sq_long` 20, `sq_max` 1,0).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark pozisyon yokken: kapanış kanalı kırınca, sinyal mumunun günü
    hariç (gruplar sinyal mumundan bir gün, 4h'te 6 mum önce biter) son `sq_short` günün N'i (günlük eşdeğer
    aralıkların ortalaması, turtle'ın N'iyle aynı hesap) son `sq_long` günün N'inin `sq_max` katından büyükse kırılım
    alınmaz. Pencere iki N için yetmezse (4h'te 127 mumdan az) filtre yok; 150 mumluk pencerede hep yetiyor.
  - Sahte mumlarla sınandı (8 seri): `sq_max` 1000'de kararlar `donchian_turtle_ls`'le birebir; varsayılanda pozisyon
    yokken her karar ayrı kodla birebir (279 kırılım mumu atlandı, 96 giriş).
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `sq_max` ±%20 (16 / 24, 8 / 12, 1,6 / 2,4, 0,8 / 1,2): 8 komşu.
- **Çalıştırma:** EXP-063'le aynı kurulum (`_seri/run_blocks.py`, sha256 d24f5c483121; her blok bir kez,
  `--show-holdout`, komşulukla, 10 pozisyon, `4h`, pencere 150 mum; A ve B'nin evrenleri ve ayarları EXP-063'teki gibi).
  Ayar dosyaları `_seri/EXP-064/`: `ayar_A.json` (sha256 f7f9ffc61c11), `ayar_B.json` (db9dd1440ab9).
  - **Nötr kontrol (araç kontrolü):** aynı ayar, `sq_max` 1000 (filtre hiç çalışmaz), komşuluk yalnız `stop_n`;
    `ayar_A_notr.json` (sha256 a2fe5d6e4438), `ayar_B_notr.json` (d53366eeadfd). Her blokta işlemler ve bitiş sermayesi A′ ve C′
    ile birebir olmalı (`_seri/EXP-063/karsilastir63.py`, sha256 87388603d513).
- **Karar (önceden):** EXP-063'teki gibi: elle kontrol modelinin eğrileri (`EGRI`, maliyet ×1) → `_seri/EXP-061/vol61.py`
  (sha256 1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 b4c305322ce4: `sides` both,
    `neighborCount` 8), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 3b69e943e27e; `turtle_sq` kuralı eklendi, `SQ_SHORT` 5, `SQ_LONG` 20,
  `SQ_MAX` 1 varsayılan, ayrı kodla; diğer kurallar aynı): 10 blok (`spot 48 150 turtle_sq`, `futures 24 150 turtle_sq`);
  işlemler ve bitiş sermayesi birebir olmalı. Çalıştırmadan önce: model `SQ_MAX=1000`'de A′ 2019H1 raporuyla birebir
  (73 / 73 işlem, bitiş sermayesi aynı).
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short ortalama R; turtle'ın filtrenin attığı işlemleri (turtle'da olup
  bunda olmayan sembol + giriş zamanı) ve eklenenler (bunda olup turtle'da olmayanlar), sayı ve ortalama R.
- **Yürütme sırası:** nötr kontrolün A ve B'deki beş bloğu, filtreli turtle'ın A ve B'deki beş bloğu, her biri bir kez;
  nötr kontrolün A′ / C′ ile karşılaştırması; elle kontrol (eğriler dahil); oranlar ve karar; kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.
  - **Nötr kontrol:** 10 bloğun hepsinde işlemler ve bitiş sermayesi A′ ve C′ ile birebir (A 326 / 326, B 752 / 752).
    Model `SQ_MAX=1000`'de A′ 2019H1'de birebir (73 / 73). Kurulum farkı yok.

  | Blok | Turtle: getiri / düşüş (rapor) | Filtreli: getiri / düşüş (rapor) | Filtreli ölçekli (günlük) |
  |---|---|---|---|
  | A 2018H1 | +%10,7 / %10,7 | +%10,7 / %11,4 | +%15,7 / %11,3 |
  | A 2018H2 | +%13,3 / %30,6 | +%12,8 / %26,0 | +%22,0 / %17,9 |
  | A 2019H1 | +%23,4 / %22,7 | +%24,8 / %17,1 | +%13,7 / %12,4 |
  | A 2019H2 | +%11,5 / %17,4 | +%14,1 / %16,2 | +%9,2 / %14,1 |
  | A 2020H1 | +%157,0 / %22,7 | +%144,2 / %21,5 | +%93,3 / %10,9 |
  | B 2020H2 | +%41,0 / %29,0 | +%37,1 / %30,9 | +%34,1 / %40,1 |
  | B 2021 | +%110,5 / %41,1 | +%157,9 / %39,9 | +%127,9 / %24,6 |
  | B 2022 | +%4,4 / %31,7 | +%4,5 / %27,5 | +%19,0 / %38,0 |
  | B 2023 | +%96,7 / %37,1 | +%100,3 / %36,7 | +%123,0 / %38,3 |
  | B 2024H1 | −%8,1 / %26,2 | +%0,4 / %25,8 | +%10,2 / %26,5 |

  - **Oranlar (karar; günlük çözünürlük, model eğrileri):** A ölçeksiz 0,0063 (turtle 0,0057; 1,12 kat), ölçekli
    **0,0075** (turtle 0,0071; **1,06 kat**). B ölçeksiz 0,0036 (turtle 0,0030; 1,22 kat), ölçekli **0,0038** (turtle
    0,0038; **1,00 kat**; günde %0,151, düşüş %40,1).
  - **Kriterler:** A 9/10 (K10 kaldı): "sağlam ama hedefin altında". B 8/10 (K9: 2021'de düşüş %39,9 ve 2023'te %36,7 >
    %35; K10): "Kaldı".
- **Önceden yazılan bilgi:**
  - Maliyet ×1,5 (rapor düşüşüyle): A oranı 0,0061 (×1'de 0,0062), B 0,0034 (0,0035).
  - İşlem sayısı A 288 (turtle 326), B 660 (752). Ortalama R A +0,64 (turtle +0,60), B +0,41 (+0,33). Long / short A
    +0,91 / +0,43 (turtle +0,68 / +0,53), B +0,69 / +0,08 (+0,52 / +0,06). Ortalama süre A 21,1 gün (20,4), B 19,7 (18,3).
  - Turtle'ın filtrenin attığı işlemleri: A 136 (ort. R +0,66), B 443 (+0,29). Filtrelide olup turtle'da olmayanlar
    (açılan yerlere giren): A 98 (+0,79), B 351 (+0,42).
- **Kontrol:** elle kontrol (`turtle_sq`) 10 blokta işlemler ve bitiş sermayesi birebir (A 26 / 56 / 65 / 78 / 63, B 87 /
  157 / 163 / 162 / 91 işlem).
- **Gözlemler (karardan sonra, bilgi):**
  - Filtre B'de işlem kalitesini belirgin artırıyor (atılanlar ortalamanın altında, yerine girenler üstünde) ve ölçeksiz
    oran 1,22 kat. Ama oynaklık katmanı eklenince kazanç kayboluyor: filtre de katman da yüksek oynaklık dönemlerinde
    maruziyeti azaltıyor, ikisi aynı şeyi yapıyor. EXP-063'te A'da da aynı örüntü vardı (ölçeksiz 1,04 → ölçekli 0,96).
  - Ölçekli B'de 2020H2 ve 2022 düşüşü artıyor (%40 / %38): filtre sakin dönemde girdiği için katman orada maruziyeti
    büyütüyor.
- **Karar ve gerekçe:** **Kaldı.** Ölçekli oran A'da 1,06, B'de 1,00 kat (eşik 1,2). Taban turtle (EXP-061 katmanıyla)
  kalıyor.
- **Dosyalar:** strateji `donchian_turtle_sq.py` silindi (72a020a'da duruyor); modeldeki `turtle_sq` kuralı duruyor.
  `_seri/EXP-064/` silindi.

### EXP-065 · Oynaklık katmanının hızlı sürümü (RiskMetrics EWMA), haftalık ve bantlı günlük, iki dönem: 2018-01 → 2020-06 spot (A′) ve 2020-07 → 2024-06 vadeli (C′)

- **Durum:** Kaldı (iki varyant da iki dönemde EXP-061 katmanının altında). Ayar çalıştırmadan önce sabitlendi,
  değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-061'in katmanı 30 günlük eşit ağırlıklı sapmayla haftada bir ölçekliyor. Kriptoda oynaklık şokları
  ani (Mart 2020, Mayıs 2021, LUNA, FTX); 30 günlük pencere yeni şoku geç ve eski şoku uzun süre görüyor. RiskMetrics
  EWMA (λ 0,94, etkin ~16 gün) şoka daha hızlı tepki verir; günlük sürüm hafta sonunu da beklemez. Harvey vd. (2018, "The
  impact of volatility targeting") riskli varlıklarda kısa pencereli tahminin daha iyi çalıştığını buluyor.
  - Beklenti: oran EXP-061 katmanının 0,9-1,1 katı; 1,2 kat eşiğini geçme olasılığı ~%5-10. Sahte veride (13 haftalık
    rejimler) ikisi de EXP-061'in altında (oran 0,0050 / 0,0043; EXP-061 0,0061).
  - **Sızıntı:** EXP-061'in sonuçları ve w yolları biliniyor. λ 0,94 RiskMetrics'in standart değeri; G'nin 56 günlük
    başlangıcı EXP-061'in 8 haftasına eşit; bant 0,25 sınır aralığının (0,5-2) altıda biri, işlem sayısını sınırlamak
    için; ayar aranmadı.
- **Veri:** EXP-061'in seri dosyaları (turtle'ın modelden çıkan piyasa değerli eğrilerinden günlük getiriler, maliyet
  ×1): `_seri/EXP-061/seriA.json` (sha256 342551b22920), `seriB.json` (23a451fc8d9c); bilgi için `seriBirlesim.json`
  (194ad85b8726; EXP-060 birleşimi).
- **Ölçüm:** `_seri/EXP-065/vol65.py` (sha256 c3ace7f9ee73).
  - σ_t: EWMA varyansının karekökü, λ 0,94, t günü için yalnız t − 1'e kadarki getiriler; başlangıç varyansı dönemin
    ilk 30 gününün r² ortalaması, 31. günden önce σ yok (w = 1). Dönem boyunca sürer (bloklar arasında da).
  - **H:** her pazartesi (UTC) w = kırp(m / σ, 0,5, 2,0); m = önceki pazartesilerdeki σ'ların medyanı (en az 8, yoksa w
    = 1); w hafta boyunca sabit. EXP-061'den tek fark σ'nın tahmini.
  - **G:** her gün hedef w* = kırp(m / σ, 0,5, 2,0); m = önceki günlerdeki σ'ların medyanı (en az 56, yoksa w* = 1);
    |w* − w| ≥ 0,25 ise w = w*, değilse w aynı.
  - Maliyet |Δw| × %0,24 (EXP-061 gibi). Blok başında sermaye 1000; oran = blokların bileşiğinin günlüğü / en büyük blok
    düşüşü, günlük çözünürlük.
- **Karar (önceden):** bir varyantın ölçekli oranı A'da ve B'de EXP-061 katmanınınkinin (A 0,00706, B 0,00377) en az 1,2
  katıysa o varyant varsayılan katman olur (ikisi de geçerse iki dönemdeki katlarının küçüğü büyük olan). Değilse
  "Kaldı": EXP-061 katmanı kalır.
- **Kontrol:** `_seri/EXP-065/kontrol65.py` (sha256 29215e23eb14): σ kapalı formülle, m ve w yolları ayrı kodla; bu
  yollarla blok ölçekli getirileri yeniden kurulup `vol65.py`'ninkilerle karşılaştırılır (birebir olmalı); bilgi olarak
  rastgele 3 pazartesinin ve 3 günün w'si (tohum 65). Sahte veriyle sınandı (iki rejim, 728 gün): H ve G birebir
  (farklar 1e-15); w oynaklıkla ters, sınırlar içinde, H'de yalnız pazartesi değişiyor.
- **Bilgi (karar değil, önceden yazıldı):** blok blok getiri ve düşüş; w'nin ortalaması, sınırlarda geçen pay, değişim
  sayısı; EXP-060 birleşimine aynı varyantlar.
- **Yürütme sırası:** A, B, birleşim; kontrol; karar, bilgi.
- **Sonuç:** maliyet ×1, günlük çözünürlük; ölçekli blok getirisi / düşüşü.

  | Blok | EXP-061 (30 gün, haftalık) | H (EWMA, haftalık) | G (EWMA, günlük, bant) |
  |---|---|---|---|
  | A 2018H1 | +%15,9 / %10,6 | +%14,7 / %10,6 | +%13,1 / %10,6 |
  | A 2018H2 | +%19,6 / %19,5 | +%10,8 / %20,9 | +%7,8 / %19,6 |
  | A 2019H1 | +%19,9 / %11,9 | +%17,5 / %11,7 | +%21,7 / %17,1 |
  | A 2019H2 | +%4,9 / %17,0 | +%3,6 / %17,8 | +%4,1 / %18,5 |
  | A 2020H1 | +%101,7 / %13,3 | +%98,3 / %11,7 | +%101,5 / %11,8 |
  | **A oran** | **0,0071** | **0,0059 (0,83 kat)** | **0,0064 (0,90 kat)** |
  | B 2020H2 | +%39,3 / %35,7 | +%45,9 / %35,4 | +%46,6 / %34,7 |
  | B 2021 | +%63,5 / %35,2 | +%58,6 / %36,8 | +%69,8 / %36,1 |
  | B 2022 | +%35,8 / %27,3 | +%33,0 / %26,5 | +%41,2 / %26,9 |
  | B 2023 | +%123,9 / %37,0 | +%114,0 / %31,0 | +%97,1 / %31,6 |
  | B 2024H1 | +%8,7 / %23,7 | −%0,2 / %23,3 | −%1,3 / %24,7 |
  | **B oran** | **0,0038** | **0,0035 (0,94 kat)** | **0,0037 (0,97 kat)** |

  Ölçeksiz turtle: A 0,0057, B 0,0030. Hiçbir varyant 1,2 kata yaklaşmadı.
- **Önceden yazılan bilgi:**
  - w ortalaması A'da H 0,79 / G 0,81 (alt sınırda %22 / %14), B'de 1,19 / 1,15 (H'de üst sınırda %9). Değişim H'de
    haftaların %73 / %86'sında (A / B), G'de 26 / 83 kez.
  - EXP-060 birleşiminde ölçekli oran H 0,0034, G 0,0038 (EXP-061 katmanıyla 0,0044).
- **Kontrol** (`kontrol65.py`): A ve B'de H ve G'nin blok ölçekli getirileri σ kapalı formülle ve ayrı kodla kurulan w
  yollarından birebir (en büyük fark 3e-15).
- **Gözlemler (karardan sonra, bilgi):** hızlı tahmin sakin dönemde maruziyeti çabuk büyütüp şokta çabuk küçültüyor, ama
  turtle'ın en iyi günleri oynaklığın yükseldiği trend başlarında; 30 günlük pencerenin gecikmesi bu günlerde maruziyeti
  yüksek tutuyor. Bu verideki sonuç sahte verideki beklentiyle aynı yönde (EWMA < 30 gün).
- **Karar ve gerekçe:** **Kaldı.** EXP-061 katmanı varsayılan kalıyor.
- **Dosyalar:** projede kod değişmedi. `_seri/EXP-065/` (script'ler, sonuçlar) silindi.

### EXP-066 · Turtle'a piyasa rejimi filtresi (kırılım ancak piyasanın 20 günlük yönündeyse), 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli oran A'da 0,76, B'de 0,48 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** kriptoda coinlerin getirisinin büyük kısmı ortak piyasa hareketi. Piyasanın tersine gelen kırılım (piyasa
  düşerken bir altcoinin yukarı kırılımı ya da yükselirken aşağı kırılımı) çoğunlukla geçici: piyasa yönü kısa sürede
  coini geri çeker ve kırılım 2N stopla döner. Bu kırılımları atmak ortalama R'yi yükseltir, yer piyasa yönündeki
  kırılımlara kalır. EXP-041'in gözlemi bu yönle uyumlu: aynı yönde zaten 6 pozisyon varken açılan (kalabalık yöndeki)
  işlemler ortalamadan iyiydi. EXP-032'den farkı: orada her coinin kendi EMA trendi vardı; burada tek bir piyasa ölçüsü
  var.
  - Beklenti: işlem sayısı turtle'ın %65-90'ı; ortalama R biraz yüksek; pozisyonlar daha çok aynı yönde (düşüş artabilir);
    ölçekli oran turtle'ın 0,85-1,25 katı; geçme olasılığı ~%20. Hedefe yetmesi beklenmiyor.
  - **Sızıntı:** iki dönemin genel yönü ve turtle'ın sonuçları biliniyor; turtle işlemlerini piyasanın yönüne göre hiç
    ayırmadım. 20 gün turtle'ın giriş kanalıyla aynı; eşik 0 (yönün işareti); ayar aranmadı.
- **Araç:** deney raporunun `--market-index` ayarı geri getirildi (402f16f; ed62610'daki hâli, EXP-047'de
  `xs_momentum` ile geri alınmıştı): her mumda `mkt`, testteki sembollerin eşit ağırlıklı log endeksi (bir adımda, o
  adımda ve tam bir mum önce mumu olan sembollerin log getirilerinin ortalaması kadar değişir; mumun kapanışında
  bilinir). Ayar verilmezse araç değişmiyor. Deney raporu testleri 46 / 46 (uçtan uca test bu stratejiyle: rapor doğrudan
  `portfolio_backtest` ile aynı, filtre işlemleri değiştiriyor, endeks yokken filtre kapalıyla aynı).
- **Strateji:** `python/strategies/donchian_turtle_mkt.py` (sha256 c7e2dc9d63cd; 402f16f), boş `params` (20 / 10 / 20 / 2,0,
  `mkt_days` 20, `mkt_filter` 1).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark pozisyon yokken: M = mkt(sinyal mumu) − mkt(`mkt_days` gün
    önceki mum), o mum tam `mkt_days` gün önce olmalı. Long kırılım ancak M > 0, short kırılım ancak M < 0 ise alınır. M
    hesaplanamazsa (endeks yok ya da mum aralığı tutmuyor) filtre çekilir.
  - Sahte mumlarla sınandı (8 seri, rastgele endeks, ara ara endeksi olmayan mumlar): `mkt_filter` 0'da kararlar
    `donchian_turtle_ls`'le birebir; açıkken pozisyon yokken her karar ayrı kodla birebir (799 kırılım mumu atlandı, 72
    giriş).
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `mkt_days` ±%20 (16 / 24, 8 / 12, 1,6 / 2,4, 16 / 24): 8 komşu.
- **Çalıştırma:** EXP-063'le aynı kurulum, ek olarak `--market-index` (A ve B'nin evrenleri ve ayarları EXP-063'teki gibi).
  Ayar dosyaları `_seri/EXP-066/`: `ayar_A.json` (sha256 4b9550ce65f1), `ayar_B.json` (c47800dec204).
  - **Nötr kontrol (araç kontrolü):** aynı ayar (endeksle), `mkt_filter` 0, komşuluk yalnız `stop_n`; `ayar_A_notr.json`
    (sha256 0b1ee45d4f58), `ayar_B_notr.json` (67ec65991066). Her blokta işlemler ve bitiş sermayesi A′ ve C′ ile birebir olmalı
    (`_seri/EXP-063/karsilastir63.py`, sha256 87388603d513).
- **Karar (önceden):** EXP-063'teki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 b4c305322ce4: `sides` both,
    `neighborCount` 8), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 c0e2469605b6; `turtle_mkt` kuralı eklendi: endeks EXP-046'daki gibi,
  `MKT_DAYS` 20 varsayılan, ayrı kodla; diğer kurallar aynı): 10 blok (`spot 48 150 turtle_mkt`, `futures 24 150
  turtle_mkt`); işlemler ve bitiş sermayesi birebir olmalı. Çalıştırmadan önce: model `MKT_DAYS=10000`'de (filtre hiç hesaplanamaz, çekilir) A′ 2019H1 raporuyla birebir (73 / 73 işlem, bitiş sermayesi aynı).
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short ortalama R; filtrenin attığı işlemler (turtle'da olup bunda
  olmayan) ve eklenenler, sayı ve ortalama R (`_seri/EXP-066/bilgi66.py`, sha256 63a6775c883c).
- **Yürütme sırası:** nötr kontrolün A ve B'deki beş bloğu, filtreli turtle'ın A ve B'deki beş bloğu, her biri bir kez;
  nötr kontrolün A′ / C′ ile karşılaştırması; elle kontrol (eğriler dahil); oranlar ve karar; kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.
  - **Nötr kontrol:** 10 bloğun hepsinde işlemler ve bitiş sermayesi A′ ve C′ ile birebir (A 326 / 326, B 752 / 752).
    Model `MKT_DAYS=10000`'de (filtre hiç çalışmaz) A′ 2019H1'de birebir (73 / 73). Kurulum farkı yok.

  | Blok | Turtle: getiri / düşüş (rapor) | Filtreli: getiri / düşüş (rapor) | Filtreli ölçekli (günlük) |
  |---|---|---|---|
  | A 2018H1 | +%10,7 / %10,7 | +%8,5 / %12,1 | +%13,4 / %11,9 |
  | A 2018H2 | +%13,3 / %30,6 | +%5,8 / %32,5 | +%10,9 / %22,0 |
  | A 2019H1 | +%23,4 / %22,7 | +%31,2 / %16,6 | +%19,8 / %12,3 |
  | A 2019H2 | +%11,5 / %17,4 | +%13,0 / %18,2 | +%13,4 / %13,1 |
  | A 2020H1 | +%157,0 / %22,7 | +%108,3 / %21,4 | +%72,1 / %12,7 |
  | B 2020H2 | +%41,0 / %29,0 | +%39,5 / %29,2 | +%46,9 / %35,2 |
  | B 2021 | +%110,5 / %41,1 | +%109,9 / %46,6 | +%58,1 / %48,8 |
  | B 2022 | +%4,4 / %31,7 | −%8,6 / %31,7 | +%10,9 / %31,4 |
  | B 2023 | +%96,7 / %37,1 | +%39,9 / %39,7 | +%50,2 / %41,7 |
  | B 2024H1 | −%8,1 / %26,2 | −%16,4 / %28,6 | −%8,2 / %28,6 |

  - **Oranlar (karar; günlük çözünürlük, model eğrileri):** A ölçeksiz 0,0044 (turtle 0,0057; 0,78 kat), ölçekli
    **0,0054** (turtle 0,0071; **0,76 kat**). B ölçeksiz 0,0018 (turtle 0,0030; 0,60 kat), ölçekli **0,0018** (turtle
    0,0038; **0,48 kat**; günde %0,087, düşüş %48,8).
  - **Kriterler:** A 9/10 (K10 kaldı): "sağlam ama hedefin altında". B 6/10 (K4: 2022 ve 2024H1 eksi; K5: pozitif
    pencere %42,9; K9: 2021'de düşüş %46,6, 2023'te %39,7; K10): "Kaldı".
- **Önceden yazılan bilgi:**
  - Maliyet ×1,5 (rapor): A blokları +%8,3 / +%5,1 / +%30,5 / +%12,3 / +%107,3; B +%38,5 / +%107,6 / −%9,8 / +%37,5 /
    −%17,1.
  - İşlem sayısı A 305 (turtle 326), B 710 (752). Ortalama R A +0,55 (turtle +0,60), B +0,28 (+0,33). Long / short A
    +0,54 / +0,56 (turtle +0,68 / +0,53), B +0,40 / +0,09 (+0,52 / +0,06). Ortalama süre A 21,0 gün (20,4), B 18,1 (18,3).
  - Filtrenin attığı turtle işlemleri: A 111 (ort. R +1,13), B 407 (+0,25). Filtrelide olup turtle'da olmayanlar
    (açılan yerlere girenler): A 90 (+1,07), B 365 (+0,13).
- **Kontrol:** elle kontrol (`turtle_mkt`) 10 blokta işlemler ve bitiş sermayesi birebir (A 27 / 76 / 64 / 77 / 61, B 83 /
  178 / 180 / 164 / 105 işlem).
- **Gözlemler (karardan sonra, bilgi):**
  - Hipotezin dayanağı tutmadı: piyasanın tersine gelen kırılımlar ortalamadan kötü değil. A'da filtrenin attığı
    işlemler ortalamanın neredeyse iki katı (+1,13R; 2020H1'in büyük trendlerinin bir kısmı piyasa endeksinden önce
    başlıyor), B'de ortalamaya yakın (+0,25R). Yerlerine girenler B'de daha kötü (+0,13R).
  - Filtre pozisyonları piyasa yönüne topluyor; düşüş azalmıyor, B'de 2021 ve 2023'te artıyor. Oynaklık katmanı da
    kurtarmıyor (B ölçekli 0,48 kat).
  - Bu, EXP-032 (coinin kendi trend filtresi) ve EXP-041'le (yön sınırı) birlikte üçüncü yön filtresi: turtle'ın
    kırılımlarını yönüne göre süzmek değer katmıyor.
- **Karar ve gerekçe:** **Kaldı.** Ölçekli oran A'da 0,76, B'de 0,48 kat (eşik 1,2). Taban turtle (EXP-061 katmanıyla)
  kalıyor.
- **Dosyalar:** strateji `donchian_turtle_mkt.py` ve deney raporunun `--market-index` ayarı geri alındı (EXP-047'deki
  gibi; 402f16f'de duruyor), uçtan uca test eski hâline döndü. Modeldeki `turtle_mkt` kuralı duruyor. `_seri/EXP-066/`
  silindi.

### EXP-067 · Chandelier'li turtle ikinci kademe vadelilerde (kesit dışı tekrar), 2022-01 → 2024-06

- **Durum:** Tekrarlanmadı (chandelier'in ölçekli oranı turtle'ın 0,36 katı). Ayar çalıştırmadan önce sabitlendi,
  değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Soru:** EXP-063'te chandelier çıkışı B'de (vadeli, 2020-07 → 2024-06) ölçekli oranı 1,37 kat artırdı, A'da (spot
  2018-2020) 0,96 kattı. B gerçek işlem yapılacak piyasaya (vadeli) daha yakın. B'deki artış bu coin listesine özgü bir
  rastlantı mı, yoksa vadeli piyasada genel mi? Seride hiç kullanılmamış coinlerde aynı karşılaştırma bunu ayırır.
  - **Neden bu veri:** zamanın temiz verisi yok (2018-01 → 2024-06 kullanıldı; 2026 H2 holdout'u da bitti). Ama B'nin
    listeleri her blokta yalnız hacimce ilk 80'den seçildi; 81-160. sıradaki vadeliler serinin hiçbir deneyinde
    çalıştırılmadı. Dönemin piyasa yönü biliniyor (sızıntı), coinlerin kendi fiyat yolları değil. Yalnız 2022, 2023 ve
    2024H1: 2020H2'de 30, 2021'de 80 vadeli vardı, ikinci kademe yoktu.
  - Beklenti: chandelier'in turtle'a katı 0,9-1,4; ikinci kademe daha oynak ve daha az likit olduğu için turtle'ın
    kendisi zayıf olabilir. Kural tutsa bile bu bir paper önerisi değil, bilgi: chandelier'in B'deki kazancının genel
    olup olmadığı.
- **Veri:** `_seri/EXP-067/uni67.py` (sha256 4e6fba0c19f9; EXP-025'in `universe.py`'sinin kopyası, tek fark sıralar
  81-160 ve yalnız üç blok) → `universe67.json` (sha256 5d96903874f6). Seçim yalnız önceki ayın vadeli hacmi ve spot gün
  sayısıyla (fiyata bakılmadı): 2022'de 54 (81-138. sıralar; 4'ü spotsuz dışarıda), 2023'te 66 (8 dışarıda), 2024H1'de 74
  (6 dışarıda) vadeli; birinci kademeyle ortak coin yok.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez, `--show-holdout`, komşulukla, 10
  pozisyon, `4h`, pencere 150 mum, B'nin ayarları (`--price-source=futures --sizing=risk --risk-pct=1 --margin=isolated
  --leverage=2 --funding=historical --fee-bps=10 --slippage-bps=2 --capital=1000 --max-gap-hours=24 --variants=1
  --timeout-min=180`).
  - **Turtle:** `donchian_turtle_ls.py` 1.0 (değişmedi), komşuluk `entry_days`, `exit_days`, `stop_n`; `ayar_turtle.json`
    (sha256 92e707883f01).
  - **Chandelier:** `donchian_turtle_ch.py` (sha256 365378ae8be6; EXP-063'teki dosya, f68d612'den geri getirildi),
    komşuluk + `ch_n`; `ayar_ch.json` (sha256 ee2c7babece5).
- **Karar (önceden):** elle kontrol modelinin eğrileri (`EGRI`, maliyet ×1) → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla (katman ilk ~10 haftada w = 1).
  - Chandelier'in ölçekli oranı turtle'ınkinin en az 1,2 katıysa **"chandelier'in vadeli kazancı kesit dışında
    tekrarlandı"**; değilse **"tekrarlanmadı"**. İkisi de taban kuralını değiştirmez (A'da tutmadı); sonuç ileride
    vadeli için bir paper kararına bilgi olur.
  - Turtle'ın ölçekli oranı ≤ 0 ise karşılaştırma anlamsız: "ikinci kademede turtle çalışmıyor" yazılır.
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 c0e2469605b6): turtle (`futures 24 150 turtle`) ve chandelier
  (`futures 24 150 turtle_ch`) üç blokta; işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oranlar; blok blok getiri ve düşüş; işlem sayısı, ortalama R, long /
  short; maliyet ×1,5 (ikinci kademede 2 bps kayma iyimser); serinin kriterleri üç blokla (`kriterler.py`, sha256
  0247cb56a98d; `kriter_turtle.json` 7a57357c7569 ve `kriter_ch.json` 7508439cb003: `blocks` 3, `minPositiveBlocks` 2);
  birinci kademedeki (B'nin aynı üç bloğu) oranlarla yan yana.
- **Yürütme sırası:** turtle'ın üç bloğu, chandelier'in üç bloğu, her biri bir kez; elle kontrol (eğriler dahil); oranlar
  ve karar; bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.
  - Seçilen 54 / 66 / 74 vadeliden 5 / 3 / 3'ü motorda atlandı, çünkü vadeli API'si kaldırılmış kontratların mumlarını
    vermiyor (2022: ANT, LIT, NU, CVC, BTCST; 2023: SXP, CVX, CTK; 2024H1: SLP, SXP, LIT). Çalışan sembol sayısı 49 / 63 /
    71. Birinci kademede aynı bloklarda 3 / 2 / 0 kontrat atlanmıştı; hayatta kalma yanlılığı ikinci kademede daha büyük.

  | Blok | Turtle: getiri / düşüş (rapor) | Chandelier: getiri / düşüş (rapor) | Turtle ölçekli | Chandelier ölçekli |
  |---|---|---|---|---|
  | 2022 | +%5,2 / %22,6 | +%32,1 / %22,5 | +%17,1 / %27,2 | +%45,6 / %33,0 |
  | 2023 | +%205,9 / %37,6 | +%45,7 / %34,4 | +%228,3 / %27,1 | +%45,4 / %41,3 |
  | 2024H1 | +%59,4 / %31,2 | +%7,2 / %23,4 | +%103,5 / %16,1 | +%46,1 / %16,5 |

  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** turtle ölçeksiz 0,0050, ölçekli
    **0,0084** (günde %0,229, düşüş %27,2). Chandelier ölçeksiz 0,0025, ölçekli **0,0030** (günde %0,125, düşüş %41,3):
    turtle'ın **0,36 katı** (ölçeksiz 0,50 kat).
- **Önceden yazılan bilgi:**
  - Birinci kademe, aynı üç blok (B'nin beş bloklu eğrilerinden; katman orada 2020-07'den beri ısınmış): turtle ölçeksiz
    0,0020, ölçekli 0,0036; chandelier ölçeksiz 0,0022, ölçekli 0,0046 (orada turtle'ın 1,28 katı).
  - Maliyet ×1,5 (rapor): turtle +%4,0 / +%200,4 / +%58,3, ortalama R +0,53 (×1'de +0,54); chandelier +%30,2 / +%42,3 /
    +%6,2, ortalama R +0,17 (+0,18).
  - İşlemler: turtle 454 (long 266 ort. R +0,70, short 188 +0,32; ortalama süre 17,8 gün), chandelier 568 (long 361
    +0,09, short 207 +0,33; 13,8 gün).
  - Kriterler (üç blok): turtle 7/10 (K5: pozitif pencere %50; K9: 2023'te düşüş %37,6; K10), chandelier 8/10 (K8:
    `ch_n` 2,4 komşusu eksi, net −77 USDT, PF 0,97; K10). İkisi de "Kaldı".
- **Kontrol:** elle kontrol üç blokta işlemler ve bitiş sermayesi birebir (turtle 172 / 186 / 96, chandelier 204 / 241 /
  123 işlem).
- **Gözlemler (karardan sonra, bilgi):**
  - Chandelier'in B'deki kazancı başka coinlerde tekrarlanmadı. İkinci kademede turtle'ın büyük trendlerinden erken
    çıkıyor (2023'te turtle +%206, chandelier +%46). EXP-063'ün A sonucuyla aynı örüntü: chandelier büyük trendin
    kuyruğunu kesiyor, ancak trendlerin kısa olduğu dönemlerde kazandırıyor.
  - Beklenmedik: turtle'ın kendisi ikinci kademede birinci kademeden çok iyi (aynı üç blokta ölçekli 0,0084'e 0,0036,
    ölçeksiz 0,0050'ye 0,0020). Kâr yoğun: 2023'te en iyi 5 işlem net +1820 USDT (bloğun toplamı +2059); en iyi üç sembol
    (BLZ, IMX, ROSE) çıkınca toplam net +1377; en iyi blok (2023) çıkınca bileşik +%68. Veride olmayan 11 kaldırılmış
    kontrat ve ikinci kademe için iyimser olan 2 bps kayma bu farkı büyütüyor olabilir. Bu sonradan bir bulgu, önceden
    yazılmış ayrı bir testle bakılmalı.
- **Karar ve gerekçe:** **"Chandelier'in vadeli kazancı kesit dışında tekrarlanmadı"**: ölçekli oran turtle'ın 0,36 katı
  (eşik 1,2). Taban kural değişmiyor; chandelier için vadeli paper önerisi yok.
- **Dosyalar:** `donchian_turtle_ch.py` yeniden silindi (f68d612'de ve c8b91b7'de duruyor). `_seri/EXP-067/` (evren
  listesi, ayarlar, eğriler) ikinci kademe bulgusunun testinde kullanılacağı için duruyor.

### EXP-068 · Turtle'a zaman stopu (10 gün sonra kârda değilse çıkış), 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı, sınırda (ölçekli oran A'da 1,19, B'de 1,37 kat; eşik ikisinde de 1,2). Ayar çalıştırmadan önce
  sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** turtle'ın yerleri çoğu zaman dolu (adım başına ortalama 8,5-9 açık pozisyon, en fazla 10). 10 gün sonra hâlâ
  giriş fiyatının altında (short'ta üstünde) duran bir kırılım ne stopa ne 10 günlük ters kanala değmiş, yatay kalmış:
  trend başlamamış. Bu işlemler yer tutarken yeni kırılımlar giremiyor. Zaman stopu onları kapatıp yeri yeni kırılımlara
  açar. EXP-064'te B'de yerine girenler (+0,42R) atılanlardan (+0,29R) iyiydi, yer açmanın değeri var. Giriş filtrelerinin
  kazancı oynaklık katmanıyla kayboldu (EXP-064, 066); çıkış değişikliği olan chandelier B'de katmandan sonra da kaldı
  (EXP-063). Zaman stopu bir çıkış değişikliği ve oynak dönemde maruziyeti azaltmıyor (boşalan yer dolar).
  - Beklenti: işlem sayısı turtle'ın 1,1-1,3 katı; zaman stopuyla kapanan işlemler hepsinin %10-25'i; ölçekli oran
    turtle'ın 0,9-1,2 katı; geçme olasılığı ~%15. Hedefe yetmesi beklenmiyor.
  - **Sızıntı:** iki dönemin turtle sonuçları biliniyor; turtle işlemlerini süreye ya da 10. gündeki kâra göre hiç
    ayırmadım. 10 gün turtle'ın çıkış kanalıyla aynı; eşik 0 (giriş fiyatı); ayar aranmadı.
- **Strateji:** `python/strategies/donchian_turtle_ts.py` (sha256 239fe99969e1), boş `params` (20 / 10 / 20 / 2,0, `ts_days` 10,
  `ts_n` 0).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark pozisyondayken ikinci bir çıkış: pozisyon en az `ts_days` gündür
    açıksa (giriş mumunun açılışından bu mumun kapanışına) ve long'da kapanış ≤ giriş mumunun açılışı + `ts_n` × N (short'ta
    ≥ açılış − `ts_n` × N) ise kapanışta karar, sonraki açılışta çıkış. Kanal çıkışı önce bakılır, ilk stop aynen.
  - Motor stratejiye giriş zamanını vermiyor: strateji, önceki çağrıda pozisyon yokken bu çağrıda varsa girişi bu mumun
    açılışı sayar (portföy testinde her sembolün kendi modül örneği var).
  - Sahte mumlarla sınandı (8 seri, ara ara eksik mum ve mum içinde kapanan pozisyon): `ts_days` çok büyükken kararlar
    `donchian_turtle_ls`'le birebir; 10 günde pozisyondayken her karar ayrı kodla birebir (235 giriş, 22 zaman stopu).
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `ts_days` ±%20 (16 / 24, 8 / 12, 1,6 / 2,4, 8 / 12): 8 komşu.
- **Çalıştırma:** EXP-063'le aynı kurulum (A ve B'nin evrenleri ve ayarları aynı, piyasa endeksi yok). Ayar dosyaları
  `_seri/EXP-068/`: `ayar_A.json` (sha256 c8d091cbb989), `ayar_B.json` (8ab7563edfff).
  - Nötr kontrol yok: kurulum EXP-063 ve 064'tekiyle aynı, oradaki nötr kontroller 10 blokta birebir tuttu; strateji zaman
    stopu kapalıyken `donchian_turtle_ls`'le aynı kararı veriyor (sahte mumlar); elle kontrol girişleri kendi
    simülasyonuyla izliyor.
- **Karar (önceden):** EXP-063'teki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 b80e1c509532: `sides` both,
    `neighborCount` 8), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 92ecaff0019a; `turtle_ts` kuralı eklendi, ayrı kodla; diğer kurallar aynı;
  giriş mumunun açılışı pozisyonda tutuluyor): 10 blok (`spot 48 150 turtle_ts`, `futures 24 150 turtle_ts`); işlemler ve
  bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short ortalama R; zaman stopuyla kapanan işlem sayısı ve ortalama R
  (model); kısalan işlemlerin turtle'daki R'si; turtle'da olup bunda olmayan ve bunda olup turtle'da olmayan işlemler
  (A′ / C′ ile; `_seri/EXP-068/bilgi68.py`, sha256 bef7a52a403c).
- **Yürütme sırası:** A'nın beş bloğu, B'nin beş bloğu, her biri bir kez; elle kontrol (eğriler dahil); oranlar ve karar;
  kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.

  | Blok | Turtle: getiri / düşüş (rapor) | Zaman stoplu: getiri / düşüş (rapor) | Zaman stoplu ölçekli (günlük) |
  |---|---|---|---|
  | A 2018H1 | +%10,7 / %10,7 | +%11,9 / %9,7 | +%17,7 / %8,6 |
  | A 2018H2 | +%13,3 / %30,6 | +%21,3 / %28,8 | +%23,5 / %18,3 |
  | A 2019H1 | +%23,4 / %22,7 | +%48,2 / %18,5 | +%36,8 / %11,0 |
  | A 2019H2 | +%11,5 / %17,4 | +%28,3 / %14,2 | +%26,6 / %10,7 |
  | A 2020H1 | +%157,0 / %22,7 | +%96,5 / %21,2 | +%61,3 / %17,1 |
  | B 2020H2 | +%41,0 / %29,0 | +%72,9 / %24,7 | +%66,0 / %28,5 |
  | B 2021 | +%110,5 / %41,1 | +%209,8 / %30,8 | +%161,5 / %27,5 |
  | B 2022 | +%4,4 / %31,7 | +%17,6 / %26,4 | +%48,8 / %33,2 |
  | B 2023 | +%96,7 / %37,1 | +%167,0 / %40,2 | +%289,4 / %38,0 |
  | B 2024H1 | −%8,1 / %26,2 | −%31,9 / %39,6 | −%25,5 / %39,1 |

  - **Oranlar (karar; günlük çözünürlük, model eğrileri):** A ölçeksiz 0,0067 (turtle 0,0057; 1,18 kat), ölçekli
    **0,0084** (turtle 0,0071; **1,19 kat**; günde %0,154, düşüş %18,3). B ölçeksiz 0,0043 (turtle 0,0030; 1,46 kat),
    ölçekli **0,0052** (turtle 0,0038; **1,37 kat**; günde %0,202, düşüş %39,1).
  - **Kriterler:** A 9/10 (K10 kaldı): "sağlam ama hedefin altında". B 7/10 (K5: pozitif pencere %51,4; K9: 2023'te
    düşüş %40,2, 2024H1'de %39,6; K10): "Kaldı". Komşuların hepsi artı (`ts_days` 8: PF 1,22, 12: PF 1,15).
- **Önceden yazılan bilgi:**
  - Maliyet ×1,5 (rapor): A blokları +%11,7 / +%20,5 / +%47,2 / +%27,5 / +%95,3; B +%71,3 / +%206,2 / +%15,7 / +%161,2 /
    −%32,6.
  - İşlem sayısı A 357 (turtle 326), B 910 (752). Ortalama R A +0,62 (turtle +0,60), B +0,42 (+0,33). Long / short A
    +0,64 / +0,59 (turtle +0,68 / +0,53), B +0,68 / +0,05 (+0,52 / +0,06). Ortalama süre A 18,0 gün (20,4), B 14,8 (18,3).
  - Zaman stopuyla kapananlar (model): A 82 işlem (hepsinin %23'ü), ort. R −0,22; B 269 (%30), −0,20.
  - Kısalan işlemler (aynı giriş, daha erken çıkış): A 61, ort. R −0,25; turtle'da aynı işlemler +0,28 (7'si +1R'den
    büyük). B 171, −0,19; turtle'da −0,14 (16'sı +1R'den büyük).
  - Turtle'da olup zaman stoplu portföyde olmayanlar: A 55 (ort. R +0,48), B 185 (+0,42). Zaman stoplu portföyde olup
    turtle'da olmayanlar (boşalan yerlere girenler): A 86 (+0,95), B 343 (+0,65).
- **Kontrol:** elle kontrol (`turtle_ts`) 10 blokta işlemler ve bitiş sermayesi birebir (A 31 / 79 / 80 / 82 / 85, B 106 /
  214 / 221 / 225 / 144 işlem). Model kuralı çalıştırmadan önce bir kopyada yazıldı ve sha256'sı kayda geçti; kopya A′
  2019H1'de zaman stopu kapalıyken birebir (73 / 73); A'nın kontrolü bu kopyayla, B'ninki aynı içerikteki model dosyasıyla.
- **Gözlemler (karardan sonra, bilgi):**
  - Mekanizma hipotezdeki gibi çalışıyor: kesilen işlemler kendi başına küçük zarar (B'de turtle'da da zarardaydılar),
    kazanç boşalan yerlere giren yeni kırılımlardan geliyor. Turtle'ın yerleri dolu olduğu için ölü işlemi tutmanın
    bedeli, kaçırılan kırılımlar.
  - Serinin oynaklık katmanından sonra iki dönemde de iyileştiren ilk değişikliği: chandelier A'da 0,96, sıkışma filtresi
    B'de 1,00, piyasa filtresi ikisinde de 1'in altındaydı. Ama A'da eşiğin hemen altında (1,19) ve kural önceden
    yazıldığı gibi uygulanıyor.
  - Zayıf yanlar: A'nın büyük trend dönemi 2020H1'de (+%157 → +%97) ve B'nin 2024H1'inde (−%8 → −%32) kötüleşiyor; B'de
    düşüş azalmıyor (%39). Short'lar B'de hâlâ ~0R.
  - Hedefe uzak: ölçekli oran A 0,0084, B 0,0052; hedef ~0,014.
- **Karar ve gerekçe:** **Kaldı (sınırda).** Ölçekli oran A'da 1,19, B'de 1,37 kat; kural iki dönemde de 1,2 kat
  istiyordu. Taban turtle (EXP-061 katmanıyla) kalıyor. Zaman stoplu turtle'ın ileriye dönük paper'a alınması
  kullanıcının kararı; bu iki veri seti onu daha fazla ayıramaz (ayar değiştirip yeniden denemek veri madenciliği olur).
- **Dosyalar:** strateji `donchian_turtle_ts.py` olası bir paper için duruyordu, EXP-070'ten sonra silindi; modeldeki `turtle_ts` kuralı duruyor.
  `_seri/EXP-068/` silindi.

### EXP-069 · Turtle daha az likit vadelilerde mi daha iyi? (EXP-067'nin sonradan bulgusu), 2020-07 → 2024-06

- **Durum:** Kaldı: (a) 0,79 kat (eşik 1,2); (b) 1,56 kat, geçti ama tek başına yetmiyor. Ayar çalıştırmadan önce
  sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Soru:** EXP-067'de düz turtle, hacimce 81-160. sıradaki vadelilerde (ikinci kademe) 2022 → 2024H1'de birinci
  kademenin aynı bloklarından çok iyiydi: ölçekli oran 0,0084'e 0,0036. Bu sonradan bir bulgu ve iki zayıf yanı var:
  kâr birkaç işlemde yoğun, ve vadeli API'si kaldırılmış 11 kontratın mumlarını vermediği için onlar veride yoktu
  (birinci kademede 5). Gerçekse mekanizma makul: küçük coinlerin kendi hikâyesi (ortak piyasa hareketi dışında) daha
  büyük, trendleri daha uzun ve sert. Bu deney iki şeye bakar.
  - **(a) Hayatta kalma kontrolü:** ikinci ve birinci kademe aynı üç blokta (2022, 2023, 2024H1) spot fiyatlarıyla. Spot
    API'si kaldırılmış pariteleri de veriyor, listeler EXP-025 ve EXP-067'ninkiler (hepsinin spot paritesi var), yani
    kaldırılmış kontratlar veride. Fark hâlâ varsa hayatta kalma yanlılığı açıklamıyor.
  - **(b) Başka bir kesit:** B'nin beş bloğunda (2020-07 → 2024-06, vadeli fiyat, EXP-025 listeleri) listenin hacimce üst
    yarısı (2020H2'de 1-14, sonra ~1-40. sıralar) ile alt yarısı (~41-80) ayrı portföyler. Liste bölünmesi serinin hiçbir
    deneyinde kullanılmadı; 2020H2 ve 2021 ikinci kademenin olmadığı bloklar.
  - **Sızıntı:** EXP-067'nin ikinci kademe sonuçlarını (vadeli) biliyorum; (a) aynı coin ve dönemde, yalnız fiyat kaynağı
    ve veri kapsamı farklı, yani bağımsız bir kanıt değil, bir yanlılık kontrolü. (b)'de birinci kademenin toplam turtle
    sonuçlarını biliyorum, yarılara göre ayrımını bilmiyorum.
  - Beklenti: (a)'da fark küçülür ama kalır (oran 1,2-2 kat); (b)'de alt yarı biraz iyi (1,0-1,4 kat). Geçme olasılığı
    ~%25.
- **Kural ve kurulum:** düz turtle (`donchian_turtle_ls.py` 1.0, boş `params`), 4h, 10 pozisyon, pencere 150 mum,
  `--show-holdout`, her blok bir kez, komşuluk yalnız `stop_n` (zaman için; kriterlerde K8 iki komşuyla).
  - (a) `ayar_k1_spot.json` (sha256 d4724b364d5a; EXP-025 listeleri, yalnız 2022 / 2023 / 2024H1 blokları) ve
    `ayar_k2_spot.json` (cf19dc325148; `_seri/EXP-067/universe67.json`, sha256 5d96903874f6). Spot fiyatı ve A'nın
    maliyetleri (`--sizing=risk --risk-pct=1 --margin=isolated --leverage=2 --funding=fixed --funding-bps=1 --fee-bps=10
    --slippage-bps=2 --capital=1000 --variants=1 --timeout-min=180`), sembol yeniden kullanımı için
    `--max-gap-hours=24`.
  - (b) `_seri/EXP-069/uni69.py` (sha256 033c8344955c): EXP-025 listesinin her bloğu hacim sırasıyla ikiye, üst yarı
    ilk ⌈n/2⌉ sembol (`universe_ust.json`, 2f681848d505: 14 / 39 / 39 / 38 / 35 sembol), alt yarı kalanlar
    (`universe_alt.json`, 449d1891c27a: 14 / 38 / 39 / 37 / 34). B'nin ayarları (`--price-source=futures
    --funding=historical --max-gap-hours=24`, diğerleri aynı): `ayar_ust.json` (eb3fc392a260), `ayar_alt.json`
    (1d1a6e300309).
- **Karar (önceden):** elle kontrol modelinin eğrileri (`EGRI`, maliyet ×1) → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`, her portföy kendi serisi olarak (a'da üç blok, b'de beş blok); günlük çözünürlük,
  EXP-061 katmanıyla.
  - (a) geçer: ikinci kademe spot ölçekli oranı birinci kademe spotunkinin en az 1,2 katı.
  - (b) geçer: alt yarının ölçekli oranı üst yarınınkinin en az 1,2 katı ve alt yarının (ölçeksiz) blok getirisi beş
    bloğun en az üçünde üst yarınınkinden yüksek.
  - İkisi de geçerse **"daha az likit vadelilerde turtle daha iyi: destek var"**: ikinci kademe (ya da alt yarı) için
    ileriye dönük paper bir aday olur (kullanıcının kararı; A döneminde sınanamaz, 2018-2019'da spot USDT listesi 50'ye
    ulaşmıyor). Yalnız (a) geçerse "dönemine özgü, başka kesitte görünmüyor"; (a) kalırsa "EXP-067'deki fark hayatta
    kalma yanlılığı ya da şans".
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 92ecaff0019a): (a) `spot 24 150 turtle`, (b) `futures 24 150
  turtle`; 16 blokta işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oranlar; blok blok getiri ve düşüş; işlem sayısı, ortalama R, long /
  short; maliyet ×1,5; en iyi 5 işlemin ve en iyi 3 sembolün payı; (a)'da kaldırılmış kontratların sayısı ve katkısı,
  ikinci kademe spot ile EXP-067'nin vadeli sonucu yan yana; kriterler (`kriterler.py`, sha256 0247cb56a98d;
  `kriter3.json` 1d13a82ea575 ve `kriter5.json` 863f1ae2396a, `neighborCount` 2).
- **Yürütme sırası:** (a)'nın iki portföyü, (b)'nin iki portföyü, her blok bir kez; elle kontrol (eğriler dahil);
  oranlar ve karar; bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Hiçbir sembol atlanmadı (a); (b)'de vadeli API'si yüzünden blok başına 0-2.

  | Portföy / blok | Getiri / düşüş (rapor) | Ölçekli (günlük) |
  |---|---|---|
  | (a) 1. kademe spot 2022 / 2023 / 2024H1 | −%3,6 / %27,3; +%101,5 / %35,4; +%6,2 / %23,4 | +%5,5 / %25,5; +%108,9 / %29,8; +%12,7 / %21,6 |
  | (a) 2. kademe spot 2022 / 2023 / 2024H1 | −%14,9 / %29,2; +%44,8 / %48,3; +%29,4 / %25,5 | −%21,3 / %36,4; +%81,4 / %34,7; +%71,8 / %21,6 |
  | (b) üst yarı 2020H2 / 2021 / 2022 / 2023 / 2024H1 | +%35,3 / %28,5; +%58,2 / %43,8; −%4,3 / %28,4; +%165,4 / %37,8; −%11,5 / %30,3 | +%29,5 / %33,8; +%37,5 / %45,3; +%5,4 / %31,4; +%206,2 / %29,5; +%4,7 / %28,0 |
  | (b) alt yarı 2020H2 / 2021 / 2022 / 2023 / 2024H1 | +%34,7 / %24,3; +%226,5 / %33,4; +%2,3 / %30,1; +%102,2 / %31,8; +%3,3 / %26,2 | +%18,9 / %27,9; +%146,5 / %27,3; +%23,3 / %41,5; +%236,7 / %36,2; +%3,3 / %27,9 |

  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):**
    - (a) Birinci kademe spot ölçeksiz 0,0024, ölçekli **0,0034**; ikinci kademe spot ölçeksiz 0,0011, ölçekli **0,0027**:
      **0,79 kat** (eşik 1,2) → (a) kaldı.
    - (b) Üst yarı ölçeksiz 0,0025, ölçekli **0,0027**; alt yarı ölçeksiz 0,0051, ölçekli **0,0042**: **1,56 kat**; alt
      yarının blok getirisi 2021, 2022 ve 2024H1'de yüksek (5'in 3'ü) → (b) geçti.
- **Önceden yazılan bilgi:**
  - Kaldırılmış kontratlar (a): EXP-067'de veride olmayan 11 kontrat spot fiyatıyla veride; işlemleri 2022'de 15 (net −32
    USDT), 2023'te 6 (+53), 2024H1'de 1 (+48). İkinci kademe spot ile EXP-067'nin vadelisi yan yana: 2022 −%14,9 / +%5,2,
    2023 +%44,8 / +%205,9, 2024H1 +%29,4 / +%59,4. İşlemlerin yalnız %55-60'ı ortak (105 / 172, 103 / 186, 61 / 96); 2023'te
    ortak işlemlerin ortalama R'si spotta +0,16, vadelide +0,46 (BLZ vadelide +587, spotta +171 USDT; ROSE +313 / +7).
  - Maliyet ×1,5 (rapor): 1. kademe spot −%4,9 / +%98,2 / +%5,4; 2. kademe spot −%15,9 / +%42,0 / +%28,4; üst yarı +%34,3
    / +%56,5 / −%5,5 / +%161,2 / −%12,2; alt yarı +%33,9 / +%223,6 / +%1,0 / +%98,8 / +%2,6.
  - İşlemler: 1. kademe spot 432 (ort. R +0,25; long +0,17, short +0,34), 2. kademe spot 486 (+0,17; +0,12 / +0,24), üst
    yarı 669 (+0,34; +0,53 / +0,11), alt yarı 682 (+0,51; +0,80 / +0,11).
  - Yoğunluk: alt yarının 2021 kârının hepsi en iyi 5 işlemden (+2242 / +2265 USDT); 2. kademe spotta en iyi üç sembol
    (IMX, AR, BLZ) çıkınca toplam −18 USDT.
  - Kriterler: 1. kademe spot 6/10 (K5, K8: `stop_n` 1,6 komşusu eksi, K9, K10); 2. kademe spot 6/10 (K5, K7, K9: 2023'te
    %48,3, K10); üst yarı 6/10 (K4, K5, K9, K10); alt yarı **9/10** (yalnız K10): B'de K1-K9'u geçen ilk portföy.
- **Kontrol:** elle kontrol 16 bloğun 15'inde işlemler ve bitiş sermayesi birebir. İkinci kademe spot 2023'te 192 / 193:
  API3USDT long'un stopu modelde bir mum sonra (stop fiyatı 08:00 mumunun dibine, 1,181'e eşit; eşitlikte yuvarlama
  farkı); net kâr ve bitiş sermayesi aynı.
- **Gözlemler (karardan sonra, bilgi):**
  - EXP-067'deki ikinci kademe üstünlüğü fiyat kaynağı değişince kayboluyor. Kaldırılmış kontratlar bunu açıklamıyor
    (toplam +69 USDT); fark yol bağımlılığından: 10 yerlik portföyde farklı işlemler alınıyor ve birkaç büyük işlemin
    sonucu fiyat kaynağıyla değişiyor. Üç blokluk, birkaç işleme dayanan sonuçlar bu kadar kırılgan.
  - B listelerinin içinde alt yarı (hacimce ~41-80. sıra) açıkça iyi: ölçeksiz oran 0,0051 (üst yarı 0,0025; tüm liste C′
    0,0030), K1-K9'un hepsi geçiyor. Ama oynaklık katmanı alt yarının kazancını kısıyor (ölçekli 0,0042; katman çarpanı
    0,83) ve kâr birkaç işlemde yoğun.
  - Kanıt karışık: likidite etkisi B'nin yarılarında görünüyor, ikinci kademe spot sınamasında görünmüyor. Kural
    değişikliği için yetmez.
- **Karar ve gerekçe:** **Kaldı.** (a) 0,79 kat (eşik 1,2): önceden yazıldığı gibi "EXP-067'deki fark hayatta kalma
  yanlılığı ya da şans"; bilgiye göre hayatta kalma değil, şans ve fiyat kaynağına duyarlılık. (b) geçti, tek başına
  karar değiştirmiyor. Taban kural değişmiyor.
- **Dosyalar:** `_seri/EXP-069/` (listeler, ayarlar, eğriler) EXP-070'in spot kontrolü için duruyor; EXP-070 bitince
  silinecek.

### EXP-070 · Zaman stoplu turtle ikinci kademe vadelilerde (EXP-068'in kesit dışı tekrarı), 2022-01 → 2024-06

- **Durum:** Tekrarlanmadı (vadeli 0,57, spot 0,89 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Soru:** EXP-068'de zaman stopu ölçekli oranı A'da 1,19, B'de 1,37 kat artırdı (eşik 1,2; kaldı, sınırda). Kazanç
  zaman stopuyla boşalan yerlere giren kırılımlardan geliyordu. Bu A ve B'nin coinlerine özgü mü? EXP-067'deki chandelier
  sınamasıyla aynı yol: seride zaman stopuyla hiç çalıştırılmamış coinler, ikinci kademe vadeliler (hacimce 81-160. sıra).
  Turtle'ın kendisinin bu coinlerdeki sonuçları biliniyor (EXP-067 vadeli, EXP-069 spot), zaman stoplu hâli bilinmiyor.
  - İki fiyat kaynağı: vadeli (EXP-067'nin kurulumu; kaldırılmış 11 kontrat veride yok) ve spot (EXP-069 (a)'nın kurulumu;
    hepsi veride). EXP-069 ikinci kademenin turtle sonucunun fiyat kaynağına çok duyarlı olduğunu gösterdi (2023'te
    vadeli +%206, spot +%45), bu yüzden ikisi de.
  - Beklenti: iki kurulumda da 0,9-1,4 kat; geçme olasılığı ~%30.
- **Kural ve kurulum:** `donchian_turtle_ts.py` 1.0 (sha256 239fe99969e1, EXP-068'deki; boş `params`: 10 gün, eşik 0),
  4h, 10 pozisyon, pencere 150 mum, `--show-holdout`, her blok bir kez.
  - Vadeli: `_seri/EXP-070/ayar_vadeli.json` (sha256 01bb0c46a477): EXP-067'nin `ayar_turtle.json`'ı, strateji ve komşuluk
    (`entry_days`, `exit_days`, `stop_n`, `ts_days`) farklı. Kontrol EXP-067'nin turtle'ı (ölçekli oran 0,0084).
  - Spot: `ayar_spot.json` (56870ad6f207): EXP-069'un `ayar_k2_spot.json`'ı, strateji ve komşuluk (`stop_n`, `ts_days`)
    farklı. Kontrol EXP-069'un ikinci kademe spotu (oranı EXP-069'un kararında hesaplanıyor).
- **Karar (önceden):** elle kontrol modelinin eğrileri (`EGRI`, maliyet ×1) → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`, üç bloklu seri; günlük çözünürlük, EXP-061 katmanıyla. Kontrollerin eğrileri kendi
  deneylerinden.
  - Bir kurulum geçer: zaman stoplunun ölçekli oranı kontrolünkünün en az 1,2 katı (kontrolün oranı ≤ 0 ise zaman
    stoplunun oranı > 0).
  - İkisi de geçerse **"zaman stopunun kazancı kesit dışında tekrarlandı"** (EXP-068'in paper adaylığını güçlendirir,
    karar kullanıcının); değilse **"tekrarlanmadı"**. Taban kural ikisinde de değişmez.
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 92ecaff0019a): `futures 24 150 turtle_ts` ve `spot 24 150
  turtle_ts`, altı blok; işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oranlar; blok blok getiri ve düşüş; işlem sayısı, ortalama R; zaman
  stopuyla kapanan işlem sayısı ve ortalama R; maliyet ×1,5; kriterler (`kriterler.py`, sha256 0247cb56a98d;
  `kriter_vadeli.json` 9962a0487e3c, `kriter_spot.json` ba512d5b97ec; üç blok).
- **Yürütme sırası:** vadeli ve spot, her blok bir kez; elle kontrol (eğriler dahil); oranlar ve karar; bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.

  | Blok | Turtle vadeli (EXP-067) | Zaman stoplu vadeli | Turtle spot (EXP-069) | Zaman stoplu spot |
  |---|---|---|---|---|
  | 2022 | +%5,2 / %22,6 | −%17,3 / %32,4 | −%14,9 / %29,2 | −%18,5 / %31,3 |
  | 2023 | +%205,9 / %37,6 | +%181,0 / %37,7 | +%44,8 / %48,3 | +%28,6 / %44,4 |
  | 2024H1 | +%59,4 / %31,2 | +%34,2 / %33,2 | +%29,4 / %25,5 | +%19,5 / %32,4 |

  (getiri / düşüş, rapor). Zaman stoplunun ölçekli blokları (günlük): vadeli −%19,0 / %35,9, +%237,9 / %27,3, +%69,8 /
  %19,5; spot −%19,2 / %34,3, +%68,0 / %32,8, +%56,3 / %23,2.
  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** vadeli ölçeksiz 0,0034 (turtle 0,0050;
    0,69 kat), ölçekli **0,0048** (turtle 0,0084; **0,57 kat**). Spot ölçeksiz 0,0006 (turtle 0,0011; 0,53 kat), ölçekli
    **0,0024** (turtle 0,0027; **0,89 kat**).
- **Önceden yazılan bilgi:**
  - İşlemler: vadeli 575 (turtle 454), ort. R +0,32 (turtle +0,54); long / short +0,41 / +0,20 (+0,70 / +0,32). Spot 590
    (486), +0,09 (+0,17); −0,00 / +0,21 (+0,12 / +0,24).
  - Zaman stopuyla kapananlar (model): vadeli 154 (%27), ort. R −0,21; spot 151 (%26), −0,24.
  - Maliyet ×1,5 (rapor): vadeli −%18,5 / +%174,7 / +%32,9; spot −%19,6 / +%25,6 / +%18,5.
  - Kriterler (üç blok): vadeli 6/10 (K5, K8: `entry_days` 24 komşusu −18 USDT, K9, K10), spot 2/10.
- **Kontrol:** elle kontrol birebir: vadeli 211 / 238 / 126 işlem; spot 221 / 247 / 122, 2023'te 246 / 247 (EXP-069'daki
  API3USDT stop eşitliği, aynı işlem: stop modelde bir mum sonra, net ve bitiş sermayesi aynı).
- **Gözlemler (karardan sonra, bilgi):**
  - Zaman stopu ikinci kademede iki fiyat kaynağında da her blokta turtle'dan kötü. A ve B'deki kazanç o coin
    listelerine özgü görünüyor.
  - Chandelier (EXP-067) de ikinci kademede tekrarlanmamıştı. B'de iyi görünen iki çıkış değişikliği de başka coinlerde
    tutmadı: tek bir coin listesinde ölçülen kazanç kırılgan, turtle'ın 10 günlük kanal çıkışı kalıyor.
- **Karar ve gerekçe:** **"Tekrarlanmadı"**: vadeli 0,57, spot 0,89 kat (ikisinde de eşik 1,2). EXP-068'in paper
  adaylığı zayıfladı. Taban kural değişmiyor.
- **Dosyalar:** strateji `donchian_turtle_ts.py` silindi (73d60ca'da duruyor); modeldeki `turtle_ts` kuralı duruyor.
  `_seri/EXP-067/`, `_seri/EXP-069/` ve `_seri/EXP-070/` silindi.

### EXP-071 · Turtle'a az likit öncelik (yer azken hacmi düşük kırılım önce), 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 1,12, B 0,76 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-069'da B listelerinin hacimce alt yarısı üst yarıdan iyiydi (ölçekli 1,56 kat; ölçeksiz 2 kat). Az
  likit coinlerin kendi hikâyesi daha büyük, trendleri daha uzun. Turtle'ın yerleri çoğu zaman dolu; aynı mumda yerden
  fazla kırılım gelince bugün sembol adına göre (alfabe) seçiliyor. Hacmi düşük olanı önce almak portföyü listeden
  çıkarmadan alt yarıya kaydırır.
  - **Sızıntı:** B'de alt yarının üstünlüğünü biliyorum (EXP-069); B bu hipotez için bağımsız değil. A'nın listesi
    (spot, ilk 50) hiç bölünmedi; A bu boyutta temiz ama turtle'ın A sonuçları biliniyor. EXP-069'un ikinci kademe spot
    sınamasında likidite etkisi görünmedi (0,79 kat); kanıt karışık.
  - Beklenti: B'de 1,0-1,3, A'da 0,9-1,2 kat; geçme olasılığı ~%15.
- **Strateji:** `python/strategies/donchian_turtle_liq.py` (sha256 db3301d9f438), boş `params` (20 / 10 / 20 / 2,0,
  `liq_days` 20).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark giriş sinyaline puan: quality = 10⁹ / QV, QV son `liq_days`
    günün mumlarının (sinyal mumu dahil) kapanış × hacim toplamı. `set_meta(quality=...)` ile verilir; portföy
    `--score=quality` ile aynı mumdaki adayları buna göre sıralar (eşitlikte sembol adı). Yer bol iken işlemler turtle'la
    aynı.
  - Sahte mumlarla sınandı (8 seri): kararlar ve stoplar `donchian_turtle_ls`'le birebir; 109 girişin hepsinde puan ayrı
    kodla aynı.
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `liq_days` ±%20 (16 / 24, 8 / 12, 1,6 / 2,4, 16 / 24): 8 komşu. 24 gün
    = 144 mum, 150 mumluk pencereye sığıyor.
- **Çalıştırma:** A ve B'nin evrenleri ve ayarları EXP-063'teki gibi, ek olarak `--score=quality`. `_seri/EXP-071/`:
  `ayar_A.json` (sha256 e9e3af959465), `ayar_B.json` (02e2c46d9290). Nötr kontrol yok: aynı kurulum EXP-063 / 064 / 066'da
  birebir tuttu; `--score=quality` EXP-034'te kullanıldı.
- **Karar (önceden):** EXP-068'deki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 b80e1c509532: `sides` both,
    `neighborCount` 8), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py` (sha256 0dea105b06dd; `turtle_liq` kuralı eklendi: puan ayrı kodla, adaylar
  puana göre, eşitlikte ada göre; diğer kurallar aynı): 10 blok (`spot 48 150 turtle_liq`, `futures 24 150 turtle_liq`);
  işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short; turtle'da olup bunda olmayan ve bunda olup turtle'da olmayan
  işlemler (A′ / C′ ile; `_seri/EXP-071/bilgi71.py`, sha256 958ba4f01838).
- **Yürütme sırası:** A'nın beş bloğu, B'nin beş bloğu, her biri bir kez; elle kontrol (eğriler dahil); oranlar ve karar;
  kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.

  | Blok | Turtle (A′ / C′) | Az likit öncelikli |
  |---|---|---|
  | 2018H1 | +%10,7 / %10,7 | +%10,7 / %10,7 |
  | 2018H2 | +%13,3 / %30,6 | +%13,1 / %30,3 |
  | 2019H1 | +%23,4 / %22,7 | +%29,2 / %21,8 |
  | 2019H2 | +%11,5 / %17,4 | +%28,1 / %10,2 |
  | 2020H1 | +%157,0 / %22,7 | +%143,0 / %23,2 |
  | 2020H2 | +%41,0 / %29,0 | +%51,1 / %29,3 |
  | 2021 | +%110,5 / %41,1 | +%93,3 / %45,0 |
  | 2022 | +%4,4 / %31,7 | −%4,0 / %30,7 |
  | 2023 | +%96,7 / %37,1 | +%76,3 / %36,5 |
  | 2024H1 | −%8,1 / %26,2 | −%5,2 / %26,7 |

  (getiri / düşüş, rapor). Ölçekli bloklar (günlük): A +%15,9 / %10,6, +%19,3 / %19,4, +%23,9 / %12,0, +%22,8 / %7,3,
  +%91,7 / %15,4; B +%46,2 / %36,8, +%56,0 / %38,7, −%1,2 / %42,3, +%136,7 / %33,4, +%7,6 / %26,5.
  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** A ölçeksiz 0,0062 (turtle 0,0057; 1,10
    kat), ölçekli **0,0079** (0,0071; **1,12 kat**; günde %0,153, düşüş %19,4). B ölçeksiz 0,0024 (0,0030; 0,82 kat),
    ölçekli **0,0028** (0,0038; **0,76 kat**; günde %0,121, düşüş %42,3).
- **Önceden yazılan bilgi:**
  - İşlemler: A 326 (turtle 326), ort. R +0,64 (+0,60); long / short +0,71 / +0,57 (+0,68 / +0,53). B 761 (752), +0,30
    (+0,33); +0,49 / +0,03 (+0,52 / +0,06).
  - Turtle'da olup bunda olmayan / bunda olup turtle'da olmayan: A 86 (+0,40R) / 86 (+0,54R); B 304 (+0,00R) / 313
    (−0,06R).
  - Maliyet ×1,5 (rapor): A +%10,6 / +%12,3 / +%28,4 / +%27,4 / +%141,8; B +%49,9 / +%91,2 / −%5,4 / +%73,0 / −%5,9.
  - Kriterler: A 9/10 (yalnız K10), B 6/10 (K4: 3 blok artı, K5: pencerelerin %46'sı, K9: 2021'de düşüş %45, K10).
- **Kontrol:** elle kontrol 10 blokta birebir (A 28 / 78 / 72 / 75 / 73, B 89 / 195 / 192 / 181 / 104 işlem).
- **Gözlemler (karardan sonra, bilgi):**
  - Bulgunun geldiği B'de öncelik zarar verdi: yer azken az likit olanı almak daha kötü işlemler seçti. EXP-069'da B'nin
    alt yarısının üstünlüğü bir seçim kuralına dönüşmüyor; listelerin bileşiminden (hangi coinlerin o dönemde var
    olduğu) gelmiş olmalı.
  - A'daki iyileşme küçük ve iki blokta (2019H1, 2019H2). EXP-034'teki momentum önceliği de iki dönemde oranı
    düşürmüştü: yer azken seçim kuralı turtle'ı belirgin değiştirmiyor.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 1,12, B 0,76 kat (eşik ikisinde 1,2). Taban kural değişmiyor.
- **Dosyalar:** strateji `donchian_turtle_liq.py` silindi (95ae543'te duruyor); modeldeki `turtle_liq` kuralı duruyor.
  `_seri/EXP-071/` silindi.

### EXP-072 · Turtle'a kapanışta tetiklenen stop, 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 0,80, B 1,30 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Kriptoda 4h mumlarda likidasyon dalgalarıyla gelen uzun fitiller sık. Turtle'ın 2N stopu mum içinde
  dokunuşla tetikleniyor: fitil stopun ötesine gidip mum stopun berisinde kapanınca pozisyon trend sürerken kapanıyor.
  Stop yalnız mum kapanışı stopun ötesindeyse tetiklenirse (çıkış o kapanıştan) bu erken çıkışlar kalkar. Bedeli: gerçek
  kırılmalarda kayıp 1R'yi aşar (kapanışa kadar süren hareket, boşluk).
  - Seride stop mekaniği hiç değiştirilmedi (EXP-063 ve 068 ek çıkış ekledi, stopa dokunmadı).
  - **Sızıntı:** A ve B serinin taban verisi; turtle'ın sonuçları ve dönemin yönü biliniyor. Fitil / kapanış ayrımı
    yönden bağımsız, ama veri temiz değil.
  - Beklenti: ölçekli oran turtle'ın 0,9-1,3 katı; stop sayısı azalır, stop çıkışlarının ortalama R'si −1'in altına
    iner (−1,1 / −1,3). Geçme olasılığı ~%15.
- **Kural:** `python/strategies/donchian_turtle_ls.py` 1.0 (sha256 92ce583abfc7, değişmedi), `params`
  `{"stop_trigger_mode": "close"}`: motorun var olan seçeneği (`execution_core`), rapor `execution.stop_trigger_mode`
  alanına yazar.
  - Long'da mum kapanışı ≤ stop ise o mumun kapanışından çıkış (kayma ile); short'ta tersi. Açılışta boşluk stopu yok
    (kapanış beklenir). Likidasyon (izole, 2 kat) mum içinde ve önce.
  - Giriş, 10 günlük kanal çıkışı, stop seviyesi (sinyal kapanışı ∓ 2N, taşınmaz) ve büyüklük (girişten 2N stopa göre %1
    risk) aynen.
  - Komşuluk `entry_days`, `exit_days`, `stop_n` ±%20: 6 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez, `--show-holdout`, 10 pozisyon, `4h`,
  pencere 150 mum; A ve B'nin evrenleri ve ayarları EXP-063'teki gibi. `_seri/EXP-072/`: `ayar_A.json` (sha256
  88dbfcc734df), `ayar_B.json` (168e8ab449d1). Kontrol A′ (EXP-038) ve C′ (EXP-037), yeniden çalıştırılmaz.
- **Karar (önceden):** EXP-068'deki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 181f9bf8d4b0: `sides` both,
    `neighborCount` 6), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye `STOP_TRIGGER=close` eklenir (yama sonrası sha256 4b666ca18ad7; mod
  raporun `execution` alanıyla aynı değilse model durur; diğer kurallar aynı): 10 blok (`spot 48 150 turtle`,
  `futures 24 150 turtle`); işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short; stop çıkışı sayısı, ortalama ve en kötü R'si, −1,5R'den
  kötüler, likidasyonlar; turtle'da stopla kapanan ortak işlemlerin kapanış stopundaki sonucu (A′ / C′ ile;
  `_seri/EXP-072/bilgi72.py`, sha256 db1ac8ba0ed0).
- **Yürütme sırası:** A'nın beş bloğu, B'nin beş bloğu, her biri bir kez; elle kontrol (eğriler dahil); oranlar ve karar;
  kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.

  | Blok | Turtle (A′ / C′) | Kapanış stoplu |
  |---|---|---|
  | 2018H1 | +%10,7 / %10,7 | +%10,6 / %10,7 |
  | 2018H2 | +%13,3 / %30,6 | +%16,2 / %28,3 |
  | 2019H1 | +%23,4 / %22,7 | +%20,6 / %22,7 |
  | 2019H2 | +%11,5 / %17,4 | +%3,2 / %19,8 |
  | 2020H1 | +%157,0 / %22,7 | +%135,0 / %23,1 |
  | 2020H2 | +%41,0 / %29,0 | +%53,0 / %27,1 |
  | 2021 | +%110,5 / %41,1 | +%125,8 / %40,5 |
  | 2022 | +%4,4 / %31,7 | +%10,4 / %31,5 |
  | 2023 | +%96,7 / %37,1 | +%142,0 / %34,4 |
  | 2024H1 | −%8,1 / %26,2 | −%6,1 / %27,4 |

  (getiri / düşüş, rapor). Ölçekli bloklar (günlük): A +%15,9 / %10,6, +%14,8 / %19,1, +%16,8 / %11,8, −%3,6 / %20,5,
  +%90,7 / %16,7; B +%51,9 / %31,9, +%102,3 / %32,3, +%45,2 / %25,0, +%163,7 / %34,9, +%0,5 / %26,0.
  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** A ölçeksiz 0,0056 (turtle 0,0057; 0,98
    kat), ölçekli **0,0056** (0,0071; **0,80 kat**; günde %0,115, düşüş %20,5). B ölçeksiz 0,0038 (0,0030; 1,29 kat),
    ölçekli **0,0049** (0,0038; **1,30 kat**; günde %0,170, düşüş %34,9).
- **Önceden yazılan bilgi:**
  - İşlemler: A 322 (turtle 326), ort. R +0,54 (+0,60); long / short +0,53 / +0,55 (+0,68 / +0,53). B 688 (752), +0,45
    (+0,33); +0,69 / +0,09 (+0,52 / +0,06).
  - Stop çıkışları: A 84 (turtle 113), ort. R −1,15 (−1,02), en kötü −2,20, −1,5R'den kötü 2 (0); likidasyon 2 (0). B
    187 (293), −1,16 (−1,03), en kötü −2,02, −1,5R'den kötü 9 (2); likidasyon 8 (1).
  - Turtle'da stopla kapanan ortak işlemler: A 102, turtle'da −1,02R, kapanış stopuyla −1,10R (76'sı yine stopla); B
    194, −1,04R ve −0,99R (142'si yine stopla).
  - Maliyet ×1,5 (rapor): A +%10,5 / +%15,4 / +%19,9 / +%2,6 / +%133,9; B +%51,9 / +%123,6 / +%9,1 / +%137,8 / −%6,7.
  - Kriterler: A 8/10 (K5: pencerelerin %55'i, K10), B 7/10 (K5: %51, K9: 2021'de düşüş %40,5, K10).
- **Kontrol:** elle kontrol 10 blokta birebir (A 28 / 76 / 70 / 83 / 65, B 79 / 182 / 171 / 161 / 95 işlem); raporlarda
  `execution.stop_trigger_mode` `close`.
- **Gözlemler (karardan sonra, bilgi):**
  - Fitil korumasının kendisi iki dönemde de kazanç değil: turtle'da stopla kapanan ortak işlemlerin üçte ikisi
    kapanış stopuyla da kapanıyor, ortalama R neredeyse aynı (A daha kötü). B'deki kazanç kurtarılan işlemlerden değil,
    işlem akışının değişmesinden (daha az stop, daha az ve daha uzun işlem, long'lar +0,52 → +0,69R).
  - B dört değişiklikte ~1,3 kat gösterdi (hacim teyidi 1,38 ölçeksiz, chandelier 1,37, zaman stopu 1,37, kapanış stopu 1,30), A
    hiçbirinde. Ya vadeli piyasa gerçekten farklı, ya da C′'nin oranı kendi dağılımının alt ucunda ve birçok küçük
    değişiklik onu rastlantıyla geçiyor. İkinci kademe tekrarları (EXP-067, 070) ikinci açıklamayı destekliyor.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 0,80, B 1,30 kat (eşik ikisinde 1,2). Taban kural değişmiyor.
- **Dosyalar:** strateji değişmedi; modeldeki `STOP_TRIGGER` seçeneği duruyor. `_seri/EXP-072/` silindi.

### EXP-073 · Turtle'a geri çekilmede giriş, 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 1,11, B 0,52 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Turtle kırılım mumunun kapanışında giriyor. Kapanış seviyeden uzaksa (güçlü mum) giriş pahalı: stop
  kapanıştan 2N, ama seviyeye dönüş sık ve kovalanan hareketin bir kısmı geri veriliyor. Kapanış seviyeye yakınken
  girmek ve uzaksa seviyeye dönüşü beklemek aynı trendi daha iyi fiyattan, seviyeye göre konmuş stopla alır. Bedeli:
  geri dönmeden kaçan kırılımlar (trend takibinin en büyük kazançları bunlar olabilir).
  - Dolaylı kanıt: EXP-034'te yer azken 20 günde en çok gideni seçmek oranı iki dönemde de düşürdü (uzamış hareket
    kötü); kanıt zayıf.
  - **Sızıntı:** A ve B serinin taban verisi; turtle'ın sonuçları ve dönemin yönü biliniyor. Seride giriş fiyatı / geri
    çekilme hiç denenmedi.
  - Beklenti: ölçekli oran turtle'ın 0,8-1,3 katı; geçme olasılığı ~%10-15.
- **Strateji:** `python/strategies/donchian_turtle_pb.py` (sha256 05eaa032e7d2), boş `params` (20 / 10 / 20 gün,
  `stop_n` 2,0, `pb_days` 3, `pb_n` 0,5).
  - Kırılım (k mumu): kapanış, k'dan önceki 20 günün en yükseğini (long) / en düşüğünü (short) aşar; seviye L o değer,
    N_k k mumundaki turtle N'i.
  - Pozisyon yokken son `pb_days` günün mumlarında (sinyal mumu dahil) en son kırılım alınır. Long'da stop
    S = L − (`stop_n` − `pb_n`) × N_k = L − 1,5 N_k. Giriş: sinyal kapanışı L ± 0,5 N_k bandında ve k'dan sonraki
    mumların (sinyal dahil) hiçbirinin dibi S'ye dokunmamış. Short'ta tersi.
  - Kırılım mumu bantta kapandıysa giriş hemen (turtle'la aynı an, stop ≤ 2N); uzakta kapandıysa en fazla 3 gün banda
    dönüş beklenir, dönmezse işlem yok. Stopa dokunan kırılım bir daha alınmaz.
  - Çıkış (10 günlük ters kanal) ve büyüklük (girişten stopa göre %1 risk) turtle'la aynı.
  - Sahte mumlarla sınandı (6 seri × 3 ayar): kararlar ve stoplar ayrı yazılmış kodla birebir (539 giriş, 316'sı
    kırılım mumunda); 200 ve 260 mumluk pencerede kararlar aynı.
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `pb_days`, `pb_n` ±%20 (16 / 24, 8 / 12, 1,6 / 2,4, 2 / 4, 0,4 /
    0,6): 10 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez, `--show-holdout`, 10 pozisyon, `4h`; A ve
  B'nin evrenleri ve ayarları EXP-063'teki gibi. Pencere 200 mum (24 günlük komşu ve 3 günlük bekleme 150'ye
  sığmıyor; turtle'ın sonucu pencereden bağımsız, yalnız yeni listelenen coinler 50 mum geç başlar). `_seri/EXP-073/`:
  `ayar_A.json` (sha256 89b47203a397), `ayar_B.json` (43c3bbe2782a). Kontrol A′ (EXP-038) ve C′ (EXP-037).
- **Karar (önceden):** EXP-068'deki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 a3ca070987a9: `sides` both,
    `neighborCount` 10), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı
    değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye `turtle_pb` kuralı eklenir (yama sonrası sha256 8ab45cc1b612; diğer
  kurallar aynı): 10 blok (`spot 48 200 turtle_pb`, `futures 24 200 turtle_pb`); işlemler ve bitiş sermayesi birebir
  olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short, stop sayısı; turtle'la aynı anda girilenler, sonra girilenler
  ve turtle'da olup 3 gün içinde karşılığı olmayanlar (A′ / C′ ile; `_seri/EXP-073/bilgi73.py`, sha256 7f4e0e6a1a84).
- **Yürütme sırası:** A'nın beş bloğu, B'nin beş bloğu, her biri bir kez; elle kontrol (eğriler dahil); oranlar ve karar;
  kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez (A'nın 2018H2 ve 2019H2 blokları ağ hatasıyla, rapor ve kayıt satırı
  yazılmadan durdu ve yeniden çalıştırıldı; bu, önceden yazılan kuralın kapsamında).

  | Blok | Turtle (A′ / C′) | Geri çekilmede giriş |
  |---|---|---|
  | 2018H1 | +%10,7 / %10,7 | +%13,7 / %11,8 |
  | 2018H2 | +%13,3 / %30,6 | +%14,6 / %31,9 |
  | 2019H1 | +%23,4 / %22,7 | +%38,4 / %24,1 |
  | 2019H2 | +%11,5 / %17,4 | +%26,8 / %17,9 |
  | 2020H1 | +%157,0 / %22,7 | +%147,6 / %24,9 |
  | 2020H2 | +%41,0 / %29,0 | +%63,3 / %26,1 |
  | 2021 | +%110,5 / %41,1 | +%94,3 / %34,0 |
  | 2022 | +%4,4 / %31,7 | −%18,3 / %43,4 |
  | 2023 | +%96,7 / %37,1 | +%91,5 / %32,7 |
  | 2024H1 | −%8,1 / %26,2 | −%29,3 / %40,9 |

  (getiri / düşüş, rapor). Ölçekli bloklar (günlük): A +%19,2 / %11,7, +%22,2 / %21,5, +%32,4 / %12,3, +%22,4 / %16,8,
  +%97,3 / %13,6; B +%78,2 / %29,1, +%69,2 / %36,5, −%7,0 / %50,5, +%74,6 / %46,1, −%14,3 / %34,0.
  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** A ölçeksiz 0,0062 (turtle 0,0057; 1,09
    kat), ölçekli **0,0078** (0,0071; **1,11 kat**; günde %0,169, düşüş %21,5). B ölçeksiz 0,0020 (0,0030; 0,68 kat),
    ölçekli **0,0020** (0,0038; **0,52 kat**; günde %0,099, düşüş %50,5).
- **Önceden yazılan bilgi:**
  - İşlemler: A 345 (turtle 326), ort. R +0,67 (+0,60); long / short +0,70 / +0,64 (+0,68 / +0,53); stop 146 (113);
    süre 19,2 gün (20,4). B 847 (752), +0,24 (+0,33); +0,37 / +0,07 (+0,52 / +0,06); stop 408 (293); 16,4 gün (18,3).
  - Turtle'la aynı anda girilen / sonra girilen: A 171 (+0,51R) / 174 (+0,84R); B 243 (+0,23R) / 604 (+0,25R). Turtle'da
    olup 3 gün içinde karşılığı olmayan (kaçan kırılımlar): A 101 (turtle'da +0,78R), B 384 (+0,34R).
  - Maliyet ×1,5 (rapor): A +%13,5 / +%13,7 / +%37,3 / +%25,7 / +%145,8; B +%61,7 / +%91,7 / −%20,0 / +%86,8 / −%30,2.
  - Kriterler: A 9/10 (yalnız K10), B 6/10 (K4: 3 blok artı, K5: pencerelerin %49'u, K9: 2022'de %43,4 ve 2024H1'de
    %40,9 düşüş, K10).
- **Kontrol:** elle kontrol 10 blokta birebir (A 28 / 79 / 78 / 83 / 77, B 94 / 208 / 222 / 195 / 128 işlem).
- **Gözlemler (karardan sonra, bilgi):**
  - A'da mekanizma beklendiği gibi çalıştı: geri çekilmede girilen işlemler hemen girilenlerden 0,33R iyi, kaçan
    kırılımların bedeli (+0,78R) bununla karşılandı.
  - B'de (vadeli 2020-2024) seviyeye dönen fiyat çoğu zaman seviyeyi geçip devam etti: seviyenin 1,5N ötesindeki stop
    %40 daha sık vuruldu. Geri çekilmede alım vadeli dönemde kırılımın başarısızlığına alım oldu.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 1,11, B 0,52 kat (eşik ikisinde 1,2). Taban kural değişmiyor.
- **Dosyalar:** strateji `donchian_turtle_pb.py` silindi (04d37a3'te duruyor); modeldeki `turtle_pb` kuralı duruyor.
  `_seri/EXP-073/` silindi.

### EXP-074 · Turtle'a hafta sonu filtresi, 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 0,91, B 0,77 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Hafta sonu kriptoda hacim ve derinlik düşük (kurumsal masalar, CME ve fiat girişleri kapalı). İnce
  defterde kanal kırılımı küçük akışla oluşur ve hafta başında geri alınma ihtimali yüksek. Hafta sonu mumundaki
  kırılımı atlamak sahte kırılımları azaltır; yer azken boşalan yer hafta içi kırılımlara kalır.
  - Seride takvim hiç denenmedi. Yakın kanıt: EXP-039'un hacim teyidi A'da 0,74, B'de 1,38 kattı (ölçeksiz); hacim
    düşük kırılımı atmak tek başına iki dönemde tutmadı, bu yüzden beklenti düşük.
  - **Sızıntı:** A ve B serinin taban verisi; turtle'ın sonuçları biliniyor, hafta gününe göre bölünmüş hâli hiç
    hesaplanmadı.
  - Beklenti: ölçekli oran turtle'ın 0,9-1,2 katı; geçme olasılığı ~%10.
- **Strateji:** `python/strategies/donchian_turtle_wk.py` (sha256 5d8ec4870cbe), boş `params` (20 / 10 / 20 gün, 2,0).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark: sinyal mumunun açılışı (UTC) cumartesi ya da pazar ise giriş
    sinyali verilmez. Pozisyondayken karar her gün aynı. Hafta sonu kırılımı sonraki bir hafta içi mumunda kapanış yine
    kanalın ötesindeyse alınır.
  - Sahte mumlarla sınandı (8 seri): aynı durumla turtle'la 22 625 kararda aynı, 175 hafta sonu girişi atlandı.
  - Komşuluk `entry_days`, `exit_days`, `stop_n` ±%20: 6 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatasıyla rapor yazılmadan duran
  blok yeniden çalıştırılır), `--show-holdout`, 10 pozisyon, `4h`, pencere 150 mum; A ve B'nin evrenleri ve ayarları
  EXP-063'teki gibi. `_seri/EXP-074/`: `ayar_A.json` (sha256 2433254c13a0), `ayar_B.json` (a476ffe57266). Kontrol A′
  (EXP-038) ve C′ (EXP-037).
- **Karar (önceden):** EXP-068'deki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 181f9bf8d4b0: `sides` both,
    `neighborCount` 6), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı
    değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye `turtle_wk` kuralı eklenir (hafta günü ayrı kodla, `datetime` ile; yama
  sonrası sha256 aaf77313a649; diğer kurallar aynı): 10 blok (`spot 48 150 turtle_wk`, `futures 24 150 turtle_wk`);
  işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short; turtle'ın hafta sonu ve hafta içi sinyalli işlemlerinin
  ortalama R'si; atılan ve eklenen işlemler (A′ / C′ ile; `_seri/EXP-074/bilgi74.py`, sha256 242bfba63b1d).
- **Yürütme sırası:** EXP-073'ün motor çalışmaları bittikten sonra A'nın beş, B'nin beş bloğu, her biri bir kez; elle
  kontrol (eğriler dahil); oranlar ve karar; kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.

  | Blok | Turtle (A′ / C′) | Hafta içi girişli |
  |---|---|---|
  | 2018H1 | +%10,7 / %10,7 | +%10,6 / %10,7 |
  | 2018H2 | +%13,3 / %30,6 | +%15,9 / %28,9 |
  | 2019H1 | +%23,4 / %22,7 | +%38,7 / %18,8 |
  | 2019H2 | +%11,5 / %17,4 | +%5,7 / %19,1 |
  | 2020H1 | +%157,0 / %22,7 | +%116,0 / %21,5 |
  | 2020H2 | +%41,0 / %29,0 | +%33,4 / %27,5 |
  | 2021 | +%110,5 / %41,1 | +%131,9 / %40,1 |
  | 2022 | +%4,4 / %31,7 | −%9,6 / %29,5 |
  | 2023 | +%96,7 / %37,1 | +%82,1 / %33,8 |
  | 2024H1 | −%8,1 / %26,2 | −%21,8 / %30,1 |

  (getiri / düşüş, rapor). Ölçekli bloklar (günlük): A +%16,0 / %10,6, +%19,7 / %19,5, +%31,5 / %12,3, −%0,2 / %18,7,
  +%72,0 / %12,7; B +%37,2 / %31,2, +%90,0 / %33,0, −%4,2 / %37,4, +%140,2 / %34,1, −%18,9 / %30,7.
  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** A ölçeksiz 0,0055 (turtle 0,0057; 0,98
    kat), ölçekli **0,0064** (0,0071; **0,91 kat**; günde %0,125, düşüş %19,5). B ölçeksiz 0,0025 (0,0030; 0,86 kat),
    ölçekli **0,0029** (0,0038; **0,77 kat**; günde %0,109, düşüş %37,4).
- **Önceden yazılan bilgi:**
  - İşlemler: A 307 (turtle 326), ort. R +0,61 (+0,60); long / short +0,63 / +0,58 (+0,68 / +0,53). B 730 (752), +0,30
    (+0,33); +0,46 / +0,07 (+0,52 / +0,06).
  - Turtle'ın hafta sonu sinyalli işlemleri: A 59 (ort. +0,48R; hafta içi 267, +0,63R), B 155 (−0,02R; hafta içi 597,
    +0,42R).
  - Turtle'da olup bunda olmayan / bunda olup turtle'da olmayan: A 83 (+0,90R) / 64 (+1,02R); B 268 (+0,11R) / 246
    (−0,02R).
  - Maliyet ×1,5 (rapor): A +%10,4 / +%15,2 / +%38,0 / +%5,0 / +%115,0; B +%32,3 / +%129,5 / −%10,8 / +%78,7 / −%22,4.
  - Kriterler: A 9/10 (yalnız K10), B 6/10 (K4: 3 blok artı, K5: pencerelerin %49'u, K9: 2021'de düşüş %40,1, K10).
- **Kontrol:** elle kontrol 10 blokta birebir (A 28 / 74 / 65 / 81 / 59, B 87 / 177 / 184 / 175 / 107 işlem). Model
  yamalı dosyanın aynı içerikli kopyasından çalıştı (sha256 aaf77313a649; EXP-076'nın modelleri gerçek dosyayı okurken).
- **Gözlemler (karardan sonra, bilgi):**
  - Mekanizmanın ilk yarısı doğru: hafta sonu kırılımları turtle'da açıkça kötü, B'de ortalaması sıfır (155 işlem).
  - İkinci yarısı tutmadı: yerler (B'de adım başına ~9,5 / 10 pozisyon) hemen başka kırılımlarla doluyor ve onlar da
    ~0R. Yerlerin hep dolu olduğu portföyde kötü işlemi atmak, yerine gelen işlem daha iyi değilse oranı artırmıyor;
    turtle'ın B'deki "sıradaki" işlemi ortalamada sıfıra yakın. Seçim kuralları (EXP-034, 071) ve filtreler (EXP-039,
    064, 066, 074) bu yüzden zayıf kalıyor olabilir.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 0,91, B 0,77 kat (eşik ikisinde 1,2). Taban kural değişmiyor.
- **Dosyalar:** strateji `donchian_turtle_wk.py` silindi (8a3bb8b'de duruyor); modeldeki `turtle_wk` kuralı duruyor.
  `_seri/EXP-074/` silindi.

### EXP-075 · Turtle'a short'ta hızlı çıkış (5 günlük kanal), 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 0,68, B 0,98 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Kriptoda düşüşler yükselişlerden hızlı ve kısa: çöküşü sert tepki yükselişleri izliyor (short
  pozisyonların kapanması, dipten alım). Turtle short'u 10 günlük kanalın kırılmasıyla kapatıyor; tepki geldiğinde
  çöküşün kazancının büyük kısmı geri veriliyor. Short'u 5 günlük kanalla kapatmak bu kazancı daha erken kilitler;
  long'lar (yavaş trendler) aynen kalır.
  - **Sızıntı:** turtle'ın short'larının B'de neredeyse sıfır (+0,06R; long +0,52R), A'da long'larla aynı (+0,53R)
    olduğunu biliyorum (EXP-071 / 072 bilgisi); hipotez B'deki zayıflıktan esinlendi, A bu açıdan daha bağımsız.
  - Beklenti: B'de short'lar iyileşir (ortalama R artar, süre kısalır), A'da short'ların büyük trendleri kısalabilir;
    ölçekli oran 0,9-1,2 kat; geçme olasılığı ~%10.
- **Strateji:** `python/strategies/donchian_turtle_sx.py` (sha256 11cae87e3a07), boş `params` (20 / 10 / 20 gün, 2,0,
  `short_exit_days` 5).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark short pozisyonun çıkışı: kapanış önceki `short_exit_days`
    günün (sinyal mumu hariç) en yükseğini aşarsa çıkış. Long çıkışı 10 gün.
  - Sahte mumlarla sınandı (8 seri): aynı durumla short dışındaki 14 928 kararda turtle'la aynı; short'tayken kararlar
    ayrı kodla birebir (54 mumda turtle'dan önce çıkış).
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `short_exit_days` ±%20 (… 4 / 6): 8 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatasıyla rapor yazılmadan duran
  blok yeniden çalıştırılır), `--show-holdout`, 10 pozisyon, `4h`, pencere 150 mum; A ve B'nin evrenleri ve ayarları
  EXP-063'teki gibi. `_seri/EXP-075/`: `ayar_A.json` (sha256 bf540809ef09), `ayar_B.json` (e73e7aeaf977). Kontrol A′
  (EXP-038) ve C′ (EXP-037).
- **Karar (önceden):** EXP-068'deki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 b4c305322ce4: `sides` both,
    `neighborCount` 8), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı
    değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye `turtle_sx` kuralı eklenir (EXP-074'ün `turtle_wk` yamasından sonra;
  iki yama sonrası sha256 0dd6e60ad1ca; diğer kurallar aynı): 10 blok (`spot 48 150 turtle_sx`, `futures 24 150
  turtle_sx`); işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; long ve short ayrı: işlem sayısı, ortalama R, ortalama süre, short'ların toplam R'si (A′ / C′ ile;
  `_seri/EXP-075/bilgi75.py`, sha256 34deb921486f).
- **Yürütme sırası:** EXP-074'ün motor çalışmaları bittikten sonra A'nın beş, B'nin beş bloğu, her biri bir kez; elle
  kontrol (eğriler dahil); oranlar ve karar; kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.

  | Blok | Turtle (A′ / C′) | Short'ta hızlı çıkış |
  |---|---|---|
  | 2018H1 | +%10,7 / %10,7 | +%5,1 / %11,2 |
  | 2018H2 | +%13,3 / %30,6 | +%18,5 / %29,6 |
  | 2019H1 | +%23,4 / %22,7 | +%54,7 / %19,6 |
  | 2019H2 | +%11,5 / %17,4 | −%11,1 / %23,9 |
  | 2020H1 | +%157,0 / %22,7 | +%107,4 / %21,2 |
  | 2020H2 | +%41,0 / %29,0 | +%46,2 / %35,7 |
  | 2021 | +%110,5 / %41,1 | +%126,1 / %40,3 |
  | 2022 | +%4,4 / %31,7 | −%15,1 / %32,8 |
  | 2023 | +%96,7 / %37,1 | +%211,4 / %38,6 |
  | 2024H1 | −%8,1 / %26,2 | −%17,0 / %38,0 |

  (getiri / düşüş, rapor). Ölçekli bloklar (günlük): A +%10,1 / %11,0, +%21,7 / %18,9, +%43,1 / %19,1, −%14,2 / %24,3,
  +%74,4 / %10,8; B +%29,3 / %43,3, +%89,4 / %36,3, −%11,9 / %41,4, +%396,8 / %38,8, −%3,2 / %36,5.
  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** A ölçeksiz 0,0051 (turtle 0,0057; 0,90
    kat), ölçekli **0,0048** (0,0071; **0,68 kat**; günde %0,116, düşüş %24,3). B ölçeksiz 0,0035 (0,0030; 1,18 kat),
    ölçekli **0,0037** (0,0038; **0,98 kat**; günde %0,161, düşüş %43,3).
- **Önceden yazılan bilgi:**
  - A: 393 işlem (turtle 326), ort. R +0,44 (+0,60). Long 182, +0,47, 18,3 gün (162, +0,68, 19,2 gün); short 211, +0,42,
    12,8 gün (164, +0,53, 21,5 gün); short toplamı +87,5R (+87,0R).
  - B: 909 işlem (752), +0,36 (+0,33). Long 485, +0,67, 17,5 gün (444, +0,52, 17,0 gün); short 424, −0,01, 10,1 gün
    (308, +0,06, 20,1 gün); short toplamı −3,7R (+17,9R).
  - Maliyet ×1,5 (rapor): A +%4,9 / +%17,6 / +%53,8 / −%12,0 / +%106,1; B +%44,8 / +%123,5 / −%16,5 / +%204,7 / −%17,8.
  - Kriterler: A 9/10 (yalnız K10), B 5/10 (K4: 3 blok artı, K5: pencerelerin %51'i, K6: short net −180 USDT, K9: dört
    blokta düşüş > %35, K10).
- **Kontrol:** elle kontrol 10 blokta birebir (A 36 / 81 / 73 / 123 / 80, B 107 / 217 / 239 / 213 / 133 işlem). Model
  yamalı dosyanın aynı içerikli kopyasından çalıştı (sha256 0dd6e60ad1ca).
- **Gözlemler (karardan sonra, bilgi):**
  - Hızlı çıkış short'ları yarı yarıya kısalttı ama B'de short'ların kenarı yok (−0,01R): sorun çıkışın yavaşlığı değil,
    short kırılımların kendisi. A'da short'ların toplamı aynı kaldı (+87,5R / +87,0R), sayı arttı, ortalama düştü.
  - B'deki ölçeksiz 1,18 kat short'tan değil long'dan: short'lar erken kapanınca boşalan yerlere long'lar giriyor (444 →
    485, ort. R +0,52 → +0,67), kazancın çoğu 2023'te (+%211). Katman sonrası kalmıyor (0,98 kat).
  - A'da 2020H1'in büyük düşüş trendinden (Mart 2020) erken çıkış en büyük kayıp.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 0,68, B 0,98 kat (eşik ikisinde 1,2). Taban kural değişmiyor.
- **Dosyalar:** strateji `donchian_turtle_sx.py` silindi (2290447'de duruyor); modeldeki `turtle_sx` kuralı duruyor.
  `_seri/EXP-075/` silindi.

### EXP-076 · Üç hızlı turtle'a oynaklık katmanı, 4h, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 1,13, B 1,33 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-036'da üç hızın (10/5, 20/10, 55/20) eşit sermayeli birleşimi ölçeksiz oranı A'da 1,21, B'de 1,09
  kat yaptı; o zaman oynaklık katmanı (EXP-061) yoktu. Katman turtle'ın oranını A'da 1,25, B'de 1,27 kat artırdı ve
  taban ölçekli turtle oldu. İki kazanç farklı kaynaktan: birleşim farklı işlemlerle çeşitlendiriyor, katman zamanla
  maruziyeti ayarlıyor. Katman birleşik eğriye uygulanırsa ikisi üst üste biner mi?
  - **Sızıntı:** EXP-036'nın ölçeksiz sonuçlarını biliyorum (hızlar arası korelasyon, blok sonuçları). Ölçekli
    birleşim hiç hesaplanmadı. EXP-036'nın raporları rapor aracının blok sonu düzeltmesinden önceydi; hızlı ve yavaş
    hız bugünkü araçla yeniden çalışır (A′ / C′ ile aynı kurulum).
  - Beklenti: ölçekli birleşim turtle'ın 1,0-1,25 katı (katman çeşitlenmenin bir kısmını zaten alıyor olabilir); geçme
    olasılığı ~%15.
- **Alt portföyler:** `python/strategies/donchian_turtle_ls.py` 1.0 (sha256 92ce583abfc7, değişmedi); her biri 1000
  sermaye, 10 pozisyon, işlem başına %1 risk.
  - Hızlı: `entry_days` 10, `exit_days` 5, pencere 150 mum. `_seri/EXP-076/ayar_hA.json` (sha256 c5d4ffd66f7b),
    `ayar_hB.json` (fd9256bbf66b).
  - Orta: turtle 20/10; yeni çalışmaz. A′'nün (EXP-038) ve C′'nün (EXP-037) model eğrileri: `_seri/EXP-061/turtleA_*.json`
    ve `_seri/EXP-060/turtle_*.json` (vol61 ile EXP-061'in taban oranlarını birebir veriyor: A 0,0057 / 0,0071, B 0,0030 /
    0,0038).
  - Yavaş: `entry_days` 55, `exit_days` 20, pencere 400 mum (66 günlük komşu sığsın; yeni listelenen coin ~67 gün
    bekler). `ayar_yA.json` (sha256 ee3610db76c6), `ayar_yB.json` (339be0d8dc4b).
  - Komşuluk `entry_days`, `exit_days`, `stop_n` ±%20; A ve B'nin evrenleri ve ayarları EXP-063'teki gibi.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatasıyla rapor yazılmadan duran
  blok yeniden çalıştırılır), `--show-holdout`; hızlı A, hızlı B, yavaş A, yavaş B.
- **Birleşim ve karar (önceden):**
  - Elle kontrol modeli (`_seri/portfoy_modeli.py`, `turtle` kuralı; `ENTRY_DAYS` / `EXIT_DAYS` ortam değişkenleriyle,
    `spot 48` / `futures 24`, pencere 150 / 400) hızlı ve yavaşın eğrilerini üretir; işlemler ve bitiş sermayesi
    raporla birebir olmalı.
  - `_seri/EXP-076/birlesim76.py` (sha256 ff9eec9ad747): her blokta üç alt eğrinin ortalaması (her blok başında eşit
    sermaye, EXP-036 ve `kombine.py` gibi). `_seri/EXP-061/vol61.py` (sha256 1b7f534b2193) `egri` ve `olc`: günlük
    çözünürlük, EXP-061 katmanı birleşik günlük getirilere.
  - Birleşimin ölçekli oranı A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni taban: üç
    hızlı ölçekli turtle"**; değilse "Kaldı".
- **Bilgi (karar değil, önceden yazıldı):** birleşimin ölçeksiz oranı; hızlı ve yavaşın kendi ölçeksiz / ölçekli
  oranları; alt portföylerin günlük getiri korelasyonları (`bilgi76.py`, sha256 658adc3e604c); blok blok birleşik
  getiri ve düşüş.
- **Yürütme sırası:** EXP-075'in motor çalışmaları bittikten sonra hızlı A, hızlı B, yavaş A, yavaş B, her blok bir kez;
  elle kontrol (eğriler dahil); birleşim, oranlar ve karar; bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez; birleşim günlük seri üzerinde (her blok başında üç alt portföye eşit
  sermaye).

  | Blok | Ölçekli turtle (EXP-061) | Birleşim ölçeksiz | Birleşim ölçekli |
  |---|---|---|---|
  | 2018H1 | +%15,9 / %10,6 | +%7,2 / %7,5 | +%10,2 / %7,5 |
  | 2018H2 | +%19,6 / %19,5 | +%29,3 / %20,6 | +%23,7 / %14,2 |
  | 2019H1 | +%19,9 / %11,9 | +%36,1 / %17,2 | +%27,8 / %12,8 |
  | 2019H2 | +%4,9 / %17,0 | +%2,2 / %15,2 | +%3,8 / %11,0 |
  | 2020H1 | +%101,7 / %13,3 | +%85,5 / %18,6 | +%54,3 / %13,3 |
  | 2020H2 | +%39,3 / %35,7 | +%49,7 / %30,5 | +%48,5 / %36,9 |
  | 2021 | +%63,5 / %35,2 | +%235,9 / %42,4 | +%361,7 / %26,8 |
  | 2022 | +%35,8 / %27,3 | −%7,2 / %28,5 | −%4,7 / %36,2 |
  | 2023 | +%123,9 / %37,0 | +%96,6 / %35,0 | +%170,5 / %39,1 |
  | 2024H1 | +%8,7 / %23,7 | −%16,5 / %29,1 | −%2,8 / %31,4 |

  (getiri / düşüş, günlük seri).
  - **Oranlar (karar):** A ölçeksiz 0,0068 (turtle 0,0057; 1,20 kat), ölçekli **0,0080** (0,0071; **1,13 kat**; günde
    %0,113, düşüş %14,2). B ölçeksiz 0,0033 (0,0030; 1,11 kat), ölçekli **0,0050** (0,0038; **1,33 kat**; günde %0,196,
    düşüş %39,1).
- **Önceden yazılan bilgi:**
  - Alt portföylerin kendi oranları (ölçeksiz / ölçekli): hızlı A 0,0045 / 0,0041, yavaş A 0,0055 / 0,0044; hızlı B
    0,0028 / 0,0024, yavaş B 0,0030 / 0,0045 (orta, yani turtle: A 0,0057 / 0,0071, B 0,0030 / 0,0038).
  - Günlük getiri korelasyonu: A hızlı-orta 0,83, hızlı-yavaş 0,71, orta-yavaş 0,81; B 0,74 / 0,47 / 0,62.
  - Katmanın w'si birleşimde: A ortalama 0,77 (alt sınırda haftaların %31'i), B 1,29 (üst sınırda %24).
- **Kontrol:** elle kontrol 20 blokta birebir (hızlı A 48 / 124 / 113 / 167 / 139, hızlı B 155 / 306 / 352 / 308 / 183,
  yavaş A 16 / 25 / 40 / 50 / 53, yavaş B 54 / 92 / 112 / 117 / 73 işlem). Hızlı A 2018H2 ilk denemede Windows çökme
  koduyla (3221226505) rapor yazmadan durdu, yeniden çalıştı; kayıtta tek satır.
- **Gözlemler (karardan sonra, bilgi):**
  - B'de iki kazanç üst üste biniyor (1,11 × ~1,2 ≈ 1,33): yavaş turtle B'de katmanla en çok kazanan alt portföy
    (0,0030 → 0,0045) ve hızlarla korelasyonu düşük (0,47). Kazancın çoğu 2021'den (+%362 / %26,8).
  - A'da katman birleşimin w'sini sık sık alt sınıra çekiyor (%31): çeşitlenme oynaklığı zaten düşürdüğü için katmanın
    ek kazancı küçük (1,20 → 1,13 kat oranla, mutlak 0,0068 → 0,0080).
  - Hızlı turtle iki dönemde de en zayıf alt portföy ve katman ona zarar veriyor (0,91 / 0,86 kat).
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 1,13, B 1,33 kat (eşik ikisinde 1,2). Taban ölçekli tek hız turtle kalıyor.
- **Dosyalar:** `_seri/EXP-076/` (ayarlar, `birlesim76.py`, `bilgi76.py`, `model76.sh`, eğriler) silindi. `_seri/` git'te tutulmuyor (`data/` yok sayılıyor); ayarlar
  ve betikler yalnız ön kayıttaki (e91ae03) tanım ve sha256'larıyla belgeli. Raporlar `data/experiments/EXP_076_*`.

### EXP-077 · Turtle'a portföy çöküş çıkışı, 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 0,97, B 0,33 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Kriptoda çöküşler bütün coinlerde aynı anda oluyor. Turtle'ın pozisyonları trend boyunca büyük açık kâr
  biriktiriyor; çöküşte her pozisyon kendi 10 günlük kanalı kırılana kadar kâr geri veriyor ve hepsi birlikte veriyor.
  Getiri / düşüş oranının paydası bu ilişkili geri vermeden geliyor. Portföyün kendisi kısa sürede sert düşünce
  hepsini kapatmak ilişkiyi bir kerede keser. Bedeli: tepkiyle devam eden trendlerden erken çıkış (yeniden giriş yeni
  kırılım ister).
  - Seride portföy düzeyinde çıkış hiç denenmedi: EXP-040 düşüşte yalnız yeni işlemin riskini küçültüyordu, EXP-041
    aynı yöndeki pozisyon sayısını sınırlıyordu, EXP-061 haftalık maruziyeti ayarlıyor (açık pozisyonlara dokunmuyor).
  - Eşik önceden seçildi, bu verilerde ayarlanmadı: 10 pozisyon × %1 risk için 3 günde %10, açık kârın büyük kısmının
    birlikte geri verildiği bir çöküş. Komşuluk strateji parametrelerinde; eşiğin kendisi değişmiyor.
  - **Sızıntı:** A ve B serinin taban verisi; dönemin büyük çöküşlerini (2018 başı, 2020-03, 2021-05, 2022) biliyorum.
    Turtle eğrilerinin düşüşlerinin hızına bakmadım.
  - Beklenti: ölçekli oran turtle'ın 0,9-1,3 katı; geçme olasılığı ~%15.
- **Kural:** `python/strategies/donchian_turtle_ls.py` 1.0 (sha256 92ce583abfc7, değişmedi) + yeni motor seçeneği:
  - `python/workers/portfolio_core.py` (sha256 afffb4bac6b6): `crash_exit_pct`, `crash_exit_days` (yalnız backtest).
    Her adımın sonunda (seçim ve mark'tan sonra) mark, son 3 günün adım mark'larının (bu adım dahil) en yükseğinin %10
    ya da daha çok altındaysa bütün açık pozisyonlara sonraki açılışta kapanış (sebep `crash_exit`); aynı adımda kabul
    edilmiş yeni girişler kalır; referans bu adımın mark'ına sıfırlanır.
  - Rapor: `scripts/experiment_report.cjs` (sha256 721520cddd98) `--crash-exit-pct`, `--crash-exit-days`;
    `scripts/lib/experiment_report.cjs` (df0370eb09f0) ayarı çekirdeğe ve rapora yazar; çalıştırma kaydının parmak izine
    girer. Testler: `tests/experimentReport.test.ts` 45/45 (ayar doğrulaması; gerçek worker'la tetik, `crash_exit`
    sebebi, rapor = doğrudan `portfolio_backtest`).
  - Seçenek verilmezse motor eskisiyle aynı (sayaç listesine `crash_exits` eklendi).
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatasıyla rapor yazılmadan duran
  blok yeniden çalıştırılır), `--show-holdout`, komşuluk `entry_days`, `exit_days`, `stop_n`, 10 pozisyon, `4h`, pencere
  150 mum; A ve B'nin evrenleri ve ayarları EXP-063'teki gibi, ek olarak `--crash-exit-pct=10 --crash-exit-days=3`.
  `_seri/EXP-077/`: `ayar_A.json` (sha256 f68da9444338), `ayar_B.json` (766d0be8f683). Kontrol A′ (EXP-038) ve C′
  (EXP-037).
- **Karar (önceden):** EXP-068'deki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 181f9bf8d4b0), A ve B'de ayrı
    ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye `CRASH_PCT` / `CRASH_DAYS` eklenir (ayrı kodla; raporun ayarıyla aynı
  değilse model durur; EXP-074 / 075 yamalarından sonra sha256 4fe6fd5d9007): 10 blok (`spot 48 150 turtle`,
  `futures 24 150 turtle`); işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri, düşüş, tetik sayısı; işlem sayısı, ortalama R, long / short; çöküşle kapanan işlemlerin ortalama R'si ve
  turtle'daki karşılıklarınınki (A′ / C′ ile; `_seri/EXP-077/bilgi77.py`, sha256 ac773cb3b065).
- **Yürütme sırası:** EXP-076'nın motor çalışmaları bittikten sonra A'nın beş, B'nin beş bloğu, her biri bir kez; elle
  kontrol (eğriler dahil); oranlar ve karar; kriterler, bilgi. Kaldıysa motor seçeneği geri alınır (EXP-066'daki gibi).
- **Sonuç:** maliyet ×1, her blok bir kez.

  | Blok | Turtle (A′ / C′) | Çöküş çıkışlı | Tetik / kapanan |
  |---|---|---|---|
  | 2018H1 | +%10,7 / %10,7 | +%10,7 / %10,7 | 0 / 0 |
  | 2018H2 | +%13,3 / %30,6 | +%13,3 / %30,6 | 0 / 0 |
  | 2019H1 | +%23,4 / %22,7 | +%22,5 / %20,7 | 3 / 27 |
  | 2019H2 | +%11,5 / %17,4 | +%11,5 / %17,4 | 0 / 0 |
  | 2020H1 | +%157,0 / %22,7 | +%160,8 / %13,2 | 2 / 17 |
  | 2020H2 | +%41,0 / %29,0 | +%36,8 / %25,8 | 2 / 17 |
  | 2021 | +%110,5 / %41,1 | +%2,2 / %52,5 | 6 / 48 |
  | 2022 | +%4,4 / %31,7 | +%36,7 / %18,7 | 2 / 19 |
  | 2023 | +%96,7 / %37,1 | +%80,1 / %37,4 | 6 / 45 |
  | 2024H1 | −%8,1 / %26,2 | −%20,2 / %32,8 | 1 / 9 |

  (getiri / düşüş, rapor). Ölçekli bloklar (günlük): A +%15,9 / %10,6, +%19,6 / %19,5, +%16,3 / %13,9, +%4,7 / %16,3,
  +%100,9 / %9,2; B +%43,9 / %28,1, −%35,2 / %65,6, +%58,6 / %26,8, +%134,2 / %32,4, −%6,6 / %28,3.
  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** A ölçeksiz 0,0057 (turtle 0,0057; 1,00
    kat), ölçekli **0,0068** (0,0071; **0,97 kat**; günde %0,134, düşüş %19,5). B ölçeksiz 0,0014 (0,0030; 0,46 kat),
    ölçekli **0,0012** (0,0038; **0,33 kat**; günde %0,081, düşüş %65,6).
- **Önceden yazılan bilgi:**
  - A: 360 işlem (turtle 326), ort. R +0,53 (+0,60); long / short +0,53 / +0,54 (+0,68 / +0,53); ort. süre 17,4 gün
    (20,4). B: 877 (752), +0,18 (+0,33); +0,26 / +0,05 (+0,52 / +0,06); 15,3 gün (18,3).
  - Çöküşle kapananlar: A 44 işlem, ort. +2,76R; 31'inin turtle'daki karşılığı çıkışta +2,77R, turtle'da +3,31R. B 138,
    +2,33R; 92'si çıkışta +2,12R, turtle'da +3,41R.
  - Maliyet ×1,5 (rapor): A +%10,6 / +%12,5 / +%21,5 / +%10,7 / +%159,1; B +%35,5 / +%0,7 / +%35,0 / +%76,1 / −%20,9.
  - Kriterler: A 9/10 (yalnız K10), B 6/10 (K5: pencerelerin %49'u, K8: `entry_days` 16 komşusu net −74, K9: 2021'de
    düşüş %52,5, 2023'te %37,4, K10).
- **Kontrol:** elle kontrol 10 blokta birebir (A 28 / 78 / 88 / 83 / 83, B 104 / 258 / 180 / 222 / 113 işlem).
  Model tetiği A'da 0 / 0 / 3 / 0 / 2, B'de 2 / 6 / 2 / 6 / 1 sayıyor; B 2023'ün altıncısı bloğun son adımında, o
  pozisyonlar blok sonu kapanışıyla kapandı (raporda da).
  Model yamalı dosyanın aynı içerikli kopyasından çalıştı (sha256 4fe6fd5d9007). İlk model çalıştırması betikteki bir
  yazım hatasıyla (grep satırı) çıktı vermeden durdu; betik düzeltilip model yeniden çalıştı (motor raporları aynı).
- **Gözlemler (karardan sonra, bilgi):**
  - Çöküşte kapanan pozisyonlar kârlıydı ve trendleri çoğunlukla sürdü: turtle'da aynı işlemler ortalama ~1R daha fazla
    kazandı. Yeniden giriş yeni kırılım istediği için portföy toparlanmayı kaçırıyor; 2021'deki altı tetik (Mayıs çöküşü
    ve sonrası) yılın kârını sildi, ardından girilenler yeni dalgalanmada stop oldu.
  - 2022'de (sürekli düşüş) ve A'nın 2020H1'inde (Mart çöküşü) işe yaradı: tek seferlik, kalıcı çöküşlerde koruyor,
    boğa piyasasının sert düzeltmelerinde zarar veriyor. Hangisinin geldiği o anda bilinmiyor.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 0,97, B 0,33 kat (eşik ikisinde 1,2). Önceden yazıldığı gibi motor seçeneği
  geri alındı (1487b8a); modeldeki `CRASH_PCT` duruyor.
- **Dosyalar:** `_seri/EXP-077/` silindi. `_seri/` git'te tutulmuyor (`data/` yok sayılıyor); ayarlar ve betikler
  yalnız ön kayıttaki tanım ve sha256'larıyla belgeli; motor seçeneği ön kayıt commit'inde (4db042e). Raporlar
  `data/experiments/EXP_077_*`.

### EXP-078 · Oynaklık katmanının yavaş sürümü (60 günlük sapma), turtle A ve B

- **Durum:** Kaldı (ölçekli A 0,93, B 1,15 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-061'in katmanı (30 günlük sapma, haftalık) turtle'ın oranını A'da 1,25, B'de 1,27 kat artırdı; hızlı
  sürümleri (EXP-065, EWMA) daha kötüydü (0,83-0,97 kat): hızlı tahmin w'yi gürültüyle oynatıyor. Daha yavaş tahmin
  (60 gün) gürültüyü azaltır ama rejim değişimine geç kalır. Tablonun öbür ucu hiç ölçülmedi.
  - **Sızıntı:** turtle'ın serileri ve 30 günlük katmanın sonucu biliniyor. 60 gün önceden seçildi (30'un iki katı),
    başka pencere denenmeyecek.
  - Beklenti: 30 günlüğün 0,9-1,1 katı; geçme olasılığı ~%5. Amaç katmanın pencereye duyarlılığını kayda geçirmek.
- **Kural:** `_seri/EXP-078/vol78.py` (sha256 90058ee9481d): `vol61.py`'nin kopyası, tek fark sapma penceresi 60 gün
  (`PENCERE`; 60 günlük geçmiş yoksa w = 1). Kırpma 0,5-2, medyan (en az 8 önceki pazartesi), pazartesi maliyeti aynı.
- **Veri:** EXP-061'in turtle serileri `_seri/EXP-061/seriA.json` ve `seriB.json` (A′ ve C′'nün model eğrilerinden).
- **Karar (önceden):** ölçekli oran A'da ve B'de EXP-061 katmanınınkinin (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni
  katman: 60 gün"**; değilse "Kaldı".
- **Bilgi:** w ortalaması, alt / üst sınırda geçen haftalar; blok blok ölçekli getiri ve düşüş.
- **Yürütme:** iki ölçüm, bir kez.
- **Sonuç:** turtle'ın günlük serileri üzerinde bir kez hesap (A′ / C′ model eğrileri; ölçeksiz oranlar EXP-061'le
  aynı: A 0,0057, B 0,0030).

  | Blok | Ölçeksiz | 30 gün (EXP-061) | 60 gün |
  |---|---|---|---|
  | 2018H1 | +%10,7 / %10,6 | +%15,9 / %10,6 | +%11,3 / %10,6 |
  | 2018H2 | +%13,3 / %28,9 | +%19,6 / %19,5 | +%19,3 / %21,6 |
  | 2019H1 | +%23,4 / %22,7 | +%19,9 / %11,9 | +%21,2 / %11,9 |
  | 2019H2 | +%11,5 / %17,0 | +%4,9 / %17,0 | +%2,3 / %19,2 |
  | 2020H1 | +%157,0 / %22,4 | +%101,7 / %13,3 | +%120,5 / %13,0 |
  | 2020H2 | +%41,0 / %28,8 | +%39,3 / %35,7 | +%53,1 / %34,7 |
  | 2021 | +%110,5 / %40,0 | +%63,5 / %35,2 | +%99,9 / %37,6 |
  | 2022 | +%4,4 / %30,6 | +%35,8 / %27,3 | +%20,1 / %28,2 |
  | 2023 | +%96,7 / %35,5 | +%123,9 / %37,0 | +%169,9 / %31,8 |
  | 2024H1 | −%8,1 / %23,4 | +%8,7 / %23,7 | +%5,5 / %23,4 |

  (getiri / düşüş, günlük seri).
  - **Oranlar (karar):** A ölçekli **0,0065** (30 günlük 0,0071; **0,93 kat**; günde %0,141, düşüş %21,6). B ölçekli
    **0,0043** (0,0038; **1,15 kat**; günde %0,162, düşüş %37,6).
- **Önceden yazılan bilgi:** w ortalaması A 0,80 (30 günlük 0,81), alt sınırda haftaların %20'si (%22), üst sınırda %0
  (%0); B 1,15 (1,23), alt sınırda %0 (%7), üst sınırda %6 (%16).
- **Gözlemler (karardan sonra, bilgi):**
  - A'da yavaş pencere 2018H1 ve 2019H2'de geç kaldı, 2020H1'de kazandı; toplamda biraz geride.
  - B'deki 1,15 katın çoğu tek yıldan (2023: +%170 / +%124); 2021 ve 2020H2'de de önde, 2022'de geride. Pencerenin
    iki ucu (EXP-065 hızlı, bu yavaş) 30 günü geçemedi; katmanın değeri pencereye kaba ölçüde duyarsız, 30 gün tutulur.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 0,93, B 1,15 kat (eşik ikisinde 1,2). Katman 30 günle kalıyor.
- **Dosyalar:** `_seri/EXP-078/` (`vol78.py`, sonuçlar) silindi; `vol78.py` bu kaydın ön kayıt commit'inde (582b997)
  sha256'sıyla anılıyor, içeriği `vol61.py` + `PENCERE = 60`.

### EXP-079 · Turtle'a rotasyon (yer yokken bayat pozisyon yeni kırılıma yer açar), 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 1,09, B 1,30 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Turtle'da yerler çoğu zaman dolu (B'de adım başına ~9,5 / 10); yer yokken gelen kırılımlar atılıyor.
  Bu sırada yerlerin bir kısmını hiç ilerlememiş eski pozisyonlar tutuyor. EXP-068'in zaman stopu (10 gün sonra
  kârda değilse çıkış) bunları koşulsuz kesti: kesilenler ort. −0,2R, boşalan yerlere girenler iyi (A +0,95R, B
  +0,65R), ölçekli oran A 1,19, B 1,37 kat; ama ikinci kademede tekrarlanmadı (EXP-070). Rotasyon aynı bayat
  pozisyonu yalnız yerine girecek bir kırılım varken kapatır: kazancın kaynağı yerine gireni almaksa korunur, boş
  yer bırakmanın bedeli (yeni kırılım yokken kesmek) kalkar.
  - **Sızıntı:** EXP-068 ve 070'in sonuçlarını biliyorum; 10 gün ve "kârda değil" tanımı oradan aynen alındı (yeni
    ayar seçilmedi). EXP-074 B'de yerine gelen işlemlerin ~0R olduğunu gösterdi; rotasyonun yerine gireni yer açılan
    anda gelen kırılım (atılacak olan), filtrede yerine gelen sonraki ilk kırılımdı.
  - Beklenti: ölçekli oran turtle'ın 0,9-1,2 katı; geçme olasılığı ~%10.
- **Kural:** `python/strategies/donchian_turtle_ls.py` 1.0 (sha256 92ce583abfc7, değişmedi) + yeni motor seçeneği:
  - `python/workers/portfolio_core.py` (sha256 e10b06c6d7f9): `rotate_days` (yalnız backtest; yön sınırıyla birlikte
    verilemez). Seçimde boş yer kalmadığında sıradaki aday için: en az 10 gündür açık (adım kapanışı − giriş mumunun
    açılışı), son kapanışı giriş fiyatının (dolum) kârlı tarafında olmayan (long: kapanış ≤ giriş, short: kapanış ≥
    giriş) ve bekleyen emri olmayan en eski pozisyon seçilir; ona sonraki açılışta kapanış kuyruklanır (sebep
    `rotation`), aday normal kabul edilir (büyüklük her zamanki gibi). O açılışta rotasyon kapanışları girişlerden önce
    işlenir. Bayat pozisyon yoksa aday atılır (eskisi gibi). Adaylar her zamanki sırayla (turtle'da puan yok: anahtar adı).
  - Rapor: `scripts/experiment_report.cjs` (sha256 6273547671e3) `--rotate-days`; `scripts/lib/experiment_report.cjs`
    (f4af31ab81a1) ayarı çekirdeğe ve rapora yazar; çalıştırma kaydının parmak izine girer. Testler:
    `tests/experimentReport.test.ts` (ayar doğrulaması; gerçek worker'la rotasyon, `rotation` sebebi, yerine girenin
    aynı açılışta açılması, rapor = doğrudan `portfolio_backtest`).
  - Seçenek verilmezse motor eskisiyle aynı (sayaç listesine `rotations` eklendi). EXP-077'nin çöküş çıkışı önceden
    yazıldığı gibi geri alındı; bu seçenek onun yerine değil, ondan sonra eklendi.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatasıyla rapor yazılmadan duran
  blok yeniden çalıştırılır), `--show-holdout`, komşuluk `entry_days`, `exit_days`, `stop_n`, 10 pozisyon, `4h`, pencere
  150 mum; A ve B'nin evrenleri ve ayarları EXP-063'teki gibi, ek olarak `--rotate-days=10`. `_seri/EXP-079/`:
  `ayar_A.json` (sha256 2ab0edf2c7c9), `ayar_B.json` (c50d130fe0c0). Kontrol A′ (EXP-038) ve C′ (EXP-037).
- **Karar (önceden):** EXP-068'deki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 181f9bf8d4b0), A ve B'de ayrı
    ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye `ROTATE_DAYS` eklendi (ayrı kodla; raporun ayarıyla aynı değilse model
  durur; sha256 546ec0464a3d): 10 blok (`spot 48 150 turtle`, `futures 24 150 turtle`); işlemler ve bitiş sermayesi birebir
  olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri, düşüş, rotasyon sayısı; işlem sayısı, ortalama R, long / short; rotasyonla kapananların ortalama R'si ve
  turtle'daki karşılıklarınınki; yerine girenlerin ortalama R'si (A′ / C′ ile; `_seri/EXP-079/bilgi79.py`, sha256
  33b1f3f80bf7).
- **Yürütme sırası:** A'nın beş, B'nin beş bloğu, her biri bir kez; elle kontrol (eğriler dahil); oranlar ve karar;
  kriterler, bilgi. Kaldıysa motor seçeneği geri alınır.
- **Sonuç:** maliyet ×1, her blok bir kez.

  | Blok | Turtle (A′ / C′) | Rotasyonlu | Rotasyon |
  |---|---|---|---|
  | 2018H1 | +%10,7 / %10,7 | +%10,7 / %10,7 | 0 |
  | 2018H2 | +%13,3 / %30,6 | +%14,1 / %30,6 | 1 |
  | 2019H1 | +%23,4 / %22,7 | +%48,3 / %18,8 | 12 |
  | 2019H2 | +%11,5 / %17,4 | +%21,1 / %13,7 | 8 |
  | 2020H1 | +%157,0 / %22,7 | +%117,7 / %20,7 | 17 |
  | 2020H2 | +%41,0 / %29,0 | +%52,7 / %27,9 | 23 |
  | 2021 | +%110,5 / %41,1 | +%163,9 / %34,5 | 40 |
  | 2022 | +%4,4 / %31,7 | +%2,8 / %27,9 | 44 |
  | 2023 | +%96,7 / %37,1 | +%155,8 / %39,2 | 49 |
  | 2024H1 | −%8,1 / %26,2 | −%11,9 / %34,7 | 28 |

  (getiri / düşüş, rapor). Ölçekli bloklar (günlük): A +%15,9 / %10,6, +%20,3 / %19,5, +%35,7 / %12,8, +%17,4 / %11,6, +%78,0 / %14,2;
  B +%47,0 / %32,5, +%132,2 / %32,4, +%14,5 / %37,1, +%277,8 / %38,1, +%0,8 / %35,9.
  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** A ölçeksiz 0,0061 (turtle
    0,0057; 1,07 kat), ölçekli **0,0077** (0,0071; **1,09 kat**; günde %0,151, düşüş
    %19,5). B ölçeksiz 0,0041 (0,0030; 1,39 kat), ölçekli **0,0049** (0,0038;
    **1,30 kat**; günde %0,186, düşüş %38,1).
- **Önceden yazılan bilgi:**
  - A: 342 işlem (turtle 326), ort. R +0,63 (+0,60); long / short +0,67 / +0,59 (+0,68 / +0,53); ort. süre 19,6 gün
    (20,4). B: 865 (752), +0,40 (+0,33); +0,61 / +0,08 (+0,52 / +0,06); 15,9 gün (18,3).
  - Rotasyonla kapananlar: A 38 işlem, ort. −0,22R; 28'inin turtle'daki karşılığı rotasyonda −0,23R, turtle'da
    **+0,68R**. B 184, −0,24R; 117'si rotasyonda −0,22R, turtle'da **−0,37R**.
  - Yerine girenler (rotasyon anında açılan): A 44 işlem, ort. +0,97R (turtle'da olmayan 35, +1,16R); B 212, +0,35R
    (175, +0,37R).
  - Maliyet ×1,5 (rapor): A +%10,6 / +%13,3 / +%47,4 / +%20,3 / +%116,4; B +%51,3 / +%160,7 / +%1,2 / +%150,0 / −%12,8.
  - Kriterler: A 9/10 (yalnız K10), B 7/10 (K5: pencerelerin %51'i, K9: 2023'te düşüş %39,2, K10).
- **Kontrol:** elle kontrol 10 blokta birebir (A 28 / 78 / 73 / 82 / 81, B 104 / 220 / 210 / 205 / 126 işlem); modelin rotasyon sayıları
  raporla aynı (A 0 / 1 / 12 / 8 / 17, B 23 / 40 / 44 / 49 / 28). B modelinin 2022, 2023 ve 2024H1 blokları ilk seferde ağ
  kesintisinde çıktı vermeden durdu, yeniden çalıştı (motor raporları etkilenmedi).
- **Gözlemler (karardan sonra, bilgi):**
  - Mekanizmanın iki yarısı dönemlere göre ayrılıyor. Yerine giren işlemler iki dönemde de turtle ortalamasının üstünde
    (A +0,97R, B +0,35R). Kesilen bayat pozisyonlar ise A'da sonradan toparlanıyor (turtle'da +0,68R), B'de kötü
    bitiyor (−0,37R). A'nın kaybı 2020H1'de (+%157 → +%118).
  - B'deki kazanç 2021 ve 2023'ten (yükseliş yılları: bayat long'lar yerine yeni kırılım); 2022 ve 2024H1'de (yatay ve
    düşüş) rotasyon çok ama kazanç yok.
  - EXP-068'in zaman stopuyla aynı yön: "yer açmak" B'de değer katıyor, A'da sınırda. EXP-070 ikinci kademede zaman
    stopunu tekrarlayamadı; bu sonuç onu değiştirmiyor.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 1,09, B 1,30 kat (eşik ikisinde 1,2). Önceden yazıldığı gibi motor
  seçeneği geri alındı (89c4fe6); modeldeki `ROTATE_DAYS` duruyor.
- **Dosyalar:** `_seri/EXP-079/` silindi. `_seri/` git'te tutulmuyor (`data/` yok sayılıyor); ayarlar ve betikler
  yalnız ön kayıttaki tanım ve sha256'larıyla belgeli; motor seçeneği ön kayıt commit'inde (d53ddbc). Raporlar
  `data/experiments/EXP_079_*`.

### EXP-080 · Oynaklık katmanının aşağı yönlü sürümü (30 günlük aşağı yarı sapma), turtle A ve B

- **Durum:** Kaldı (ölçekli A 0,95, B 0,95 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-061'in katmanı toplam oynaklığa bakıyor: turtle'ın büyük kazançlı haftaları (pozitif çarpıklık)
  oynaklığı artırıp sonraki haftaların maruziyetini düşürüyor; trend sürerken kazancın bir kısmı kesiliyor. Aşağı
  yarı sapma yalnız kayıplı günlere bakar: kayıplar sıklaşınca maruziyet düşer, kazançlı oynaklık cezalandırılmaz.
  Hisse faktörlerinde aşağı yönlü oynaklıkla yönetmenin toplam oynaklıkla yönetmekten iyi olduğu bildirildi (Wang ve
  Yan 2021, "Downside risk and the performance of volatility-managed portfolios").
  - **Sızıntı:** turtle'ın serileri ve 30 günlük toplam sapmalı katmanın sonuçları (EXP-061, 065, 078) biliniyor.
    Aşağı sapma bu serilerde hiç hesaplanmadı; pencere, sınırlar, medyan ve maliyet EXP-061'den aynen.
  - Beklenti: EXP-061 katmanının 0,95-1,15 katı; geçme olasılığı ~%10.
- **Kural:** `_seri/EXP-080/vol80.py` (sha256 0289e8165d05): `vol61.py`'nin kopyası, tek fark s30 = √(önceki 30 günün
  min(r, 0)² ortalaması) (eşik 0, 30'a bölünür). Kırpma 0,5-2, medyan (en az 8 önceki pazartesi), pazartesi maliyeti
  aynı; aşağı sapma 0 ise w = 1.
- **Veri:** EXP-061'in turtle serileri `_seri/EXP-061/seriA.json` ve `seriB.json` (A′ ve C′'nün model eğrilerinden).
- **Karar (önceden):** ölçekli oran A'da ve B'de EXP-061 katmanınınkinin (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni
  katman: aşağı yönlü"**; değilse "Kaldı".
- **Bilgi:** w ortalaması, alt / üst sınırda geçen haftalar; blok blok ölçekli getiri ve düşüş.
- **Yürütme:** iki ölçüm, bir kez.
- **Sonuç:** turtle'ın günlük serileri üzerinde bir kez hesap (ölçeksiz oranlar EXP-061'le aynı: A 0,0057, B 0,0030).

  | Blok | Ölçeksiz | Toplam sapma (EXP-061) | Aşağı sapma |
  |---|---|---|---|
  | 2018H1 | +%10,7 / %10,6 | +%15,9 / %10,6 | +%17,7 / %10,6 |
  | 2018H2 | +%13,3 / %28,9 | +%19,6 / %19,5 | +%15,2 / %20,3 |
  | 2019H1 | +%23,4 / %22,7 | +%19,9 / %11,9 | +%25,9 / %12,4 |
  | 2019H2 | +%11,5 / %17,0 | +%4,9 / %17,0 | +%2,1 / %18,7 |
  | 2020H1 | +%157,0 / %22,4 | +%101,7 / %13,3 | +%97,4 / %16,6 |
  | 2020H2 | +%41,0 / %28,8 | +%39,3 / %35,7 | +%38,6 / %37,8 |
  | 2021 | +%110,5 / %40,0 | +%63,5 / %35,2 | +%100,3 / %38,9 |
  | 2022 | +%4,4 / %30,6 | +%35,8 / %27,3 | −%4,5 / %44,3 |
  | 2023 | +%96,7 / %35,5 | +%123,9 / %37,0 | +%215,3 / %33,8 |
  | 2024H1 | −%8,1 / %23,4 | +%8,7 / %23,7 | +%20,1 / %22,2 |

  (getiri / düşüş, günlük seri).
  - **Oranlar (karar):** A ölçekli **0,0067** (toplam sapmalı 0,0071; **0,95 kat**; günde %0,136, düşüş %20,3). B ölçekli
    **0,0036** (0,0038; **0,95 kat**; günde %0,159, düşüş %44,3).
- **Önceden yazılan bilgi:** w ortalaması A 0,83 (toplam sapmalı 0,81), alt sınırda haftaların %19'u (%22), üst
  sınırda %1 (%0); B 1,28 (1,23), alt sınırda %5 (%7), üst sınırda %14 (%16).
- **Gözlemler (karardan sonra, bilgi):**
  - B'de getiri arttı (günde %0,159; toplam sapmalı %0,139) ama 2022'de düşüş büyüdü: yükselişte kayıplı gün azken w
    yüksek kalıyor, düşüş başlayınca aşağı sapma 30 günlük pencerede geç büyüyor. Kayıplar kümelenmeden önce uyarı yok.
  - Toplam sapma, büyük kazançlı haftaları da "riskli" sayarak daha erken maruziyet düşürüyor; turtle'da bu, kazancı
    kesmekten çok bir sonraki düşüşe hazırlık işi görüyor. Katmanın tanımı (pencere 30 / 60, EWMA, aşağı yönlü)
    değiştikçe oran 0,83-0,97 kat arasında kalıyor: EXP-061'in hâli şimdilik en iyisi.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 0,95, B 0,95 kat (eşik ikisinde 1,2). Katman toplam sapmayla kalıyor.
- **Dosyalar:** `_seri/EXP-080/` (`vol80.py`, sonuçlar) silindi; `vol80.py` = `vol61.py` + aşağı yarı sapma (ön kayıtta
  sha256'sıyla anılıyor, commit 431f3cd).

### EXP-081 · Turtle'a başabaş stopu (1R kârda stop girişe), 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 1,08, B 1,09 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Turtle'ın ilk stopu (2N) trend boyunca taşınmıyor; bir işlem ~1R kâra geçip sonra ilk stopa dönerse
  −1R yazıyor. Bu dönüşler kripto çöküşlerinde birçok pozisyonda aynı anda oluyor (B'de yerler hep dolu, pozisyonların
  çoğu long). Stop 1R kârda girişe çekilirse bu işlemler ~0R biter: kayıp tarafı kısalır, düşüş azalır. Bedeli: girişe
  geri dönüp sonra büyük trende dönen işlemler erken kesilir.
  - Seride stop taşıma yalnız chandelier'le (EXP-063, 22 günün tepesinden 3N, iz süren) denendi: B 1,37, A 0,96 kat.
    Başabaş tek seferlik ve iz sürmüyor; kazananların kuyruğuna dokunmuyor, sadece "kârdan zarara dönüşü" kesiyor.
  - **Sızıntı:** turtle'ın R dağılımını (A ort. +0,60R, B +0,33R) ve stop çıkışlarının ~−1R olduğunu biliyorum; kaç
    işlemin önce 1R'ye çıkıp sonra stop olduğuna bakmadım. Eşik (2N = ilk stop mesafesi) klasik "1R'de başabaş"
    kuralından, bu verilerde ayarlanmadı.
  - Beklenti: ölçekli oran turtle'ın 0,9-1,2 katı; geçme olasılığı ~%10.
- **Strateji:** `python/strategies/donchian_turtle_be.py` (sha256 81d9229f8776), boş `params` (20 / 10 / 20 gün, 2,0,
  `be_n` 2,0).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark: pozisyondayken kanal çıkışı yoksa ve long'da kapanış ≥ giriş
    + `be_n` × N (short'ta ≤ giriş − `be_n` × N) ise stop giriş fiyatına çekilir (kapanışta karar, sonraki mumdan
    geçerli; bir kez). Giriş fiyatı giriş mumunun açılışı (kayma öncesi), N bu mumdaki 20 günlük N. Giriş fiyatını
    strateji kendisi izler (EXP-068'in zaman stopundaki gibi).
  - Sınama, test dönemlerinin dışında: 2025-01 → 2025-06, 8 büyük coin, 4 pozisyon, `--no-log` (kayda yazılmadı).
    Başabaş çıkışları ~0R; elle kontrol modeli raporun 24 işleminin hepsini birebir verdi (fazladan 12 işlemin hepsi
    raporda gizli holdout'ta kapanıyor).
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `be_n` ±%20 (`be_n` 1,6 / 2,4): 8 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatasıyla rapor yazılmadan duran
  blok yeniden çalıştırılır), `--show-holdout`, 10 pozisyon, `4h`, pencere 150 mum; A ve B'nin evrenleri ve ayarları
  EXP-063'teki gibi. `_seri/EXP-081/`: `ayar_A.json` (sha256 4d1434b2ae3a), `ayar_B.json` (c18189b04fd8). Kontrol A′ (EXP-038) ve C′
  (EXP-037).
- **Karar (önceden):** EXP-068'deki gibi: elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256
  1b7f534b2193) `egri` ve `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı"**; değilse
    "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 52950456bde7: `sides` both,
    `neighborCount` 8), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı
    değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye `turtle_be` kuralı eklendi (`BE_N`; EXP-079'un `ROTATE_DAYS` yamasından
  sonra; sha256 97cc4818da33, EXP-079'un modelleri bitene kadar aynı içerikli kopyadan çalışır): 10 blok (`spot 48 150
  turtle_be`, `futures 24 150 turtle_be`); işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short, −0,9R altında kapananların sayısı; başabaşla kapananların
  (stop, R > −0,5) sayısı, ortalama R'si ve turtle'daki karşılıklarınınki (A′ / C′ ile; `_seri/EXP-081/bilgi81.py`,
  sha256 24ee16ac28a6).
- **Yürütme sırası:** EXP-079'un motor çalışmaları bittikten sonra A'nın beş, B'nin beş bloğu, her biri bir kez; elle
  kontrol (eğriler dahil); oranlar ve karar; kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez.

  | Blok | Turtle (A′ / C′) | Başabaşlı | Başabaşla kapanan |
  |---|---|---|---|
  | 2018H1 | +%10,7 / %10,7 | +%11,1 / %9,7 | 4 |
  | 2018H2 | +%13,3 / %30,6 | +%15,4 / %29,6 | 5 |
  | 2019H1 | +%23,4 / %22,7 | +%28,3 / %19,6 | 18 |
  | 2019H2 | +%11,5 / %17,4 | +%23,3 / %22,3 | 19 |
  | 2020H1 | +%157,0 / %22,7 | +%108,3 / %22,7 | 10 |
  | 2020H2 | +%41,0 / %29,0 | +%50,2 / %25,7 | 17 |
  | 2021 | +%110,5 / %41,1 | +%91,9 / %43,6 | 28 |
  | 2022 | +%4,4 / %31,7 | +%7,8 / %25,3 | 24 |
  | 2023 | +%96,7 / %37,1 | +%123,1 / %35,9 | 33 |
  | 2024H1 | −%8,1 / %26,2 | −%12,2 / %27,8 | 11 |

  (getiri / düşüş, rapor). Ölçekli bloklar (günlük): A +%15,4 / %7,9, +%13,4 / %19,1, +%25,9 / %12,2, +%32,5 / %15,9, +%72,0 / %13,4;
  B +%39,3 / %32,8, +%52,7 / %35,7, +%32,8 / %35,2, +%193,8 / %36,7, +%5,9 / %25,7.
  - **Oranlar (karar; günlük çözünürlük, model eğrileri, EXP-061 katmanıyla):** A ölçeksiz 0,0054 (turtle
    0,0057; 0,96 kat), ölçekli **0,0076** (0,0071; **1,08 kat**; günde %0,145, düşüş
    %19,1). B ölçeksiz 0,0029 (0,0030; 0,98 kat), ölçekli **0,0041** (0,0038;
    **1,09 kat**; günde %0,150, düşüş %36,7).
- **Önceden yazılan bilgi:**
  - A: 350 işlem (turtle 326), ort. R +0,55 (+0,60); long / short +0,52 / +0,58 (+0,68 / +0,53); ort. süre 18,5 gün
    (20,4); −0,9R altında kapanan 112 (121). B: 809 (752), +0,32 (+0,33); +0,46 / +0,10 (+0,52 / +0,06); 16,8 gün
    (18,3); 283 (296).
  - Başabaşla kapananlar (stop, R > −0,5): A 56 işlem, ort. −0,03R; 46'sının turtle'daki karşılığı **+1,07R** (artıda
    biten 20, −0,5R altında 14). B 113, −0,06R; 83'ünün karşılığı **+0,21R** (artıda 28, −0,5R altında 31).
  - Maliyet ×1,5 (rapor): A +%11,0 / +%14,6 / +%27,5 / +%22,4 / +%107,1; B +%48,9 / +%89,6 / +%6,3 / +%118,9 / −%12,9.
  - Kriterler: A 9/10 (yalnız K10), B 7/10 (K5: pencerelerin %51'i, K9: 2021'de düşüş %43,6 ve 2023'te %35,9, K10).
- **Kontrol:** elle kontrol 10 blokta birebir (A 29 / 78 / 79 / 92 / 72, B 101 / 212 / 190 / 192 / 114 işlem); modelin stop taşıma sayıları
  A 20 / 28 / 41 / 56 / 41, B 47 / 84 / 86 / 94 / 42. A 2020H1'in motoru ilk denemede Windows çökme koduyla (3221226505) rapor
  yazmadan durdu; B 2022, 2023 ve 2024H1'in motoru ağ kesintisinde ("fetch failed") rapor yazmadan durdu. Hepsi
  yeniden çalıştı, kayıtta her blok tek satır. A 2019H2 ve 2020H1 ile B'nin beş bloğunun modelleri de ağ
  kesintisinden sonra yeniden çalıştı.
- **Gözlemler (karardan sonra, bilgi):**
  - Başabaş, işlemi bitirdiği yerde ~0R yazıyor ama kestiği işlemlerin turtle'daki sonu A'da ortalama +1,07R: kâra
    geçip girişe geri dönen pozisyonların çoğu sonra trende devam ediyor. A'nın büyük kaybı 2020H1'de (+%157 → +%108).
  - Kayıp tarafı beklenenden az kısaldı (−0,9R altı A'da 121 → 112, B'de 296 → 283): turtle'ın büyük kayıplarının
    çoğu hiç 1R kâra geçmeden geliyor.
  - B'de kesilenlerin karşılığı +0,21R (turtle ortalaması +0,33R): orada başabaş daha az zarar veriyor ama 2021'in
    düşüşünü azaltmıyor (%41,1 → %43,6). Chandelier (EXP-063) ve başabaş, iki stop taşıma kuralı: A'da ikisi de
    2020H1'in büyük trendini erken kesiyor.
  - Momentumlu katmanla (EXP-084, bu deneyden sonra geçti; bilgi): A 0,0083 (turtle 0,0087; 0,95 kat), B 0,0045
    (0,0045; 0,99 kat). Başabaş yeni katmanla da turtle'ı geçmiyor.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 1,08, B 1,09 kat (eşik ikisinde 1,2).
- **Dosyalar:** `python/strategies/donchian_turtle_be.py` (bu sonuç commit'i ile) ve `_seri/EXP-081/` silindi. Strateji ön kayıt
  commit'inde (1c2bf23) duruyor; `_seri/` git'te tutulmuyor (`data/` yok sayılıyor), ayarlar ve betikler yalnız ön kayıttaki tanım ve
  sha256'larıyla belgeli. Modeldeki `turtle_be` kuralı duruyor. Raporlar
  `data/experiments/EXP_081_*`.

### EXP-082 · Oynaklık katmanının geniş sınırlı sürümü (kırpma 0,25-4,0), turtle A ve B

- **Durum:** Kaldı (ölçekli A 1,03, B 0,78 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-061'in katmanı maruziyeti 0,5-2 arasında kırpıyor; w A'da haftaların %22'sinde alt sınırda, B'de
  %16'sında üst sınırda (EXP-080'in bilgisi). Yani katman en oynak ve en sakin dönemlerde kendi istediği maruziyete
  ulaşamıyor. Sınırlar 0,25-4,0'a açılırsa ters oynaklık kuralı daha tam uygulanır: sakin dönemde daha çok, çok oynak
  dönemde daha az maruziyet. Oran sabit kaldıraçla değişmez; değişiklik oranı yalnız zamanlamayla etkiler.
  - Bilinen risk: oynaklık düşükken büyüyen maruziyet, oynaklığın sıçradığı haftada büyük kayıp verir (w hafta boyunca
    sabit, sıçramayı ancak sonraki pazartesi görür).
  - **Sızıntı:** turtle'ın serileri ve 0,5-2 sınırlı katmanın sonuçları (EXP-061, 065, 078, 080) biliniyor, w'nin
    sınırlarda geçirdiği hafta oranları da. Geniş sınırlar bu serilerde hiç hesaplanmadı. Pencere, medyan ve maliyet
    EXP-061'den aynen. Sınırlar tek seçildi (iki yönde 2 kat), başka sınır denenmeyecek.
  - Beklenti: EXP-061 katmanının 0,9-1,1 katı; geçme olasılığı ~%10.
  - Uygulanabilirlik: w = 4 brüt pozisyonu turtle'ın ~4 katına çıkarır (vadelide ~4x kaldıraç; A'nın spot döneminde
    marjin gerekir). EXP-061'in w = 2'si de aynı varsayımla hesaplanmıştı.
- **Kural:** `_seri/EXP-082/vol82.py` (sha256 7df571fafda6): `vol61.py`'nin (1b7f534b2193) kopyası, tek fark kırpma
  0,25-4,0. s30, medyan (en az 8 önceki pazartesi) ve pazartesi maliyeti (|Δw| × 0,0024) aynı.
- **Veri:** EXP-061'in turtle serileri `_seri/EXP-061/seriA.json` (sha256 342551b22920) ve `seriB.json`
  (23a451fc8d9c).
- **Karar (önceden):** ölçekli oran A'da ve B'de EXP-061 katmanınınkinin (A 0,0071, B 0,0038) en az 1,2 katıysa
  **"yeni katman: geniş sınırlı"**; değilse "Kaldı".
- **Bilgi:** w ortalaması, alt / üst sınırda geçen haftalar; blok blok ölçekli getiri ve düşüş; en büyük blok düşüşü
  (seri kriterlerindeki %35 sınırına göre).
- **Yürütme:** iki ölçüm, bir kez.
- **Sonuç:** turtle'ın günlük serileri üzerinde bir kez hesap (ölçeksiz oranlar EXP-061'le aynı: A 0,0057, B 0,0030).

  | Blok | Ölçeksiz | 0,5-2 (EXP-061) | 0,25-4,0 |
  |---|---|---|---|
  | 2018H1 | +%10,7 / %10,6 | +%15,9 / %10,6 | +%15,9 / %10,6 |
  | 2018H2 | +%13,3 / %28,9 | +%19,6 / %19,5 | +%19,2 / %19,1 |
  | 2019H1 | +%23,4 / %22,7 | +%19,9 / %11,9 | +%24,8 / %11,9 |
  | 2019H2 | +%11,5 / %17,0 | +%4,9 / %17,0 | +%5,0 / %17,0 |
  | 2020H1 | +%157,0 / %22,4 | +%101,7 / %13,3 | +%96,5 / %12,7 |
  | 2020H2 | +%41,0 / %28,8 | +%39,3 / %35,7 | +%23,4 / %43,0 |
  | 2021 | +%110,5 / %40,0 | +%63,5 / %35,2 | +%56,8 / %40,6 |
  | 2022 | +%4,4 / %30,6 | +%35,8 / %27,3 | +%33,9 / %32,1 |
  | 2023 | +%96,7 / %35,5 | +%123,9 / %37,0 | +%121,1 / %37,0 |
  | 2024H1 | −%8,1 / %23,4 | +%8,7 / %23,7 | +%7,9 / %25,3 |

  (getiri / düşüş, günlük seri).
  - **Oranlar (karar):** A ölçekli **0,0073** (0,5-2 sınırlı 0,0071; **1,03 kat**; günde %0,139, düşüş %19,1).
    B ölçekli **0,0029** (0,0038; **0,78 kat**; günde %0,126, düşüş %43,0).
- **Önceden yazılan bilgi:** w ortalaması A 0,79 (0,5-2 sınırlı 0,81), alt sınırda (0,25) haftaların %2'si, 0,5'in
  altında %22'si; üst sınırda (4,0) %0, en büyük w 1,60. B 1,32 (1,23), alt sınırda %0, 0,5'in altında %7; üst
  sınırda %0, 2'nin üstünde %16 (33 hafta), en büyük w 3,80. En büyük blok düşüşü A %19,1, B %43,0; %35'i aşan
  bloklar B'de 2020H2 %43,0, 2021 %40,6, 2023 %37,0.
- **Gözlemler (karardan sonra, bilgi):**
  - B'nin en büyük düşüşü 2020H2'de 2020-08-17 → 11-10 (w o aralıkta 1,0-3,79); 2021'deki 2021-09-06 → 10-31
    (w'nin 2,25 ve 2,91 olduğu haftaları kapsıyor). İkisi de piyasanın sakin, turtle'ın yatay piyasada art arda küçük stoplar
    yediği dönem: portföy oynaklığı düşük, kayıp yine de birikiyor. Katman bu haftalarda kaldıracı artırıyor.
  - Alt yön (0,25-0,5) A'da haftaların %22'sinde devrede ve oranı biraz artırıyor; üst yön (2-4) B'de zararlı.
    Ters oynaklık kuralının iki yarısı farklı davranıyor: yüksek oynaklıkta azaltmak işe yarıyor, düşük oynaklıkta
    artırmak turtle'da işe yaramıyor.
  - Katmanın tanımı (pencere, EWMA, aşağı yönlü, sınırlar) dört kez değişti, hiçbiri EXP-061'i 1,2 kat geçmedi
    (0,78-1,03 kat). Katman EXP-061'in hâliyle kalıyor.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 1,03, B 0,78 kat (eşik ikisinde 1,2).
- **Dosyalar:** `_seri/EXP-082/` (`vol82.py`, sonuçlar) silindi; `vol82.py` = `vol61.py` + kırpma 0,25-4,0 (ön kayıtta
  sha256'sıyla anılıyor, commit f93ea54).

### EXP-083 · Turtle 1h mumda (karar her saat kapanışında), en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 0,86, B 0,975 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç 2026-12-05, bitiş 2026-12-06 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Turtle günlük mumda (EXP-038) 4h'nin A'da 0,62, B'de 1,09 katı oran verdi: karar aralığı inceldikçe en
  azından A'da kenar artıyor. 1h'de kanallar ve N aynı (gün cinsinden), yalnız kapanış her saat kontrol edilir.
  Kırılım daha erken, kanal seviyesine daha yakın fiyattan alınır; kanal çıkışı da daha erken yapılır. Stop mesafesi
  N cinsinden sabit olduğu için daha iyi giriş fiyatı R'yi doğrudan artırır.
  - Bedeli: saatlik kapanış daha gürültülü. Kanalı bir saatliğine kapanışla geçip geri dönen sahte kırılımlar ve
    işlem sayısı (maliyet) artar; çıkışta da bir saatlik geri çekilme pozisyonu kapatabilir.
  - **Sızıntı:** 4h ve 1d turtle'ın sonuçlarını biliyorum; 1h bu dönemlerde hiç çalıştırılmadı. Aralık seçimi
    EXP-038'in A sonucundan bir çıkarım (1d → 4h iyileşmesi 1h'ye uzar mı). Aralık ve pencere dışında hiçbir ayar
    değişmiyor; başka aralık denenmeyecek.
  - Beklenti: ölçekli oran 4h turtle'ın 0,9-1,2 katı; geçme olasılığı ~%15.
- **Strateji:** `python/strategies/donchian_turtle_ls.py` 1.0 (sha256 92ce583abfc7, değişmedi), boş `params` (20 / 10 /
  20 gün, 2,0). Gün → mum çevrimi stratejide (1h: 24 mum = 1 gün); N'nin günlük grupları sondan hizalı 24 mum.
  - Pencere 600 mum: 24 günlük komşu kanal (576 mum) + 1 sığsın.
  - Sınama, test dönemlerinin dışında: 2025-01 → 2025-06, 8 büyük vadeli, 4 pozisyon, `--no-log` (kayda yazılmadı).
    Elle kontrol modeli raporun 27 işleminin hepsini birebir verdi (modeldeki fazladan 11 işlem raporda gizli
    holdout'ta kapanıyor).
  - Komşuluk `entry_days`, `exit_days`, `stop_n` ±%20: 6 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatası ya da Windows çökme koduyla
  rapor yazılmadan duran blok yeniden çalıştırılır), `--show-holdout`, 10 pozisyon, `1h`, pencere 600 mum; A ve B'nin
  evrenleri ve ayarları EXP-063'teki gibi (aralık ve pencere dışında). `_seri/EXP-083/`: `ayar_A.json` (sha256
  0b5e9162c17f), `ayar_B.json` (66d7b4b597af). Kontrol A′ (EXP-038) ve C′ (EXP-037), 4h.
- **Karar (önceden):** elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256 1b7f534b2193) `egri` ve
  `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli 4h turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"yeni turtle tabanı:
    1h"**; değilse "Kaldı".
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 181f9bf8d4b0: `sides` both,
    `neighborCount` 6), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı
    değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye 1h eklendi (yalnız `STEP` ve `PER_DAY` tablolarına bir giriş; sha256
  41e9a9252787): 10 blok (`spot 48 600 turtle`, `futures 24 600 turtle`; `_seri/EXP-083/model83.sh`, sha256
  33ae05bf2622); işlemler ve bitiş sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (4h turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok
  blok getiri ve düşüş; işlem sayısı, ortalama R, long / short, süre, stopla kapanan, −0,9R altında kapanan; aynı
  sembol ve yönde bir gün içinde açılan 4h karşılıklarla eşleşme, giriş fiyatı farkı (bps, yönle işaretli) ve
  eşleşen / eşleşmeyen işlemlerin ortalama R'si (`_seri/EXP-083/bilgi83.py`, sha256 21f4e354c9f1).
- **Yürütme sırası:** A'nın beş, B'nin beş bloğu, her biri bir kez; elle kontrol (eğriler dahil); oranlar ve karar;
  kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez. Rapor yazılmadan (çıkış 1) duran denemeler yeniden çalıştırıldı: A 2019H1
  bir, B 2021 ve 2022 ikişer kez (nedeni günlükte kalmadı; günlük yeniden denemede üzerine yazılıyor); kayıtta blok
  başına bir satır. Her hücre blok getirisi / blok içi en büyük düşüş (model eğrisi, günlük).

  | Blok | Ölçeksiz | EXP-061 katmanıyla | 4h turtle (A′ / C′, rapor) |
  |---|---|---|---|
  | 2018H1 | +%13,1 / %8,7 | +%18,2 / %8,7 | +%10,7 / %10,7 |
  | 2018H2 | +%18,5 / %27,9 | +%13,2 / %19,7 | +%13,3 / %30,6 |
  | 2019H1 | +%32,4 / %16,1 | +%38,2 / %16,0 | +%23,4 / %22,7 |
  | 2019H2 | +%20,3 / %14,2 | +%17,5 / %15,7 | +%11,5 / %17,4 |
  | 2020H1 | +%51,6 / %21,8 | +%37,3 / %11,8 | +%157,0 / %22,7 |
  | A oran | 0,0046 (4h 0,0057; 0,82 kat) | **0,0061 (4h 0,0071; 0,86 kat)** | |
  | 2020H2 | +%83,8 / %28,0 | +%47,0 / %36,5 | +%41,0 / %29,0 |
  | 2021 | +%130,6 / %36,3 | +%192,6 / %45,3 | +%110,5 / %41,1 |
  | 2022 | −%15,5 / %36,9 | −%20,9 / %45,8 | +%4,4 / %31,7 |
  | 2023 | +%231,4 / %35,5 | +%246,2 / %28,7 | +%96,7 / %37,1 |
  | 2024H1 | −%6,6 / %29,6 | −%2,7 / %32,0 | −%8,1 / %26,2 |
  | B oran | 0,0045 (4h 0,0030; 1,52 kat) | **0,0037 (4h 0,0038; 0,975 kat)** | |

  - Günlük: A ölçeksiz %0,129, ölçekli %0,120 (düşüş %19,7); B ölçeksiz %0,166, ölçekli %0,168 (düşüş %45,8). Katmanın
    w ortalaması A 0,79, B 1,16.
  - Elle kontrol: 10 blokta işlemler ve bitiş sermayesi birebir (A 364, B 788 işlem).
  - Kriterler: A 9/10 (yalnız K10 kaldı; "sağlam ama hedefin altında"), B 7/10 (K4: 2022 ve 2024H1 eksi; K9: üç blokta
    düşüş %35'in üstünde; K10).
  - Bilgi: maliyet ×1,5'te getiri her blokta ×1'e yakın (A 2018H1 +%12,9 … B 2022 −%16,9). İşlem A 364 (4h 326), B 788
    (752); ort. R A +0,427 (4h +0,602; long +0,318, short +0,538), B +0,454 (4h +0,331; long +0,722, short +0,082); ort.
    süre A 18,3 gün (20,4), B 17,5 (18,3); stopla kapanan A 110 (113), B 259 (293); −0,9R altında A 122 (121), B 264
    (296).
  - Eşleşme (aynı sembol ve yön, bir gün içinde açılan 4h işlemi): A 212 işlem (1h'nin %58'i), B 380 (%48). 1h girişi
    yönle işaretli ortalama A +28,6, B +33,8 bps daha iyi fiyattan (1h önce giren A 147, B 260). Ama eşleşen işlemlerin
    R'si artmıyor: A 1h +0,451 / 4h +0,496, B +0,422 / +0,433. Eşleşmeyenler: A 1h +0,395, 4h +0,799; B 1h +0,484,
    4h +0,227.
- **Gözlemler:**
  - Daha iyi giriş fiyatı R'ye dönüşmüyor: saatlik kapanışla kanal çıkışı da erken tetikleniyor ve aynı trendde
    pozisyon daha erken kapanıyor. Hipotezin mekanizması (aynı işlem, daha iyi giriş) tutmadı.
  - Fark işlem kümesinde: B'de yalnız 1h'nin aldığı işlemler iyi (+0,48R), A'da yalnız 4h'ninkiler iyi (+0,80R; 2020H1'in
    büyük trendini 4h tuttu, 1h kaçırdı: +%157'ye +%52).
  - EXP-086 ile aynı desen: değişiklik B'de ölçeksiz oranı artırıyor (1,52 kat), A'da düşürüyor; EXP-061 katmanı B'de
    kazancı geri alıyor (w ortalaması 1,16; sakin haftalarda büyütüp 2021 ve 2022'de düşüşü %45-46'ya çıkarıyor). B'deki
    ölçeksiz artışın gerçek olup olmadığı tek başına ayrı bir soru (EXP-089 aynı soruyu doruk çıkışı için soruyor).
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 0,86, B 0,975 kat (eşik ikisinde 1,2). Turtle 4h'de kalıyor.
- **Dosyalar:** strateji değişmedi. `_seri/EXP-083/` (ayarlar, `model83.sh`, `bilgi83.py`, eğriler, sonuçlar) silindi;
  tanımları ve sha256'ları ön kayıtta. Modelin 1h girişi `_seri/portfoy_modeli.py`'de kalıyor (şimdiki sürüm sha256
  34a3cf9d6f20: 1h + `turtle_cx` + `xsdual`).

### EXP-084 · Oynaklık katmanına strateji momentumu (son 30 gün eksideyse maruziyet yarıya), turtle A ve B

- **Durum:** Geçti: yeni katman: momentumlu (ölçekli A 1,23, B 1,21 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok. **Kesit dışı tekrarı tutmadı** (EXP-085: ikinci kademe
  vadeli fiyatla 0,91, spot fiyatla 0,69 kat); taban EXP-061 katmanına döndü.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-082'de B'nin büyük düşüşleri piyasanın sakin, turtle'ın yatay piyasada art arda küçük stoplar
  yediği haftalarda oluştu: portföy oynaklığı düşük olduğu için oynaklık katmanı bu dönemleri göremiyor. Turtle'ın
  kendi yakın geçmiş getirisi bu dönemleri doğrudan gösterir. Faktör getirileri bir aylık ufukta pozitif
  otokorelasyonlu (Gupta ve Kelly 2019, "Factor momentum everywhere"; Ehsani ve Linnainmaa 2022, "Factor
  momentum and the momentum factor"): kaybeden ay sonrası maruziyeti azaltmak testere dönemlerinin kaybını kısabilir.
  - Bilinen risk: turtle'ın kârı büyük trendlerden, ve büyük trendler çoğunlukla bir testere döneminin sonunda
    başlıyor; maruziyet tam o sırada yarıdaysa kazancın bir kısmı kaçar. EXP-040'ın düşüşe bakan kuralı (her %10
    düşüşte risk %20 azalır) kaldıraç azaltmaya yakın davrandı (1,04 / 0,95 kat).
  - **Sızıntı:** turtle'ın serileri ve katmanın sonuçları (EXP-061, 065, 078, 080, 082) biliniyor; EXP-082'de B'nin
    düşüş aralıklarını gördüm (2020-08 → 11, 2021-09 → 10). 30 günlük strateji getirisi bu serilerde hiç
    hesaplanmadı. Pencere (30 gün) katmanın kendi penceresi, çarpan (0,5) katmanın alt sınırı; ikisi de tek seçildi,
    başka değer denenmeyecek.
  - Beklenti: EXP-061 katmanının 0,95-1,15 katı; geçme olasılığı ~%10.
- **Kural:** `_seri/EXP-084/vol84.py` (sha256 2800ca5908aa): `vol61.py`'nin (1b7f534b2193) kopyası; tek fark, 30 günlük
  geçmiş varken her pazartesi önceki 30 günün ölçeksiz günlük getirilerinin bileşiği < 1 ise w = 0,5 × w (EXP-061'in
  w'si; en düşük 0,25). s30, medyan, sınırlar ve pazartesi maliyeti (|Δw| × 0,0024) aynı.
- **Veri:** EXP-061'in turtle serileri `_seri/EXP-061/seriA.json` (sha256 342551b22920) ve `seriB.json`
  (23a451fc8d9c).
- **Karar (önceden):** ölçekli oran A'da ve B'de EXP-061 katmanınınkinin (A 0,0071, B 0,0038) en az 1,2 katıysa
  **"yeni katman: momentumlu"**; değilse "Kaldı".
- **Bilgi:** yarılanan hafta sayısı; w ortalaması; blok blok ölçekli getiri ve düşüş; en büyük blok düşüşü.
- **Yürütme:** iki ölçüm, bir kez.
- **Sonuç:** turtle'ın günlük serileri üzerinde bir kez hesap (ölçeksiz oranlar EXP-061'le aynı: A 0,0057, B 0,0030).

  | Blok | Ölçeksiz | EXP-061 katmanı | Momentumlu |
  |---|---|---|---|
  | 2018H1 | +%10,7 / %10,6 | +%15,9 / %10,6 | +%14,5 / %8,9 |
  | 2018H2 | +%13,3 / %28,9 | +%19,6 / %19,5 | +%6,7 / %12,9 |
  | 2019H1 | +%23,4 / %22,7 | +%19,9 / %11,9 | +%18,3 / %12,0 |
  | 2019H2 | +%11,5 / %17,0 | +%4,9 / %17,0 | +%1,3 / %12,9 |
  | 2020H1 | +%157,0 / %22,4 | +%101,7 / %13,3 | +%90,5 / %11,7 |
  | 2020H2 | +%41,0 / %28,8 | +%39,3 / %35,7 | +%33,8 / %28,1 |
  | 2021 | +%110,5 / %40,0 | +%63,5 / %35,2 | +%97,2 / %29,7 |
  | 2022 | +%4,4 / %30,6 | +%35,8 / %27,3 | +%6,2 / %24,1 |
  | 2023 | +%96,7 / %35,5 | +%123,9 / %37,0 | +%129,2 / %28,6 |
  | 2024H1 | −%8,1 / %23,4 | +%8,7 / %23,7 | +%9,8 / %16,0 |

  (getiri / düşüş, günlük seri).
  - **Oranlar (karar):** A ölçekli **0,0087** (EXP-061 katmanı 0,0071; **1,23 kat**; günde %0,113, düşüş %12,9).
    B ölçekli **0,0045** (0,0038; **1,21 kat**; günde %0,135, düşüş %29,7).
- **Önceden yazılan bilgi:** yarılanan hafta A 48 / 131 (%37), B 106 / 207 (%51). w ortalaması A 0,65 (EXP-061
  katmanı 0,81), B 0,87 (1,23); w ≤ 0,5 olan haftalar A %47, B %18; en düşük w'de (0,25) A
  %3, B %1. En büyük blok düşüşü A %12,9 (2018H2 ve 2019H2), B %29,7 (2021): B'de beş bloğun
  hepsi %35'in altında (EXP-061 katmanıyla 2020H2 %35,7 ve 2023 %37,0 üstündeydi).
- **Gözlemler (karardan sonra, bilgi):**
  - Kazanç düşüş tarafından. A'da günlük getiri azaldı (EXP-061 katmanıyla %0,138 → %0,113), düşüş daha çok
    azaldı (%19,5 → %12,9). B'de getiri yaklaşık aynı (%0,139 → %0,135), düşüş %37,0 → %29,7. EXP-082'de görülen
    sakin testere haftaları (2020-08 → 11, 2021-09 → 10) B'de belirgin küçüldü (2020H2 %35,7 → %28,1).
  - A'da maruziyet düşük (w ortalaması 0,65): getiri en çok 2018H2 ve 2019H2'de düştü (+%19,6 → +%6,7, +%4,9 →
    +%1,3), 2020H1'de az (+%101,7 → +%90,5).
  - **Uyarılar:** bu, aynı iki seride denenen beşinci katman tanımı (EXP-065, 078, 080, 082, 084); öncekiler
    0,78-1,03 kat verdi. B eşiğin hemen üstünde (1,206). Kural, EXP-082'de B'nin düşüş aralıkları görüldükten sonra
    seçildi. Geçiş, şansın payı yüksek bir sonuç; katman yeni taban olarak kullanılmadan önce tasarımda hiç
    kullanılmamış bir seride tekrarlanmalı (EXP-085: ikinci kademe vadelilerdeki turtle, 2022 → 2024H1).
- **Karar ve gerekçe:** **Geçti, yeni katman: momentumlu**: ölçekli A 1,23, B 1,21 kat (eşik ikisinde 1,2). Önceden yazılan kurala göre
  katman EXP-061'in yerine geçer; EXP-085'in tekrarına kadar sonraki deneylerin kararı iki katmanla da yazılır.
- **Dosyalar:** `_seri/EXP-084/` (`vol84.py`, sonuçlar) EXP-085'ten sonra silindi; `vol84.py` = `vol61.py` + yukarıdaki
  momentum kuralı (sha256 2800ca5908aa, ön kayıtta tanımlı).

### EXP-085 · Momentumlu katmanın kesit dışı tekrarı: ikinci kademe vadelilerde turtle, 2022 → 2024H1

- **Durum:** Tekrarlanmadı ((a) 0,91, (b) 0,69 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** EXP-084'ün strateji momentumu (turtle'ın son 30 günü eksideyse maruziyet yarıya) gerçek bir etkiyse,
  tasarımda kullanılmamış başka bir turtle portföyünde de EXP-061 katmanından iyi olmalı. EXP-084 sınırda geçti (B
  1,206), aynı serilerde beşinci katman tanımıydı ve kural B'nin düşüş aralıkları görüldükten sonra seçilmişti.
  - Örnekler (iki fiyat kaynağı, aynı coinler):
    - (a) İkinci kademe vadeliler (her blokta hacimce 81-160. sıradakiler), vadeli fiyatlar: EXP-067'nin turtle
      raporları (2022, 2023, 2024H1; 49 / 63 / 71 sembol). EXP-061 katmanıyla ölçekli oran 0,0084.
    - (b) Aynı coinler spot fiyatlarıyla: EXP-069'un ikinci kademe spot raporları (54 / 66 / 74 sembol). EXP-061
      katmanıyla 0,0027.
  - İki örnek aynı coinlerde ve aynı dönemde, birbirinden bağımsız değil; dönem B'nin son üç bloğuyla çakışıyor (aynı
    piyasa). Kesit farklı: bu portföylerin işlemleri B'ninkilerden ayrı. EXP-084'ün tasarımında görülen düşüş
    aralıkları (2020-08 → 11, 2021-09 → 10) bu dönemin dışında.
  - **Sızıntı:** bu iki portföyün EXP-061 katmanlı oranlarını ve blok sonuçlarını biliyorum (EXP-067, 069); 30 günlük
    strateji getirileri hiç hesaplanmadı.
  - Beklenti: kat 0,95-1,25; "tekrarlandı" olasılığı ~%35.
- **Eğriler:** mevcut raporlardan elle kontrol modeli (`_seri/portfoy_modeli.py`, sha256 41e9a9252787; turtle kuralı
  EXP-067 / 069'dan beri değişmedi): (a) `futures 24 150 turtle`, (b) `spot 24 150 turtle`
  (`_seri/EXP-085/model85.sh`, sha256 807223456165). İşlemler raporla birebir olmalı (EXP-069'da (b) 2023'te
  bilinen tek işlemlik yuvarlama farkı: 192 / 193).
- **Hesap:** her örnek için `vol61.py egri` (sha256 1b7f534b2193) → aynı günlük seride `vol61.py olc` (EXP-061 katmanı)
  ve `_seri/EXP-084/vol84.py olc` (sha256 2800ca5908aa, momentumlu). Kat = momentumlu ölçekli oran / EXP-061 katmanlı
  ölçekli oran.
- **Karar (önceden):**
  - (a) ve (b)'nin ikisinde de kat ≥ 1,1 → **"Tekrarlandı"**: momentumlu katman seride taban.
  - Birinde kat < 1,0 → **"Tekrarlanmadı"**: taban EXP-061 katmanına döner; EXP-084'ün geçişi şansa yazılır.
  - Diğer durumlarda **"Kısmen"**: momentumlu katman taban kalır, sonraki deneylerin kararı iki katmanla da yazılır.
- **Bilgi:** iki katmanla blok blok ölçekli getiri ve düşüş; yarılanan hafta sayısı; w ortalaması.
- **Yürütme:** altı blok modeli (ağ hatasında blok yeniden), iki örnek × iki katman, bir kez.
- **Sonuç:** model eğrileri, günlük seri, iki katman aynı seride.

  | Örnek, blok | Ölçeksiz | EXP-061 katmanı | Momentumlu |
  |---|---|---|---|
  | (a) vadeli 2022 | +%5,2 / %20,9 | +%17,1 / %27,2 | +%9,0 / %24,6 |
  | (a) vadeli 2023 | +%205,9 / %36,6 | +%228,3 / %27,1 | +%199,2 / %19,3 |
  | (a) vadeli 2024H1 | +%59,4 / %27,7 | +%103,5 / %16,1 | +%65,1 / %14,1 |
  | (b) spot 2022 | −%14,9 / %26,6 | −%21,3 / %36,4 | −%21,4 / %32,3 |
  | (b) spot 2023 | +%44,8 / %45,2 | +%81,4 / %34,7 | +%46,2 / %22,5 |
  | (b) spot 2024H1 | +%29,4 / %24,4 | +%71,8 / %21,6 | +%50,7 / %17,4 |

  (getiri / düşüş, günlük seri).
  - **Oranlar (karar):** (a) EXP-061 katmanıyla 0,0084 (günde %0,229, düşüş %27,2), momentumlu
    **0,0076** (günde %0,187, düşüş %24,6): **0,91 kat**. (b) 0,0027 (%0,100, %36,4),
    momentumlu **0,0019** (%0,061, %32,3): **0,69 kat**.
- **Bilgi:** yarılanan hafta (a) 55 / 129, (b) 71 / 129. w ortalaması (a) 1,05 → 0,78, (b)
  1,05 → 0,73.
- **Kontrol:** elle kontrol (a) 172 / 186 / 96 işlemde birebir (2023 ilk denemede ağ hatasıyla çıktı vermeden durdu,
  yeniden çalıştı); (b) 190 / 193 / 103 işlemin 2023'teki biri dışında birebir: API3USDT long'un stopu modelde bir mum
  sonra, EXP-069'da bilinen yuvarlama farkı; bitiş sermayeleri birebir.
- **Gözlemler (karardan sonra, bilgi):**
  - Katman iki örnekte de düşüşü biraz azaltıp getiriyi çok kesiyor. (a)'da en büyük düşüş 2022'de %27,2 → %24,6,
    ama 2023 +%228 → +%199 ve 2024H1 +%104 → +%65. (b)'de 2022'nin düşüşü %36,4 → %32,3, 2023 ve 2024H1'in getirisi
    yaklaşık yarıya.
  - EXP-084'teki kazanç büyük ölçüde B'nin 2020-2021 testere haftalarından geliyordu; kural bu aralıklar görüldükten
    sonra seçilmişti. Aynı serilerde beş katman tanımının en iyisinin sınırda geçmesi seçim yanlılığıyla
    açıklanabiliyor; tekrar bunu doğruluyor.
  - Buna karşılık EXP-061'in oynaklık katmanı bu tasarım dışı portföylerde güçlü tekrarlanıyor: ölçeksizden ölçekliye
    (a) 0,0050 → 0,0084 (1,69 kat), (b) 0,0011 → 0,0027 (2,38 kat); A ve B'de 1,25 ve 1,27 kattı. Serinin kesit
    dışında da tutan tek kazancı bu katman.
- **Karar ve gerekçe:** **Tekrarlanmadı**: (a) 0,91, (b) 0,69 kat; ikisi de 1,0'ın altında. Önceden yazıldığı gibi taban EXP-061
  katmanına döner; EXP-084'ün geçişi şansa yazılır.
- **Dosyalar:** `_seri/EXP-085/` (`model85.sh`, eğriler, sonuçlar) ve `_seri/EXP-084/` (`vol84.py`) silindi. `_seri/` git'te
  tutulmuyor; ikisinin tanımı ve sha256'ları ön kayıtlarında.

### EXP-086 · Turtle'a doruk çıkışı (bir günde 3N'lik hareket pozisyonu kapatır), 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 0,80, B 1,13 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Turtle'ın kârı birkaç büyük trendden geliyor, ama çıkış 10 günlük kanalla: trend dönünce kârın bir kısmı
  kanal kırılana kadar geri veriliyor. Kriptoda trendler sık sık dikey bir hareketle (tek günde ortalama günlük aralığın
  birkaç katı) biter. Pozisyon yönünde bir günde 3N'yi aşan kapanış hareketinde çıkmak, dönüşte geri verilecek kârı
  korur.
  - Bedeli: dikey hareket trendin başında ve ortasında da olur; orada çıkış kazananı keser. Strateji çıkıştan sonra
    düzdür ve turtle'ın giriş kuralı aynen işler: kapanış doruk mumunun tepesini de içeren 20 günlük kanalı aşarsa
    pozisyon yeni 2N stopla geri alınır (trend sürerse kesinti iki işlem maliyetine ve yeni stopa iner).
  - **Sızıntı:** turtle'ın R dağılımını ve kârın büyük trendlerden geldiğini biliyorum; çıkışlardan önceki günlük
    hareketlere ve doruk günlerine bakmadım. Eşik (3N, bir gün) tek seçildi, bu verilerde ayarlanmadı; başka eşik
    denenmeyecek.
  - Beklenti: ölçekli oran turtle'ın 0,9-1,15 katı; geçme olasılığı ~%8.
- **Strateji:** `python/strategies/donchian_turtle_cx.py` (sha256 54e71f679746), boş `params` (20 / 10 / 20 gün, 2,0,
  `cx_n` 3,0).
  - `donchian_turtle_ls` 1.0'ın kuralları aynen; tek fark: pozisyondayken kanal çıkışı yoksa ve long'da son mumun
    kapanışı bir gün önceki (4h'de 6 mum önceki) kapanışın en az `cx_n` × N üstündeyse (short'ta altındaysa) kapanışta
    çıkış kararı, sonraki mumun açılışında çıkış. N o mumdaki 20 günlük N (sondan hizalı günlük gruplar).
  - Sınama, test dönemlerinin dışında: 2025-01 → 2025-06, 8 büyük vadeli, 4 pozisyon, `--no-log` (kayda yazılmadı).
    Elle kontrol modeli raporun 22 işleminin hepsini birebir verdi; karşılaştırılan işlemler arasında iki doruk çıkışı
    var (ADAUSDT, ETHUSDT).
  - Komşuluk `entry_days`, `exit_days`, `stop_n`, `cx_n` ±%20 (`cx_n` 2,4 / 3,6): 8 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatası ya da Windows çökme koduyla
  rapor yazılmadan duran blok yeniden çalıştırılır), `--show-holdout`, 10 pozisyon, `4h`, pencere 150 mum; A ve B'nin
  evrenleri ve ayarları EXP-063'teki gibi. `_seri/EXP-086/`: `ayar_A.json` (sha256 c802a116a294), `ayar_B.json`
  (e11091fcde5d). Kontrol A′ (EXP-038) ve C′ (EXP-037).
- **Karar (önceden):** elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256 1b7f534b2193) `egri` ve
  `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"geçti"**; değilse "Kaldı".
  - Geçerse taban olmadan önce kesit dışı tekrar (EXP-085'teki gibi): ikinci kademe vadelilerde (EXP-067 / EXP-069'un
    evrenleri ve dönemi) aynı karşılaştırma, ikisinde de 1,0 katın üstünde olmalı.
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d; `kriter.json`, sha256 b4c305322ce4: `sides` both,
    `neighborCount` 8), A ve B'de ayrı ayrı: ikisinde de 10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı
    değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye `turtle_cx` kuralı eklendi (`CX_N`; EXP-083'ün 1h girişinden sonra;
  sha256 567258dd82c2, EXP-083'ün modelleri bitene kadar aynı içerikli kopyadan çalışır): 10 blok (`spot 48 150
  turtle_cx`, `futures 24 150 turtle_cx`; `_seri/EXP-086/model86.sh`, sha256 4f86b51581f3); işlemler ve bitiş
  sermayesi birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, long / short, ortalama süre, en iyi 10 işlemin R toplamı; turtle'daki
  karşılığından (aynı sembol, yön, giriş zamanı) önce `signal` ile kapananların sayısı, ortalama R'si ve
  karşılıklarınınki (A′ / C′ ile; `_seri/EXP-086/bilgi86.py`, sha256 8f6d1c59e7b3).
- **Yürütme sırası:** EXP-083'ün motor çalışmaları bittikten sonra A'nın beş, B'nin beş bloğu, her biri bir kez; elle
  kontrol (eğriler dahil); oranlar ve karar; kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez (A 2019H2 ve B 2023 ilk denemede rapor yazılmadan durdu, ikincide
  tamamlandı; kayıtta blok başına bir satır). Her hücre blok getirisi / blok içi en büyük düşüş (model eğrisi, günlük).

  | Blok | Ölçeksiz | EXP-061 katmanıyla | Turtle (A′ / C′, rapor) |
  |---|---|---|---|
  | 2018H1 | +%11,7 / %8,4 | +%14,8 / %8,4 | +%10,7 / %10,7 |
  | 2018H2 | +%1,0 / %30,5 | +%4,3 / %21,1 | +%13,3 / %30,6 |
  | 2019H1 | +%27,2 / %13,6 | +%25,9 / %9,2 | +%23,4 / %22,7 |
  | 2019H2 | +%19,7 / %12,6 | +%18,2 / %10,9 | +%11,5 / %17,4 |
  | 2020H1 | +%104,2 / %15,2 | +%66,1 / %10,4 | +%157,0 / %22,7 |
  | A oran | 0,0045 (turtle 0,0057) | **0,0056 (turtle 0,0071; 0,80 kat)** | |
  | 2020H2 | +%66,2 / %22,6 | +%55,3 / %29,4 | +%41,0 / %29,0 |
  | 2021 | +%113,2 / %25,0 | +%63,8 / %43,4 | +%110,5 / %41,1 |
  | 2022 | +%14,6 / %16,0 | +%27,8 / %24,4 | +%4,4 / %31,7 |
  | 2023 | +%190,4 / %33,0 | +%267,9 / %29,2 | +%96,7 / %37,1 |
  | 2024H1 | +%3,0 / %22,4 | +%22,7 / %20,6 | −%8,1 / %26,2 |
  | B oran | 0,0052 (turtle 0,0030) | **0,0043 (turtle 0,0038; 1,13 kat)** | |

  - Günlük: A ölçeksiz %0,138, ölçekli %0,119 (düşüş %21,1); B ölçeksiz %0,172, ölçekli %0,185 (düşüş %43,4). Katmanın
    w ortalaması A 0,81, B 1,19 (B'de haftaların %11'i üst sınırda).
  - Elle kontrol: 10 blokta işlemler ve bitiş sermayesi birebir (A 429, B 919 işlem; doruk çıkışı A 94, B 169 kez).
  - Kriterler: A 9/10 (yalnız K10 kaldı; "sağlam ama hedefin altında"), B 8/10 (K5 %54,3 ve K10 kaldı). Komşuluklar
    artı (`cx_n` 2,4 / 3,6 dahil).
  - Bilgi: maliyet ×1,5'te getiri her blokta artı kaldı (A 2018H2 +%0,1). İşlem A 429 (turtle 326), B 919 (752); ort.
    R A +0,357 (turtle +0,602), B +0,371 (+0,331); ort. süre A 14,6 gün (20,4), B 14,7 (18,3); en iyi 10 işlemin R
    toplamı A 68,9 (109,4), B 194,6 (201,7). Turtle'daki karşılığından önce `signal` ile kapanan A 48, B 86 işlem:
    ort. R A +2,18 (karşılıkları +3,35), B +2,95 (+3,48); karşılık daha iyi biten A 19, B 33.
- **Gözlemler:**
  - Doruk çıkışı kazananları kesiyor: erken kapananlar turtle'daki karşılıklarından ortalama A'da 1,2R, B'de 0,5R az
    kazandı. Kenar kaybı A'da açık (ort. R +0,60 → +0,36, 2020H1'in büyük trendi +%157 → +%104).
  - B'deki ölçeksiz kazanç (0,0030 → 0,0052) doğrudan çıkıştan değil, zincirlemeden: kesilen pozisyonların yerine yeni
    kırılımlar giriyor (752 → 919 işlem) ve düşüşler kısalıyor (raporlarda en büyük blok düşüşü %41,1 → %34,5; 2022 ve 2024H1 artıya
    dönüyor). Bu, yerlerin hep dolu olduğu B'ye özgü; A'da yer boş kaldığından aynı etki yok.
  - Katman B'de oranı düşürüyor: doruk çıkışı portföy oynaklığını sakin dönemlerde daha da azaltıyor, katman w'yi
    büyütüyor (haftaların %11'i 2 kat) ve 2021'in düşüşü %25'ten %43'e çıkıyor. Ölçeksiz B (0,0052) EXP-061 katmanlı
    turtle'dan (0,0038) yüksek, ama A'da 0,0045 < 0,0071; önceden yazılan karar ölçekli oranla ve iki dönemde.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 0,80, B 1,13 kat (eşik ikisinde 1,2). Ölçeksiz B'nin yüksekliği sonradan
  bir bulgu; katmansız doruk çıkışı ayrı bir hipotez olarak ancak yeni (görülmemiş) veride sınanabilir, bu
  dönemlerde değil.
- **Dosyalar:** `python/strategies/donchian_turtle_cx.py` kaldırıldı (commit 734e983'te duruyor). `_seri/EXP-086/`
  (ayarlar, `model86.sh`, `bilgi86.py`, eğriler, sonuçlar) silindi; `_seri/` git'te tutulmuyor, tanımları ve sha256'ları
  ön kayıtta. Modelin `turtle_cx` kuralı `_seri/portfoy_modeli.py`'de kalıyor.

### EXP-087 · Turtle + delta-nötr fonlama taşıması aynı sermayede (yığma), B: 2020-07 → 2024-06

- **Durum:** Kaldı (k = 1'de 1,17 kat; eşik 1,2). Ölçüm sabitlendiği gibi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım hesaplamadan önce yazıldı)
- **Hipotez:** Turtle'ın vadeli pozisyonları sermayeyi değil marjini kullanıyor; sermayenin çoğu cüzdanda boş duruyor.
  EXP-027'nin delta-nötr taşıması (vadeli short + aynı adette spot long) 1x'te yılda +%8,6, düşüşü ≤ %0,24: getirisi
  fiyat yönünden değil fonlamadan. İkisi aynı sermayede çalışırsa taşıma, turtle'ın düşüşünü neredeyse büyütmeden
  getirisine eklenir; oran (günlük getiri / en büyük blok düşüşü) yükselir.
  - Gerçekleşme (k = 1): EXP-027'deki gibi çift başına vadeli tutar sermaye / 10 / 2, spot bacak aynı tutar (spot
    cüzdanında; en fazla sermayenin yarısı). Kalan yarı USDT vadeli cüzdanında çapraz marjin: taşımanın short'ları ve
    turtle'ın pozisyonları aynı marjini kullanır. Turtle'ın büyüklüğü toplam sermayeden (risk bazlı) aynen. Aynı
    sembolde turtle long ve taşıma short'u için hedge modu (iki yönlü pozisyon) gerekir. Portföy marjininde (spot
    teminat) spot bacak da teminat olur ve aynı sermaye iki kat çift taşır (k = 2; yalnız bilgi).
  - Riskler: taşıma short'u ani yükselişte vadeli cüzdandan zarar yazar, karşılığındaki spot kâr ayrı cüzdanda kalır
    (likidasyon riski; bu hesapta yok). Turtle'ın büyük düşüşleri 2020-08 → 11 ve 2021-09 → 10'da; taşıma o
    aylarda düşüşü kısmaz, sadece getiriyi artırır.
  - **Sızıntı:** iki seri de biliniyor (EXP-027 bileşik +%38,8, turtle B katmanlı günde %0,139, düşüş %37,0); sonuç
    büyük ölçüde aritmetik: taşıma günde ~%0,02 ekler, düşüş az değişir, k = 1'de oran ~1,15 kat bekleniyor. Deney
    bir yapı taşının değerini kayda geçirmek için; başka k ya da taşıma ayarı denenmeyecek.
  - Beklenti: k = 1'de 1,10-1,20 kat; geçme olasılığı ~%30. Geçse de hedefin (günde %0,5) çok altında.
- **Veri:** turtle B'nin günlük serisi `_seri/EXP-061/seriB.json` (sha256 23a451fc8d9c; EXP-061 katmanı `vol61.olc`
  ile, sha256 1b7f534b2193). EXP-027'nin raporları (`data/experiments/EXP_027_Delta_notr_fonlama_1d_<blok>_…json`;
  2020H2 cb1d09b8f089, 2021 f2eba29bda20, 2022 12ca350bf71e, 2023 98bd5b41ba1d, 2024H1 44b1aa1a4708).
- **Ölçüm:** `_seri/EXP-087/yigma87.py` (sha256 827745683b30). Taşıma serisi: her işlemin net kârı (iki bacak,
  komisyon, kayma, fonlama; rapordaki `netPnl`) giriş gününden çıkış gününe (hariç, en az bir gün) eşit dağıtılır;
  günlük getiri = o günün kârı / gün başındaki taşıma sermayesi (blok başında 1000). Yığılmış günlük getiri = turtle'ın
  katmanlı getirisi + k × taşıma getirisi. Oran vol61 ile aynı (blokların bileşiğinin günlüğü / en büyük blok
  düşüşü).
  - Kontrol: k = 0 EXP-061'in B oranını (0,0037668339…) birebir vermeli; her bloğun taşıma serisi raporun bitiş
    sermayesine eşit bitmeli (blok dışına düşen kâr sıfır olmalı).
  - Dağıtım taşımanın işlem içi fiyat farkı oynamalarını düzleştirir; taşımanın düşüşü olduğundan az görünür (EXP-027'de
    ≤ %0,24, yığılmış düşüşü belirleyen turtle).
- **Karar (önceden):** k = 1'de oran EXP-061 B tabanının (0,0038) en az 1,2 katıysa **"geçti: yapı taşı (yalnız B)"**;
  değilse "Kaldı". Geçerse taban değişmez (A'da vadeli yok, bağımsız tekrar yok); paper ya da canlı öncesi Binance'in
  marjin kurallarıyla (hedge modu, çapraz marjin, likidasyon) ayrıca doğrulanmalı.
- **Bilgi (karar değil):** k = 2'nin oranı; blok blok getiri ve düşüş; taşımanın tek başına oranı; turtle ile günlük
  korelasyon.
- **Yürütme:** bir kez.
- **Sonuç:** bir kez hesap. Her hücre blok getirisi / blok içi en büyük düşüş.

  | Blok | Turtle, EXP-061 katmanı (k = 0) | + taşıma (k = 1) | + iki kat taşıma (k = 2, bilgi) | Taşıma tek başına |
  |---|---|---|---|---|
  | 2020H2 | +%39,3 / %35,7 | +%48,9 / %34,3 | +%59,2 / %33,0 | +%6,9 / %0,01 |
  | 2021 | +%63,5 / %35,2 | +%98,9 / %31,7 | +%141,8 / %30,8 | +%21,7 / %0,02 |
  | 2022 | +%35,8 / %27,3 | +%35,7 / %27,3 | +%35,7 / %27,3 | −%0,03 / %0,05 |
  | 2023 | +%123,9 / %37,0 | +%128,6 / %36,8 | +%133,5 / %36,6 | +%2,1 / %0,06 |
  | 2024H1 | +%8,7 / %23,7 | +%13,4 / %22,4 | +%18,3 / %21,1 | +%4,3 / %0,00 |
  | Günlük / en büyük düşüş | %0,139 / %37,0 | %0,162 / %36,8 | %0,184 / %36,6 | %0,023 / %0,06 |
  | Oran | 0,0038 | 0,0044 (1,17 kat) | 0,0050 (1,34 kat) | 0,37 |

  - Kontrol: k = 0 EXP-061'in B oranını birebir verdi (0,0037668339). Taşıma serisi her blokta raporun işlem
    toplamına (`netPnl` istatistiği) birebir eşit bitti; blok dışına kâr düşmedi. Raporun bitiş sermayesi, blok sonunda
    açık çift kalan dört blokta (2020H2 10, 2021 2, 2023 10, 2024H1 6 çift) işlem toplamından 0,22-0,68 USDT yüksek
    (açık çiftlerin bitiş değerlemesi; işlem satırları çıkış maliyetini içeriyor). Ön kayıt "bitiş sermayesine eşit"
    diyordu; fark ≤ %0,07. Rapor bitişleri kullanılınca (fark bloğun son gününe) k = 1 1,168 kat: karar değişmiyor.
  - Taşıma ile turtle'ın günlük korelasyonu 0,04.
- **Gözlemler:**
  - Taşımanın getirisinin çoğu 2021'de (+%21,7); 2022 ve 2023'te fonlama tabandaydı ve taşıma neredeyse hiç çift
    açmadı. Turtle'ın en büyük blok düşüşü 2023'te (%37,0): taşıma orada +%2,1 ekledi, düşüşü ancak 0,2 puan kıstı.
    Oran düşüşün paydasında kaldığı için kazanç getirideki artışla sınırlı (günde %0,139 → %0,162).
  - Portföy marjininde iki kat çift (k = 2) 1,34 kat ve günde %0,184 verirdi. Bu, spot bacağın teminat sayılmasına ve
    hedge modunun likidasyon riskine dayanıyor; hesapta likidasyon yok. Önceden yazıldığı gibi bilgi.
  - Taşıma hedef yolunda bir kaldıraç değil: k = 2'de bile günde %0,18, hedefin (%0,5) üçte biri.
- **Karar ve gerekçe:** **Kaldı**: k = 1'de 1,17 kat (eşik 1,2). Taban EXP-061 katmanlı turtle olarak kalıyor. Taşıma
  ileride canlı bir sistemde aynı sermayeye eklenebilecek düşük riskli bir getiri (B'de günde ~%0,02), ama oranı eşiğe
  taşımıyor.
- **Dosyalar:** `_seri/EXP-087/` (`yigma87.py`, `sonuc87.json`) silindi; `_seri/` git'te tutulmuyor, betiğin tanımı ve
  sha256'sı ön kayıtta (commit b15b392).

### EXP-088 · İkili momentum (piyasa rejimi + sembol arası), yalnız long, haftalık, 4h, en fazla 10 pozisyon, iki dönem: 2018-01 → 2020-06 spot ve 2020-07 → 2024-06 vadeli

- **Durum:** Kaldı (ölçekli A 0,30, B 0,32 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-05 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez:** Turtle her coinde ayrı kanal kırılımı bekliyor; piyasanın genel yönüne bakmıyor ve ayı piyasasında da
  long kırılımları alıp stoplanıyor. İkili momentum (Antonacci, "Dual Momentum Investing", 2014) iki filtreyi birleştirir:
  mutlak momentum (piyasa son L günde yükseldiyse yatırımda kal, yoksa nakit) ve göreli momentum (yükselen piyasada
  en güçlüleri tut). Kriptoda piyasa getirisinin 1-4 haftalık momentumu (Liu ve Tsyvinski, "Risks and Returns of
  Cryptocurrency", RFS 2021) ve sembol arası momentum (Liu, Tsyvinski ve Wu, JF 2022) raporlandı. Haftalık rejim
  kapısı ayı dönemlerini toptan dışarıda bırakır; yükselişte en güçlü 10 coin tutulur.
  - Turtle'dan farkı: tek tek kırılım yerine haftalık seçim, piyasa düzeyinde kapı, yalnız long. Stop 3N (EXP-046'daki
    gibi, yalnız aşırı hareketlere karşı).
  - Bilinen riskler: hafta içi çöküşte (2021-05) kapı ancak sonraki pazartesi kapanır; her hafta bütün pozisyonlar
    kapanıp yeniden açılır (maliyet). A'nın listeleri küçük (2018-2019'da 5-19 sembol): seçim zayıf, kapı ağır basar.
  - **Sızıntı:** EXP-046'da (B, piyasadan arındırılmış sembol arası momentum, iki yönlü) long tarafın ortalama R'si
    +0,082, short −0,015 idi: long tarafın artı olduğunu biliyorum. EXP-066'da turtle'a piyasa rejimi filtresi
    kaldı (0,76 / 0,48 kat). Dönemlerin genel seyrini (2018 ve 2022 ayı, 2019-H1, 2021 ve 2023 yükseliş) biliyorum:
    yalnız long + rejim kapısının yükseliş yıllarında kazanacağı tahmin edilebilir; kriterlerde K6 (her blokta BTC
    al-tut'tan fazlası) ve blok blok sonuç buna karşı. L (14 gün) ve stop (3N) EXP-046'dan aynen; kapı aynı L'yle, yeni
    ayar yok.
  - Beklenti: ölçekli oran turtle'ın 0,6-1,1 katı; geçme olasılığı ~%7.
- **Strateji:** `python/strategies/xs_dual_momentum.py` 1.0 (sha256 da0ba6f83ca4; commit 23fd7f5), boş `params`
  (`lookback_days` 14, `atr_days` 20, `stop_n` 3).
  - `xs_momentum` 1.0'ın (EXP-046) kuralları; farklar: pozisyon yokken kapanışı pazartesi 00:00 UTC olan mumda M =
    mkt − mkt_L > 0 ve RS = ln(c / c_L) − M > 0 ise long (sembolün kendi getirisi de artı); short yok; puan RS.
    Çıkış pazar 20:00 mumunun kapanışında karar, sonraki açılışta (her pazartesi yerler boş, yeniden seçilir); stop
    sinyal kapanışından 3N, taşınmaz.
  - Piyasa endeksi `--market-index` (EXP-046'nın aracı; EXP-066'dan sonra kaldırılmıştı, 23fd7f5'te geri geldi):
    testteki sembollerin eşit ağırlıklı log endeksi, mumun kapanışında. Uçtan uca test raporu doğrudan
    `portfolio_backtest` ile aynı veriyor ve endeks yokken strateji işlem açmıyor.
  - Sınama, test dönemlerinin dışında: 2025-01 → 2025-06, 8 büyük vadeli, 4 pozisyon, `--no-log` (kayda yazılmadı).
    İlk sınama endeks seçeneği araçta yokken çalıştı ve hiç işlem açmadı (araç bilinmeyen seçeneği sessizce yok
    sayıyor); seçenek geri gelince 34 işlem, elle kontrol modeli 34'ünü birebir ve bitiş sermayesini aynı verdi.
  - Komşuluk `lookback_days` (11 / 17 gün) ve `stop_n` (2,4 / 3,6) ±%20: 4 komşu.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatası ya da Windows çökme koduyla
  rapor yazılmadan duran blok yeniden çalıştırılır), `--show-holdout`, 10 pozisyon, `4h`, pencere 150 mum, `--score=quality
  --market-index`; A ve B'nin evrenleri ve ayarları EXP-063'teki gibi. `_seri/EXP-088/`: `ayar_A.json` (sha256
  109c3cbb2918), `ayar_B.json` (4c298194a2ad).
- **Karar (önceden):** elle kontrol modelinin eğrileri → `_seri/EXP-061/vol61.py` (sha256 1b7f534b2193) `egri` ve
  `olc`; günlük çözünürlük, EXP-061 katmanıyla.
  - Ölçekli oran A'da ve B'de ölçekli turtle'ın (A 0,0071, B 0,0038) en az 1,2 katıysa **"geçti"**; değilse "Kaldı".
    Geçerse taban olmadan önce kesit dışı tekrar (ikinci kademe vadeliler, EXP-085'teki gibi), ikisinde de 1,0 katın
    üstünde olmalı.
  - Serinin kriterleri (`_seri/kriterler.py`, sha256 0247cb56a98d), tek yönlü (long): `kriter_A.json` (sha256
    668e83f991f2), `kriter_B.json` (f17edde5e6f1); `neighborCount` 4, `btcBlocks` blok başına BTC al-tut getirisi (%;
    A spot, B vadeli; ilk açılıştan son kapanışa, günlük mumlar): 2018H1 −53,41, 2018H2 −42,06, 2019H1 +193,26,
    2019H2 −33,71, 2020H1 +27,01, 2020H2 +216,8, 2021 +59,63, 2022 −64,21, 2023 +155,87, 2024H1 +53,46. İkisinde de
    10/10 → "Hedefe ulaştı" (ileriye dönük paper'a hazır, canlı değil).
- **Elle kontrol:** `_seri/portfoy_modeli.py`'ye `xsdual` kuralı (EXP-086'nın `turtle_cx`'inden sonra; sha256
  34a3cf9d6f20, EXP-086'nın modelleri bitene kadar aynı içerikli kopyadan çalışır): 10 blok (`spot 48 150 xsdual`,
  `futures 24 150 xsdual`, `STOP_N=3`; `_seri/EXP-088/model88.sh`, sha256 d43ff4a5c4fb); işlemler ve bitiş sermayesi
  birebir olmalı.
- **Bilgi (karar değil, önceden yazıldı):** ölçeksiz oran (turtle A 0,0057, B 0,0030); maliyet ×1,5'te getiri; blok blok
  getiri ve düşüş; işlem sayısı, ortalama R, stop payı, ortalama süre; girişli hafta sayısı; turtle ile günlük
  korelasyon (EXP-061'in serileriyle; `_seri/EXP-088/bilgi88.py`, sha256 1b0b0a1b1f68).
- **Yürütme sırası:** EXP-086'nın motor çalışmaları bittikten sonra A'nın beş, B'nin beş bloğu, her biri bir kez;
  elle kontrol (eğriler dahil); oranlar ve karar; kriterler, bilgi.
- **Sonuç:** maliyet ×1, her blok bir kez (A 2019H2 ve B 2023 ilk denemede rapor yazılmadan durdu, ikincide
  tamamlandı; kayıtta blok başına bir satır). Her hücre blok getirisi / blok içi en büyük düşüş (model eğrisi, günlük).

  | Blok | Ölçeksiz | EXP-061 katmanıyla | Girişli hafta |
  |---|---|---|---|
  | 2018H1 | +%2,0 / %3,2 | +%0,3 / %3,7 | 7 / ~25 |
  | 2018H2 | −%17,2 / %18,5 | −%13,3 / %14,9 | 9 / ~26 |
  | 2019H1 | +%7,6 / %11,8 | +%4,2 / %5,5 | 12 / ~25 |
  | 2019H2 | −%17,5 / %21,3 | −%10,1 / %13,6 | 8 / ~26 |
  | 2020H1 | +%75,5 / %14,5 | +%63,6 / %14,5 | 17 / ~26 |
  | A oran | 0,0014 (turtle 0,0057) | **0,0021 (turtle 0,0071; 0,30 kat)** | |
  | 2020H2 | +%63,3 / %14,9 | +%63,1 / %13,3 | 17 / ~26 |
  | 2021 | +%22,7 / %27,3 | +%23,0 / %33,4 | 33 / ~52 |
  | 2022 | −%26,3 / %27,4 | −%30,2 / %33,6 | 20 / ~52 |
  | 2023 | +%23,6 / %30,4 | +%33,6 / %32,8 | 30 / ~52 |
  | 2024H1 | −%5,6 / %17,6 | −%4,1 / %19,8 | 10 / ~24 |
  | B oran | 0,0012 (turtle 0,0030) | **0,0012 (turtle 0,0038; 0,32 kat)** | |

  - Günlük ölçekli: A %0,032 (düşüş %14,9), B %0,040 (düşüş %33,6).
  - Elle kontrol: 10 blokta işlemler ve bitiş sermayesi birebir (A 394, B 1.089 işlem).
  - Kriterler: A 5/10 (K3, K4, K5, K6, K10 kaldı; K6'da 2019H1 BTC al-tut'un 185 puan altında), B 6/10 (K4, K5, K6,
    K10 kaldı; K6'da beş bloğun dördünde BTC al-tut'un altında, toplam −344 puan).
  - Bilgi: ort. R A +0,081, B +0,062 (maliyet ×1,5'te +0,076 / +0,057); stop payı %11; ort. süre 6,4 gün; turtle ile
    günlük korelasyon A 0,69, B 0,65.
- **Gözlemler:**
  - Rejim kapısı yükselişlerde açılıyor (B 2021'de 52 haftanın 33'ü), ama haftalık tutuş bir trendin yalnız ilk
    haftalarını alıyor: her pazartesi yeniden seçim, kazanan pozisyonlar da kapanıyor. Turtle aynı trendleri
    haftalarca taşıyor (ort. süre ~18-20 gün, ort. R +0,33-0,60); burada işlem başına kenar (+0,06-0,08R) maliyetin
    hemen üstünde.
  - Kapı ayı dönemlerini tam kesmiyor: 2022'de 20 hafta açıldı ve blok −%26; ayı piyasasındaki kısa yükselişler
    14 günlük kapıyı açıp hemen kapanıyor.
  - Turtle'la ilişki yüksek (0,65-0,69): aynı piyasa hareketine daha kötü bir giriş-çıkış yapısıyla bahis. Birleşim
    için de umut yok.
- **Karar ve gerekçe:** **Kaldı**: ölçekli A 0,30, B 0,32 kat (eşik ikisinde 1,2).
- **Dosyalar:** `python/strategies/xs_dual_momentum.py` ve geri getirilen `--market-index` seçeneği (23fd7f5) geri
  alındı (23fd7f5'te duruyor). `_seri/EXP-088/` (ayarlar, kriterler, `model88.sh`, `bilgi88.py`, eğriler, sonuçlar)
  silindi; tanımları ve sha256'ları ön kayıtta. Modelin `xsdual` kuralı `_seri/portfoy_modeli.py`'de kalıyor.
  - Araç notu: deney raporu tanımadığı seçeneği hata vermeden yok sayıyor; ilk sınama bu yüzden endekssiz koştu ve
    hiç işlem açmadı (sınamada yakalandı).

### EXP-089 · Doruk çıkışının kesit dışı sınaması (katmansız): ikinci kademe vadeliler, 2022 → 2024H1

- **Durum:** Tekrarlanmadı ((a) 0,60, (b) 0,72 kat). Ayar çalıştırmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç 2026-12-05, bitiş 2026-12-06 ("Sonuç"tan önceki kısım çalıştırmadan önce yazıldı)
- **Hipotez (sonradan bulgu, EXP-086):** doruk çıkışı B'de ölçeksiz oranı 0,0030'dan 0,0052'ye çıkardı (1,74 kat; her
  blok artı), A'da düşürdü (0,79 kat); EXP-061 katmanı B'de kazancı geri aldı. Önerilen mekanizma: yerlerin hep dolu
  olduğu vadeli portföyde doruk çıkışı yeri boşaltıyor, yerine taze bir kırılım giriyor (B'de işlem 752 → 919) ve
  düşüşler kısalıyor. Gerçekse tasarımda hiç kullanılmamış başka bir vadeli portföyde de katmansız turtle'dan iyi
  olmalı.
  - Örnekler (EXP-085'teki gibi, aynı coinler, iki fiyat kaynağı): ikinci kademe vadeliler (her blokta hacimce
    81-160. sıradakiler; 54 / 66 / 74 sembol), (a) vadeli fiyat ve geçmiş fonlama, (b) spot fiyat ve sabit fonlama.
    Kontrol aynı coinlerde düz turtle: (a) EXP-067'nin turtle raporları, (b) EXP-069'un ikinci kademe spot raporları
    (yeniden çalışmıyor).
  - İki örnek bağımsız değil (aynı coinler ve dönem); dönem B'nin son üç bloğuyla çakışıyor (aynı piyasa), kesit farklı.
  - **Sızıntı:** iki kontrol portföyünün sonuçlarını biliyorum (EXP-067 / 069 / 085; ölçeksiz (a) 2022 +%5,2, 2023
    +%205,9, 2024H1 +%59,4; (b) 2022 −%14,9, 2023 +%44,8). Doruk çıkışı bu coinlerde hiç çalıştırılmadı. Hipotez
    EXP-086'nın B sonucunu görünce kuruldu; ayar (3N, bir gün) EXP-086'dakiyle aynı, başka ayar denenmeyecek.
  - Beklenti: kat (doruk / turtle, ölçeksiz) 0,9-1,4; "tekrarlandı" olasılığı ~%30. Tekrarlansa bile A'da kaldığı için
    taban değişmez; hedefe (günde %0,5) yetmez.
- **Strateji:** `python/strategies/donchian_turtle_cx.py` (sha256 54e71f679746; 734e983'teki dosya, aynen geri
  getirildi), boş `params`. EXP-086'nın elle kontrolü 10 blokta 1.357 işlemi birebir verdi; yeni sınama yok.
- **Çalıştırma:** `_seri/run_blocks.py` (sha256 d24f5c483121), her blok bir kez (ağ hatası ya da Windows çökme koduyla
  rapor yazılmadan duran blok yeniden çalıştırılır), `--show-holdout`, 10 pozisyon, `4h`, pencere 150 mum, komşuluk
  `stop_n` ve `cx_n` (bilgi). Evren `_seri/EXP-089/universe89.json` (sha256 9e1604bfaf87; EXP-067'nin raporlarındaki
  sembol listeleri, EXP-069'unkilerle aynı). `ayar_a.json` (sha256 94cf229e498d; `--price-source=futures
  --funding=historical`, B'nin diğer ayarları), `ayar_b.json` (d005a7f03881; spot fiyat, `--funding=fixed
  --funding-bps=1`, `--max-gap-hours=24`; EXP-069'un ikinci kademe spot ayarları).
- **Eğriler:** elle kontrol modeli (`_seri/portfoy_modeli.py`'nin EXP-088 sürümü, sha256 34a3cf9d6f20; `turtle` ve
  `turtle_cx` kuralları): kontroller ve doruk çıkışı, (a) `futures 24 150`, (b) `spot 24 150`, `CX_N=3`
  (`_seri/EXP-089/model89.sh`, sha256 59842354a27b). İşlemler raporla birebir olmalı (EXP-069 (b) 2023'te bilinen tek
  işlemlik yuvarlama farkı: 192 / 193).
- **Hesap:** `_seri/EXP-089/olc89.py` (sha256 007f0e7c6b8f): her seri için `vol61.py egri` ve `olc` (sha256
  1b7f534b2193). Kat = doruk çıkışının oranı / aynı örnekte turtle'ın oranı.
- **Karar (önceden), ölçeksiz kat:**
  - (a) ve (b)'nin ikisinde de ≥ 1,2 → **"Tekrarlandı"**: katmansız doruk çıkışı vadeli portföy için yapı taşı adayı
    (A'da kaldığı için taban değil; paper değil).
  - Birinde < 1,0 → **"Tekrarlanmadı"**: EXP-086'nın B'deki ölçeksiz kazancı şansa yazılır.
  - Diğer durumlarda **"Kısmen"**.
- **Bilgi (karar değil):** EXP-061 katmanıyla katlar; blok blok getiri ve düşüş; işlem sayıları.
- **Yürütme sırası:** EXP-088'in modelleri bittikten sonra (a)'nın ve (b)'nin üçer bloğu, her biri bir kez; 12 model
  çalışması; hesap bir kez.
- **Sonuç:** maliyet ×1, her blok bir kez ((a) 2022 ilk denemede rapor yazılmadan durdu, ikincide tamamlandı; kayıtta
  blok başına bir satır). Her hücre blok getirisi / blok içi en büyük düşüş (model eğrisi, günlük).

  | Örnek, blok | Turtle, ölçeksiz | Doruk çıkışı, ölçeksiz | Turtle, katmanla | Doruk çıkışı, katmanla |
  |---|---|---|---|---|
  | (a) vadeli 2022 | +%5,2 / %20,9 | −%5,7 / %21,8 | +%17,1 / %27,2 | −%0,1 / %27,6 |
  | (a) vadeli 2023 | +%205,9 / %36,6 | +%98,9 / %31,4 | +%228,3 / %27,1 | +%99,1 / %29,3 |
  | (a) vadeli 2024H1 | +%59,4 / %27,7 | +%23,7 / %20,5 | +%103,5 / %16,1 | +%39,3 / %15,6 |
  | (a) oran | 0,0050 | **0,0030 (0,60 kat)** | 0,0084 | 0,0039 (0,46 kat) |
  | (b) spot 2022 | −%14,9 / %26,6 | −%17,6 / %28,5 | −%21,3 / %36,4 | −%18,2 / %30,2 |
  | (b) spot 2023 | +%44,8 / %45,2 | +%48,0 / %39,0 | +%81,4 / %34,7 | +%50,6 / %35,3 |
  | (b) spot 2024H1 | +%29,4 / %24,4 | +%9,6 / %22,7 | +%71,8 / %21,6 | +%35,4 / %16,6 |
  | (b) oran | 0,0012 | **0,0008 (0,72 kat)** | 0,0027 | 0,0016 (0,59 kat) |

  - Günlük ölçeksiz: (a) turtle %0,182 / doruk %0,093, (b) %0,052 / %0,032.
  - Elle kontrol: 12 model çalışmasında işlemler ve bitiş sermayesi birebir, yalnız (b) turtle 2023'te bilinen tek
    işlemlik yuvarlama farkı (192 / 193; EXP-069'dan beri). İşlem sayısı: (a) turtle 454, doruk 561; (b) 486, 604.
- **Gözlemler:**
  - İkinci kademede doruk çıkışı açıkça zararlı: buradaki turtle'ın getirisi birkaç büyük trendden (2023) geliyor ve
    3N'lik günler bu trendlerin içinde sık; çıkış ve yeniden giriş trendin büyük kısmını kaçırıyor. Düşüş az kısalıyor
    (%36,6 → %31,4).
  - EXP-086'da B'deki ölçeksiz artış (1,74 kat) aynı mekanizmayla (boşalan yerlere yeni kırılım) açıklanmıştı; burada
    işlem sayısı da arttı (454 → 561) ama kazanç gelmedi. B sonucu o blokların trend yapısına özgü ve şansa yazılıyor.
  - EXP-083'ün (1h) B'deki ölçeksiz artışı (1,52 kat) aynı desende; bu deney ona da şüpheyle bakmayı gerektiriyor.
- **Karar ve gerekçe:** **Tekrarlanmadı**: (a) 0,60, (b) 0,72 kat; ikisi de 1,0'ın altında. Önceden yazıldığı gibi
  EXP-086'nın B'deki ölçeksiz kazancı şansa yazılır.
- **Dosyalar:** `python/strategies/donchian_turtle_cx.py` yeniden kaldırıldı (734e983 ve 862d07c'de duruyor).
  `_seri/EXP-089/` (evren, ayarlar, `model89.sh`, `olc89.py`, eğriler, sonuçlar) silindi; tanımları ve sha256'ları ön
  kayıtta.

### EXP-090 · Büyüklük (likidite) faktörü, haftalık, piyasa nötr, B: 2020-07 → 2024-06

- **Durum:** Kaldı (ölçekli 0,13 kat). Ölçüm hesaplanmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-06 ("Sonuç"tan önceki kısım hesaplamadan önce yazıldı)
- **Hipotez:** Kripto getirilerinin kesitinde büyüklük faktörü raporlandı: küçük coinler büyüklerden haftalık
  ufukta daha çok kazanıyor (Liu, Tsyvinski ve Wu, "Common Risk Factors in Cryptocurrency", Journal of Finance,
  2022; piyasa, büyüklük ve momentum üç faktör). Mekanizma: küçük coinlerin likidite ve risk primi. Seride büyüklük
  hiç denenmedi; momentum (EXP-046, 088), geri dönüş (EXP-052), düşük oynaklık (EXP-056) ve fonlama (EXP-047) sembol
  arası denendi ve kaldı.
  - Piyasa değeri verisi yok; büyüklük yerine 30 günlük ortalama işlem hacmi (USDT, vadeli) kullanılıyor (likidite
    ile büyüklük kriptoda çok yüksek ilişkili). Listeler hacimce ilk ~80 vadeli: "küçük" uç burada orta büyüklükteki
    coinler, literatürün mikro coinleri değil (etki zayıflayabilir).
  - Piyasa nötr dolar cinsinden (yarı long, yarı short) ama beta nötr değil: küçük coinlerin betası yüksek, sepet
    yükselişte artı, düşüşte eksi eğilimli.
  - **Sızıntı:** dönemlerin genel seyrini biliyorum (2021 yükselişi, 2022 düşüşü, altcoinlerin BTC'ye göre seyri
    genel olarak). Bu kural bu verilerde hiç hesaplanmadı. Ayarlar (30 gün, beşte bir, haftalık, brüt 1) tek seçildi,
    başka değer denenmeyecek. Sınama (aşağıda) test döneminin dışında yapıldı ve sonucu görüldü.
  - Beklenti: ölçekli oran turtle'ın çok altında (0,1-0,6 kat); geçme olasılığı ~%3.
- **Kural** (`_seri/EXP-090/boyut90.py`, sha256 61bd4426e5e6): her pazartesi 00:00 UTC, blok listesinde pazartesi mumu ve
  önceki 30 günün hepsinde mumu olan semboller 30 günlük ortalama günlük hacme göre sıralanır. En az 10 uygun sembol
  varsa k = n // 5: en küçük k long (her biri +0,5 / k), en büyük k short (−0,5 / k).
  - Pazartesi açılışında mevcut pozisyonlar açılış fiyatıyla değerlenir; devir = |hedef − kaymış ağırlık| toplamı;
    maliyet devir × 12 bps (serinin komisyon 10 + kayma 2) × sermaye. Hafta içinde al-tut.
  - Fonlama: her fonlama anında −birim × o günün kapanışı × oran (long artı fonlamada öder). Hafta içinde mumu kesilen
    sembol son kapanıştan kapanır (maliyetle). Blok sonunda hepsi kapanır. Blok başında 1000, ilk pazartesiye kadar
    nakit.
- **Veri:** `_seri/EXP-090/indir90.py` (sha256 9684d1a3a0fd): EXP-025'in `universe.json`'ındaki (sha256 e93c64316fba)
  her blok listesi için Binance USDT vadeli günlük mumları ve fonlama geçmişi (blok başından 40 gün önce → bitişten 8
  gün sonra), `_seri/EXP-090/veri/`. 28 / 77 / 78 / 75 / 69 sembol.
- **Sınama** (test dönemlerinin dışında): 2025-01 → 2025-06, 2024 listesinin ilk 25 sembolü. Seçimler elle hacim
  sıralamasıyla doğrulandı (24 uygun, k = 4); blok sonu sermayesi günlük seriden, gün sonu değerinden ve haftalık
  defterden birebir aynı. Sonuç görüldü: −%22 (long bacak −%27, short −%0,3).
- **Ölçüm:** `_seri/EXP-090/olc90.py` (sha256 28baa9402492): günlük seri → `vol61.olc` (sha256 1b7f534b2193; EXP-061
  katmanı). Kontrol: her blokta seri, gün sonu değeri ve haftalık defter aynı.
- **Karar (önceden):** ölçekli oran EXP-061 katmanlı turtle B'nin (0,0038) en az 1,2 katıysa **"geçti"** (taban olmadan
  önce ikinci kademede tekrar ve turtle ile birleşim); değilse "Kaldı". A çalışmıyor (2018-2019 listeleri 5-19 sembol:
  beşte bir 1-3 coin).
- **Bilgi (karar değil):** ölçeksiz oran; blok blok getiri ve düşüş; maliyet ×1,5; long ve short bacak ayrı; turtle ile
  günlük korelasyon (EXP-061 `seriB.json`, sha256 23a451fc8d9c); ortalama haftalık devir.
- **Yürütme:** veri indirildikten sonra bir kez (maliyet ×1 ve ×1,5).
- **Sonuç:** veri eksiksiz (28 / 77 / 78 / 75 / 69 sembol, mum ve fonlama), ölçüm bir kez. Her hücre blok getirisi /
  blok içi en büyük düşüş (günlük seri).

  | Blok | Faktör, ölçeksiz | Faktör, katmanla | Long bacak (küçükler) | Short bacak (büyükler) |
  |---|---|---|---|---|
  | 2020H2 | −%14,1 / %25,0 | −%21,8 / %33,0 | +%28,7 | −%36,3 |
  | 2021 | +%80,5 / %18,7 | +%45,2 / %23,7 | +%273,2 | −%65,3 |
  | 2022 | +%24,4 / %8,9 | +%29,0 / %10,3 | −%45,3 | +%94,2 |
  | 2023 | −%10,6 / %22,0 | −%11,8 / %27,4 | +%43,0 | −%43,2 |
  | 2024H1 | −%3,3 / %17,3 | −%1,8 / %17,9 | −%13,3 | +%7,5 |
  | Oran | 0,0014 (turtle 0,0030) | **0,0005 (turtle 0,0038; 0,13 kat)** | 0,0018 | −0,0013 |

  - Günlük: ölçeksiz %0,035 (düşüş %25,0), katmanla %0,016 (düşüş %33,0).
  - Maliyet ×1,5: ölçeksiz oran 0,0013, katmanla 0,0004 (0,10 kat).
  - Turtle ile günlük korelasyon 0,05 (1.450 gün). 207 hafta, ortalama haftalık devir 0,32.
  - Kontrol: her blokta seri, gün sonu değeri ve haftalık defterden blok sonu sermayesi birebir aynı (maliyet ×1 ve
    ×1,5).
- **Gözlemler:**
  - Küçüklük primi tutarlı değil: beş bloğun üçünde faktör eksi. Artı çıkan iki blok farklı nedenlerle artı: 2021'de
    küçükler yükselişte çok daha fazla kazandı (beta), 2022'de büyüklerin sepeti (SOL, AVAX, NEAR ve çöküş
    haftasında LUNA short taraftaydı) küçüklerden fazla düştü.
  - Bacaklar tek başına piyasa yönüne bahis: long bacak 2021'de +%273, 2022'de −%45; short bacak tersine. Dolar nötr
    sepet beta nötr değil, kalan getiri de dönemden döneme işaret değiştiriyor.
  - Turtle'la ilişki çok düşük (0,05), aranan özellik bu. Ama kendi oranı turtle'ın 0,13 katı. Birleşimin oranı
    artırması için ikinci bacağın kendi başına daha güçlü olması gerekirdi. Birleşim ön kayıtta yalnız "geçti"
    durumunda vardı, hesaplanmadı.
  - Listeler hacimce ilk ~80 vadeli: literatürdeki etki mikro coinlerde. Vadeli listesinin küçük ucu orta büyüklükte
    coinler; burada prim görülmedi.
- **Karar ve gerekçe:** **Kaldı**: ölçekli oran 0,0005, eşiğin (1,2 × 0,0038) çok altında (0,13 kat).
- **Dosyalar:** `_seri/EXP-090/` (`indir90.py`, `boyut90.py`, `olc90.py`, indirilen veri, sonuçlar) silindi; tanımları ve
  sha256'ları ön kayıtta. Depoya dosya eklenmedi.
- **Sonradan not (2026-12-06, EXP-091 sırasında):** Binance vadeli API'si yeniden listelenmiş sembollerin eski mum
  geçmişini vermiyor (CVCUSDT'nin ilk mumu artık 2025-05-16). EXP-091'de 2021'de CVC ve CTK, 2022'de TLM ve CTK, 2023'te
  LIT ve ANT boş geldi; CVC'nin boşluğu EXP-090'ın aralığında da doğrulandı. EXP-090 bu sembolleri de büyük olasılıkla
  hiç uygun saymadı (veri dosyası boş, kontrol yalnız dosya sayısına bakıyordu); blok başına ~2 sembol, sonuç yönünü
  değiştirmesi beklenmez.

### EXP-091 · Kalıntı (residual) momentum, haftalık, piyasa nötr, B: 2020-07 → 2024-06

- **Durum:** Kaldı (ölçekli 0,46 kat). Ölçüm hesaplanmadan önce sabitlendi; kural ve ölçüm değişmedi, indirme betiği bir kez düzeltildi (aşağıda).
- **Tarih:** başlangıç ve bitiş 2026-12-06 ("Sonuç"tan önceki kısım hesaplamadan önce yazıldı)
- **Hipotez:** Sembol arası momentumun zayıf yanı piyasa betası: kazananlar sepeti yükselişte yüksek betalı coinlerle
  doluyor, dönüşte birlikte çöküyor. Kalıntı momentumu bu betayı ayıklıyor: her coinin getirisi piyasaya regresyonla
  ayrılıyor, sıralama yalnız coine özgü (kalıntı) kısmın birikimiyle yapılıyor. Hisselerde kalıntı momentumunun ham
  momentumdan yaklaşık iki kat risk ayarlı getiri verdiği ve çöküşlerde daha az kaybettiği raporlandı (Blitz, Huij ve
  Martens, "Residual Momentum", Journal of Empirical Finance, 2011). Seride sembol arası momentum (EXP-046, piyasaya göre
  fark) short bacakta, büyüklük faktörü (EXP-090) betada takıldı; kalıntı momentumu ikisini de doğrudan hedefliyor.
  - Ufuk kriptoya göre: 28 günlük birikim (kripto momentumu 1-4 hafta; Liu, Tsyvinski ve Wu, 2022), 90 günlük regresyon
    penceresi, haftalık yeniden seçim. Ayarlar tek seçildi, başka değer denenmeyecek.
  - Piyasa nötr dolar cinsinden; kalıntıya göre seçim betayı sistematik olarak bir uca yığmamalı (bilgi olarak bacaklar
    ayrı raporlanır).
  - **Sızıntı:** dönemlerin genel seyrini ve EXP-046'nın (14 günlük piyasaya göre momentum, B'de short bacak eksi)
    sonucunu biliyorum. Bu kural bu verilerde hiç hesaplanmadı. Sınama (aşağıda) test döneminin dışında yapıldı ve
    sonucu görüldü.
  - Beklenti: ölçekli oran turtle'ın altında (0,1-0,7 kat); geçme olasılığı ~%4.
- **Kural** (`_seri/EXP-091/kalinti91.py kalinti`, sha256 9ec87ba6d4b7): her pazartesi 00:00 UTC, blok listesinde pazartesi
  mumu ve önceki 91 günün hepsinde mumu olan semboller uygun. Günlük getiri r = kapanış / önceki kapanış − 1, pazartesiden
  önceki 90 gün. Piyasa getirisi m = uygun sembollerin o günkü eşit ağırlıklı ortalaması. Her sembol için r = a + b·m + e
  (90 gün, en küçük kareler); puan = son 28 günün e toplamı / 90 günün e standart sapması. En az 10 uygun sembol varsa
  k = n // 5: en yüksek puanlı k long (her biri +0,5 / k), en düşük k short (−0,5 / k).
  - Muhasebe EXP-090 ile aynı: pazartesi açılışında devir = |hedef − kaymış ağırlık| toplamı, maliyet devir × 12 bps ×
    sermaye; hafta içinde al-tut; fonlama her fonlama anında −birim × o günün kapanışı × oran; hafta içinde mumu kesilen
    sembol son kapanıştan kapanır (maliyetle); blok sonunda hepsi kapanır; blok başında 1000, ilk pazartesiye kadar nakit.
- **Veri:** `_seri/EXP-091/indir91.py` (sha256 eb95415ccdf0): EXP-025'in `universe.json`'ındaki (sha256 e93c64316fba) her blok
  listesi için Binance USDT vadeli günlük mumlar ve fonlama geçmişi (blok başından 130 gün önce → bitişten 8 gün sonra),
  `_seri/EXP-091/veri/`.
- **Sınama** (test dönemlerinin dışında): 2025-01 → 2025-06, 2024 listesinin ilk 25 sembolü (EXP-090'ınki). Üç
  pazartesinin seçimi (2025-01-06, 03-03, 06-30) bağımsız yoldan (`statistics.linear_regression`) birebir aynı (24
  uygun, k = 4); blok sonu sermayesi günlük seriden, gün sonu değerinden ve haftalık defterden aynı. Sonuç görüldü:
  −%6,5 (long bacak −%28, short bacak +%19; ham momentum +%5,9); ortalama haftalık devir 0,96.
- **Ölçüm:** `_seri/EXP-091/olc91.py` (sha256 fa9dc459e59c): günlük seri → `vol61.olc` (sha256 1b7f534b2193; EXP-061 katmanı).
  Kontrol: her blokta seri, gün sonu değeri ve haftalık defterden blok sonu sermayesi aynı (yoksa ölçüm durur).
- **Karar (önceden):** ölçekli oran EXP-061 katmanlı turtle B'nin (0,0038) en az 1,2 katıysa **"geçti"** (taban olmadan
  önce ikinci kademede tekrar ve turtle ile birleşim); değilse "Kaldı". A çalışmıyor (2018-2019 listeleri 5-19 sembol).
- **Bilgi (karar değil):** ölçeksiz oran; blok blok getiri ve düşüş; maliyet ×1,5; long ve short bacak ayrı; ham momentum
  (aynı ayar, puan = son 28 günün bileşik getirisi; `kalinti91.py ham`), kalıntılaştırmanın katkısını görmek için; turtle
  ile günlük korelasyon (EXP-061 `seriB.json`, sha256 23a451fc8d9c); ortalama haftalık devir.
- **Yürütme:** veri indirildikten sonra bir kez (kalıntı maliyet ×1 ve ×1,5, ham maliyet ×1).
- **Yürütme (sapmalar):**
  - İlk koşuda indirme 2021 bloğunda SXPUSDT'de durdu, zincir `;` ile bağlı olduğu için ölçüm eksik veriyle çalıştı
    (2020H2 tam, 2021 77 sembolün 28'iyle). Kısmi sonuç görüldü: 2020H2 +%34,6, 2021 −%38,9, ölçekli −0,30 kat.
    Kullanılmadı; sonraki koşular tamlık kontrolünden sonra çalıştı.
  - SXPUSDT bugün vadeli API'sinden kaldırıldı (400 "Invalid symbol"; birkaç saat önce EXP-090 indirebilmişti).
    `indir91.py` kaldırılmış sembolü atlayıp yazacak şekilde düzeltildi (sha256 eb95415ccdf0 → bb738596c16d); kural ve
    ölçüm betikleri aynı.
  - Yeniden listelenmiş sembollerin mum geçmişi API'de boş: 2021 CVC ve CTK, 2022 TLM ve CTK, 2023 LIT ve ANT (fonlama
    geçmişi duruyor). Kurala göre mumu olmayan sembol uygun değil. Mumlu listeler 28 / 74 / 75 / 73 / 69.
- **Sonuç:** her biri bir kez (kalıntı maliyet ×1 ve ×1,5, ham ×1). Her hücre blok getirisi / blok içi en büyük düşüş
  (günlük seri).

  | Blok | Kalıntı, ölçeksiz | Kalıntı, katmanla | Long bacak | Short bacak | Ham momentum |
  |---|---|---|---|---|---|
  | 2020H2 | +%34,6 / %17,1 | +%40,2 / %17,1 | +%53,1 | −%14,3 | +%62,6 |
  | 2021 | +%6,5 / %22,9 | +%23,8 / %16,5 | +%166,9 | −%71,0 | −%3,6 |
  | 2022 | −%2,4 / %18,2 | −%1,1 / %28,6 | −%51,7 | +%72,8 | −%17,7 |
  | 2023 | +%7,4 / %11,7 | +%17,5 / %15,8 | +%53,8 | −%37,0 | +%8,4 |
  | 2024H1 | +%2,5 / %8,3 | +%1,5 / %11,3 | −%14,5 | +%14,9 | −%6,1 |
  | Oran | 0,0013 (turtle 0,0030) | **0,0017 (turtle 0,0038; 0,46 kat)** | 0,0013 | −0,0011 | 0,0006 (katmanla 0,18 kat) |

  - Günlük: ölçeksiz %0,030 (düşüş %22,9), katmanla %0,049 (düşüş %28,6).
  - Maliyet ×1,5: ölçeksiz 0,0009, katmanla 0,0013 (0,35 kat).
  - Turtle ile günlük korelasyon 0,21 (1.450 gün). 207 hafta, ortalama haftalık devir 0,94.
  - Kontrol: her blokta seri, gün sonu değeri ve haftalık defterden blok sonu sermayesi birebir aynı.
- **Gözlemler:**
  - Kalıntılaştırma beklenen yönde çalıştı: aynı ayarla ham momentum 0,18 kat, kalıntı 0,46 kat. Ölçeksiz beş bloğun
    dördü artı, en büyük düşüş %23. Hisselerdeki bulgunun yönü kriptoda da görülüyor.
  - Ama kenar küçük: günde %0,03, yılda ~%11. Haftalık devir 0,94 (sepet her hafta neredeyse tümüyle değişiyor),
    maliyet yılda ~%6 alıyor; maliyet ×1,5'te oran dörtte bir düşüyor.
  - Bacaklar tek başına yine piyasa yönüne bahis (long 2021'de +%167, 2022'de −%52); kalıntıyla seçim betayı bacaklar
    arasında dengeliyor ama dolar nötr sepetin kalanı küçük.
  - Evrene duyarlılık: eksik veriyle (2021'de 28 sembol) 2021 −%38,9, tam listeyle +%6,5. Sonuç, listenin genişliğine
    bağlı.
  - Turtle'la ilişki 0,21; birleşimin oranı artırması için ikinci bacağın kendi oranı turtle'a yakın olmalı, burada
    yarısının altında.
- **Karar ve gerekçe:** **Kaldı**: ölçekli oran 0,0017, eşiğin (1,2 × 0,0038) altında (0,46 kat).
- **Dosyalar:** `_seri/EXP-091/` (`indir91.py`, `kalinti91.py`, `olc91.py`, veri, eksik veriyle koşu çıktıları, sonuçlar)
  silindi; tanımları ve sha256'ları ön kayıtta ve burada. Depoya dosya eklenmedi.
  - Araç notu: vadeli API'si kaldırılmış ve yeniden listelenmiş sembollerin geçmişini artık vermiyor; eski deneylerin
    verisini yeniden indirmek aynı listeyi vermeyebilir. Veri kontrolü dosya sayısına değil içeriğe bakmalı.

### EXP-092 · Turtle kripto dışı varlıklarda (altın, bakır, SPY, QQQ, EWJ, EWY; günlük) ve kripto turtle ile aynı sermayede birleşim, iki dönem: 2018-01 → 2020-06 (A) ve 2020-07 → 2024-06 (B)

- **Durum:** Kaldı (birleşim A 0,50, B 0,47 kat). Ayar ve ölçüm hesaplanmadan önce sabitlendi, değişiklik yok.
- **Tarih:** başlangıç ve bitiş 2026-12-06 ("Sonuç"tan önceki kısım hesaplamadan önce yazıldı)
- **Hipotez:** Kripto turtle'ın oranını kriptonun ortak düşüşleri sınırlıyor: bütün pozisyonlar aynı piyasa hareketinde
  birlikte kaybediyor, kripto içinde ilişkisiz ikinci bir kenar bulunamadı (EXP-046 → 091). Trend takibi varlık
  sınıfları arasında çeşitlendiğinde risk ayarlı getiri belirgin artıyor (Moskowitz, Ooi ve Pedersen, "Time Series
  Momentum", Journal of Financial Economics, 2012; Hurst, Ooi ve Pedersen, "A Century of Evidence on Trend-Following
  Investing", 2017). Binance vadelilerinde artık kripto dışı ürünler var: altın (2025-12-11'den beri), gümüş, platin,
  paladyum, bakır, petrol, doğalgaz, SPY, QQQ (2026-04), EWJ, EWY ve 200'den fazla hisse. 7/24 işlem görüyorlar, hafta
  sonu hareketi küçük; 30 günlük hacim altında ~2,2 milyar $/gün, QQQ ~460 milyon $. Fonlama küçük, ~%0,01-0,03/gün,
  doğalgaz hariç. Aynı turtle kuralı bu varlıklarda kriptoyla ilişkisiz bir getiri akışı veriyorsa, Binance'te
  çalıştırılabilecek çok varlıklı bir sistemin tabanı olur.
  - **Sızıntı:** 2018-2024'ün makro seyrini genel olarak biliyorum (2020 çöküşü, 2022'de hisse düşüşü ve emtia
    yükselişi, 2023-2024 altın yükselişi). Kural aynen kripto turtle; seçimler (evren için veri kuralı, kaldıraç tavanı
    5, fonlama varsayımı) hesaplamadan önce sabitlendi, başka değer denenmeyecek. Sınama test dışında yapıldı ve sonucu
    görüldü.
  - Beklenti: TradFi turtle tek başına zayıf (oran 0,001-0,003), kriptoyla günlük korelasyon ~0,1, birleşim 0,9-1,3 kat;
    geçme olasılığı ~%15. Geçse bile %0,5/gün için yetmez (gereken ~3,5 kat).
- **Veri:** Yahoo Finance günlük açılış / yüksek / düşük / kapanış (kullanıcı onayı 2026-12-06; Stooq her isteğe
  JavaScript bot doğrulaması koyuyor, atlatılmadı). `_seri/EXP-092/indir92.py` (sha256 f74a6dede13b): 12 varlık,
  2016-06 → 2025-12, gün = zaman damgası − 4 saat (New York).
  - **Veri kuralı** (performans hesaplanmadan, yalnız veri kalitesine bakılarak sabitlendi): 2017-12 → 2024-06'da düz mum
    (yüksek = düşük) payı %5'i aşan varlık ve vade geçişi sıçraması ya da eksi fiyat taşıyan sürekli vadeli ana evrene
    girmez. Dışarıda kalanlar: gümüş SI=F (düz %20,0), platin PL=F (%68,6), paladyum PA=F (%79,6); WTI CL=F
    (2020-04-20/21 eksi fiyat), Brent BZ=F ve doğalgaz NG=F (ay sonu / ay başı açılış boşlukları %3-12, vade geçişi).
  - **Ana evren:** altın GC=F (düz %3,9), bakır HG=F (%2,4), SPY, QQQ, EWJ, EWY (%0). Altın ve bakır sürekli vadeli;
    vade geçişi boşlukları küçük, görünmüyor. Hisse fonları temettüsüz fiyat (vadeli de temettü almaz).
- **Kural** (`_seri/EXP-092/tradfi92.py`, sha256 12df344b3eca): `donchian_turtle_ls` 1.0 günlük mumda (giriş kapanış önceki 20
  mumun en yükseğini / en düşüğünü aşarsa sonraki açılışta; stop sinyal kapanışı ∓ 2N, N 20 mumun gerçek aralığı;
  çıkış kapanış önceki 10 mumun ters ucunu aşarsa sonraki açılışta; stop giriş mumundan itibaren mum içinde).
  - Portföy `portfoy_modeli.py` ile aynı: işlem başına risk gerçekleşmiş sermayenin %1'i (sinyal kapanışında), en fazla
    10 pozisyon, adaylar ada göre, izole marjin (bakım %1, likidasyon modeldeki gibi), komisyon 10 + kayma 2 bps.
  - **Kaldıraç tavanı 5** (pozisyon başına tutar ≤ sermaye / 10 × 5). Kripto modelindeki 2, kriptonun oynaklığı için:
    oynaklığı 3-4 kat düşük bu varlıklarda %1 riskin tutarı çoğu zaman sermayenin %30-50'si, 2'lik tavan pozisyonları
    yarı riske kırpar. 2 bilgi olarak hesaplanır.
  - **Fonlama varsayımı:** long her takvim günü sonunda tutar × %0,02 öder (yılda ~%7,3; 2026'da ölçülen ~%0,01-0,03),
    short ödemez ve almaz. Hafta sonu ve tatilde fiyat değişmez (gerçekte vadeli 7/24 işlem görüyor, hafta sonu
    hareketi pazartesi açılış boşluğunda).
  - Bloklar kripto serileriyle aynı tarihler (A: 2018H1 … 2020H1, B: 2020H2 … 2024H1 2024-06-19'da biter); blok başında
    1000 ve pozisyonsuz, blok sonunda açık pozisyonlar son kapanıştan kapanır.
- **Sınama** (test dışında): 2024-07 → 2025-12 (2024H2, 2025H1, 2025H2), ana evren: 100 işlem, blok sonu 836,7 / 893,4 /
  974,9 (−%16,3, −%10,7, −%2,5); her blokta seri, gün sonu değeri ve işlem defteri aynı, likidasyon yok. Ayrı yazılmış
  tek varlıklı model (durum makinesi) SPY, altın, bakır ve EWJ'de 69 işlemin tarih, yön, çıkış nedeni, giriş fiyatı ve
  R'sini (fonlama dahil) birebir verdi. Ölçümün birleşim mantığı sıfır getirili sahte kripto serisiyle sınandı.
- **Ölçüm:** `_seri/EXP-092/olc92.py` (sha256 eaa334a93022): birleşim günlük r = r_kripto + r_TradFi (ikisi kendi %1
  riskiyle aynı sermayede) → `vol61.olc` (sha256 1b7f534b2193; EXP-061 katmanı). Kripto: EXP-061 `seriA.json` (sha256
  342551b22920), `seriB.json` (23a451fc8d9c); kripto tabanı ölçümde yeniden hesaplanıp EXP-061'le karşılaştırılır.
- **Karar (önceden):** birleşimin katmanlı oranı kripto turtle'ın katmanlı oranının (A 0,0071, B 0,0038) A'da ve B'de en
  az 1,2 katıysa **"geçti"**: Binance'te kripto + TradFi turtle'ın ileriye dönük testi aday olur (başlatmak kullanıcının
  kararı). Değilse "Kaldı".
- **Bilgi (karar değil):** TradFi turtle tek başına (ölçeksiz ve katmanlı); %50 / %50 sermaye karışımı; kripto ile günlük
  korelasyon; varlık başına işlem, net ve ortalama R; kaldıraç tavanı 2 ile birleşim; geniş evren (gümüş, platin,
  paladyum düz mumlarıyla eklenir) ile birleşim.
- **Yürütme:** her biri bir kez (ana, kaldıraç 2, geniş evren), A ve B.
- **Sonuç:** her biri bir kez (ana, kaldıraç 2, geniş evren). Bilgi satırlarının B kısmı ilk çağrıda yol biçimi yüzünden
  basılmadı (Git Bash virgülden sonraki yolu çevirmedi); aynı deterministik ölçüm Windows yollarıyla yeniden çağrıldı,
  karar satırı iki çağrıda aynı. Kripto tabanı ölçümde EXP-061'le birebir yeniden hesaplandı. Likidasyon yok.

  | Dönem | Kripto turtle (katmanlı) | TradFi turtle (katmanlı) | Birleşim (katmanlı) | Kat | %50 / %50 | Korelasyon |
  |---|---|---|---|---|---|---|
  | A | %0,138/gün, düşüş %19,5, oran 0,0071 | −%0,034/gün, %29,9, −0,0012 | %0,100/gün, %28,2, **0,0036** | **0,50** | 0,50 kat | 0,09 |
  | B | %0,139/gün, düşüş %37,0, oran 0,0038 | −%0,040/gün, %43,4, −0,0009 | %0,092/gün, %52,2, **0,0018** | **0,47** | 0,54 kat | 0,10 |

  - TradFi blokları (ölçeksiz, getiri / düşüş): A 2018H1 −%19,1 / %27,5, 2018H2 −%13,9 / %14,7, 2019H1 −%3,3 / %12,9,
    2019H2 −%7,5 / %11,4, 2020H1 +%21,5 / %19,8; B 2020H2 +%6,2 / %13,7, 2021 −%34,4 / %36,2, 2022 +%5,3 / %13,4,
    2023 −%19,5 / %27,9, 2024H1 +%11,7 / %9,2.
  - İşlemler: A 158, B 232; kazanan %31; medyan R A −1,02, B −0,79. Varlık başına net (A / B): altın −16 / −67, bakır
    −17 / −90, SPY −65 / −40, QQQ −37 / +68, EWJ −82 / −83, EWY −6 / −95. (Ortalama R, stopa çok yakın açılışlarda
    riski küçük kalan birkaç işlem yüzünden anlamsız: A'da bakırda bir işlem −249R, neti küçük.)
  - Fonlama varsayımı (long %0,02/gün) toplamda A 158, B 234 USDT (blok başı 1000); onsuz TradFi neti yine eksi
    (A −65, B −73).
  - Bilgi: kaldıraç tavanı 2 ile birleşim A 0,0050 (0,71 kat), B 0,0023 (0,62 kat); geniş evren (gümüş, platin,
    paladyum düz mumlarıyla) A 0,0027 (0,38 kat), B 0,0002 (0,05 kat).
- **Gözlemler:**
  - Çeşitlendirme varsayımının yarısı tuttu: TradFi turtle kriptoyla ilişkisiz (0,09-0,10). Ama akışın kendisi iki
    dönemde de eksi; eksi getirili ilişkisiz bir akış oranı yükseltmez. Ağırlığı küçüldükçe (kaldıraç 2) birleşim
    tabana yaklaşıyor ama aşmıyor.
  - Bu evrende trend takibinin klasik getiri kaynakları yok: CTA'ların 2022 kazancı büyük ölçüde faiz ve döviz
    vadelilerinden geldi. Binance'in TradFi listesinde tahvil ve döviz yok. Elde kalan dört hisse fonu birbirine
    yakın hareket ediyor, 20 günlük kırılımlar hisselerde sık geri dönüyor (2018, 2021 ve 2023 blokları eksi).
  - Altın 2019-2020 ve 2023-2024 yükselişlerine rağmen eksi: kırılımlar trendin içinde sık stopla kesiliyor.
  - Sınama (2024-07 → 2025-12) da eksiydi (−%16 / −%11 / −%2,5); test dönemleriyle tutarlı.
- **Karar ve gerekçe:** **Kaldı**: birleşim A 0,50, B 0,47 kat (eşik ikisinde 1,2). Binance'in bugünkü TradFi
  vadelileriyle turtle'ı çeşitlendirmek oranı artırmıyor, düşürüyor.
- **Dosyalar:** `_seri/EXP-092/` (`indir92.py`, `tradfi92.py`, `olc92.py`, Yahoo verisi, sonuçlar) silindi; tanımları ve
  sha256'ları ön kayıtta. Depoya dosya eklenmedi.

### EXP-093 · EXP-061 oynaklık katmanı, EXP-023 paper'ının günlük getirilerinde (ileriye dönük, EXP-023'le aynı süre)

- **Durum:** İleriye dönük testte (bu bölüm katman ileri veride hesaplanmadan ve ısınma eğrisi üretilmeden önce
  yazıldı)
- **Tarih:** başlangıç 2026-12-06; karar EXP-023 bittiğinde (planlanan 2027-06-02)
- **Hipotez:** EXP-061'in haftalık oynaklık hedeflemesi (backtest'te oranı A'da 1,245, B'de 1,268 kat artırdı) yeni
  veride turtle'ın getiri / düşüş oranını düşürmüyor.
  - Neden: seri durduğunda en iyi sağlam aday "turtle + EXP-061 katmanı" (günde ~%0,14). EXP-023 turtle'ı ileriye
    dönük sınıyor ama katmansız; canlıya geçilirse katmanla geçilir. Kullanıcının kararıyla (2026-12-06) ikinci
    ileriye dönük test olarak açıldı.
  - Ayrı bir paper süreci yok. Katman EXP-061'de de günlük getiri serisine uygulandı (w × r); burada aynı dönüşüm
    EXP-023 paper'ının piyasa değerli günlük getirilerine uygulanır. Paper'a, strateji dosyasına ve çekirdeğe
    dokunulmaz.
  - Güç: 6 ayda ~26 hafta. Backtest'teki ~1,25 katlık etki bu sürede gürültüden ayrılamaz; test yalnız katmanın
    açıkça zarar ettiği durumu yakalar. "Tutarlı" sonucu etkiyi kanıtlamaz.
  - **Sızıntı:** paper'ın ilk 4 günü biliniyor (25 short, piyasa değeriyle +%4,3; EXP-023 ara bakışı). Katmanın
    ileri dönemdeki w'leri ve sonucu hesaplanmadı.
- **Günlük getiri:** paper durum dosyası sermaye eğrisi tutmuyor. Eğri, paper'ın boş durumdan aynı çekirdekle tek
  çalışmada yeniden oynatılmasıyla çıkarılır (sonuç çalıştırma sıklığına bağlı değil, F1-7).
  - `EXP-093_vol_paper/oynat93.cjs` (sha256 75d3779593bf): paper'ın ayarı ve sembolleriyle boş durum kurar,
    `scripts/lib/paper_portfolio.cjs`'in `runCycle`'ıyla (paper'la aynı mum ve fonlama indirme) açılıştan paper'ın
    son çalışmasına kadar oynatır; çekirdeğe giden isteği dosyaya yazar.
  - `EXP-093_vol_paper/vol93.py` (sha256 c0af13a56c09) `egri`: aynı isteği `pool_worker`'ın paper yoluyla yeniden
    çalıştırır; her mum kapanışında piyasa değerli sermayeyi ve brüt pozisyonu kaydeder (çekirdeğin `_mark`'ına
    yalnız okuyan bir sarmalayıcı; hesap değişmez).
  - `karsilastir`: yeniden oynatmanın son durumu gerçek paper'la aynı olmalı (sermaye, piyasa değeri, düşüş,
    kapanan işlem, son mum; her pozisyonun yönü, giriş zamanı ve fiyatı, adedi, stopları, fonlaması). Farklıysa o
    kontrolde ölçüm yapılmaz, sebep kayda yazılır.
  - Sınama (kayıttan önce): 2026-12-06 08:31 UTC'deki paper için "fark yok" (0 kapanan, 25 açık, piyasa değeri
    1043,03). Bu adım katmanı hesaplamadı.
  - Gün değeri: günün bitişindeki (ertesi gün 00:00 UTC) ya da ondan önceki son eğri noktası. İlk günün önceki
    değeri 1000.
- **Isınma (karar dışı):** s30 ve m'nin geçmişi için aynı ayar, aynı 28 sembol ve aynı kodla geri tarihli bir kopya
  oynatılır: başlangıç 2026-06-01 00:00 UTC, bitiş paper'ın açılış anı (`oynat93.cjs … isinma 2026-06-01`).
  - Günlük getirileri 2026-06-01 → 12-01 geçmişe girer. Paper açıldığında ~22 s30 değeri birikmiş olur; katman ilk
    günden çalışır.
  - Neden 6 ay: kural en az 8 önceki s30 istiyor; ısınmasız katman ancak 2027-03-01'de çalışırdı (13 hafta). 6 ay
    medyanı birkaç rejimden alır. Değer aranmadı.
  - O tarihte listelenmemiş ya da 500 mumluk penceresi dolmamış semboller paper'daki gibi pencere dolana kadar işlem
    açmaz.
  - Isınma bu kayıttan sonra bir kez üretilir ve dondurulur (sha256 açılış notuna yazılır). Isınma döneminin ölçekli
    sonucu hesaplanmaz.
- **Ölçüm (`vol93.py olc`):** EXP-061'in kuralı aynen. `vol93.py w_kontrol` sınamasında `vol61.py`'nin w'leri ve
  ölçekli getirileri A, B ve birleşim serilerinde birebir (131 / 207 / 207 hafta).
  - Her pazartesi 00:00 UTC w = kırp(m / s30, 0,5, 2,0). s30 önceki 30 günün günlük getirilerinin standart sapması;
    m önceki pazartesi s30'larının medyanı (ısınma dahil, genişleyen).
  - Ölçekli günlük getiri = w × r. Pazartesi maliyeti |w − w_önceki| × G × %0,12 (komisyon 10 + kayma 2 bps). G o
    anki brüt pozisyon / piyasa değerli sermaye. EXP-061'de G ~2 sabitti; paper'da pozisyon başına sermaye / 30,
    yani G ~0-1.
  - İleri dönem paper'ın açılış gününden başlar; ilk pazartesiye kadar ısınmanın son pazartesisindeki w geçerli.
  - Oran = günlük geometrik getiri / en büyük düşüş (günlük çözünürlük), ölçekli ve ölçeksiz ayrı.
- **Karar kuralı (önceden):** EXP-023 bittiğinde (K2, 2027-06-02; ya da K1'de veya düşüş kuralıyla erken bittiği
  an).
  - İleri dönem 91 günden (13 hafta) kısaysa "Yarım kaldı (yetersiz örnek)".
  - Değilse: ölçekli oran ≥ ölçeksiz oran ise **"Tutarlı"** (katman yeni veride oranı düşürmedi); değilse
    **"Kaldı"**. Oranlar eksi olabilir, karşılaştırma işaretli. Düşüşlerden biri 0 ise günlük getiriler
    karşılaştırılır.
  - EXP-093'ün sonucu EXP-023'ün kararını değiştirmez. Canlıya geçiş ayrı bir karar. EXP-023 geçer ve EXP-093
    "Tutarlı" olursa aday "turtle + katman" olur; w 2'ye kadar çıktığı için 2x kaldıraç gerekir.
- **Bilgi (karar değil, önceden yazıldı):** her kontrolde ölçeksiz ve ölçekli bileşik, günlük getiri, düşüş ve oran;
  haftalık w'ler, w ortalaması, sınırlarda geçen hafta payı; G ortalaması.
- **Kontrol komutları:** EXP-023'ün kontrolleriyle aynı anda; önce EXP-023 paper'ı kayıttaki komutla ilerletilir.
  `<K>` = `D:/nexustrade-pro-v2/data/experiments/EXP-093_vol_paper`, `<D>` = EXP-023 durum dosyası, `<repo>` =
  worktree (PR'lar birleşince ana klasör). `python` paper'ın kullandığı yorumlayıcı (3.14).
  - `node <K>/oynat93.cjs <D> <repo> <K>/ileri paper`
  - `python -I <K>/vol93.py egri <K>/ileri_istek.json <K>/ileri_egri.json <repo>`
  - `python -I <K>/vol93.py karsilastir <K>/ileri_egri.json <D>` ("fark yok" olmalı)
  - `python -I <K>/vol93.py olc <K>/isinma_egri.json <K>/ileri_egri.json <K>/ileri_sonuc.json`
  - Dosyalar ana klasörde, `data/experiments/EXP-093_vol_paper/` altında (izlenmeyen klasör). `ileri_istek.json`
    büyük; ölçümden sonra silinebilir.
- **Açılış (kayıttan sonra, 2026-12-06):**
  - Isınma 2026-06-01 → 12-02 04:00 oynatıldı. 28 sembolün hepsinde mum (500 mumluk pencereyle 2026-03-09'dan) ve
    fonlama var; indirme hatası yok. 148 kapanan işlem, 22 açık. Günlük getiriler 2026-06-01 → 12-01 (184 gün).
    Dondurulan eğri `isinma_egri.json`, sha256 7f53c59a8a35. Isınmanın son pazartesisindeki (11-30) w 0,859; ileri
    dönemin ilk pazartesiye kadarki günleri bununla ölçekleniyor.
  - İleri ölçüm kayıttaki komutlarla yapıldı; yeniden oynatma "fark yok". 4 tam gün (12-02 → 12-05), arada pazartesi
    yok. Ölçeksiz +%5,44, ölçekli +%4,68. 4 günün oranı anlamsız; karar EXP-023 bittiğinde.
  - Bağımsız kontrol: gün sonu değerleri gerçek paper'ın pozisyonlarından ve ayrıca indirilen spot 4h
    kapanışlarından yeniden hesaplandı (kapanan işlem yokken geçerli; fonlama hariç). En büyük fark 0,21 USDT;
    fonlamanın toplamı 0,23 USDT. 12-02'nin gün sonu 1000 (ilk giriş 12-03'te).
  - Klasörde kalanlar: `oynat93.cjs`, `vol93.py`, `isinma_egri.json` (dondurulmuş), `ileri_sonuc.json` (son ölçüm).
    Ara dosyalar (istekler, durum kopyaları, sınama çıktıları) silindi.
- **Kontrol (2026-12-16; karar EXP-023 bittiğinde):**
  - Komutlar kayıttaki gibi çalıştı. Dosyaların sha256'sı aynı: `oynat93.cjs` 75d3779593bf, `vol93.py`
    c0af13a56c09, ısınma 7f53c59a8a35.
  - Yeniden oynatma "fark yok" (6 kapanan, 23 açık, piyasa değeri 1024,78).
  - İleri dönem 14 gün (12-02 → 12-15):

    | | Getiri | Düşüş | Oran |
    |---|---|---|---|
    | Ölçeksiz | +%2,52 | %5,76 | 0,031 |
    | Ölçekli | +%2,18 | %4,07 | 0,038 |

    Ölçekli oran ölçeksizin 1,23 katı. İki haftalık oran karar için anlamsız.
  - w: ilk günler 0,859, 12-07'de 0,764, 12-14'te 0,707. G (brüt pozisyon / sermaye) ortalaması 0,58, en çok 0,82.
  - Günlük çözünürlükteki düşüş (%5,76), paper'ın 4 saatlik mumlarla ölçtüğü düşüşten (%9,19) küçük. EXP-093'ün
    oranı kayıttaki gibi günlük çözünürlükte.
  - Ara dosyalar silindi.
- **Sonuç:** (EXP-023 bittiğinde doldurulacak)

### EXP-094 · Çok kaynaklı portföy araştırması: trend topluluğu, gün içi saat etkisi, kesitsel model, taşıma; geliştirme, seçim ve kilitli sınama

- **Durum:** Sürüyor (bu bölüm veri incelenmeden önce yazıldı)
- **Tarih:** başlangıç 2026-12-19. Kullanıcı 2026-12-06'da durdurduğu araştırmanın sürmesini istedi: kazanan
  stratejileri araştır, yaz, hatalarını bul, geliştirilmiş sürümlerini tekrar tekrar dene; hedef yine günde %0,5.
- **Önceki seriden farkı:**
  - Önceki seride her deney tek kural ve tek sürümdü. Burada geliştirme döneminde serbestçe yineleme var; bunun bedeli
    olarak son 29 ay kilitli.
  - Hedefin istediği Sharpe hesaplandı (kalın kuyruklu günlük getiri, 4 yıl, medyan düşüş %35): günde %0,5 için ~3,5;
    Sharpe 1,5 ile ~%0,13, Sharpe 2 ile ~%0,21, Sharpe 3 ile ~%0,42. Tek kural yetmez; yol, ilişkisiz kaynakların
    birleşimi.
  - Maliyet düzeltildi. Seri vadelide yön başına 12 bps kullandı (10 komisyon + 2 kayma; spot komisyonu). Binance USD-M
    vadelide normal kullanıcı taker komisyonu 5 bps. Karar maliyeti 7 bps (5 + 2); 12 bps sağlamlık sınaması.
- **Veri:** `data.binance.vision` USD-M USDT vadeli 1h mumları (alıcı hacmi dahil) ve fonlama, 2020-01 → 2026-11, 935
  sembol, kaldırılmış kontratlar dahil. Kripto dışı, stabil ve endeks kontratları hariç.
  - Evren her ay başında yeniden kurulur: son 30 günün hacmine göre ilk N, en az 90 gün listede.
  - Karar t saatinden önce kapanan mumlarla verilir, t'nin açılışından işlenir. Fonlama gerçek anlarında.
- **Dönemler:**
  - Geliştirme: 2020-07-01 → 2023-06-30. Serbest yineleme; her denenen sürüm `denemeler.jsonl`'e yazılır.
  - Seçim: 2023-07-01 → 2024-06-30. Sürümler arasında seçim ve yinelemeyi durdurma.
  - Kilitli sınama: 2024-07-01 → 2026-11-30. Motor bu dönemi özel anahtar olmadan açmaz. Yalnız son aday için, bir kez.
- **Kaynaklar ve neden:**
  - A. Trend topluluğu: birçok hızda Donchian kanalı, coin başına oynaklıkla büyüklük (Zarattini, Pagani, Barbon 2025:
    ilk 20 coin, maliyet sonrası Sharpe ~1,57). Projede üç hız denendi (EXP-036 / 076), oran arttı.
  - B. Gün içi saat etkisi (Padyšák ve Vojtko 2022: BTC 21:00 → 23:00 UTC) ve aynı saatin kendini tekrarlaması. Hiç
    denenmedi.
  - C. Kesitsel model: çok sayıda fiyat, hacim, fonlama ve alıcı hacmi özelliğinden ileriye yürüyen (walk-forward) model;
    piyasa nötr sepet (Cakici vd. 2024; Fieberg vd. 2025, CTREND). Tek tek faktörler zayıf çıktı (EXP-046, 047, 052,
    056, 090, 091); birleşimleri denenmedi.
  - D. Taşıma: delta nötr fonlama (EXP-027; küçük ama çok düzenli).
  - E. Birleşim: kaynaklara eşit risk, portföy oynaklık hedefi.
- **Büyüklük:** brüt pozisyon en fazla sermayenin 4 katı. Son adayın oynaklık hedefi, geliştirme ve seçimde düşüş ≤ %30
  kalacak en büyük değer olarak sabitlenir.
- **Karar kuralı (kilitli dönemde, saatlik eğri, maliyet 7 bps):**
  - **Hedefe ulaştı:** günlük bileşik ≥ %0,5 ve en büyük düşüş ≤ %35.
  - **İşe yarar, hedefin altında:** Sharpe ≥ 1, 12 bps maliyetle de günlük getiri > 0 ve oran (günlük / düşüş) aynı
    motordaki tabanın ≥ 1,2 katı. Taban: tek hızlı Donchian 20 / 10 gün, aynı evren ve büyüklük yöntemi.
  - Değilse **Kaldı**.
  - Geçen aday canlıya değil, ileriye dönük paper'a gider.
- **Sızıntı:** kilitli dönemin yönü ve turtle'ın orada ne yaptığı biliniyor (EXP-022: geliştirme PF 0,95, son beş ay
  artı). B ve C o dönemde hiç çalıştırılmadı. Geliştirme ve seçim dönemleri önceki seride trend için çok kullanıldı; bu
  yüzden oradaki rakamlar iyimserdir.
- **Dosyalar:** ana klasörde `data/experiments/EXP-094_arastirma/` (`indir94.py`, `motor94.py`, sürüm betikleri).
- **Aday (2026-12-19, kilitli dönem açılmadan önce sabitlendi):**
  - Geliştirme ve seçimde ~190 sürüm, 376 ölçüm (`denemeler.jsonl`). Seçim dönemine birçok kez bakıldı; oradaki
    rakamlar da artık iyimserdir. Tarafsız tek ölçüm kilitli dönem.
  - **C bacağı (risk payı %70):** günlük karar (00:00 UTC), hacimde ilk 80 coin, en az 45 gün listede (ön kayıttaki 90
    günden farklı). 54 özellik + 6 piyasa durumu özelliği, kesitte sıra. Simetrik ağaçlarla gradyan artırma (600 ağaç,
    derinlik 6, 4 tohum); hedef, oynaklığa bölünmüş kesit fazlası getiri; ufuklar 24, 36, 48, 72 saat ve 48 saat +
    piyasa durumu, beş modelin ortalaması. 3 ayda bir yeniden eğitim, yalnız o ana kadar sonuçlanmış örneklerle. Long ve
    short bacak eşit, beta dengeli, ağırlık tahminin 1,5. kuvveti / oynaklık, tahmin yumuşatma 0,4.
  - **A bacağı (risk payı %30):** 5, 10, 20, 30 günlük Donchian ortalaması, ilk 30 coin, BTC'nin kendi durumuna ters
    işlemler kapalı, 4 saatte bir karar.
  - **Büyüklük:** eşit risk yerine 70 / 30 (ön kayıttan ikinci fark). 30 günlük portföy oynaklık hedefi %50; düşüşü ≤
    %30 tutan en büyük değer. Brüt ≤ 4x, %0,5'ten küçük ağırlık değişimi işlenmez.
  - B (saat etkisi) elendi: en iyi saat farkı ~2 bps, maliyetin altında. D (taşıma) adaya konmadı: günde ~+%0,05, spot
    sermayesi ister.

  | Dönem (7 bps) | Günlük bileşik | Sharpe | Düşüş | 12 bps günlük |
  | --- | ---: | ---: | ---: | ---: |
  | Geliştirme (2020-12 → 2023-06) | +%0,635 | 4,70 | %29,4 | +%0,551 |
  | Seçim (2023-07 → 2024-06) | +%0,608 | 4,59 | %27,6 | +%0,519 |

  - Sınamalar: gelecek kesilince ağırlıklar aynı (fark 1e-15); ayrı yazılmış defter aynı sonuç; 1 saat gecikme
    +%0,575; likiditeye göre maliyet (6 / 8 / 13 bps) +%0,566; 20 bps +%0,405; tahminler karıştırılınca zarar.
  - Dosya özetleri (sha256, ilk 12): motor94 65f40302a0e1, trend94 5c7f14c0593e, ozellik94 538c8124f604, model94
    84f9ba3aa5d0, c3_dene 5e85de6866d5, c6_dene 770470705a52, c8_dene a8d6ba1a6d6e, e_dene 9ceaea59c4a1, final94
    cb28461ffdee, agac.c cda364436592, bagimsiz 66def2682a8c, kilit94 61551c8df719.
  - Komut: `kilit94.py 2024-07-01 2026-12-01 AC`, bir kez. Karar kuralı yukarıdaki; değişmedi.
- **Sonuç (kilitli dönem, 2024-07-01 → 2026-11-30, bir kez açıldı, 2026-12-19): İşe yarar, hedefin altında.**

  | Kilitli dönem | Günlük bileşik | Sharpe | Düşüş | Oran |
  | --- | ---: | ---: | ---: | ---: |
  | Aday, 7 bps | +%0,249 | 1,96 | %44,2 | 0,0056 |
  | Aday, 12 bps | +%0,180 | 1,49 | %47,4 | 0,0038 |
  | Aday, likiditeye göre maliyet | +%0,204 | 1,65 | %46,1 | 0,0044 |
  | Aday, 1 saat gecikme | +%0,213 | 1,71 | %49,9 | 0,0043 |
  | Yalnız C (model) | +%0,200 | 1,61 | %48,6 | 0,0041 |
  | Yalnız A (trend) | +%0,119 | 1,06 | %52,3 | 0,0023 |
  | Taban (Donchian 20 / 10) | +%0,052 | 0,65 | %32,2 | 0,0016 |

  - Hedefe ulaşmadı: günlük getiri hedefin yarısı, düşüş %35 sınırının üstünde. İkinci ölçüt tuttu: Sharpe ≥ 1, 12 bps'te
    artı, oran tabanın 3,5 katı.
  - Geliştirme ve seçimdeki Sharpe 4,6 görülmemiş veride 2,0'a indi. 29 ayın 18'i artı.
  - **Nerede hata yaptı:** modelin tahmin gücü azalmadı (48 saatlik sıra korelasyonu 2021'de 0,07-0,085, 2024-2026'da
    0,066-0,093). Kayıp, tek küçük coindeki ani hareketlerden geldi, iki yönde de: JELLYJELLY ve POWER long'da çöktü, LAB,
    DEXE ve TAC short'ta fırladı. Tek coin günde portföyü %4-9 (brüt 1 iken) düşürdü. Coin tavanı (%15) oynaklığı
    hesaba katmıyordu.
- **v2 ve sonrası (keşif; kilitli dönem artık görülmüş veri, kanıt değil):** 46 sürüm daha denendi.

  | Sürüm (7 bps) | Geliştirme | Seçim | 2024-07 → 2026-11 |
  | --- | --- | --- | --- |
  | Aday (v1), hedef %50 | +%0,636 · Sh 4,71 · %29,8 | +%0,612 · 4,57 · %27,5 | +%0,267 · 2,07 · %46,2 |
  | + coin tavanı oynaklıkla ters (R 0,08) | +%0,653 · 5,17 · %29,1 | +%0,555 · 4,34 · %22,9 | +%0,368 · 2,93 · %43,7 |
  | + 8 saatlik modelle ortalama, hedef %50 | +%0,647 · 5,24 · %25,7 | +%0,528 · 4,29 · %24,3 | +%0,376 · 3,02 · %39,3 |
  | **v2:** aynısı, hedef %35 | +%0,477 · 5,10 · %19,4 | +%0,428 · 4,28 · %20,6 | +%0,290 · 3,10 · %29,4 |

  - İlk satır kilitli koşudan biraz farklı (+%0,249): tavan uygulanışı tablo için ortak koda geçirildi.
  - Tavan R 0,03 ile 0,08 arasında her değerde kilitli dönemin Sharpe'ını 2,8-3,0'a çıkardı; tek ayara bağlı değil. En kötü
    gün −%17'den −%9'a indi.
  - İşe yaramayanlar: yalnız short tavanı, gün içi durdurma (%15, %30), portföyde short sınırı. Yalnız short'u sınırlamak
    yetmedi, çünkü en büyük kayıplar long'lardaydı.
  - Hedef %50 ile altı yılın tamamı +%0,518 / gün, ama düşüş %39,3 ve dönem görülmüş. Bu bir kanıt değil.
  - Maliyete duyarlı: v2'nin son dönemi 12 bps'te +%0,224, 4 bps'te +%0,329.
- **Sonraki adım:** EXP-095 (ileriye dönük).
- **Temizlik:** klasörde yalnız `denemeler.jsonl` (524 ölçüm) ve `kilit_sonuc.txt` kaldı. Adayın kodu EXP-095'te; v1 ve v2'yi
  eski kodla birebir üretiyor (2026-09-01 → 11-30: +%28,88 ve +%31,67).

### EXP-095 · EXP-094 adayının ileriye dönük sınaması (v1 ve v2)

- **Durum:** İleriye dönük testte (ön kayıt 2026-12-19, ölçüm başlangıcı 2026-12-20 00:00 UTC)
- **Neden:** EXP-094'ün tek tarafsız ölçümü v1 içindi. v2, kilitli dönem görüldükten sonra yazıldı; onu ancak yeni veri
  sınar.
- **Adaylar:** `aday.py`'de sabit.
  - v1: EXP-094'ün kilitli adayı, oynaklık hedefi %50.
  - v2: coin tavanı = en fazla %15 ve 0,08 / yıllık oynaklık (30 gün, 7 gün, 24 saatin en büyüğü); günlük ve 8 saatlik
    modelin ortalaması; oynaklık hedefi %35 (bütün geçmişte düşüşü ≤ %30 tutan değer).
- **Yöntem:** kararlar yalnız açık veriden ve sabit koddan çıktığı için süreç çalışmaz. Her ay arşiv dosyaları yayımlanınca
  dönem yeniden oynatılır; aradaki kararlar sonradan değiştirilemez, çünkü kod özetleri burada. Gerçek emir gönderilmez.
  - Maliyet 7 bps, 12 bps sağlamlık. Fonlama gerçek. Model 3 ayda bir yeniden eğitilir (kodda sabit takvim).
  - Ölçmediği şey: gerçek emir defterindeki kayma, kısmi dolum, küçük emir sınırı.
- **Karar (v2, 2026-12-20 → 2027-06-30, 2027 Temmuz başında okunur, 7 bps, saatlik eğri):**
  - **Hedefe ulaştı:** günlük bileşik ≥ %0,5 ve düşüş ≤ %35.
  - **Doğrulandı:** Sharpe ≥ 1, 12 bps'te toplam getiri > 0 ve düşüş ≤ %35.
  - Değilse **Kaldı**. Düşüş herhangi bir ay sonu okumasında %35'i geçerse erken **Kaldı**.
  - v1 aynı ölçütlerle bilgi olarak raporlanır. Parametre değişirse yeni deney açılır.
- **Beklenti:** altı ay, Sharpe'ı 2 olan bir sistemi bile kesin ayırmaz (beklenen t ≈ 1,4). "Doğrulandı" canlıya geçiş izni
  değil, küçük ve gerçek emirli bir denemeyi konuşma koşuludur.
- **Komutlar** (ana klasörde, ay bittikten birkaç gün sonra; ör. ilk okuma 2027 Ocak başı):
  - `py -3.13 data/experiments/EXP-095_ileri/veri95.py 2027-01-01`
  - `py -3.13 data/experiments/EXP-095_ileri/ileri95.py 2026-12-20 2027-01-01` (~4 dakika, ~10 GB bellek)
- **Dosya özetleri (sha256, ilk 12):** motor 0497b1c1fe37, trend 04acad9e7070, ozellik 17ae995a0773, model 2e3ec5edab3f, aday
  cd0d19710e7b, ileri95 8cbf0a614023, veri95 369294dcf37c, agac.c cda364436592, agac.dll 8f581750729e.
- **Sonuç:** (doldurulacak)

### EXP-096 · DEMA 20 / 30 kesişiminden önce giriş ve %2 hedefle satış

- **Durum:** İşe yarar (kural gereği), DEMA'nın katkısı yok; kapatıldı (ön kayıt 2026-12-20, olay ölçümü yapılmadan önce yazıldı)
- **Kaynak:** kullanıcının Pine kodu ve fikri: "kesişimden sonra ani patlamalar olabiliyor; kesişimden önce girilebilirse %2 kârla
  satılabilir". Kod, bir sonraki mumda DEMA 20 ile DEMA 30'u eşitleyen kapanış fiyatını (`Decc`) çiziyor.
- **Bilinenler (sızıntı):** 2026-12-20'de aynı kesişim yılın ilk 50 coininde ölçüldü, 2024-07 sonrası dahil: kapanışta giriş portföyde
  günde −%0,16 ile +%0,06; çizgiye değince giriş −%0,35 ile +%0,02. Fiyat geri dönünce çizgiden zararsız çıkıldığını varsayan ilk
  simülasyon +%0,55 göstermişti; bu hataydı. Yani düz kesişimin ayrılmış dönemdeki sonucu biliniyor; kesişim öncesi giriş, %2 hedef
  ve seçici model orada hiç ölçülmedi.
- **Sorular:**
  1. Yukarı (aşağı) kesişimden sonra fiyat, aynı coin evreninin sıradan anlarına göre fazladan yükseliyor (düşüyor) mu? +%2'ye
     −%2'den önce ulaşma olasılığı farklı mı?
  2. Kesişim öncesi, yalnız o an bilinen veriyle tanımlanan "yaklaşma" anlarında (DEMA farkı kapanıyor, fiyat çizgiye yakın)
     aynı soru. Gelecekte kesişeceği bilinen örnekleri seçmek geleceği görmektir; yapılmaz.
  3. Yaklaşma ve kesişim anlarından patlayacak olanları ileriye yürüyen bir model ayırabiliyor mu?
  4. %2 hedef, stop ve süre sınırıyla portföy ne veriyor? Long ve simetrik short.
- **Yöntem:** EXP-095'in saatlik vadeli paneli (kalkmış coinler dahil), aylık hacimle ilk 80 coin, en az 45 gün listede. Periyotlar 1h,
  2h, 4h, 12h, 1g. Karar mum kapanışında, işlem sonraki saatin açılışında. Aynı saatte hem hedef hem stop görülürse stop sayılır.
  Maliyet taraf başına 7 bps, sağlamlık 12 bps; gerçek fonlama. Model 3 ayda bir, yalnız sonucu o ana kadar belli örneklerle eğitilir.
- **Dönemler:** geliştirme 2020-12 → 2023-06, seçim 2023-07 → 2024-06. 2024-07 → 2026-11 ayrılmış: yalnız sabitlenmiş tek aday,
  bir kez.
- **Karar kuralı (ayrılmış dönem, saatlik eğri, 7 bps):**
  - **Hedefe ulaştı:** günlük bileşik ≥ %0,5 ve düşüş ≤ %35.
  - **İşe yarar:** Sharpe ≥ 1 ve 12 bps'te günlük getiri > 0.
  - Değilse **Kaldı**.
  - Geliştirme ve seçimde Sharpe'ı 1'i geçen aday çıkmazsa ayrılmış dönem açılmadan **Kaldı**.
- **Dosyalar:** ana klasörde `data/experiments/EXP-096_dema/`.
- **Olay ölçümü (geliştirme + seçim; kontrol aynı evrenin sıradan anları):**
  - Düz kesişimde patlama yok: 1h long kesişiminden sonra +%2'ye −%2'den önce ulaşma %48,4, kontrolde %47,6. Diğer periyotlarda
    fark −1,9 ile +1,7 puan. Piyasadan arınmış ortalama getiri çoğu ufukta 15 bp'nin altında; gidiş-dönüş maliyet 14 bp.
  - Kesişim öncesi "yaklaşma" (fark kapanıyor, çizgi ≤ 0,5 ATR uzakta) de aynı: 1h long %48,2. Yaklaşmaların ~%70'i 3 mum içinde kesiyor,
    kesmeyen ~%30 kazancı siliyor. Kesişeceği önceden bilinse oran %55-67 olurdu; bu bilgi o anda yok.
- **Seçici model (olay başına):** mutlak ±%2 hedefiyle en iyi %10'luk dilim +13-18 bp brüt, rastgele anlarda +16-21 bp: DEMA bir şey
  eklemiyor. Hedef piyasadan arındırılıp oynaklığa bölününce kesişimlerin en iyi %10'u 72 saatte +99 bp (geliştirme) ve +72 bp
  (seçim), rastgele anlarda +81 ve +43. Ama portföyde seçim dönemi eksi (günde −%0,05 ile −%0,15): kazanç az sayıda toplu harekette.
- **%2'de sat:** her kuruluşta zararlı. Olay portföyünde günde +%0,179 → −%0,074 (geliştirme); aşağıdaki v3'te +%0,586 → +%0,164.
  %5, %10 ve %20 hedefleri de v3'ü düşürdü. Stoplar (%5, %10) da iyileştirmedi.
- **DEMA'yı modele özellik olarak vermek işe yaradı:** EXP-095'in kesitsel modeline beş periyotta DEMA 30/20 farkı, değişimi, çizgiye
  uzaklık, son kesişimden beri geçen mum ve bunların birleşimi (25 özellik, kesitte sıra) eklendi. Hızlı ayar (3 ufuk, 2 tohum):

  | | 48s IC 2021 | 2022-01 → 2023-06 | seçim | geliştirme portföyü (h %50) | seçim portföyü |
  | --- | --- | --- | --- | --- | --- |
  | Eski 54 özellik | 0,070 | 0,059 | 0,058 | +%0,594 · Sh 4,78 · %26 | +%0,508 · 4,06 · %22 |
  | + DEMA 30/20 | 0,084 | 0,074 | 0,067 | +%0,777 · 6,32 · %17 | +%0,621 · 4,97 · %13 |
  | + üç çift (30/20, 21/9, 200/50) | 0,083 | 0,077 | 0,069 | +%0,759 · 6,11 · %18 | +%0,623 · 5,05 · %15 |
  | + 40/25 (komşu) | 0,088 | 0,076 | 0,059 | +%0,759 · 6,08 · %16 | +%0,559 · 4,56 · %16 |
  | + 25/15 (komşu) | 0,084 | 0,068 | 0,060 | +%0,714 · 5,73 · %20 | +%0,551 · 4,55 · %16 |
  | Yalnız DEMA | 0,040 | 0,046 | 0,035 | +%0,497 · 3,99 · %24 | +%0,241 · 2,14 · %28 |

  - Günlük IC farkı (eşleştirilmiş): geliştirmede +0,016 (t 5,8), seçimde +0,009 (t 1,8; örtüşmesiz günlerde 0,6). Seçimde tek başına
    kesin değil.
  - Modelin ağırlıklarını DEMA durumuyla ayrıca artırıp azaltmak (kesişim yönü, kesişim öncesi; 1h, 4h, 1g) her ayarda düşürdü.
  - Geleceği görme sınaması: veri 2022-03-01'de kesilince tahminler birebir aynı (en büyük fark 0).
- **Aday (2026-12-20, ayrılmış dönem açılmadan sabitlendi): v3** = EXP-095 v2'nin kuruluşu (günlük + 8 saatlik model ortalaması, coin
  tavanı 0,08 / oynaklık, %30 trend) ve modelde DEMA 30/20 özellikleri; EXP-095'in tam ufukları ve tohumları. Portföy oynaklık hedefi
  %50; %35 bilgi için. Geliştirme ve seçim (hızlı ayar, hedef %50): +%0,779 · 6,35 · %18 ve +%0,604 · 4,96 · %14.
  - Çekince: v2'nin coin tavanı ayrılmış dönem görüldükten sonra seçilmişti, v3 onu devralıyor. Bu yüzden sonuç tam tarafsız değil;
    temiz olan kısım aynı kuruluşta DEMA'nın eklediği fark.
  - Özetler (sha256, ilk 12): olay96 01f4677caa3d, kesit96 428e3a2f7609, kport 7ad9ccf82dc1, kilit96 884a710dc664; motor, model ve agac
    EXP-095'tekilerle aynı. 48 portföy ölçümü `denemeler.jsonl`'de.
- **Sonuç (ayrılmış dönem, 2024-07-01 → 2026-11-30, bir kez açıldı, 2026-12-20): İşe yarar; hedefe ulaşmadı ve DEMA bir şey eklemedi.**

  | Ayrılmış dönem | Günlük bileşik | Sharpe | Düşüş | 12 bps günlük |
  | --- | ---: | ---: | ---: | ---: |
  | **v3, hedef %50 (aday)** | +%0,378 | 3,02 | %40 | +%0,281 |
  | v3, hedef %35 | +%0,293 | 3,08 | %30 | +%0,224 |
  | v3 yalnız model, hedef %50 | +%0,356 | 2,87 | %42 | +%0,256 |
  | v2, hedef %35 (EXP-095 kodu) | +%0,290 | 3,10 | %29 | +%0,224 |
  | v2, hedef %50 (EXP-094 keşfi) | +%0,376 | 3,02 | %39 | |

  - v3 ile v2'nin günlük farkı (ikisi de %35) +0,004 puan, t 0,13. Geliştirme ve seçimde aynı fark +0,127 ve +0,061 puandı.
  - Karar kuralının "İşe yarar" koşulu (Sharpe ≥ 1, 12 bps > 0) tutuyor, ama bu v2'nin zaten verdiği sonuç; üstelik v2'nin coin
    tavanı bu dönem görülerek seçilmişti.
  - 29 ayın 21'i artı, 12'si günde %0,5'in üstünde (hedef %50). Yıllara göre +%0,530 (2024'ün ikinci yarısı), +%0,433, +%0,234.
  - **Ders:** DEMA da fiyattan türetilen bir bilgi; modeldeki getiri, oynaklık ve kanal özellikleri onu büyük ölçüde içeriyor.
    Geliştirmede kazancın büyük, seçimdeki eşleştirilmiş sınamanın zayıf (t 1,8) olması bunun ilk işaretiydi.
  - İleriye dönük sınamaya eklenmedi: v2'den ayırt edilemiyor. EXP-095 değişmeden sürüyor.
  - Eğitim ikinci denemede bitti; ilki bilgisayarı kilitlediği için durduruldu ve hiçbir çıktı yazmadı. İkincisi `calis96.py` ile
    (8 iş parçacığı, düşük öncelik, ufuklar tek tek) çalıştı; küçük örnekte tahminler birebir aynı.
- **Kalan dosyalar:** `data/experiments/EXP-096_dema/` altında v3'ü üreten kod, `v2_gunluk.json`, `denemeler.jsonl`, `kilit_sonuc.txt`. Panel ve ara
  tahminler silindi.

### EXP-097 · Kesitsel modele fiyat dışı veri: prim, spot akışı, açık pozisyon ve long/short oranları

- **Durum:** Kaldı, kapatıldı (ön kayıt 2026-12-20, yeni verinin getiriyle ilişkisine bakılmadan yazıldı)
- **Neden:** EXP-096'da DEMA özellikleri geliştirmede v2'yi belirgin geçti, ayrılmış dönemde hiçbir şey eklemedi; fiyattan türeyen
  bilgi modelde zaten var. Kullanıcı 2026-12-20'de fiyat dışı veriyle denemeyi seçti.
- **Hipotez:** vadeli işlemcilerin konumu ve spot ile vadeli akışının farkı, fiyat ve hacimden çıkarılamayan bilgi taşır; modele
  eklenince kesitsel sıralama iyileşir.
- **Bilinenler (sızıntı):** EXP-044 ve EXP-045 aynı pozisyon verisini tek başına sinyal olarak ölçtü: 2022'de açık pozisyon, tüm
  hesap oranı ve taker oranı tutarsız; 2023-H1'de büyük hesapların hesap oranı yüksek olanlar 3 günde evrenin ~0,5 puan üstünde,
  düşük olanlar ~0,5 puan altında. 2024-06 sonrası hiç ölçülmedi. Prim ve spot akışı bu projede kesitsel modelde denenmedi. Bütün
  dönemlerin fiyat seyri ve v1 ile v2'nin ayrılmış dönem sonucu biliniyor.
- **Beklenti:** küçük bir iyileşme ya da hiç; %0,5 hedefi için gereken artış (v2 %50 hedefte +%0,376) büyük.
- **Veri:** data.binance.vision arşivi, yalnız evrendeki coinlerin evrende olduğu aylar ve öncesindeki 2 ay.
  - Prim: `premiumIndexKlines` 1h, 2020'den. Spot: aynı coinin spot 1h mumları (USDT hacmi, alıcı hacmi), 2020'den; spotta olmayan
    coin "yok" sayılır. Pozisyon: `metrics` 5 dk, 2021-12'den; büyük hesap sütunları 2022'nin çoğunda boş.
  - H saatindeki karar prim ve spotta H'den önce kapanan mumu, pozisyon verisinde en geç H − 10 dakikadaki satırı görür.
  - **Ayrılmış dönemin yeni verisi indirilmedi.** Yalnız aday elemeyi geçerse iner.
- **Özellikler (önceden sabit; kesitte sıra, eksik = orta):**
  - Prim (8): son saat, 8, 24, 72, 168, 720 saat ortalaması; 24 − 720 farkı; 168 saat standart sapması.
  - Spot (11): ln(spot / vadeli hacim) 24, 168, 720 saat ve 24 − 720 farkı; spot alıcı payı 24, 168, 720; spot − vadeli alıcı payı
    24, 168; spot hacim artışı (24 saat / 30 gün ortalaması); spotta var mı.
  - Pozisyon (18): tüm hesap, büyük hesap ve büyük pozisyon oranları (ln) için düzey, 24 saat değişim, son 20 güne göre z; büyük
    pozisyon − tüm hesap farkı; açık pozisyon (kontrat) değişimi 4, 24, 72, 168 saat; açık pozisyon / günlük hacim; açık pozisyon
    değişimi x fiyat yönü (24 saat); taker oranı 24, 168 saat.
- **Yöntem:** EXP-095'in v2 kuruluşu (aynı ağaç, ufuk, eğitim takvimi, sepet, trend bacağı, maliyet). Ölçümler hızlı ayarla (3 ufuk,
  2 tohum), taban da aynı ayarla. Denenecekler: (0) taban, (1) + prim, (2) + spot, (3) + pozisyon, (4) + hepsi, (5) yalnız yeni veri,
  (6) taban ile (5)'in ortalaması. Geliştirme sonucuna bakarak en çok 4 ek kuruluş; seçim dönemine göre ayar yapılmaz.
- **Eleme (geliştirme 2021-01 → 2023-06, pozisyon için ayrıca 2022-07 → 2023-06; seçim 2023-07 → 2024-06):** aday tabana göre
  - günlük 48 saat IC farkında **her iki dönemde** t ≥ 2 (Newey-West, 3 gecikme) ve
  - portföyde (oynaklık hedefi %50) günlük getiri farkı iki dönemde de > 0, 7 ve 12 bps'te

  olmalı. DEMA seçimde 1,8 (örtüşmeli) ile bunu geçemezdi. Birden çok kuruluş geçerse geliştirme IC'si en yüksek olan aday olur.
  Geçen yoksa ayrılmış dönem açılmaz: **Kaldı**.
- **Karar (ayrılmış dönem, 2024-07-01 → 2026-11-30, bir kez, tam ayar, 7 bps, saatlik eğri):**
  - **Hedefe ulaştı:** oynaklık hedefi %50 ile günlük bileşik ≥ %0,5 ve düşüş ≤ %35.
  - **Yeni veri işe yarıyor:** oynaklık hedefi %35 ile v2'ye göre günlük fark > 0 ve t ≥ 2. İleriye dönük sınamaya ayrı kayıtla eklenir.
  - Değilse **Kaldı**. v2'nin coin tavanı bu dönem görülerek seçildiği için düzey değil, v2'ye göre fark tarafsızdır.
- **Dosyalar:** ana klasörde `data/experiments/EXP-097_veri/`. EXP-095 dosyaları yalnız okunur.
- **Veri denetimi:** 264 coin, 98.370 gün dosyası (pozisyon), 4.875 ve 4.894 ay dosyası (prim, spot). Geleceği görme sınaması 0 fark;
  elle hesapla aynı. Açık pozisyonun içindeki fiyat vadeli fiyatla her ay 0 saat kaymada örtüşüyor. Büyük hesap sütunları 2022'nin çoğunda boş.
- **Sonuç (hızlı ayar; IC farkı günlük modelde, portföy oynaklık hedefi %50, 7 bps):** taban IC 0,063 / 0,058, portföy +%0,602 / +%0,518.

  | Kuruluş | IC farkı geliştirme (t) | IC farkı seçim (t) | Portföy farkı geliştirme / seçim (puan) | Eleme |
  | --- | ---: | ---: | ---: | --- |
  | 1 + prim | +0,007 (3,5) | −0,001 (−0,3) | | Hayır |
  | 2 + spot | +0,003 (1,5) | −0,001 (−0,2) | | Hayır |
  | 3 + pozisyon | +0,017 (5,1) | +0,016 (3,0) | −0,014 / +0,030 | Hayır |
  | 4 + hepsi | +0,021 (5,4) | +0,006 (0,9) | | Hayır |
  | 5 yalnız yeni veri | −0,006 (−0,9) | −0,007 (−0,6) | | Hayır |
  | 6 taban ile 5'in ortalaması | +0,013 (3,4) | +0,008 (1,4) | | Hayır |
  | 7 ek: yalnız kesintisiz pozisyon sütunları | +0,020 (6,1) | +0,015 (3,1) | −0,028 / +0,008 | Hayır |
  | 8 ek: 7 + prim | +0,023 (6,5) | +0,012 (2,2) | +0,048 / −0,004 | Hayır |
  | 9 ek: 8 + ters hareket riskine göre büyüklük | (8 ile aynı) | | +0,040 / −0,033 | Hayır |
  | 10 ek: 8, ham getiriyle eğitim | +0,029 (7,3) | +0,020 (3,3) | +0,015 / −0,059 | Hayır |

  - Portföy farklarının hiçbirinde |t| 1,1'i geçmiyor. Kontroller: risk büyüklüğü eski veriyle −0,021 / −0,058, ham getiri eğitimi eski
    veriyle −0,028 / −0,016. Ön kayıtta olmayan bir karışım da (7'nin günlüğü, 8'in 8 saatliği) ölçüldü: +0,025 / +0,002; aday sayılmadı.
  - **Beceri artışı gerçek:** pozisyon verisi 24 saat geciktirilince kazancın çoğu kalıyor, coinler arasında karıştırılınca sıfırlanıyor; 2021'de
    (veri yokken) fark gürültü düzeyinde. En güçlü tek özellik açık pozisyon / günlük hacim.
  - **Neden paraya dönüşmüyor (geliştirme, 7. kuruluş):** sıra becerisi +0,032 (t 6,5) artarken ham getiriyle korelasyon +0,005 (t 1,0) artıyor.
    Hacmi pozisyonuna göre şişmiş coinler çoğunlukla düşüyor, arada çok yükseliyor; short'ta küçük kazançlar patlamada geri veriliyor.
  - Risk modeli ters hareketi 30 günlük oynaklıktan iyi tahmin ediyor (yukarı 0,13'e karşı 0,08; aşağı 0,26'ya karşı 0,17), ama büyüklüğü buna
    bağlamak portföyü iyileştirmedi.
- **Karar:** **Kaldı.** Eleme koşulunu (IC ve portföy farkı, iki dönemde de) geçen kuruluş yok. Ayrılmış dönemin yeni verisi indirilmedi, bakılmadı;
  ileride temiz bir sınama için duruyor. EXP-095 değişmeden sürüyor.
- **Ders:** sıralama becerisi (IC) tek başına hedef ölçü olmamalı; EXP-096'da beceri ve geliştirme portföyü birlikte artmıştı ama kalıcı olmadı,
  burada beceri kalıcı ama getiriye dönüşmüyor.
- **Bilgi: maliyet duyarlılığı (taban, oynaklık hedefi %50, geliştirme / seçim):** 0 bps +%0,741 / +%0,656; 2 bps +%0,701 / +%0,617; 4 bps
  +%0,661 / +%0,577; 7 bps +%0,602 / +%0,518. Devir günde sermayenin ~2 katı; taraf başına her 1 bps günde ~0,02 puan.
- **Kalan dosyalar:** `data/experiments/EXP-097_veri/` altında kod ve `denemeler.jsonl`. Panel, indirilen veri ve tahminler silindi
  (`panel97.py` ve `indir97.py` ~20 dakikada yeniden kurar).

### EXP-098 · Limit emirle dolum: v2'nin gerçek işlem maliyeti ve daha hızlı kuruluş

- **Durum:** İşe yarar, hedefin altında; ileriye dönük ölçüme eklendi (ön kayıt 2026-12-20, hiçbir dolum ölçülmeden yazıldı)
- **Neden:** v2 günde sermayenin ~2 katı işlem yapıyor; taraf başına her 1 bps günde ~0,02 puan (EXP-097). Kullanıcı 2026-12-20'de limit
  emri denemeyi seçti.
- **Hipotez:** emirler limit emirle girilip dolmayan kısım piyasa emriyle tamamlanınca gerçek maliyet (komisyon + fiyat kayması + kaçan emrin
  bedeli) 7 bps'ten belirgin düşer. Maliyet düşünce, 7 bps'te kâr etmeyen daha hızlı bir kuruluş da taşınabilir olur.
- **Bilinenler (sızıntı):** v1, v2 ve v3'ün bütün dönemlerdeki getirisi ve maliyet duyarlılığı biliniyor. Dakikalık fiyat ve dolum hiç ölçülmedi.
- **Beklenti:** gerçek maliyet 3-4 bps; v2 ayrılmış dönemde %50 hedefle +%0,376'dan +%0,44-0,46'ya. Tek başına %0,5'e yetmesi beklenmiyor.
- **Veri:** vadeli 1 dakikalık mumlar (arşiv, evrendeki coin-aylar); doğrulama için rastgele seçilen coin-günlerin tek tek işlemleri (aggTrades).
- **Dolum kuralı (dakikalık):** karar t'de; emir ilk dakikanın kapanışında (t + 1 dk) gider. Alış limiti L ancak sonraki bir dakikanın dibi L'nin
  **altına** inerse L'den dolar (değmek yetmez); satış simetrik. Maliyet, portföyün kullandığı t fiyatına göre ölçülür: yön x (dolum / fiyat − 1)
  + komisyon. Komisyon limit 2 bps, piyasa 5 bps; piyasa emrine ayrıca 2 bps kayma (bugünkü 7 bps). Verisi olmayan emir 12 bps.
- **Denenecek yöntemler (önceden sabit):** P: hemen piyasa emri (t + 1 dk). S5, S15, S60, S240: limit yerinde bekler, süre sonunda kalan piyasa
  emriyle tamamlanır. T15, T60: limit her dakika son fiyata taşınır, kalan piyasa emriyle. D60, D240: limit saatlik oynaklığın dörtte biri kadar
  daha iyi fiyata, kalan piyasa emriyle. B240: S240, ama kalan emir tamamlanmaz, sonraki karara bırakılır.
- **Aşama 1 (maliyet):** v2 kuruluşunun (hızlı ayar, oynaklık hedefi %50) gerçek emirleri, tutar ağırlıklı ortalama maliyet. Yöntem geliştirmede
  seçilir. **Geçer:** P'ye göre fark iki dönemde de ≤ −2 bps ve |t| ≥ 3 (karar anına göre kümelenmiş, Newey-West). **Doğrulama:** aynı emirler
  gerçek alış-satış fiyatlarıyla (aggTrades, limit = en iyi alış; ancak o fiyatın altında işlem olunca dolar) en az 400 coin-günde yeniden ölçülür;
  seçilen yöntemin kazancı orada da ≥ 2 bps olmalı. Farklıysa küçük olan kullanılır.
- **Aşama 2 (portföy):** portföy her emrin kendi dolum fiyatıyla yeniden hesaplanır (v2; hedef %50 ve %35).
- **Aşama 3 (daha hızlı kuruluş, yalnız 1. aşama geçerse):** 4 saatte bir karar veren, ufukları 4, 8, 12 ve 24 saat olan model v2'ye eklenir; en çok 4
  kuruluş (karışım payı, düzleştirme). Aynı dolum yöntemi, emir emir. **Geçer:** v2'ye göre günlük fark geliştirmede ve seçimde > 0 ve ikisinde de
  t ≥ 2. Seçim dönemine göre ayar yapılmaz.
- **Karar (ayrılmış dönem 2024-07-01 → 2026-11-30, bir kez, tam ayar):** 1. aşamayı geçen yöntemle v2 ve (varsa) 3. aşamanın adayı.
  - **Hedefe ulaştı:** oynaklık hedefi %50 ile günlük bileşik ≥ %0,5 ve düşüş ≤ %35.
  - **Limit emir işe yarıyor:** ayrılmış dönemde de P'ye göre maliyet farkı ≤ −2 bps ve t ≥ 3. Bu bir dolum ölçümü; getiri düzeyi değil, fark
    tarafsızdır. İleriye dönük sınamaya ayrı bir satır olarak eklenir (EXP-095'in dosyaları değişmez).
  - **Hızlı kuruluş işe yarıyor:** v2'ye (aynı dolumla) göre günlük fark > 0 ve t ≥ 2.
  - Değilse **Kaldı**.
- **Sınırlar:** emrin kendi piyasa etkisi, kısmi dolum ve borsa kesintisi modellenmiyor; küçük hesap varsayılıyor.
- **Aşama 1 sonucu (v2, hızlı ayar, hedef %50; 159.637 emir, tutarın %98,9'unda dakikalık veri var):** tutar ağırlıklı maliyet (bps), P'ye göre fark (t).

  | Yöntem | Geliştirme | Fark (t) | Seçim | Fark (t) | Portföy günlük, geliştirme / seçim |
  | --- | ---: | ---: | ---: | ---: | ---: |
  | P hemen piyasa | 8,04 | | 7,84 | | +%0,582 / +%0,501 |
  | S5 | 6,12 | −1,92 (−17,8) | 5,42 | −2,42 (−20,0) | +%0,619 / +%0,549 |
  | S15 | 5,91 | −2,13 (−16,0) | 5,25 | −2,59 (−17,6) | +%0,624 / +%0,552 |
  | S60 | 5,94 | −2,10 (−11,6) | 5,20 | −2,64 (−13,0) | +%0,623 / +%0,553 |
  | S240 | 5,80 | −2,25 (−11,2) | 5,13 | −2,71 (−8,7) | +%0,626 / +%0,555 |
  | T15 ve T60 | 6,08 | −1,96 (−23,2) | 5,49 | −2,35 (−25,7) | +%0,620 / +%0,548 |
  | D60 | 3,25 | −4,79 (−6,7) | 2,98 | −4,86 (−7,5) | +%0,675 / +%0,597 |
  | **D240** | **2,73** | **−5,32 (−5,7)** | **1,52** | **−6,32 (−6,9)** | **+%0,685 / +%0,625** |
  | B240 (kalan emir yapılmaz) | 3,17 | | 2,91 | | +%0,627 / +%0,556 |

  - Sabit 7 bps ile motor eski sonucu aynen verdi (+%0,602 / +%0,518). B240'ın maliyeti yapılmayan emirleri saymaz, kıyaslanamaz; portföyü D240'ın altında.
  - **Seçilen yöntem D240** (geliştirmede en ucuz): alış limiti ilk dakikanın kapanışından saatlik oynaklığın dörtte biri kadar aşağıda, 4 saat
    bekler, dolmayan piyasa emriyle tamamlanır. Emirlerin %89'u limitten doluyor. Dört yılın hepsinde (−3,3 ile −7,3 bps) ve dört oynaklık
    diliminde ucuz. 2.000 emir ayrı yazılmış döngüyle aynı çıktı.
  - **Doğrulama (aggTrades, 791 coin-gün, 1.785 emir):** piyasa emri 6,99 bps (dakikalık 7,07), D240 4,14 (dakikalık 4,09); iki ölçümün D240 farkı
    +0,06 ± 0,76 bps. D240'ın kazancı bu örnekte −2,85 ± 3,50 (dakikalık aynı örnekte −2,99): örnek tek başına kazancı kanıtlamaya küçük, ama
    dakikalık kuralın iyimser olmadığını gösteriyor. Ortalama yarım makas 1,99 bps; varsayılan 2 bps kayma doğru.
- **Aşama 2:** %35 hedefle D240, geliştirme +%0,517 · Sharpe 5,48 · düşüş %15; seçim +%0,504 · 4,96 · %21 (sabit 7 bps: +%0,462 / +%0,420).
- **Aşama 3 (4 saatte bir model, ufuk 4, 8, 12, 24; tek tohum; D240):** geliştirmede dört kuruluşun farkı: pay 1 düz 0,7 +0,069 (t 3,4); pay 1 düz 0,85
  +0,025 (1,4); pay 2 düz 0,7 +0,084 (2,7); pay 2 düz 0,85 +0,029 (1,1). En yüksek olan (pay 2, düz 0,7) seçimde −0,026 (t −0,6): **geçmedi**,
  hızlı aday yok.
- **Aday (2026-12-20, ayrılmış dönem açılmadan sabitlendi):** v2 (EXP-095, tam ayar) + D240 dolumu. Bir kez, hedef %50 ve %35.
- **Sonuç (ayrılmış dönem, 2024-07-01 → 2026-11-30, bir kez açıldı, 2026-12-20):** sabit 7 bps ile v2 bilinen sonucu aynen verdi (denetim).

  | Kuruluş | Maliyet (bps) | P'ye fark (t) | Hedef %50: günlük · Sharpe · düşüş | Hedef %35: günlük · Sharpe · düşüş |
  | --- | ---: | ---: | --- | --- |
  | v2, sabit 7 bps (eski varsayım) | 7,00 | | +%0,376 · 3,02 · %39 | +%0,290 · 3,10 · %29 |
  | v2 + P (gerçekçi piyasa emri) | 7,72 | | +%0,362 · 2,92 · %40 | +%0,280 · 3,00 · %30 |
  | v2 + S240 (bilgi) | 5,36 | −2,36 (−12,1) | +%0,406 · 3,25 · %39 | +%0,312 · 3,32 · %29 |
  | **v2 + D240 (aday)** | **3,76** | **−3,96 (−3,5)** | **+%0,434 · 3,39 · %38** | **+%0,334 · 3,49 · %29** |

  - **Hedefe ulaştı:** hayır (+%0,434 < %0,5, düşüş %38 > %35).
  - **Limit emir işe yarıyor:** evet (fark ≤ −2 bps ve t ≥ 3).
  - 29 ayın 24'ünde P'den ucuz; en kötü ay +4,8 bps, en iyi ay −11,1 bps. Yıllar: 2024 −3,4, 2025 −3,5, 2026 −5,1.
  - D240'ın basit limite (S240) göre ek kazancı geliştirmede −3,1 (t −3,6), seçimde −3,6 (t −4,6), ayrılmış dönemde −1,6 (t −1,5): yönü aynı ama
    ayrılmış dönemde kesin değil. S240 29 ayın 28'inde P'den ucuz; sağlam olan kazanç bu.
  - Doğrulama (aggTrades, 445 coin-gün, 1.011 emir): D240'ta işlem işlem ile dakikalık ölçümün farkı −0,28 ± 0,73 bps; yarım makas 1,71 bps.
- **Karar:** **İşe yarar, hedefin altında.** v2'nin coin tavanı bu dönem görülerek seçildiği için getiri düzeyi iyimserdir; maliyet farkı tarafsızdır.
- **İleriye dönük satır (2026-12-20 → 2027-06-30):** EXP-095'in donmuş v1 ve v2'si aynı kararlarla, dolum P, S240 ve D240 ile. EXP-095'in kendi kararı
  (7 bps) değişmez. 2027 Temmuz başında: v2'nin D240 maliyeti P'den ≥ 2 bps düşükse **doğrulandı**, düşük değilse **kaldı**, arası **belirsiz**.
  - Komut, EXP-095'in `veri95.py` adımından sonra: `py -3.13 data/experiments/EXP-098_limit/ileri98.py 2026-12-20 2027-01-01` (~5 dakika, 8 iş
    parçacığı). Kasım 2026 ile uçtan uca sınandı, ayrı hesapla aynı (+%5,20).
  - Dosya özetleri (sha256, ilk 12): dolum98 4779e0e0c144, dk98 4283179685d8, ileri98 f1cd8e0f8318, ag db4fd974c490.
- **Canlı için notlar:** günde ~117 emir, medyan emir sermayenin ~%1'i. Simülasyon yalnız fiyattan geçince dolduruyor; emrin kendi etkisi, kısmi dolum,
  borsa kesintisi ve en küçük emir tutarı modellenmiyor.
- **Ders:** model 4-24 saatte daha çok işlem yapınca geliştirmede kazandı, seçimde kazanmadı; ucuz dolum tek başına hızlı işlemi kârlı yapmıyor.
- **Kalan dosyalar:** `data/experiments/EXP-098_limit/` altında kod, `denemeler.jsonl`, `kilit_sonuc.txt`. Dakikalık veri, panel ve tahminler silindi (yeniden
  kurma: `panel97.py`, `dk98.py`, `kesit97.py`; ~25 dakika). EXP-095 dosyaları değişmedi.

### EXP-099 · Derin limit emirle ani sarkma ve sıçramaları toplamak (likidite sağlama), dakikalık

- **Durum:** İşe yarar, hedefin hemen altında (+%0,491); ileriye dönük ölçüme eklendi (ön kayıt 2026-12-20, hiçbir ölçüm yapılmadan yazıldı)
- **Neden:** kullanıcı 2026-12-20'de fonlamayı istemedi, strateji aramaya devam dedi. v2 + limit dolum ayrılmış dönemde +%0,434, Sharpe 3,39, düşüş
  %38. Hedef için gereken hesap: aynı oynaklıkta %0,5 için Sharpe ~3,9; yani v2'den bağımsız, Sharpe'ı ~2 olan ikinci bir kaynak yeter.
  Aynı fiyat özelliklerinden yeni model (EXP-096, 097, EXP-098 3. aşama) bunu vermedi; kaynak başka bir ufuktan gelmeli.
- **Hipotez:** likidasyon ve aceleci piyasa emirleri bir coini piyasadan bağımsız olarak kısa süre "adil" fiyatından koparır. O fiyatın k oynaklık
  ötesinde bekleyen limit emir, bu likiditeyi sağladığı için dakikalar ile saatler içinde geri dönüşten kazanır. Tutuş kısa, long ve short karışık
  olduğu için v2 ile ilişkisi düşük olur.
- **Önceki denemelerden farkı:** EXP-024, 025, 043 ve 052 mum kapandıktan sonra piyasa fiyatından giriyordu (4 saat / gün). Burada giriş hareketin
  içinde, önceden bekleyen limitten; komisyon 2 bps, kayma yok. EXP-098'de coin-ay dakikalık verisi ve doğrulanmış dolum kuralı hazır.
- **Bilinenler (sızıntı):** EXP-098'de çeyrek oynaklık uzağa konan limitin ucuz dolduğu görüldü (bütün dönemlerde); derin limitler (≥ 1 oynaklık) ve
  çıkışları hiç ölçülmedi. 2025-10-10 çöküşünün varlığı biliniyor; ayrılmış dönemde.
- **Beklenti:** dolan emrin arkasından ortalama geri dönüş var, ama ters seçim (haberle düşen coin geri gelmez) bunun çoğunu yer. Başarı olasılığı düşük-orta.
- **Veri:** evrendeki (o ayın ilk 80'i) coin-ayların 1 dakikalık vadeli mumları, 2021-01 → 2024-06. Ayrılmış dönem yalnız aday elemeyi geçerse iner.
- **Kural:**
  - Adil fiyat F: coinin piyasadan arındırılmış dakikalık getirisinin üstel ortalaması (yarı ömür τ); piyasa = evrenin ortanca getirisi ya da hiç.
  - Her dakika, o dakikadan önce kapanan veriyle: alış limiti F x (1 − k σ), satış limiti F x (1 + k σ); σ = son 7 günün saatlik oynaklığı.
  - Alış ancak dakikanın dibi limitin **1 bps altına** inerse limitten dolar (adım yuvarlamasına pay); satış simetrik. Coin başına aynı anda tek pozisyon.
  - Çıkış, dolum dakikasından **sonraki** dakikadan başlar: kâr hedefi limit emirle (2 bps), aynı geçme kuralıyla; H dakika sonunda piyasa emriyle
    (7 bps); varsa zarar durdur piyasa emriyle (7 bps, dakikanın en kötü fiyatı ile stop arasındaki kapanış).
  - Komisyon: giriş 2 bps. Fonlama: tutuş fonlama saatini kapsıyorsa gerçek fonlama.
- **Denenecekler (geliştirmede serbest yineleme, hepsi `denemeler.jsonl`'e):** τ 15, 60, 240 dk; k 1, 1,5, 2, 3, 4, 6; H 15, 60, 240 dk; hedef = yolun
  %25, 50, 100'ü; piyasadan arındırma var / yok. Sonra hata incelemesinden çıkan en çok 10 ek kuruluş.
- **Portföy:** işlem başına ağırlık ∝ 1 / σ, toplam brüt sınırı 2x; saatlik sermaye eğrisi.
- **Eleme (geliştirme 2021-01 → 2023-06 ile seçilen tek kuruluş; seçim 2023-07 → 2024-06'da bir kez):** iki dönemde de
  - tek başına Sharpe ≥ 1,5 (net) ve ortalama işlem > 0;
  - emir bir dakika daha geç taşınsa da (gecikme sınaması) ortalama işlem > 0;
  - v2 + D240 ile birleşince günlük getiri, aynı oynaklıkta v2 + D240'tan yüksek.
  - Ayrıca gerçek işlemlerle (aggTrades, en az 300 dolum) ölçülen ortalama işlem dakikalık ölçümün en az yarısı.
- **Karar (ayrılmış dönem 2024-07-01 → 2026-11-30, bir kez):**
  - **Hedefe ulaştı:** v2 + D240 + bu kaynak, günlük bileşik ≥ %0,5 ve düşüş ≤ %35.
  - **İşe yarar:** v2 + D240'a göre günlük fark > 0 ve t ≥ 2 (aynı oynaklıkta). İleriye dönük ölçüme eklenir.
  - Değilse **Kaldı**. Elemeyi geçen yoksa ayrılmış dönem açılmaz.
- **Dosyalar:** ana klasörde `data/experiments/EXP-099_derin/`. EXP-095 ve EXP-098 dosyaları yalnız okunur.
- **Geliştirme bulguları (2021-01 → 2023-06, 120 ayarlık tarama + 10 ek kuruluş):**
  - **Sarkmada alış çalışıyor:** coin piyasadan bağımsız olarak sert düşünce (τ 15 dk) derin alış emri beş yarıyılın beşinde de artı; derinlik arttıkça işlem
    başına net artıyor (H 60, hedef %100: k 2 +14, k 3 +46, k 4 +101, k 6 +231 bps). **Sıçramada satış çalışmıyor** (her derinlikte ~0 ya da eksi): aday yalnız long.
  - Piyasa hareketi çıkarılmadan (toplam düşüşe göre) kurulan hali çok daha zayıf. k 1 komisyonu karşılamıyor.
  - Geri dönüş kalıcı: k 6'da piyasadan arındırılmış getiri 2022-23H1'de 15 dakikada +92 bps (t 4,9), 24 saatte +131 (t 4,2); kazancın çoğu ilk 15-30 dakikada.
  - Kâr işlemlere ve coinlere yayılmış (en iyi 10 işlem %2-4, 150+ coin), günlere yığılmış (911 günün 170'inde dolum; en iyi 10 gün %54-70): kaynak, toplu çöküşler.
  - Evreni 81-250. coinlere genişletmek Sharpe'ı artırmadı (2,25 → 1,97): dolumlar aynı anlarda geliyor. τ 5 ve 30, H 60 ve 240 benzer sonuç verdi.
  - **Düzeltilen hata:** ilk portföy hesabında aynı dakikada dolan emirler brüt sınırını aşıyordu (2x yerine 8,9x). Sınır kesinleştirildi: sığmayan emir yapılmaz,
    aynı dakikadaki dolumlarda dakika sonunda en zararda olan önce alınır (karamsar).
- **Aday (2026-12-20, geliştirme ile seçildi):** yalnız long; τ 15 dk; dört kademe k 6, 8, 10, 12; hedef adil fiyat; H 30 dk; stop yok; emir başına ağırlık
  min(0,05 x %1 / σ, 0,1); toplam brüt en çok 1x, kademe başına 0,25x. H 30, 10 ek kuruluş içinde kayma ve gecikme sınamalarıyla birlikte en yüksek Sharpe'ı verdiği için.
- **Eleme sonucu (v2 hızlı ayar + D240):**

  | | Geliştirme | Seçim (bir kez) |
  | --- | --- | --- |
  | Kaynak tek başına | +%0,159 · Sh 2,22 · düşüş %8 · 30 ayın 27'si artı | +%0,132 · Sh 2,93 · düşüş %10 · 12 ayın 10'u artı |
  | Ortalama işlem (net) | +265 bps, kazanma 0,77 | +147 bps, 0,73 |
  | + 1 dk gecikme / + 30 bps çıkış kayması | +%0,155 / +%0,144 | +%0,140 / +%0,107 |
  | v2 hedef %50 → kaynakla | +%0,685 (düşüş %20) → +%0,845 (%20) | +%0,625 (%25) → **+%0,760 (%22)** |
  | v2 hedef %35 → kaynakla | +%0,517 (%15) → +%0,677 (%14) | +%0,504 (%21) → +%0,638 (%19) |
  | Aynı oynaklıkta fark (v2 %50) | +0,014 (t 0,3) | +0,112 (t 2,2) |
  | v2 ile günlük ilişki | +0,06 | −0,09 |

  - Gerçek işlemler (350 dolum): 2021 benzetim +671, gerçek +546 bps (−125 ± 106); 2022-23H1 +120 / +108; seçim +107 / +109. Dolanların oranı 0,95 - 1,00. Geçti.
  - Benzetim ayrı yazılmış Python döngüsüyle olay olay aynı (1.838 işlem).
  - Birleşik hesabın dakika içi en kötü anı −%19 (2021-09-07, bütün coinler aynı anda dipte).
  - Dört koşul da geçti; geliştirmedeki aynı oynaklık farkı küçük ve kesin değil, v2 %35 ile hafif eksi (−0,004).
- **Ayrılmış dönem için sabitlenen (açılmadan önce):** v2 tam ayar + D240 + aday. **Birincil: v2 oynaklık hedefi %42.** Bu sayı, v2'nin ayrılmış dönemdeki düşüşü bilindiği
  için seçildi (hedef %50'de %38, %35'te %29); bu yüzden toplam getiri düzeyi tarafsız değildir, kaynağın katkısı tarafsızdır. %50 ve %35 bilgi olarak raporlanır.
  Bilinen bir risk: 2025-10-10 çöküşü; 1x sınır bunu düşünerek 2x yerine seçildi.
  - Dosya özetleri (sha256, ilk 12): derin f3e032e7bb43, derin99 24d46374680f, port99 ddccba36008b, bir99 022ee56ae2f3, sec99 2729c4369f98, v2seri f0491b3cbb4e, kilit99 3a35e5271ad8, cokus99 11632d1a2393.
- **Sonuç (ayrılmış dönem, 2024-07-01 → 2026-11-30, bir kez açıldı, 2026-12-20): İşe yarar; hedefi kıl payı kaçırdı.** v2 bilinen sonucunu aynen verdi (denetim).

  | | v2 + D240 | + kaynak | Aynı oynaklıkta fark (t) |
  | --- | --- | --- | ---: |
  | **Birincil: hedef %42** | +%0,383 · Sh 3,42 · düşüş %33,4 | **+%0,491 · Sh 4,02 · düşüş %31,7** | **+0,073 (2,6)** |
  | Hedef %50 (bilgi) | +%0,434 · 3,39 · %38,2 | +%0,543 · 3,95 · %35,1 | +0,077 (2,7) |
  | Hedef %35 (bilgi) | +%0,334 · 3,49 · %28,7 | +%0,442 · 4,14 · %27,6 | +0,066 (2,4) |

  - **Hedefe ulaştı:** hayır. +%0,491 < %0,5. %50 hedefte getiri tutuyor ama düşüş sınırın 0,1 puan üstünde. İkisini birden tutturan bir ara değer seçmek, sonucu görüp ayar
    yapmak olur; yapılmadı.
  - **İşe yarar:** evet (aynı oynaklıkta fark > 0, t 2,6). Kaynağın katkısı tarafsız; toplam düzey değil (%42 ve v2'nin coin tavanı bu dönem bilinerek seçildi).
  - Kaynak tek başına: +%0,108 / gün, Sharpe 2,42, düşüş %11 (saatlik), 1.845 işlem, ortalama +114 bps, kazanma 0,65, 29 ayın 23'ü artı, v2 ile ilişki +0,03; 883 günün 441'inde dolum.
  - Dayanıklılık (birincil, birleşik): 1 dk gecikme +%0,475 (aynı oynaklıkta t 1,5); 30 bps çıkış kayması +%0,465 (t 1,7); rastgele dolum sırası +%0,503; yarım boy +%0,446.
  - Gerçek işlemler (240 dolum, üç parça): benzetim +171 / +38 / +135, gerçek +172 / +31 / +124 bps; dolanların oranı 0,96 - 1,00.
  - İşlem başına kazanç yıllar içinde küçülüyor: 265 (geliştirme), 147 (seçim), 114 bps (ayrılmış).
- **En büyük risk: 2025-10-10 çöküşü.** Dip bacağı 21:20'de sermayenin %48'ini (düzeltme, EXP-129: aynı kodun dakika serisinde **%56,6**) eksiye götürdü, gün sonunda −%7,6'ya döndü. Birleşik hesap (hedef %42) 21:21'de günün başına göre −%40
  (dakika dibiyle), gün sonu −%1,7. Saatlik eğri bunu göstermiyor: **dakikalık ölçümde en büyük düşüş %34 (kapanış), %40 (dip).** Hesabı ayakta tutan v2'nin short kârıydı; borsa o anda
  short'ları zorla kapatsaydı (ADL) ya da short kârı sayılmasa kayıp −%95 olurdu. İlk yazılan çöküş denetimi tek dakikanın hareketine göre sıraladığı için bunu kaçırdı; düzeltildi
  (`cokus99.py`, gün boyunca birikimli).
- **Karar:** **İşe yarar, hedefin hemen altında.** Projede ayrılmış dönemde v2'ye anlamlı katkı veren ilk bağımsız kaynak.
- **İleriye dönük satır (2026-12-20 → 2027-06-30, 2027 Temmuz başında okunur):** donmuş v2 (hedef %42, D240) + donmuş kaynak. Parametre değişmez, gerçek emir gönderilmez.
  - **Hedefe ulaştı:** birleşik günlük bileşik ≥ %0,5 ve düşüş (saatlik) ≤ %35.
  - **Kaynak doğrulandı:** kaynağın toplam getirisi > 0, Sharpe ≥ 1 ve 30 bps çıkış kaymasıyla da > 0. Toplamı ≤ 0 ise **kaldı**, arası **belirsiz**.
  - Komut, EXP-095'in `veri95.py` adımından sonra: `py -3.13 data/experiments/EXP-099_derin/ileri99.py 2026-12-20 2027-01-01` (~5 dakika, 8 iş parçacığı). Kasım 2026 ile uçtan uca
    sınandı, ana hesapla aynı (kaynak −%0,7).
  - Dosya özetleri (sha256, ilk 12): ileri99.py 3ca9dd0f7010, derin.c f3e032e7bb43, derin.dll 7291efa93357, derin99.py 24d46374680f, port99.py ddccba36008b, bir99.py 022ee56ae2f3, sec99.py 2729c4369f98, cokus99.py baab0f799f82.
- **Canlı için notlar:** emirler yalnız fiyat limite yaklaşınca konmalı (80 coin x 4 kademe her dakika taşınırsa emir sınırı dolar) ve dolan toplam 1x'i bulunca kalanlar iptal edilmeli;
  benzetim bunun gecikmesiz yapıldığını varsayıyor. Çöküşte borsa kesintisi, ADL ve teminat kuralları modellenmiyor.
- **Ders:** yeni bilgi (aynı model) yerine yeni ufuk ve yeni dolum biçimi işe yaradı; kazanç, çöküşte kaçanların acelesinden geliyor, riski de aynı yerde.
- **Kalan dosyalar:** `data/experiments/EXP-099_derin/` altında kod, `denemeler.jsonl`, `kilit_sonuc.txt` ve `taban.npz` (v2'nin %35, %42, %50 hedefli ve dip kaynağının saatlik
  getirileri, üç dönem; yeni bir kaynağın katkısı bununla dakikalık veri kurulmadan ölçülür). Dakikalık veri, panel ve tahminler silindi; yeniden kurmak için motor EXP-095'ten,
  `dk98.py` ve `ag.py` EXP-098'den, panel EXP-097'den alınır.

### EXP-100 · Vadeli fiyatın spot endeksinden kopması: endekse göre derin limit emir, iki yönlü, dakikalık

- **Durum:** Kaldı, kapatıldı (ön kayıt 2026-12-20, endeks verisiyle hiçbir ölçüm yapılmadan yazıldı)
- **Neden:** EXP-099 hedefin hemen altında kaldı (+%0,491) ve en kötü anları coinin bütün borsalarda birden düştüğü çöküşler. Vadeli fiyatın spot endeksinden
  kopması ise kendiliğinden kapanır (aynı malın iki fiyatı); haberle düşen coinde vadeli ile endeks birlikte iner, emir dolmaz.
- **Hipotez:** vadeli fiyat, endeks + olağan farkın k oynaklık altına (üstüne) inince bekleyen alış (satış) limiti dakikalar içinde kapanan farktan kazanır. Short taraf da
  çalışabilir: EXP-099'da sıçramada satış kaybettirdi, çünkü orada ölçü piyasanın ortancasıydı; burada ölçü coinin kendi spot fiyatı.
- **Bilinenler (sızıntı):** EXP-099'un bütün dönemlerdeki sonucu ve 2025-10-10 günü. Endeks fiyatıyla vadeli fiyatın dakikalık farkı hiçbir dönemde ölçülmedi; 2024-06 sonrası endeks
  verisi hiç indirilmedi.
- **Beklenti:** fark çoğunlukla komisyonun altında; büyük kopmalar seyrek ve EXP-099'un dolumlarıyla kısmen aynı anlarda. Başarı olasılığı düşük-orta.
- **Veri:** data.binance.vision `indexPriceKlines` 1 dk (kapanış), EXP-099'un coin-ayları.
- **Kural:** olağan fark b = ln(vadeli / endeks)'in üstel ortalaması (yarı ömür τ). Adil fiyat F = endeks x e^b, önceki dakikanın verisiyle. Alış limiti F x (1 − k σ), satış F x (1 + k σ).
  Dolum, çıkış, komisyon ve kesin sınır EXP-099 ile aynı (1 bps geçme payı, hedef limitle, süre sonunda piyasa emri; karamsar dolum sırası).
- **Denenecekler (geliştirme, hepsi kayda):** τ 60, 480 dk; k 0,5, 0,75, 1, 1,5, 2, 3, 4; H 15, 60, 240; hedef %50, 100; iki yön ayrı. Sonra en çok 6 ek kuruluş.
- **Portföy:** EXP-099'un ağırlık kuralı; bu kaynağın toplam brütü en çok 1x (yönler eşit paylaşır), EXP-099'unkine ek.
- **Eleme (geliştirmede seçilen tek kuruluş; seçimde bir kez):** iki dönemde de tek başına Sharpe ≥ 1,5; 1 dk gecikmeyle ortalama işlem > 0; v2 (hedef %42, D240) + EXP-099'a eklenince aynı
  oynaklıkta günlük getiri artıyor; gerçek işlemlerle (≥ 200 dolum) ortalama işlem benzetimin en az yarısı.
- **Karar (ayrılmış dönem 2024-07-01 → 2026-11-30, bir kez):** v2 (hedef %42) + EXP-099 + bu kaynak.
  - **Hedefe ulaştı:** günlük bileşik ≥ %0,5 ve düşüş (saatlik) ≤ %35; dakikalık düşüş ayrıca yazılır.
  - **İşe yarar:** bu kaynak olmadan kurulan hesaba göre aynı oynaklıkta günlük fark > 0 ve t ≥ 2.
  - Değilse **Kaldı**. Elemeyi geçen yoksa 2024-06 sonrası endeks verisi indirilmez.
- **Dosyalar:** ana klasörde `data/experiments/EXP-100_endeks/` (yalnız `denemeler.jsonl`; kod ve endeks verisi silindi). EXP-099'un donmuş dosyaları değişmedi.
- **Sonuç (geliştirme, 70 ayar + 6 ek kuruluş): elemeyi geçen yok.** Benzetim ayrı yazılmış döngüyle aynı (1.626 işlem).
  - k ≤ 2 her tutuşta komisyonu karşılamıyor. Long k 4 tek başına çalışıyor (+%0,105 / gün, Sharpe 1,74) ama EXP-099 ile günlük ilişkisi +0,84 - 0,88; v2 + EXP-099'a eklenince aynı
    oynaklıkta −0,10 (t −3,6). Short taraf dengesiz (k 4: +42 bps ama 2021'in ikinci yarısı −154) ve eklenince fayda yok (−0,010, t −0,9).
  - **Neden:** bir dakika içinde endeks de vadeliyle birlikte iniyor; önceki dakikanın endeksine bağlı emir, düz fiyat düşüşünü alan emirden ayrışmıyor.
  - **Endeks, dolumun iyisini kötüsünden ayırmıyor:** EXP-099 dolumlarında dolum dakikasındaki vadeli - endeks farkının beş diliminin hepsinde sonraki 15-60 dakika artı.
- **Karar:** **Kaldı.** Seçim dönemi ve 2024-06 sonrası endeks verisi açılmadı (indirilmedi).
- **Ders ve sonraki fikir:** çöküş dakikasının **kapanışından** sonra da toparlanma var (2022-23H1: 15 dakikada +106 - +223 bps, t 2,6 - 10). Giriş için düşen fiyatın önünde beklemek şart değil: EXP-101.

### EXP-101 · Çöküşten sonra giriş: ani düşüş dakikası bitince alış, dakikalık

- **Durum:** Kaldı, kapatıldı (ön kayıt 2026-12-20; ön kayıt anında kuralın hiçbir dönemde ölçümü yoktu, aşağıdaki sızıntı hariç)
- **Neden:** EXP-099'un en kötü anı, emirlerin çöküşün başında dolup düşüşü sonuna kadar taşımasıydı (2025-10-10). EXP-100'ün tanısı, düşüş dakikası kapandıktan sonra da toparlanmanın sürdüğünü
  gösterdi. Ayrıca v2 (oynaklık %44, Sharpe 3,4) ile EXP-099 (oynaklık %17, Sharpe 2,4) arasında en iyi pay için bu kaynağa ~1,8 kat risk düşer; bunu daha çok bekleyen emirle değil, düşüş
  durduktan sonra girerek vermek kuyruk riskini büyütmez.
- **Hipotez:** piyasadan bağımsız sert düşen coin, düşüş dakikası kapandıktan sonra piyasa emriyle alınınca 15-60 dakikada maliyetin belirgin üstünde kazandırır; fiyatın dönmeye başladığını
  beklemek (onay) kötü anları azaltır.
- **Bilinenler (sızıntı):** EXP-100 tanısı geliştirme döneminde EXP-099 dolumlarından sonraki ortalama getiriyi gösterdi. EXP-099'un bütün dönemlerdeki sonucu ve 2025-10-10'un dakika dakika
  seyri biliniyor. Seçim ve ayrılmış dönem EXP-099 için görülmüştür; burada tam tarafsız değil, kural için ilk bakıştır.
- **Kural:** sapma d = coinin (piyasadan arındırılmış ya da ham) dakikalık getirisinin üstel ortalaması, τ 15 dk (EXP-099'daki). t dakikası d ≤ −k σ ile kapanınca, t + 1'in kapanışında piyasa
  emriyle alış (7 bps; bir dakika gecikme payı). H dakika sonra piyasa emriyle satış (7 bps). Coin başına tek pozisyon; çıkıştan sonra H dakika yeni giriş yok.
  - Onay: yok ya da t dakikası önceki kapanışın üstünde kapanmış.
- **Denenecekler (geliştirme, hepsi kayda):** arındırma var / yok; k 3, 4, 6, 8; onay var / yok; H 15, 30, 60, 240. Sonra en çok 6 ek kuruluş.
- **Portföy:** EXP-099'un ağırlık kuralı, kesin sınır, aynı dakikada karamsar sıra (bir dakika sonra en zararda olan önce). Bu kaynağın brütü en çok 1x, EXP-099'unkine ek.
- **Eleme (geliştirmede seçilen tek kuruluş; seçimde bir kez):** iki dönemde de tek başına Sharpe ≥ 1,5; çıkışta 30 bps ek kaymayla ve bir dakika daha geç girişle ortalama işlem > 0;
  v2 (hedef %42, D240) + EXP-099'a eklenince ham günlük getiri artıyor ve aynı oynaklıkta azalmıyor; gerçek işlemlerle (≥ 200 giriş) ortalama işlem benzetimin en az yarısı.
- **Karar (ayrılmış dönem 2024-07-01 → 2026-11-30, bir kez):** v2 (hedef %42) + EXP-099 + bu kaynak.
  - **Hedefe ulaştı:** günlük bileşik ≥ %0,5, düşüş (saatlik) ≤ %35 **ve** dakikalık kapanışla düşüş ≤ %40. EXP-099'un dersi: saatlik eğri tek başına yetmez.
  - **İşe yarar:** bu kaynak olmadan kurulan hesaba göre aynı oynaklıkta günlük fark > 0 ve t ≥ 2.
  - Değilse **Kaldı**. Dönem EXP-099 için görüldüğünden, geçen sonuç da ancak ileriye dönük ölçümle kesinleşir.
- **Aday (2026-12-20, ayrılmış dönem açılmadan önce sabitlendi):** piyasadan arındırılmış sapma, k 4, onaysız, H 15 dakika, ağırlık ve sınırlar EXP-099'daki gibi (tek kademe, brüt ≤ 1x).
  - **Tarama (64 ayar + 6 ek kuruluş):** arındırılmış sapmada 32 ayarın hepsi ortalamada artı. Arındırılmamış sapma belirgin zayıf. Onay işlem başı kârı artırıyor, işlem sayısını yarılıyor,
    toplamda yararsız. Uzun tutuş (60 dk) EXP-099 ile ilişkiyi +0,85'e çıkarıyor; 15 dakika +0,23'te bırakıyor, seçim bu yüzden.
  - **Geliştirme:** +%0,055 / gün, Sharpe 2,52, düşüş %4; 757 işlem, +132 bps, 27/30 ay artı. v2 + EXP-099 +0,766 → +0,819; aynı oynaklıkta +0,016 (t 1,2).
  - **Seçim (bir kez):** +%0,089 / gün, Sharpe 2,18, düşüş %2,5; 338 işlem, +173 bps, 7/12 ay artı. v2 + EXP-099 +0,700 → +0,790; aynı oynaklıkta +0,035 (t 0,9).
  - Bir dakika daha geç giriş: +108 / +142 bps. Çıkışta 30 bps ek kayma: +102 / +143 bps.
  - **Gerçek işlemler (241 giriş):** benzetim +108 / +147 / +155, gerçek +105 / +144 / +156 bps; fark en çok 3 bps. Eleme geçildi.
  - **Bilinen zayıflık:** aynı oynaklıktaki katkı iki dönemde de istatistik olarak sıfırdan ayrılmıyor. Dakikalık kapanışla düşüş seçimde %25,0 → %30,8 (2024-06-07).
- **Sonuç (ayrılmış dönem, bir kez; kurulum ayrı yazılmış döngülerle aynı):**

  | Kuruluş | Günlük bileşik | Sharpe | Düşüş (saatlik) | Düşüş (dakikalık kapanış / dip) |
  |---|---|---|---|---|
  | v2 (%42) + EXP-099 | +%0,491 | 4,02 | %31,7 | %32,5 / %36,5 |
  | + EXP-101 adayı | +%0,484 | 3,73 | %34,4 | **%67,8 / %70,6** |
  | Aday tek başına | −%0,005 | −0,08 | %17,9 | - |

  - 1.714 işlem, −3 bps, kazanma 0,44, 9/29 ay artı. Aynı oynaklıkta katkı −0,038 (t −1,9). Çıkışta 30 bps ek kaymayla −0,067 (t −3,3).
  - Bir dakika geç girişli denetim kolu birleşik hesapta +%0,502 gösterdi (düşüş %35,0, aynı oynaklıkta katkı −0,006). Aday o değildi ve fark sıfır; **sonuç sayılmadı.**
- **Neden:**
  - **Kenar kaybolmuş:** 10 Ekim 2025 dışarıda bırakılınca bile işlem başı +132 → +173 → +13 bps. İşlemlerin çoğunu oluşturan 4 - 5 σ'lık düşüşlerde +113 → +88 → 0 bps; yalnız 7 σ üstü artı (+146).
  - **Kuyruk riski azalmadı, büyüdü:** 2025-10-10'da düşüş tek dakikada bitmedi; kural ilk dakikadan sonra girip devamını taşıdı (o gün −%14,4). EXP-099'un pozisyonlarıyla aynı anda dolu.
- **Karar:** **Kaldı.** Ayar değiştirilip yeniden ölçülmeyecek.
- **Dersler:**
  - Geliştirme ve seçimde Sharpe > 2, gerçek işlem doğrulaması 3 bps içinde olan bir kaynak ayrılmış dönemde sıfır çıkabildi. Benzetimin doğru olması kenarın sürdüğü anlamına gelmiyor.
  - EXP-099 için uyarı: aynı olgudan besleniyor ve onun da işlem başı kârı küçülüyor (265 → 147 → 114 bps). İleri ölçümde kaynağın ayrıca izlenmesi doğru.
  - Ayrılmış dönem artık çok kez görüldü; burada hedefi geçen yeni bir kuruluş bile ileriye dönük ölçülmeden kanıt sayılmaz.
- **Dosyalar:** ana klasörde `data/experiments/EXP-101_sonra/` (deneme kaydı ve sonuç; kod silindi).

### EXP-102 · Opsiyon satışı: BTC ve ETH'de delta korumalı başabaş straddle

- **Durum:** Kaldı, kapatıldı (ön kayıt 2026-12-20; ön kayıt anında opsiyon verisiyle hiçbir getiri ölçülmemişti, yalnız kaynakların var olduğu ve alan adları kontrol edilmişti)
- **Neden:** fiyat, hacim ve pozisyon verisinden yeni kaynak çıkmıyor (EXP-096, 097, 100, 101). Opsiyon satıcısı fiyatın yönünden değil, beklenen oynaklığın gerçekleşenden pahalı satılmasından
  kazanır; v2 ve EXP-099 ile ilişkisinin düşük olması beklenir.
- **Hipotez:** her gün satılan ve vadeliyle delta koruması yapılan başabaş straddle, komisyon, alış-satış farkı ve koruma maliyetinden sonra kazandırır.
- **Bilinenler (sızıntı):** BTC ve ETH'nin fiyat seyri ve 2025-10-10 biliniyor. Yayınlarda BTC oynaklık primi artı; hakemsiz bir sayfa 2024-2026'da yatay ya da eksi olduğunu yazıyor.
- **Beklenti:** prim küçülmüş olabilir; çöküş günlerinde kayıp EXP-099 ile aynı ana denk gelir. Başarı olasılığı düşük-orta.
- **Veri:**
  - Deribit açık işlem arşivi (`history.deribit.com`), her gün 08:00-09:00 UTC. Arşiv yalnız 2024-12'den başlıyor.
  - Binance `EOHSummary` (saatlik opsiyon alış / satış kotasyonu), 2023-05-18 → 2023-10-23.
  - Koruma için BTCUSDT ve ETHUSDT vadeli 1 dk mumları ve fonlama (yalnız maliyet olarak).
  - Tardis'in ayın ilk günü örnekleri kullanılmadı: boyut kontrolü sırasında aktarım sınırına takıldı.
- **Dönemler:** geliştirme 2024-12-01 → 2025-11-30 (Deribit, 12 ay); seçim 2023-05-18 → 2023-10-23 (Binance, başka borsa ve başka yıl); ayrılmış 2025-12-01 → 2026-11-30 (Deribit, 12 ay).
  Ayrılmış dönemin opsiyon verisi aday sabitlenmeden indirilmez.
- **Kural:** her gün 09:00'da, vadesi V gün olan seride fiyata en yakın kullanım fiyatından bir alım ve bir satım opsiyonu satılır; vadeye kadar taşınır.
  - **Satış fiyatı:** 08:00-09:00 arasında o seride, başabaşa yakın (|ln(K/F)| ≤ 0,5 σ√T) **satıcının piyasa emriyle** gerçekleşen işlemlerin ortanca oynaklığı (yani alış kotasyonu) ile
    Black-Scholes. Böyle işlem yoksa o gün satış yok.
  - **Boy:** her gün özkaynağın sabit yüzdesi kadar prim, V güne bölünerek; BTC ve ETH eşit. Yüzde, geliştirmede kaynağın oynaklığı %15 olacak biçimde bir kez ayarlanır.
  - **Koruma:** toplam delta, giriş oynaklığıyla, vadeli kapanış fiyatından h saatte bir sıfırlanır. Vade sonu fiyatı 07:30-08:00 ortalaması.
  - **Maliyet:** opsiyon başına dayanağın %0,03'ü (primin en çok %12,5'i), haftalık ve uzun vadede vade sonunda %0,015 (aynı üst sınır), korumada 5 bps ve gerçek fonlama.
- **Denenecekler (geliştirme, hepsi kayda):** V 1, 7, 30; h 1, 8; süzgeç yok / satış oynaklığı > tahmin / > 1,15 x tahmin (tahmin: son 1, 7 ve 30 günün 5 dakikalık gerçekleşen oynaklıklarının ortalaması);
  kanat yok / delta 0,10 alım ve satım opsiyonu alıcının piyasa emri oynaklığıyla satın alınarak kayıp sınırlı. Toplam 36. Sonra en çok 6 ek kuruluş.
- **Eleme (geliştirmede seçilen tek kuruluş; seçimde bir kez):**
  - Geliştirmede (2025-10-10 dahil) tek başına Sharpe ≥ 1,5; BTC ve ETH ayrı ayrı artı; v2 (hedef %42) + EXP-099'a eklenince aynı oynaklıkta günlük getiri artıyor.
  - Seçimde, Binance alış kotasyonuyla, net getiri artı.
- **Karar (ayrılmış 12 ay, bir kez):** v2 (hedef %42) + EXP-099 + bu kaynak.
  - **Hedefe ulaştı:** 29 aylık ayrılmış dönemin tamamında günlük bileşik ≥ %0,5 ve saatlik düşüş ≤ %35; kaynak ilk 17 ayda kapalı sayılır (o ayların bir kısmı geliştirmede kullanıldı).
    Ayrıca kaynak tek başına Sharpe ≥ 1.
  - **İşe yarar:** kaynaksız hesaba göre aynı oynaklıkta günlük fark > 0 ve t ≥ 2.
  - Değilse **Kaldı**. Temel sistem bu dönemde görüldüğünden geçen sonuç da ancak ileriye dönük ölçümle kesinleşir.
- **Veri kontrolü:** 365 günün hepsi dolu (BTC 346.478, ETH 250.383 işlem). Black-Scholes ile gerçek işlem fiyatı arasında ortanca fark %0 - 2. Benzetim ayrı yazılmış döngüyle aynı
  (726 işlem, fark 0).
- **Sonuç (geliştirme, 36 ayar + 6 ek kuruluş): elemeyi geçen yok.** Hiçbir kuruluş iki coinde birden artı değil; ortanca Sharpe −1,4. Eklenince aynı oynaklıkta günlük getiri her kuruluşta azalıyor.
  - **Prim yok:** satış oynaklığı gerçekleşenin altında kalmış.

    | Vade | BTC satış / gerçekleşen (5 dk) | ETH satış / gerçekleşen (5 dk) |
    |---|---|---|
    | 1 gün | %38,9 / %42,5 | %62,2 / %68,4 |
    | 7 gün | %42,6 / %44,6 | %66,7 / %71,8 |
    | 30 gün | %44,7 / %45,2 | %66,8 / %73,3 |

  - **Maliyet ağır:** 1 günlük straddle'da saatlik koruma BTC'de primin %13'ünü, ETH'de %8'ini yiyor; 8 saatte bir koruma %5 ve %3.
  - **Ek kuruluşlar (delta 0,25 ve 0,10 strangle, V 1 / 7 / 30, h 8):** BTC 30 günlükte Sharpe 1,53 ve 2,03; ETH aynı kuruluşlarda −1,77 ve −1,49. 30 günlükte günlük kâr-zarar giriş
    oynaklığıyla değerlendiğinden bu Sharpe'lar olduğundan yüksek görünür.
- **Karar:** **Kaldı.** Seçim ve ayrılmış dönem açılmadı. Yalnız BTC'ye geçmek sonucu gördükten sonra kural değiştirmek olurdu; yapılmadı.
- **Dosyalar:** ana klasörde `data/experiments/EXP-102_opsiyon/`.

### EXP-103 · Opsiyon piyasasındaki bilgiyle BTC / ETH yönü ve sistemin boyu

- **Durum:** Kaldı, kapatıldı (ön kayıt 2026-12-20; ön kayıt anında opsiyon verisinden türetilen hiçbir işaretin getiriyle ilişkisi ölçülmemişti)
- **Neden:** EXP-102 prim bulmadı, ama aynı veri fiyat verisinde olmayan bir şey söylüyor: koruma talebi ve piyasa emriyle opsiyon alanların yönü.
- **Hipotez:** 08:00-09:00 arasında opsiyon piyasasından okunan işaret, sonraki 24 saatin BTC / ETH getirisini ya da mevcut sistemin (v2 %42 + EXP-099) o günkü getirisini öngörür.
- **Bilinenler (sızıntı):** geliştirme yılında oynaklık primi yok (EXP-102). BTC, ETH ve mevcut sistemin getirileri biliniyor.
- **Beklenti:** iki coin ve bir yıl, ölçüm gücü düşük. Başarı olasılığı düşük.
- **İşaretler (beş tane; her biri önceki 30 günün ortalaması ve sapmasıyla ölçeklenir, ±2'de kesilir):**
  1. Akış: piyasa emirlerinin delta ağırlıklı net yönü / toplam miktar (beklenen işaret +).
  2. Çarpıklık: delta 0,25 alım eksi satım opsiyonu oynaklığı, 5-9 gün vadede (+).
  3. Vade eğimi: en yakın 1 gün oynaklığı / 20-45 gün oynaklığı (−).
  4. Oynaklık primi: 20-45 gün oynaklığı − gerçekleşen tahmini (+).
  5. Oynaklık değişimi: 20-45 gün oynaklığının bir günlük değişimi (−).
- **Kullanım:** (a) 09:00'da coinin vadelisinde işaretle orantılı pozisyon, 24 saat, 5 bps; (b) mevcut sistemin günlük boyu 1 + 0,25 x işaret. Toplam 5 x 2 = 10 ölçüm; ek kuruluş yok.
- **Eleme (geliştirme 2024-12 → 2025-11):** (a) BTC ve ETH'de aynı ve beklenen yönde, birlikte net Sharpe ≥ 1,5 ve t ≥ 2,5; (b) aynı oynaklıkta günlük fark > 0 ve t ≥ 2,5. On ölçüm olduğundan
  eşik 2 yerine 2,5.
- **Karar (ayrılmış 2025-12 → 2026-11, bir kez):** EXP-102'deki iki ölçüt. Elemeyi geçen yoksa **Kaldı** ve ayrılmış yılın opsiyon verisi indirilmez.
- **Sonuç (geliştirme, 10 ölçüm): elemeyi geçen yok.**

  | İşaret | Sharpe BTC / ETH | Birlikte Sharpe (t) | Sistemin boyunda kullanınca fark, % / gün (t) |
  |---|---|---|---|
  | Akış | −1,28 / −3,27 | −3,01 (−2,9) | −0,027 (−1,2) |
  | Çarpıklık | +0,94 / +0,67 | +0,89 (0,9) | −0,005 (−0,2) |
  | Vade eğimi | −0,21 / −1,28 | −0,95 (−1,0) | +0,005 (0,2) |
  | Oynaklık primi | +0,12 / −0,29 | −0,12 (−0,1) | +0,013 (0,5) |
  | Oynaklık değişimi | −0,46 / −0,12 | −0,28 (−0,4) | −0,008 (−0,3) |

- **Karar:** **Kaldı.** Akış işareti beklenenin tersine çalışıyor; ters yön sonradan görüldüğü için burada geçmiş sayılmaz, ayrı deneyde tek kuralla sınanacak (EXP-104).
- **Tanı (akış):** ETH'de bir sapmalık akıştan sonra 8 saatte −44 bps, 24 saatte −60 bps (t −2,8), dört çeyrekte de aynı yönde, son 1 ve 24 saatin fiyat hareketi hesaba katılınca da sürüyor (t −2,9).
  Vadesi 3 günden uzun opsiyonlarda daha güçlü (t −3,8). BTC'de ilişki yok (t −0,8).

### EXP-104 · ETH opsiyon akışının tersine işlem (tek kural, tek ölçüm)

- **Durum:** Kaldı, kapatıldı (ön kayıt 2026-12-20; ayrılmış yılın opsiyon verisi kayıt gönderildikten sonra indirildi)
- **Neden:** EXP-103'ün tanısı. Olası düzenek: opsiyonu satan piyasa yapıcı korunmak için vadelide aynı yönde işlem yapar, fiyat geçici itilir ve sonraki gün geri gelir. ETH'de opsiyon hacmi
  vadeliye göre büyük olduğundan etki orada görünür, BTC'de görünmez.
- **Hipotez:** 08:00-09:00 arasında ETH opsiyonu alanların delta ağırlıklı net yönü yüksekse ETH sonraki 24 saatte düşer (düşükse yükselir).
- **Uyarı:** kural, geliştirme yılında yirmiye yakın bakıştan sonra seçildi. O yılın sonucu (Sharpe 2,62, t 2,6) kanıt değildir; beklenti bunun yarısı ya da sıfır.
- **Kural (donduruldu):** işaret EXP-103'ün 1 numarası, değiştirilmeden (bütün vadeler; vade süzgeci eklenmedi). 09:05'te ETHUSDT vadelisinde −işaret kadar pozisyon, her gün yenilenir; 5 bps ve
  gerçek fonlama maliyeti. Boy: geliştirme yılındaki oynaklık %15 olacak çarpan (0,2246; ortalama brüt 0,17x).
  Kod: `karar104.py` (sha256 95a57ee3518a798a…), `ops102.py` (4eb633d314263579…).
- **Karar (2025-12-01 → 2026-11-30, bir kez):** v2 (hedef %42) + EXP-099 + bu kaynak.
  - **Doğrulandı:** kaynak tek başına artı, Sharpe ≥ 1 ve t ≥ 2.
  - **Hedefe ulaştı:** doğrulandı **ve** 29 aylık dönemin tamamında günlük bileşik ≥ %0,5, saatlik düşüş ≤ %35 (kaynak ilk 17 ayda kapalı sayılır).
  - Değilse **Kaldı**. BTC aynı kuralla yalnız denetim olarak yazılır, karara girmez.
- **Sonuç (ayrılmış yıl, bir kez; dondurulmuş dosyaların özeti değişmedi):**

  | | Günlük | Sharpe (t) | 29 ay birleşik, v2 %42 | Düşüş |
  |---|---|---|---|---|
  | Kaynaksız | - | - | +%0,491 | %31,7 |
  | ETH (aday) | −%0,043 | −1,21 (−1,1) | +%0,473 | %32,8 |
  | BTC (denetim) | −%0,024 | −0,70 (−0,6) | +%0,481 | %31,0 |

  - Dört çeyreğin üçü eksi. Son 12 ayda aynı oynaklıkta fark −0,041 (t −1,1).
- **Karar:** **Kaldı.** Geliştirme yılındaki Sharpe 2,62 şansmış.
- **Dersler:**
  - İki coinle bir yıl ölçüm, onlarca bakışta t 2,9 - 3,8 üretebiliyor. "Dört çeyrekte de aynı yön" ve "geçmiş fiyatla açıklanmıyor" da yeterli kanıt değil.
  - Opsiyon verisi üç yoldan da (prim satmak, yön işareti, sistemin boyu) fayda vermedi. Yeni kaynak aranacaksa iki coin değil bütün coinleri kapsamalı.
  - Ayrılmış yılda opsiyon satışı (EXP-102) ölçülmedi; o soru için yıl hâlâ görülmemiş sayılır.
- **Dosyalar:** ana klasörde `data/experiments/EXP-102_opsiyon/` (EXP-102, 103 ve 104 ortak; kod, deneme kayıtları ve sonuç. Ham veri silindi, `indir102.py` ile yeniden iner).

### EXP-105 · Emir defteri derinliği: coinler arası sıralama, günlük

- **Durum:** Kaldı, kapatıldı (ön kayıt 2026-12-20; ön kayıt anında derinlik verisiyle hiçbir getiri ölçülmemişti, yalnız arşivin kapsamı ve dosya biçimi kontrol edilmişti)
- **Neden:** opsiyon verisi yalnız iki coini kapsıyordu ve bir yılda gürültüyü aşamadı (EXP-104). Derinlik verisi bütün vadelileri kapsıyor, projede hiç kullanılmadı ve işlem görmüş fiyattan değil
  bekleyen emirlerden geliyor.
- **Hipotez:** fiyatın %1 - %5 altında ve üstünde bekleyen emirlerin dengesi ya da kalınlığındaki değişim, coinlerin sonraki 24 saatteki göreli getirisini öngörür.
- **Bilinenler (sızıntı):** v2 ve EXP-099'un bütün dönemlerdeki sonuçları ve coin getirileri biliniyor. Derinliğin getiriyle ilişkisi hiçbir dönemde ölçülmedi.
- **Beklenti:** defter dengesi saniye - dakika ufkunda bilgi taşır; 24 saate kalan kısım küçük olabilir. Başarı olasılığı düşük-orta.
- **Veri:** data.binance.vision `bookDepth` (30 saniyede bir, ±%1 - %5 içindeki birikimli tutar; 2023-01'den beri). Her coin-günün yalnız ilk ~30 dakikası (dosyanın ilk 20 KB'ı). Evren EXP-097'deki
  gibi: o ayın başında bilinen hacme göre ilk 80, en az 90 günlük.
- **Dönemler:** geliştirme 2023-02 → 2023-12, seçim 2024-01 → 2024-06, ayrılmış 2024-07 → 2026-11. Ayrılmış dönemin derinlik verisi aday sabitlenmeden indirilmez.
- **İşaretler (00:00 - ~00:30 ortalamaları):**
  1. Yakın denge: (alış − satış) / (alış + satış), ±%1.
  2. Geniş denge: aynısı, ±%5.
  3. Olağandışı denge: geniş denge − kendi 20 günlük ortalaması.
  4. Kalınlık değişimi: ln(±%5 toplam / kendi 20 günlük ortalaması).
  5. İncelik: ln(±%5 toplam / son 24 saatin hacmi).
- **Portföy:** 01:00'de v2'nin ağırlık kurucusu (`aday.sepet`: oynaklığa bölünmüş, beta nötr, long-short), işaretin yumuşatması 1 (yok) ve 0,4. Toplam 10 ölçüm, her biri iki yönlü (ters yön de aday
  olabilir). Maliyet 7 bps ve gerçek fonlama. Sonra en çok 4 ek kuruluş.
- **Eleme:**
  - Geliştirme: net Sharpe ≥ 1,5 ve t ≥ 3 (on iki-yönlü ölçüm için yükseltilmiş eşik); v2 (%42) + EXP-099'a eklenince aynı oynaklıkta günlük getiri artıyor.
  - Seçim (tek kuruluş, bir kez): aynı yönde net Sharpe ≥ 1 ve aynı oynaklıkta fark > 0.
- **Karar (ayrılmış dönem, bir kez):** v2 (hedef %42) + EXP-099 + bu kaynak (boyu geliştirmede %15 oynaklığa ayarlanır).
  - **Hedefe ulaştı:** kaynak tek başına Sharpe ≥ 1 **ve** günlük bileşik ≥ %0,5, saatlik düşüş ≤ %35.
  - **İşe yarar:** aynı oynaklıkta fark > 0 ve t ≥ 2. Değilse **Kaldı**.
- **Veri kontrolü:** 2023'te evrenin %97'si dolu, sıfır ya da eksi değer yok, düzeyler tekdüze. Sınama kodu: geleceği bilen işaret Sharpe 48; rastgele işaret yalnız maliyet kadar eksi
  (brüt 1x'te günde ~10 bps, Sharpe −5 ile −7).
- **Sonuç (geliştirme 2023-02 → 2023-12, 10 ölçüm iki yönlü + 3 ek kuruluş): elemeyi geçen yok.**

  | İşaret | 24 saat IC (t) | En iyi kuruluş net Sharpe | Maliyetsiz Sharpe | Sisteme eklenince fark, % / gün |
  |---|---|---|---|---|
  | Yakın denge | −0,007 (−0,9) | −0,49 | 1,34 | −0,065 |
  | Geniş denge | +0,006 (0,7) | −0,72 | 0,80 | −0,123 |
  | Olağandışı denge | +0,020 (3,1) | −1,30 | 0,97 | −0,064 |
  | Kalınlık değişimi | −0,039 (−4,5) | −0,37 | 0,67 | −0,096 |
  | İncelik | +0,089 (8,8) | +0,74 | 1,70 | −0,058 |

  - **Tanı:** incelik sıralamayı bilse de bunun çoğu hacim ve oynaklık. v2'nin 12 özelliği çıkarılınca IC 0,089 → 0,013 (t 2,2), kalınlık değişimi −0,039 → −0,003 (t −0,5). Artıklarla kurulan üç
    portföy net eksi (Sharpe −1,0 ile −3,9).
- **Karar:** **Kaldı.** Seçim dönemi ölçülmedi, ayrılmış dönemin derinlik verisi indirilmedi.
- **Ders:** EXP-097 ile aynı örüntü: iyi sıralama becerisi getiri demek değil; yeni veri önce mevcut özelliklerden arındırılıp ölçülmeli.
- **Dosyalar:** ana klasörde `data/experiments/EXP-105_derinlik/` (EXP-106 ile ortak).

### EXP-106 · Dip merdivenine emir defteri süzgeci

- **Durum:** Kaldı, kapatıldı (ön kayıt 2026-12-20; ön kayıt anında dolum anındaki derinliğin işlem sonucuyla ilişkisi hiçbir dönemde ölçülmemişti)
- **Neden:** v2 + EXP-099 hedefin 0,009 puan altında ve EXP-099'un işlem başı kârı yıldan yıla küçülüyor (265 → 147 → 114 bps). Kötü dolumları önceden ayıklamak hem getiriyi hem çöküş
  riskini iyileştirir. Derinlik verisi, düşen coinin altında alıcı kalıp kalmadığını doğrudan gösteriyor; fiyat verisinde bu bilgi yok.
- **Hipotez:** dolumdan hemen önce altta bekleyen alış tutarı olağanın çok altına inmişse düşüş sürer; yerinde duruyorsa fiyat geri döner.
- **Bilinenler (sızıntı):** EXP-099'un bütün dönemlerdeki sonucu, en kötü günleri (2025-10-10, 2026-06-09, 2026-09-09) biliniyor. Ayrılmış dönem kaynak için görülmüş, süzgeç için görülmemiş.
- **Beklenti:** işlem sayısı az (yılda ~700), etki küçükse ölçülemez. Başarı olasılığı düşük.
- **Veri:** dolum olan coin-günlerin tam `bookDepth` dosyaları. Dolum dakikası başlamadan önceki son görüntü kullanılır (emir o ana kadar iptal edilebilir).
- **Dönemler:** geliştirme 2023-01 → 2023-12 (veri 2023-01'de başlıyor), seçim 2024-01 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Ölçüler:**
  1. Altta kalan: ln(−%5 içindeki alış tutarı / dolumdan 70 - 10 dakika öncesinin ortancası). Beklenen yön: yüksek iyi.
  2. Denge: (alış − satış) / (alış + satış), ±%5. Yüksek iyi.
  3. Dayanma: ln(−%5 içindeki alış tutarı / son 15 dakikanın hacmi). Yüksek iyi.
- **Kural:** EXP-099 donmuş adayı; ölçü eşiğin kötü tarafındaysa o dolum yapılmaz. Eşik: geliştirme dolumlarının en kötü üçte biri. Üç ölçüm; ek kuruluş en çok 2. Ölçü yoksa dolum yapılır.
- **Eleme:**
  - Geliştirme: tutulan ile atılan dolumların ortalama farkı beklenen yönde, gün kümeli t ≥ 2,5.
  - Seçim (tek ölçü, bir kez): fark aynı yönde; süzgeçli kaynak v2 (%42) ile birlikte süzgeçsizden iyi.
- **Karar (ayrılmış dönem, bir kez):** v2 (hedef %42) + süzgeçli EXP-099.
  - **Hedefe ulaştı:** günlük bileşik ≥ %0,5, saatlik düşüş ≤ %35 **ve** tutulan - atılan farkı beklenen yönde, t ≥ 1,65 (hedefe uzaklık küçük olduğundan eşik tek başına gürültüyle de aşılabilir).
  - **İşe yarar:** süzgeçsiz hesaba göre günlük fark > 0 ve t ≥ 2. Değilse **Kaldı**.
- **Veri kontrolü:** dört kademenin bütün dolum olayları (sermaye sınırından önce) kullanıldı: 2023'te 2.011 olay, 122 gün, %99'unda ölçü var. Beş olayda ölçüler ham dosyadan ayrı yolla aynı;
  dolum dakikası ve sonrası bozulunca ölçü değişmiyor.
- **Sonuç (geliştirme 2023): hipotez ters çıktı, elemeyi geçen yok.**

  | Ölçü | Tutulan (yüksek) | Atılan (düşük üçte bir) | t | v2 %42 + kaynak (süzgeçsiz +%0,672) |
  |---|---|---|---|---|
  | Altta kalan | +118 bps | +309 bps | −3,5 | +%0,638 |
  | Denge | +175 | +174 | 0,0 | +%0,645 |
  | Dayanma | +121 | +320 | −3,9 | +%0,649 |

- **Tanı:** defter boşalmışken gelen dolum daha çok kazandırıyor, ama bunun çoğu defterden değil piyasadan: son 15 dakikadaki piyasa düşüşü tek başına t −6,8. Piyasa düşüşü, coin düşüşü, kademe,
  σ ve hacim birlikte konunca "altta kalan" t −1,7'ye, "dayanma" t 0,4'e iniyor. Bütün dilimler artıda olduğundan dolum atmak her durumda getiri kaybettiriyor.
- **Karar:** **Kaldı.** Seçim ve ayrılmış dönem ölçülmedi. Ters yön ayrı deney yapılmadı, çünkü bilgi fiyat verisinde zaten var.

### EXP-107 · Anlık oynaklığa uyan dip merdiveni

- **Durum:** Kaldı, kapatıldı (ön kayıt 2026-12-20; ön kayıt anında bu kuralın hiçbir dönemde ölçümü yoktu)
- **Neden:** EXP-106 tanısı: kazancı belirleyen, düşüşün piyasa çapında ve derin olması. Merdivenin basamakları ise son 7 günün oynaklığına göre; çöküş başlayınca anlık oynaklık bunun katlarına çıkıyor,
  basamaklar sığ kalıyor, sermaye sınırı çöküşün başında doluyor.
- **Hipotez:** basamak aralığı anlık oynaklıkla açılırsa aynı sermaye daha derin noktalarda kullanılır: işlem başı kâr artar, çöküş anındaki kayıp azalır.
- **Bilinenler (sızıntı):** EXP-099'un bütün dönemlerdeki sonucu ve 2025-10-10'da emirlerin çöküşün başında dolduğu biliniyor; fikir kısmen buradan. Bu yüzden ayrılmış dönem burada tam tarafsız değil;
  geçen sonuç ancak ileriye dönük ölçümle kesinleşir.
- **Beklenti:** daha az ama daha kârlı dolum. Getiri artışı belirsiz, çöküş riskinin azalması daha olası. Başarı olasılığı orta-düşük.
- **Kural:** EXP-099 donmuş adayı; tek değişiklik σ yerine σ* = en büyük(σ, c x anlık). Anlık = dakikalık getirilerin karesinin üstel ortalamasının kökü x √60, yalnız önceki dakikalarla.
  - Kaynak: coinin kendi getirisi ya da piyasanın (evrenin ortanca) getirisi. Yarı ömür h 5, 15, 60 dk. c 0,5, 1, 2. Toplam 18 ayar; sonra en çok 4 ek kuruluş.
  - Ağırlık formülü, sınırlar, hedef, süre ve maliyetler aynı (ağırlık eski σ ile; böylece tek fark emirlerin yeri).
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11 (EXP-099 ile aynı).
- **Eleme:**
  - Geliştirme: v2 (%42) ile birlikte, aynı oynaklıkta EXP-099'un değişmemiş halinden günlük fark > 0 ve t ≥ 2; kaynağın dakikalık en kötü anı daha kötü değil; komşu ayarların çoğu aynı yönde.
  - Seçim (tek ayar, bir kez): aynı oynaklıkta fark > 0; bir dakika gecikme ve 30 bps çıkış kaymasıyla ortalama işlem > 0.
- **Karar (ayrılmış dönem, bir kez):** v2 (hedef %42) + uyan merdiven.
  - **Hedefe ulaştı:** günlük bileşik ≥ %0,5, saatlik düşüş ≤ %35, dakikalık kapanışla düşüş ≤ %35 **ve** EXP-099'un değişmemiş halinden fark > 0.
  - **İşe yarar:** değişmemiş hale göre aynı oynaklıkta fark > 0 ve t ≥ 2. Değilse **Kaldı**.
- **Denetim:** uyum kapalıyken (c 0) benzetim EXP-099'unkiyle birebir aynı (10 karşılaştırma); uyum açıkken ayrı yazılmış Python döngüsüyle aynı (55 işlem, fark 0). EXP-099'un bilinen geliştirme ve
  seçim sonuçları (+%0,766, +%0,700) aynen çıktı.
- **Geliştirme (18 ayar + 4 ek kuruluş):** hipotezin yarısı yanlış.
  - Basamakları açmak işlem başı kârı artırmıyor, azaltıyor (265 → 14 - 198 bps) ve dolumları seyrekleştiriyor; 18 ayarın hepsinde ham günlük getiri düşüyor (+%0,766 → en iyi +%0,703).
  - Risk ise daha hızlı düşüyor: c 0,5 ile aynı oynaklıkta fark altı ayarın altısında da artı (+0,015 ile +0,076; en yüksek t 1,9). c 2 her ayarda yararsız.
  - Ek kuruluşlar: piyasa h 60 c 0,25 +0,018 (t 2,6); h 60 c 0,5 iki kat boy +0,080 (t 2,0, dakikalık en kötü an −%8,0 → −%10,2, elendi); **piyasa h 240 c 0,5 +0,048 (t 3,2)**;
    değişmemiş merdiven iki kat boy −0,043.
- **Aday (2026-12-20, seçim ve ayrılmış dönem ölçülmeden önce sabitlendi):** kaynak **piyasa**, h 240 dk, c 0,5. Geliştirmede v2 ile +%0,756 (değişmemiş +%0,766), Sharpe 5,54 → 5,88; en kötü an aynı (−%8,0).
- **Seçim (bir kez):** kaynak +%0,132 → +%0,136; v2 ile +%0,700 → +%0,704, düşüş %21,7 → %21,4; aynı oynaklıkta fark **+0,004 (t 0,5)**. Bir dakika gecikmeyle işlem başı +136, çıkışta 30 bps ek kaymayla
  günlük +%0,111. Ön kayıttaki şartlar geçildi.
- **Ayrılmış dönem açılmadan önceki not:** seçimdeki fark ihmal edilecek kadar küçük ve tek günden geliyor (2024-04-12). Beklenti ±0,01 içinde bir değişim; %0,5 sınırı aşılsa bile t < 2 ise bu
  bir kanıt değil, gürültü sayılacak. Dosya özetleri (sha256, ilk 12): karar107 c38ea40a076d, uyan107 035245871be6, uyan.c c7e442757727, suz106 a605e159ad7f.
- **Sonuç (ayrılmış dönem, 2024-07-01 → 2026-11-30, bir kez; dosya özetleri değişmedi, EXP-099'un bilinen sonucu aynen çıktı):**

  | Kuruluş | Kaynak tek başına | v2 %42 ile | Düşüş (saatlik) | Aynı oynaklıkta fark (t) |
  |---|---|---|---|---|
  | EXP-099 (değişmemiş) | +%0,108 · Sh 2,42 | +%0,491 · Sh 4,02 | %31,7 | - |
  | Uyan merdiven | +%0,088 · Sh 1,69 | **+%0,472** · Sh 3,84 | %31,8 | **−0,023 (−1,6)** |

  - v2 %50 ile +%0,543 → +%0,524. İşlem başı kâr aynı (+114 / +116 bps), işlem sayısı 1.845 → 1.665.
  - Farkın çoğu tek gün: 2025-10-10'da uyan merdiven 13 puan daha kötü. O çöküş sakin piyasadan dakikalar içinde geldi; 4 saatlik ölçü yetişemedi, üstelik o günün toparlanan ilk dolumlarını kaçırdı.
- **Karar:** **Kaldı.** EXP-099 değişmeden ileriye dönük ölçümde kalıyor.
- **Dersler:**
  - Geliştirmede t 3,2 olan iyileştirme seçimde sıfıra, ayrılmış dönemde eksiye indi. 22 ayarın en iyisini seçmenin payı bu kadar.
  - Ani çöküşün riski oynaklığa bakarak azaltılamıyor; çöküşten önce oynaklık yükselmiyor.
- **Dosyalar:** ana klasörde `data/experiments/EXP-105_derinlik/` (EXP-105, 106 ve 107 ortak; deneme kayıtları, sonuç, `suz106.py`, `uyan107.py`, `uyan.c`, `karar107.py`, `indir105.py`). Panel, dakikalık
  veri ve derinlik verisi silindi.

### EXP-108 · Token kilit açılımından önce short, piyasaya karşı korumalı (DefiLlama takvimi)

- **Durum:** Ayrılmış dönemde hedefe ulaştı; ileriye dönük ölçümde (ön kayıt 2026-12-21; ön kayıt anında bu kuralın hiçbir dönemde getiri ölçümü yoktu)
- **Neden:** EXP-094 - 107 fiyat, hacim, pozisyon, opsiyon ve emir defteri verisini tüketti; yeni tür veri gerekiyor. Kilit açılımı takvimi önceden ilan ediliyor ve v2'nin hiçbir özelliğinde yok.
- **Hipotez:** ekibe ve yatırımcılara (insiders, privateSale) büyük açılım yaklaşan coin, açılımdan önceki haftalarda piyasadan kötü gider (önden satış, korunma, satış baskısı). Keyrock (16.000+ olay)
  ve The Tie bunu bildiriyor; yöntemleri ve tam rakamları görülmedi.
- **Bilinenler (sızıntı):** literatürün yönü biliniyor. Bu veriyle hiçbir dönemde getiri ölçülmedi; veri incelemesinde yalnız olay sayıları ve 10 bilinen olayın tarih / miktarı kontrol edildi.
  Ayrılmış dönemin genel piyasa seyri biliniyor.
- **Veri:** DefiLlama `emissionsIndex` (2026-12-21 indirildi, 23,6 MB, 364 proje, 54.729 olay). Binance vadelileriyle sembol ve bugünkü fiyat tutarlılığıyla eşleşen 182 proje; fiyatı tutmayan 15 proje
  (FTM, TRU, GLMR gibi taşınmış ya da kalkmış coinler) dışarıda. Yalnız takvimli ("scheduled") cliff olayları.
  - Denetim: OP 2023-05-31 386 M, ARB 2024-03-16 1,11 B, BLUR 2023-06-15, STRK 2024-04-15, SUI 2024-05, TIA 2024-10-30 tarih ve miktarı doğru. dYdX ve WLD yok; APT'nin aylık açılımı eksik.
  - Zayıflıklar: takvim bugünkü son hali (ertelemeler geçmişe yansımış olabilir). Takvimden hesaplanan arz oranı erken olaylarda şişkin (SOL 2021-01 %493), bu yüzden boyut ölçüsü hacim.
  - Fiyat: EXP-095'in saatlik vadeli mumları ve fonlaması.
- **Kural:**
  - Olay: coin-gün başına insiders + privateSale cliff toplamı. Boyut = açılan adet x giriş fiyatı / girişten önceki 30 günün ortalama günlük vadeli işlem hacmi (USDT).
  - Giriş: açılım gününden W gün önce 00:00 UTC'de short; aynı tutarda eşit ağırlıklı piyasa endeksi long (o ayın ilk 80'i, önceki 30 günün hacmiyle). Çıkış: açılım gününden P gün sonra 00:00 UTC.
  - Coin başına tek pozisyon; açıkken gelen yeni olay çıkışı uzatır. Giriş şartı: en az 35 günlük geçmiş, 30 günlük ortalama günlük hacim ≥ 2 milyon $.
  - Ağırlık: en küçük(%0,5 / coinin 30 günlük günlük oynaklığı, 0,2); toplam short ≤ 1 (aşılırsa orantılı küçültülür). Adet girişte sabitlenir.
  - Maliyet: her bacakta her yönde 10 bps (komisyon + kayma); fonlama gerçek anlarında (short alır ya da öder, endeks bacağı ortalamayı öder).
  - Ayarlar: W 7, 14, 28 gün; P 0, 3, 10 gün; boyut eşiği 0,25, 0,5, 1 günlük hacim. 27 ayar; sonra en çok 4 ek kuruluş.
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11 (EXP-099 ile aynı).
- **Eleme:**
  - Geliştirme: kaynak tek başına maliyet ve fonlamadan sonra artı; olay başına ortalama göreli getiri (coin − endeks, giriş → çıkış) eksi; v2 (%42) + dip merdiveniyle birlikte aynı oynaklıkta fark > 0
    ve t ≥ 2; komşu ayarların çoğu aynı yönde.
  - Seçim (tek ayar, bir kez): aynı oynaklıkta fark > 0; maliyet iki katıyla (20 bps) kaynak artı.
- **Karar (ayrılmış dönem, bir kez):** v2 (%42) + dip merdiveni + kilit short.
  - **Hedefe ulaştı:** günlük bileşik ≥ %0,5, saatlik düşüş ≤ %35 **ve** aynı oynaklıkta fark > 0.
  - **İşe yarar:** aynı oynaklıkta fark > 0 ve t ≥ 2. Değilse **Kaldı**.
- **Beklenti:** geliştirmede olay az (boyut ≥ 1 günlük hacim: ~30 coin-gün), ölçüm gücü düşük; olaylar 2024'ten sonra çoğalıyor. Başarı olasılığı düşük-orta.
- **Denetim:** taban (v2 %42 + dip merdiveni) bilinen sonuçları aynen verdi (geliştirme +%0,766, seçim +%0,700, ayrılmış +%0,491). Tek pozisyonun (OP 2023-05) saatlik toplamı doğrudan hesapla aynı
  (fark 1e-17). Endeks saat başına ortalama 79,8 coin.
- **Geliştirme (27 ayar + 4 ek kuruluş):** yön doğru, ölçüm zayıf.
  - En büyük olaylarda (≥ 1 günlük hacim) coin endeksin gerisinde: W 7 P 10 −%7,1 (t −3,7), W 28 P 10 −%9,1 (t −2,3). Küçük olaylarda belirgin değil.
  - Kaynak küçük (ortalama brüt 0,02 - 0,33) ve v2 ile ilişkisiz (kor −0,02 ile +0,06). Aynı oynaklıkta fark yalnız W 7 P 10 e 1'de eşiği geçiyor (+0,013, t 2,1).
  - Kararsızlık: W 14'ün bütün ayarları eksi (göreli +%0,2 ile +%2,0); W 7 P 21 göreli +%9,8. 22 olayın 15'i iki coin (HBAR 10, AVAX 5), toplam 8 coin.
  - Ek kuruluşlar (W 7 P 10 e 1 üstünde): iki kat boy +0,022 (t 1,8); bütün açılım türleri +0,021 (t 3,0); W 7 P 21 −0,027; W 10 P 10 +0,007 (t 0,8).
- **Aday (2026-12-21, seçim ve ayrılmış dönem ölçülmeden önce sabitlendi):** insiders + privateSale, **W 7, P 10, boyut ≥ 1 günlük hacim**. En yüksek t bütün türlerdeydi; ön kayıtlı hipotez
  ekip / yatırımcı açılımı olduğu için o seçilmedi. Geliştirmede birlikte +%0,766 → +%0,782, Sharpe 5,54 → 5,64.
  - Komşu ayarların 3'te 2'si aynı yönde; şart kıl payı geçildi. Beklenti: seçimde olay çok az (~6 - 9), sonuç büyük ölçüde gürültü.
  - Dosya özetleri (sha256, ilk 12): karar108 ad613096cf39, sim108 12be90d2b8b4, hazir108 e2be7343c399, kapsam108 dfbdf398d632, olay108.json d118778e0172, hazir108.npz faf91d129967,
    emissionsIndex.json 4ed4975e7f69.
- **Seçim (bir kez, 2023-07 → 2024-06):** 17 pozisyon, 8 coin (ENS, APT, IMX, ARB, STRK, SUI, PYTH, MAV); göreli ortalama −%4,6 (t −1,0), medyan −%6,0, %76'sı eksi. Kaynak +%0,021 / gün
  (maliyet iki katıyla +%0,019); birlikte +%0,700 → +%0,721, düşüş %21,7 → %21,0; aynı oynaklıkta fark **+0,014 (t 0,8)**. Ön kayıttaki şartlar geçildi.
- **Ayrılmış dönem açılmadan önceki not:** ayrılmış dönemde büyük olay 4 - 5 kat daha sık, kaynak daha büyük olacak. Beklenti küçük bir artı; %0,5 sınırı aşılsa bile t < 2 ise kanıt sayılmayacak.
- **Sonuç (ayrılmış dönem, 2024-07-01 → 2026-11-30, bir kez; dosya özetleri değişmedi, tabanın bilinen sonucu aynen çıktı):**

  | Kuruluş | Kaynak tek başına | Birlikte (v2 %42 + dip) | Düşüş (saatlik) | Aynı oynaklıkta fark (t) |
  |---|---|---|---|---|
  | v2 %42 + dip merdiveni | - | +%0,491 · Sh 4,02 | %31,7 | - |
  | + kilit short | +%0,047 · Sh 1,61 | **+%0,539** · Sh 4,34 | **%33,9** | **+0,042 (2,1)** |
  | + kilit short, maliyet iki kat | +%0,044 | +%0,536 | %34,0 | +0,039 (2,0) |
  | v2 %50 + dip + kilit short | +%0,047 | +%0,590 | %37,2 | +0,043 (2,2) |

  - 77 pozisyon, 36 coin; göreli ortalama −%5,1 (t −2,6), medyan −%6,8, %71'i eksi. Kaynak v2 + dip ile ilişkisiz (kor −0,07); brüt ortalama 0,15, en çok 0,73.
  - Alt dönemler (aritmetik, günlük kaynak katkısı): 2024-07 → 11 +0,025, 2024-12 → 2025-11 +0,028, 2025-12 → 2026-11 +0,080.
  - Yoğunlaşma: en kârlı üç coin (H, ME, STRK) çıkarılınca birlikte +%0,521, fark +0,027 (t 1,5). En iyi 10 olay çıkarılınca göreli −%1,2. En çok kaybettiren ZRO, PUMP, JUP.
  - En büyük düşüş tabanınkiyle aynı yerde (zirve 2026-06-08, dip 2026-07-25); kaynak bu dönemde kaybetti, düşüş %31,7 → %33,9.
- **Karar:** ön kayıtlı şartlarla **hedefe ulaştı** (günlük bileşik +%0,539 ≥ %0,5; saatlik düşüş %33,9 ≤ %35; fark +0,042 > 0; ayrıca t 2,1 ile "işe yarar"). Serinin ilk hedefi geçen sonucu.
  Kesin değil:
  - Takvim bugünkü son hali; ertelenen ya da sonradan eklenen açılımlar geçmişe yansımış olabilir.
  - Ayrılmış dönemin genel seyri biliniyordu (fikir oradan gelmedi, ama tam kör değil).
  - Sonuç birkaç coinden güç alıyor (üçü çıkınca t 1,5); düşüş sınıra yakın.
  - Dakikalık ölçümle düşüş ölçülmedi; v2 + dip'in dakikalık düşüşü zaten %34 - 40 (2025-10-10).
- **İleriye dönük ölçüm (2026-12-21'de eklendi):** `ileri108.py`, donmuş `sim108.kos` ile. Olay ancak girişinden önceki bir günde indirilmiş en son takvimde varsa alınır: ilk takvim bugün
  indirilen dosya, bu yüzden ilk pozisyonlar 2026-12-22'den. Ayrılmış dönemde takvim kuralı kapalıyken karar108 ile aynı 77 pozisyon (bir fark: veri bitişinden sonraki WET açılımı).
  - Komutlar, EXP-099'un `ileri99.py` adımından sonra: `py -3.13 data/experiments/EXP-108_kilit/ileri108.py indir` (DefiLlama takvimini o günün adıyla indirir, ~24 MB), ardından
    `py -3.13 data/experiments/EXP-108_kilit/ileri108.py 2026-12-20 2027-01-01` (EXP-099'un sonuç dosyasıyla birleşik de yazar; birkaç saniye).
  - Karar 2027-07 başında, EXP-095 / 098 / 099 ile birlikte: ileri altı ayda birleşik günlük ≥ %0,5 ve kaynağın göreli ortalaması eksi.
  - Donmuş dosyalar (sha256, ilk 12): ileri108 f554763b4db4, sim108 12be90d2b8b4, hazir108 e2be7343c399, olay108.json d118778e0172, hazir108.npz faf91d129967, emissionsIndex.json 4ed4975e7f69.
- **Arşiv sınaması (ön kayıt 2026-12-21, ayrılmış dönemin olayları arşivle karşılaştırılmadan önce):** takvimin o günkü hâli olmaması sonucu taşıyor mu?
  - Veri: web.archive.org'daki `defillama.com/unlocks` kopyaları, 2024-05 → 2026-06 hepsi, 2026-07 → 11 haftada bir (45 kopya). Yapıya yalnız bir 2023 kopyasında ve üç örnekte alan adlarıyla bakıldı.
    2024 - 2025 başı kopyaları 1 MB'ta kesik (yalnız baştaki projeler görünür); 2025-05 → 2026-06 kopyalarında bütün olaylar; 2026 ortasından sonra yalnız her projenin sıradaki açılımı.
  - Eşleme: kapsam108 ile aynı (sembol ya da 1000+sembol, fiyat tutarlılığı). Kopya: girişten (açılım − 7 gün) önceki bir günde alınmış, projenin göründüğü en son kopya (en çok 120 gün geriye).
  - Ölçü: açılım günü ± 1 gün içindeki cliff adetlerinin toplamı (bütün türler, kopyada tür yoksa bütün olaylar). Oran r = kopyadaki toplam / bugünkü takvimdeki toplam.
  - Durum: **vardı** (r ≥ 0,5); **yoktu** (proje görünüyor, olay yok ya da r < 0,5; yalnız sıradakini gösteren kopyada sıradaki açılım daha sonraysa); **takipte değildi** (tam kopyada proje yok);
    **belirsiz** (uygun kopya yok, kesik kopyada görünmüyor ya da sıradaki açılım daha önce).
  - Yeniden koşu (donmuş `sim108.kos`, W 7 P 10 e 1, değişmeden): **A** yoktu + takipte değildi olayları çıkar, vardı olaylarının adedi en çok(1, r) ile küçülür; **B** yalnız vardı olayları.
  - Ek kaynak: kuralı tetikleyen olayların %25'inden fazlası belirsiz çıkarsa, belirsizler için `defillama.com/unlocks/<proje>` sayfalarının girişten önceki arşiv kopyalarına da bakılır.
  - Karar: A ön kayıtlı hedef şartlarını (birleşik ≥ %0,5, düşüş ≤ %35, aynı oynaklıkta fark > 0) geçerse **takvim sorunu sonucu bozmuyor**; geçmezse ayrılmış dönem sonucu takvimin
    bugünkü hâline dayanıyor sayılır ve EXP-108 kararı **belirsiz**e iner (ileriye dönük ölçüm sürer). B bilgi için.
- **Arşiv sınaması sonucu (2026-12-21; donmuş dosyaların özetleri değişmedi, karar108 sonucu aynen çıktı):** 45 kopya indirildi (69,8 MB sıkıştırılmış; ham kopyalar okunduktan sonra silindi).
  2024 kopyalarının çoğu tam çıktı; kesik olan 5 kopya. Ayrılmış dönemin 960 olayı: vardı 461, yoktu 216, takipte değildi 108, belirsiz 175.
  - **Okuma düzeltmesi (ilk sonuç görüldükten sonra):** 2025'ten itibaren kopyaların olay listesi geçmiş olaylar ve sıradaki açılımla sınırlı, ayrıca `upcomingEvent` alanında duruyor.
    İlk okuma bu alanı okumadı ve listede olmayan her gelecek olayı "yoktu" saydı (ZRO 2025-09: kopyada sıradaki açılım 2025-08-20 idi). Düzeltmede kopyanın bildiği en son gün (ufuk) hesaplanıyor;
    olay günü ufkun ötesindeyse belirsiz, kopya hiç yaklaşan açılım göstermiyorsa yoktu. İki okumanın sonucu aşağıda; aynı yöne varıyor.
  - 77 pozisyonu açan olay: vardı 36 (göreli ort −%6,2), yoktu 19 (−%7,0), belirsiz 12 (−%4,1), takipte değildi 10 (+%1,1). Takipte olmayanlar MemeCore (6 olay), Grass, Lista, CARV:
    DefiLlama'ya 2026-02 ile 05 arasında eklendiler. Yoktu örnekleri: STRK'nın 2024 - 25 aylık açılımları arşivde ayın 29'unda ve dörtte bir miktarla; ME 2025-12 doğrusal görünüyordu;
    ENA 2026-10 (1,5 milyar adet) 2026-09-21 kopyasında yaklaşan açılım olarak yoktu.

  | Olay listesi (W 7 P 10 e 1, donmuş kural) | Pozisyon | Göreli ort (t) | Kaynak | Birlikte | Düşüş | Aynı oynaklıkta fark (t) |
  |---|---|---|---|---|---|---|
  | Bugünkü takvim (karar108) | 77 | −%5,1 (−2,6) | +%0,047 | +%0,539 | %33,9 | +0,042 (2,1) |
  | **A: o gün bilinmeyenler çıkarıldı** | 47 | −%5,3 (−2,0) | +%0,028 | **+%0,520** | **%34,1** | **+0,023 (1,4)** |
  | A, maliyet iki kat | 47 | −%5,3 | +%0,025 | +%0,517 | %34,2 | +0,020 (1,2) |
  | B: yalnız o gün bilinenler | 35 | −%5,8 (−1,8) | +%0,022 | +%0,514 | %34,0 | +0,018 (1,2) |
  | A, ilk okuma (düzeltmeden önce) | 35 | −%6,4 (−2,0) | +%0,026 | +%0,518 | %34,0 | +0,022 (1,6) |

  - **Karar (ön kayıtlı kural):** A hedef şartlarını geçiyor (+%0,520 ≥ %0,5; düşüş %34,1 ≤ %35; fark +0,023 > 0): **takvim sorunu sonucu bozmuyor**. EXP-108 kararı aynı kalıyor.
  - Ama kanıt zayıfladı: olay başına etki aynı (coin endeksin ~%5 gerisinde), fakat o gün bilinen olay daha az, kaynak yarıya iniyor ve fark t 1,4 ("işe yarar" eşiğinin altında).
    Birleşik getiri hedefin hemen üstünde, düşüş sınırın hemen altında. Asıl sınav ileriye dönük ölçüm; o da ayda bir indirilen takvimle çalıştığı için A'ya benziyor.
  - Dosyalar: `arsiv108.py` (indirme, kopya listesi), `ayikla108.py` (-I ile okur), `sina108.py`, `arsiv108_ayik.json` (kopyaların özeti), `arsiv108_sonuc.txt`.
- **Dosyalar:** ana klasörde `data/experiments/EXP-108_kilit/` (`kapsam108.py`, `hazir108.py`, `sim108.py`, `karar108.py`, `ileri108.py`, `olay108.json`, `hazir108.npz`, `ham/` takvim,
  deneme kaydı, ayrılmış dönem çıktısı).

### EXP-109 · Sürekli emisyon baskısı: önümüzdeki 30 günde açılacak token hacmine göre yüksekse haftalık short (DefiLlama takvimi)

- **Durum:** Kaldı (geliştirmede hiçbir ayar geçmedi; ön kayıt 2026-12-22, bu sinyalle o ana kadar hiçbir dönemde getiri ölçülmemişti)
- **Neden:** EXP-108'de büyük tek seferlik açılımdan önce coin endeksin ~%5 gerisinde kaldı; etki o günkü takvimle de duruyor. Aynı takvimin geri kalanı (küçük aylık açılımlar ve doğrusal
  vesting) hiç denenmedi. Kilit short olay başına çalışıyor ve az pozisyon açıyor; sürekli bir sıralama daha çok coine yayılır.
- **Hipotez:** önümüzdeki 30 günde açılacak ekip / yatırımcı tokenının değeri günlük işlem hacmine göre yüksek olan coin, sonraki hafta piyasanın gerisinde kalır (sürekli satış baskısı).
- **Bilinenler (sızıntı):** EXP-108'in sonucu (büyük cliff'lerde etki var) ve ayrılmış dönemin genel seyri biliniyor. Küçük ve doğrusal açılımlarla getiri hiç ölçülmedi. Ön kayıttan önce
  yalnız kapsam ve sinyalin dağılımına bakıldı (geliştirmede haftada ortalama 17 uygun coin, medyan 30 günlük emisyon 0,29 günlük hacim).
- **Veri:** EXP-108'in donmuş takvimi (`ham/emissionsIndex.json`, 2026-12-21) ve eşlemesi (181 sembol; fiyatı tutmayan 14 proje dışarıda). Doğrusal açılım: haftalık oran değişimlerinin
  toplamı, pencere içinde integral. Cliff: yalnız takvimli ("scheduled"). Fiyat ve fonlama EXP-095'ten.
- **Kural:**
  - Her pazartesi 00:00 UTC: sinyal = önümüzdeki 30 günün açılım adedi x son fiyat / son 30 günün ortalama günlük vadeli hacmi. Uygun: en az 35 günlük geçmiş, 30 günlük hacim ≥ 2 milyon $, sinyal > 0.
  - Sinyali en yüksek N coin 7 gün short; aynı tutarda eşit ağırlıklı endeks long (EXP-108'in endeksi). Ertesi hafta yine seçilen coinin pozisyonu uzar (yeniden giriş maliyeti yok).
  - Ağırlık, maliyet, fonlama ve toplam short sınırı EXP-108 ile aynı (en küçük(%0,5 / 30 günlük günlük oynaklık, 0,2); her bacakta her yönde 10 bps; toplam ≤ 1).
  - Ayarlar: tür {ekip + yatırımcı, bütün türler} x açılım {cliff + doğrusal, yalnız doğrusal} x N {5, 10, 20}: 12 ayar; sonra en çok 4 ek kuruluş.
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Taban:** v2 (%42) + dip merdiveni + kilit short (EXP-108'in donmuş kuralı). Bilgi için kilitsiz taban da yazılır.
- **Eleme:**
  - Geliştirme: kaynak maliyet ve fonlamadan sonra artı; pozisyon başına göreli getiri (coin − endeks) eksi; tabana eklenince aynı oynaklıkta fark > 0 ve t ≥ 2; komşu ayarların çoğu aynı yönde.
  - Seçim (tek ayar, bir kez): aynı oynaklıkta fark > 0; maliyet iki katıyla kaynak artı.
- **Karar (ayrılmış dönem, bir kez):** **İşe yarar:** tabana eklenince aynı oynaklıkta fark > 0 ve t ≥ 2, saatlik düşüş ≤ %35. Değilse **Kaldı**.
- **Zayıflıklar:** takvim bugünkü hâli (EXP-108'deki arşiv sınaması yalnız cliff'lere bakabildi); büyük cliff'ler kilit short'la çakışır, bu yüzden "yalnız doğrusal" ayarları ayrı.
- **Beklenti:** düşük-orta. Doğrusal açılım piyasaca biliniyor ve fiyata sinmiş olabilir.
- **Geliştirme, ilk benzetim (geçersiz):** EXP-108'in motoru gibi adet girişte sabitti ve yeniden seçilen coinin pozisyonu uzuyordu. Bazı coinler aylarca seçili kaldı
  (SOL short'u 2021-01 → 2022-02, göreli +%3.849; AXS, NEAR benzer): birlikte düşüş %38 - 100, bütün ayarlarda fark eksi (t −2,1 ile −6,7). Uzun tutulan sabit adetli short gerçekçi
  bir risk yönetimi değil; ön kayıttaki ağırlık formülünün niyeti haftalık yenilemeydi.
- **Geliştirme, düzeltilmiş benzetim (ağırlık her pazartesi formüle göre yenilenir, maliyet yalnız ağırlık değişimine):** 12 ayarın hepsinde aynı oynaklıkta fark eksi.

  | Ayar | Coin-hafta | Göreli ort (t) | Kaynak gün | Birlikte (taban +%0,782) | Fark (t) |
  |---|---|---|---|---|---|
  | ekip + yatırımcı, cliff + doğrusal, N 5 / 10 / 20 | 650 / 1300 / 2081 | +%0,0 / +0,2 / +0,3 | −0,015 / −0,037 / −0,050 | +0,766 / +0,743 / +0,731 | −0,070 (−2,4) / −0,112 / −0,123 |
  | ekip + yatırımcı, yalnız doğrusal, N 5 / 10 / 20 | 650 / 1295 / 1826 | −%0,2 / +0,4 / +0,4 | −0,006 / −0,040 / −0,057 | +0,775 / +0,741 / +0,723 | −0,058 (−2,0) / −0,113 / −0,131 |
  | bütün türler, cliff + doğrusal, N 5 / 10 / 20 | 650 / 1300 / 2556 | −%0,8 (−1,5) / −0,1 / +0,3 | +0,029 / −0,002 / −0,042 | +0,810 / +0,779 / +0,739 | −0,035 (−1,2) / −0,080 / −0,113 |
  | bütün türler, yalnız doğrusal, N 5 / 10 / 20 | 650 / 1300 / 2506 | −%0,2 / −0,1 / +0,3 | +0,003 / +0,012 / −0,038 | +0,785 / +0,794 / +0,743 | −0,054 (−1,8) / −0,069 / −0,111 |

- **Karar:** **Kaldı**, seçim ve ayrılmış dönem açılmadı. Ek kuruluş denenmedi: göreli getiri bütün ayarlarda sıfır civarında, kurtaracak bir yön yok.
- **Ders:** açılım etkisi büyük ve tek seferlik cliff'lerde (EXP-108); sürekli ve küçük açılımlar fiyata sinmiş. Emisyonu yüksek genç coinler 2021'de en çok yükselenlerdi (SOL, AXS, NEAR).
- **Dosyalar:** ana klasörde `data/experiments/EXP-109_emisyon/` (`hazir109.py`, `sim109.py`, deneme kaydı); büyük dizi dosyası silindi.

### EXP-110 · Protokol geliri: gelirine göre ucuz ya da geliri hızla artan coin haftalık long, endekse karşı (DefiLlama ücret / gelir)

- **Durum:** Kaldı (geliştirmede hiçbir ayar geçmedi; ön kayıt 2026-12-22, bu sinyalle o ana kadar hiçbir dönemde getiri ölçülmemişti)
- **Neden:** Şimdiye kadar geçen ek kaynaklar short (kilit short) ya da çöküş sonrası alım (dip merdiveni). Talep tarafına bakan bağımsız bir long kaynağı yok. DeFi protokolleri ve
  zincirler gelirlerinin bir kısmını token sahiplerine aktarıyor (geri alım, yakım, stake ödülü). Hisse senetlerindeki değer ve kâr büyümesi etkilerinin karşılığı: gelirine göre ucuz
  kalan ya da geliri hızla artan token piyasayı geçebilir.
- **Hipotez:** son 30 günlük protokol geliri, tokenın 30 günlük vadeli işlem hacmine göre yüksek olan ya da önceki 90 güne göre hızla artan coin, sonraki hafta endeksi geçer.
- **Bilinenler (sızıntı):** ayrılmış dönemin genel seyri ve bazı gelirli tokenların (HYPE, PUMP, CAKE, AAVE) son yıllardaki seyri biliniyor. Gelir verisiyle getiri hiç ölçülmedi.
  Ön kayıttan önce yalnız eşleme ve kapsam sayıldı: haftada uygun coin (gelir / sahiplere gelir) geliştirmede ortalama 17,4 / 7,1 (en az 4 / 0), seçimde 36,8 / 19,5, ayrılmış
  dönemde 68,7 / 36,2. Geliştirmede gelirli 30 farklı coin var (AXS, COMP, TRX, YFI, SUSHI, NEAR, CRV, AAVE, FTM, SOL, ETH ...).
- **Veri:** DefiLlama ücretsiz API, 2026-12-22, toplam 682 istek, 33 MB: `/overview/fees` (3 liste), tüm zaman geliri > 3 M$ ya da sahiplere geliri > 0,5 M$ olan 445 ana
  protokolün günlük gelir geçmişi (`/summary/fees/<slug>`, 423'ü geldi), eşleşen 117 protokolün sahiplere gelir ve ücret geçmişi.
  - Eşleme: ana protokolün sembolü = Binance vadeli sembolü (ya da 1000+sembol). Elle denetlendi; yanlış ya da belirsiz 10 eşleşme atıldı (Binance Alpha → BNB, edgeX ve
    Definitive → EDGE, Metronome → MET, SideShift → XAI, Sport.fun → FUN, Heaven → LIGHT, Lighter → LIT (sembol Litentry'den devralındı), Tree News → TREE,
    Berachain Incentive Buys → BERA). Zincirlerin sembolü boş; 29 zincir gecko kimliğine göre elle eşlendi (Ethereum → ETH, Tron → TRX, BSC → BNB, Polygon → MATIC ve POL ...).
    Aynı coine düşen protokoller toplanır. Sonuç: 111 coin. Fiyat ve fonlama EXP-095'ten.
- **Kural:**
  - Her pazartesi 00:00 UTC. Gelir verisi pazartesiden 2 gün önce biter (gün kapanışı ve raporlama gecikmesi).
  - Uygun: en az 35 gün fiyat, 30 günlük ortalama vadeli hacim ≥ 2 M$/gün, en az 122 gün gelir serisi, son 30 günde gelir > 0.
  - Sinyaller: verim = 30 günlük gelir / 30 günlük vadeli hacim; büyüme = log(30 günlük gelir / önceki 90 günün aylık ortalaması), önceki ortalama ≥ 30 bin $ ise;
    birleşik = iki sinyalin yüzdelik sırasının ortalaması.
  - Sinyali en yüksek N coin 7 gün long, aynı tutarda eşit ağırlıklı endeks short (EXP-108'in endeksi). Ağırlık her pazartesi yenilenir (EXP-109'un düzeltilmiş motorunun long
    hâli): en küçük(%0,5 / 30 günlük günlük oynaklık, 0,2), toplam ≤ 1; maliyet ağırlık değişimine her bacakta 10 bps; fonlama dahil.
  - Ayarlar: gelir {protokol geliri, sahiplere gelir} x sinyal {verim, büyüme, birleşik} x N {5, sıralanan coinlerin üçte biri}: 12 ayar; sonra en çok 4 ek kuruluş.
    Bilgi için: uygun coinlerin hepsi long (gelirli coinler topluca endeksi geçiyor mu).
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Taban:** v2 (%42) + dip merdiveni + kilit short (EXP-108'in donmuş kuralı).
- **Eleme:**
  - Geliştirme: kaynak maliyet ve fonlamadan sonra artı; pozisyon başına göreli getiri (coin − endeks) artı; tabana eklenince aynı oynaklıkta fark > 0 ve t ≥ 2; komşu ayarların çoğu aynı yönde.
  - Seçim (tek ayar, bir kez): aynı oynaklıkta fark > 0; maliyet iki katıyla kaynak artı.
- **Karar (ayrılmış dönem, bir kez):** **İşe yarar:** tabana eklenince aynı oynaklıkta fark > 0 ve t ≥ 2, saatlik düşüş ≤ %35. Değilse **Kaldı**.
- **Zayıflıklar:**
  - DefiLlama geçmişi sonradan doldurulur: adaptörler ve "sahiplere gelir" tanımları geriye dönük uygulanır. Ölçüm zincir üstü veriden geldiği için tutarlar büyük ölçüde nesnel, ama
    o gün bilinen sayı bu olmayabilir.
  - Protokol listesi bugünkü tüm zaman toplamlarıyla seçildi; DefiLlama'dan kalkmış ölü protokoller eksik olabilir (hayatta kalan yanlılığı long tarafına iyimser).
  - Hacim, piyasa değerinin kaba bir vekili.
  - Geliştirme döneminde evren dar (sahiplere gelirde haftada 0 - 16 coin); bu dönemin gücü düşük.
- **Beklenti:** düşük-orta.
- **Geliştirme (2021-01 → 2023-06, taban +%0,782 / gün, Sh 5,64, DD %16,1):** bütün ayarlarda kaynak artı ve göreli getiri artı, ama aynı oynaklıkta fark sıfır civarında.

  | Ayar | Coin-hafta | Göreli ort / hafta (t) | Kaynak gün (Sh) | Birlikte (DD) | Fark (t) |
  |---|---|---|---|---|---|
  | Bilgi: gelirli coinlerin hepsi | 2267 | +%0,68 (2,6) | +0,065 (1,23) | +0,845 (%14,4) | +0,019 (0,5) |
  | Bilgi: sahiplere geliri olanların hepsi | 927 | +%0,52 (1,6) | +0,036 (0,81) | +0,817 (%15,9) | +0,002 (0,1) |
  | gelir, verim, N 5 / üçte bir | 649 / 800 | +%0,67 / +1,03 (2,2) | +0,042 / +0,068 | +0,821 / +0,847 | −0,017 / −0,004 |
  | gelir, büyüme, N 5 / üçte bir | 649 / 714 | +%0,72 / +1,12 (2,2) | +0,017 / +0,052 | +0,797 / +0,832 | −0,016 / −0,002 |
  | gelir, birleşik, N 5 / üçte bir | 649 / 714 | +%1,03 / +1,27 (2,5) | +0,060 / +0,076 (1,61) | +0,839 / +0,855 (%18,0) | +0,010 / +0,005 (0,2) |
  | sahiplere gelir, verim, N 5 / üçte bir | 557 / 359 | +%0,55 / +0,13 | +0,031 / +0,018 | +0,812 / +0,798 | −0,001 / −0,004 |
  | sahiplere gelir, büyüme, N 5 / üçte bir | 513 / 333 | +%0,71 / +0,59 | +0,042 / +0,016 | +0,822 / +0,796 | +0,018 (0,6) / −0,001 |
  | sahiplere gelir, birleşik, N 5 / üçte bir | 513 / 333 | +%0,54 / +0,88 | +0,032 / +0,033 | +0,812 / +0,814 | +0,004 / +0,013 (0,6) |

- **Ek kuruluşlar (12 ayardan sonra seçildi, 4 hakkın hepsi kullanıldı):** gelir yerine ücret (daha geniş kapsam) ve evrenin etkisini ayıklamak için uzun-kısa (üst üçte bir long, alt
  üçte bir short). Hepsi daha kötü: ücret birleşik üçte bir fark −0,041, ücret verim üçte bir −0,038, gelir birleşik uzun-kısa −0,010 (göreli +%0,53), ücret birleşik uzun-kısa
  −0,050 (t −2,2; göreli %0,0).
- **Karar:** **Kaldı**, seçim ve ayrılmış dönem açılmadı.
- **Ders:** gelirli coinler topluca eşit ağırlıklı endeksin önünde (coin-hafta başına +%0,68, t 2,6); 2021 - 2023 düşüşünde gelirsiz yüksek betalı altcoinler daha çok düştü. Ama bu bir kalite
  etkisi gibi duruyor ve tabanla aynı oynaklıkta birleşince katkısı yok (fark +0,019, t 0,5). Gelire göre sıralama evrenin üstüne çok az şey ekliyor. Kaynağın Sharpe'ı en çok 1,6;
  tabana göre artık getirisinin (alfa) Sharpe'ı ~1 olduğundan 2,5 yılda t ≥ 2 vermesi ağırlık ne olursa olsun zor. Ücret (kullanıcının ödediği) gelirden (protokolün aldığı) zayıf.
- **Dosyalar:** ana klasörde `data/experiments/EXP-110_gelir/` (`indir110.py`, `ayikla110.py`, `hazir110.py`, `sim110.py`, aday listeleri, deneme kaydı, `sonuc110.txt`: kapsam, bütün
  sonuçlar ve eşleme listesi). İndirilen ham veri (33 MB) ve dizi dosyası (88 MB) silindi; `indir110.py` ile ~20 dakikada yeniden indirilir.

### EXP-111 · Stablecoin arzı: piyasa zamanlaması ve zincir arz akışı (DefiLlama stablecoin)

- **Durum:** Kaldı (geliştirmede hiçbir ayar geçmedi; ön kayıt 2026-12-22, bu veriyle o ana kadar hiçbir dönemde getiri ölçülmemişti)
- **Neden:** Şimdiye kadarki bütün kaynaklar coin seçiyor; piyasanın geneline ne zaman girileceğine bakan bir kaynak yok. Stablecoin arzı (USDT, USDC basımı ve itfası) kripto
  piyasasına giren ve çıkan dolar likiditesinin doğrudan ölçüsü. Zincir başına arz, bu paranın hangi ekosisteme aktığını gösteriyor.
- **Hipotezler:**
  - A (zamanlama): toplam arz hızla artarken taban ve long bacaklar daha iyi çalışır; arz daralırken geri çekilmek düşüşü azaltır.
  - B (kesit): stablecoin arzı hızla artan (ya da tokenının işlem hacmine göre çok para giren) zincirin yerel tokenı sonraki hafta endeksi geçer.
- **Bilinenler (sızıntı):** toplam arzın genel seyri biliniyor: 2021'de hızlı büyüme, Mayıs 2022 (UST çöküşü) - 2023 sonu daralma, sonra büyüme. 2022 ayı piyasası arz
  daralmasıyla çakıştı; bu yüzden A'nın mutlak eşikli endeks long ayarı geliştirmede bilinen bir çakışmadan yarar görebilir. Asıl sınav ayrılmış dönem (arz 145'ten 243 milyar
  dolara çıktı). Ön kayıttan önce yalnız veri kalitesi ve kapsam sayıldı:
  - USDT + USDC + BUSD: geliştirme başı 24,9, sonu 115,2; seçim sonu 145,1; ayrılmış dönem sonu 242,9 milyar $.
  - Rejim açık gün oranı (geçiş sayısı), geliştirme / seçim / ayrılmış: L 7 e 0: 0,57 (64) / 0,63 (27) / 0,64 (52); L 7 e 1: 0,44 (84) / 0,65 (39) / 0,44 (79);
    L 28 e 0: 0,53 (15) / 0,69 (5) / 0,74 (15); L 28 e 1: 0,47 (39) / 0,72 (11) / 0,40 (28).
  - Kesit: haftada uygun zincir geliştirmede ortalama 11,1 (3 - 19, 22 farklı zincir), seçimde 19,0, ayrılmış dönemde 30,8 (46 farklı).
- **Veri:** DefiLlama stablecoin API (stablecoins.llama.fi), ücretsiz, anahtarsız, 2026-12-22, 89 istek, 25 MB: stablecoin ve zincir listesi, toplam arz geçmişi, USDT / USDC /
  BUSD / USTC geçmişi, 82 zincirin günlük USD stablecoin arzı. Değer: `totalCirculatingUSD.peggedUSD`.
  - Toplam arz = USDT + USDC + BUSD (geçmişin %85 - 90'ı). DefiLlama'nın genel toplamı UST'yi çöküşten sonra düşürüyor; o yüzden kullanılmadı.
  - Veri kalitesi: birçok zincirin serisinde Eylül 2021 - 12 Mayıs 2022 boşluğu var (Solana, Stellar, Algorand ...); bazı zincirlerde tek günlük sahte sıçramalar var
    (Fantom, Near, Algorand). Kural: eksik gün en çok 3 gün önceki değerle doldurulur, daha uzun boşluk eksik sayılır; her uç nokta o gün ve önceki iki günün medyanı.
  - Eşleme: zincir → yerel token, elle (Ethereum → ETH, Tron → TRX, BSC → BNB, Polygon → MATIC ve POL, Kaia → KLAY ve KAIA, Vaulta → EOS ve A, Terra Classic → LUNA ve
    1000LUNC ...; 82 zincir, 88 sembol). Aynı zincirin birden çok sembolü varsa seçimde 30 günlük hacmi büyük olan kullanılır. Fiyat ve fonlama EXP-095'ten.
- **Kural A (zamanlama):**
  - Sinyal: g = ln(S[d−2] / S[d−2−L]), S toplam arz, karar günü d (veri d−2'de biter), L ∈ {7, 28} gün.
  - Rejim açık: e 0: g > 0; e 1: g, son 180 günün g medyanından büyük (en az 90 gün).
  - Kullanım: U 1: rejim kapalıyken bütün taban yarıya (geçişte 10 bps × 2 × ağırlık değişimi); U 2: rejim kapalıyken dip merdiveni kapalı (10 bps × ağırlık değişimi);
    U 3: rejim açıkken eşit ağırlıklı endeks long, ağırlık en küçük(%1 / endeksin 30 günlük günlük oynaklığı, 1), her gün 00:00 UTC yenilenir, maliyet ve fonlama dahil.
  - 12 ayar (L × e × U).
- **Kural B (kesit):**
  - Her pazartesi 00:00 UTC. Uygun zincir: tokenın en az 35 gün fiyatı, 30 günlük ortalama vadeli hacim ≥ 2 M$/gün; zincir arzı d−2'de ≥ 20 M$, d−2−L'de > 0.
  - Sinyaller: büyüme = ln(S_z[d−2] / S_z[d−2−L]); akış / hacim = (S_z[d−2] − S_z[d−2−L]) / tokenın 30 günlük vadeli hacmi. L ∈ {7, 28}.
  - Sinyali en yüksek N zincirin tokenı 7 gün long, aynı tutarda endeks short; EXP-110'un motoru (ağırlık en küçük(%0,5 / 30 günlük oynaklık, 0,2), toplam ≤ 1, haftalık
    yenilenir, 10 bps, fonlama dahil). N ∈ {3, sıralanan zincirlerin üçte biri}.
  - 8 ayar (sinyal × L × N). Bilgi için: uygun zincirlerin hepsi long (L 7 ve 28).
  - A ve B'nin 20 ayarından sonra en çok 4 ek kuruluş.
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Taban:** v2 (%42) + dip merdiveni + kilit short (EXP-108'in donmuş kuralı).
- **Eleme:**
  - Geliştirme: tabana eklenince aynı oynaklıkta fark > 0 ve t ≥ 2; komşu ayarların çoğu aynı yönde. Kaynak olan ayarlarda (A U 3, B) kaynak maliyet ve fonlamadan sonra artı;
    B'de pozisyon başına göreli getiri (coin − endeks) artı.
  - Seçim (tek ayar, bir kez): aynı oynaklıkta fark > 0; maliyet iki katıyla fark yine > 0.
- **Karar (ayrılmış dönem, bir kez):** **İşe yarar:** tabana eklenince aynı oynaklıkta fark > 0 ve t ≥ 2, saatlik düşüş ≤ %35. Değilse **Kaldı**.
- **Zayıflıklar:**
  - A'nın bağımsız gözlem sayısı az: rejimler haftalarca, aylarca sürüyor (L 28 e 0 geliştirmede 15 geçiş). Günlük t, rejim sayısının azlığını tam yansıtmaz.
  - Basım fiyatı izliyor olabilir (talep artınca basılır); o zaman arz öncü değil eşzamanlı bir gösterge.
  - Zincir arzı köprülenmiş ve algoritmik stablecoinleri de sayar (Mayıs 2022'de UST çöküşü Avalanche, Tron gibi zincirleri düşürdü). DefiLlama geçmişi sonradan düzeltebilir.
  - Zincir listesi bugünkü DefiLlama listesinden seçildi; vadelisi olan ama listeden kalkmış zincir eksik olabilir. Geliştirmede kesit dar (haftada 3 - 19 zincir).
- **Beklenti:** düşük.
- **Geliştirme, zamanlama (2021-01 → 2023-06, taban +%0,782 / gün, Sh 5,64, DD %16,1):** aynı oynaklıkta fark (t).

  | Kullanım | L 7, > 0 | L 7, > medyan | L 28, > 0 | L 28, > medyan |
  |---|---|---|---|---|
  | U 1: rejim kapalıyken taban yarıya | −0,056 (−1,9) | −0,095 (−3,2) | −0,046 (−1,6) | +0,049 (1,3) |
  | U 2: rejim kapalıyken dip merdiveni kapalı | −0,055 (−2,5) | −0,051 (−2,7) | −0,055 (−2,4) | +0,065 (1,3) |
  | U 3: rejim açıkken endeks long | +0,048 (1,7) | +0,019 (0,6) | +0,041 (1,5) | −0,003 (−0,1) |

  U 3'ün kaynağı gün +0,043 / −0,005 / +0,032 / +0,019 (Sh 1,09 / −0,04 / 0,85 / 0,55), ortalama brüt 0,10 - 0,12.
- **Geliştirme, kesit:**

  | Ayar | Pozisyon | Göreli ort / hafta (t) | Kaynak gün (Sh) | Birlikte (DD) | Fark (t) |
  |---|---|---|---|---|---|
  | Bilgi: uygun zincirlerin hepsi, L 7 / 28 | 1438 / 1405 | +%0,68 / +0,71 (2,1) | +0,064 / +0,065 (1,3) | +0,843 / +0,845 (%19,0) | −0,013 / −0,011 |
  | büyüme, L 7, N 3 / üçte bir | 390 / 535 | +%2,01 (2,4) / +1,64 (2,6) | +0,052 / +0,056 | +0,833 / +0,835 | +0,012 (0,5) / −0,007 |
  | büyüme, L 28, N 3 / üçte bir | 390 / 525 | +%2,59 (2,9) / +1,19 (2,0) | +0,079 (1,97) / +0,032 | +0,859 (%16,5) / +0,812 | +0,031 (1,1) / −0,027 |
  | akış / hacim, L 7, N 3 / üçte bir | 390 / 535 | +%1,18 (1,7) / +1,01 (1,9) | +0,024 / +0,035 | +0,804 / +0,815 | −0,023 / −0,026 |
  | akış / hacim, L 28, N 3 / üçte bir | 390 / 525 | +%1,19 (1,6) / +0,98 (1,9) | +0,036 / +0,035 | +0,816 / +0,815 | −0,021 / −0,030 |

- **Ek kuruluşlar (20 ayardan sonra seçildi, 4 hakkın hepsi kullanıldı):** evren etkisini ayıklamak için uzun-kısa (büyüme L 28; üst 3 long + alt 3 short: fark +0,012, t 0,8,
  göreli +%0,96; üst ve alt üçte bir: −0,023); daha uzun pencere (büyüme L 56 N 3: −0,001); en iyi iki kaynağın toplamı (zamanlama L 7 > 0 endeks long + kesit büyüme L 28 N 3:
  kaynak Sh 2,16, birlikte +0,903, fark +0,076, t 1,9). Sonuncusu sonuçlara bakılarak seçildi ve eşiğin altında.
- **Karar:** **Kaldı**, seçim ve ayrılmış dönem açılmadı.
- **Ders:**
  - Zamanlama: taban (çoğu piyasaya nötr) arz büyürken de daralırken benzer çalışıyor; tabanı ya da dip merdivenini rejime göre kısmak çoğu ayarda zarar. Arz büyürken endeks long
    kaynak olarak artı (Sh ~1), ama 2022 düşüşüyle bilinen çakışmaya rağmen t 1,7'de kaldı.
  - Kesit: stablecoin taşıyan zincirlerin tokenları (çoğu büyük L1) topluca endeksi geçiyor; EXP-110'daki kalite etkisinin aynısı. Arzı en hızlı büyüyen 3 zincirin göreli getirisi
    yüksek (+%2,59 / hafta, t 2,9), ama tabanla aynı oynaklıkta katkı +0,031 (t 1,1); evren etkisi ayıklanınca daha zayıf. Akış / hacim büyümeden zayıf.
  - EXP-109, 110 ve 111 aynı yerde takıldı: alfa Sharpe'ı 1 - 2 olan bir kaynak, Sharpe'ı 5,6 olan tabana 2,5 yılda t ≥ 2'lik katkı vermiyor. Bundan sonra ya tek başına çok güçlü
    bir kaynak ya da tabanın kendisini (v2, dip merdiveni) iyileştiren bir değişiklik gerekiyor.
- **Dosyalar:** ana klasörde `data/experiments/EXP-111_stabil/` (`indir111.py`, `ayikla111.py`, `hazir111.py`, `sim111.py`, `zincir111.txt`, deneme kaydı, `sonuc111.txt`: indirme,
  kapsam, bütün sonuçlar ve zincir eşlemesi). İndirilen ham veri (25 MB), ayıklanmış seri (3 MB) ve dizi dosyası (67 MB) silindi; `indir111.py` ile ~3 dakikada yeniden indirilir.

### EXP-112 · EXP-061'in oynaklık katmanı tabanın üstünde (v2 + dip merdiveni + kilit short)

- **Durum:** Kaldı (geliştirmede iki ayar da geçmedi; ön kayıt 2026-12-22, o ana kadar bu katmanla taban üzerinde getiri ölçülmemişti)
- **Neden:** EXP-109, 110 ve 111 gösterdi ki alfa Sharpe'ı 1 - 2 olan ek kaynaklar Sharpe'ı 5,6 olan tabana anlamlı katkı veremiyor. Sıradaki yol tabanın kendisini iyileştirmek.
  Oynaklık katmanı turtle'da oranı 1,25 kat artırdı (EXP-061) ama bu tabanda hiç denenmedi. v2'nin kendi oynaklık hedefi var (%35), dip merdiveni ve kilit short'un yok; birleşik
  portföyün oynaklığı dönemden döneme değişiyor.
- **Hipotez:** oynaklık kümelenir ama getiriyi orantılı artırmaz; tabanın maruziyetini son 30 günün oynaklığıyla ters orantılı ölçeklemek aynı oynaklıkta getiriyi artırır.
- **Bilinenler (sızıntı):** tabanın üç dönemdeki sonuçları ve düşüş yolları biliniyor (ayrılmış dönemde +%0,539 / gün, DD %33,9). Kural EXP-061'den aynen alındı, ayar aranmayacak.
- **Kural (EXP-061, `vol61.py` ile aynı):** her pazartesi 00:00 UTC w = kırp(m / s30, 0,5, 2). s30 = ölçeklenen parçanın önceki 30 günlük günlük getirilerinin standart sapması;
  m = önceki pazartesilerin s30'larının medyanı (genişleyen, 2021-01'den beri, dönemler arasında sürer); en az 8 önceki değer ya da 30 günlük geçmiş yoksa w = 1. w hafta
  boyunca sabit. Pazartesi maliyeti |w − w_önceki| × %0,24. Taban serisi 2021-01-01 → 2026-11-30 kesintisiz (geliştirme + seçim serisi, ardından ayrılmış dönem serisi).
  Sahte veriyle sınandı: w yalnız pazartesi değişiyor, sınırlar içinde, ilk haftalarda 1; oynak dönemde küçülüyor, sakin dönemde büyüyor.
- **Ayarlar:** k 1 = bütün taban ölçeklenir; k 2 = yalnız v2 + kilit short ölçeklenir, dip merdiveni aynen (dip olay tabanlı, kazancı oynak günlerde gelir). 2 ayar, ek kuruluş yok.
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Eleme:**
  - Geliştirme: aynı oynaklıkta fark (katmanlı taban − taban) > 0 ve t ≥ 2. İkisi de geçerse fark büyük olan seçime gider.
  - Seçim (tek ayar, bir kez): aynı oynaklıkta fark > 0; maliyet iki katıyla fark yine > 0.
- **Karar (ayrılmış dönem, bir kez):** **İşe yarar:** aynı oynaklıkta fark > 0 ve t ≥ 2, saatlik düşüş ≤ %35. Değilse **Kaldı**.
- **Zayıflıklar:** dip merdiveni çöküşlerden sonra kazanıyor; bütün taban ölçeklenirse katman tam kazanç anında küçülebilir. v2 zaten oynaklık hedefli olduğu için katmanın
  ekleyeceği az olabilir. Maliyet brüt ~2 kat varsayımıyla kaba.
- **Beklenti:** düşük-orta.
- **Geliştirme (2021-01 → 2023-06, taban +%0,782 / gün, Sh 5,64, DD %16,1):**

  | Ayar | w ort (sınırda hafta) | Katmanlı taban gün (Sh, DD) | Fark (t) |
  |---|---|---|---|
  | k 1: bütün taban | 1,02 (%3) | +0,787 (5,66, %17,2) | +0,003 (0,2) |
  | k 2: yalnız v2 + kilit, dip aynen | 1,03 (%0) | +0,795 (5,61, %16,5) | −0,003 (−0,3) |

- **Karar:** **Kaldı**, seçim ve ayrılmış dönem açılmadı.
- **Ders:** tabanın oynaklığı katmanın yakalayacağı kadar dalgalanmıyor (w neredeyse hep 1 civarında): v2 zaten %35 oynaklık hedefli ve tabanın büyük kısmı. Turtle'da (EXP-061) işe
  yarayan katman burada nötr.
- **Dosyalar:** ana klasörde `data/experiments/EXP-112_oyn/` (`vol112.py`, deneme kaydı, `sonuc112.txt`).

### EXP-113 · Tanı: tabanın düşüşü nereden geliyor ve öngörülebilir mi

- **Durum:** Bilgi (kural sınanmadı). Kullanıcı 2026-12-22'de sıradaki adımda düşüşe odaklanmayı seçti; önce kaynağı arandı. Yalnız geliştirme ve seçim dönemleri incelendi;
  ayrılmış dönem için EXP-099'un zaten kayıtlı çıktısı (`EXP-099_derin/kilit_sonuc.txt`) kullanıldı.
- **Bulgular:**
  - Düşüş v2'den geliyor. Geliştirme: taban %16,1 (2022-06-22 → 07-07; aynı aralıkta v2 −%18,6, dip %0, kilit +%1,4). Seçim: %21,0 (2024-05-21 → 06-11; v2 −%26,7, dip +%3,0,
    kilit +%0,8). Ayrılmış dönem: v2 %42 tek başına %33,4, dip merdiveniyle birlikte %31,7.
  - Parçalar tek başına (geliştirme / seçim): v2 Sh 5,47 / 4,93, DD %17,8 / 23,9; dip Sh 2,22 / 2,93, DD %8,4 / 10,1; kilit Sh 1,48 / 1,18, DD %3,6 / 6,7.
  - v2'nin kayıpları süreklilik göstermiyor: önceki 7 / 14 / 30 gün eksiyken sonraki hafta ortalaması +%5,1 / +5,5 / +4,3, artıyken +%4,2 / 4,2 / 4,4. Blok özilişkisi −0,04 ile +0,25
    (30 günlük blokta n 42). Kendi geçmişine göre kısan bir düşüş freni (EXP-040, EXP-084 tipi) getiriyi azaltır.
  - v2 piyasaya nötr: günlük beta −0,01, kayan 60 günlük beta %5 - 95 aralığı −0,27 ile +0,17, sonraki 30 güne kalıcılığı −0,07. İki büyük düşüşten birinde beta −0,2 (endeks
    +%3), öbüründe +0,33 (endeks −%9). Beta dengesi düşüşü azaltmaz.
  - Dip merdiveninin riski dakika ölçeğinde ve çöküş anında: ayrılmış dönemde 2025-10-10'da kendi başına 60 dakikada −%36 (brüt 0,96); v2'nin short'ları birleşik hesabı −%18,7'de
    tuttu (karamsar hesapta −%58,7). Tasarım dönemlerinde dip'in en kötü saatleri (2022-12-16 −%7,6, 2023-08-17 −%5,5) v2'nin kazandığı saatler. Dip merdiveninin en iyi günleri de
    çöküş günleri (2024-08-05 +%7,1, 2024-12-09 +%9,0).
- **Sonuç:** tabanın saatlik düşüşü v2'nin öngörülemeyen faktör düşüşlerinden geliyor; elimizdeki veriyle getiriyi kesmeden azaltacak bir kural görünmüyor (EXP-112'nin oynaklık
  katmanı da nötr). Dip merdivenine çöküş freni saatlik düşüşü azaltmaz, yalnız dakika ölçeğindeki tasfiye riskini azaltabilir; sınamak için dakikalık veri yeniden indirilmeli
  (tasarım dönemleri ~2,4 GB) ve fren en kârlı çöküş günlerini de kesebilir.
- **Dosyalar:** yok (betikler geçici klasörde çalıştırılıp silindi).

### EXP-114 · Dip merdivenine çöküş freni (dakikalık)

- **Durum:** Kaldı (geliştirmede hiçbir ayar üç şartı birlikte sağlamadı; ön kayıt 2026-12-22, o ana kadar frenle hiçbir dönemde ölçüm yapılmamıştı)
- **Neden:** EXP-113'e göre tabanın saatlik düşüşü v2'den geliyor; dip merdiveninin riski dakika ölçeğinde, çöküş anlarında. Ayrılmış dönemde 2025-10-10'da dip tek başına 60
  dakikada −%36 (brüt 0,96), karamsar birleşik hesap −%58,7. Canlı hesapta bu tasfiye ve ADL riski demek. Kullanıcı düşüşe odaklanmayı ve dakikalık veriyi yeniden indirip
  çöküş freni denemeyi seçti.
- **Hipotez:** piyasa topluca çökerken ya da çok sayıda coin aynı anda merdiveni tetiklerken gelen dolumlar zincirleme tasfiyenin içine alım. Bunları atlamak en kötü dakikaları
  küçültür; tek coinlik sarkmalardan gelen kazanç büyük ölçüde kalır.
- **Bilinenler (sızıntı):** EXP-099'un bütün dönem sonuçları ve 2025-10-10 günü; dip'in en iyi günleri de çöküş günleri (2024-08-05 +%7,1, 2024-12-09 +%9,0). Ayrılmış dönemin
  en büyük çöküşü bilindiği için o dönemdeki sınama iyimser olabilir; asıl sınav ileriye dönük. Ön kayıttan önce yalnız donmuş dip yeniden üretildi ve kuyruk ölçüleri sayıldı:
  - Geliştirme: 1088 işlem, gün +%0,160, Sh 2,22, saatlik DD %8,4; dakika dibinde en kötü 60 dakika (W60) −%21,1 (2021-09-07 15:10), dakika dibinde en büyük düşüş %21,1;
    en kötü gün −%7,5, en iyi gün +%34,4.
  - Seçim: 539 işlem, gün +%0,132, Sh 2,93, saatlik DD %10,1; W60 −%23,4 (2024-01-03 12:10); en kötü gün −%6,8, en iyi +%7,5.
- **Veri:** saatlik panel ve dakikalık veri `data/experiments/EXP-114_fren/` altına yeniden kuruldu (EXP-095 `ham/`, EXP-097 motor kopyası, EXP-098 `dk98.py` / `ag.py` yalnız
  okunur; data.binance.vision 1 dakikalık vadeli mumları, 2021-01 → 2024-06, 42 ay, 2,2 GB). Donmuş dip iki dönemde de birebir üretildi (saatlik en büyük fark 0,0).
  EXP-098 / 099 dosyalarının özetleri kayıttakilerle aynı.
- **Kural:** donmuş dip merdiveni (EXP-099 `sec99.AD`, `bir99.KAD`, `Port.kur`) aynen; fren dolum adaylarını `Port.kur`'un `sec` süzgeciyle atar (frenli dakikada bekleyen emir yok
  sayılır). Bilgiler hep t−1 dakikasına kadar.
  - P (piyasa freni): piyasanın (o ayın ilk 80 coininin dakikalık log getirisi ortancası) son M dakikalık toplamı < −k × σ_M ise yeni dolum yok; σ_M = son 7 günün dakikalık
    ortanca getirisinin karesel ortalaması × √M (dönemin ilk 7 günü frensiz). M ∈ {15, 60}, k ∈ {3, 5}.
  - E (eşzamanlılık freni): son 15 dakikada merdiveni tetiklenen farklı coin sayısı ≥ N ise yeni dolum yok. N ∈ {5, 10}.
  - 6 ayar; sonra en çok 2 ek kuruluş.
- **Ölçüler:** dip kaynağının W60'ı (dakika dibinde en kötü 60 dakika), dakika dibinde en büyük düşüşü, gün getirisi ve Sharpe'ı; taban (v2 %42 + dip + kilit short) aynı
  oynaklıkta fark (frenli taban − donmuş taban) ve t. v2'nin dakikalık pozisyonları yok; birleşik karamsar ölçü hesaplanmaz.
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Eleme:**
  - Geliştirme: W60 en az üçte bir küçülür (frenli / donmuş ≤ 0,67); dip kaynağının günlük getirisi donmuşun en az %75'i; tabanda aynı oynaklıkta fark t ≥ −1; komşu ayarların çoğu
    aynı yönde. Birden çok ayar geçerse gün oranı en yüksek olan seçime gider.
  - Seçim (tek ayar, bir kez): W60 donmuştan kötü değil (oran ≤ 1); gün oranı ≥ 0,75; fark t ≥ −1.
- **Karar (ayrılmış dönem, bir kez; dakikalık veri o zaman indirilir):** **İşe yarar:** W60 oranı ≤ 0,67, gün oranı ≥ 0,75, tabanda fark t ≥ −1 ve saatlik düşüş ≤ %35. O zaman frenli
  dip ayrı bir ileriye dönük satır olarak eklenir (donmuş dosyalar değişmez). Değilse **Kaldı**.
- **Zayıflıklar:** `sec` süzgeci atılan dolumun yerine yenisini üretmez (fren bitince aynı coinin aynı çöküşte daha aşağıdan dolması benzetimde yok; `Port.kur`'un brüt sınırındaki
  yaklaşımın aynısı). Her dönemde birkaç büyük çöküş var; W60 tek olaya bağlı. Borsa kesintisi, ADL, teminat kuralları modellenmiyor.
- **Beklenti:** düşük-orta (en kârlı günler de çöküş günleri).
- **Geliştirme (2021-01 → 2023-06; donmuş dip gün +%0,160, Sh 2,22, W60 −%21,1; taban +%0,782, Sh 5,64, DD %16,1):**

  | Ayar | İşlem | Dip gün (oran) | Dip Sh | W60 (oran), anı | En iyi gün | Taban gün (Sh) | Fark (t) |
  |---|---|---|---|---|---|---|---|
  | Donmuş | 1088 | +0,160 | 2,22 | −%21,1, 2021-09-07 15:10 | +%34,4 | +0,782 (5,64) | — |
  | P 15 dk, k 3 | 386 | +0,025 (0,16) | 0,93 | −%11,6 (0,55), 2022-12-16 | +%11,6 | +0,647 (5,58) | −0,009 (−0,2) |
  | P 15 dk, k 5 | 568 | +0,050 (0,31) | 1,25 | −%14,4 (0,68), 2021-09-07 | +%21,0 | +0,671 (5,49) | −0,021 (−0,8) |
  | P 60 dk, k 3 | 420 | +0,025 (0,16) | 1,22 | −%11,6 (0,55), 2022-12-16 | +%3,6 | +0,646 (5,73) | +0,013 (0,3) |
  | P 60 dk, k 5 | 617 | +0,048 (0,30) | 1,94 | −%14,1 (0,67), 2023-06-10 | +%3,6 | +0,669 (5,94) | +0,044 (1,0) |
  | E N 5 | 849 | +0,078 (0,49) | 2,35 | −%14,1 (0,67), 2023-06-10 | +%6,3 | +0,700 (6,06) | +0,061 (1,4) |
  | E N 10 | 935 | +0,107 (0,67) | 2,41 | −%14,1 (0,67), 2023-06-10 | +%14,0 | +0,729 (6,00) | +0,053 (1,8) |
  | Ek: E N 15 | 957 | +0,114 (0,72) | 2,42 | −%14,1 (0,67), 2023-06-10 | +%15,4 | +0,736 (6,01) | +0,054 (2,0) |
  | Ek: E N 20 | 996 | +0,125 (0,78) | 2,38 | −%19,3 (0,91), 2021-09-07 | +%19,3 | +0,747 (5,95) | +0,045 (2,1) |

  Piyasa freni dakikaların %0,2 - 1,1'inde kapalı. Ek kuruluşlar (N 15, 20) 6 ayardan sonra, eşzamanlılık freninin daha yumuşak komşuları olarak seçildi.
- **Karar:** **Kaldı**, seçim ve ayrılmış dönem açılmadı. Hiçbir ayar W60 oranı ≤ 0,67 ile gün oranı ≥ 0,75'i birlikte sağlamadı.
- **Ders:**
  - Fren en kötü dakikaları kesiyor ama en iyi günleri de kesiyor: dip merdiveninin geliştirme kazancının büyük kısmı birkaç çöküş gününden (en iyi gün +%34,4). Piyasa ortancasına
    bakan fren çok pahalı (getirinin %70 - 84'ü gidiyor); eşzamanlılık freni daha ucuz (%22 - 51).
  - W60 −%14,1'in altına inmiyor: 2023-06-10 (SEC'in bazı altcoinleri menkul kıymet saydığı gün) piyasa geneline yayılmayan, birkaç coinde derin bir düşüş; iki fren de onu yakalamıyor.
  - Buna karşın eşzamanlılık freni tabanı aynı oynaklıkta iyileştiriyor (Sh 5,64 → 6,0; fark +0,05, t 1,4 - 2,1): çöküş günü kazançları tabana ortalamadan çok dalgalanma katıyor.
    Ön kayıttaki "dip getirisinin %75'i kalsın" şartı bu takası dışarıda bıraktı; şart sonuçlardan sonra değiştirilmedi.
- **Dosyalar:** ana klasörde `data/experiments/EXP-114_fren/` (`kur114.py`, `fren114.py`, deneme kaydı, `sonuc114.txt`). Panel (1,6 GB) ve dakikalık veri (2,2 GB) EXP-115 için
  tutuldu, sonra silindi; `kur114.py panel` ve `kur114.py dk 2021-01 2024-07` ile ~15 dakikada yeniden kurulur.

### EXP-115 · EXP-114'ün eşzamanlılık freni (N 15), değiştirilmiş şartla seçim ve ayrılmış dönemde

- **Durum:** Kaldı (seçimde fark eksi; ön kayıt 2026-12-22, o ana kadar frenle seçim ve ayrılmış dönemde ölçüm yapılmamıştı)
- **Neden:** EXP-114'te eşzamanlılık freni dakikalık kuyruğu üçte bir küçülttü ve tabanı aynı oynaklıkta iyileştirdi (N 15: Sh 5,64 → 6,01, fark +0,054, t 2,0), ama "dip getirisinin
  %75'i kalsın" şartını geçemedi (%72). Amaç düşüşü azaltmak olduğundan doğru ölçü dip'in kendi getirisi değil, tabanın aynı oynaklıktaki getirisi. Kullanıcı 2026-12-22'de bu
  değişiklikle sınamayı onayladı.
- **Açık uyarı:** şart ve ayar (N 15) geliştirme sonuçları görüldükten sonra seçildi; geliştirme dönemi bu deney için kanıt sayılmaz. Kanıt yalnız seçim ve ayrılmış dönemden.
  Ayrılmış dönemin en büyük çöküşü (2025-10-10) bilindiği için o dönemdeki sonuç iyimser olabilir; asıl sınav ileriye dönük.
- **Kural:** EXP-114 `fren114.py`, kod E-15: son 15 dakikada (t−15 … t−1) merdiveni tetiklenen farklı coin sayısı ≥ 15 ise yeni dolum yok. Donmuş dip merdiveni aynen. Ayar
  değişmeyecek.
- **Seçim (2023-07 → 2024-06, bir kez):** tabanda (v2 %42 + dip + kilit short) aynı oynaklıkta fark > 0 ve W60 donmuştan kötü değil (oran ≤ 1). Geçmezse **Kaldı**, ayrılmış dönem
  açılmaz.
- **Karar (ayrılmış dönem 2024-07 → 2026-11, bir kez; dakikalık veri o zaman indirilir, önce donmuş dip birebir üretilmeli):** **İşe yarar:** W60 oranı ≤ 0,67, tabanda aynı
  oynaklıkta fark > 0, saatlik düşüş ≤ %35. O zaman frenli dip ayrı bir ileriye dönük satır olarak eklenir (donmuş dosyalar değişmez). Değilse **Kaldı**.
- **Bilgi (karar değil):** dip kaynağının gün oranı, fark t, en iyi ve en kötü gün, W60'ın anı.
- **Seçim (2023-07 → 2024-06; donmuş dip 539 işlem, gün +%0,132, Sh 2,93, W60 −%23,4 2024-01-03 12:10; taban +%0,721, Sh 5,95, DD %21,0):** frenli dip 528 işlem, gün +%0,124
  (oran 0,94), Sh 2,79, W60 −%22,2 (oran 0,95, aynı an), en kötü gün −%6,9, en iyi +%7,5. Taban +%0,713, Sh 5,88, DD %20,8; aynı oynaklıkta fark −0,008 (t −1,7).
- **Karar:** **Kaldı**, ayrılmış dönem açılmadı (dakikalık verisi indirilmedi).
- **Ders:** 15 coinlik eşik seçim döneminde neredeyse hiç dolmadı; 2024-01-03 çöküşü dar bir coin grubunda yaşandı. Geliştirmedeki kazanç 2021 - 2022'nin piyasa geneline yayılan
  çöküşlerinden geliyordu. Eşzamanlılığa bakan fren o tür çöküşü yakalıyor, dar çöküşü yakalamıyor; dip merdiveninin kuyruk riski tek bir kuralla kesilemiyor.

### EXP-116 · v2'nin oynaklık hedefini o anki portföyün riskiyle ölçmek (önce düşüş tanısı)

- **Durum:** Kaldı (geliştirmede hiçbir ayar geçmedi; ön kayıt 2026-12-22, o ana kadar değişkenlerle hiçbir dönemde ölçüm yapılmamıştı)
- **Neden:** tabanın düşüşü v2'den (EXP-113); EXP-114 / 115'in freni dip merdiveninde işlemedi. Kullanıcı başka fikir aramayı seçti.
- **Hazırlık:** v2'nin tasarım dönemi tahminleri donmuş EXP-095 koduyla yeniden üretildi (`data/experiments/EXP-116_v2dd/v2116.py`; panel 2026-12-01'e kadar, tahminler
  2024-07-01'e kadar, 8 iş parçacığı). Ağırlıklar `aday.birlestir` ile birebir, 7 bps eğri birebir; taban v2_42 (D240 dolumlu) ile saatlik korelasyon 0,97.
- **Tanı (yalnız tasarım dönemleri; `tani116.py`):** yaklaşık kâr = son karardaki ağırlık × coin getirisi (7 bps eğriyle korelasyon 0,996).
  - Düşüşler model bacaklarından, trend parçası (%30) küçük. Geliştirmenin büyük düşüşleri piyasa yükselirken short bacağın kaybı: 2022-06-22 → 07-18 v2 −%14,3 (short −35,4,
    long +17,2, piyasa +18,2); 2023-01-14 → 02-09 −%11,3 (short −20,0, piyasa +14,4); 2021-12, 2023-05 aynı düzen. 2022-05 (LUNA) long bacak −64, short +84.
  - Seçimin düşüşleri piyasa düşerken long bacağın kaybı ve net long ağırlık (+0,6 - 0,9): 2024-05-21 → 06-11 v2 −%20,8 (long −25,9, short +2,1, piyasa −11,3); 2023-12, 2023-09,
    2023-10, 2023-11 aynı. Bacaklar 30 günlük saatlik betayla dengeli olduğu halde dönemsel piyasa yükü büyük.
  - Düşüşlerde brüt çoğunlukla 3,6 - 4,0 (ortalama 3,18): ölçek, tutulan portföyün son 30 günlük gerçekleşen oynaklığına göre ve devir günde 1,8 olduğu için o portföy bugünkü
    değil.
  - Kalıcılık yok: model, v2, bacaklar ve trend için 1, 3, 7 günlük oto-korelasyon −0,20 … +0,04 (bacakların kalıcılığı piyasanın kendisinden); en kötü %10 dilimden sonraki dönem
    ortalamanın altında değil. Kayba bakan fren işlemez.
- **Hipotez:** ölçeği bugünkü ağırlığın riskiyle kurmak (o anki X'in son L günlük 4 saatlik getirilere uygulanması, tarihsel benzetim) portföy bileşimi hızla değişirken oynaklığı
  daha iyi tahmin eder; aynı oynaklıkta düşüş küçülür, Sharpe artar.
- **Kural:** donmuş v2'de (EXP-095 `aday`) yalnız `birlestir`'in son ölçeği değişir: ölçek = 0,42 / oynaklık, en çok 12, brüt en çok 4. Bacaklar, %30 trend, bacak başına 60 günlük
  birim risk aynen. Değişkenler (4): O30 (önsel 30 gün), O7 (önsel 7 gün), OM = max(O30, O7), GO = max(donmuş 30 gün, O30). Sonra en çok 2 ek kuruluş.
- **Ölçüler:** v2 (7 bps piyasa emri) gün / Sh / DD ve aynı oynaklıkta DD; taban (v2 %42 D240 + dip + kilit short) aynı oynaklıkta fark (kaynak = değişken − donmuş, ikisi de
  7 bps) ve t; tabanın aynı oynaklıkta DD'si.
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Eleme:**
  - Geliştirme: fark > 0 ve t ≥ 1; v2'nin aynı oynaklıkta DD'si donmuştan küçük; komşuların çoğu aynı yönde. Birden çoksa t'si en yüksek olan seçime gider.
  - Seçim (tek ayar, bir kez): fark > 0 ve tabanın aynı oynaklıkta DD'si donmuştan küçük.
- **Karar (ayrılmış dönem, bir kez; tahminler o zaman 2026-12-01'e kadar üretilir):** **İşe yarar:** fark > 0, tabanın aynı oynaklıkta DD'si donmuştan (%33,9) küçük ve gün ≥ %0,5.
  O zaman ayrı bir ileriye dönük satır olarak eklenir (donmuş dosyalar değişmez). Değilse **Kaldı**.
- **Bilinenler (sızıntı):** tasarım dönemlerinin tanısı yukarıda; EXP-112'de haftalık oynaklık katmanı (geriye bakan) tabanda nötrdü; ayrılmış dönemde v2 tek başına DD %33,4,
  2025-10-10 çöküşü biliniyor.
- **Beklenti:** düşük-orta (v2 zaten oynaklık hedefli; kazanç ikinci dereceden).
- **Geliştirme (2021-01 → 2023-06; donmuş v2 7 bps gün +%0,565, Sh 5,16, DD %22,7; taban +%0,782, Sh 5,64, DD %16,1):**

  | Ayar | v2 gün | v2 Sh | v2 DD (aynı oyn.) | Brüt | Devir | Taban fark (t) | Taban DD (aynı oyn.) |
  |---|---|---|---|---|---|---|---|
  | Donmuş (geriye 30 gün) | +0,565 | 5,16 | %22,7 | 3,18 | 1,80 | — | %16,1 |
  | O30 | +0,569 | 5,14 | %22,1 | 3,25 | 1,88 | −0,005 (−0,3) | %16,1 |
  | O7 | +0,585 | 5,18 | %21,9 | 3,32 | 1,97 | +0,007 (0,4) | %16,7 |
  | OM | +0,542 | 5,16 | %22,1 | 3,12 | 1,82 | −0,003 (−0,2) | %16,0 |
  | GO | +0,532 | 5,16 | %21,6 | 3,03 | 1,72 | −0,008 (−0,9) | %14,9 |
  | Ek: O3 | +0,564 | 4,93 | %21,8 | 3,35 | 2,15 | −0,021 (−1,2) | %16,3 |
  | Ek: O14 | +0,579 | 5,19 | %22,3 | 3,31 | 1,93 | +0,004 (0,3) | %16,1 |

- **Karar:** **Kaldı**, seçim ve ayrılmış dönem açılmadı.
- **Ek tanı (ölçümden sonra, karar değil):** o anki ağırlığın önsel betası (son 30 günün 4 saatlik getirileri, evren ortalamasına göre), örtüşmeyen 14 günlük pencerelerde:
  - Bütün v2: önsel beta sd 0,19 - 0,20, ileriki 14 günün betasıyla korelasyon 0,84 (geliştirme), 0,63 (seçim); ama bu yük tamamen trend parçasından (korelasyon 1,00; trend bilerek
    yönlü).
  - Model parçası: önsel beta sd 0,04 - 0,05, ileriki günlük beta sd 0,18 - 0,28; korelasyon 0,11 (geliştirme), −0,05 (seçim). Modelin dönemsel piyasa yükü kendi ağırlıklarından
    öngörülemiyor; beta korumasıyla düşüş kesilemez.
  - Coin yaşına göre: genç coin (< 180 gün) short'ları brütün küçük bir parçası (0,18 - 0,30) ve en kötü 8 haftanın kaybının küçük bir kısmı; geliştirmenin en kötü haftalarının
    çoğu bir yıldan yaşlı coinlerin long bacağından (−37,3 puan). Kararlı bir yaş düzeni yok.
- **Ders:** v2'nin düşüşleri basit, düzeltilebilir bir hatadan gelmiyor: oynaklık tahmini, öngörülebilir beta, kayıp kalıcılığı, genç coinler açıklamıyor. Kalan araçlar kaldıraç
  (bilinen takas: ayrılmış dönemde v2 %35 + dip gün +%0,442, DD %27,6; v2 %50 + dip +%0,543, DD %35,1) ve v2'den bağımsız yeni getiri kaynakları.
- **Dosyalar:** ana klasörde `data/experiments/EXP-116_v2dd/` (`v2116.py`, `tani116.py`, `ea116.py`, deneme kaydı, `sonuc116.txt`). Panel ve tahminler silindi; `v2116.py panel`,
  `tahmin gun`, `tahmin 8s`, `agirlik` ile ~6 dakikada yeniden kurulur.

### EXP-117 · v2 tarifi ikinci kademe vadelilerde (likiditede 81 - 200.), tabana ayrı kaynak

- **Durum:** Kaldı (geliştirmede iki kademe de geçmedi; ön kayıt 2026-12-22, o ana kadar kademe kaynağıyla ölçüm yapılmamıştı)
- **Neden:** EXP-116'ya göre v2'nin düşüşü öngörülemeyen, pozisyonlara özgü risk; kalan araç bağımsız kaynak. v2'nin tarifi yalnız ilk 80'de çalışıyor; aynı tarif başka coinlerde
  başka coine özgü risk taşır. Kesitsel tahmin az likit coinlerde genellikle daha güçlü (EXP-069'da turtle ikinci kademede daha iyiydi), ama maliyet daha yüksek.
- **Hipotez:** ikinci kademede v2 tarifi maliyetten sonra artı ve v2 ile korelasyonu düşük; tabana eklenince aynı oynaklıkta getiriyi artırır ve düşüşü küçültür.
- **Kural:** donmuş EXP-095 kodu (`ozellik`, `model`, `aday.tahmin`, `aday.sepet` v2 ayarı: R 0,08, tavan 0,15, günlük ve 8 saatlik model ortalaması). Tek fark model evreni: o ayın
  30 günlük hacim sırası 80 - 199 (K1) ya da 80 - 139 (K2), en az 45 günlük (motorun `evren`i bu süreçte değiştirildi; donmuş dosyalar değişmez). Modeller kademe verisiyle
  aynı takvimde (3 ayda bir) yeniden eğitilir. Trend parçası yok (v2'nin trendi ilk 30'da; bağımsız kalsın). Bacak 60 günlük birim risk, portföy 30 günlük %42 oynaklık
  hedefi, brüt en çok 4 (ölçek farkı aynı oynaklıktaki karşılaştırmayı değiştirmez). Panel ilk 200'le yeniden kuruldu (EXP-095 `ham/`, 665 sembol).
- **Maliyet:** asıl ölçü 12 bps (piyasa emri, ikinci kademe için); bilgi 7 ve 20 bps.
- **Ölçüler:** kaynağın gün / Sh / DD'si; v2 ile günlük korelasyon; taban (v2 %42 D240 + dip + kilit short) aynı oynaklıkta fark ve t; tabanın aynı oynaklıkta DD'si.
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Eleme:**
  - Geliştirme: 12 bps'te kaynak Sh ≥ 1,5; fark > 0 ve t ≥ 1,5; tabanın aynı oynaklıkta DD'si donmuştan kötü değil. İkisi geçerse t'si yüksek olan seçime gider. En çok 2 ek kuruluş.
  - Seçim (tek ayar, bir kez): 12 bps'te kaynak gün > 0, fark > 0, tabanın aynı oynaklıkta DD'si donmuştan kötü değil.
- **Karar (ayrılmış dönem, bir kez; tahminler o zaman 2026-12-01'e kadar üretilir):** **İşe yarar:** 12 bps'te fark > 0 ve t ≥ 1, tabanın aynı oynaklıkta DD'si %33,9'dan küçük, 20 bps'te
  kaynak gün > 0. O zaman ayrı bir ileriye dönük satır olarak eklenir. Değilse **Kaldı**.
- **Bilinenler (sızıntı):** ikinci kademede v2 tarifi hiç çalıştırılmadı. EXP-069 / 070 turtle'ı ikinci kademede 2022 → 2024H1'de denedi; EXP-116 tanısı v2'nin ilk 80'deki
  düşüşlerini biliyor.
- **Zayıflıklar:** fapi silinmiş geçmişi (SXP, CVC, CTK …) evrenden eksik, hafif sağkalım yanlılığı; ikinci kademede derinlik az, 12 bps küçük hesap için.
- **Beklenti:** orta (aynı sinyal ailesi; faktör çöküşleri iki kademede birlikte olabilir).
- **Geliştirme (2021-01 → 2023-06; taban +%0,782, Sh 5,64, DD %16,1):** kademe evreni ortalama 52,6 (K1) ve 38,1 (K2) coin (2021'de vadeli sayısı az olduğundan iki kademe
  başta neredeyse aynı); devir günde 1,64 - 1,69, brüt ~2,95.

  | Kademe | 7 bps gün (Sh, DD) | 12 bps gün (Sh, DD) | 20 bps gün (Sh) | v2 ile günlük kor | Taban fark (t) | Taban DD (aynı oyn.) |
  |---|---|---|---|---|---|---|
  | K1 80 - 199 | +0,081 (0,91, %48,6) | +0,000 (0,22, %56,5) | −0,128 (−0,90) | 0,04 | −0,170 (−2,7) | %27,8 |
  | K2 80 - 139 | +0,088 (0,98, %48,6) | +0,007 (0,27, %56,5) | −0,124 (−0,87) | 0,05 | −0,165 (−2,6) | %28,6 |

- **Karar:** **Kaldı**, seçim ve ayrılmış dönem açılmadı; ek kuruluş yapılmadı (sinyal eşiğin çok altında).
- **Ders:** aynı tarif ilk 80'de maliyetten önce günde ~+%0,67 verirken ikinci kademede ~+%0,2 (aynı oynaklık hedefinde). Modelin kazancı likit coinlerde; az likit coinlerde
  hem sinyal zayıf hem maliyet yüksek. Korelasyon düşük (0,04) ama getirisi olmayan kaynak düşüşü de artırıyor.
- **Dosyalar:** ana klasörde `data/experiments/EXP-117_kademe/` (`k117.py`, deneme kaydı, `sonuc117.txt`). Panel ve tahminler silindi; `k117.py panel`, `tahmin`, `agirlik` ile
  ~15 dakikada yeniden kurulur.

### EXP-118 · Binance delist ve izleme etiketi duyurularından sonra short (endekse karşı)

- **Durum:** Kaldı (geliştirmede short kazancı eksi; ön kayıt 2026-12-23, o ana kadar olaylarla getiri ölçülmemişti)
- **Neden:** v2'nin içinden düşüş azaltılamıyor (EXP-116), ikinci kademe kazanç vermiyor (EXP-117); tabana yeni, bağımsız kaynak gerekiyor. Takvimli olay kaynağı kilit short'unda
  işledi (EXP-108). Kullanıcı 2026-12-22'de Binance duyurularını indirip olay sınamasını onayladı.
- **Veri:** binance.com'un herkese açık duyuru listesi (CMS), "Delisting" (457) ve "Latest Binance News" (4574) katalogları, başlık + yayın zamanı (ms), 2017-07 → 2026-12-22; 0,89 MB.
  Başlığında coin yazmayan 17 duyurunun gövdesi (0,65 MB). İstekler saniyede en çok bir; ara sıra bağlantı kopması, yavaş tekrarla tamamlandı. `data/experiments/EXP-118_duyuru/ham/`.
- **Olaylar (`olay118.py`, başlıktan; yalnız EXP-095 `ham/`'da saatlik verisi olan USDT vadeliler):**
  - spot: "Binance Will Delist X, Y on tarih" (79 olay; tasarım döneminde 13);
  - vadeli: "Binance Futures Will Delist ... USDT-M sözleşmesi" (96; tasarımda 30; COIN-M hariç);
  - marjin: "Binance Margin Will Delist X ..." (44; tasarımda 42);
  - izleme: "Monitoring Tag'e ekleme" (105; tasarımda 9; etiket 2023-07'de başladı).
- **Hipotez:** delist ya da izleme etiketi duyurusu coinin likiditesini ve talebini keser; fiyat duyurudan sonraki günlerde endeksin gerisinde kalmaya devam eder (ilk dakikalardaki
  düşüşün ötesinde).
- **Kural (`sim118.py`):** giriş duyurudan sonraki ilk tam saatin açılışında (0 - 60 dakika gecikme) short, aynı tutarda eşit ağırlıklı endeks long (o ayın ilk 80'i, EXP-108
  `hazir108.npz`). Çıkış girişten P gün sonra ya da coinin verisi biterken (vadelinin delisti). Boy min(0,005 / 30 günlük günlük oynaklık, 0,2), toplam brüt en çok 1; önceki 30 günün
  ortalama günlük hacmi < 2 milyon USDT ise alınmaz; aynı coin açıkken gelen olay çıkışı uzatır. Maliyet her bacakta 10 bps, fonlama dahil. Kilit short'unun (`sim108.kos`) boy,
  maliyet ve korumasının aynısı.
- **Ayarlar:** P ∈ {1, 3, 7, 14} gün, dört tür birlikte. Türlere göre ayrım yalnız bilgi. Sonra en çok 2 ek kuruluş.
- **Ölçüler:** olay başına short kazancı (endekse göre, maliyetsiz) ortalaması, olay t'si ve duyuru başına (aynı duyurudaki coinler ortalanmış) t; kaynağın günlük getirisi;
  taban (v2 %42 + dip + kilit short) aynı oynaklıkta fark ve t; tabanın aynı oynaklıkta DD'si.
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11 (olayların çoğu orada).
- **Eleme:**
  - Geliştirme: ortalama short kazancı > 0 ve duyuru t ≥ 2; tabanda fark > 0. Komşu P'lerin çoğu aynı yönde. Birden çoksa duyuru t'si en yüksek P seçime gider.
  - Seçim (tek ayar, bir kez): ortalama short kazancı > 0 ve fark > 0.
- **Karar (ayrılmış dönem, bir kez):** **İşe yarar:** ortalama short kazancı > 0 ve duyuru t ≥ 2, tabanda fark > 0 ve t ≥ 1, tabanın aynı oynaklıkta DD'si %33,9'dan kötü değil. O zaman ayrı
  bir ileriye dönük satır olarak eklenir (canlıda duyuru listesi dakikada bir okunur). Değilse **Kaldı**.
- **Bilinenler (sızıntı):** delist duyurularının fiyatı düşürdüğü genel bilgi; hiçbir olayın getirisine bakılmadı. Arşivde silinmiş eski duyurular eksik olabilir; delist edilen
  vadelilerin bir kısmının geçmişi fapi arşivinden silinmiş (fapi-purged), o olaylar "veri" diye atlanır.
- **Zayıflıklar:** tasarım döneminde olay az (~94); saatlik veri ilk dakikaların düşüşünü giriş fiyatına katıyor (iyimser değil, karamsar); delist öncesi son saatlerde likidite
  çok az, 10 bps iyimser olabilir.
- **Beklenti:** orta.
- **Geliştirme (2021-01 → 2023-06):** 55 olay (vadeli 15, marjin 35, spot 5, izleme 0); 31'i veri yok (delist edilen vadelinin geçmişi fapi arşivinden silinmiş ya da 35 günden genç),
  3'ü hacim altında; alınan 20 olay, 16 duyuru.

  | P | Short kazancı ort. (medyan) | Olay t | Duyuru t | İsabet | Vadeli (14) | Marjin (5) | Taban fark (t) |
  |---|---|---|---|---|---|---|---|
  | 1 gün | −%8,4 (−0,4) | −1,51 | −1,24 | %40 | −%12,7 | +%0,6 | −0,009 (−1,9) |
  | 3 gün | −%7,2 (+0,2) | −1,22 | −1,05 | %50 | −%11,5 | −%0,2 | −0,009 (−1,5) |
  | 7 gün | −%9,8 (−0,6) | −1,61 | −1,31 | %40 | −%14,6 | −%0,5 | −0,012 (−1,8) |
  | 14 gün | −%13,2 (−3,8) | −2,12 | −1,73 | %30 | −%17,4 | −%5,5 | −0,017 (−2,0) |

- **Karar:** **Kaldı**, seçim ve ayrılmış dönem açılmadı; ek kuruluş yapılmadı.
- **Ders ve sonradan gözlem (sınanmadı):**
  - Vadeli delist duyurusundan sonra coin endeksin önüne geçiyor (ortalama dış değerlerin etkisinde, medyan küçük): vadeli kapanırken short'lar kapatılıyor, sıkışma oluyor. Ters
    yön (long) sonuçlardan doğan bir fikir; tasarım döneminde 14 olay, kanıt sayılmaz.
  - İzleme etiketi 2023-07'de başladı, spot delistlerin çoğunun vadelisi yok: bu iki tür tasarım dönemlerinde sınanamıyor (olayların ~%85'i ayrılmış dönemde). Sınanmaları için ya
    ayrılmış dönemde tek atış ya da ileriye dönük veri gerekiyor.
  - Delist edilen vadelilerin geçmişi arşivden silindiği için olayların yarısından fazlası ölçülemiyor; kalanlar hayatta kalan (geçmişi silinmemiş) vadeliler.
- **Dosyalar:** ana klasörde `data/experiments/EXP-118_duyuru/` (`indir118.py`, `olay118.py`, `olay118.json`, `sim118.py`, deneme kaydı, `sonuc118.txt`, `ham/` 1,9 MB).

### EXP-119 · İzleme etiketi ve spot delist duyurusundan sonra short, son dönemde tek atış

- **Durum:** Kaldı (ön kayıt 2026-12-23, c64b7e5; ölçüm aynı gün bir kez çalıştırıldı)
- **Neden:** EXP-118 geliştirmede kaldı, ama oradaki 20 olayın 19'u vadeli ve marjin delistiydi. İzleme etiketi 2023-07'de başladı, spot delistlerin çoğu da 2024-07'den sonra: bu iki tür
  tasarım dönemlerinde sınanamıyor. Kullanıcı 2026-12-23'te ayrılmış dönemde tek atışlık sınamayı onayladı.
- **Sıradan sapma:** her zamanki geliştirme → seçim → ayrılmış dönem sırası atlanıyor. Bu yüzden ayar taraması yok: tek kural, tek çalıştırma, ek kuruluş yok. Tür seçimi EXP-118'in
  geliştirme sonucu görüldükten sonra yapıldı (vadeli ve marjin dışarıda); ayrılmış dönemde hiçbir olayın getirisine bakılmadı.
- **Kural:** EXP-118'in `sim118.py`'si hiç değiştirilmeden, `sim118.py kilit 7 spot,izleme`. Duyurudan sonraki ilk tam saatte coin vadelisi short, aynı tutarda eşit ağırlıklı endeks long;
  7 gün sonra çıkış. Boy min(0,005 / 30 günlük günlük oynaklık, 0,2), toplam brüt en çok 1, 30 günlük ortalama günlük hacim ≥ 2 milyon USDT, her bacakta 10 bps, fonlama maliyeti dahil.
- **Dönem:** 2024-07-01 → 2026-11-30.
- **Kapsam (getiriye bakmadan sayıldı):** 158 olayın 94'ü alınabilir (izleme 53, spot 41; 41 duyuru). 58'i hacim altında, 5'i veri yetersiz, 1'i zaten açık pozisyonda. Duyurulan coinlerden
  arşivde vadelisi olanların hepsinin sembolü bizde var: EXP-118'deki silinmiş vadeli yanlılığı burada yok.
- **Karar (EXP-118'in ayrılmış dönem ölçütünün aynısı, bir kez):** **İşe yarar:** ortalama short kazancı > 0 ve duyuru t ≥ 2, tabanda (v2 %42 + dip + kilit short) aynı oynaklıkta fark > 0 ve
  t ≥ 1, tabanın aynı oynaklıkta DD'si %33,9'dan kötü değil. O zaman ayrı bir ileriye dönük satır olarak eklenir; hedefe sayılması ileriye dönük sonuca bağlı. Biri bile tutmazsa **Kaldı**.
- **Yalnız bilgi (karara girmez):** tür ayrımı, medyan, isabet. Bunlardan yeni kural çıkarılıp aynı dönemde sınanmayacak.
- **Zayıflıklar:** duyurular zamanda kümeleniyor, duyuru t'si bağımsızlık varsayıyor (iyimser). Aynı coin önce izleme etiketi sonra spot delist alabiliyor. Tek dönem, tek sınav.
- **Beklenti:** düşük - orta. Boy küçük olduğu için olay başına %4 kazanç bile tabana günde ancak ~+%0,03 ekler.
- **Ölçüm (2024-07 → 2026-11, bir kez):**

  | Ölçü | Sonuç | Şart | Tuttu mu |
  |---|---|---|---|
  | Ortalama short kazancı (medyan) | −%0,28 (+%13,7); isabet %83 | > 0 | hayır |
  | Duyuru t (41 duyuru) | −0,61 | ≥ 2 | hayır |
  | Tabanda aynı oynaklıkta fark (t) | −0,036 (−0,7) | > 0, t ≥ 1 | hayır |
  | Tabanın aynı oynaklıkta DD'si | %44,4 (taban %33,9) | ≤ %33,9 | hayır |

- **Karar:** **Kaldı**; dört şartın dördü de tutmadı. İleriye dönük satır eklenmedi.
- **Tür ayrımı (yalnız bilgi):**

  | Tür | Olay (duyuru) | Ort. | Medyan | İsabet | En kötü olay | Duyuru t |
  |---|---|---|---|---|---|---|
  | İzleme etiketi | 53 (20) | +%11,5 | +%10,6 | %81 | −%25,8 | +4,5 |
  | Spot delist | 41 (21) | −%15,5 | +%28,6 | %85 | −%1657 | −0,7 |

- **Neden kaldı:** tek olay. ALPACA'nın spot delist duyurusu (2025-04-24) sonrasında fiyat 7 günde 0,067'den 1,19'a çıktı; günlük hacim 1 - 2 milyar USDT, fiyat verisi sağlam.
  Giriş boyu sermayenin %3,3'üydü ama short, fiyat yükseldikçe büyüdü: kayıp sermayenin ~%55'i, kaynağın en kötü günü −%41 (2025-04-30), en büyük düşüşü %47.
- **Ders ve sonradan gözlem (sınanmadı):**
  - Delist sonrası short çok sık kazanıyor (%83), nadiren çok büyük kaybediyor. Oynaklığa göre küçük boy bu riski sınırlamıyor: short'un kaybı girişteki tutarla sınırlı değil.
    ALPACA'yı dışarıda bırakıp sonucu iyi saymak yanlış olur; stratejinin riski tam olarak o olay. EXP-118'deki vadeli delist sıkışmasıyla aynı desen.
  - İzleme etiketi tek başına iyi görünüyor, ama bu alt küme sonuç görüldükten sonra ayrıldı ve ayrılmış dönem artık kullanıldı: kanıt değil. Sınanabileceği tek yer ileriye dönük veri.
    Benzer bir sıkışma izleme etiketinde de olabilir; 53 olayda görülmemesi olmayacağını göstermez.
  - Zarar sınırı (stop) ya da tür ayrımıyla aynı dönemde yeni ölçüm yapılmadı, yapılmayacak.
- **Dosyalar:** yeni dosya yok; EXP-118 klasöründeki `sim118.py` (değişmedi, sha256 dc087f0f6890), `denemeler118.jsonl` ve `sonuc118.txt`.

### EXP-120 · İzleme etiketi duyurusundan sonra short, ileriye dönük ölçüm

- **Durum:** İleriye dönük testte (ön kayıt 2026-12-23, ölçüm başlangıcı 2026-12-24 00:00 UTC; o tarihten sonraki hiçbir olay henüz yok)
- **Neden:** EXP-119'da izleme etiketi olayları tek başına iyi göründü (53 olay, ort. +%11,5, duyuru t +4,5), ama bu ayrım sonuç görüldükten sonra yapıldı ve ayrılmış dönem kullanıldı.
  Fikrin kanıtlanabileceği tek yer yeni duyurular. Kullanıcı 2026-12-23'te ileriye dönük izlemeyi onayladı. Gerçek emir gönderilmez.
- **Kural (`ileri120.py`, donmuş `sim118.kos` ile):** Binance'in "Monitoring Tag"e ekleme duyurusundan sonraki ilk tam saatte coin vadelisi short, aynı tutarda eşit ağırlıklı endeks (o ayın
  ilk 80'i) long; 7 gün sonra çıkış. Boy min(0,005 / 30 günlük günlük oynaklık, 0,2), toplam brüt en çok 1, 30 günlük ortalama günlük hacim ≥ 2 milyon USDT, her bacakta 10 bps, fonlama maliyeti
  dahil. Spot, vadeli ve marjin delist duyuruları alınmaz. Zarar sınırı yok (kural EXP-119'da ölçülenle aynı kalsın diye).
- **Olaylar:** yalnız yayın zamanı 2026-12-24 00:00 UTC ve sonrası. Başlığın ilk indirilen hali kullanılır, sonradan değişen başlık yok sayılır. Adı hisse vadelisine geçen semboller dışarıda.
- **Aylık okuma (EXP-108'in `ileri108.py` adımından sonra, hep 2026-12-20'den):**
  - `py -3.13 data/experiments/EXP-118_duyuru/ileri120.py indir` (duyuru listesinin yeni sayfaları, 2 - 4 istek, birkaç on KB)
  - `py -3.13 data/experiments/EXP-118_duyuru/ileri120.py 2026-12-20 2027-01-01`
- **Karar (bir kez; kapanan olaylı en az 12 duyuru birikince ilk ay başı okumasında, en geç 2028-07-01):** **İşe yarar:** ortalama short kazancı > 0 ve duyuru t ≥ 2, tabanda (v2 %42 + dip +
  kilit short'unun ileriye dönük satırı) aynı oynaklıkta fark > 0, hiçbir olayın sermaye kaybı %5'ten büyük değil. Değilse **Kaldı**. 2028-07-01'de 12 duyuru birikmemişse **Yetersiz örnek**.
  - **Erken durma:** tek bir olay sermayenin %5'inden fazlasını götürürse beklenmeden **Kaldı** (EXP-119'da ALPACA %55 götürdü).
  - 2027 Temmuz başındaki okuma yalnız ara bilgi; EXP-095 / 098 / 099 / 108'in kararına girmez.
  - Geçse bile canlı öneri değil: short'un kaybı girişteki tutarla sınırlı olmadığı için önce ayrı ön kayıtla bir zarar sınırı sınanmalı.
- **Beklenen hız:** 2026'nın 11 ayında 11 duyuruda 27 alınabilir olay. 12 duyuru ~2028 başında dolar; 2027 Temmuz'a kadar ~6 duyuru, ~15 olay.
- **Denetim:** başlık ayrıştırması EXP-118'in 103 izleme olayını aynen verdi; benzetim EXP-119'u birebir üretti (94 olay, −%0,28, kaynak +%0,0516). Okuma kolu uydurma veriyle denendi (17 katlık
  sıkışma, açık pozisyon, vadelisi olmayan coin, başlangıçtan önceki duyuru). Yalnız izleme etiketiyle geçmişte ayrı ölçüm yapılmadı.
- **Donmuş dosyalar (sha256, ilk 12):** ileri120 224baac210ba, sim118 dc087f0f6890, olay118.json 72dbc37ce7b6; EXP-108'den ileri108 f554763b4db4, sim108 12be90d2b8b4, hazir108 e2be7343c399,
  hazir108.npz faf91d129967.
- **Zayıflıklar:** az sayıda duyuru; aynı duyurudaki coinler birlikte hareket eder. Ölçüm süresinde sıkışma görülmemesi, olmayacağını göstermez.

### EXP-121 · v2'nin sepetini coinlerin birlikte hareketini hesaba katarak kurmak

- **Durum:** Kaldı (geliştirmede 6 ayarın 6'sında fark eksi; ön kayıt 2026-12-23, 19038e0)
- **Neden:** eklenen yan kaynaklar tabana az şey katıyor (EXP-109 - 112, 117 - 119); tabanın Sharpe'ının çoğu v2'den. v2'nin sepeti her coine tahmin / oynaklık kadar yer veriyor ve coinlerin
  korelasyonunu yok sayıyor. Seride korelasyonlu sepet hiç denenmedi. EXP-116 oynaklık hedefinin ölçeğini denemişti, sepetin içini değil.
- **Hipotez:** aynı tahminlerle, birlikte hareket eden coinlere toplam daha az, birbirini dengeleyenlere daha çok yer veren sepet aynı oynaklıkta daha çok kazanır.
- **Kural (`b121.py`):** donmuş sepet w = a / oynaklık, a = işaret(z)·|z|^1,5. Modelin hedefi oynaklığa bölünmüş getiri olduğu için bu, korelasyonu birim matris sayan ortalama-varyans
  çözümü. Yenisi w = (R_b⁻¹ a) / oynaklık, R_b = (1 − b)·R + b·I. R, karardan önceki G günün 4 saatlik getirilerinin korelasyonu (±5 sapmada kırpılmış, o anki evren). Tahminler, yumuşatma,
  bacakların beta dengesi, coin tavanları, %30 trend parçası, %42 oynaklık hedefi ve brüt 4 aynen. b = 1 donmuş v2'nin aynısı; kod önce bununla doğrulanır.
- **Ayarlar:** G ∈ {30, 90} gün × b ∈ {0,25, 0,50, 0,75}, 6 ayar. Sonra en çok 2 ek kuruluş.
- **Ölçüler:** EXP-116 ile aynı: iki v2 de 7 bps ile, fark (değişken − donmuş) tabana (v2 %42 D240 + dip + kilit short) eklenir; aynı oynaklıkta fark ve Newey-West t, tabanın aynı oynaklıkta
  DD'si, devir.
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Eleme:**
  - Geliştirme: fark > 0 ve t ≥ 2, tabanın aynı oynaklıkta DD'si donmuşunkinden en çok 1 puan kötü, 6 ayarın en az 4'ünde fark > 0. Birden çoksa t'si en yüksek ayar seçime gider.
  - Seçim (tek ayar, bir kez): fark > 0 ve DD en çok 1 puan kötü.
- **Karar (ayrılmış dönem, bir kez):** **İşe yarar:** fark > 0 ve t ≥ 1, tabanın aynı oynaklıkta DD'si %33,9'dan kötü değil. O zaman donmuş v2 değişmeden, ayrı bir ileriye dönük satır eklenir.
  Değilse **Kaldı**.
- **Bilinenler (sızıntı):** v2'nin tarifi (özellikler, |z|^1,5, tavanlar) üç dönemin de sonuçları bilinerek donduruldu; v2'nin düşüş dönemleri EXP-113 / 116'da incelendi.
- **Zayıflıklar:** 80 coin için 180 - 540 gözlemle korelasyon gürültülü (küçültme b bunun için); gürültü devri ve maliyeti artırabilir; çöküşte korelasyonlar birden yükseliyor.
- **Beklenti:** orta. Hisse piyasasında aynı tahminle risk modeli Sharpe'ı tipik olarak biraz artırır; kriptoda tek bir ortak faktör baskın ve beta dengesi onu zaten kısmen çıkarıyor.
- **Doğrulama:** b = 1 donmuş v2 ağırlıklarını ve 7 bps eğrisini birebir verdi. Uydurma veride korelasyonlu sepet oynaklığı düşürdü ve geleceğe bakmadı.
- **Geliştirme (2021-01 → 2023-06; donmuş v2 7 bps'te Sh 5,16, taban Sh 5,64, DD %16,1):**

  | Ayar | v2 Sh | Devir (donmuş 1,80) | Tabanda fark (t) | Taban DD, aynı oynaklık |
  |---|---|---|---|---|
  | G 30, b 0,25 | 4,34 | 2,15 | −0,090 (−2,5) | 16,8 |
  | G 30, b 0,50 | 4,80 | 2,00 | −0,040 (−1,6) | 17,1 |
  | G 30, b 0,75 | 5,01 | 1,88 | −0,013 (−0,8) | 15,3 |
  | G 90, b 0,25 | 4,90 | 2,08 | −0,039 (−1,2) | 17,0 |
  | G 90, b 0,50 | 5,12 | 1,97 | −0,013 (−0,5) | 17,1 |
  | G 90, b 0,75 | 5,14 | 1,87 | −0,001 (−0,1) | 16,5 |

- **Karar:** **Kaldı**; seçim ve ayrılmış dönem açılmadı. Ek kuruluş yapılmadı: sonuç b = 1'e (donmuş hal) yaklaştıkça düzeliyor, aradaki ayarlardan artı beklemek için neden yok.
- **Ders:** devir artışının maliyeti (günde ~%0,005 - 0,025) farkı açıklamıyor; en az kötü ayarlarda maliyetsiz fark da ~0. Korelasyonun tersi, benzer coinlerin aynı yöndeki tahminlerini
  küçültüyor. Bunun kazandırmaması, modelin kazancının bir kısmının coin gruplarının ortak hareketinde olabileceğini düşündürmüştü.
  **Düzeltme (EXP-122'de ölçüldü):** bu açıklama yanlış. v2'nin tahmini coine özgü parçada işe yarıyor (eş ortalaması çıkınca IC +0,064), eşlerin ortak parçasında değil (IC +0,007, t 1,0).
  Korelasyonlu sepetin neden kaybettiği açık değil; olası neden korelasyon tahmininin gürültüsü ve tahmini zayıf coinlere sırf dengeleme için verilen yer (sınanmadı).
- **Dosyalar:** ana klasörde `data/experiments/EXP-121_kovaryans/` (`b121.py`, deneme kaydı).

### EXP-122 · Eş coin sinyali: en benzer coinlerin son hareketi

- **Durum:** Kaldı (birinci adım geçti, ikinci adımda geliştirme t 1,1 < 2; ön kayıt 2026-12-23, de5c833)
- **Neden:** v2'nin 50'ye yakın özelliğinin hepsi coinin kendi geçmişi ya da bütün piyasa; coinin en çok birlikte hareket ettiği coinlerin ne yaptığı yok. Hisselerde bağlı şirketlerin
  getirisi güçlü bir öngörücü (bilgi benzerlere gecikmeli yayılıyor). Kriptoda EXP-049 yalnız BTC'den altcoinlere saatlik gecikmeyi denedi. EXP-121'in dersi de grup düzeyini işaret ediyor.
- **Hipotez:** en benzer coinleri yükselmiş ama kendisi geride kalmış coin sonraki 1 - 3 günde kesitin önüne geçer; bu bilgi v2'nin tahmininde yok.
- **Eş ağı:** her karar anında, önceki 90 günün 4 saatlik getirilerinden piyasa (evrenin eşit ağırlığı) regresyonla çıkarılır; coin i'nin eşleri kalıntı korelasyonu en yüksek, artı 10 coin,
  ağırlık korelasyonun kendisi. Yalnız karardan önce kapanmış mumlar, yalnız o anki evren.
- **Sinyaller (8):** k ∈ {4, 24, 72, 168} saat için u(k) = piyasadan arındırılmış getiri / oynaklık. **E(k)**: eşlerin ağırlıklı u ortalaması; **F(k)** = E(k) − coinin kendi u(k)'si (geride kalma).
- **Birinci adım, geliştirmede ölçüm (saniyeler):** günlük kararlarda sinyalin 48 saat ilerideki hedefle (modelin hedefi) kesitsel sıra korelasyonu (IC); sinyalden v2'nin günlük model tahmini ve
  coinin kendi u(k)'si kesitte regresyonla çıkarıldıktan sonra. Newey-West t. **Geçer:** en az bir sinyalde |t| ≥ 3 ve işaret iki yarıda (2021-01 → 2022-03, 2022-04 → 2023-06) aynı.
  Geçmezse **Kaldı**, model eğitilmez.
- **İkinci adım (birinci geçerse):** 8 sinyalin hepsi v2'nin iki modeline özellik olarak eklenir (seçim yapılmadan, tek kuruluş), modeller aynı ayarla yeniden eğitilir; sepet, trend, hedef aynen.
  Ölçü EXP-121 ile aynı. **Geliştirme:** fark > 0, t ≥ 2, DD en çok 1 puan kötü. **Seçim (bir kez):** fark > 0, DD en çok 1 puan kötü.
  **Ayrılmış dönem (bir kez), işe yarar:** fark > 0, t ≥ 1, tabanın aynı oynaklıkta DD'si %33,9'dan kötü değil. Değilse **Kaldı**.
- **Yalnız bilgi:** v2 tahmininin eşlerle ortak parçası ile coine özgü parçasının ayrı ayrı IC'si (EXP-121'in açıklaması için).
- **Dönemler:** geliştirme 2021-01 → 2023-06, seçim 2023-07 → 2024-06, ayrılmış 2024-07 → 2026-11.
- **Bilinenler (sızıntı):** EXP-096 ve 097'de modele eklenen özellikler geliştirme ve seçimde iyi görünüp ayrılmış dönemde kazandırmadı; EXP-097'de sıralama iyileşti ama getiri iyileşmedi.
  Bu yüzden birinci adımın eşiği yüksek.
- **Beklenti:** düşük - orta.
- **Birinci adım (geliştirme, 910 günlük karar, 48 saat ileri; v2'nin tahmini ve coinin kendi hareketi çıkarılmış):**

  | Sinyal | IC (t) | 2021-01 → 2022-03 | 2022-04 → 2023-06 |
  |---|---|---|---|
  | E4 / E24 / E72 / E168 (eşlerin hareketi) | +0,012 (2,5) / +0,011 (2,2) / +0,011 (1,8) / +0,009 (1,5) | +0,015 ile +0,024 | +0,001 ile +0,006 |
  | F4 (4 saatte geride kalma) | +0,014 (3,1) | +0,024 | +0,003 |
  | F24 (24 saatte geride kalma) | +0,016 (3,4) | +0,024 | +0,007 |
  | F72 / F168 | +0,012 (2,2) / +0,012 (2,1) | +0,017 / +0,018 | +0,007 / +0,007 |

  - **Geçti** (F4 ve F24: |t| ≥ 3, iki yarıda aynı işaret). Karşılaştırma: v2'nin kendi tahmini IC +0,065 (t 10,4).
  - Bilgi: v2 tahmininin eşlerle ortak parçası IC +0,007 (t 1,0), ortak parça çıkarılınca kalan +0,064 (t 11,5). v2 coine özgü hareketi öngörüyor.
- **İkinci adım (8 sinyal iki modele eklendi, yeniden eğitildi; eklenmeden eğitim donmuş modelle birebir aynı):**
  - Geliştirme: v2 (7 bps) Sh 5,16 → 5,45, günde +%0,565 → +%0,599, devir 1,80 → 1,88, donmuş v2 ile ilişki 0,965.
  - Tabanda aynı oynaklıkta fark **+0,022 (t 1,1)**, DD %16,1 → %15,4. Şart t ≥ 2: tutmadı.
- **Karar:** **Kaldı**; seçim ve ayrılmış dönem açılmadı, ek kuruluş yapılmadı.
- **Ders:** yön doğru, büyüklük yetersiz. 30 ayda t 1,1 rastlantıdan ayırt edilemez; etki de zamanla sönüyor. EXP-096 / 097'deki desen: sıralamaya küçük katkı yapan özellik, zaten güçlü
  modelin üstünde getiriye ayırt edilebilir bir katkı bırakmıyor.
- **Dosyalar:** ana klasörde `data/experiments/EXP-122_es/` (`es122.py`, deneme kaydı). Panel ve tahminler silindi; `v2116.py` ve `es122.py egit` ile ~10 dakikada yeniden kurulur.

### EXP-123 · Upbit listeleme duyurusundan sonra short (endekse karşı, zarar sınırlı)

- **Durum:** Kaldı (ayrılmış dönemde 5 karar şartından 4'ü tuttu, tek olay kaybı sınırı aşıldı). Ön kayıt 2026-12-23, ccf223e; o ana kadar hiçbir olayın getirisine bakılmadı; yalnız başlıklar, zamanlar ve hacim okundu.
- **Neden:** EXP-121 / 122 v2'nin fiyat verisiyle iyileşmediğini gösterdi; tabana yeni, bağımsız bir olay kaynağı gerekiyor. Kullanıcı 2026-12-23'te Upbit duyurularını indirip sınamayı onayladı.
- **Veri:** Upbit'in herkese açık "işlem" duyuru listesi, yalnız başlık ve yayın zamanı, 849 duyuru, 2017-10 → 2026-12-23, 0,24 MB (`ham/upbit_islem.json`). İlk deneme 2 saniyede bir istekle
  5. sayfada 429 aldı ve durdu; 15 saniyede bir istekle tamamlandı. Zaman olarak ilk yayın saati (`first_listed_at`) alınır, sonradan yapılan güncellemeler değil.
- **Olaylar (`olay123.py`):** "디지털 자산 추가", "신규 거래지원", "신규 상장" başlıklı duyurulardaki coinler; yalnız EXP-095 `ham/`'da saatlik verisi olan kripto vadeliler. Ana küme: başlığında **won (KRW) pazarı**
  geçen listelemeler (Upbit hacminin büyük kısmı orada). Vadelisinin 35 günden az verisi olan ya da önceki 30 gün hacmi 2 milyon USDT altında kalan olay alınmaz.
- **Saat denetimi (yalnız hacim):** Binance vadeli hacmi duyurunun düştüğü saatte sıçrıyor (won pazarında önceki 7 gün ortalamasının medyan 28 - 90 katı), önceki saatlerde artış yok. Zamanlar güvenilir.
- **Olay sayısı (uygun olanlar):**

  | Dönem | Won pazarı: olay (duyuru) | Diğer pazarlar: olay (duyuru) |
  |---|---|---|
  | 2021-01 → 2023-06 | 19 (14) | 12 (9) |
  | 2023-07 → 2024-06 | 11 (11) | 6 (4) |
  | 2024-07 → 2026-11 (ayrılmış) | 91 (90) | 51 (25) |

- **Hipotez:** Upbit listelemesi kısa süreli, yerel bir alım dalgası yaratır; ilk sıçramadan sonra coin günler içinde endeksin gerisine düşer.
- **Kural (`sim123.py`):** duyurudan sonraki ilk tam saatten E saat sonra coin vadelisi short, aynı tutarda eşit ağırlıklı endeks long (EXP-108 `hazir108.npz`). Çıkış P gün sonra ya da **zarar sınırında**:
  saat kapanışında short'un endekse göre zararı %30'u aşarsa o kapanıştan, coin bacağına fazladan 50 bps kaymayla. Boy min(0,005 / 30 günlük günlük oynaklık, **0,1**), oynaklık ve hacim duyurudan önceki
  30 günden; toplam brüt en çok 1. Maliyet her bacakta 10 bps, fonlama dahil. Aynı coin açıkken gelen duyuru atlanır.
- **Ayarlar (6):** E ∈ {1, 24} saat × P ∈ {3, 7, 14} gün. Zarar sınırı ve boy taranmaz.
- **Dönemler:** olay az olduğu için geliştirme ve seçim tek **tasarım dönemi** (2021-01 → 2024-06, 30 olay, 25 duyuru). Ayrılmış dönem 2024-07 → 2026-11, bir kez.
- **Tasarımı geçme şartı (hepsi):** ortalama short kazancı > 0 ve duyuru t ≥ 2; ortalama iki alt dönemde de > 0; tabanda (v2 %42 + dip + kilit) aynı oynaklıkta fark > 0; 6 ayarın çoğu aynı yönde.
  Birden çoksa duyuru t'si en yüksek ayar. Tanıdan doğan en çok 2 ek kuruluş denenebilir, sayılarak ve aynı şartla.
- **Karar (ayrılmış dönem, tek ayar, bir kez), işe yarar:** ortalama > 0 ve duyuru t ≥ 2; tabanda fark > 0 ve t ≥ 1; tabanın aynı oynaklıkta DD'si %33,9'dan kötü değil; tek olay sermayenin %5'inden
  fazlasını götürmüyor. Değilse **Kaldı**.
- **Denetim:** sınırsız ayarda EXP-118'in benzetimiyle 53 / 53 olayda aynı göreli getiri; çıkıştan sonraki veri değişince sonuç değişmiyor; yapay +%40'lık sıçramada sınır çalışıyor.
- **Bilinenler (sızıntı):** Upbit listelemesinin ilk dakikalarda sıçrattığı ve çoğu zaman geri verdiği yaygın bilgi. 2024 sonrası bazı listelemelerin sonucu genel olarak biliniyor olabilir.
- **Zayıflıklar:** tasarımda 25 duyuru az. Zarar sınırı saatlik: tek saatin içindeki dev sıçramayı kesmez (yapay 17 katta zarar sermayeyi aşıyor). Silinmiş vadelilerin geçmişi eksik olabilir (fapi-purged).
- **Beklenti:** düşük - orta.
- **Tasarım (2021-01 → 2024-06, 30 olay, 25 duyuru; kazanç endekse göre, maliyetsiz):**

  | E, P | Ortalama (medyan) | Duyuru t | İsabet | 2021-01 → 2023-06 | 2023-07 → 2024-06 | Sınırda kapanan | Taban fark (t) |
  |---|---|---|---|---|---|---|---|
  | 1 saat, 3 gün | +%8,1 (+11,7) | 2,26 | %80 | +11,3 | +2,6 | 2 | +0,006 (0,8) |
  | **1 saat, 7 gün** | **+%10,6 (+15,3)** | **2,63** | %77 | +12,9 | +6,6 | 2 | +0,010 (1,1) |
  | 1 saat, 14 gün | +%5,3 (+11,2) | 0,86 | %70 | +6,8 | +2,6 | 6 | −0,003 (−0,3) |
  | 24 saat, 3 gün | +%4,3 (+5,0) | 2,23 | %70 | +5,3 | +2,6 | 0 | +0,007 (1,6) |
  | 24 saat, 7 gün | +%6,0 (+5,9) | 2,37 | %73 | +5,1 | +7,5 | 0 | +0,007 (1,3) |
  | 24 saat, 14 gün | −%1,4 (+1,5) | −0,36 | %53 | −3,7 | +2,5 | 6 | −0,008 (−1,0) |

  Coin duyuru saatinde endeksten arındırılmış ortalama +%23 sıçrıyor, 24 saatte +15'e, 7 günde +9'a iniyor, sonra yeniden yükseliyor. En iyi 3 olay çıkınca duyuru t 2,34. Bütün şartlar tuttu;
  seçilen ayar 1 saat, 7 gün. Ek kuruluş yapılmadı. En kötü olay sermayenin −%4,87'siydi (ID): sınıra daha burada çok yakındı.
- **Ayrılmış dönem öncesi denetim (yalnız hacim):** 91 uygun olayın sembol eşlemesi tutarlı; duyuru saatinde hacim HYPE (1,8 kat) dışında hepsinde en az 4 kat.
- **Ayrılmış dönem (2024-07 → 2026-11, 1 saat / 7 gün, bir kez):** 91 olay, 90 duyuru; 13'ü zarar sınırında kapandı.

  | Şart | Ölçülen | Sonuç |
  |---|---|---|
  | Ortalama > 0, duyuru t ≥ 2 | +%8,30 (medyan +13,6, isabet %75), t 3,52 | tuttu |
  | Tabanda fark > 0, t ≥ 1 | +0,0254 (t 1,37) | tuttu |
  | DD ≤ %33,9 | %32,8 | tuttu |
  | Tek olay ≤ sermayenin %5'i | LPT −%5,28 (2025-05-30) | **tutmadı** |

  Kaynak tek başına +%0,031 / gün, Sh 1,22, tabanla korelasyon −0,05, ortalama brüt 0,05. Altışar aylık beş parçanın beşinde de olay ortalaması artı; kaynağın getirisi 2025 ilk yarısında eksi (−%6,2 toplam).
- **Karar:** **Kaldı.** Sınır sonuç görüldükten sonra gevşetilmedi. LPT gerçek fiyat: tek saatte 7,71 → 10,35 (+%34), %30'luk sınır %57'de çalıştı.
- **Fonlama kazancın yarısını yiyor (sonradan, bilgi):** karar ölçüsü olan ortalama maliyetsizdi. Maliyet ve fonlamadan sonra olay başına tasarımda +%9,0 (duyuru t 2,0), ayrılmış dönemde **+%4,2 (t 1,7)**.
  Short bacağı 7 günde ortalama %3,9 fonlama ödüyor (en kötü %34; AXL coin geri kaldığı halde zarar yazdı). Tabandaki fark ve Sharpe fonlamayı zaten içeriyor.
- **Ders:** (1) etki iki dönemde de aynı yönde ve tabandan bağımsız: EXP-108'den beri ayrılmış dönemde yönünü koruyan ilk olay kaynağı. (2) Ama katkı küçük (~+0,025 / gün). (3) Olay başına
  kayıp sınırı koyarken saatlik sınırın atlanacağı hesaba katılmalı: boy, zarar sınırının iki katına göre seçilmeli. (4) Olay stratejilerinde karar ölçüsü maliyet ve fonlama sonrası net getiri olmalı.
- **Kalan yol:** ayrılmış dönem bu kaynak için artık görüldü. Boyu küçültülmüş hali ancak ileriye dönük ölçülebilir (won pazarı olayları yılda ~37; kullanıcının kararı).
- **Dosyalar:** ana klasörde `data/experiments/EXP-123_upbit/` (`olay123.py`, `olay123.json`, `sim123.py`, deneme kaydı, `ham/upbit_islem.json` 0,24 MB).

### EXP-124 · Upbit listelemesinden sonra short, ileriye dönük ölçüm

- **Durum:** İleriye dönük testte (ön kayıt 2026-12-24, ölçüm başlangıcı 2026-12-25 00:00 UTC; o tarihten sonraki hiçbir olay henüz yok)
- **Neden:** EXP-123 ayrılmış dönemde 5 şarttan 4'ünü tuttu, tek olay kaybı sınırını (%5) LPT %5,28 ile aştı ve kaldı. Ayrılmış dönem bu kaynak için görüldü; düzeltilmiş boy yalnız yeni duyurularda
  sınanabilir. Kullanıcı 2026-12-24'te onayladı. Gerçek emir gönderilmez.
- **Kural (`ileri124.py`, donmuş `sim123.kos` ile):** başlığında won (KRW) pazarı geçen Upbit listeleme duyurusundan sonraki ilk tam saatten 1 saat sonra coin vadelisi short, aynı tutarda eşit ağırlıklı
  endeks long; 7 gün sonra ya da saat kapanışında zarar %30'u aşınca çıkış. EXP-123'ten tek fark boy: **min(0,0025 / 30 günlük günlük oynaklık, 0,05)**, yani yarısı. Hacim, yaş, maliyet ve fonlama
  kuralları aynı.
- **Olaylar:** yalnız ilk yayın zamanı 2026-12-25 00:00 UTC ve sonrası; duyurunun ilk indirilen hali. Başlığında pazar yazmayan toplu duyurular ("GEN, DNA ... 신규 거래지원 안내") EXP-123'teki gibi
  alınmaz, okuma ekranında ayrıca yazılır (2026 Kasım - Aralık'ta sıklaştılar).
- **Aylık okuma (EXP-108'in `ileri108.py` adımından sonra, hep 2026-12-20'den):**
  - `py -3.13 data/experiments/EXP-123_upbit/ileri124.py indir` (listenin yeni sayfaları, 15 saniyede bir, ayda 1 - 4 istek; 429 gelirse durur)
  - `py -3.13 data/experiments/EXP-123_upbit/ileri124.py 2026-12-20 2027-01-01`
- **Ölçü NET:** olayın maliyet ve fonlama sonrası getirisi / boyu (EXP-123'ün dersi). Yarım boy olay başına net getiriyi değiştirmez, yalnız sermayeye etkisini yarılar.
- **Karar (bir kez; kapanan olaylı en az 40 duyuru birikince ilk ay başı okumasında, en geç 2028-07-01), işe yarar (hepsi):**
  - yeni duyuruların net ortalaması > 0;
  - EXP-123'ün 90 duyurusuyla (`gecmis124.json`, donmuş) birlikte net duyuru t ≥ 2;
  - tabanda (v2 %42 + dip + kilit short'unun ileriye dönük satırı) aynı oynaklıkta fark > 0;
  - hiçbir olay sermayenin %5'inden fazlasını götürmemiş.

  Değilse **Kaldı**. 2028-07-01'de 40 duyuru birikmemişse **Yetersiz örnek**.
  - **Erken durma:** tek bir olay sermayenin %5'inden fazlasını götürürse beklenmeden **Kaldı**.
  - 2027 Temmuz başındaki okuma yalnız ara bilgi; diğer ileriye dönük satırların kararına girmez.
- **Ölçütün gücü (ayrılmış dönemin 90 duyurusundan 20.000 yeniden örnekleme; net ort. +%4,2, std %23):**

  | Yeni duyuru | Etki aynı sürerse geçer | Yarıya inerse geçer | Etki sıfırsa yanlışlıkla geçer | (Yalnız yeni duyurularla t ≥ 2, etki aynı) |
  |---|---|---|---|---|
  | 20 | %44 | %30 | %17 | %18 |
  | **40** | **%56** | %36 | %18 | %24 |
  | 60 | %64 | %38 | %17 | %31 |

  Yalnız yeni duyurularla t ≥ 2 istemek gerçek bir etkiyi de çoğu zaman elerdi; birlikte ölçüm bunun yerine %18 yanlış geçme payını kabul ediyor. Bu yüzden geçmek canlı öneri değil, zayıf kanıt.
- **Beklenen hız ve katkı:** ayda ~3 duyuru, 40 duyuru ~2028 Şubat. Yarım boyda kaynak ayrılmış dönemde +%0,016 / gün ederdi, en kötü olay −%2,64 (LPT).
- **Denetim:** betiğin veri yolu EXP-123'ün ayrılmış dönemini birebir üretti (91 olay, 90 duyuru, net +%4,17, t 1,72; tam boyda kaynak +%0,0313). Okuma kolu görülmüş 2026 Ekim - Kasım verisi ve uydurma
  duyurularla denendi (başlangıçtan önceki duyuru, vadelisi olmayan coin, pazarı yazmayan başlık, açık pozisyon, tek saatte 17 kat sıçrama). İndirme gerçek siteyle bir kez denendi (1 istek, yeni duyuru yok).
- **Donmuş dosyalar (sha256, ilk 12):** ileri124 6a8cfabbbecf, sim123 d6fa8700e53d, olay123.py 104a0b177d2f, olay123.json 9d9bc90a552b, gecmis124.json a710f3c0ffe6, ham/upbit_islem.json dbb936f41b22;
  EXP-108'in donmuş dosyaları. `olay123.py` yalnız işleve çevrildi, `olay123.json`'u aynen üretiyor. İlk indirme betiği (`indir123.py`) donmuş listenin üstüne yazmasın diye silindi.
- **Zayıflıklar:** zarar sınırı saatlik; tek saatin içindeki dev sıçramayı kesmez (yapay 17 katta yarım boyda bile sermayenin %78'i). Başlığın ilk hali aylık indirmede güncellenmiş hali olabilir.

### EXP-125 · Bithumb piyasa açılışından sonra short (Upbit kuralının ikinci borsada sınaması)

- **Durum:** Kaldı (tasarımda; ayrılmış dönem açılmadı). Ön kayıt 2026-12-24, 0f13e63; o ana kadar hiçbir Bithumb olayının getirisine bakılmadı, yalnız açılış saatleri ve Binance hacmi okundu.
- **Neden:** EXP-123'te etki iki dönemde aynı yöndeydi ama küçük ve tek borsaya ait. Aynı mekanizma ikinci büyük Kore borsasında da varsa hem ek kaynak hem bağımsız doğrulama olur.
- **Veri:** duyuru geçmişi alınamadı: resmi duyuru API'si yalnız son 20 duyuruyu veriyor, duyuru sitesi betiği 403 ile reddetti ve orada duruldu (başka yolla denenmedi). Kullanıcının onayıyla bunun yerine
  belgeli açık mum API'sinden (`api.bithumb.com`, saniyede en çok 5 istek; sınır 150) vadelisi olan 370 won piyasasının **ilk işlem saati** alındı: 1018 istek, 7,4 MB. Fiyat kaydedilmedi.
- **Olaylar (`olay125.py`):** 2021'den sonra açılan 325 piyasa. Vadelisi 35 günden genç (162), hacmi 2 milyon USDT altında (7) ya da veri dışında kalanlar (8) alınmaz; 148 uygun olay.
  **Ana küme:** girişten önceki 7 günde Upbit'in de duyurmadığı coinler (133 olay). Bu ayrım yalnız geçmişe bakar; pozisyon açıkken gelen Upbit duyurusu (2 olay) kümede kalır.

  | Dönem | Ana küme | Upbit'le ortak |
  |---|---|---|
  | 2021-01 → 2023-06 | 34 | 0 |
  | 2023-07 → 2024-06 | 34 | 1 |
  | 2024-07 → 2026-11 (ayrılmış) | 65 | 14 |

- **Saat denetimi (yalnız hacim):** Binance hacmi açılış saatinde en yüksek (medyan 6,8 kat) ve ondan önceki 1 - 6 saatte artıyor (duyuru). Upbit'te aynı ölçü 28 - 90 kattı: Bithumb'ın etkisi baştan daha zayıf.
- **Kural (`sim125.py`, benzetim donmuş `sim123.py`):** açılış saatinin bitiminden E saat sonra coin vadelisi short, aynı tutarda endeks long; P gün sonra ya da saat kapanışında zarar %30'u aşınca çıkış
  (50 bps ek kayma). Boy EXP-124'teki yarım boy: min(0,0025 / 30 günlük oynaklık, 0,05). Maliyet bacak başına 10 bps, fonlama dahil.
- **Karar ayarı baştan sabit: E 1 saat, P 7 gün** (EXP-123'ün seçtiği). Diğer 5 ayar (E 1 / 24, P 3 / 7 / 14) yalnız sağlamlık için yazılır, seçim yapılmaz.
- **Ölçü NET:** olayın maliyet ve fonlama sonrası getirisi / boyu; t açılış gününe göre kümeli.
- **Tasarımı (2021-01 → 2024-06) geçme şartı (hepsi):** net ortalama > 0 ve net t ≥ 1,3; net ortalama iki alt dönemde de > 0; tabanda aynı oynaklıkta fark > 0; 6 ayarın en az 4'ünde net ortalama > 0;
  hiçbir olay sermayenin %5'inden fazlasını götürmüyor. Geçmezse ayrılmış dönem açılmaz. Tanıdan doğan en çok 2 ek kuruluş denenebilir, sayılarak ve aynı şartla.
- **Karar (ayrılmış dönem 2024-07 → 2026-11, bir kez), işe yarar (hepsi):** net ortalama > 0; tasarımla birlikte net t ≥ 2; tabanda fark > 0 ve t ≥ 1; DD ≤ %33,9; hiçbir olay sermayenin %5'inden fazlasını
  götürmüyor. Değilse **Kaldı**.
- **Ölçütün gücü (net std %23 varsayımı; yalnız ortalama ve t şartları):** tasarım eşiği 1,3, çünkü 68 olayda t ≥ 2 istemek Upbit kadar güçlü bir etkiyi bile çoğu zaman elerdi.

  | Gerçek net etki | Tasarımı geçer | İkisini de geçer |
  |---|---|---|
  | 0 | %10 | %1,6 |
  | +%2,1 (Upbit'in yarısı) | %29 | %12 |
  | +%4,2 (Upbit kadar) | %58 | %44 |
  | +%9,0 (Upbit tasarım dönemi) | %97 | %97 |

- **Denetim:** `sim125.py` EXP-123'ün ayrılmış dönemini birebir verdi (91 olay, net +%4,17, t 1,72, en kötü −%2,64; `gecmis124.json` ile fark yok).
- **Zayıflıklar:** olay duyuru değil açılış; fiyat açılışa kadar düşmeye başlamış olabilir. Oynaklık ve hacim penceresi duyurudan sonraki saatleri de içerebilir (boyu küçültür, geleceğe bakmaz).
  Bithumb'dan kaldırılmış coinler API'de yok: Upbit'te listelenen 212 coinin ~%7'si bugün Bithumb'da görünmüyor (bir kısmı ad değişikliği).
- **Beklenti:** düşük - orta. Yarım boyda katkı Upbit'te +%0,016 / gündü.
- **Dosyalar (sha256, ilk 12):** ana klasörde `data/experiments/EXP-125_bithumb/`: sim125.py 59b5085ad0ee, olay125.py b95e7035aef2, olay125.json 7b3aeaba9339, ham/ilkmum.json b628ba4a2a40.
- **Tasarım (2021-01 → 2024-06, 68 olay, 63 gün; net = maliyet ve fonlama sonrası):**

  | E, P | Net ort. (medyan) | Net t | İsabet | 2021-01 → 2023-06 | 2023-07 → 2024-06 | Taban fark (t) |
  |---|---|---|---|---|---|---|
  | 1 saat, 3 gün | +%0,83 (+1,9) | 0,90 | %60 | +1,6 | +0,1 | +0,003 (1,2) |
  | **1 saat, 7 gün (karar ayarı)** | **+%0,45 (+2,3)** | **0,76** | %62 | +1,6 | **−0,7** | +0,003 (0,7) |
  | 1 saat, 14 gün | +%1,05 (+3,3) | 0,73 | %62 | +1,0 | +1,1 | +0,003 (0,7) |
  | 24 saat, 3 gün | +%0,79 (+1,4) | 0,71 | %65 | +1,1 | +0,5 | +0,002 (0,9) |
  | 24 saat, 7 gün | +%0,27 (+2,7) | 0,35 | %60 | +0,6 | −0,1 | +0,001 (0,3) |
  | 24 saat, 14 gün | +%1,03 (+2,5) | 0,73 | %59 | +0,7 | +1,4 | +0,002 (0,4) |

- **Karar:** **Kaldı.** Net t eşiği ve "iki alt dönemde de artı" şartı tutmadı. Ayrılmış dönem açılmadı.
- **Neden (tasarım olayları ve daha önce görülmüş Upbit olayları):** girişten önceki 24 saatte coinin endekse göre sıçraması Bithumb'da medyan +%2,6, Upbit'te tasarımda +%19,7, ayrılmış dönemde +%24,1.
  Kazanç sıçramayla artıyor (sıra korelasyonu Upbit tasarımında +0,36, ayrılmışta +0,17, Bithumb'da +0,14). Yalnız sıçrayanları almak Bithumb'da yetmiyor: +%5 üstünde 26 olay, net ~+%1,1;
  +%10 üstünde 15 olay, net ~−%0,1; +%20 üstünde yalnız 5 olay var. Bu yüzden ek kuruluş denenmedi.
- **Ders:** etkinin kaynağı "Kore borsasına listelenmek" değil, listelemenin yarattığı ani sıçrama. Bu sonuç Upbit kuralını ne doğruluyor ne çürütüyor (Bithumb'da tetikleyici zayıf); EXP-124 değişmeden sürüyor.

### EXP-126 · Yeni listelenen vadeliyi endekse karşı short (v2'nin kör noktası)

- **Durum:** Kaldı (ayrılmış dönemde 4 şarttan 1'i tuttu). Ön kayıt 2026-12-24, 3e240b6; tasarım sonucu ve seçim 425f31d. Ön kayda kadar bu kuralın hiçbir getirisine bakılmadı.
- **Neden:** v2 45 günden, kilit short'u 35 günden genç coine girmiyor; tabanda bu coinlere dokunan bir kaynak yok. EXP-026'da yeni vadeliler eski coinlerden 30 günde +%8,2 (2020-07 → 2023-05) ve +%7,1
  (2023-06 → 2024-05) daha kötü gitti ama kural düz short olduğu için yükselişlerde zarar yazdı ve kaldı. Orada önerilen korumalı hal hiç sınanmadı.
- **Olaylar (`olay126.py`):** ilk mumu 2021-01'den sonra olan kripto USDT vadeliler, delist edilenler dahil (582). Ad değişikliği / kontrat yenilemesi (G, RENDER, POL, KAIA, S, A, FORM, D, SKY, MANTRA, NOM, VIC,
  DODOX, 1000LUNC, 1000BTTC) ve endeks ürünleri dışarıda. Tasarım 2021-01 → 2024-06 (~215), ayrılmış 2024-07 → 2026-11 (~370). İlk 24 saatin hacmi 1 olay dışında hepsinde 2 milyon USDT üstünde.
- **Tarih denetimi:** EXP-026 listesiyle ortak 199 olayda aynı gün; Binance `onboardDate` ile farklar yenilenmiş kontratlardan (ICP, LIT, CVX ...; bizde ilk listeleme).
- **Kural (`sim126.py`):** ilk mumdan E saat sonra coin vadelisi short, aynı tutarda endeks (EXP-108) long; P gün sonra, veri biterken ya da saat kapanışında short'un endekse göre zararı **%40'ı** aşınca
  (EXP-026'nın sınırı) çıkış, coin bacağına 50 bps ek kayma. Boy sabit **%2** (30 günlük oynaklık henüz yok; tek saatte 3 katlık sıçrama sermayenin %4,2'si), toplam brüt en çok 1. Maliyet bacak başına
  10 bps, fonlama dahil. Son 24 saat hacmi 2 milyon USDT altındaysa alınmaz.
- **Ayarlar (6):** E 24 / 72 saat x P 14 / 30 / 44 gün. Boy ve zarar sınırı taranmaz.
- **Ölçü NET.** Olaylar aynı anda üst üste bindiği için (ayrılmış dönemde ort. 13, en çok 34) olay t'si yanıltır; karar kaynağın **günlük getirisinin** Newey-West t'siyle.
- **Tasarımı (2021-01 → 2024-06) geçme şartı (hepsi):** kaynak günlük t ≥ 2; olay net ortalaması 2021, 2022 → 2023-06 ve 2023-07 → 2024-06'nın üçünde de > 0; tabanda aynı oynaklıkta fark > 0 ve t ≥ 1;
  6 ayarın en az 4'ünde net ortalama > 0; tek olay ≤ sermayenin %5'i. Birden çoksa kaynak t'si en yüksek ayar. Geçmezse tanıdan doğan en çok 2 ek kuruluş, sayılarak ve aynı şartla; olmazsa ayrılmış dönem açılmaz.
- **Karar (ayrılmış dönem 2024-07 → 2026-11, tek ayar, bir kez), işe yarar (hepsi):** kaynak net günlük getirisi > 0 ve t ≥ 1,5; tabanda fark > 0 ve t ≥ 1; DD ≤ %33,9; tek olay ≤ sermayenin %5'i. Değilse **Kaldı**.
- **Bilinenler (sızıntı):** tasarım döneminde göreli etkinin yönü EXP-026'dan biliniyor, yani tasarımı geçmek zayıf kanıt. Ayrılmış dönemdeki listelemeler olay olarak hiç incelenmedi, ama ipucunun kendisi
  2023-06 → 2026-06'yı kapsayan bir çalışmadan (EXP-013) çıktı ve 2024 - 2025'te yeni coinlerin zayıf gittiği genel olarak biliniyor.
- **Denetim:** aynı olay ve boyda donmuş `sim123.py` ile saatlik seri aynı (30 olay, fark < 1e-19); çıkıştan sonraki ve girişten önceki veri değişince sonuç değişmiyor; zarar sınırı yapay sıçramada çalışıyor.
- **Zayıflıklar:** yeni coinlerin betası 1'den yüksek olabilir; bire bir koruma yükselişte eksik kalır. İlk günlerde makas geniş, 10 bps iyimser olabilir. Yeni vadelilerde short fonlama ödeyebilir (ölçünün içinde).
- **Beklenti:** orta.
- **Dosyalar (sha256, ilk 12):** ana klasörde `data/experiments/EXP-126_yeni/`: sim126.py 26c70d301d1c, olay126.py 36d77e9df520, olay126.json db262061ccbc.
- **Tasarım (2021-01 → 2024-06, 211 olay; net = maliyet ve fonlama sonrası):**

  | E, P | Net ort. (medyan) | İsabet | 2021 / 2022 → 2023-06 / 2023-07 → 2024-06 | Sınırda kapanan | Kaynak Sh (t) | Taban fark (t) |
  |---|---|---|---|---|---|---|
  | 24 saat, 14 gün | +%3,0 (+11,6) | %65 | +6,5 / +2,9 / +1,0 | 45 | 0,70 (1,39) | +0,009 (1,2) |
  | **24 saat, 30 gün** | **+%5,8 (+15,5)** | %65 | +12,1 / +2,3 / +4,6 | 58 | **1,08 (2,07)** | +0,015 (1,6) |
  | 24 saat, 44 gün | +%5,9 (+14,6) | %62 | +14,7 / +4,0 / +2,2 | 66 | 0,93 (1,76) | +0,016 (1,5) |
  | 72 saat, 14 gün | +%1,8 (+11,2) | %66 | +2,5 / +4,5 / −0,3 | 43 | 0,46 (0,86) | +0,005 (0,7) |
  | 72 saat, 30 gün | +%3,4 (+13,1) | %62 | +8,3 / +2,8 / +0,9 | 59 | 0,64 (1,14) | +0,008 (0,8) |
  | 72 saat, 44 gün | +%4,1 (+13,1) | %61 | +11,2 / +4,2 / +0,1 | 66 | 0,68 (1,20) | +0,011 (1,0) |

  Yalnız 24 saat / 30 gün bütün şartları tuttu, t eşiğini kıl payı (2,07). En kötü olay −%1,5 (CYBER). Taban DD 21,0 → 23,1. Ayrılmış döneme bu ayarla gidiliyor (sonuç görülmeden yazıldı).
- **Veri düzeltmesi (ayrılmış dönem açılmadan önce):** bütünlük denetimi tasarımda iki kusur buldu: ICP, TLM, BNX'in olay dönemindeki fonlaması arşivde yok; FLOW, IMX, GMT, BNX'te 1 - 3 günlük boşluk
  pozisyonu erken kapatıyordu. Yöntem etkisi görülmeden seçildi: üç olay çıkarıldı, 72 saate kadar boşlukta pozisyon açık tutuldu. Yeniden ölçüm: aynı ayar geçti (208 olay, net +%6,0, kaynak t 2,15,
  taban farkı +0,014, t 1,5), diğer 5 ayar yine geçmedi (t 0,95 - 1,84). Ayrılmış dönemde kusur yoktu. Betiğin yeni özeti: sim126.py e27278d3b06a.
- **Ayrılmış dönem (2024-07 → 2026-11, 24 saat / 30 gün, bir kez):** 370 olay, 139'u (%38) zarar sınırında kapandı (tasarımda %27).

  | Şart | Ölçülen | Sonuç |
  |---|---|---|
  | Kaynak > 0 ve t ≥ 1,5 | +%0,004 / gün, t 0,31 (Sh 0,18, kaynak DD %25,4) | **tutmadı** |
  | Tabanda fark > 0 ve t ≥ 1 | −0,011 (t −0,5) | **tutmadı** |
  | DD ≤ %33,9 | %34,4 | **tutmadı** |
  | Tek olay ≤ sermayenin %5'i | −%2,2 (PLAY) | tuttu |

  Olay net ortalaması +%0,9 (medyan +%11,3, isabet %57). Dönem içinde: 2024-07 → 2025-04 +%6,9; 2025-05 → 2026-01 −%2,8; 2026-02 → 2026-11 −%6,3.
- **Karar:** **Kaldı.** Ayrılmış dönem bu kaynak için görüldü; ayar değiştirilip yeniden denenmeyecek.
- **Ders:** (1) çoğu yeni coin hâlâ düşüyor (medyan +%11) ama küçük bir kısmı katlanıyor ve kazancı siliyor; 2025'ten beri bu kuyruk büyüdü. (2) Tasarımı 6 ayardan yalnız birinin ve kıl payı geçmesi
  zayıf bir işaretti. (3) Ayrılmış dönem öncesi bütünlük denetimi tasarım için de yapılmalı (fonlaması eksik olaylar).
- **Kalan dosyalar:** `EXP-126_yeni/` içinde betikler, olay listesi ve deneme kaydı; indirilen dosya adları ve `exchangeInfo` silindi.

### EXP-127 · Zincir üstü verilerle haftalık uzun-kısa (CoinMetrics)

- **Durum:** Kaldı (geliştirmede; seçim ve ayrılmış dönem açılmadı). Ön kayıt 2026-12-24, e793f03; o ana kadar hiçbir sinyalin getirisine bakılmadı.
- **Neden:** EXP-123 - 126 olay kaynaklarının tutsa bile küçük kaldığını gösterdi. Zincir üstü kullanım tabandaki hiçbir kaynakta yok; akademik çalışmalar (ağ büyümesi, adres / değer oranı) kesitsel getiriyle
  ilişki bildiriyor. Kullanıcı 2026-12-24'te indirmeyi onayladı.
- **Veri:** CoinMetrics'in ücretsiz (community) API'si, günlük, 2020-06 → 2026-11, 10,7 MB inen. Ölçüler: AdrActCnt, TxCnt, TxTfrCnt, AdrBalCnt, SplyCur, IssTotNtv, CapMVRVCur, CapMrktCurUSD.
  Vadelisi olan 60 coin; kendi zinciri başka olup yalnız Ethereum kopyası izlenenler (VET, ZIL, QTUM, ICX) ve sabit coin / altın dışarıda. Piyasa değeri tahmini ve spot hacim alanları indirilmedi.
- **Gecikme:** canlı üretilen günlerde veri gün bitiminden medyan 0,7 - 3 saat sonra tamamlanmış. Pazartesi 00:00 UTC kararında **cumartesiye kadar** olan veri kullanılır (en az 24 saat pay).
- **Kural (`sim127.py`):** her pazartesi; uygun coin en az 35 gün fiyat, 30 günlük hacim ≥ 2 milyon USDT / gün, sinyali hesaplanabilen (haftada ort. 37 - 47). Üst üçte bir long, alt üçte bir short; coin boyu
  0,005 / 30 günlük oynaklık (en çok 0,1), bacak toplamı en çok 0,5; net fark endeksle kapatılır. Maliyet 10 bps, fonlama dahil.
- **Sinyaller (7; yüksek = long):**
  1. adres büyümesi: log(son 30 günün aktif adresi / önceki 90 gün)
  2. transfer büyümesi: aynısı transfer sayısıyla
  3. sahip büyümesi: bakiyeli adresin 30 günlük log değişimi
  4. ucuzluk: log(aktif adres / piyasa değeri), son 30 gün eksi son 365 günün ortalaması
  5. düşük MVRV: −MVRV
  6. düşük arz artışı: −arzın 90 günlük log değişimi
  7. ağ büyümesi: 1, 2, 3'ün sıra ortalaması
- **Geliştirmeyi (2021-01 → 2023-06) geçme şartı (hepsi):** kaynak günlük getirisi > 0 ve Newey-West t ≥ 2; iki yarıda da > 0; tabanda aynı oynaklıkta fark > 0 ve t ≥ 1. Birden çoksa t'si en yüksek sinyal.
  Tanıdan doğan en çok 2 ek kuruluş, sayılarak ve aynı şartla.
- **Seçim (2023-07 → 2024-06, tek sinyal):** kaynak > 0 ve tabanda fark > 0. Değilse ayrılmış dönem açılmaz.
- **Karar (ayrılmış dönem 2024-07 → 2026-11, bir kez), işe yarar (hepsi):** kaynak > 0 ve t ≥ 1; tabanda fark > 0 ve t ≥ 1; DD ≤ %33,9. Değilse **Kaldı**.
- **Yanlış geçme payı:** etkisiz 7 sinyalden en az birinin geliştirmede t ≥ 2 alma olasılığı ~%10 - 15; bu yüzden tek başına geliştirme sonucu kanıt sayılmaz.
- **Denetim:** pazar ve sonrası bozulunca 7 sinyalin hepsi aynı, cumartesi bozulunca değişiyor; dönem sonrası veri seriyi değiştirmiyor; coinler endeksin kendisi olunca getiri tam 0.
- **Zayıflıklar:** seriler bugünkü hali; CoinMetrics geçmişi düzeltmiş olabilir. Coinler CoinMetrics'in izlemeyi seçtikleri, çoğu eski ve büyük; 2023 sonrası yeni coin neredeyse yok. Adres sayısı zincirler arasında
  karşılaştırılamaz (bu yüzden değişim ölçüleri). DOT, XTZ, BSV, GAS, NEO serileri dönem içinde bitiyor.
- **Beklenti:** düşük (EXP-097, 109, 110, 111: fiyat dışı yavaş veriler tabana katkı vermedi).
- **Dosyalar (sha256, ilk 12):** ana klasörde `data/experiments/EXP-127_zincir/`: sim127.py 2a23a1712c5f, ham/gunluk.csv.gz b689a28c28d2.
- **Geliştirme (2021-01 → 2023-06, 130 hafta, ort. 38 - 43 coin):**

  | Sinyal | Kaynak günde | Sh | t | İki yarı Sh | Taban fark (t) | 1 haftalık sıra korelasyonu (t) | Fiyattan arındırılmış (t) |
  |---|---|---|---|---|---|---|---|
  | adres büyümesi | +%0,051 | 0,98 | 1,61 | 1,0 / 1,1 | −0,047 (−1,4) | +0,015 (1,0) | +0,017 (1,2) |
  | transfer büyümesi | +%0,028 | 0,58 | 0,97 | 0,5 / 0,8 | −0,056 (−1,7) | +0,013 (0,8) | +0,018 (1,3) |
  | sahip büyümesi | −%0,027 | −0,24 | −0,36 | −0,5 / 0,5 | −0,066 (−1,4) | +0,002 (0,1) | +0,007 (0,5) |
  | ucuzluk (adres / değer) | +%0,046 | 0,80 | 1,42 | 0,8 / 1,1 | −0,033 (−0,9) | +0,037 (2,0) | +0,015 (1,0) |
  | düşük MVRV | +%0,035 | 0,66 | 1,09 | 0,8 / 0,5 | +0,031 (0,8) | +0,024 (1,3) | +0,013 (0,9) |
  | düşük arz artışı | +%0,009 | 0,25 | 0,43 | 0,7 / −0,7 | −0,049 (−1,4) | −0,004 (−0,3) | −0,009 (−0,7) |
  | ağ büyümesi (bileşik) | +%0,021 | 0,47 | 0,77 | 0,5 / 0,5 | −0,044 (−1,3) | +0,013 (0,8) | +0,015 (1,1) |
  | **ek 1:** ucuzluk, 4 haftaya yayılmış | +%0,028 | 0,52 | 0,95 | 0,4 / 0,9 | −0,044 (−1,2) | | |
  | **ek 2:** değer (ucuzluk + düşük MVRV) | +%0,075 | 1,19 | 1,95 | 1,3 / 1,3 | +0,023 (0,6) | | |

- **Karar:** **Kaldı.** Hiçbir kuruluş t ≥ 2 şartını tutmadı; en yakını (ek 2) taban farkı şartında da kaldı (t 0,6, eşik 1). 9 denemenin en iyisinin t 1,95 olması şansla da beklenir; eşik gevşetilmedi.
- **Tanı:** sinyaller son 1 / 7 / 30 gün getirisi, oynaklık ve hacimden arındırılınca sıra korelasyonu en çok +0,018 (t 1,3): zincir üstü kullanım fiyatın zaten taşıdığından fazlasını az söylüyor.
- **Ders:** fiyat dışı yavaş veri sınıfı (konum, kilit / arz, protokol geliri, sabit coin arzı, zincir üstü kullanım) beşinci kez tabana katkı vermedi. Sharpe'ı 1 civarında bir kaynak, Sharpe'ı 5,6 olan
  tabana doğru boyda bile günde ~+%0,02 ekler. Bu sınıfta yeni arama önerilmiyor.
- **Dosyalar:** `sim127.py`, `ek127.py`, `indir127.py` ve deneme kaydı duruyor; indirilen veri silindi (45 saniyede yeniden iner).

### EXP-128 · Taban sistem küçük hesapta da çalışır mı (en küçük emir ve adım kuralları)

- **Durum:** Uygulanabilir (en küçük emir ve adım açısından). Ön kayıt 2026-12-24, 14ac8b0, ölçümden önce.
- **Neden:** EXP-098 ve EXP-099 en küçük emir tutarını modellemedi. v2 günde ~117 emir veriyor, ortanca emir sermayenin ~%1'i; kilit short'unun koruması 80 coinlik endeks. Küçük hesapta bunların bir kısmı
  yapılamaz. Kullanıcı 2026-12-24'te ölçümü onayladı. Yeni sinyal ya da ayar aranmıyor.
- **Dönem:** 2024-07 → 2026-11. Bu dönemin getirisi biliniyor; ölçülen şey getiri değil, **aynı dönemde sınırsız hesaba göre fark**.
- **Borsa kuralları (Binance `exchangeInfo`, 2026-12-24):** 517 USDT vadelinin 511'inde en küçük emir 5 USDT; BTC 50; ETH, BCH, LTC, ETC, LINK 20. Adımın USDT karşılığı medyan 0,02, %95'inde ≤ 0,6;
  BTC ~48, QNT 12, AAVE 9. Emir sınırı dakikada 1200. Pozisyon azaltan emirde en küçük tutar aranmaz (reduceOnly).
- **Benzetim (`sim128.py`):** tek hesap, **net hedef** = v2 (%42) + kilit short'u + korumasının endeks payı (ayın ilk 80 coini, eşit). 4 saatte bir karar, bant 0,005, maliyet 3,76 bps (EXP-098'de ölçülen D240
  ortalaması, bütün hesaplarda aynı), fonlama dahil. Hesap büyüklüğü sabit sayılır (kâr çekiliyor). Artıran emir en küçük tutarın altındaysa: yarısı ve üstü en küçük tutara yuvarlanır, altı yapılmaz.
- **Dip merdiveni:** dakikalık veri silindiği için olaylar saatlik mumdan vekille (dibi piyasadan 6 / 8 / 10 / 12 σ aşağı inen ilk 80 coin); konabilen ağırlık payı kaynağın bilinen saatlik getirisiyle çarpılır.
- **Hesaplar:** 250 (bilgi), 500, 1.000, 5.000, 25.000 USDT. Duyarlılık: adım bugünkü fiyatla; hiç yuvarlama yapmadan.
- **Ölçüt:** bir hesap büyüklüğü **yeterli** sayılır: günlük getiri sınırsız hesabın (aynı benzetim) ≥ %90'ı ve en büyük düşüş ondan en çok 3 puan kötü. Yeterli olan en küçük hesap yazılır.
  Sınırsız hesap, ayrı ayrı hesaplanan tabandan (+%0,539) belirgin farklıysa bu fark da ayrıca yazılır.
- **Ölçülmeyenler:** emrin kendi etkisi (25.000 USDT'de ihmal edilir), kısmi dolum, kesinti, ADL, teminat ve likidasyon. Kapanmış coinlerin kuralı bilinmiyor (5 USDT ve 1 USDT adım varsayıldı); eski
  dönemde kurallar farklı olabilir.
- **Beklenti:** 1.000 USDT ve üstünde kayıp küçük, 500'de belirgin.
- **Dosyalar (sha256, ilk 12):** ana klasörde `data/experiments/EXP-128_hesap/`: sim128.py eac616963dbf, kural128.json 35aeb4998c25.
- **Sonuç (2024-07 → 2026-11; dip kaynağı dahil):**

  | Hesap (USDT) | Günlük | Sınırsıza oranı | Fark t | DD | Günde emir | Yapılamayan emir (tutar) | Dip ağırlığından konabilen |
  |---|---|---|---|---|---|---|---|
  | 250 | +%0,506 | %93 | −3,1 | %35,2 | 95 | %49 (%35) | %100 (yuvarlayarak) |
  | 500 | +%0,548 | %101 | +0,5 | %35,0 | 111 | %14 (%13) | %100 |
  | 1.000 | +%0,546 | %100 | 0,0 | %34,7 | 108 | %8 (%6) | %100 |
  | 5.000 | +%0,546 | %100 | +0,5 | %35,7 | 109 | %1 (%0,3) | %100 |
  | 25.000 | +%0,546 | %100 | +0,8 | %35,7 | 108 | %0 | %100 |
  | sınırsız (referans) | +%0,545 | | | %35,7 | 108 | | |

  Bugünkü fiyatla adım: 250'de %95, 500'de %102. Hiç yuvarlama yapmadan: 250'de %90, 500'de %96 (t −2,5), 1.000'de %99.
- **Karar:** ölçüte göre denenen en küçük hesap (250) bile yeterli. Ama 250'deki kayıp gerçek (t −3,1) ve sonuç sınırsız hesaptan yılda %8 oynaklıkla sapıyor; **500 ve üstünde kayıp ayırt edilemiyor**,
  1.000 ve üstünde sapma yılda ~%2 ve altı.
- **Tek net hesapta düşüş:** v2 ile kilit tek hedefte birleşince DD %35,7 (ayrı ayrı toplamda %33,9); getiri aynı. Canlı beklenti için %35,7 esas alınmalı. Üç kilit coini (ACX, CARV, PLUME) panelde yok, alınmadı.
- **Brüt:** v2 + kilit ortalama 3,2 kat, en çok 4,4 kat; dip merdiveni bunun üstüne en çok 1 kat ekler.
- **Denetim:** kural yokken motor ile fark 0; C çok büyükken < 1e-9; coin coin yazılmış ayrı döngüyle ilk 90 günde 250 ve 500 USDT'de fark < 1e-14. Yeniden kurulan v2 tabanla 0,97 korelasyonlu (tabanda
  maliyet emir emir, burada ortalama). Ön kayıttan sonra tek düzeltme: benzetimin başı 180 günlük ısınmadan sonraya hizalandı (sonuç görülmeden; sim128.py cb94383bc0e1).
- **Sınırlar:** vekil dip olayı 5.560, gerçek dolum 1.845: vekil daha gevşek, ama pay bütün hesaplarda ~%100 olduğu için sonucu değiştirmez. Teminat, likidasyon, ADL ve kesinti ölçülmedi.
- **Kalan dosyalar:** `EXP-128_hesap/` içinde betikler, `kural128.json`, `sonuc128.json`, `v2_128.npz` (v2'nin 2024-07 → 2026-11 ağırlıkları, yeniden kurma 13 dakika). 1,6 GB'lık panel silindi (`v2128.py panel`, 8 saniye).

### EXP-129 · Çöküş günlerinde likidasyon payı ve güvenli pozisyon büyüklüğü

- **Durum:** Ölçüt geçti, ama ölçüt yalnız likidasyona baktığı için yetersizdi. Ön kayıt 2026-12-24, 9e3a54d, ölçümden önce.
- **Neden:** EXP-128 emir kurallarının engel olmadığını gösterdi, ama teminat ve likidasyon hiç ölçülmedi. Sistem ortalama 3,2 kat, en çok 4,4 kat pozisyon taşıyor, dip merdiveni 1 kata kadar ekliyor.
  2025-10-10'da birleşik hesap dakikalar içinde ~%40 eksiye düşmüştü. Kullanıcı 2026-12-24'te ölçümü onayladı. Yeni sinyal aranmıyor.
- **Günler (yalnız saatlik veriden, dakikalık sonuca bakmadan, 2021-01 → 2026-11):** çekirdeğin (v2 + kilit) gün içi en kötü 12 günü; piyasanın en sert saatlik düştüğü 10 gün; en sert yükseldiği 4 gün;
  dip kaynağının en kötü 6 günü. Birleşimi alınır.
- **Veri:** o günün ve önceki günün dakikalık son fiyat ve **işaret fiyatı** mumları (data.binance.vision, günlük dosyalar).
- **Benzetim (`oyna129.py`):** pencere önceki günün başından. Çekirdek 4 saatte bir hedefe çekilir. Dip emirleri donmuş EXP-099 kodundan (`port99.py`, `derin.dll`), büyüklükleri dolum anındaki sermayeye göre.
  Teminat işaret fiyatıyla, çapraz marjin, coin başına net pozisyon. Her dakikada üç an: kapanış, bütün coinler dipte, bütün coinler tepede.
- **Likidasyon:** sermaye, brüt pozisyonun %5'ine inerse (sıkı); %2,5 bilgi. Coin başına gerçek bakım oranları API anahtarı istediği için alınmadı.
- **Senaryolar:** normal; **ADL** (piyasa ortancası 60 dakikada ±%15 oynayınca kârlı yöndeki çekirdek pozisyonları zorla kapatılır, sonraki karara kadar açılmaz); **gecikme** (çekirdek emirleri 4 saat geç);
  **kesinti** (aynı andan sonra 60 dakika piyasa emri gönderilemez); **hepsi birden**.
- **Büyüklükler (çekirdek x, dip x):** 1/1, 0,75/0,75, 0,5/0,5, 0,33/0,33, 0,25/0,25; ayrıca 1/0,5, 1/0 ve 0,5/1.
- **Ölçüt:** bir büyüklük **güvenli** sayılır: normal senaryoda bütün günlerde sermaye / brüt ≥ %10 (sıkı likidasyon sınırının iki katı) ve dört baskı senaryosunun hiçbirinde likidasyon (%5) yok.
  Güvenli olanlardan 2024-07 → 2026-11 günlük getirisi en yüksek olan önerilir. Hiçbiri güvenli değilse bu yazılır.
- **Doğrulama (ölçümden önce yapıldı; yalnız bilinen sayılar):** dip kaynağının dakika serisi donmuş kodla aynı. 2025-10-10'da v2 + dip, eski emir büyüklüğü varsayımıyla: en kötü −%41,9 (eski kayıt −%40), gün
  sonu −%2,1 (eski −%1,7). **EXP-099 metnine düzeltme:** o gün 21:20'de dip bacağının açık zararı %48 değil **%56,6**.
- **Bilinenler (sızıntı):** 2025-10-10, 2026-06-28 ve 2026-09-09'da v2 + dip'in gün içi yolu. Teminat oranlarına bakılmadı.
- **Ölçülmeyenler:** likidasyonun fiyatı daha da itmesi, sigorta fonu, emir defterinin boşalması, coin başına bakım oranı ve kaldıraç sınırı, hesabın başka teminatı.
- **Beklenti:** 1/1 baskı senaryolarında kalmaz; 0,5 dolayı güvenli çıkar.
- **Dosyalar (sha256, ilk 12):** `data/experiments/EXP-129_likit/`: ort129.py e90f50f04520, gun129.py d3f728c224aa, indir129.py d053b1e4676a, oyna129.py 6906991ebd10.
- **Sonuç (26 gün; büyüklük = çekirdek / dip):**

  | Büyüklük | Günlük (2024-07 → 2026-11) | DD | En düşük sermaye / brüt, normal | Gün içi en kötü, normal | ADL | Hepsi birden |
  |---|---|---|---|---|---|---|
  | 1 / 1 | +%0,545 | %35,7 | 0,21 | −%34 | −%79 | −%89 (oran 0,09) |
  | 1 / 0,5 | +%0,492 | %33,2 | 0,23 | −%14 | −%50 | −%61 |
  | 1 / 0 | +%0,437 | %35,6 | 0,23 | −%11 | −%26 | −%32 |
  | 0,75 / 0,75 | +%0,414 | %27,9 | 0,28 | −%25 | −%59 | −%67 |
  | 0,5 / 0,5 | +%0,281 | %19,3 | 0,43 | −%17 | −%40 | −%45 |
  | 0,5 / 1 | +%0,334 | %22,4 | 0,34 | −%46 | −%68 | −%73 |
  | 0,33 / 0,33 | +%0,187 | %13,0 | 0,66 | −%11 | −%26 | −%30 |
  | 0,25 / 0,25 | +%0,143 | %10,0 | 0,87 | −%8 | −%20 | −%23 |

- **Karar (ön kayıtlı ölçütle):** bütün büyüklükler güvenli, en yüksek getirili olan 1 / 1. **Hiçbir büyüklükte, hiçbir senaryoda likidasyon yok** (%5 sınırıyla da). Beklentim tersiydi.
- **Ölçüt neden yetersizdi:** likidasyon olmaması, kaybın taşınabilir olduğu anlamına gelmiyor. 1 / 1'de baskı altında hesap bir an için %11'e iniyor; bakım oranı %9 olsaydı likidasyon olurdu.
- **Risk tek güne ve tek kaynağa bağlı (sonuç görüldükten sonraki gözlem):** ADL'de −%40'tan kötü anların neredeyse hepsi 2025-10-10 ve dip merdiveni. O gün 21:21'de elle: çekirdeğin long bacağı −%39, short bacağı
  +%65, dip −%60. Hesabı ayakta tutan short kârı; hiç sayılmasa kayıp ~%100. **Dip merdivenini yarıya indirmek her şeyi dörtte bir küçültmekten hem daha az getiri götürüyor (−0,053'e karşı −0,131 puan / gün) hem
  baskıda daha iyi (−%50'ye karşı −%59).** 1 / 0,5 hedefin (%0,5) hemen altında.
- **Denetim:** çekirdek, ayrı saatlik motorla gün içi farkı medyan 0,12, en çok 0,51 puan. 2025-10-10 21:21 elle −%34,8, benzetim −%33,5. Baskı eşiği %10 iken 1 / 1'de ADL −%81, hepsi −%91 (oran 0,07);
  %20 iken −%70 ve −%82 (0,14); yine likidasyon yok. Kuralın seçmediği 9 ek çöküş günü (Haziran ve Kasım 2022, Ağustos 2024, Eylül ve Aralık 2025, Ocak ve Ağustos 2026) daha hafif: en düşük oran 0,21, ADL en kötü −%13.
  2021-05-19'da 11 coinin işaret fiyatı arşivde yok, son fiyat kullanıldı.
- **Sınırlar:** tek bir 2025-10-10 var; daha sert bir gün daha kötü sonuç verir. Coin başına bakım oranı bilinmiyor. Likidasyonun fiyatı itmesi ve emir defterinin boşalması modellenmedi.
- **Kalan dosyalar:** `EXP-129_likit/` içinde betikler, `gunler129.json`, `sonuc129.json`, `getiri129.json`, `v2_129.npz` (v2'nin 2021-01 → 2024-06 ağırlıkları). Panel ve dakikalık veri silindi (8 saniye ve ~2,5 dakikada yeniden kurulur).

### EXP-130 · Yarım dip merdiveni, ileriye dönük ikinci satır

- **Durum:** İleriye dönük testte (ön kayıt 2026-12-24; ölçüm başlangıcı 2026-12-20, o tarihten sonraki hiçbir sonuç okunmadı).
- **Neden:** EXP-129'da çöküş riskinin dip merdiveninde toplandığı ve onu yarıya indirmenin az getiri götürüp baskı altındaki kaybı −%79'dan −%50'ye çektiği görüldü. Bu gözlem sonuç görüldükten
  sonra yapıldı, bu yüzden yalnız ileri veriyle sınanır. Kullanıcı 2026-12-24'te onayladı. Gerçek emir gönderilmez.
- **Kural (`ileri130.py`):** v2 %42 + **0,5 x** dip merdiveni + kilit short'u. Yeni benzetim yok: donmuş EXP-099 ve EXP-108 çıktılarının günlük serileri okunur. Tam dipli satır (EXP-108 birleşiği) değişmez.
- **Aylık okuma (EXP-108'in `ileri108.py` adımından sonra, hep 2026-12-20'den):** `py -3.13 data/experiments/EXP-130_yarimdip/ileri130.py 2026-12-20 2027-01-01` (bir saniye).
- **Karar (2027 Temmuz başında, 2026-12-20 → 2027-06-30, EXP-095 / 098 / 099 / 108 ile birlikte):** yarım dip tercih edilir, eğer
  - günlük getiri farkı (yarım − tam) ≥ −0,08 puan, ve
  - günlük düşüşü tam diplininkinden en çok 1 puan kötü.
  İkisinden biri tutmazsa tam dip kalır. Tam dipli satır kendi ölçütünü geçemezse yarım dipli de önerilmez. Yarım dipin %0,5 hedefine ulaşıp ulaşmadığı ayrıca yazılır.
- **Geçmişte (2024-07 → 2026-11, ayrı ayrı toplanan kaynaklar):** yarım dip +%0,487, tam dip +%0,540; günlük kapanışla düşüş ikisinde de ~%31. 193 günlük pencerelerde fark −0,095 ile −0,017 puan, ortanca −0,040.
  Kazanç olağan günlerde görünmez: yalnız çöküş anındaki kaybı küçültür.
- **Sınır:** altı ayda 2025-10-10 gibi bir gün gelmezse yarım dipin asıl yararı sınanmamış olur; bu durumda karar yalnız "bedeli kabul edilebilir mi" sorusunu yanıtlar ve böyle yazılır.
- **Denetim:** günlük hesap ile saatlik kesin hesap ortalamada aynı (fark günde 0,0007 puan, tek günde en çok 0,24). Önceki adımların çıktısı yoksa betik durur.
- **Donmuş dosya (sha256, ilk 12):** ileri130.py a7c03e86d494.

### EXP-131 · v2'nin karar saatini bölmek

- **Durum:** Kaldı (geliştirmede; ön kayıt 2026-12-25, 295a802; 00:00 dışındaki hiçbir karar saati ölçülmeden yazıldı)
- **Neden:** kullanıcı 2026-12-25'te strateji aramaya devam dedi. v2'nin model bacağının yarısı her gün tek anda (00:00 UTC) karar veriyor. O anın gürültüsü bütün güne yazılıyor. EXP-094'ün 524 ölçümünde
  karar saati hiç değiştirilmedi. Yeni sinyal gerekmiyor: aynı tarifin farklı saatlerdeki sürümleri birbirinden az farklıysa ortalamaları aynı getiriyi daha az oynaklıkla verir.
- **Hipotez:** günlük bacağı eş paylı 3 ya da 6 karar saatine bölmek v2'nin getirisini korur, oynaklığını düşürür.
- **Kural:** günlük modelin tarifi (özellikler, 5 ufuk / 4 tohum, 3 ayda bir eğitim, sepet, yumuşatma 0,4) aynen; yalnız karar ızgarası φ saat kayar ve her φ kendi örnekleriyle ayrı eğitilir. Günlük bacak = φ
  sepetlerinin ortalaması. 8 saatlik bacak, trend, oynaklık hedefi (%42), sınırlar aynen.
  - **K3:** φ 0, 8, 16. **K6:** φ 0, 4, 8, 12, 16, 20. Başka ayar yok.
- **Ölçü (EXP-121 / 122 ile aynı):** tabanda (v2 %42 + dip + kilit) aynı oynaklıkta günlük fark (yeni v2 − donmuş v2, ikisi de 7 bps) ve t.
  - **Geliştirme (2021-01 → 2023-06):** fark > 0, t ≥ 2, DD en çok 1 puan kötü. İkisi de geçerse t'si büyük olan. Geçen yoksa **Kaldı**.
  - **Seçim (2023-07 → 2024-06, bir kez):** fark > 0, DD en çok 1 puan kötü.
  - **Ayrılmış dönem (2024-07 → 2026-11, bir kez), işe yarar:** fark > 0, t ≥ 1, aynı oynaklıkta DD ≤ %33,9. O zaman ileriye dönük satır eklenir.
- **Yalnız bilgi:** her φ'nin tek başına Sharpe'ı (tek saat seçimi yapılmayacak) ve φ sepetlerinin getiri ilişkisi.
- **Bilinenler (sızıntı):** v2'nin bütün dönem sonuçları biliniyor. 8 saatlik bacak zaten 0, 8, 16'da karar verdiği için çeşitlendirmenin bir kısmı alınmış durumda. EXP-098'de 4 saatlik kararla 4 - 24 saat
  ufuklu model geliştirmede kazanıp seçimde kaybetti; orada ufuk da kısaydı, burada değil.
- **Beklenti:** orta; fark küçük (+0,02 - 0,04) olabilir.
- **Sonuç (geliştirme):** φ 0 yolu donmuş v2 ağırlıklarıyla aynı (denetim).

  | Kuruluş | v2 gün (7 bps) | Sharpe | DD | Devir | Tabanda fark (t) | Taban DD |
  |---|---|---|---|---|---|---|
  | Donmuş (00:00) | +%0,565 | 5,16 | %22,7 | 1,80 | | %16,1 |
  | K3 (0, 8, 16) | +%0,568 | 5,23 | %19,0 | 1,74 | +0,006 (0,5) | %15,0 |
  | K6 (4 saatte bir) | +%0,564 | 5,18 | %18,5 | 1,67 | −0,006 (−0,4) | %15,0 |

  - Tek sepet Sharpe'ları φ 0, 4, 8, 12, 16, 20: 5,12 / 4,71 / 4,93 / 4,17 / 4,94 / 5,00. **00:00 en iyisi; ortalama 4,81.** v2'nin geçmiş rakamlarında karar saatinden gelen küçük bir şans payı var.
  - Saatler arası günlük getiri ilişkisi 0,80 - 0,87, ama hepsi 8 saatlik bacakla da 0,84 - 0,89 ilişkili: çeşitlendirmenin payı zaten alınmış.
- **Karar:** **Kaldı** (t ≥ 2 yok); seçim ve ayrılmış dönem açılmadı. Düşüş 1 puan iyileşiyor ama bu ön kayıtta ölçüt değildi.

### EXP-132 · Ani sıçramada alış (dakikalık)

- **Durum:** Kaldı (geliştirmede 48 ayarın hepsi eksi; ön kayıt 2026-12-25, 295a802; aşağıdaki sızıntı dışında sıçramada alış hiçbir dönemde ölçülmedi)
- **Neden:** EXP-099'un geliştirme taramasında (120 ayar) sıçramada **satış**, k 1 - 4 aralığının neredeyse her ayarında işlem başına net 6 - 41 bps kaybetti; komisyonu (4 - 9 bps) aşan kayıp, piyasadan bağımsız
  sıçramaların sürdüğünü düşündürüyor. Ters yön, sıçrarken alış, denenmedi. Ayrıca EXP-094'ün teşhisinde v2'nin en büyük kayıplarının bir kısmı short tuttuğu coinin birden fırlamasıydı (LAB, DEXE, TAC): bu kaynak
  tam o anlarda long olur.
- **Hipotez:** coin piyasadan bağımsız olarak dakikalar içinde sert yükselince hareket kısa süre aynı yönde sürer; piyasa emriyle alış maliyetin üstünde kazandırır ve v2'nin short kayıplarıyla ters yönde çalışır.
- **Kural:** sapma d = coinin piyasadan (o ayın ilk 80 coininin ortancası) arındırılmış dakikalık log getirisinin üstel ortalaması (yarı ömür τ), EXP-099'daki tanım. σ = son 7 günün saatlik oynaklığı.
  - Giriş: d, t dakikasının kapanışında k σ'yı **yukarı keserse** t + 1'in kapanışında piyasa emriyle alış (7 bps; bir dakika gecikme payı içeride). Coin başına tek pozisyon.
  - Çıkış: H dakika sonra kapanışta piyasa emriyle (7 bps). Ay sonunda açık pozisyon kapanır. Fonlama gerçek anlarında maliyet olarak düşülür.
- **Portföy:** EXP-099'un ağırlığı: min(0,05 x %1 / σ, 0,1); toplam brüt en çok 1x (sığmayan emir yapılmaz).
- **Denenecekler (geliştirme, hepsi kayda):** τ 15, 60, 240; k 2, 3, 4, 6; H 15, 60, 240, 720 (48 ayar). Sonra hata incelemesinden en çok 8 ek kuruluş.
- **Aday seçimi (geliştirme):** tek başına Sharpe ≥ 1,5, beş yarıyılın en az dördü artı, tabanda aynı oynaklıkta fark > 0 ve t ≥ 2, komşu ayarların çoğu aynı yönde. Birden çok ise t'si en büyük olan. Yoksa **Kaldı**.
  - Aday ayrıca bir dakika daha geç girişte ve işlem başına 10 bps ek kaymada artı kalmalı.
- **Seçim (bir kez):** tek başına Sharpe ≥ 1, fark > 0, 10 bps ek kaymayla toplam > 0.
- **Ayrılmış dönem (bir kez; dakikalık veri o zaman indirilir), işe yarar:** fark > 0 ve t ≥ 2, 10 bps ek kaymayla kaynağın toplamı > 0, taban DD'si aynı oynaklıkta ≤ %33,9. O zaman ileriye dönük satır eklenir. Değilse **Kaldı**.
- **Bilinenler (sızıntı):** EXP-099 taramasındaki satış tarafı sonuçları (yalnız geliştirme). EXP-101: çöküşten sonra alış geliştirme ve seçimde kazanıp ayrılmış dönemde sıfırlandı; dakikalık kenarlar sönebiliyor.
- **Beklenti:** düşük - orta. Satışın kaybı, limit emrin yalnız fiyat geçince dolmasından da geliyor olabilir; o pay piyasa emriyle alışta kazanca dönmez.
- **Sonuç (geliştirme, 48 ayar):** hepsi eksi; işlem başına −10 ile −38 bps, tabanda aynı oynaklıkta fark −0,05 ile −1,07. Maliyet 14 bps olduğuna göre maliyetsiz kazanç sıfır. Benzetim düz döngüyle olay
  olay aynı (649 olay).
- **Hata incelemesi:**
  - Fiyatı donmuş coinler (kaldırılan kontratlar, σ ≈ 0) piyasa düşerken "sıçramış" sayılıyordu; τ 15, k 6'da 8.442 olayın yalnız 999'u gerçek. Süzgeç: σ ≥ %0,2, tetik dakikasında hacim, coinin kendisi yükselmiş.
  - Temiz olaylarda maliyetsiz ham getiri (bir dakika sonra giriş, güne göre kümeli t):

    | τ, k | Olay | 60 dk | 240 dk | 720 dk |
    |---|---|---|---|---|
    | 15, 2 | 31.973 | −1 | −4 | −5 |
    | 15, 4 | 3.867 | −18 | −28 | −47 |
    | 15, 6 | 999 | −62 | −107 | −131 |
    | 15, 8 | 383 | −103 | −178 | −217 |
    | 60, 6 | 4.501 | −27 | −49 | −61 |
    | 60, 8 | 1.530 | −53 | −98 | −94 |

    Arındırılmış getiride t: τ 15, k 6 → 60 dk −3,1, 240 dk −3,3; k 8 → −2,3, −2,9. (720 dakikalık arındırılmış değerler kullanılmadı: dakikalık ortancaların toplamı aşağı kayıyor.)
  - EXP-099'daki satış kaybı, limit emrin yalnız fiyat geçince dolmasından geliyormuş; devam hareketi değilmiş.
- **Karar:** **Kaldı**; ek kuruluş yapılmadı (maliyetsiz kazanç sıfırken çıkış ya da süzgeç ayarı kurtarmaz), seçim ve ayrılmış dönem açılmadı.
- **Ders:** sıçramanın boyu önemli: 2 - 4 σ gürültü, 6 σ üstü sönüyor.

### EXP-133 · Aşırı sıçramadan sonra short (dakikalık)

- **Durum:** Kaldı (seçimde; ön kayıt 2026-12-25, 0624145; portföy, Sharpe, tabana katkı hiçbir dönemde hesaplanmadan yazıldı)
- **Neden:** EXP-132'nin hata incelemesi, dakikalar içinde 6 σ'dan çok sıçrayan coinin sonraki 1 - 12 saatte geri verdiğini gösterdi. Bu, EXP-132 hipotezinin tersi ve geliştirme verisine bakılarak bulundu;
  geliştirmedeki sonuç bu yüzden kanıt değil. İlk tarafsız ölçüm seçim dönemi.
- **Hipotez:** aşırı sıçramayı kovalayan alıcı tükenir; bir dakika bekleyip piyasa emriyle short giren maliyetin belirgin üstünde kazanır.
- **Önceki denemelerden farkı:** EXP-024'ün short'u 4 saatlik mum ve günlerce tutuştu. EXP-099 / 100'ün short'u sıçramanın içinde bekleyen limitti, en çok k 6 ve 60 dakikaydı. Burada giriş sıçrama dakikası bittikten sonra, boy 6 - 10 σ.
- **Kural:** EXP-132'nin sapması d, temiz olay süzgeciyle. d, k σ'yı t kapanışında yukarı keserse t + 1 kapanışında short (7 bps), H dakika sonra kapanışta çıkış (7 bps). Fonlama gerçek anlarında. Stop yok.
- **Portföy:** EXP-132 ile aynı (min(0,05 x %1 / σ, 0,1), brüt ≤ 1x).
- **Denenecekler (geliştirme):** τ 15, 60; k 6, 8, 10; H 60, 240, 720 (18 ayar). Sonra en çok 6 ek kuruluş.
- **Aday seçimi, seçim ve ayrılmış dönem şartları:** EXP-132'dekilerin aynısı (geliştirme: Sharpe ≥ 1,5, beş yarıyılın dördü artı, fark t ≥ 2, komşular aynı yönde; bir dakika geç giriş ve 10 bps ek kayma artı.
  Seçim: Sharpe ≥ 1, fark > 0, 10 bps kaymayla > 0. Ayrılmış: fark > 0, t ≥ 2, 10 bps kaymayla > 0, DD ≤ %33,9).
- **Risk:** short'ta kayıp sınırsız; tek bir coin çıkıştan önce birkaç kat yükselebilir (EXP-119'da ALPACA). Raporda en kötü işlem ayrıca yazılır.
- **Beklenti:** düşük - orta. EXP-101'in aynı ölçekteki kenarı ayrılmış dönemde sıfırlandı.
- **Geliştirme (18 ayar + 6 ek kuruluş; dönem hipotezi doğuran dönem olduğu için kanıt değil):** k 8 ve 10'daki 12 ayarın hepsi artı; k 6 zayıf.

  | Ayar | İşlem | Net bps | Kazanma | Gün | Sharpe | DD | Yarıyıllar (%/gün) | Tabanda fark (t) |
  |---|---|---|---|---|---|---|---|---|
  | **τ 15, k 8, H 240 (aday)** | 258 | +195 | 0,69 | +%0,029 | 2,74 | %2,5 | +0,010 +0,028 +0,008 +0,070 +0,029 | +0,034 (5,1) |
  | τ 15, k 6, H 240 | 633 | +48 | 0,62 | +%0,017 | 0,97 | %7,3 | −0,005 +0,017 −0,003 +0,078 −0,003 | +0,053 (4,3) |
  | τ 15, k 10, H 240 | 131 | +244 | 0,72 | +%0,019 | 2,48 | %1,7 | hepsi artı | +0,018 (3,6) |
  | τ 60, k 10, H 240 | 339 | +142 | 0,66 | +%0,027 | 2,42 | %3,4 | hepsi artı | +0,024 (3,4) |
  | Ek: boy x2 / x3 | 258 | +195 | 0,69 | +%0,057 / +0,085 | 2,74 | %4,9 / 7,4 | hepsi artı | +0,063 (4,7) / +0,087 (4,3) |
  | Ek: stop %15 / %30 | 258 | +123 / +174 | 0,67 / 0,69 | +%0,018 / +0,026 | 1,73 / 2,31 | %3,5 / 3,1 | - | +0,020 (3,1) / +0,032 (4,6) |
  | Ek: H 480; τ 5 + 15 + 60 birleşik | 257; 708 | +231; +67 | 0,72; 0,63 | +%0,034; +0,026 | 2,71; 1,74 | %3,4; 4,9 | - | +0,030 (3,7); +0,032 (3,3) |

  - Dayanıklılık (aday): 1 dakika daha geç +195, 5 dakika daha geç +166 bps; işlem başına 10 bps ek kayma +%0,028, 60 bps +%0,020 / gün.
  - Yığılma yok: 119 coin, 187 gün; en iyi 10 işlem kazancın %34'ü, en iyi 5 gün %22'si. 2021 / 2022 / 2023H1: +242 / +300 / +137 bps (ağırlıksız). En kötü işlem −%37. Fonlamanın payı −5 bps.
- **Aday (seçim dönemi açılmadan önce sabitlendi):** kural gereği t'si en büyük olan: **τ 15, k 8, H 240, stop yok, w = min(0,05 x %1 / σ, 0,1), brüt ≤ 1x.** Boy x2 ve %30 stop yalnız bilgi satırı.
  Dosyalar (sha256, ilk 12): sic132.py f4bf54e3d75a, s133.py 6e0fc4903400.
- **Seçim (2023-07 → 2024-06, bir kez): kaldı.** 120 işlem, kazanma 0,72, ağırlıklı ortalama −19 bps; −%0,005 / gün, Sharpe −0,10, DD %11,0, tabanda fark 0,000 (t 0,0). Bilgi: %30 stop'lu +35 bps, Sharpe 0,40; boy x2 fark −0,045.
  - Zararın neredeyse tamamı 2023-07-13'teki iki işlem: XRP −%62, XLM −%53 (XRP davasında mahkeme kararı). 12 ayın 10'u artı.
- **Hata incelemesi (geliştirme ve seçim birlikte; τ 15 ve 60, k 8, eşit ağırlık, net bps):**

  | Grup | Geliştirme τ 15 / 60 | Seçim τ 15 / 60 |
  |---|---|---|
  | Hacimde ilk 10 coin | +348 / +217 | −33 / −150 |
  | Hacim sırası 40 - 80 | +262 / +59 | +40 / +46 |
  | **σ < %0,6 (sakin coin)** | **+39 / −1** | **−246 / −155** |
  | σ %0,6 - 1 | +219 / +70 | +367 / +143 |
  | σ > %1,5 | +542 / +153 | +692 (4 işlem) / +280 |

  - Büyük / küçük ayrımı iki dönemde tutmuyor. Tutan tek ayrım coinin sakinliği: sakin coinde 8 σ, %5'ten küçük bir hareket; geri verecek yer az ve sıçrama çoğu kez haber. 1 / σ ağırlığı en büyük payı tam bunlara veriyor.
- **Karar:** **Kaldı**; ayrılmış dönem bu kurala açılmadı.
- **Ders:** kazanma oranı %72 olan bir short bile iki olayla sıfırlanabiliyor (EXP-119'un deseni). Dosya: sec133.py 57bdeead4018.

### EXP-134 · Aşırı sıçramadan sonra short, hatası düzeltilmiş tek kural

- **Durum:** Kaldı, kapatıldı (ayrılmış dönemde; ön kayıt 2026-12-25, 7555f44; bu kuruluşun portföyü hiçbir dönemde hesaplanmadan, 2024-07 sonrası dakikalık veri indirilmeden yazıldı)
- **Neden:** EXP-133'ün hatası belli ve iki dönemde de aynı yerde. Kullanıcının isteği hatayı bulup önleyerek yeniden denemek.
- **Kural (tek kuruluş, ayar taraması yok):** EXP-133 adayı (τ 15, k 8, H 240, bir dakika gecikmeli piyasa emri, 7 + 7 bps) ve üç değişiklik:
  1. **σ ≥ %0,6** (saatlik, 7 gün): sakin coin yok.
  2. **w = min(0,1 x %1 / σ, 0,1):** coin başına en çok sermayenin %10'u; σ < %1 için pay artmaz.
  3. **Zarar sınırı:** dakika kapanışı girişin %30 üstüne çıkarsa o kapanıştan 10 bps ek kaymayla çıkış. Getiri için değil, sınırsız kaybı kesmek için (EXP-133'te getiriyi az düşürmüştü).
- **Tasarım denetimi (geliştirme ve seçim; ikisi de artık görülmüş, kanıt değil):** iki dönemde de Sharpe ≥ 1,5, fark > 0, 10 bps ek kayma ve 1 dakika gecikmeyle artı. Tutmazsa **Kaldı**, ayrılmış dönem açılmaz.
- **Ayrılmış dönem (2024-07-01 → 2026-11-30, tek atış):** **işe yarar**, eğer tabanda aynı oynaklıkta fark > 0 ve t ≥ 2, 10 bps ek kaymayla kaynak artı, taban DD'si aynı oynaklıkta ≤ %33,9. Değilse **Kaldı** ve
  sıçrama sonrası short bir daha geçmiş veride denenmez.
- **Geçerse:** gerçek işlemlerle (aggTrades, en az 100 giriş) doğrulama: ortalama işlem benzetimin en az yarısı. Sonra ileriye dönük satır.
- **Bilinenler (sızıntı):** ayrılmış dönem için sıçrama ölçümü hiç yapılmadı. Ama o dönemde short'ları vuran büyük sıçramalar olduğu biliniyor (EXP-094: LAB, DEXE, TAC; EXP-119: ALPACA).
- **Beklenti:** düşük - orta. Dosya (sha256, ilk 12): s134.py c498971eb006.
- **Tasarım denetimi: geçti.** Geliştirme 226 işlem, +212 bps, +%0,043 / gün, Sharpe 2,25, fark +0,054 (t 4,2), beş yarıyıl artı. Seçim 72 işlem, +233 bps, kazanma 0,78, +%0,042, Sharpe 2,45, fark +0,025 (t 1,5).
  10 bps kayma ve 1 dakika gecikmeyle ikisi de artı.
- **Ayrılmış dönem (2024-07 → 2026-11, bir kez): kaldı.** 196 işlem, kazanma 0,62, ağırlıklı ortalama −119 bps; −%0,024 / gün, Sharpe −0,46, kaynak DD %27, tabanda fark −0,047 (t −1,7). 1 dakika geç −161 bps; stopsuz −101 bps.
  - **2025-10-10:** 15 işlem, ortalama −%17,6; çöküşün dibinden dönen coinler "aşırı sıçrama" sayıldı ve kural geri dönüşe karşı short açtı (en kötü gün −%20,6). Yani en kötü anı dip merdiveninin kazandığı anla aynı.
  - O gün dışındaki 181 işlem: ağırlıklı +18 bps, ortanca +398, eşit ağırlıklı +177. Kenar kaymaya dayanacak kadar kalın değil. En kötü 12 işlemin 8'i o günün dışında ve hepsi %30 stop'a takılmış.
- **Karar:** **Kaldı.** Ön kayıt gereği sıçrama sonrası short geçmiş veride bir daha denenmeyecek. aggTrades doğrulamasına gerek kalmadı.
- **Dersler:**
  - Geliştirme ve seçimde Sharpe > 2 olan üçüncü dakikalık kaynak da (EXP-101, 133 / 134) 2024 sonrasında söndü. Ayakta kalan tek dakikalık kaynak dip merdiveni.
  - Piyasadan arındırılmış sapma, çöküşten dönüşü "sıçrama" sayıyor; bu ölçüyle short açan her kural çöküş gününde ters tarafta kalır.
- **Dosyalar:** ana klasörde `data/experiments/EXP-132_sicrama/` (EXP-132, 133, 134'ün kodu ve deneme kayıtları).

### EXP-135 · v2'nin limit emirlerini daha derine koymak

- **Durum:** Kaldı (ayrılmış dönemde eşiğin altında; ön kayıt 2026-12-25, cfe531f; 0,25 σ'dan derin hiçbir limit hiçbir dönemde ölçülmeden yazıldı)
- **Neden:** EXP-133 / 134 gibi yeni kenarlar 2024 sonrasında sönüyor; EXP-098'in maliyet kazancı ise ayrılmış dönemde de tuttu. O deney yalnız iki derinlik denedi: limit fiyatın kendisinde (S240) ve 0,25 σ
  ötesinde (D240). Maliyet geliştirme / seçim / ayrılmış: 5,8 / 5,1 / 5,4 → 2,7 / 1,5 / 3,8 bps. Eğrinin devamı bilinmiyor. v2'nin ufku 24 - 72 saat olduğu için 4 saat beklemenin sinyal bedeli küçük.
  v2 günde sermayenin ~2 katı işlem yapıyor: her 1 bps ~%0,02 / gün.
- **Hipotez:** 0,25 σ'dan derin ya da zamanla yaklaşan limit, saatlik gürültünün daha büyük kısmını toplar ve maliyeti D240'ın altına indirir.
- **Kural:** EXP-098'in dolum kuralı aynen (limit ancak fiyat geçince dolar, 2 bps; 240. dakikada kalan piyasa emriyle, 7 bps; verisi olmayan emir 12 bps; donmuş `dolum98.py` yalnız okunur). v2'nin %42'lik kararları aynen
  (EXP-128 / 129'da kaydedilen ağırlıklar).
  - **D50, D75, D100, D150:** tek limit, 0,5 / 0,75 / 1 / 1,5 σ ötede (σ saatlik).
  - **M2:** yarısı 0,25, yarısı 0,75 σ. **M3:** üçte birer 0,25 / 0,5 / 1 σ.
  - **A50, A100:** limit 0,5 / 1 σ'dan başlar, 240 dakikada doğrusal olarak ilk fiyata yaklaşır; her dakika son fiyattan kötü konmaz (hep maker).
  - Denetim: D25 aynı kodda donmuş D240'ı birebir vermeli.
- **Ölçü:** D240'a göre (a) tutar ağırlıklı maliyet farkı, aylara göre kümeli t; (b) tabanda (v2 %42 + dip + kilit) aynı oynaklıkta günlük fark ve t.
  - **Geliştirme (2021-01 → 2023-06):** (a) < 0 ve t ≤ −2, (b) > 0 ve t ≥ 2. Birden çoksa (b) t'si en büyük olan. Yoksa **Kaldı**.
  - **Seçim (bir kez):** (a) < 0, (b) > 0.
  - **Ayrılmış dönem (bir kez), işe yarar:** (a) < 0 ve t ≤ −2, (b) > 0, taban DD'si aynı oynaklıkta ≤ %33,9. O zaman gerçek işlemlerle doğrulanır ve ileriye dönük satır eklenir; donmuş D240 satırı değişmez.
- **Bilinenler (sızıntı):** P, S, T, D60, D240, B240'ın bütün dönemlerdeki maliyeti. D240'ın S240'a üstünlüğü ayrılmış dönemde t −1,5'e inmişti.
- **Beklenti:** orta. Derin limit dolmadığında fiyat ters yöne gitmiştir; kazancın bir kısmını bu yer.
- **Geliştirme (2021-01 → 2023-06):** D25 donmuş D240 ile birebir aynı (denetim). Kayıtlı ağırlıklarla kurulan v2 + D240, tabandaki v2 ile 0,990 ilişkili.

  | Yöntem | Maliyet (bps) | D240'a fark (t) | Ucuz ay | v2 gün / Sharpe | Tabanda fark (t) | Taban DD |
  |---|---|---|---|---|---|---|
  | P (piyasa) | 8,23 | +5,23 (5,5) | 6/30 | +%0,543 / 4,95 | −0,087 (−5,1) | %19,8 |
  | D240 (0,25 σ) | 3,00 | | | +%0,636 / 5,69 | | %16,1 |
  | D50 | 0,73 | −2,28 (−3,4) | 19/30 | +%0,676 / 5,98 | +0,034 (3,0) | %15,8 |
  | D75 | 0,64 | −2,37 (−2,6) | 21/30 | +%0,677 / 5,99 | +0,050 (2,9) | %15,7 |
  | D100 | 1,35 | −1,66 (−1,6) | 21/30 | +%0,663 / 5,91 | +0,044 (2,1) | %14,5 |
  | D150 | 4,49 | +1,49 (1,3) | 16/30 | +%0,607 / 5,41 | −0,017 (−0,8) | %15,0 |
  | **M2 (yarı 0,25 + yarı 0,75; aday)** | 1,82 | −1,18 (−2,6) | 21/30 | +%0,657 / 5,89 | **+0,029 (3,4)** | %16,0 |
  | M3 (üçte bir 0,25 / 0,5 / 1) | 1,69 | −1,31 (−2,4) | 20/30 | +%0,659 / 5,91 | +0,031 (3,1) | %15,6 |
  | A50 / A100 (yaklaşan) | 1,34 / 1,93 | −1,66 (−2,7) / −1,08 (−1,1) | 19 / 19 | +%0,665 / +%0,653 | +0,025 (2,3) / +0,037 (1,9) | %16,2 |

  - Derinlik eğrisi düzgün: 0 σ 5,8 → 0,25 σ 3,0 → 0,5 σ 0,7 → 0,75 σ 0,6 → 1 σ 1,4 → 1,5 σ 4,5 bps.
- **Aday (seçim dönemi açılmadan önce sabitlendi):** kural gereği portföy t'si en büyük olan **M2**. Seçim ve ayrılmış dönemde yalnız M2 ölçülür. Dosya (sha256, ilk 12): d135.py 34969ed2149d.
- **Seçim (2023-07 → 2024-06, bir kez): geçti.** Maliyet 1,52 → 0,71 bps (−0,81, t −1,5; 12 ayın 8'i ucuz); v2 +%0,581 → +%0,596; tabanda fark +0,020 (t 2,2), DD %21,0 → %20,7.
- **Ayrılmış dönem (2024-07 → 2026-11, bir kez): kaldı.** Maliyet 3,85 → 3,49 bps (−0,36, t −0,9; 29 ayın 17'si ucuz); v2 +%0,383 → +%0,388; tabanda fark +0,006 (t 0,9), DD %33,9 → %32,8. Şart t ≤ −2 idi.
  - Denetim: aynı kod v2 + D240'ın bilinen ayrılmış dönem sonucunu (+%0,383, Sharpe 3,42) aynen verdi.
- **Karar:** **Kaldı.** Yön üç dönemde de aynı, ama ayrılmış dönemdeki büyüklük rastlantıdan ayrılmıyor. D240'ın S240'a üstünlüğünde görülen sönme burada da var. Donmuş D240 satırı değişmez.
- **Ders:** derin limitin kazancı saatlik gürültünün geri dönmesinden geliyor ve o geri dönüş 2024 sonrasında zayıf. Maliyette kalan pay küçük.

### EXP-136 · Hızlı sinyalle emir zamanlaması

- **Durum:** Kaldı (geliştirmede; ön kayıt 2026-12-25, c22c510; 4 saatlik karar ızgarasında 4 ve 8 saat ufuklu modelin emir zamanlamasına etkisi hiç ölçülmeden yazıldı)
- **Neden:** bu turda sabit kurallı üç kaynak (EXP-133, 134, 135) 2024 sonrasında söndü; 3 ayda bir yeniden eğitilen v2 ise ayakta. EXP-098'in 3. aşamasında hızlı model (4 - 24 saat) sepete katılınca devri artırdı
  ve seçimde kaybetti. Hızlı bir sinyali ek işlem maliyeti ödemeden kullanmanın bilinen yolu onu sepete koymak değil, zaten yapılacak emirlerin zamanını seçmek.
- **Hipotez:** v2'nin emri, hızlı modelin önümüzdeki 4 - 8 saat için ters yönü öngördüğü coinde bekletilirse (alışta düşüş, satışta yükseliş bekleniyorsa) daha iyi fiyattan yapılır.
- **Model:** v2'nin 54 özelliği ve ağacı (600 ağaç, derinlik 6) aynen; karar ızgarası 4 saat, hedef 4 ve 8 saat ilerisi, 2 tohum, 3 ayda bir yeniden eğitim. z = iki ufkun kesitte ölçeklenmiş ortalaması.
- **Kurallar (v2'nin %42'lik kararları aynen; "ters" = yön x z < −θ):**
  - **B0, B50, B100:** θ 0 / 0,5 / 1: ters emir o 4 saatte yapılmaz, sonraki kararda yeniden değerlendirilir. Hedefi 0 olan (çıkılacak) coinin emri hiç bekletilmez. Diğer emirler D240.
  - **C1:** ters (θ 0,5) emir 0,75 σ derine, gerisi 0,25 σ'ya. **C2:** ters 1 σ, nötr 0,5 σ, uygun yön 0,25 σ.
- **Ölçü:** D240'lı donmuş v2'ye göre, tabanda (v2 %42 + dip + kilit) aynı oynaklıkta günlük fark ve t.
  - **Birinci adım (geliştirme):** z'nin sonraki 4 saatlik kesit getirisiyle sıra korelasyonu; iki yarıda artı ve t ≥ 3 değilse **Kaldı**.
  - **Geliştirme (2021-01 → 2023-06):** fark > 0, t ≥ 2, DD en çok 1 puan kötü; B grubunda komşu θ aynı yönde. Birden çoksa t'si en büyük. Yoksa **Kaldı**.
  - **Seçim (bir kez):** fark > 0, DD en çok 1 puan kötü.
  - **Ayrılmış dönem (bir kez), işe yarar:** fark > 0, t ≥ 2, aynı oynaklıkta DD ≤ %33,9.
- **Bilinenler (sızıntı):** EXP-098: hızlı model sepette seçimi geçmedi; B240 (dolmayan emri hiç yapmama) D240'tan kötüydü, yani bekletmenin bedeli var. EXP-135'in sonuçları.
- **Beklenti:** orta. Kaba hesap: 4 saatlik sıra korelasyonu 0,04 ve oynaklık %2 ise emir başına ~3 bps, günde ~%0,05.
- **Birinci adım: geçti.** z'nin sonraki 4 saatlik getiriyle IC'si +0,082 (t 33,9; yarılar +0,089 / +0,075), 8 saatte +0,081 (t 30,2).
- **Geliştirme (2021-01 → 2023-06), D240'lı v2'ye göre:**

  | Kural | v2 gün | Maliyet (bps) | Tabanda fark (t) | Sinyal ters çevrilince | Sinyal karıştırılınca (4 tohum) |
  |---|---|---|---|---|---|
  | B0 / B50 / B100 (beklet) | +%0,696 / 0,654 / 0,652 | 5,1 / 3,7 / 3,7 | +0,034 (1,5) / −0,002 / +0,001 | | |
  | C1 | +%0,648 | 2,35 | +0,008 (2,0) | +0,024 (2,6) | +0,012 ile +0,018 |
  | C2 | +%0,664 | 1,39 | +0,025 (3,1) | +0,032 (2,3) | +0,026 ile +0,031 |

  - C2 ön kayıttaki eşiği sayıca geçti. Seçim açılmadan önce ön kayıtta olmayan bir denetim eklendi: sinyali ters çevirmek ve kesitte karıştırmak. İkisi de aynı ya da daha büyük kazanç veriyor;
    demek ki kazanç sinyalden değil, limitin ortalamada derinleşmesinden geliyor. O etki EXP-135'te ayrılmış dönemde kaldı.
  - **Neden işe yaramıyor:** D240 sinyali zaten topluyor. Belirgin ters yöndeki emirlerde (tutarın %6'sı) D240 maliyeti −4,2 bps, belirgin uygun yöndekilerde (%28) +8,3 bps. Bekletmenin kurtarabileceği en çok ~1 bps.
- **Karar:** **Kaldı** (hipotez çürüdü); seçim ve ayrılmış dönem açılmadı. Sayısal eşiği geçtiği hâlde kapatmak daha sıkı yönde bir sapmadır.
- **Ders:** bir sinyalin faydasını ölçerken karşılaştırma yalnız sinyalsiz temel değil, **aynı kuralın karıştırılmış sinyalle çalışan eşi** olmalı.
- **Dosyalar:** ana klasörde `data/experiments/EXP-136_zaman/` (kod ve deneme kaydı).

### EXP-137 · v2'nin ağaçlarına başka sınıftan bir model katmak

- **Durum:** Kaldı (birinci adımda; ön kayıt 2026-12-25, 47bd6a2; ağaç dışı hiçbir model bu özelliklerle hiçbir dönemde eğitilmeden yazıldı)
- **Neden:** 2024 sonrasında ayakta kalan tek büyük kenar yeniden eğitilen v2. Bugüne kadar v2'ye özellik (EXP-096, 097, 110, 111, 122), karar saati (131), sepet (121) ve ufuk (098) eklendi; model sınıfı hiç değişmedi.
  Farklı sınıftan modellerin hataları kısmen bağımsızdır; ortalamaları gürültüyü tohum artırmaktan daha çok azaltır.
- **Hipotez:** aynı 54 özellik ve aynı hedeflerle eğitilen başka sınıf bir modelin tahmini, ağaçlarla ortalandığında sıralamayı ve getiriyi iyileştirir.
- **Modeller (ayarlar getiriye bakılmadan sabit):**
  - **R:** ridge; özellikler birim sapmaya ölçekli, ceza 0,01 x örnek sayısı.
  - **N:** sinir ağı 54 - 64 - 32 - 4 (ReLU, %20 dropout), dört ufku (24, 36, 48, 72 saat) birlikte öğrenir; AdamW 0,002 (kosinüsle sıfıra iner), ağırlık cezası 0,05, yığın 2.048, 10 tur, 8 tohum.
  - İki karar ızgarası (günlük ve 8 saat), v2'nin yeniden eğitim takvimi (3 ay), hedefi ve evreni aynen; eğitim yalnız hedefi 72 saat önce tamamlanmış örneklerle.
- **Birleşim:** kesitte ölçeklenmiş ağaç tahmini x (1 − p) + yeni model x p; p ∈ {¼, ½}; sepet, trend bacağı ve %42 hedef aynen. Dört aday: R¼, R½, N¼, N½.
- **Birinci adım (geliştirme, günlük ızgara, 48 saat):** p = ½ ortalamanın IC'si ağacın IC'sinden büyük; eşli fark t ≥ 3 ve iki yarıda artı. Geçmeyen model düşer; ikisi de geçmezse **Kaldı**.
- **Ölçü:** v2'nin 7 bps'lik getirisindeki değişim tabana eklenir; aynı oynaklıkta günlük fark ve t (EXP-131 ile aynı).
  - **Geliştirme (2021-01 → 2023-06):** fark > 0, t ≥ 2, DD en çok 1 puan kötü, aynı modelin öteki p'si aynı yönde. Birden çoksa t'si en büyük.
  - **Denetim (aday çıkarsa):** aynı ağırlıkta, farklı tohumlu ikinci bir ağaç takımı katmak. Kazancı adayınkine eşitse hipotez çürür (tohum artırmak yeter).
  - **Seçim (bir kez):** fark > 0, DD en çok 1 puan kötü. **Ayrılmış dönem (bir kez), işe yarar:** fark > 0, t ≥ 2, aynı oynaklıkta DD ≤ %33,9.
- **Beklenti:** düşük - orta. Ağaç, sıraya çevrilmiş 54 özellikteki bilginin çoğunu almış olabilir.
- **Birinci adım (geliştirme, 910 gün, 48 saat): kaldı.**

  | Model | Tek başına IC (t) | Ağaçla ilişki | p ¼: IC farkı (t) | p ½: IC farkı (t) |
  |---|---|---|---|---|
  | v2'nin ağacı | +0,0650 (10,4) | | | |
  | R (ridge) | +0,0227 (3,1) | 0,57 | −0,0068 (−4,0) | −0,0175 (−5,5) |
  | N (ağ, 8 tohum) | +0,0296 (3,9) | 0,71 | −0,0056 (−4,0) | −0,0145 (−4,9) |

- **Karar:** **Kaldı**; portföy hiç hesaplanmadı.
- **Hata incelemesi (geliştirme, günlük ızgara, tek ufuk 48 saat, 2 tohum):** ağaçla öteki modeller arasındaki farkın büyüklüğü sızıntı şüphesi uyandırdı; iki açıklama birlikte sınandı.

  | Model | IC (t) | Yarılar | v2 ağacıyla ilişki |
  |---|---|---|---|
  | Ağaç, derinlik 6 | +0,058 (9,5) | +0,062 / +0,054 | 0,95 |
  | Aynı ağaç, eğitim ile tahmin arasında **30 gün** boşluk | +0,058 (10,2) | +0,062 / +0,055 | 0,92 |
  | Aynı ağaç, 90 gün boşluk | +0,053 (8,7) | +0,060 / +0,047 | 0,86 |
  | Ağaç, derinlik 1 / 2 / 3 | +0,034 / +0,047 / +0,052 | | 0,76 / 0,89 / 0,93 |
  | Ridge, 16 dilime bölünmüş özellikler (toplamsal) | +0,025 (4,9) | +0,020 / +0,030 | 0,62 |
  | Ağ 64 - 32, yığın 512, 15 tur (~12 kat adım) | +0,048 (7,5) | +0,049 / +0,046 | 0,78 |
  | Ağ 256 - 64, yığın 512, 10 tur (~8 kat adım) | +0,051 (8,8) | +0,052 / +0,049 | 0,79 |

  - **v2'nin ağacında sızıntı izi yok:** 30 günlük boşluk sıralamayı değiştirmiyor, 90 günde beklenen hafif sönme var.
  - Bilginin yarısı özelliklerin **etkileşiminde**: derinlik 1 → 6 IC'yi 0,034'ten 0,058'e çıkarıyor. Toplamsal modeller bu yüzden zayıf.
  - Ön kayıttaki ağ yetersiz eğitilmiş: günlük ızgarada tur başına ~25, toplam ~250 adım. Yapay sınamada da etkileşimin yalnız bir kısmını öğrenmişti.
- **Dosyalar:** ana klasörde `data/experiments/EXP-137_model/` (EXP-137 ve 138'in kodu; eğitim verisi ve tahminler silindi, ~6 dakikada yeniden üretilir).

### EXP-138 · Yeterince eğitilmiş sinir ağını v2'nin ağaçlarıyla ortalamak

- **Durum:** Kaldı, kapatıldı (birinci adımda; ön kayıt 2026-12-25, eddf286; bu ağın portföy getirisi hiçbir dönemde, IC'si seçim ve ayrılmış dönemde hesaplanmadan yazıldı)
- **Neden:** EXP-137'nin hata incelemesi: ağ yeterince eğitilince tek başına IC +0,05'e çıkıyor ve ağaçla ilişkisi 0,79'da kalıyor. İlişki 1'den bu kadar uzakken ortalama almak gürültüyü azaltabilir.
- **Model (G):** 54 - 256 - 64 - 4, ReLU, %20 dropout, AdamW 0,002 (kosinüs), ağırlık cezası 0,05, yığın 512, 10 tur, 8 tohum; dört ufuk birlikte. İki ızgara, takvim, hedef, evren EXP-137 ile aynı.
- **Adaylar:** G¼ ve G½ (ağaç tahminiyle ağırlıklı ortalama). Başka ayar denenmez.
- **Birinci adım:** p ½ ortalamanın IC'si ağacınkinden büyük, eşli fark t ≥ 3, iki yarıda artı. Değilse **Kaldı**.
- **Geliştirme, denetim (ikinci ağaç takımı), seçim ve ayrılmış dönem kuralları EXP-137 ile aynı.**
- **Bilinenler (sızıntı):** ağın biçimi geliştirme dönemindeki IC'ye bakılarak, iki seçenek arasından seçildi. Geliştirme sonucu bu yüzden biraz iyimserdir.
- **Beklenti:** orta. Ders (EXP-097): IC artışı getiriye her zaman geçmiyor.
- **Birinci adım (geliştirme, 910 gün, 48 saat): kaldı.** Ağ tek başına IC +0,0533 (t 9,1), ağaçla ilişki 0,83. Ortalama: p ¼ +0,0637 (fark −0,0013, t −1,6), p ½ +0,0616 (fark −0,0033, t −2,0); iki yarıda da eksi.
- **Karar:** **Kaldı**; portföy hesaplanmadı, seçim ve ayrılmış dönem açılmadı. Model sınıfını değiştirme konusu bu özelliklerle kapatıldı.
- **Ders:** ağ, ağacın bildiğinin daha gürültülü bir kopyasını öğreniyor. v2'nin tavanını model değil, fiyat ve hacimden türeyen özelliklerin taşıdığı bilgi belirliyor.

### EXP-139 · Saatlik model, maliyet eşikli işlem

- **Durum:** Kaldı (geliştirmede; ön kayıt 2026-12-25, e0219a9; saatlik ızgarada hiçbir model eğitilmeden, hiçbir getiri hesaplanmadan yazıldı)
- **Neden:** EXP-136'nın tanısı: hızlı modelin en alt ve en üst diliminin 4 saatlik farkı 24 bps, bunun 14'ü **ilk saatte**. v2 24 - 72 saat ufukla, günde bir ya da üç kez karar verip emirlerini 4 saate kadar
  bekletiyor; bu kısmı alamaz. EXP-098'de 4 saatlik model sepete sürekli pozisyonla kondu ve maliyete yenildi. Burada işlem yalnız beklenen kazanç maliyeti aşınca yapılır.
- **Hipotez:** saat başı tahminin uçları, gidiş dönüş maliyetinden (20 bps) büyük ve v2'den bağımsız bir getiri taşır.
- **Model:** v2'nin ağacı (600 ağaç, derinlik 6) ve evreni (ilk 80, en az 45 gün); saatlik ızgara; hedef 1 ve 4 saat ilerideki kesit fazlası getiri / oynaklık; 3 ayda bir yeniden eğitim, son 18 ayla.
  - Özellikler: v2'nin 54'ü + 14 yeni: son saatin getirisi / oynaklık, 2 ve 8 saat getirisi, son 1 ve 2 saatin alıcı payı, son saatin hacmi ve **işlem sayısı** (7 güne oranla), **ortalama işlem büyüklüğü** (1 saat / 7 gün, 24 saat / 30 gün),
    son saatin mum içi kapanış yeri ve genişliği, aynı saatin son 5 ve 20 gündeki ortalama getirisi (piyasadan arındırılmış), sonraki 4 saatin son 20 gündeki ortalaması.
- **Kural:** beklenen kazanç a = tahmin x kesit sapması x coinin oynaklığı (bps, 4 saat). |a| > A ise a yönünde gir; a pozisyon yönünde B'nin altına inince çık. A 10, 20, 30; B 0, −10. Altı kuruluş.
  - Pozisyon min(%10, %10 x %1 / saatlik oynaklık), toplam brüt ≤ 2x; net beta BTC ile saat başı kapatılır (%5 bant).
  - **Maliyet:** taraf başına 10 bps (piyasa emri 7 + saat başından sonraki ilk dakikanın kayması için 3; tanıda uçlarda ~1,5 bps ölçüldü). Fonlama ödenen / alınan gerçek değerle, yalnız muhasebe için; bilgi olarak fonlamasız.
- **Birinci adım (geliştirme):** 1 saat gecikmeli girişte (t + 1 saat) bile en uç %2'lik dilimlerin 4 saatlik farkı > 20 bps ve iki yarıda artı. Değilse kural hesaplanmaz, **Kaldı**.
- **Geliştirme (2021-01 → 2023-06):** kaynak Sharpe ≥ 1,5; tabanda (v2 %42 + dip + kilit) aynı oynaklıkta fark > 0, t ≥ 2; komşu A aynı yönde. Birden çoksa t'si en büyük. Karıştırılmış sinyal denetimi zarar etmeli.
  Hata incelemesinden sonra en çok 6 ek kuruluş.
- **Seçim (2023-07 → 2024-06, bir kez):** kaynak > 0 ve fark > 0. **Ayrılmış dönem (2024-07 → 2026-11, bir kez), işe yarar:** fark > 0, t ≥ 2, aynı oynaklıkta DD ≤ %33,9; dakikalık veriyle gerçek giriş fiyatı ayrıca doğrulanır.
- **Beklenti:** düşük - orta. Kısa ufuklu kenar genellikle maliyetin altında kalır (EXP-049, EXP-094 B).
- **Denetim:** gelecek 1 Ekim 2020'de kesilince 4,5 milyon özellik hücresinin hiçbiri değişmedi.
- **Birinci adım (geliştirme, 1 tohum):** 1 saat gecikmeyle en uç %2'lik dilimlerin 4 saatlik farkı, tahmine göre +35 bps (yarılar +44 / +7), beklenen kazanca göre +43 (+49 / **−14**). Ölçüt hangi sıralama olduğunu
  söylemiyordu; ikircikli kaldığı için kural da hesaplandı.
- **Geliştirme (10 bps / taraf):**

  | A : B | İşlem | Net bps | Gün | Sharpe | Yarılar (gün) | Maliyetsiz gün | Devir | Tabanda fark (t) |
  |---|---|---|---|---|---|---|---|---|
  | 10 : 0 | 59.995 | +15 | +%0,281 | 2,02 | +0,80 / −0,15 | +%1,50 | 10,4 | −0,207 (−3,9) |
  | 20 : 0 | 47.973 | +22 | +%0,385 | 2,85 | +0,85 / 0,00 | +%1,25 | 8,3 | −0,136 (−2,7) |
  | 30 : 0 | 29.424 | +37 | +%0,439 | 3,57 | +0,89 / +0,05 | +%0,95 | 5,0 | −0,074 (−1,6) |
  | 10 : −10 | 24.035 | +37 | +%0,464 | 3,03 | +0,82 / +0,21 | +%0,91 | 4,0 | −0,128 (−2,7) |
  | 20 : −10 | 23.462 | +41 | +%0,472 | 3,05 | +0,85 / +0,20 | +%0,92 | 4,0 | −0,130 (−2,6) |
  | 30 : −10 | 20.332 | +50 | +%0,512 | 3,46 | +0,88 / +0,24 | +%0,88 | 3,5 | −0,099 (−2,1) |
  | 20 : 0, karıştırılmış | 126.851 | −21 | −%2,23 | −5,9 | | | 19,7 | −1,265 |

- **Hata incelemesi:** kazanç oynaklık ve hacim dilimlerine yayılmış; 24 - 71 saat taşınan işlemler −96 / −135 bps. Tabanla günlük ilişki +0,47; v2'nin bildiği kısım çıkınca kalan Sharpe 0,7 - 0,95, ikinci yarıda ≤ 0,2.
  Boyu onda bire indirmek farkı ancak sıfıra getiriyor (+0,003 - +0,005). **Maliyet duyarlılığı (10 : 0, boy x0,1):** 10 bps −0,016; 7 bps +0,015 (t 1,6); 5 bps +0,036 (t 4,0); 3 bps +0,066 (t 7,4).
- **Karar:** **Kaldı.** Piyasa emriyle bu ufuk maliyete yenik; seçim ve ayrılmış dönem açılmadı.

### EXP-140 · Saatlik modelin emirlerini bekleyen limitle doldurmak

- **Durum:** Kaldı (geliştirmede; ön kayıt 2026-12-25, c2ae1e5; saatlik sinyalin limit emirle dolumu hiçbir dönemde ölçülmeden yazıldı)
- **Neden:** EXP-139'da sinyal var, maliyet yiyor. Kısa ufuklu geri dönüş sinyalinde bekleyen emir doğal araç: fiyat biraz daha ters gidince dolar. Aynı düşünce dip merdiveninde çalıştı. Karşı risk ters seçim:
  EXP-136'da uygun yöndeki emirlerde D240'ın maliyeti 8,3 bps çıkmıştı.
- **Hipotez:** giriş yalnız bekleyen limitten yapılırsa (dolmazsa vazgeçilir) sinyalin saatlik kazancı, ters seçimden sonra da maliyetin üstünde kalır.
- **Sinyal:** EXP-139'un 4 saat ufuklu modeli aynen, 2 tohumun ortalaması.
- **Dolum (EXP-098 kuralı):** karar t'de; emir ilk dakikanın kapanışında konur (c0), dakikanın dibi limitin altına inerse limitten dolar; limit 2, piyasa 5 + 2 bps. Veri yoksa emir yapılmaz.
  - **Giriş G0:** limit c0'da; **G25:** limit c0'dan 0,25 saatlik σ ötede. 59. dakikaya kadar dolmazsa iptal, sonraki saat yeniden karar.
  - **Çıkış:** limit c0'da; saat sonunda dolmadıysa piyasa emriyle. BTC korumasının maliyeti 7 bps.
  - Eşikler A 10, 20; B 0, −10. Toplam 2 x 2 x 2 = 8 kuruluş. Bekleyen emirler brüt sınırına (2x) dahil.
- **Boy:** kaynak, önceki 30 günün oynaklığıyla günlük olarak %15 yıllık oynaklığa ölçeklenir (en çok 1 kat).
- **Geliştirme (2021-01 → 2023-06):** tabanda aynı oynaklıkta fark > 0, t ≥ 2, **iki yarıda da fark > 0** (EXP-139 sönmeyi gösterdiği için eklendi); komşu eşik aynı yönde; karıştırılmış sinyalle fark ≤ 0.
  Birden çoksa t'si en büyük. Hata incelemesinden sonra en çok 6 ek kuruluş.
- **Seçim (bir kez):** kaynak > 0 ve fark > 0. **Ayrılmış dönem (bir kez), işe yarar:** fark > 0, t ≥ 2, aynı oynaklıkta DD ≤ %33,9; ayrıca gerçek işlemlerle (aggTrades, en az 200 giriş) ortalama işlem benzetimin en az yarısı.
- **Bilinenler (sızıntı):** EXP-139'un geliştirme sonuçları ve maliyet duyarlılığı.
- **Beklenti:** orta. Gereken gerçek maliyet taraf başına ~5 bps ya da altı.

- **Geliştirme, sekiz kuruluş (dolum tablosu 2.400 karşılaştırmada düz döngüyle aynı, hata 0; 2 tohum):** hiçbiri geçmedi.

  | Kuruluş | Net bps | Gün | Sharpe | Yarılar | Tabandan bağımsız Sharpe | Tabanda fark (t) | Fark, yarılar |
  |---|---|---|---|---|---|---|---|
  | G0 10 : 0 / 20 : 0 | +20 / +26 | +%0,568 / 0,549 | 3,9 / 4,2 | +1,16 / +0,07 | 1,5 / 1,9 | 0,000 / +0,003 (0,1) | +0,09 / −0,09 |
  | G25 10 : 0 / 20 : 0 | +22 / +31 | +%0,583 / 0,566 | 4,1 / 4,3 | +1,11 / +0,14 | 1,7 / 1,8 | +0,011 (0,5) / −0,003 | +0,08 / −0,06 |
  | **G0 10 : −10** / 20 : −10 | +54 / +50 | +%0,666 / 0,611 | 4,3 / 3,9 | +1,08 / +0,35 | 1,9 / 1,3 | **+0,030 (1,3)** / −0,001 | +0,07 / −0,01 |
  | G25 10 : −10 / 20 : −10 | +54 / +54 | +%0,570 / 0,610 | 3,6 / 3,9 | +1,03 / +0,22 | 0,9 / 1,3 | −0,012 / +0,004 | +0,03 / −0,06 |
  | Karıştırılmış G0 / G25, 20 : 0 | −11 / −9 | | −8 / −7 | | | −0,43 / −0,39 | |

  - Girişlerin %97'si (G0) / %73'ü (G25), çıkışların %98'i limitten doluyor. Gerçek maliyet taraf başına ~5 bps.
- **Hata incelemesi:** 4 saatlik IC yarıyıllarda 0,094 / 0,085 / 0,066 / 0,071 / 0,063; kesit sapması 258 → 129 bps. Yani sönmenin büyük kısmı piyasanın sakinleşmesi. G0 10 : −10 beş yarıyılın beşinde de tabandan bağımsız artı
  (Sharpe 4,8 / 1,3 / 2,4 / 0,8 / 1,5). İşlemlerin %61'i v2 ile aynı yönde (+65 bps, son yarı +37), %39'u **ters yönde** (+38, son yarı +27). Ters işlemler tek net hesapta v2'nin pozisyonunu geçici küçültmek demek;
  tabanla ilişkisi eksi olacağı için katkısı daha büyük olabilir.
- **Ek kuruluşlar (ölçülmeden önce yazıldı, 2026-12-25; toplam 5):** çıkışı daha da geciktirmek: G0 10 : −20, G0 20 : −20. Yalnız v2'nin o andaki pozisyonuna ters giriş (T): G0T 10 : −10, G0T 10 : −20, G0T 20 : −10.
  Ölçütler aynı. T için denetim: aynı kural karıştırılmış sinyalle (v2'yi rastgele küçültmek) kazandırmamalı.
- **Ek kuruluşların sonucu:** geçen yok.

  | Kuruluş | Net bps | Gün | Sharpe | Tabandan bağımsız Sharpe | Tabanda fark (t) |
  |---|---|---|---|---|---|
  | G0 10 : −20 / 20 : −20 | +74 / +80 | +%0,496 / 0,552 | 3,1 / 3,4 | 0,6 / 1,1 | −0,012 (−0,6) / 0,000 |
  | G0T 10 : −10 / 10 : −20 / 20 : −10 | +20 / +27 / +25 | +%0,251 / 0,141 / 0,211 | 1,9 / 1,1 / 2,0 | 0,6 / −0,2 / 0,8 | −0,007 / −0,048 / +0,006 (0,2) |
  | G0T karıştırılmış (2 tohum) | −15 / −16 | | −4,3 | | −0,26 / −0,28 |

  - v2'ye ters girişler bile tabanla +0,24 ilişkili: v2'yi küçültmüyor, aynı kısa vadeli geri dönüşü (dip merdiveni gibi) topluyor.
- **Karar:** **Kaldı.** Seçim ve ayrılmış dönem açılmadı.
- **Dersler:**
  - Limit emir hızlı sinyalde de çalışıyor: gidiş dönüş 20 → ~11 bps, giriş dolumu %97.
  - Tabanın Sharpe'ı 5,6 iken onunla 0,47 ilişkili bir kaynağın Sharpe'ı 4,3 olsa da en iyi hâlde ~%5 katkı verir. Yeni kaynakta aranacak şey yüksek getiri değil, tabandan **bağımsızlık**.
- **Dosyalar:** ana klasörde `data/experiments/EXP-139_saatlik/` (model) ve `EXP-140_limit/` (dolum ve kural).

### EXP-141 · Dip merdiveninin boyunu saatlik modele göre dağıtmak

- **Durum:** Kaldı (birinci adımda; ön kayıt 2026-12-25; saatlik model tahmininin dip dolumlarının sonucuyla ilişkisi hiçbir dönemde ölçülmeden yazıldı)
- **Neden:** dip merdiveni tabandaki tek bağımsız kaynak; işlem başı kârı küçülüyor (265 → 147 → 114 bps). EXP-106 dolum atmanın kaybettirdiğini gösterdi (bütün dilimler artı), ama toplam sınır (1x) sabitken
  boyu iyi dolumlara kaydırmak denenmedi. EXP-139'un modeli 1 - 4 saatlik geri dönüşü öngörüyor (IC 0,06 - 0,09).
- **Hipotez:** modelin saat başında yukarı beklediği coinde aynı derinlikteki dolum daha çok geri döner.
- **Ölçüler (dolumdan önceki saat başında bilinen):** M1: 4 saat ufuklu tahminin o saatteki kesit sırası. M2: v2'nin o andaki pozisyonunun yönü (long / short).
- **Birinci adım (geliştirme 2021-01 → 2023-06, sınırdan önceki bütün dolum olayları):** M1'in üst ve alt üçte birinin (M2'de long ve short) net farkı > 0, gün kümeli t ≥ 2,5, iki yarıda artı. Geçmeyen ölçü düşer.
- **Kural (geçen ölçü için):** donmuş merdiven; ağırlık iyi üçte birde x1,5, kötüde x0,5 (M2'de long x1,5, short x0,5); coin ve toplam sınırlar aynı. Eşikler geliştirme dağılımından. Ek kuruluş en çok 2.
- **Ölçü:** tabandaki dip bacağı yerine boyu ayarlanmış dip; aynı oynaklıkta fark. **Geliştirme:** fark > 0, t ≥ 2, dakikalık en kötü an daha kötü değil, karıştırılmış ölçüyle fark yok.
  **Seçim (bir kez):** fark > 0. **Ayrılmış dönem (bir kez), işe yarar:** fark > 0, t ≥ 2, DD ≤ %33,9.
- **Bilinenler (sızıntı):** EXP-099'un bütün dönemlerdeki sonucu; EXP-106 tanısı.
- **Beklenti:** düşük - orta.
- **Birinci adım (geliştirme, 2.313 dolum olayı, %97'sinde model tahmini var): kaldı.**

  | Ölçü | İyi (n) | Kötü (n) | t | 1. yarı | 2. yarı |
  |---|---|---|---|---|---|
  | M1 (model sırası, üst / alt üçte bir) | +298 bps (744) | +272 (744) | 0,5 | +619 / +521 (1,1) | +192 / +169 (0,5) |
  | M2 (v2 long / short) | +279 (855) | +284 (1.376) | −0,1 | +516 / +541 | +184 / +191 |

- **Karar:** **Kaldı**; boy kuralı hesaplanmadı.
- **Ders:** dip merdiveninin kazancı coinin saatlik geri dönüş eğiliminden değil, o anki satış baskısından geliyor. Bağımsızlığının nedeni de bu.
- **Dosyalar:** ana klasörde `data/experiments/EXP-141_dipboy/`.

### EXP-142 · v2'ye uzun ufuk bacağı (5 - 14 gün)

- **Durum:** Kaldı (geliştirmede; ön kayıt 2026-12-25, ea3525a; 72 saatten uzun ufukla hiçbir model eğitilmeden yazıldı)
- **Neden:** v2 24 - 72 saat, EXP-098 / 139 daha kısa ufuklara baktı; uzun taraf hiç denenmedi. Uzun ufukta devir düşük, hatalar kısmen farklıdır.
- **Model:** v2'nin günlük tarifi aynen (54 özellik, 600 ağaç, derinlik 6, 4 tohum, 3 ayda bir yeniden eğitim); ufuklar 120, 168, 240, 336 saat. Sepet kuralı aynı, yumuşatma 0,8 (ufuk uzun).
- **Kuruluşlar:** U1: v2'nin günlük ve 8 saatlik bacağının yanına üçüncü eşit bacak. U2: aynı, uzun bacak yarım ağırlıkla.
- **Ölçü ve ölçütler EXP-131 ile aynı (7 bps, tabana göre aynı oynaklıkta fark):** geliştirme fark > 0, t ≥ 2, DD en çok 1 puan kötü, iki yarıda artı. Seçim (bir kez): fark > 0. Ayrılmış dönem (bir kez), işe yarar: fark > 0, t ≥ 2, DD ≤ %33,9.
- **Beklenti:** düşük - orta. EXP-140'ın dersi geçerli: tabana benzeyen bacak az şey katar.
- **Sonuç (geliştirme; bacaksız hâl donmuş v2 ile aynı, en büyük ağırlık farkı 3e-8):**
  - Tek bacaklar: günlük Sharpe 5,12, 8 saatlik 4,85, uzun **2,99** (+%0,105 / gün, devir 0,29; tabanla ilişki 0,46).
  - U1: v2 +%0,565 → +%0,539, tabanda fark −0,027 (t −1,4; yarılar −0,048 / −0,005). U2: −0,012 (t −1,1).
- **Karar:** **Kaldı.** Uzun ufuk bilgiyi seyreltiyor; v2'nin 24 - 72 saatlik ufku yerinde.
- **Dosyalar:** ana klasörde `data/experiments/EXP-142_uzun/`.
### EXP-143 · Kısa hafızalı model (faktör momentumu)

- **Durum:** Kaldı (birinci adımda; ön kayıt 2026-12-25, f2f0ee1; kısa pencereyle hiçbir tahmin üretilmeden yazıldı)
- **Neden:** v2'nin ağaçları bütün geçmişle ve 3 ayda bir eğitiliyor; özelliklerin getirisi zamanla değişiyorsa bunu izleyemez. Hisselerde faktörlerin son aylardaki getirisi sonraki ayı öngörüyor (faktör momentumu).
  Bu bilgi v2'ninkinden farklı bir yerden gelir; EXP-140'ın dersi yeni kaynakta bağımsızlık aranması.
- **Hipotez:** özellik portföylerinin son 1 - 4 aydaki getirisi, v2'nin tahmininden bağımsız olarak sonraki 48 saatin kesitini öngörür.
- **Sinyaller (günlük ızgara, v2'nin 54 özelliği ve evreni, hedef 48 saat):** F(L): her özelliğin son L gündeki günlük IC ortalamasıyla ağırlıklı özellik toplamı; R(L): yalnız son L günle eğitilen ridge (ceza 0,1 x örnek).
  L 30, 60, 120. Altı sinyal; yalnız hedefi karar anından önce tamamlanmış günler kullanılır.
- **Birinci adım (geliştirme):** v2'nin günlük tahmini kesitte regresyonla çıkarıldıktan sonra kalan IC: t ≥ 3, iki yarıda artı. Geçen yoksa **Kaldı**.
- **İkinci adım:** t'si en yüksek sinyal v2'nin günlük ve 8 saatlik bacağının yanına üçüncü bacak (EXP-142'deki U1 ve U2 kuruluşu, yumuşatma 0,7). Ölçü ve ölçütler EXP-142 ile aynı.
- **Beklenti:** düşük - orta. EXP-122'nin dersi: v2'nin üstüne küçük IC katkısı getiriye zor geçiyor.
- **Birinci adım (geliştirme, 48 saat): kaldı** (hiçbiri t ≥ 3 değil).

  | Sinyal | IC (t) | v2 ile ilişki | v2 çıkınca IC (t) | Yarılar |
  |---|---|---|---|---|
  | F30 / F60 / F120 | +0,015 / +0,022 / +0,004 | 0,09 / 0,14 / 0,22 | +0,008 / +0,011 / −0,010 | ilk yarı eksi |
  | R30 | +0,028 (3,5) | 0,14 | +0,017 (2,2) | +0,013 / +0,021 |
  | **R60** | +0,033 (4,4) | 0,21 | **+0,019 (2,6)** | +0,015 / +0,024 |
  | R120 | +0,029 (3,7) | 0,32 | +0,008 (1,0) | −0,002 / +0,018 |

- **Karar:** **Kaldı**; portföy hesaplanmadı. Yön iki yarıda da aynı ve v2 ile ilişki düşük olduğu için gürültüyü azaltan **tek** bir sürüm EXP-144'te denenecek.

### EXP-144 · Kısa hafızalı ridge, gürültüsü azaltılmış

- **Durum:** Kaldı, kapatıldı (birinci adımda; ön kayıt 2026-12-25, e06d3eb; birleşik sinyalin IC'si hesaplanmadan yazıldı)
- **Neden:** EXP-143'te 60 günlük pencere günde bir kararla ~60 kesit görüyor; 54 katsayı için az. Günde üç karar ve birden çok ufuk aynı pencereden daha az gürültülü katsayı çıkarır.
- **Sinyal (tek, seçim yok):** RR = R(L) tahminlerinin kesitte ölçeklenmiş ortalaması; L 30, 60, 120; ufuk 24, 48, 72 saat; 8 saatlik ızgara; ceza 0,1.
- **Birinci adım:** EXP-143 ile aynı (günlük kararlarda, 48 saat; v2'nin günlük tahmini çıkınca IC t ≥ 3, iki yarıda artı). Değilse **Kaldı** ve kısa hafıza konusu kapanır.
- **İkinci adım:** RR üçüncü bacak (8 saatlik karar, yumuşatma 0,7): U1 eşit, U2 yarım ağırlık. Ölçü ve ölçütler EXP-142 ile aynı (geliştirme: fark > 0, t ≥ 2, iki yarıda artı).
- **Bilinenler (sızıntı):** EXP-143'ün geliştirme sonucu; pencerelerin üçü de alındığı için en iyisini seçme payı yok.
- **Beklenti:** birinci adımı geçme olasılığı orta, portföyde t ≥ 2 olasılığı düşük.
- **Birinci adım (geliştirme): kaldı.** RR'nin IC'si +0,0344 (t 4,3), v2 ile ilişki 0,26; v2 çıkınca +0,0170 (**t 2,2 < 3**), yarılar +0,011 / +0,023. Ortalama almak R60'ın tek başına sonucunu (t 2,6) iyileştirmedi.
- **Karar:** **Kaldı**; portföy hesaplanmadı, kısa hafıza konusu kapandı.
- **Ders:** özelliklerin getirisi zamanla değişiyor ama değişimin öngörülebilen kısmı küçük; v2'nin bütün geçmişle öğrenmesi yeterli.
- **Dosyalar:** ana klasörde `data/experiments/EXP-143_faktor/` (EXP-143 ve 144'ün kodu). Eğitim verileri, panel ve dakikalık veri silindi; yalnız v2'nin geliştirme ve seçim tahminleri
  (`EXP-142_uzun/tah_2024-07-01_0.npz`, `_8s.npz`, 16 MB) yeni sinyalleri v2'den arındırmak için tutuldu.

### EXP-145 · Kore primi (Upbit - Binance fiyat farkı)

- **Durum:** Kaldı (geliştirmede; ön kayıt 2026-12-25, 0e2bdf7; yalnız biçim denemesi yapıldı (3 istek), hiçbir prim ya da getiri hesaplanmadan yazıldı)
- **Neden:** Binance fiyat ve hacim verisinden 1 saat - 14 gün arası bütün ufuklar denendi (EXP-131 - 144); yeni model aynı bilgiyi veriyor. Bağımsız bilgi başka bir yerden gelmeli. Won pazarı sermaye kontrolü
  yüzünden arbitrajla hemen kapanmaz; coin başına prim Koreli bireysel yatırımcının o coine yüklenmesini gösterir. Projede başka borsanın fiyatı hiç kullanılmadı.
- **Hipotez:** diğer coinlere göre primi ya da Upbit hacim payı yükselen coin aşırı talep görmüştür ve sonraki 1 - 3 günde kesitin gerisinde kalır (ya da talep sürer; işaret geliştirmede belirlenir).
- **Veri (kullanıcı 2026-12-25'te onayladı):** `api.upbit.com` herkese açık 4 saatlik won mumları, 2020-06'dan bugüne; yalnız v2 evrenine giren coinler ve o aylar (45 gün ısınmayla); saniyede en çok 5 istek; en çok 100 MB.
  **Zayıflık:** Upbit kaldırdığı coinlerin geçmişini vermiyor; kapsam yalnız bugün hâlâ listede olanlar (sağkalım yanlılığı). Bu yüzden geçen sonuç ancak ileriye dönük ölçümle kesinleşir.
- **Tanımlar (karar t; yalnız t'den önce kapanan mumlar):** p = ln(won fiyatı / Binance vadeli fiyatı) − o anki kapsanan coinlerin ortancası (kur böylece düşer). Farklı coin olan eş adlar (|p| ortancası > 0,3) atılır.
  - K1: p. K2: p'nin son 30 güne göre z değeri. K3 / K4: p'nin 24 / 4 saatlik değişimi.
  - K5: ln(Upbit 24 saatlik hacmi / Binance 24 saatlik hacmi). K6: K5'in 30 günlük ortalamasından farkı.
- **Birinci adım (geliştirme 2021-01 → 2023-06, günlük kararlar, 48 saat, en az 15 kapsanan coin):** v2'nin günlük tahmini kesitte çıkarıldıktan sonra kalan IC'de |t| ≥ 3 ve iki yarıda aynı işaret. Geçen yoksa **Kaldı**.
  Bilgi: 4 ve 24 saatlik ufuk, kapsam.
- **İkinci adım (geçen sinyallerin işaretli ortalaması, tek sinyal):** U1 / U2: v2'nin yanına üçüncü bacak (eşit / yarım; 8 saatlik karar, yumuşatma 0,7). Ö: altı sinyalin hepsi v2'nin iki modeline özellik olarak eklenir ve yeniden eğitilir.
  Ölçü EXP-142 ile aynı: geliştirmede tabana göre aynı oynaklıkta fark > 0, t ≥ 2, iki yarıda artı, DD en çok 1 puan kötü. Karıştırılmış sinyalle fark olmamalı.
- **Seçim (2023-07 → 2024-06, bir kez):** fark > 0. **Ayrılmış dönem (2024-07 → 2026-11, bir kez), işe yarar:** fark > 0, t ≥ 2, aynı oynaklıkta DD ≤ %33,9. Sonra ileriye dönük satır.
- **Beklenti:** düşük - orta. EXP-123 / 124 Upbit listelemesinin fiyatı oynattığını gösterdi; sürekli primin öngörüsü bilinmiyor.
- **İndirilen (2026-12-25):** 221 coin, 3.041 istek, 28 MB, 17 dakika; engel yok. Denetim: ima edilen kur 1.139 won (2021-01), 1.309 (2021-04, bilinen yüksek prim dönemi), 1.403 (2024-03); BTC'nin ortancadan sapması %0,0 - 0,3;
  son 100 gün silinince önceki sinyallerde değişen hücre 0. Atılan eş ad: BTT, STRAX. Geliştirmede günde ortalama 29 kapsanan coin.
- **Birinci adım (geliştirme, 48 saat, v2 çıkınca sıra IC'si):** K1 +0,011 (1,4), K2 +0,015 (2,1), K3 +0,011 (1,9), K4 +0,006 (0,9), **K5 −0,034 (−3,5)**, **K6 −0,044 (−5,1; yarılar −0,038 / −0,050)**. K5 ve K6 geçti; v2 ile ilişkileri −0,06 / −0,02.
- **İkinci adım, U1 / U2 (K5 + K6): kaldı.** Bacak tek başına maliyetsiz Sh 0,60 (karıştırılmış 0,61 / 0,36); tabanda fark U1 −0,054 (t −1,5), U2 −0,009 (t −0,5); karıştırılmış U1 −0,072 / −0,101.
- **İkinci adım, Ö (altı özellik v2'nin iki modeline eklenip yeniden eğitildi): kaldı.** v2 +%0,565 → +%0,574 (Sh 5,16 → 5,29); tabanda fark **+0,011 (t 0,8)**, yarılar −0,010 / +0,031.
- **Karar:** **Kaldı.** Seçim ve ayrılmış dönem açılmadı.
- **Tanı (yalnız geliştirme):**
  - Sıra IC'si yanıltıyor: çarpık getiri ortancayı oynatıyor, ortalamayı oynatmıyor. Ortalama getiri regresyonunda (v2 ve beta sabitken, üst - alt uç, 48 saat): K5 +25 bps (t 0,9; boş), **K6 −59 bps (t −2,9; yarılar −56 / −61)**,
    Binance hacmi de sabitken −58 (t −3,1); K2 ve K3 boş; v2'nin kendisi +112 (t 4,9). K5 birleşik sinyali seyreltti.
  - Günün saati: Kore payı yüksek coinler 21 → 00 UTC'de (Kore'de 06 - 09, Upbit'in günlük sayacı 00 UTC'de sıfırlanır) brüt 1 başına +10,5 bps kazanıyor (23 UTC saatinde t 7,8), sonra geri veriyor. Etki gerçek ama gidiş dönüş maliyetine (~10 - 14 bps) eşit;
    ikinci yarıda 5 bps. Ayrı bir kural yapılmadı.

### EXP-146 · Kore hacim payı şoku (yalnız K6)

- **Durum:** Kaldı (geliştirmede; ön kayıt 2026-12-25, 5a37c60; K6'nın tek başına hiçbir portföy sonucu hesaplanmadan yazıldı)
- **Neden:** EXP-145'in tanısı. K6 v2'den, betadan ve Binance hacminden bağımsız, iki yarıda aynı büyüklükte.
- **Hipotez:** Upbit'teki hacim payı kendi 30 günlük ortalamasının üstüne çıkan coin Koreli bireysel alımın tepesindedir ve sonraki 1 - 2 günde kesitin gerisinde kalır.
- **Kuruluşlar (üçü de geliştirmede ölçülür):**
  - Y1 / Y2: K6 sırasının tersi v2'nin yanına üçüncü bacak; eşit / yarım ağırlık, günlük karar, yumuşatma 0,4.
  - Y3: v2'nin iki modelinin puanına kapsanan coinlerde −0,5 x birim K6 sırası eklenir (0,5, regresyondaki 59 / 112 oranından; başka değer denenmez); kapsanmayan coin aynı kalır. Ayrı bacak olmadığı için ek devir az.
- **Karışıklık denetimi:** aynı kuruluş, coinler arasında karıştırılmış K6 ile 3 kez; gerçek sinyal hepsinden iyi olmalı.
- **Ölçü ve ölçütler:** geliştirmede tabana göre aynı oynaklıkta fark > 0, t ≥ 2, iki yarıda artı, DD en çok 1 puan kötü. Birden çok kuruluş geçerse t'si en yüksek olan alınır.
  **Seçim (2023-07 → 2024-06, bir kez):** fark > 0. **Ayrılmış dönem (2024-07 → 2026-11, bir kez), işe yarar:** fark > 0, t ≥ 2, DD ≤ %33,9.
- **Bilinenler (sızıntı):** K6 geliştirmede altı sinyal ve iki ölçü arasından seçildi; geliştirme sonucu iyimserdir. Seçim ve ayrılmış dönem Kore verisiyle hiç açılmadı. Sağkalım zayıflığı EXP-145'teki gibi.
- **Beklenti:** orta. Kapsam 80 coinin ~30'u; katkı en çok birkaç yüzde bir puan.
- **Sonuç (geliştirme):** geçen yok.

  | Kuruluş | v2 gün | v2 Sharpe | Devir | Tabanda fark (t) | Yarılar |
  |---|---|---|---|---|---|
  | v2 | +%0,565 | 5,16 | 1,80 | | |
  | Y1 eşit bacak | +%0,546 | 5,22 | 2,05 | −0,006 (−0,2) | −0,047 / +0,036 |
  | Y2 yarım bacak | +%0,579 | 5,38 | 1,93 | +0,016 (0,8) | 0,000 / +0,031 |
  | **Y3 puana ekleme** | +%0,600 | 5,54 | 1,89 | **+0,032 (1,65)** | +0,006 / +0,058 |
  | Y3 karıştırılmış (3) | +%0,556 / 0,543 / 0,596 | 5,1 / 5,0 / 5,5 | 1,91 | −0,014 / −0,032 / **+0,031 (1,66)** | |
  | Y1 karıştırılmış (3) | | 4,4 / 4,4 / 5,1 | | −0,085 / −0,100 / −0,010 | |

- **Karar:** **Kaldı** (t 1,65 < 2 ve karıştırılmış denemelerin hepsinden iyi değil). Seçim ve ayrılmış dönem açılmadı.
- **Dersler:**
  - Kesitte sinyal gerçek görünüyor (−59 bps, t −3) ama yalnız ~30 coini kapsıyor ve v2'ye katkısı bu verinin gürültüsünden (karıştırılmış t'ler −2,0 ile +1,7 arası) küçük.
  - Birinci adım ölçüsü artık sıra IC'si değil, v2 ve beta sabitken **ortalama getiri** regresyonu olmalı: kripto kesitinde çarpıklık sıra IC'sini şişiriyor (K5: IC t −3,5, ortalama getiri t +0,9).

### EXP-147 · Kore sabahı (gün içi mevsimsellik)

- **Durum:** Kaldı (geliştirmede; ön kayıt 2026-12-25, 699d1b1; bütün kapsanan coinlerin saatlik profili görüldü (EXP-145 tanısı), tek tek coin sepetlerinin hiçbir sonucu hesaplanmadan yazıldı)
- **Neden:** Kore payı yüksek coinler 21 → 00 UTC'de yükselip sonra geri veriyor (t 7,8); bütün coinlerde kazanç maliyete eşit. Etki en çok Kore alımı gören birkaç coinde toplanıyorsa orada maliyeti aşabilir.
- **Kural:** her gün giriş saatinde bilinen değerle ilk N coin alınır, sepetin betası kadar BTC satılır, 00 UTC'de kapatılır (S yönü: 00 UTC'de aynı sepet satılır, BTC alınır, 04 ya da 08 UTC'de kapatılır).
- **Izgara (geliştirme):** sıralama K5, K6, Upbit 24 saatlik hacim (won), Upbit 24 saatlik getiri; N 1, 3, 5; giriş 20, 21, 22, 23 UTC (S yönünde çıkış 04, 08). 72 hücre; hepsi raporlanır.
- **Maliyet:** coin bacağı gidiş dönüş 14 bps, BTC bacağı 7 bps x beta. (Duyarlılık: yarısı.)
- **Geçme (geliştirme):** maliyet sonrası ortalama > 0, t ≥ 3 (72 hücre için), iki yarıda artı, komşu hücreler de artı. Geçerse tabana ekleme sınanır (geliştirme t ≥ 2), sonra seçim (bir kez) ve ayrılmış dönem (bir kez, t ≥ 2).
- **Beklenti:** düşük. Etki ikinci yarıda yarıya inmişti.
- **Sonuç (geliştirme, 72 hücre): geçen yok.** Maliyet sonrası artı hücre 24, t ≥ 3 olan 0. S yönünün (00 UTC'den sonra satış) hiçbir hücresi ilk 14'te değil.

  | Hücre | Brüt bps (t) | Net bps (t) | Net, yarılar |
  |---|---|---|---|
  | Upbit getirisi en yüksek 1 coin, 21 → 00 | +51 (4,3) | +30 (2,6) | +56 / +4 |
  | Kore payı en yüksek 3 coin, 21 → 00 | +30 (5,3) | +9 (1,7) | +26 / −8 |
  | Kore payı en yüksek 5 coin, 21 → 00 | +27 (5,9) | +6 (1,3) | +19 / −7 |

- **Karar:** **Kaldı.** Etki gerçek ama 2021'den sonra maliyetin altına indi; yarı maliyetle de ikinci yarıda sıfır dolayında.
- **Dosyalar (EXP-145 - 147):** ana klasörde `data/experiments/EXP-145_kore/`: kod, `denemeler145.jsonl`, `denemeler146.jsonl`, `izgara147.json` ve Upbit mumları (`ham/`, 15 MB). Upbit kaldırdığı coinlerin geçmişini sildiği için mumlar tutuldu. Panel ve model dosyaları silindi.

### EXP-148 · Amerika hacim payı şoku (Coinbase)

- **Durum:** Kaldı (geliştirmede, birinci adım; ön kayıt 2026-12-25, 10d0c99; yalnız biçim denemesi yapıldı (5 istek), hiçbir pay, sinyal ya da getiri hesaplanmadan yazıldı)
- **Neden:** EXP-146'da Upbit'teki hacim payı şoku (K6) v2'den, betadan ve Binance hacminden bağımsız çıktı (−59 bps, t −2,9) ama ~30 coini kapsadığı için v2'ye katkısı kesinleşmedi (+0,032, t 1,65).
  Aynı ölçü başka bir bireysel yatırımcı grubunda denenir; kapsam artar.
- **Hipotez:** Coinbase'deki hacim payı kendi 30 günlük ortalamasının üstüne çıkan coin bireysel ilginin tepesindedir ve sonraki 1 - 2 günde kesitin gerisinde kalır. **İşaret şimdiden eksi olarak sabit**; artı çıkarsa Kaldı sayılır.
- **Veri (kullanıcı 2026-12-25'te onayladı):** `api.exchange.coinbase.com` herkese açık 6 saatlik USD mumları, 2020-06'dan 2026-11 sonuna; yalnız v2 evrenine giren coinler ve o aylar (45 gün ısınmayla); saniyede en çok 5 istek; en çok 60 MB.
  Kaldırılmış 99 USD çifti de veriliyor; Upbit'teki sağkalım zayıflığı burada yok.
- **Tanım (karar t; yalnız t'den önce kapanan mumlar):** C6 = ln(Coinbase 24 saatlik USD hacmi / aynı 24 saatin Binance vadeli hacmi) − bunun 30 günlük ortalaması. USD hacmi = coin hacmi x mumun ortalama fiyatı.
  Karar saatinde son kapanan 6 saatlik mum kullanılır (08 ve 16 UTC kararlarında 2 - 4 saat eski). Farklı coin olan eş adlar (fiyat farkının ortancası > 0,3) atılır.
  B6 = her borsada kapsanan coinler içindeki birim sıra (K6 ve C6); iki borsada da varsa ortalaması, birinde varsa o.
- **Birinci adım (geliştirme 2021-01 → 2023-06, günlük kararlar, en az 15 kapsanan coin):** ortalama getiri regresyonu (getiri ~ sabit + beta + v2 sırası + C6 sırası). 48 saatte katsayı < 0, t ≤ −2, iki yarıda eksi. Geçmezse **Kaldı** ve ikinci adım yapılmaz.
  Bilgi: 24 saat, Binance hacmi ve K6 sabitken, kapsam.
- **İkinci adım (iki kuruluş, EXP-146 Y3 ile aynı kural, katsayı 0,5; başka değer denenmez):** C3: v2'nin iki modelinin puanına −0,5 x birim C6 sırası eklenir. B3: aynı, B6 ile. Kapsanmayan coin aynı kalır.
- **Karışıklık denetimi:** her kuruluş coinler arasında karıştırılmış sinyalle 10 kez; gerçek sinyal onunun hepsinden iyi olmalı.
- **Ölçü ve ölçütler:** geliştirmede tabana göre aynı oynaklıkta fark > 0, t ≥ 2, iki yarıda artı, DD en çok 1 puan kötü. İkisi de geçerse t'si yüksek olan alınır.
  **Seçim (2023-07 → 2024-06, bir kez):** fark > 0. **Ayrılmış dönem (2024-07 → 2026-11, bir kez), işe yarar:** fark > 0, t ≥ 2, DD ≤ %33,9. Sonra ileriye dönük satır.
- **Bilinenler (sızıntı):** ölçü, ufuk ve 0,5 katsayısı K6'nın geliştirme sonucundan geliyor; B3 bu yüzden geliştirmede iyimserdir. Coinbase payı bu projede hiç kullanılmadı.
- **Beklenti:** düşük - orta. K6'nın etkisi v2'ye en çok birkaç yüzde bir puan katıyordu.
- **İndirilen (2026-12-25):** 270 coin (17'si boş), 2.541 istek, 10,7 MB, 8,5 dakika; yavaşlatma ya da engel yok. Denetim: Coinbase ile Binance vadeli kapanışı arasındaki farkın ortancası BTC'de 3,4, ETH'de 2,4 bps
  (saat hizası doğru); atılan eş ad yok; son 100 gün silinince değişen geçmiş hücre 0 / 267.800. Günde kapsanan coin 2021 / 2022 / 2023: Coinbase 36 / 49 / 54, Upbit 27 / 31 / 32, en az biri 49 / 58 / 59.
- **Birinci adım (geliştirme, üst - alt uç, v2 ve beta sabitken):**

  | Sinyal | 48 saat (t) | Yarılar | 24 saat (t) |
  |---|---|---|---|
  | v2'nin kendisi (aynı coinler) | +106 (5,8) | +140 / +73 | +68 (6,6) |
  | **C6** | **+12 (0,8)** | +23 / +1 | +2 (0,2) |
  | C6, Binance hacmi sabitken | +14 (0,9) | +30 / −2 | +2 (0,2) |
  | C6, K6 sabitken (ikisinde de olan 23 coin) | +9 (0,5) | +9 / +9 | +5 (0,5) |
  | K6, C6 sabitken (aynı 23 coin) | −25 (−1,4) | +38 / −46 | −15 (−1,4) |

- **Karar:** **Kaldı.** İkinci adım (C3, B3) yapılmadı; seçim ve ayrılmış dönem açılmadı.
- **Ders:** Kore'deki hacim payı etkisi (K6) Amerika'da tekrarlanmıyor. "Bireysel ilginin tepesi" açıklaması zayıfladı; K6 ya Kore'ye özgü ya da altı sinyal arasından seçilmiş bir rastlantı. Tek borsalık sinyale bundan sonra daha az güvenilmeli.

### EXP-149 · Coinbase - Binance fiyat farkı (kesit)

- **Durum:** Kaldı (geliştirmede, sonradan eklenen gecikme şartı; ön kayıt 2026-12-25, d28d085; fiyat farkının yalnız düzeyi (BTC, ETH, SOL, DOGE ortancası 2 - 4 bps) görüldü, hiçbir getiri ilişkisi hesaplanmadan yazıldı)
- **Neden:** aynı veri elde; ek indirme gerekmiyor. Amerikan spot alımı coin başına farkı açıyorsa bu, Binance fiyatında görünmeyen bir talep ölçüsüdür. Upbit'te fark boş çıktı (EXP-145); burada kur ve sermaye kontrolü gürültüsü yok, kapsam daha geniş.
- **Tanım (karar 00 UTC; o anda kapanan mum):** p = ln(Coinbase kapanışı / Binance vadeli kapanışı) − o anki kapsanan coinlerin ortancası. P1: p. P2: p'nin 30 güne göre z değeri. P3 / P4: p'nin 24 / 6 saatlik değişimi. İşaret önceden sabitlenmiyor.
- **Birinci adım (geliştirme 2021-01 → 2023-06):** EXP-148'deki ortalama getiri regresyonu (beta ve v2 sabitken), 48 saat. Dört sinyal ve iki yön olduğu için geçme **|t| ≥ 3** ve iki yarıda aynı işaret. Geçen yoksa **Kaldı**. Bilgi: 24 saat.
- **İkinci adım:** geçen sinyallerin işaretli ortalaması EXP-146 Y3 kuralıyla (katsayı 0,5) v2'nin puanına eklenir. Ölçü, 10 karıştırılmış deneme, seçim ve ayrılmış dönem şartları EXP-148 ile aynı.
- **Beklenti:** düşük. Fark birkaç bps; az işlem gören coinde son işlem bayat olabilir.
- **Birinci adım (geliştirme, 48 saat, üst - alt uç, v2 ve beta sabitken; ~46 coin):** P1 **+53 bps (t 4,0; yarılar +52 / +55)**, P2 **+38 (3,2; +20 / +55)**, P3 **+41 (3,8; +54 / +28)**, P4 +21 (1,7). İlk üçü geçti: Coinbase'de Binance'e göre pahalı coin sonra öne geçiyor.
- **Tanı (yalnız geliştirme):** birleşik sinyal +46 bps (t 4,2); fonlama (24 saat, 30 gün) sabitken +45 (4,1), fonlamayla ilişkisi −0,06, yani fonlamanın kılık değiştirmiş hâli değil; kısa getiriler sabitken +37 (3,4);
  çok / az işlem gören yarı +36 (2,2) / +50 (3,1); beşte birler −25 / −3 / −1 / +7 / +25 bps. **6 saat eski okunursa +23 (2,1)**: etkinin yarısı çabuk sönüyor.
- **İkinci adım, F3:** v2 +%0,565 → +%0,611 (Sh 5,16 → 5,62), devir 1,80 → 2,12; tabanda fark **+0,046 (t 3,5)**, yarılar +0,016 / +0,075, DD 16,1 → 14,4. On karıştırılmış denemenin onu da eksi (−0,014 ile −0,065). Ön kayıttaki geliştirme şartları tuttu.
- **Ek şart (sonuç görülmeden kondu):** sinyal Binance'in o anki kapanışını içeriyor, sınama da aynı kapanıştan işlem yapıyor. Emirler 1 saat gecikince fark > 0 ve t ≥ 2 kalmalı. Ölçülen (hem v2 hem F3 aynı gecikmeyle):

  | Gecikme | Tabanda fark (t) | Yarılar |
  |---|---|---|
  | 0 | +0,046 (3,5) | +0,016 / +0,075 |
  | 1 saat | **+0,020 (1,5)** | 0,000 / +0,039 |
  | 2 saat | +0,016 (1,1) | −0,007 / +0,038 |
  | 4 saat | +0,016 (1,2) | −0,007 / +0,039 |

- **Karar:** **Kaldı** (ek şart tutmadı). Seçim ve ayrılmış dönem açılmadı. Kazancın yarısından çoğu ilk saatte; yakalanabilir mi, saatlik veriyle söylenemez.

### EXP-150 · Coinbase'de açılıştan sonra short (endekse karşı, zarar sınırlı)

- **Durum:** İşe yarar, katkısı küçük (ayrılmış dönemde 4 şartın 4'ü tuttu; ileriye dönük ölçülmedi; ön kayıt 2026-12-25, d28d085; yalnız olay tarihleri, sayısı ve açılış mumunun hacmi okundu, hiçbir olayın getirisi hesaplanmadan yazıldı)
- **Neden:** Upbit listelemesinden sonraki geri verme iki dönemde de aynı yöndeydi (EXP-123 / 124). Coinbase açılışı ikinci büyük bireysel yatırımcı kapısı; duyuru değil, **ilk işlem anı** elde.
- **Olaylar (`olay150.py`):** coinin Coinbase'deki ilk 6 saatlik mumunun kapanışı. Vadelisi 35 günden genç olanlar alınmaz (EXP-126'nın konusu; ayrılmış dönemi görülmüştü). Önceki 30 gün hacmi en az 2 milyon USDT.
  Uygun olay: 2021-01 → 2023-06 41, 2023-07 → 2024-06 1, ayrılmış dönem 27.
- **Kural:** donmuş `sim123.py` ile: ilk mumun kapanışından E saat sonra coin short, aynı tutarda endeks long; P gün sonra ya da endekse göre zarar %30'u aşınca çıkış (+50 bps kayma). Boy min(0,005 / günlük oynaklık, **0,05**)
  (EXP-123'ün dersi: tek olay sınırı aşmasın). Maliyet bacak başına 10 bps, fonlama gideri dahil. **Yön sabit: short.**
- **Ayarlar (6):** E 1 / 24 saat x P 3 / 7 / 14 gün.
- **Tasarımı (2021-01 → 2024-06) geçme şartı (hepsi):** olay başına NET ortalama > 0 ve gün kümeli t ≥ 2; olaylar ikiye bölününce iki yarıda da artı; 6 ayarın en az 4'ü artı; tabanda aynı oynaklıkta fark > 0 ve t ≥ 1; tek olay ≤ sermayenin %5'i.
  Birden çoksa t'si en yüksek ayar. Ek kuruluş yok.
- **Karar (ayrılmış dönem 2024-07 → 2026-11, tek ayar, bir kez), işe yarar:** NET ortalama > 0 ve t ≥ 1,5; tabanda fark > 0 ve t ≥ 1; DD ≤ %33,9; tek olay ≤ %5. Değilse **Kaldı**.
- **Bilinenler (sızıntı):** Coinbase açılışından sonra fiyatın geri verdiği yaygın bir kanı. Olay az; geçse bile katkı küçük olur (Upbit'te +0,025 / gün).
- **Beklenti:** düşük - orta.
- **Veri düzeltmesi (sonuç görülmeden):** ROSE ve GMT'nin olay penceresinde 48 saatlik boşluk vardı; EXP-126'daki gibi 72 saate kadar boşlukta pozisyon açık tutulur. Geleceği bozma denetimi geçti.
- **Tasarım (2021-01 → 2024-06, 42 olay, 33 gün; net = maliyet ve fonlama sonrası):**

  | E, P | Net ort. (medyan) | t (gün kümeli) | Yarılar | İsabet | Sınırda kapanan | Taban fark (t) |
  |---|---|---|---|---|---|---|
  | 1 saat, 3 gün | −%1,5 (+4,1) | 0,6 | −6,6 / +3,6 | %67 | 6 | 0,000 (0,0) |
  | 1 saat, 7 gün | +%1,0 (+6,4) | 1,5 | −5,5 / +7,4 | %71 | 7 | +0,003 (0,5) |
  | 1 saat, 14 gün | +%4,9 (+11,8) | 2,7 | −0,7 / +10,4 | %76 | 7 | +0,008 (1,5) |
  | 24 saat, 3 gün | −%0,3 (+3,3) | 0,8 | −2,7 / +2,1 | %74 | 5 | 0,000 (0,0) |
  | 24 saat, 7 gün | +%3,2 (+7,4) | 1,8 | −0,9 / +7,3 | %71 | 5 | +0,004 (0,8) |
  | **24 saat, 14 gün** | **+%6,9 (+11,3)** | **2,8** | **+5,0 / +8,7** | %79 | 5 | **+0,009 (1,9)** |

  Yalnız 24 saat / 14 gün bütün şartları tuttu (6 ayarın 4'ü artı, tam sınırda). En kötü olay sermayenin −%1,8'i (GALA). **Ayrılmış döneme bu ayarla, bir kez gidiliyor (sonuç görülmeden yazıldı).**
- **Ayrılmış dönem öncesi denetim (getirisiz):** PUMP çıkarıldı: `PUMPUSDT` 2025-07-10'a kadar başka bir coindi (PumpBTC; 7 saatlik boşluktan sonra fiyat 0,11 katı), gerçek vadelisi 5 günlüktü. Kalan 26 olayda boşluk yok, fonlama tam.
- **Ayrılmış dönem (2024-07 → 2026-11, 24 saat / 14 gün, bir kez):** 26 olay, 24 gün; 3'ü zarar sınırında kapandı.

  | Şart | Ölçülen | Sonuç |
  |---|---|---|
  | NET ortalama > 0 ve t ≥ 1,5 | +%9,2 (medyan +12,4, isabet %73), t 1,60 | tuttu (kıl payı) |
  | Tabanda fark > 0 ve t ≥ 1 | +0,0085 / gün (t 1,21) | tuttu |
  | DD ≤ %33,9 | %33,8 (taban 33,9) | tuttu |
  | Tek olay ≤ sermayenin %5'i | −%3,2 (SENT, 2026-01-22; göreli −%63) | tuttu |

  Kaynak tek başına +%0,012 / gün, Sh 1,37, tabanla korelasyon +0,07, ortalama brüt 0,02. Olaylar ikiye bölününce +14,6 / +3,7: kazancın çoğu 2024-11 → 2025-03'teki meme coinlerden.
- **Karar:** **İşe yarar** (önceden yazılan şartlarla), ama kanıt zayıf (26 olay, t 1,6) ve katkı yılda ~10 olayla günde +0,009. Hedefi tek başına değiştirmez. İleriye dönük satır kullanıcının kararı (ayda bir Coinbase'den ilk mum tarihleri gerekir).
- **Dosyalar (sha256, ilk 12):** `EXP-148_coinbase/`: s150.py 2f80f9e1fef1, olay150.py 177ef1853794, olay150.json ae4cc0515a09; `sim123.py` donmuş hâliyle.

### EXP-151 · Coinbase - Binance fiyat farkı, dakikalık gerçek dolumla

- **Durum:** Kaldı (ayrılmış dönemde; ön kayıt 2026-12-25, 5f8ce94; F3'ün geliştirmedeki saatlik sonuçları biliniyor (EXP-149), dakikalık hiçbir sonuç hesaplanmadan yazıldı)
- **Neden:** EXP-149'da kazancın çoğu ilk saatte. Bu ya gerçek ve hızlı bir düzelme ya da kapanış fiyatının alış / satış tarafında kalmasından doğan bir ölçüm yanılgısı. EXP-098'in dakikalık dolum kodu ikisini ayırır.
- **Bu bir şartı gevşetme değil mi?** 1 saat gecikme gerçek emrin kaba bir vekiliydi; gerçek sistem emri 1. dakikada veriyor. Yerine daha doğru ölçüm konuyor, eşik (t ≥ 2) aynı kalıyor. Seçim ve ayrılmış dönem hiç açılmadığı için son söz yine onlarda.
- **Kural:** F3 aynen (EXP-149; katsayı 0,5, üç sinyal). Dolum EXP-098'in donmuş `dolum98.py` koduyla: **P** (piyasa emri, karardan 1 dakika sonraki kapanış, 7 bps) ve **D240** (tabanın yöntemi). v2 de aynı dolumla yeniden hesaplanır.
- **Veri:** Binance arşivinden evrendeki coin-ayların 1 dakikalık mumları (2021-01 → 2023-06); bitince silinir.
- **Geliştirmeyi geçme şartı (hepsi):** iki dolum yönteminde de tabanda aynı oynaklıkta fark > 0 ve t ≥ 2; D240'ta iki yarıda artı ve DD en çok 1 puan kötü. Başka kuruluş denenmez.
- **Seçim (2023-07 → 2024-06, bir kez):** D240'ta fark > 0. **Ayrılmış dönem (2024-07 → 2026-11, bir kez), işe yarar:** D240'ta fark > 0, t ≥ 2, DD ≤ %33,9. Sonra ileriye dönük satır.
- **Beklenti:** düşük - orta. Limit emir, hızla kaçan fiyatta geç dolar; kazanç D240'ta küçülebilir.
- **Geliştirme (30 ay dakikalık veri, ağırlıklı kapsam %100; denetim: D240'lı v2'nin saatlik getirisi tabanınkiyle ilişkisi 0,990):**

  | Dolum | v2 gün (Sh) | F3 gün (Sh) | Maliyet bps, v2 / F3 | Tabanda fark (t) | Yarılar | DD (taban 16,1) |
  |---|---|---|---|---|---|---|
  | P (1 dk sonra piyasa) | +%0,543 (4,95) | +%0,576 (5,30) | 8,2 / 8,6 | **+0,033 (2,55)** | +0,009 / +0,057 | 14,7 |
  | D240 (tabanın yöntemi) | +%0,636 (5,69) | +%0,677 (6,09) | 3,0 / 3,8 | **+0,037 (2,77)** | +0,007 / +0,067 | 14,6 |

  **Bütün geliştirme şartları tuttu.** Seçim dönemine F3 aynen, bir kez gidiliyor (sonuç görülmeden yazıldı).
- **Seçim (2023-07 → 2024-06, bir kez):** D240'ta tabanda fark **+0,013 (t 0,53)**, yarılar +0,003 / +0,024, DD 21,0 → 22,4; v2 +%0,581 → +%0,597 (Sh 5,05 → 5,16). P'de fark −0,012 (t −0,5).
  Şart (D240'ta fark > 0) tuttu ama zayıf: geliştirmenin üçte biri. Kural değiştirilmeden ayrılmış döneme bir kez gidiliyor (sonuç görülmeden yazıldı).
- **Veri düzeltmesi (ayrılmış dönem açılmadan, etkisi görülmeden seçildi):** askıya alınan kontratlarda (ICP 2022-06, AERGO 2025-03, TRU 2026-04, TON 2026-07) Binance fiyatı donuk, hacim sıfır; fark sahte ve oradaki işlem yapılamaz.
  Son 6 saatte Binance'te işlem yoksa sinyal yok sayılır. Yeniden ölçüm (D240): geliştirme +0,037 (t 2,76; yarılar +0,007 / +0,067), seçim +0,013 (t 0,53): değişmedi. IOTX (vadelisi 2021-11 → 2022-05'te %25 ucuz, gerçek) çıkınca da +0,037 (t 2,76).
  Ayrılmış dönem verisi (getirisiz): günde ~50 kapsanan coin, farkın ortancası 4 - 5 bps, eş ad diye EDGE atıldı, son 100 gün silinince değişen hücre 0. Ayrılmış dönem bu hâliyle, bir kez.
- **Ayrılmış dönem (2024-07 → 2026-11, bir kez; denetim: D240'lı v2 taban.npz ile birebir aynı, fark < 1e-9):**

  | Dolum | v2 gün (Sh) | F3 gün (Sh) | Tabanda fark (t) | Yarılar | DD (taban 33,9) |
  |---|---|---|---|---|---|
  | D240 | +%0,383 (3,42) | +%0,384 (3,42) | **−0,003 (−0,24)** | −0,004 / −0,003 | 32,4 |
  | P | +%0,323 (2,96) | +%0,304 (2,82) | −0,019 (−1,42) | −0,017 / −0,022 | 33,8 |

- **Karar:** **Kaldı.** Ayrılmış dönem fiyat farkı için artık görüldü; başka ayarla yeniden denenmeyecek.
- **Dersler:**
  - Etki 2021 - 2023'te gerçekti (dakikalık dolumla, 10 karıştırılmış denemenin hepsinden iyi) ama sönüyor: +0,037 → +0,013 → −0,003. Borsalar arası fark, arbitraj büyüdükçe kapanan türden bir sinyal.
  - Sinyalin içinde işlem yapılan borsanın o anki fiyatı varsa dakikalık dolum ölçümü şart; saatlik sınama katkıyı ~%25 fazla gösterdi.
  - Askıya alınan kontratların donuk fiyatı (hacim 0) borsalar arası sinyallerde maskelenmeli; vadeli kodunun el değiştirmesi (PUMP) olay listelerinde denetlenmeli.
- **Dosyalar (EXP-148 - 151):** ana klasörde `data/experiments/EXP-148_coinbase/`: kod, deneme kayıtları, `olay150.json` ve Coinbase mumları (`ham/`, 16 MB). Panel ve 4 GB dakikalık veri silindi.
  v2'nin ayrılmış dönem tahminleri (`EXP-142_uzun/tah_2026-12-01_0.npz`, `_8s.npz`, 40 MB; yeniden kurma 14 dakika) sonraki sınamalar için tutuldu.
