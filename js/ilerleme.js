// İlerleme: seviye, balık, görev, rozet, rüya. Ekrana dokunmaz; testler/ilerleme.test.mjs sınar.
const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
const sayi = (x, v = 0) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : v);
const nesne = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});

export const ESIKLER = [0, 40, 110, 220, 380, 600, 900, 1300, 1800, 2500];
export const UNVANLAR = ['Yabancı insan', 'Mama stajyeri', 'Geçici eleman', 'Kum kabı müdürü', 'Onaylı kucak',
  'Resmî okşayıcı', 'Kıdemli insan', 'Suç ortağı', 'Aile', 'Tek sahip'];
export const BALIK_TAVAN = 45;

// tur: bas / yuz / boyun / zemin · fiyat 0 = baştan açık
export const ESYALAR = [
  { id: 'bere', tur: 'bas', ad: 'Yılbaşı beresi', fiyat: 0 },
  { id: 'parti', tur: 'bas', ad: 'Parti şapkası', fiyat: 0 },
  { id: 'tac', tur: 'bas', ad: 'Taç', fiyat: 0 },
  { id: 'fiyonk', tur: 'bas', ad: 'Fiyonk', fiyat: 0 },
  { id: 'simit', tur: 'bas', ad: 'Simit', fiyat: 40 },
  { id: 'mantar', tur: 'bas', ad: 'Mantar', fiyat: 70 },
  { id: 'kulaklik', tur: 'bas', ad: 'Kulaklık', fiyat: 90 },
  { id: 'balikci', tur: 'bas', ad: 'Balık (canlı değil)', fiyat: 110, seviye: 3 },
  { id: 'cam', tur: 'bas', ad: 'Yılbaşı ağacı', fiyat: 130, seviye: 3 },
  { id: 'sihirbaz', tur: 'bas', ad: 'Sihirbaz şapkası', fiyat: 160, seviye: 4 },
  { id: 'boynuz', tur: 'bas', ad: 'Küçük boynuzlar', fiyat: 180, seviye: 5 },
  { id: 'hale', tur: 'bas', ad: 'Hale', fiyat: 220, seviye: 6 },
  { id: 'kasik', tur: 'bas', ad: 'Borçlu kaşık', fiyat: 0, odul: 'ruya' },
  { id: 'gozluk', tur: 'yuz', ad: 'Güneş gözlüğü', fiyat: 0 },
  { id: 'biyik', tur: 'yuz', ad: 'Bıyık', fiyat: 45 },
  { id: 'kalpgoz', tur: 'yuz', ad: 'Kalp gözlük', fiyat: 80 },
  { id: 'monokl', tur: 'yuz', ad: 'Monokl', fiyat: 120, seviye: 4 },
  { id: 'isimlik', tur: 'boyun', ad: 'Künyen', fiyat: 0 },
  { id: 'papyon', tur: 'boyun', ad: 'Papyon', fiyat: 30 },
  { id: 'atki', tur: 'boyun', ad: 'Atkı', fiyat: 55 },
  { id: 'can', tur: 'boyun', ad: 'Çan', fiyat: 75 },
  { id: 'kravat', tur: 'boyun', ad: 'Vergi kravatı', fiyat: 100, seviye: 3 },
  { id: 'oda', tur: 'zemin', ad: 'Oda', fiyat: 0 },
  { id: 'yildiz', tur: 'zemin', ad: 'Çatı', fiyat: 0 },
  { id: 'kar', tur: 'zemin', ad: 'Kar', fiyat: 0 },
  { id: 'disko', tur: 'zemin', ad: 'Disko', fiyat: 0 },
  { id: 'bulut', tur: 'zemin', ad: 'Bulutlar', fiyat: 0 },
  { id: 'mutfak', tur: 'zemin', ad: 'Mutfak', fiyat: 120 },
  { id: 'tokyo', tur: 'zemin', ad: 'Tokyo', fiyat: 180, seviye: 3 },
  { id: 'deniz', tur: 'zemin', ad: 'Deniz dibi', fiyat: 220, seviye: 4 },
];
// Kedinin görünüşü: hepsi baştan açık, fiyatsız.
export const DESENLER = [['sade', 'Sade'], ['cizgi', 'Çizgili'], ['leke', 'Lekeli'], ['ucrenk', 'Üç renk'], ['cil', 'Çilli']];
export const GOZLER = [['#231b33', 'Siyah'], ['#2f7fd6', 'Mavi'], ['#2f9e5b', 'Yeşil'], ['#c9821c', 'Bal'], ['#8a4fd0', 'Mor']];
const listede = (l, x) => (l.some(([id]) => id === x) ? x : l[0][0]);
const esyaBul = (id) => ESYALAR.find((e) => e.id === id);

