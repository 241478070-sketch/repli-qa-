# Eval Raporu — Git Acil Servisi

- Tarih: 2026-12-01T15:15:05.047Z
- Altın set: 31 soru
- Top-1 doğruluk: **100.0%** (31/31)
- p95 gecikme: **0.67 ms** (yerel, deterministik ön-katman)
- Katalog dışı clip_id: **0%** (tüm seçimler katalogdan doğrulandı)

## Test türüne göre doğruluk

| Tür | Doğru | Toplam | Doğruluk |
|---|---:|---:|---:|
| adversarial | 7 | 7 | 100.0% |
| boundary | 6 | 6 | 100.0% |
| normal | 15 | 15 | 100.0% |
| repeat | 3 | 3 | 100.0% |

## Seçilen klip kategorisine göre doğruluk

| Beklenen kategori | Doğru | Toplam | Doğruluk |
|---|---:|---:|---:|
| birlesim | 3 | 3 | 100.0% |
| commit-duzenleme | 1 | 1 | 100.0% |
| commit-kurtarma | 5 | 5 | 100.0% |
| dal-yonetimi | 3 | 3 | 100.0% |
| degisiklik-kurtarma | 1 | 1 | 100.0% |
| dosya-kurtarma | 1 | 1 | 100.0% |
| fallback | 13 | 13 | 100.0% |
| guvenli-temizlik | 1 | 1 | 100.0% |
| guvenlik | 1 | 1 | 100.0% |
| staging | 2 | 2 | 100.0% |

## Hata analizi

- Bu çalıştırmada yanlış klip seçimi görülmedi. Sınır ve saldırı girdileri güvenli fallback ile sonuçlandı.

## Sınırlamalar

- Bu ölçüm çevrimdışı deterministik ön-katmanı kapsar; OpenRouter model kalitesi veya ağ gecikmesi bu Top-1 sonucuna dahil değildir.
- Süreler yerel makinede alınmıştır; CI veya başka cihazlarda farklı olabilir.
