# Çalıştırma kaydı

`scripts/experiment_report.cjs` her çalıştırmada buraya bir satır ekler (F1-5); elle düzenleme.
Aynı satırlar ayrıntılı olarak [calistirmalar.jsonl](calistirmalar.jsonl)'de. Deneyin kararı ve
gerekçesi [DENEY-KAYDI.md](DENEY-KAYDI.md)'ye elle yazılır; kurallar
[03-ARASTIRMA-PROTOKOLU.md](../03-ARASTIRMA-PROTOKOLU.md)'da.

- **Varyant:** beyan edilen (`--variants`); kayıttaki farklı ayar sayısı daha büyükse parantez içinde.
- **Holdout:** gizli ya da gösterildiyse kaçıncı bakış. **kirli:** bu holdout'a daha önce farklı bir
  strateji kodu ya da ayarla bakılmış; görülmemiş veri sayılmaz.
- **Sonuç sütunları:** maliyet ×1 ile işlem sayısı, işlem başına ortalama R, profit factor.

| Tarih (UTC) | Deney | Strateji @ commit | Semboller / periyot | Veri bölümü | Varyant | Holdout | Geliştirme | Doğrulama | Holdout sonucu | Kriter | Rapor |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-29 16:14 | EXP-019a DEMA long TRXUSDT 1h | dema_cross_trend.py @ d989e36 | TRXUSDT 1h | 2024-12-19 → 2026-11-28, holdout 2026-06-13'den | 1762 | gizli | 70 işlem, +0.601R, PF 1.49 | 20 işlem, +0.196R, PF 1.21 | gizli | kaldı | `data/experiments/EXP_019a_DEMA_long_TRXUSDT_1h_20261129-1614.md` |
| 2026-11-29 16:18 | EXP-019b Donchian EMA-egim ZECUSDT 1h | donchian_momentum.py @ d989e36 | ZECUSDT 1h | 2024-12-19 → 2026-11-28, holdout 2026-06-13'den | 1762 | gizli | 68 işlem, +0.345R, PF 1.53 | 21 işlem, +0.588R, PF 1.67 | gizli | kaldı | `data/experiments/EXP_019b_Donchian_EMA_egim_ZECUSDT_1h_20261129-1618.md` |
| 2026-11-29 16:21 | EXP-019c Donchian kirilim 0.30 ATR ZECUSDT 1h | donchian_momentum.py @ d989e36 | ZECUSDT 1h | 2024-12-19 → 2026-11-28, holdout 2026-06-13'den | 1762 | gizli | 87 işlem, +0.442R, PF 1.48 | 28 işlem, +0.759R, PF 1.55 | gizli | eksik | `data/experiments/EXP_019c_Donchian_kirilim_0_30_ATR_ZECUSDT_1h_20261129-1621.md` |
| 2026-11-29 16:22 | EXP-019a DEMA long TRXUSDT 1h | dema_cross_trend.py @ d989e36 | TRXUSDT 1h | 2024-12-19 → 2026-11-28, holdout 2026-06-13'den | 1762 | gösterildi (1. bakış) | 70 işlem, +0.601R, PF 1.49 | 20 işlem, +0.196R, PF 1.21 | 23 işlem, +0.286R, PF 1.10 | kaldı | `data/experiments/EXP_019a_DEMA_long_TRXUSDT_1h_20261129-1622.md` |
| 2026-11-29 16:26 | EXP-019b Donchian EMA-egim ZECUSDT 1h | donchian_momentum.py @ d989e36 | ZECUSDT 1h | 2024-12-19 → 2026-11-28, holdout 2026-06-13'den | 1762 | gösterildi (1. bakış) | 68 işlem, +0.345R, PF 1.53 | 21 işlem, +0.588R, PF 1.67 | 30 işlem, +0.158R, PF 1.13 | kaldı | `data/experiments/EXP_019b_Donchian_EMA_egim_ZECUSDT_1h_20261129-1626.md` |
| 2026-11-29 16:29 | EXP-019c Donchian kirilim 0.30 ATR ZECUSDT 1h | donchian_momentum.py @ d989e36 | ZECUSDT 1h | 2024-12-19 → 2026-11-28, holdout 2026-06-13'den | 1762 | gösterildi (2. bakış) | 87 işlem, +0.442R, PF 1.48 | 28 işlem, +0.759R, PF 1.55 | 37 işlem, +0.232R, PF 1.17 | kaldı | `data/experiments/EXP_019c_Donchian_kirilim_0_30_ATR_ZECUSDT_1h_20261129-1629.md` |
| 2026-11-30 19:24 | EXP-020 Tarayıcı V2 HTF Onay | harmonic_scanner_v2.py @ 9e11119 | 380 sembol 1h,4h (onay 4h,1d) | 2026-04-08 → 2026-11-29, holdout 2026-07-22'den | 311 | gösterildi (1. bakış) | 93 işlem, +0.165R, PF 1.44 | 9 işlem, +1.570R, PF 1.20 | 100 işlem, -0.372R, PF 0.54 | kaldı | `data/experiments/EXP_020_Tarayici_V2_HTF_Onay_20261130-1924.md` |
| 2026-12-01 15:51 | EXP-021 Günlük trend SMA long | daily_trend_sma_long.py @ 5fcb6f8 (commit edilmemiş değişiklik) | 10 sembol 1d | 2019-01-01 → 2026-11-30, holdout 2025-04-01'den | 1 | gizli | 374 işlem, +0.768R, PF 1.44 | 136 işlem, +0.962R, PF 2.94 | gizli | kaldı | `data/experiments/EXP_021_Gunluk_trend_SMA_long_20261201-1551.md` |
| 2026-12-01 15:52 | EXP-021 Günlük trend SMA long | daily_trend_sma_long.py @ 5fcb6f8 (commit edilmemiş değişiklik) | 10 sembol 1d | 2019-01-01 → 2026-11-30, holdout 2025-04-01'den | 1 | gösterildi (1. bakış) | 374 işlem, +0.768R, PF 1.44 | 136 işlem, +0.962R, PF 2.94 | 110 işlem, +0.026R, PF 0.89 | kaldı | `data/experiments/EXP_021_Gunluk_trend_SMA_long_20261201-1552.md` |
| 2026-12-01 23:58 | EXP-022 Turtle 4h long short 30 vadeli | donchian_turtle_ls.py @ 1bc0fd3 (commit edilmemiş değişiklik) | 30 sembol 4h | 2024-06-20 → 2026-11-30, holdout 2026-06-20'den | 1 | gizli | 495 işlem, +0.163R, PF 0.95 | 204 işlem, +0.210R, PF 1.26 | gizli | kaldı | `data/experiments/EXP_022_Turtle_4h_long_short_30_vadeli_20261201-2358.md` |
| 2026-12-02 00:00 | EXP-022 Turtle 4h long short 30 vadeli | donchian_turtle_ls.py @ 1bc0fd3 (commit edilmemiş değişiklik) | 30 sembol 4h | 2024-06-20 → 2026-11-30, holdout 2026-06-20'den | 1 | gösterildi (1. bakış) | 495 işlem, +0.163R, PF 0.95 | 204 işlem, +0.210R, PF 1.26 | 152 işlem, +0.617R, PF 2.11 | kaldı | `data/experiments/EXP_022_Turtle_4h_long_short_30_vadeli_20261202-0000.md` |
