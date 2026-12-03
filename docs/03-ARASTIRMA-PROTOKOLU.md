# Araştırma Protokolü

Her strateji fikri aynı yoldan geçer. Amaç: şans eseri iyi görünen stratejiyi, gerçekten avantajı olan
stratejiden ayırmak. Eşikler başlangıç önerisidir; değiştirilebilir ama **deney başlamadan önce** ve kayda
yazılarak.

---

## 1. Deneyin yaşam döngüsü

```
Fikir ─► Kayıt ─► Geliştirme ─► Doğrulama ─► Holdout ─► İleriye dönük paper ─► Küçük canlı
         (hipotez,  (ayar      (ayar yok,    (tek       (6-8 hafta,            (4-8 hafta,
          kriter)    serbest)    kontrol)     bakış)     ≥30 işlem)             en küçük boyut)
```

Her deneyin kayıttaki durumu şunlardan biri: **Fikir**, **Geliştiriliyor**, **Doğrulamada**,
**İleriye dönük teste hazır**, **İleriye dönük testte**, **Geçti**, **Kaldı**, **Yarım kaldı**, **Arşiv**.

## 2. Veriyi bölmek

- Zaman sırasına göre, örtüşmeden üç parça:
  - **Geliştirme** (ilk ~%60): istediğin kadar ayar yap.
  - **Doğrulama** (sonraki ~%20): ayar yapma, sadece kontrol et. Kötüyse geliştirmeye dön ve kayda yaz.
  - **Holdout** (son ~%20): **bir kez** bak. Sonucunu gördükten sonra parametre değiştirirsen holdout artık
    holdout değildir; kayda yaz. Bundan sonraki tek görülmemiş veri ileriye dönük paper testtir.
- Sonuçları örtüşmeyen pencerelerle (ör. 45 gün) raporla. Örtüşen pencereler aynı piyasa hareketini birden
  çok kez sayar ve stratejiyi olduğundan iyi gösterir (Haziran araştırmasının bulgusu).
- Tek sembolde çıkan avantaj "sembole özgü hipotez" olarak etiketlenir; genel strateji sayılmaz.

## 3. Maliyetler

- Varsayılan: komisyon 10 bps, kayma 2 bps, her giriş ve çıkışta.
- Stres testi: maliyetler 1,5 ve 2 katı.
- Vadeli işlemde fonlama ve likidasyon dahil:
  - `margin_mode: isolated`: bakım marjini varsayılan %1.
  - `funding_mode: historical`: Binance fonlama geçmişi. Geçmiş yoksa `fixed`, 1 bps / 8 saat.
  - Özette `liquidations` (likidasyonla kapanan işlem) ve `fundingFees` (net ödenen fonlama) görünür.
  - Kaldıraçlı bir sonuç bu iki ayar açık olmadan raporlanmaz. Marjin modeli kapalıyken kaldıraçlı
    zarar sermayeyi aşabilir, sermaye eksiye düşer; bu gerçek bir hesapta olmaz.
