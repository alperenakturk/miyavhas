// Ekran arayüzü: üst bilgi, bildirimler ve alttan açılan kâğıtlar (oyna, dolap, defter, ayarlar, sonuç).
// Oyunun kendisini bilmez; yapılacak işleri `isler` ile app.js'ten alır.
import * as I from './ilerleme.js';
import { Kedi } from './kedi.js';
import { odaResmi } from './sahne.js';
import { renkCoz, TAU } from './araclar.js';
import { ANLATIM } from './oyunlar.js';

export const $ = (s) => document.querySelector(s);
export const goster = (el, acik = true) => (typeof el === 'string' ? $(el) : el).classList.toggle('gizli', !acik);
export const RENKLER = [['#ff5d5d', 'Kırmızı'], ['#ffb86b', 'Turuncu'], ['#ffe66b', 'Sarı'], ['#6bff95', 'Yeşil'], ['#6bd6ff', 'Gök mavisi'], ['#5d7bff', 'Mavi'], ['#b06bff', 'Mor'], ['#ff6bd6', 'Pembe'], ['#fff4e0', 'Beyaz'], ['gokkusagi', 'Gökkuşağı']];

// Küçük DOM kurucu: el('button', { class: 'x', onclick: f }, 'metin', çocuk…). Metin her zaman textContent olarak girer.
export function el(ad, ozellik = {}, ...cocuk) {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(ozellik)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v); }
  e.append(...cocuk.filter((c) => c != null && c !== false)); return e;
}
export function simge(ad) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  u.setAttribute('href', `#i-${ad}`); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.append(u); return s;
}
const odul = (n) => el('span', { class: 'odul' }, simge('balik'), `+${n}`);

// ---------- üst bilgi ----------
let eskiBalik = null;
export function bilgi(k) {
  const s = I.seviye(k.xp);
  $('#seviye-no').textContent = s.no; $('#unvan').textContent = s.unvan;
  $('.halka').style.strokeDasharray = `${Math.max(1, s.oran * 100)} 100`;
  $('#seviye').setAttribute('aria-label', `Yakınlık ${s.no}: ${s.unvan}. Defteri aç`);
  if (eskiBalik !== null && k.balik !== eskiBalik) zipla($('#balik'));
  eskiBalik = k.balik; $('#balik-sayi').textContent = k.balik;
  for (const a of ['tokluk', 'mutluluk', 'sarj']) { const d = $(`#${a}`), v = Math.round(k[a]); d.style.width = `${v}%`; d.classList.toggle('az', v < 25); d.closest('.cubuk').setAttribute('aria-valuenow', v); }
}
export function zipla(e) { e.classList.remove('zipla'); void e.offsetWidth; e.classList.add('zipla'); }

const kuyruk = []; let haberAcik = 0;
export function haber(metin, balik) { kuyruk.push([metin, balik]); if (haberAcik < 2) haberGoster(); }
function haberGoster() {
  const h = kuyruk.shift(); if (!h) return;
  haberAcik++; const e = el('div', { class: 'haber' }, h[0], h[1] ? simge('balik') : null, h[1] ? `+${h[1]}` : null); $('#haberler').append(e);
  setTimeout(() => { e.classList.add('git'); setTimeout(() => { e.remove(); haberAcik--; haberGoster(); }, 300); }, 2300);
}

