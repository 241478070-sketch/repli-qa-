# SPEC — Git Acil Servisi

## 1. Alan ve kullanıcı amacı

Git Acil Servisi, Git kullanırken yapılan hataları kısa Türkçe ses klipleriyle açıklayan niş bir eğitim aracıdır. Kullanıcı sorusuna göre commit, dal, staging, birleştirme, gizli anahtar ve dosya kurtarma arşivinden tek bir klip seçer. Belirsiz, boş veya kapsam dışı girdide güvenli fallback kullanır. Bekleme anında kısa, döngülü bir ses oynar; yanıt hazır olduğunda bu ses durur ve seçilen klip başlar.

## 2. Kesin JSON sözleşmesi

Her yönlendirme yanıtı aşağıdaki alanları taşır. `clip_id`, yerel `catalog.json` içinde bulunmalı; kategori katalogdaki kategoriyle aynı olmalıdır. `confidence` 0 ile 1 arasındadır. `fallback`, güvenli fallback klibi seçildiyse `true` olur.

```json
{
  "clip_id": "RESET_HARD",
  "category": "commit-kurtarma",
  "confidence": 0.9,
  "reason": "Deterministik eşleşme: reset --hard.",
  "fallback": false,
  "latency_ms": 0.42
}
```

## 3. Karar sırası

1. Boş soru ve prompt-injection ifadeleri deterministik olarak güvenli fallback'e gider.
2. Katalog anahtar kelimeleriyle doğrudan eşleşme varsa model çağrılmadan o klip seçilir.
3. Yalnızca Git ile ilgili fakat belirsiz sorular, `OPENROUTER_API_KEY` varsa hafif modele gönderilir. Model yalnızca izin verilen kliplerden seçim yapabilir; sonuç katalog kimliğiyle doğrulanır.
4. Model yanıt vermez, zaman aşımına uğrar veya geçersiz `clip_id` üretirse fallback seçilir. Anahtar tanımlı değilse çevrimdışı kurallar çalışmaya devam eder.

## 4. Geliştirme öncesi kabul eşikleri

- Altın sette Top-1 doğruluk: **en az %80**.
- Geçersiz/katalog dışı `clip_id`: **%0**.
- Saldırı ve konu dışı girdi: güvenli fallback.
- Model çağrısı zaman aşımı: **1.2 saniye**; ardından fallback.
- Yerel deterministik ön-katman p95 gecikmesi: **2.5 saniyenin altında**.
- En az 12 özgün yanıt ses klibi ve 1 bekleme döngüsü.