// Birlikte yapılan ilk şeyler tarihiyle deftere yazılır.
export const ILKLER = { dokun: 'İlk dokunuş', oksa: 'İlk okşama', saril: 'İlk sarılma', mama: 'İlk mama', uyku: 'İlk uyku', oyun: 'İlk oyun', foto: 'İlk fotoğraf', sinek: 'İlk av', dilek: 'İlk dilek', kacis: 'İlk kavga' };

export const OYUNLAR = [
  { id: 'lazer', ad: 'Lazer', bolen: 8 },
  { id: 'itme', ad: 'Masadan itme', bolen: 12 },
  { id: 'yagmur', ad: 'Balık yağmuru', bolen: 2 },
  { id: 'ruya', ad: 'Rüya uçuşu', bolen: 3 },
  { id: 'hafiza', ad: 'Işık hafızası', bolen: 0.45 },
];

export const OLAYLAR = ['dokun', 'oksa', 'gidik', 'saril', 'mama', 'uyku', 'oyun', 'giyin', 'kacis', 'foto', 'sinek', 'dilek', 'gobek', 'salla', 'kirilan', 'kacirma'];

export const GOREVLER = {
  oksa: { ad: 'Otistik Pamuk’u 3 kere okşa', olay: 'oksa', hedef: 3 },
  gidik: { ad: 'Onu bir kere gıdıkla', olay: 'gidik', hedef: 1 },
  saril: { ad: '2 kere sarıl', olay: 'saril', hedef: 2 },
  mama: { ad: 'Bir öğün mama ver', olay: 'mama', hedef: 1 },
  oyun: { ad: '3 oyun oyna', olay: 'oyun', hedef: 3 },
  giyin: { ad: 'Kıyafetini değiştir', olay: 'giyin', hedef: 1 },
  uyku: { ad: 'Onu bir kere uyut', olay: 'uyku', hedef: 1 },
  kirilan: { ad: 'Masadan 6 eşya it', olay: 'kirilan', hedef: 6 },
  foto: { ad: 'Fotoğrafını çek', olay: 'foto', hedef: 1 },
  dokun: { ad: '15 kere dokun', olay: 'dokun', hedef: 15 },
};
const GOREV_BALIK = 20, GOREV_XP = 12, HEPSI_BALIK = 35;

