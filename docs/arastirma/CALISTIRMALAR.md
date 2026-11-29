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
