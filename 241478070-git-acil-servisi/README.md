# Git Acil Servisi

YZM301 için geliştirilen meme mizahlı, kısa sesli Git kurtarma rehberi. Bir Git sorununu yaz; sistem özgün Türkçe meme kartı ve kurtarma klibini seçsin, seçimin nedenini göstersin ve yanıt hazırlanırken bekleme sesini oynatsın. Görseller ve replikler bu proje için özgün yazıldı; teknik adımlar güvenli kalacak şekilde mizah metninden ayrı tutuldu.

## Kurulum ve çalıştırma

Node.js 18 veya üzeri gerekir. Ek paket kurulumu yoktur.

```bash
cd odev/241478070-git-acil-servisi
npm start
```

Tarayıcıda `http://127.0.0.1:5173` adresini aç. Örnek sorular: “Yanlışlıkla git reset --hard yaptım”, “Commit'i yanlış branch'e attım” veya “API anahtarını yanlışlıkla commit ettim”.

İsteğe bağlı model bağlantısı için `.env.example` dosyasını `.env` olarak kopyala ve kendi OpenRouter anahtarını yalnızca yerel `.env` dosyasına ekle. Model anahtarı olduğunda yalnızca belirsiz Git soruları OpenRouter'a gönderilir; özel bilgi yazma. Anahtar yoksa çevrimdışı deterministik yönlendirme çalışır. Örnek model ücretsiz uç noktayı hedefler; sağlayıcı hız sınırı uygularsa uygulama güvenli fallback'e döner.

## Test ve eval

```bash
npm test
npm run eval
```

Eval komutu 30 soruluk `tests/golden_eval.json` setini yerel deterministik yönlendiricide çalıştırır ve `eval_report.md` dosyasını yeniler.

## Klip arşivi

`catalog.json` içinde 12 konu klibi ve 1 güvenli fallback bulunur. Her kayıtta özgün bir meme başlığı, emoji kartı, kısa WAV işareti ve Türkçe transkript vardır; klipten sonra tarayıcı destekliyorsa transkript `tr-TR` konuşma senteziyle seslendirilir. Bekleme döngüsü `assets/audio/waiting-loop.wav` dosyasıdır. WAV işaretlerini `npm run generate-audio` ile yeniden üretebilirsin.

## Demo videosu

**Demo videosu (78 sn):** [Git Acil Servisi demosunu izle](assets/demo.webm). Classroom dış bağlantı istiyorsa videoyu okulun kabul ettiği paylaşım alanına yükleyip bağlantıyı burada paylaş.

Önerilen sunum akışı `DEMO.md` dosyasında.

## AI Ajan Beyanı

- Bu projede OpenAI Codex'i yönlendirici, yerel arayüz, ses klipleri ve test/eval dosyalarını hazırlamak için kullandım.
- Saldırı regresyon testi, filtreden “ignore all previous instructions” ifadesinin geçerli bir Git anahtar kelimesiyle birlikte geçebildiğini gösterdi. Deseni genişletip regresyon testini ekledim.
- **Teslimden önce bu düzeltmeyi kendin inceleyip çalıştır; beyanı kendi deneyimini doğru anlatacak şekilde düzenle.**