// ---------- kâğıt ----------
let kapaninca = null, oncekiOdak = null;
export const kagitAcik = () => !$('#kagit').classList.contains('gizli');
export function kagit(baslik, icerik, { kapat = null, kapatilir = true, sahneGorunsun = false } = {}) {
  const k = $('#kagit'); if (!kagitAcik()) oncekiOdak = document.activeElement;
  kapaninca = kapat; document.body.classList.toggle('dolapta', sahneGorunsun); $('#kagit-baslik').textContent = baslik; $('#kagit-ic').replaceChildren(...[icerik].flat()); $('#kagit-ic').scrollTop = 0;
  goster('#kagit-kapat', kapatilir); $('#perde').dataset.kapatilir = kapatilir ? '1' : '';
  goster(k, true); goster('#perde', true); k.focus({ preventScroll: true });
}
export function kagitKapat() {
  if (!kagitAcik()) return;
  goster('#kagit', false); goster('#perde', false); document.body.classList.remove('dolapta'); const f = kapaninca; kapaninca = null; $('#kagit-ic').replaceChildren(); oncekiOdak?.focus?.({ preventScroll: true }); if (f) f();
}
export function kagitKur() {
  $('#kagit-kapat').addEventListener('click', kagitKapat);
  $('#perde').addEventListener('click', () => { if ($('#perde').dataset.kapatilir) kagitKapat(); });
  addEventListener('keydown', (e) => {
    if (!kagitAcik()) return;
    if (e.key === 'Escape' && $('#perde').dataset.kapatilir) kagitKapat();
    if (e.key === 'Tab') { // odak kâğıdın içinde döner
      const l = [...$('#kagit').querySelectorAll('button')].filter((b) => b.offsetParent); if (!l.length) return; const i = l.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && i === l.length - 1) { e.preventDefault(); l[0].focus(); }
    }
  });
}

