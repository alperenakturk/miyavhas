# Kedi oyunu: tasarım

Telefonda (NFC ile) açılan, sunucusuz, kurulumsuz bir kedi oyunu. Düz HTML + CSS + JS; derleme adımı ve dış bağımlılık yok.

## Fikir

Kedi bir **silikon lamba**. Oyunun her yeri bundan çıkar:
- Gövde jöle gibi: basılan yer çöker, zıplayınca yaylanır, şapka geriden gelir.
- Oyundaki tek gerçek ışık kaynağı odur: rengi değişince oda da o renge boyanır, uyuyunca oda kararır.
- Düğmeler de aynı malzemeden: içten aydınlanan beyaz silikon.

## Döngü

Sev / besle / oyna → yakınlık (seviye) + balık (para) → şapka, yer, unvan, rüya → yeni tepki.
Hiçbir şey oyuncuyu cezalandırmaz: kedi acıkınca söylenir, ölmez, gitmez.

## Korunan kurallar

- Sahip bir kere seçilir ve kilitlenir. Kayıt anahtarı `miyav.v2`; eski kayıt bozulmadan devam eder.
- `#gelistirici` / `#normal` aynı.
- `cumleler.json` ve ses dosyası adları değişmedi. Yeni cümleler `oyun.json`'da (seslendirme karakter bütçesi bozulmasın diye ayrı).
- Site herkese açık: özel bilgi yazılmaz.

## Dosyalar

| Dosya | İş |
|---|---|
| `app.js` | Akış: uyanma, sahiplenme, dokunma, konuşma, oda |
| `js/kedi.js` | Jöle gövde fiziği, yüz, çizim |
| `js/aksesuar.js` | Şapka, gözlük, boyun |
| `js/sahne.js` | Odalar, ışık, gökyüzü |
| `js/parcacik.js` | Kalp, kıvılcım, kırıntı |
| `js/oyunlar.js` | 5 mini oyun |
| `js/ilerleme.js` | Seviye, balık, görev, rozet, rüya (ekransız, testli) |
| `js/arayuz.js` | Paneller ve düğmeler |
| `js/ses.js` | Ses efektleri, kedi dili, müzik |

Test: `node --test testler/*.test.mjs`

## Değerlendirilen yollar

- **Canvas 2D (seçilen):** bağımlılık yok, jöle fiziği ve ışık için yeterli, eski telefonda da akıcı.
- SVG + CSS (eski hali): yüzler ve hareketler arasında yumuşak geçiş yapılamıyor.
- Three.js: ~600 KB ek yük; NFC okutulunca hemen açılması gereken bir hediye için fazla.
