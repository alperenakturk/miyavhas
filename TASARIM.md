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

- Sahip bir kere seçilir ve kilitlenir; isim ve ışık rengi seçili gelmez, ilk açan seçer. Kayıt anahtarı `miyav.v2`; eski kayıt bozulmadan devam eder.
- Kayıt üç kopya durur (`js/kayit.js`): asıl, önceki sağlam kopya, IndexedDB aynası. Eski sekme yeni kaydın üstüne yazamaz. Taşıma: Ayarlar → link; gelen kayıt sorulmadan yerleşmez, eskisi geri alınabilir.
- Her cümlenin sesi ve `ses/zaman.json`'da zaman çizelgesi olur; yazı sesin süresine göre akar, test bunu denetler.
- Kedi sözünü bitirir: konuşurken gelen dokunuş yeni cümle başlatmaz (`app.js` içinde `tepki`). Yalnızca evden kaçış, yeni bir ekran ya da sahibinin seçtiği rüya araya girebilir.
- Lazer oyun değil oyuncaktır: puan, balık, yakınlık, görev, rozet vermez. Işık sabit durursa kedi sıkılır.
- Kedinin adı her yerde “Otistik Pamuk”.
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
| `js/oyunlar.js` | 4 mini oyun + lazer (oyuncak) |
| `js/ilerleme.js` | Seviye, balık, görev, rozet, rüya (ekransız, testli) |
| `js/kayit.js` | Kayıt: kopyalar, sekmeler arası uyum, taşıma |
| `js/zaman.js` | Yazıyı sese göre ilerletme |
| `js/arayuz.js` | Paneller ve düğmeler |
| `js/ses.js` | Ses efektleri, kedi dili, müzik |

Test: `node --test testler/*.test.mjs`

## Yayınlama

1. Cümle eklediysen (listenin **sonuna**): `python3 -I araclar/ses_uret.py --ses <ID>` (`oyun.json` için `--oyun`), sonra `python3 -I araclar/zaman_uret.py`.
2. `python3 -I araclar/surum.py` (telefon eski ve yeni dosyaları karıştırmasın).
3. Testler, commit, push. GitHub Pages `main`'den yayınlar.

## Değerlendirilen yollar

- **Canvas 2D (seçilen):** bağımlılık yok, jöle fiziği ve ışık için yeterli, eski telefonda da akıcı.
- SVG + CSS (eski hali): yüzler ve hareketler arasında yumuşak geçiş yapılamıyor.
- Three.js: ~600 KB ek yük; NFC okutulunca hemen açılması gereken bir hediye için fazla.
