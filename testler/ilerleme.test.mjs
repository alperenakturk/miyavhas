import test from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../js/ilerleme.js';

const yeni = () => I.hazirla({ sahip: 'Bora' });
const GUN = 864e5;
const ogle = new Date(2026, 11, 17, 12).getTime();

test('eski kayıt (v3) bozulmadan taşınır', () => {
  const k = I.hazirla({ sahip: 'Nevin', renk: '#ff5d5d', aks: 'gozluk', zemin: 'kar', tokluk: 40, mutluluk: 55, zaman: 5, ziyaret: 3 });
  assert.equal(k.sahip, 'Nevin'); assert.equal(k.zemin, 'kar'); assert.equal(k.tokluk, 40); assert.equal(k.ziyaret, 3);
  assert.equal(k.giysi.yuz, 'gozluk'); assert.equal(k.giysi.bas, 'yok');
  assert.equal(I.hazirla({ aks: 'tac' }).giysi.bas, 'tac');
});
test('bozuk kayıt oyunu çökertmez', () => {
  const k = I.hazirla({ balik: 'çok', xp: -5, giysi: 7, esya: null, rekor: 'x', tokluk: NaN });
  assert.equal(k.balik, 0); assert.equal(k.xp, 0); assert.equal(k.giysi.bas, 'yok'); assert.ok(k.tokluk >= 0);
});
test('seviye yakınlıkla artar ve son seviyede durur', () => {
  assert.equal(I.seviye(0).no, 1);
  assert.equal(I.seviye(I.ESIKLER[1]).no, 2);
  assert.equal(I.seviye(I.ESIKLER[1] - 1).no, 1);
  const son = I.seviye(1e9); assert.equal(son.no, I.ESIKLER.length); assert.equal(son.oran, 1);
});
test('yakinlik atlanan seviyeyi bildirir', () => {
  const k = yeni();
  assert.equal(I.yakinlik(k, 5), null);
  assert.equal(I.yakinlik(k, I.ESIKLER[1]).no, 2);
});
test('tokluk/mutluluk zamanla azalır ama eksiye düşmez; uykuda şarj dolar', () => {
  const k = yeni(); I.zamanGecir(k, ogle); const t = k.tokluk;
  I.zamanGecir(k, ogle + 2 * 36e5); assert.ok(k.tokluk < t);
  I.zamanGecir(k, ogle + 90 * GUN); assert.ok(k.tokluk >= 0 && k.mutluluk >= 0);
  k.sarj = 10; I.zamanGecir(k, ogle + 90 * GUN + 60e3, true); assert.ok(k.sarj > 10);
});
test('saat geri alınırsa değerler fırlamaz', () => {
  const k = yeni(); I.zamanGecir(k, ogle); const t = k.tokluk; I.zamanGecir(k, ogle - GUN); assert.ok(k.tokluk <= t);
});
test('satın alma: balık yetmezse olmaz, yeterse düşer, iki kere alınmaz', () => {
  const k = yeni(); const e = I.ESYALAR.find((x) => x.fiyat > 0);
  assert.equal(I.satinAl(k, e.id), 'balik'); k.balik = e.fiyat + 3;
  assert.equal(I.satinAl(k, e.id), 'tamam'); assert.equal(k.balik, 3); assert.ok(I.sahipMi(k, e.id));
  assert.equal(I.satinAl(k, e.id), 'var'); assert.equal(k.balik, 3);
});
test('seviye isteyen eşya erken alınamaz', () => {
  const k = yeni(); k.balik = 9999; const e = I.ESYALAR.find((x) => x.seviye > 1 && x.fiyat > 0);
  assert.equal(I.satinAl(k, e.id), 'seviye'); k.xp = 1e6; assert.equal(I.satinAl(k, e.id), 'tamam');
});
test('eskiden ücretsiz olan her şey hâlâ ücretsiz', () => {
  const k = yeni();
  for (const id of ['bere', 'parti', 'tac', 'fiyonk', 'gozluk', 'oda', 'yildiz', 'kar', 'disko', 'bulut']) assert.ok(I.sahipMi(k, id), id);
});
test('günlük hediye günde bir; seri bozulunca baştan', () => {
  const k = yeni();
  const a = I.gunlukHediye(k, ogle); assert.ok(a.balik > 0); assert.equal(a.seri, 1);
  assert.equal(I.gunlukHediye(k, ogle + 3600e3), null);
  assert.equal(I.gunlukHediye(k, ogle + GUN).seri, 2);
  assert.equal(I.gunlukHediye(k, ogle + 5 * GUN).seri, 1);
});
test('gün 05:00 da döner', () => {
  assert.equal(I.gunAnahtari(new Date(2026, 11, 18, 4, 59).getTime()), '2026-12-17');
  assert.equal(I.gunAnahtari(new Date(2026, 11, 18, 5, 0).getTime()), '2026-12-18');
});
test('her gün 3 farklı görev; bitince ödül bir kez', () => {
  const k = yeni(); I.gorevleriYenile(k, ogle);
  assert.equal(new Set(k.gorev.liste.map((g) => g.id)).size, 3);
  const g = k.gorev.liste[0], t = I.GOREVLER[g.id]; const once = k.balik;
  let biten = []; for (let i = 0; i < t.hedef + 3; i++) biten.push(...I.olay(k, t.olay, 1, ogle).gorevler);
  assert.equal(biten.filter((x) => x === g.id).length, 1); assert.ok(k.balik > once);
  I.gorevleriYenile(k, ogle + GUN); assert.ok(k.gorev.liste.every((x) => x.n === 0));
});
test('görev seçimi uzun süre boyunca geçerli kalır', () => {
  for (let i = 0; i < 400; i++) { const k = yeni(); I.gorevleriYenile(k, ogle + i * GUN); assert.equal(new Set(k.gorev.liste.map((g) => g.id)).size, 3); assert.ok(k.gorev.liste.every((g) => I.GOREVLER[g.id])); }
});
test('rozet bir kere kazanılır', () => {
  const k = yeni(); const r1 = I.olay(k, 'dokun', 1, ogle).rozetler; assert.ok(r1.includes('merhaba'));
  assert.ok(!I.olay(k, 'dokun', 1, ogle).rozetler.includes('merhaba'));
});
test('her rozet kazanılabilir', () => {
  const k = yeni(); k.xp = 1e6; k.esya = Object.fromEntries(I.ESYALAR.map((e) => [e.id, 1])); k.ruya = [...Array(I.RUYA_SAYISI).keys()];
  for (const o of I.OLAYLAR) I.olay(k, o, 5000, ogle);
  for (const o of I.OYUNLAR) I.oyunBitti(k, o.id, 1e6, ogle);
  I.olay(k, 'dokun', 1, ogle);
  assert.deepEqual(I.ROZETLER.filter((r) => !k.rozet[r.id]).map((r) => r.id), []);
});
test('oyun sonucu: rekor, balık, sıfır puan', () => {
  const k = yeni(); const o = I.OYUNLAR[0].id;
  const a = I.oyunBitti(k, o, 50, ogle); assert.ok(a.rekor); assert.ok(a.balik > 0);
  assert.ok(!I.oyunBitti(k, o, 20, ogle).rekor); assert.equal(k.rekor[o], 50);
  const once = JSON.stringify(k), b = I.oyunBitti(k, o, 0, ogle); assert.equal(b.balik, 0); assert.equal(JSON.stringify(k), once); // aç-kapa hiçbir şey kazandırmaz
  assert.ok(I.oyunBitti(k, o, 1e9, ogle).balik <= I.BALIK_TAVAN);
});
test('lazer oyuncaktır: oyun listesinde ve rozetlerde yok', () => { assert.ok(!I.OYUNLAR.some((o) => o.id === 'lazer')); assert.ok(!I.ROZETLER.some((r) => r.id === 'lazer')); });
test('rüya: hepsi sırayla, tekrar etmeden; bekleme süresi var', () => {
  const k = yeni(); let t = ogle; const g = [];
  for (let i = 0; i < I.RUYA_SAYISI; i++) { g.push(I.ruyaGor(k, t)); assert.equal(I.ruyaGor(k, t + 1000), null); t += GUN; }
  assert.deepEqual(g, [...Array(I.RUYA_SAYISI).keys()]); assert.equal(I.ruyaGor(k, t), null);
});
test('yedek: gidip gelince aynı, çöp veri reddedilir', () => {
  const k = yeni(); k.balik = 77; k.xp = 120; k.ruya = [0, 1]; k.esya.simit = 1;
  const geri = I.yedekOku(I.yedekYaz(k)); assert.equal(geri.sahip, 'Bora'); assert.equal(geri.balik, 77); assert.ok(I.sahipMi(geri, 'simit'));
  assert.equal(I.yedekOku('%%%'), null); assert.equal(I.yedekOku(''), null); assert.equal(I.yedekOku(btoa('{"a":1}')), null);
});