- Aynı mumda hem SL hem TP görülürse önce SL.
- Sinyal mumunun kapanışıyla üretilen sinyal, **bir sonraki mumun açılışında** işleme girer.
- **R:** bir işlemin riski = giriş fiyatı ile ilk SL arasındaki fark × adet (maliyetler hariç). İşlemin R'si
  = net kâr (maliyetler sonrası) / bu risk. SL'de kapanan işlem maliyetler yüzünden -1R'den biraz kötüdür.
  Girişte SL'si olmayan işlemin R'si yoktur; böyle bir strateji R kriterleriyle değerlendirilemez.
  Backtest özetinde `avgR` (işlem başına ortalama R), `totalR` ve `rTrades` (R'si olan işlem sayısı).
  Büyüklükten bağımsızdır; karşılaştırma için `position_sizing: risk` (ör. %1) önerilir, çünkü düşüş ve
  getiri de o zaman işlem başına sabit riske göre ölçülür.

## 4. "İleriye dönük teste hazır" kriterleri

| Metrik | Eşik |
|---|---|
| Kapanan işlem (geliştirme + doğrulama) | ≥ 100 |
| Kapanan işlem (holdout) | ≥ 30 |
| Holdout'ta işlem başına ortalama R, maliyet sonrası | > 0 |
| Aynı metrik, maliyet ×1,5 | > 0 |
| Holdout profit factor (maliyet sonrası) | ≥ 1,2 |
| Pozitif pencere oranı (örtüşmeyen) | ≥ %60 |
| Holdout en büyük düşüş | ≤ geliştirme döneminin 1,5 katı |
| Parametre komşuluğu: ana parametreler ±%20 değişince | PF > 1 kalıyor (sivri tepe değil, plato) |
| Canlıda yapılabilirlik | Spot hedefleniyorsa sadece long işlemler |

**Denenen varyant sayısı kayda yazılır.** 20'den fazla varyant içinden seçildiyse eşikler sıkılaşır:
holdout PF ≥ 1,4 ve toplam işlem ≥ 200. Çok deneme yapıp en iyisini seçmek, şansı avantaj sanmanın en
yaygın yoludur.

## 5. İleriye dönük paper test kriterleri

- Başlarken kaydet: backtest'ten beklenen işlem başına R, aylık işlem sayısı, en büyük düşüş.
- Süre: en az 6 hafta **ve** en az 30 kapanan işlem (hangisi daha geç dolarsa).
- **Geçti:** ortalama R > 0, sonuç backtest beklentisinin alt %10'unun üstünde, düşüş backtest'teki en
  büyük düşüşü aşmadı.
- **Kaldı:** düşüş backtest'teki en büyük düşüşü aşarsa test erken bitirilir. Bu "yarım kaldı" değil,
  "kaldı" sayılır.

## 6. Tuzak kontrol listesi

Her deney raporunda işaretle:

- [ ] **Geleceği görme:** Strateji her adımda sadece o ana kadarki mumları görüyor; giriş sonraki açılışta.
- [ ] **Repaint:** Pattern/indikatör sonradan değişebiliyorsa backtest adım adım yürütüldü
      (NexusTrade backtest motoru böyle çalışır; özel script'ler kontrol edilmeli).
- [ ] **Hayatta kalan yanlılığı:** Sembol listesi bugünün listesinden alındıysa, geçmişte listeden çıkmış
      coinler eksik; sonuç iyimser olabilir.
- [ ] **Aynı veride tekrar tekrar ayar:** Holdout'a kaç kez bakıldı? Kayda yazıldı mı?
- [ ] **Kaldıraçla hedefe ulaşmak:** Getiri kaldıraçla büyütüldüyse aynı oranda düşüş de büyür; likidasyon
      modellendi mi?
- [ ] **Az işlem:** 8 işlemde %37 kazanma oranı istatistiksel olarak hiçbir şey söylemez.
- [ ] **Maliyet:** Yüksek işlem sıklığında maliyetler avantajın büyük kısmını yiyebilir (Haziran bulgusu:
      Donchian ZEC'de maliyetsiz %0.38/gün, maliyetli %0.20/gün).

---

## 7. Deney şablonu

Yeni bir deney için aşağıdaki bloğu kopyala, [arastirma/DENEY-KAYDI.md](arastirma/DENEY-KAYDI.md)'nin
**Ayrıntılar** bölümüne ekle ve özet tablosuna bir satır yaz.

**Sonuç tablosu ve kriterler** `scripts/experiment_report.cjs` ile üretilir (F1-4, kullanım:
[00-BURADAN-BASLA.md](00-BURADAN-BASLA.md), "Deney raporu"). Raporun bu protokolü uygularken verdiği
kararlar:

- Strateji tüm aralıkta bir kez çalışır. İşlem, çıkış zamanının düştüğü parçaya yazılır. Böylece
  geliştirme metrikleri doğrulama ve holdout fiyatlarını, doğrulama metrikleri holdout fiyatlarını
  kullanmaz.
- Pencereler her parçanın içinde kesilir. Pozitif pencere: pencerenin sermaye getirisi > 0. Yarıdan kısa
  son pencere orana girmez. Kriterdeki oran gösterilen tüm pencerelerden (holdout gizliyse holdout hariç).
- Parametre komşuluğu geliştirme + doğrulama verisinde ölçülür; holdout'a bakılmaz.
- 20'den fazla varyantta "toplam işlem ≥ 200" üç parçanın toplamıdır.
- Holdout varsayılan olarak gizlidir. Her çalıştırma
  [arastirma/CALISTIRMALAR.md](arastirma/CALISTIRMALAR.md)'ye otomatik satır yazar (F1-5); holdout
  gösterilmeden önce yazılır.
- Holdout'a bakış: aynı deney numarası ya da aynı strateji dosyası için, holdout aralığı örtüşen ve
  holdout'u gösteren çalıştırma. Bakıldıktan sonra ayar (kod, parametre, sembol, periyot, büyüklük,
  kaldıraç) değiştiyse holdout kirlidir: "Holdout görülmemiş" kriteri kalır ve aday bu veriyle
  "İleriye dönük teste hazır" olamaz. Aynı ayarla tekrar bakmak kirletmez (sonuç aynı). Maliyet
  varsayımını (komisyon, kayma, fonlama, marjin modeli) değiştirmek ayar değişikliği sayılmaz.
- Aynı strateji dosyasının önceden sabitlenmiş birden çok adayı ayrı deney numarasıyla test edilebilir:
  hepsi holdout gizli çalıştırılıp kayda girdikten sonra bakılırsa birbirini kirletmez. Başka deneyin
  bakışından sonra kayda giren ayar (numara değiştirilse de) kirlidir; aynı deney içinde farklı ayarla
  her bakış kirletir.
- Denenen varyant: beyan edilen sayı ile kayıtta bu deneyin farklı ayar sayısının büyüğü. Deney
  numarası yoksa aynı strateji dosyasının bütün çalıştırmaları aynı deney sayılır.
- Deney sonucu olarak sadece kayda yazılmış çalıştırmalar sayılır. `--no-log` ile yapılan deneme
  kriterleri geçemez; arayüzdeki backtest kayda yazmaz ve deney sonucu sayılmaz.

```markdown
### EXP-0XX · <kısa ad>

- **Durum:** Fikir
- **Tarih:** başlangıç <YYYY-AA-GG>, bitiş <YYYY-AA-GG>
- **Hipotez:** <Neden bu stratejinin avantajı olmalı? Piyasada hangi davranışı yakalıyor? Tek cümle.>
- **Strateji dosyası ve commit:** `python/strategies/<dosya>.py` @ <git commit>
- **Semboller / periyot:** <...>
- **Veri bölümü:** geliştirme <tarih-tarih>, doğrulama <tarih-tarih>, holdout <tarih-tarih>
- **Parametreler:** <sabit değerler; aranan aralıklar>
- **Denenen varyant sayısı:** <sayı>
- **Maliyet varsayımı:** komisyon <bps>, kayma <bps>, fonlama <yok/sabit bps/geçmiş>, marjin <yok/izole, bakım %>, kaldıraç <x>
- **Geçti/kaldı kriteri:** <protokol 4. bölüm, ya da önceden yazılmış farklı eşikler>
- **Sonuç:**

  | Dönem | İşlem | Ort. R | PF | Pozitif pencere | En büyük düşüş |
  |---|---|---|---|---|---|
  | Geliştirme | | | | | |
  | Doğrulama | | | | | |
  | Holdout | | | | | |
  | Maliyet ×1,5 | | | | | |

- **Tuzak kontrol listesi:** <işaretlenen ve işaretlenemeyen maddeler>
- **Karar ve gerekçe:** <Geçti / Kaldı / Yarım kaldı, neden>
- **Rapor dosyaları:** `data/<...>.md`
- **Sonraki adım:** <...>
```