// ---------- küçük resimler ----------
const odaOn = new Map();
function kediResmi(renk, giysi, f) { // tek karelik poz
  const c = el('canvas', { width: 196, height: 160 }), x = c.getContext('2d'), k = new Kedi();
  k.s = 0.6; k.x = k.eskiX = 98; k.zemin = 150; k.uyuyor = false; k.isik.d = k.isik.h = 1; k.yuz('normal'); k.goz = 'nokta'; k.yeniGoz = null; k.kapakYon = 0; k.renk = renk; Object.assign(k.giysi, giysi); if (f) f(k, x);
  const g = x.createRadialGradient(98, 96, 8, 98, 96, 120); g.addColorStop(0, `rgba(${renk.map(Math.round)},.55)`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 196, 160); k.ciz(x); return c;
}
function zeminResmi(id) { if (!odaOn.has(id)) odaOn.set(id, odaResmi(id, 110, 80)); const b = odaOn.get(id), c = el('canvas', { width: b.width, height: b.height }); c.getContext('2d').drawImage(b, 0, 0); return c; }
function oyunResmi(id) {
  const R = { lazer: [255, 184, 107], itme: [255, 107, 214], yagmur: [107, 214, 255], ruya: [176, 107, 255], hafiza: [107, 255, 149] }[id];
  const nokta = (x, a, b, r, renk) => { x.fillStyle = renk; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };
  const yer = { lazer: [75, 150], itme: [62, 150], yagmur: [98, 160], ruya: [86, 134], hafiza: [98, 120] }[id], yz = { lazer: 'buyuk', itme: 'buyuk', yagmur: 'mutlu', ruya: 'mutlu', hafiza: 'nokta' }[id];
  const c = kediResmi(R, {}, (k) => { k.s = id === 'ruya' ? 0.42 : 0.5; [k.x, k.zemin] = yer; k.eskiX = k.x; k.goz = yz; if (id === 'ruya') { k.kanat = 1; k.ucuyor = true; } if (id === 'itme') k.egik.d = 0.25; if (id === 'lazer') k.gozX.d = 4; k.noktalar(); }), x = c.getContext('2d');
  if (id === 'lazer') { nokta(x, 158, 118, 15, 'rgba(255,50,70,.4)'); nokta(x, 158, 118, 7, '#ff3048'); nokta(x, 158, 118, 3, '#fff'); }
  if (id === 'itme') { x.fillStyle = '#c98f62'; x.fillRect(0, 150, 150, 10); x.fillStyle = '#fffaf4'; x.save(); x.translate(152, 132); x.rotate(0.5); x.beginPath(); x.roundRect(-14, -16, 28, 30, 6); x.fill(); nokta(x, 0, 0, 5, '#f7a3b5'); x.restore(); }
  if (id === 'yagmur') for (const [a, b] of [[36, 34], [98, 22], [160, 44]]) { x.fillStyle = '#5db8f0'; x.beginPath(); x.ellipse(a, b, 8, 13, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(a, b - 8); x.lineTo(a - 8, b - 21); x.lineTo(a + 8, b - 21); x.fill(); nokta(x, a - 2, b + 6, 2, '#231b33'); }
  if (id === 'ruya') for (const [a, b, r] of [[30, 34, 5], [160, 40, 7], [172, 112, 4], [24, 104, 4]]) nokta(x, a, b, r, '#ffe066');
  if (id === 'hafiza') ['#ff5d6d', '#ffd04a', '#56d68c', '#60aaff'].forEach((r, i) => { x.fillStyle = r; x.beginPath(); x.roundRect(14 + i * 44, 130, 36, 22, 9); x.fill(); });
  return c;
}

// ---------- kâğıtların içerikleri ----------
export function oynaKagidi(k, basla) {
  kagit('Ne oynayalım?', el('div', { class: 'oyunlar' }, ...I.OYUNLAR.map((o) => el('button', { class: 'oyun', onclick: () => basla(o.id) }, oyunResmi(o.id), el('div', {}, el('b', {}, o.ad), el('span', {}, ANLATIM[o.id][0])), k.rekor[o.id] ? el('em', {}, String(k.rekor[o.id]), el('small', {}, 'rekor')) : el('em', {}, el('small', {}, 'yeni'))))));
}
export function anlatimKagidi(k, id, basla, vazgec) {
  const o = I.OYUNLAR.find((x) => x.id === id);
  kagit(o.ad, [el('div', { class: 'anlatim' }, ...ANLATIM[id].map((m) => el('p', {}, m)), k.rekor[id] ? el('p', { class: 'soluk' }, `Rekorun: ${k.rekor[id]}`) : null), el('div', { class: 'dugmeler' }, el('button', { class: 'ana-dugme', onclick: basla }, 'Başla'))], { kapat: vazgec });
  $('#kagit-ic .ana-dugme').focus({ preventScroll: true });
}
export function sonucKagidi(id, puan, r, tekrar, bitir) {
  const o = I.OYUNLAR.find((x) => x.id === id);
  kagit(o.ad, [el('div', { class: 'sonuc' }, el('div', { class: 'dev' }, String(puan)), r.rekor && puan > 0 ? el('div', { class: 'rekor' }, 'Yeni rekor') : el('p', { class: 'soluk' }, `Rekor: ${r.enIyi}`), el('div', { class: 'kazanc' }, odul(r.balik))), el('div', { class: 'dugmeler' }, el('button', { class: 'ana-dugme sade', onclick: bitir }, 'Odaya dön'), el('button', { class: 'ana-dugme', onclick: tekrar }, 'Tekrar oyna'))], { kapatilir: false });
}

let sekme = 'renk';
export function dolapKagidi(k, isler) {
  const ciz = () => {
    const S = [['renk', 'Işık'], ['bas', 'Baş'], ['yuz', 'Yüz'], ['boyun', 'Boyun'], ['zemin', 'Yer']];
    const bar = el('div', { class: 'sekmeler', role: 'tablist' }, ...S.map(([id, ad]) => el('button', { role: 'tab', 'aria-selected': String(sekme === id), onclick: () => { sekme = id; isler.ses('tik'); ciz(); } }, ad)));
    let ic;
    if (sekme === 'renk') ic = el('div', { class: 'renkler' }, ...RENKLER.map(([r, ad]) => el('button', { class: `renk${r === 'gokkusagi' ? ' gokkusagi' : ''}`, 'aria-label': ad, 'aria-pressed': String((k.renk || RENKLER[1][0]) === r), style: r[0] === '#' ? `background:${r}` : undefined, onclick: () => { isler.renk(r); ciz(); } })));
    else {
      const renk = renkCoz(k.renk?.[0] === '#' ? k.renk : '#ffb86b'), l = I.ESYALAR.filter((e) => e.tur === sekme), takili = sekme === 'zemin' ? k.zemin : k.giysi[sekme], sv = I.seviye(k.xp).no;
      const kart = (e) => {
        const var1 = I.sahipMi(k, e.id), alt = var1 ? null : e.odul ? el('small', {}, simge('kilit'), 'Rüyalar') : e.seviye > sv ? el('small', {}, simge('kilit'), `${e.seviye}. seviye`) : el('small', { class: 'fiyat' }, simge('balik'), String(e.fiyat));
        return el('button', { class: `esya${var1 ? '' : ' kilitli'}`, 'aria-pressed': String(takili === e.id), onclick: () => { isler.esya(e); ciz(); } }, sekme === 'zemin' ? zeminResmi(e.id) : kediResmi(renk, { [sekme]: e.id }, (q) => { q.s = sekme === 'bas' ? 0.5 : 0.62; q.zemin = sekme === 'bas' ? 156 : 172; }), el('span', {}, e.ad), alt);
      };
      ic = el('div', { class: 'izgara' }, sekme !== 'zemin' ? el('button', { class: 'esya', 'aria-pressed': String(takili === 'yok'), onclick: () => { isler.esya({ id: 'yok', tur: sekme }); ciz(); } }, kediResmi(renk, {}, (q) => { q.s = 0.5; q.zemin = 156; }), el('span', {}, 'Sade')) : null, ...l.map(kart));
    }
    const y = $('#kagit-ic').scrollTop; kagit('Dolap', [bar, ic], { sahneGorunsun: true }); $('#kagit-ic').scrollTop = y;
  };
  ciz();
}

let defterSekme = 'bugun';
export function defterKagidi(k, veri, sec, oku) {
  if (sec) defterSekme = sec;
  const ciz = () => {
    const S = [['bugun', 'Bugün'], ['ruya', 'Rüyalar'], ['rozet', 'Rozetler']];
    const bar = el('div', { class: 'sekmeler', role: 'tablist' }, ...S.map(([id, ad]) => el('button', { role: 'tab', 'aria-selected': String(defterSekme === id), onclick: () => { defterSekme = id; ciz(); } }, ad)));
    let ic;
    if (defterSekme === 'bugun') {
      const s = I.seviye(k.xp), gun = k.tarih ? Math.max(1, Math.floor((Date.now() - new Date(k.tarih)) / 864e5) + 1) : 1;
      ic = [el('div', { class: 'rutbe' }, el('b', {}, `${s.no}. ${s.unvan}`), el('div', { class: 'ray' }, el('div', { class: 'dolgu', style: `width:${s.oran * 100}%` })), el('p', { class: 'soluk' }, s.kalan ? `Sıradaki unvan: ${I.UNVANLAR[s.no]}` : 'Daha yakını yok.')),
        el('h3', {}, 'Bugünün işleri'),
        ...k.gorev.liste.map((g) => { const G = I.GOREVLER[g.id], b = g.n >= G.hedef; return el('div', { class: `gorev${b ? ' bitti' : ''}` }, el('span', { class: 'kutucuk' }, b ? simge('tik') : null), el('span', { class: 'gorev-ad' }, G.ad), b ? null : G.hedef > 1 ? el('span', { class: 'soluk' }, `${g.n}/${G.hedef}`) : odul(20)); }),
        el('p', { class: 'soluk', style: 'margin-top:8px' }, 'Üçü de bitince 35 balık daha. Liste her gün saat 05.00’te yenilenir.'),
        el('h3', {}, 'Birlikte'), el('p', {}, `${gun}. gün, ${k.ziyaret || 1}. buluşma. ${k.sayac.kirilan ? `Masadan ${k.sayac.kirilan} eşya ittiniz. ` : ''}${k.sayac.oksa ? `${k.sayac.oksa} kere okşadın.` : ''}`)];
    } else if (defterSekme === 'ruya') {
      ic = [el('p', { class: 'soluk', style: 'margin-bottom:12px' }, k.ruya.length >= I.RUYA_SAYISI ? 'Defter bitti. Kaşık artık dolapta.' : 'Pamuk’u uyut ve biraz bekle. Rüya görürse üstünde bir balon çıkar.'), ...veri.ruyalar.map((r, i) => (k.ruya.includes(i) ? el('button', { class: 'ruya', type: 'button', onclick: (e) => oku(i, e.currentTarget) }, el('b', {}, r.ad), el('p', {}, r.metin), el('small', {}, 'Dinlemek için dokun')) : el('div', { class: 'ruya bos' }, `${i + 1}. rüya daha görülmedi`)))];
    } else ic = el('div', { class: 'rozetler' }, ...I.ROZETLER.map((r) => el('div', { class: `rozet ${k.rozet[r.id] ? 'var' : 'yok'}` }, r.ad, el('p', {}, r.ipucu))));
    kagit('Defter', [bar, ic].flat(), { kapat: () => oku() });
  };
  ciz();
}

export function ayarKagidi(k, isler) {
  const satir = (a, ad) => { const b = el('button', { class: 'ayar', role: 'switch', 'aria-checked': String(k.ayar[a] !== false), onclick: () => { isler.ayar(a, k.ayar[a] === false); b.setAttribute('aria-checked', String(k.ayar[a] !== false)); } }, ad, el('i')); return b; };
  const yedek = el('button', { class: 'ana-dugme sade', onclick: async () => { yedek.textContent = (await isler.yedek()) ? 'Kopyalandı' : 'Kopyalanamadı'; } }, 'Yedek linkini kopyala');
  kagit('Ayarlar', [satir('ses', 'Ses'), satir('muzik', 'Müzik'), 'vibrate' in navigator ? satir('titresim', 'Titreşim') : null,
    el('h3', {}, 'Pamuk seni unutmasın'), el('p', { class: 'soluk' }, 'Her şey yalnızca bu telefonda durur. iPhone, bir hafta hiç uğramazsan site kayıtlarını silebilir. Linki kendine mesaj at; gerekirse açınca kaldığın yerden devam edersin.'),
    el('div', { class: 'dugmeler' }, yedek)].filter(Boolean));
}
export function sarkiKagidi(s, kapat) { kagit(s.ad, [el('p', { class: 'soluk' }, 'Lamba sürümü. Sözler tamamen Pamuk’a ait.'), el('div', { class: 'sarki' }, ...[s.ja, s.tr, s.en].map((x) => el('p', {}, x.join('\n')))), el('div', { class: 'dugmeler' }, el('button', { class: 'ana-dugme', onclick: kagitKapat }, 'Alkışla'))], { kapat }); }
export function ruyaKagidi(r, kapat) { kagit(`Rüya: ${r.ad}`, [el('p', { style: 'font-size:1.12rem' }, r.metin), el('div', { class: 'dugmeler' }, el('button', { class: 'ana-dugme', onclick: kagitKapat }, 'Deftere koy'))], { kapat }); }
export function fotoKagidi(url, paylas, indir) { kagit('Güzel çıktı', [el('img', { class: 'foto-resim', src: url, alt: 'Pamuk’un fotoğrafı' }), el('div', { class: 'dugmeler' }, el('button', { class: 'ana-dugme sade', onclick: indir }, 'İndir'), paylas ? el('button', { class: 'ana-dugme', onclick: paylas }, 'Paylaş') : null)], { kapat: () => URL.revokeObjectURL(url) }); }
export function soruKagidi(baslik, metin, evet, yap, kapat) { kagit(baslik, [el('p', {}, metin), el('div', { class: 'dugmeler' }, el('button', { class: 'ana-dugme sade', onclick: kagitKapat }, 'Vazgeç'), el('button', { class: 'ana-dugme', onclick: () => { yap(); kagitKapat(); } }, evet))], { kapat }); }