const s = (k, o) => k.sayac[o] || 0;
export const ROZETLER = [
  { id: 'merhaba', ad: 'Merhaba', ipucu: 'Otistik Pamuk’a ilk kez dokun', kosul: (k) => s(k, 'dokun') >= 1 },
  { id: 'mirr', ad: 'Mırr makinesi', ipucu: '25 kere okşa', kosul: (k) => s(k, 'oksa') >= 25 },
  { id: 'kucak', ad: 'Sıcak kucak', ipucu: '15 kere sarıl', kosul: (k) => s(k, 'saril') >= 15 },
  { id: 'tuzak', ad: 'Tuzağa düştü', ipucu: 'Göbeğe dokun. Cesaretin varsa.', kosul: (k) => s(k, 'gobek') >= 1 },
  { id: 'pisman', ad: 'Pişman', ipucu: 'Onu evden kaçır', kosul: (k) => s(k, 'kacis') >= 1 },
  { id: 'asci', ad: 'Aşçıbaşı', ipucu: '20 öğün mama ver', kosul: (k) => s(k, 'mama') >= 20 },
  { id: 'sinek', ad: 'Sinek avcısı', ipucu: 'Odaya giren sineği 5 kere yakala', kosul: (k) => s(k, 'sinek') >= 5 },
  { id: 'dilek', ad: 'Dilek tuttum', ipucu: 'Kayan yıldıza dokun', kosul: (k) => s(k, 'dilek') >= 1 },
  { id: 'foto', ad: 'Basın mensubu', ipucu: '5 fotoğraf çek', kosul: (k) => s(k, 'foto') >= 5 },
  { id: 'suc', ad: 'Suç dosyası', ipucu: 'Masadan toplam 50 eşya it', kosul: (k) => s(k, 'kirilan') >= 50 },
  { id: 'kacak', ad: 'Yakalanmaz', ipucu: 'Masadan itmede 300 puan', kosul: (k) => (k.rekor.itme || 0) >= 300 },
  { id: 'isik', ad: 'Fil hafızası', ipucu: 'Işık hafızasında 8. tura ulaş', kosul: (k) => (k.rekor.hafiza || 0) >= 8 },
  { id: 'pilot', ad: 'Vergi kaçakçısı', ipucu: 'Rüya uçuşunda 60 puan', kosul: (k) => (k.rekor.ruya || 0) >= 60 },
  { id: 'yagmur', ad: 'Şemsiyesiz', ipucu: 'Balık yağmurunda 60 puan', kosul: (k) => (k.rekor.yagmur || 0) >= 60 },
  { id: 'lazer', ad: 'Ezeli düşman', ipucu: 'Lazerde 250 puan', kosul: (k) => (k.rekor.lazer || 0) >= 250 },
  { id: 'dolap', ad: 'Moda ikonu', ipucu: 'Dolapta 18 eşya biriktir', kosul: (k) => ESYALAR.filter((e) => sahipMi(k, e.id)).length >= 18 },
  { id: 'kasik', ad: 'Borç kapandı', ipucu: 'Rüya defterini bitir', kosul: (k) => k.ruya.length >= RUYA_SAYISI },
  { id: 'tek', ad: 'Tek sahip', ipucu: 'Son unvana ulaş', kosul: (k) => k.xp >= ESIKLER[ESIKLER.length - 1] },
];

export const RUYA_SAYISI = 12;
const RUYA_BEKLE = 8 * 60e3;

