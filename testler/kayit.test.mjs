import test from 'node:test';
import assert from 'node:assert/strict';
import { depo } from '../js/kayit.js';
import * as I from '../js/ilerleme.js';

const ls = () => { const m = new Map(); return { m, getItem: (a) => m.get(a) ?? null, setItem: (a, b) => m.set(a, b), removeItem: (a) => m.delete(a) }; };
const idb = () => { const o = { v: null, oku: async () => o.v, yaz: async (k) => { o.v = JSON.parse(JSON.stringify(k)); }, sil: async () => { o.v = null; } }; return o; };

test('asıl kayıt silinirse ya da bozulursa kopyadan, o da yoksa aynadan gelir', async () => {
  const l = ls(), i = idb(), d = depo(l, i), k = { sahip: 'Bora', balik: 9 }; assert.equal(d.yaz(k), true); await d.oku();
  l.removeItem('miyav.v2'); assert.equal((await d.oku()).balik, 9);
  l.setItem('miyav.v2', '{bozuk'); assert.equal((await d.oku()).sahip, 'Bora');
  l.m.clear(); assert.equal((await d.oku()).balik, 9); assert.ok(l.getItem('miyav.v2'));
});
test('eski sekme yeni kaydın üstüne yazamaz', () => {
  const l = ls(), a = depo(l), b = depo(l), k1 = { sahip: 'Bora', balik: 1 }; a.yaz(k1); const k2 = { ...a.simdi(), balik: 50 }; b.yaz(k2);
  k1.balik = 2; const r = a.yaz(k1); assert.equal(r.balik, 50); assert.equal(a.simdi().balik, 50);
});
test('başka telefondan gelen kayıt yerleşir, eskisi geri alınabilir', async () => {
  const l = ls(), i = idb(), d = depo(l, i); d.yaz({ sahip: 'Bora', balik: 5 }); await d.degistir({ sahip: 'Nevin', balik: 70 });
  assert.equal((await d.oku()).sahip, 'Nevin'); assert.equal(d.onceki().sahip, 'Bora'); assert.equal(i.v.sahip, 'Nevin');
});
test('sıfırlama hiçbir kopya bırakmaz', async () => { const l = ls(), d = depo(l, idb()); d.yaz({ sahip: 'Bora' }); await d.oku(); await d.temizle(); assert.deepEqual(await d.oku(), {}); });
test('depolama kapalıysa çökmez', async () => { const d = depo({ getItem() { throw 1; }, setItem() { throw 1; }, removeItem() { throw 1; } }); assert.equal(d.yaz({ sahip: 'Bora' }), false); assert.deepEqual(await d.oku(), {}); });

test('taşıma: kod, link, mesaj ve satırlara bölünmüş kod aynı kaydı verir', () => {
  const k = I.hazirla({ sahip: 'Ertuğrul', renk: '#6bd6ff', desen: 'leke', goz: '#2f7fd6', dogum: '02-29', balik: 321, xp: 400, ruya: [0, 1, 2], esya: { simit: 1 }, tokluk: 44 }); I.olay(k, 'saril');
  const kod = I.yedekYaz(k), link = `https://alperenakturk.github.io/miyavhas/#yedek=${kod}`;
  for (const m of [kod, ` ${kod}\n`, link, `Al bu benim kedim: ${link} açınca gelir`, kod.replace(/(.{60})/g, '$1\n'), link.replace(/(.{70})/g, '$1\n')]) { const g = I.yedekOku(m); assert.ok(g, m.slice(0, 40)); for (const a of ['sahip', 'renk', 'desen', 'goz', 'dogum', 'balik', 'xp', 'tokluk']) assert.deepEqual(g[a], k[a], a); assert.deepEqual(g.ilkler, k.ilkler); }
  for (const m of [kod.slice(0, -20), link.slice(0, 80), 'merhaba', '', null, undefined]) assert.equal(I.yedekOku(m), null);
});
test('seçilmemiş ışık seçili gelmez; bozuk görünüş düzelir', () => {
  const k = I.hazirla({}); assert.equal(k.renk, undefined); assert.equal(k.desen, 'sade'); assert.equal(k.giysi.bas, 'yok');
  const b = I.hazirla({ renk: 'url(x)', desen: '<b>', goz: 4, dogum: '13-40', tarih: 'dün' }); assert.equal(b.renk, undefined); assert.equal(b.desen, 'sade'); assert.equal(b.dogum, undefined); assert.equal(b.tarih, undefined);
});
test('doğum günü: o gün, 29 Şubat artık olmayan yılda 28 Şubat', () => {
  assert.ok(I.dogumGunuMu({ dogum: '12-17' }, new Date(2026, 11, 17, 9).getTime())); assert.ok(!I.dogumGunuMu({ dogum: '12-17' }, new Date(2026, 11, 18).getTime())); assert.ok(!I.dogumGunuMu({}, Date.now()));
  assert.ok(I.dogumGunuMu({ dogum: '02-29' }, new Date(2027, 1, 28, 12).getTime())); assert.ok(I.dogumGunuMu({ dogum: '02-29' }, new Date(2028, 1, 29, 12).getTime()));
});
test('ilkler yalnızca ilk seferde yazılır', () => { const k = I.hazirla({ sahip: 'Mert' }), g = new Date(2026, 11, 17, 12).getTime(); I.olay(k, 'saril', 1, g); I.olay(k, 'saril', 1, g + 864e5); assert.equal(k.ilkler.saril, '2026-12-17'); });
