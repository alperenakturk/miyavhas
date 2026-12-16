// Her cümlenin sesi ve zaman çizelgesi var mı? Dosya adları app.js ve araclar/ses_uret.py ile aynı kurala göre çıkar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { yaziYeri } from '../js/zaman.js';
import * as I from '../js/ilerleme.js';

const kok = new URL('../', import.meta.url), oku = (y) => readFileSync(new URL(y, kok), 'utf8'), veri = JSON.parse(oku('cumleler.json')), ek = JSON.parse(oku('oyun.json')), zaman = JSON.parse(oku('ses/zaman.json'));
const slug = (s) => s.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]/g, '');
const metinler = new Map(), koy = (ad, m, isim = '') => metinler.set(ad, m.replaceAll('{isim}', isim).replaceAll('{kedi}', veri.kedi));
koy('giris', veri.giris);
for (const [a, k] of Object.entries(veri.isimli)) for (const i of veri.isimler) koy(`${a}_${slug(i)}`, typeof k === 'string' ? k : k[veri.cinsiyet[i]], i);
for (const t of [veri.tepki, ek.tepki]) for (const [k, l] of Object.entries(t)) l.forEach((m, i) => koy(`${k}_${String(i + 1).padStart(2, '0')}`, m));
for (const s of veri.sorular) { koy(`soru_${s.id}`, s.soru); koy(`soru_${s.id}_evet`, s.cevap_evet); koy(`soru_${s.id}_hayir`, s.cevap_hayir); }
ek.ruyalar.forEach((r, i) => koy(`ruya_${String(i + 1).padStart(2, '0')}`, r.metin));
for (const s of ek.sarkilar) koy(`sarki_${s.id}`, [s.ja, s.tr, s.en].map((l) => l.join('\n')).join('\n\n'));

test('her cümlenin sesi var, boş değil', () => {
  for (const ad of [...metinler.keys(), ...Object.keys(veri.efekt)]) { const u = new URL(`ses/${ad}.mp3`, kok); assert.ok(existsSync(u), `ses yok: ${ad}`); assert.ok(statSync(u).size > 4000, `ses çok kısa: ${ad}`); }
});
test('kullanılmayan ses dosyası kalmamış', () => {
  const fazla = readdirSync(new URL('ses/', kok)).filter((d) => d.endsWith('.mp3')).map((d) => d.slice(0, -4)).filter((d) => !metinler.has(d) && !veri.efekt[d]); assert.deepEqual(fazla, []);
});
test('her sesin zaman çizelgesi metniyle aynı uzunlukta ve hep ileri gider', () => {
  for (const [ad, m] of metinler) {
    const z = zaman[ad]; assert.ok(z, `çizelge yok: ${ad} (araclar/zaman_uret.py çalıştır)`); assert.equal(z.at(-1)[0], m.length, `metin değişmiş, ses eski: ${ad}`);
    for (let i = 1; i < z.length; i++) assert.ok(z[i][0] >= z[i - 1][0] && z[i][1] >= z[i - 1][1], ad);
    const hiz = m.length / (z.at(-1)[1] - z[0][1]); assert.ok(hiz > 6 && hiz < 24, `${ad}: saniyede ${hiz.toFixed(1)} harf`);
  }
});
test('app.js yalnızca var olan cümle gruplarını çağırır', () => {
  const t = { ...veri.tepki, ...ek.tepki }, kod = oku('app.js') + oku('js/oyunlar.js'), l = [...kod.matchAll(/(?:tepki|laf)\('([a-z0-9_]+)'/g)].map((x) => x[1]); assert.ok(l.length > 20); for (const k of l) assert.ok(t[k]?.length, k);
});
test('yazı sesle birlikte ilerler: duraklamada durur, sonda tamamlanır', () => {
  const y = yaziYeri([[0, 0.1], [5, 0.6], [6, 1.6], [11, 2.1]], 11, 2.4);
  assert.equal(y(0), 0); assert.equal(y(0.35), 3); assert.ok(y(1.1) <= 6); assert.equal(y(2.1), 11); assert.equal(y(99), 11);
  let once = 0; for (let t = 0; t < 3; t += 0.03) { assert.ok(y(t) >= once); once = y(t); }
  const bos = yaziYeri(undefined, 20, 4); assert.ok(bos(2) > 8 && bos(2) < 13); assert.equal(bos(4), 20);
  assert.equal(yaziYeri([[0, 0], [9, 1]], 20, 4)(1) < 9, true); // metin değişmişse eski çizelgeye uymaz
});
test('kedinin adı her yerde tam', () => {
  for (const d of ['app.js', 'index.html', 'js/arayuz.js', 'js/ilerleme.js', 'js/oyunlar.js', 'cumleler.json', 'oyun.json', 'manifest.webmanifest']) assert.equal([...oku(d).matchAll(/(?<!Otistik )Pamuk/g)].length, 0, d);
});
test('sahip adları ve görevler geçerli', () => { for (const i of veri.isimler) assert.ok(veri.cinsiyet[i]); assert.equal(ek.ruyalar.length, I.RUYA_SAYISI); });
test('sürüm damgası her yerde aynı (değilse: python3 -I araclar/surum.py)', () => {
  const l = ['index.html', 'app.js', ...readdirSync(new URL('js/', kok)).map((d) => `js/${d}`)].flatMap((d) => { const m = oku(d); for (const [x] of m.matchAll(/from '[^']+'/g)) assert.match(x, /\?v=\w{8}'$/, `${d}: ${x}`); return [...m.matchAll(/\?v=(\w+)/g)].map((x) => x[1]); });
  assert.ok(l.length > 15); assert.equal(new Set(l).size, 1);
});