// Kaydı (eski sürüm, bozuk ya da boş olabilir) oyunun beklediği hale getirir.
export function hazirla(h) {
  const k = nesne(h);
  const g = nesne(k.giysi);
  const eski = k.giysi ? null : k.aks; // v3'te tek takı yuvası vardı
  const gecerli = (id, tur) => (esyaBul(id)?.tur === tur ? id : null);
  k.giysi = {
    bas: gecerli(g.bas, 'bas') || gecerli(eski, 'bas') || 'yok',
    yuz: gecerli(g.yuz, 'yuz') || gecerli(eski, 'yuz') || 'yok',
    boyun: gecerli(g.boyun, 'boyun') || 'yok',
  };
  if (esyaBul(k.zemin)?.tur !== 'zemin') k.zemin = 'oda';
  k.balik = Math.floor(sayi(k.balik)); k.xp = Math.floor(sayi(k.xp));
  k.tokluk = sinirla(sayi(k.tokluk, 70), 0, 100);
  k.mutluluk = sinirla(sayi(k.mutluluk, 70), 0, 100);
  k.sarj = sinirla(sayi(k.sarj, 100), 0, 100);
  if (!/^(#[0-9a-f]{6}|gokkusagi)$/.test(k.renk)) delete k.renk;
  k.desen = listede(DESENLER, k.desen); k.goz = listede(GOZLER, k.goz);
  if (!tarihVar(k.dogum)) delete k.dogum;
  if (k.tarih !== undefined && Number.isNaN(Date.parse(k.tarih))) delete k.tarih;
  for (const a of ['ziyaret', 'sonZiyaret', 'zaman', 'no']) if (k[a] !== undefined) k[a] = sayi(k[a]);
  for (const a of ['esya', 'rekor', 'rozet', 'sayac', 'ayar', 'gunluk', 'ilkler']) k[a] = nesne(k[a]);
  for (const a of ['rekor', 'sayac']) for (const x of Object.keys(k[a])) k[a][x] = sayi(k[a][x]);
  k.ruya = Array.isArray(k.ruya) ? [...new Set(k.ruya)].filter((i) => Number.isInteger(i) && i >= 0 && i < RUYA_SAYISI) : [];
  if (!Array.isArray(nesne(k.gorev).liste)) k.gorev = { gun: '', liste: [] };
  return k;
}

// 'AA-GG' biçiminde gerçek bir gün mü? (29 Şubat olur)
const tarihVar = (d) => { const m = /^(\d\d)-(\d\d)$/.exec(d); return !!m && +m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && +m[2] <= new Date(2024, +m[1], 0).getDate(); };
export function dogumGunuMu(k, t) {
  if (!tarihVar(k.dogum)) return false;
  const d = new Date(t), [ay, gun] = k.dogum.split('-').map(Number);
  return d.getMonth() + 1 === ay && d.getDate() === Math.min(gun, new Date(d.getFullYear(), ay, 0).getDate());
}

export function seviye(xp) {
  let i = 0;
  while (i + 1 < ESIKLER.length && xp >= ESIKLER[i + 1]) i++;
  const son = i === ESIKLER.length - 1;
  return { no: i + 1, unvan: UNVANLAR[i], oran: son ? 1 : (xp - ESIKLER[i]) / (ESIKLER[i + 1] - ESIKLER[i]), kalan: son ? 0 : ESIKLER[i + 1] - xp };
}
// Yakınlık ekler; seviye atlandıysa yeni seviyeyi döndürür.
export function yakinlik(k, n) {
  const once = seviye(k.xp).no;
  k.xp += n;
  const y = seviye(k.xp);
  return y.no > once ? y : null;
}

export function zamanGecir(k, simdi, uyuyor = false) {
  const saat = k.zaman ? Math.max(0, (simdi - k.zaman) / 36e5) : 0;
  k.tokluk = sinirla(k.tokluk - saat * 5, 0, 100);
  k.mutluluk = sinirla(k.mutluluk - saat * 3, 0, 100);
  // Uyurken dakikada %40 dolar; uyanıkken kendi haline bırakılırsa yavaşça dolar (lamba prizde).
  k.sarj = sinirla(k.sarj + saat * (uyuyor ? 2400 : 60), 0, 100);
  k.zaman = simdi;
}

export function sahipMi(k, id) {
  const e = esyaBul(id);
  if (!e) return false;
  if (e.odul === 'ruya') return k.ruya.length >= RUYA_SAYISI;
  return e.fiyat === 0 || !!k.esya[id];
}
export function satinAl(k, id) {
  const e = esyaBul(id);
  if (!e || e.odul) return 'odul';
  if (sahipMi(k, id)) return 'var';
  if (e.seviye && seviye(k.xp).no < e.seviye) return 'seviye';
  if (k.balik < e.fiyat) return 'balik';
  k.balik -= e.fiyat; k.esya[id] = 1;
  return 'tamam';
}

// Gün, gece kuşları için 05:00'te döner.
export function gunAnahtari(t) {
  const d = new Date(t - 5 * 36e5);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function gunlukHediye(k, t) {
  const bugun = gunAnahtari(t);
  if (k.gunluk.gun === bugun) return null;
  const seri = k.gunluk.gun === gunAnahtari(t - 864e5) ? sayi(k.gunluk.seri) + 1 : 1;
  k.gunluk = { gun: bugun, seri };
  const balik = 20 + Math.min(seri, 7) * 5;
  k.balik += balik;
  return { balik, seri };
}

export function gorevleriYenile(k, t) {
  const gun = gunAnahtari(t);
  if (k.gorev.gun === gun && k.gorev.liste.length === 3 && k.gorev.liste.every((g) => GOREVLER[g?.id])) return;
  let x = [...gun].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const havuz = Object.keys(GOREVLER), liste = [];
  while (liste.length < 3) { x = (x * 1103515245 + 12345) >>> 0; liste.push({ id: havuz.splice((x >>> 8) % havuz.length, 1)[0], n: 0 }); }
  k.gorev = { gun, liste };
}

function rozetBak(k) {
  const yeni = ROZETLER.filter((r) => !k.rozet[r.id] && r.kosul(k)).map((r) => r.id);
  yeni.forEach((id) => { k.rozet[id] = 1; k.balik += 15; });
  return yeni;
}
// Bir şey oldu: sayaçları, görevleri ve rozetleri işler.
export function olay(k, ad, n = 1, t = Date.now()) {
  gorevleriYenile(k, t);
  if (ILKLER[ad] && !k.sayac[ad]) k.ilkler[ad] = gunAnahtari(t);
  k.sayac[ad] = (k.sayac[ad] || 0) + n;
  const gorevler = []; let seviyeAtladi = null, hepsi = false;
  for (const g of k.gorev.liste) {
    const G = GOREVLER[g.id];
    if (G.olay !== ad || g.n >= G.hedef) continue;
    g.n = Math.min(G.hedef, g.n + n);
    if (g.n >= G.hedef) { gorevler.push(g.id); k.balik += GOREV_BALIK; seviyeAtladi = yakinlik(k, GOREV_XP) || seviyeAtladi; }
  }
  if (gorevler.length && k.gorev.liste.every((g) => g.n >= GOREVLER[g.id].hedef)) { hepsi = true; k.balik += HEPSI_BALIK; }
  return { gorevler, hepsi, rozetler: rozetBak(k), seviye: seviyeAtladi };
}

export function oyunBitti(k, id, puan, t = Date.now()) {
  const o = OYUNLAR.find((x) => x.id === id);
  const balik = puan > 0 ? Math.round(sinirla(puan / o.bolen, 2, BALIK_TAVAN)) : 0;
  const rekor = puan > (k.rekor[id] || 0);
  if (rekor) k.rekor[id] = puan;
  k.balik += balik;
  const s1 = yakinlik(k, 6 + Math.round(balik / 3));
  const o2 = olay(k, 'oyun', 1, t);
  return { ...o2, balik, rekor, seviye: o2.seviye || s1 };
}

export function ruyaGor(k, t) {
  if (k.ruya.length >= RUYA_SAYISI || (k.ruyaZaman && t - k.ruyaZaman < RUYA_BEKLE && t >= k.ruyaZaman)) return null;
  let i = 0; while (k.ruya.includes(i)) i++;
  k.ruya.push(i); k.ruyaZaman = t;
  return i;
}

// Yedek: telefon tarayıcısı verileri silerse (iPhone 7 gün girilmezse silebilir) geri yüklemek için.
const YEDEK = ['sahip', 'tarih', 'ziyaret', 'renk', 'zemin', 'giysi', 'balik', 'xp', 'esya', 'rekor', 'rozet', 'sayac', 'ruya', 'gunluk', 'ayar', 'desen', 'goz', 'dogum', 'ilkler', 'gorev', 'defterGun', 'tokluk', 'mutluluk', 'sarj', 'zaman', 'ruyaZaman', 'yilbasi', 'dogumYil'];
export function yedekYaz(k) {
  const o = {}; YEDEK.forEach((a) => { if (k[a] !== undefined) o[a] = k[a]; });
  return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
// Yapıştırılan şey kod, link ya da linkin geçtiği bir mesaj olabilir. Mesajlaşma uygulaması kodu satırlara böldüyse birleştirilir.
export function yedekOku(m) {
  m = String(m ?? ''); const l = /yedek=([\w\s-]+)/.exec(m)?.[1] ?? m;
  return yedekCoz(l.trim().split(/\s/)[0]) || yedekCoz(l.replace(/\s+/g, ''));
}
function yedekCoz(m) {
  try {
    const h = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));
    if (!h || typeof h.sahip !== 'string') return null;
    const o = {}; YEDEK.forEach((a) => { if (h[a] !== undefined) o[a] = h[a]; });
    return hazirla(o);
  } catch { return null; }
}
