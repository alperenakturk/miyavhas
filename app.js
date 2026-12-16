// Konuşan kedi lambası: akış. Sunucu yok; her şey telefonun tarayıcısında (localStorage) tutulur.
import { sinirla, aralik, sec, bekle, renkCoz, renkKar, hsl, css, TAU, Yay } from './js/araclar.js?v=7ddfc658';
import * as I from './js/ilerleme.js?v=7ddfc658';
import { Kedi } from './js/kedi.js?v=7ddfc658';
import { Sahne } from './js/sahne.js?v=7ddfc658';
import { Parcaciklar } from './js/parcacik.js?v=7ddfc658';
import { FABRIKA } from './js/oyunlar.js?v=7ddfc658';
import { Ses } from './js/ses.js?v=7ddfc658';
import * as A from './js/arayuz.js?v=7ddfc658';
import { depo, ayna } from './js/kayit.js?v=7ddfc658';
import { yaziYeri } from './js/zaman.js?v=7ddfc658';

const { $, goster } = A;
const KEDI_ADI = 'Otistik Pamuk', GELISTIRICI = 'miyav.gelistirici';
const govde = document.body, tuval = $('#tuval'), c = tuval.getContext('2d', { alpha: false });

// ---------- adres çubuğu: #gelistirici · #normal · #yedek=… ----------
// #gelistirici (yalnızca Alperen'in telefonu) bir kere açılınca köşede "Sıfırla" düğmesi çıkar; #normal ile kapanır.
let gelenYedek = null, bozukYedek = false;
try {
  if (location.hash === '#gelistirici') localStorage.setItem(GELISTIRICI, '1');
  if (location.hash === '#normal') localStorage.removeItem(GELISTIRICI);
  if (location.hash.startsWith('#yedek=')) { gelenYedek = I.yedekOku(location.hash); bozukYedek = !gelenYedek; }
  if (location.hash) history.replaceState(null, '', location.pathname);
} catch {}
const gelistirici = (() => { try { return localStorage.getItem(GELISTIRICI) === '1'; } catch { return false; } })();

// ---------- kayıt ----------
const ambar = depo((() => { try { return localStorage; } catch { return { getItem: () => null, setItem() { throw 0; }, removeItem() {} }; } })(), ayna());
let kayit = I.hazirla({}), yerYok = false;
let silindi = false; // sayfa yenilenmek üzere: eski kayıt son anda geri yazılmasın
function kaydet() {
  if (silindi) return;
  const r = ambar.yaz(kayit);
  if (r && r !== true) { benimse(r); return; } // başka sekme ilerlemiş: onunkini al
  if (!r && !yerYok && kayit.sahip) { yerYok = true; A.haber('Bu tarayıcı kayıt tutmuyor. Gizli sekmeden çık.'); }
}
function benimse(h) { // başka sekmede yazılan daha yeni kaydı bu sekmeye alır
  if (kayit.sahip !== h.sahip) { location.reload(); return; }
  const y = I.hazirla(h); for (const a of Object.keys(kayit)) delete kayit[a]; Object.assign(kayit, y);
  if (!oyun) { giyin(); renkUygula(kayit.renk || ILK_ISIK); if (sahne.id !== kayit.zemin) { sahne.sec(kayit.zemin); kedi.ortam = sahne.ortam; } } bilgi();
}

// ---------- dünya ----------
const kedi = new Kedi(), sahne = new Sahne(), parca = new Parcaciklar();
let veri = null, ekstra = null, W = 0, H = 0, dpr = 1, kalite = 2, evX = 0, saat = 0;
let mod = 'baslangic'; // baslangic · secim · normal · uyku · kacti · oyun
let oyun = null; // { id, o: fabrikadan gelen oyun, puan, can, sure, dur }
const karanlik = new Yay(0.75, 30, 11); let sarsinti = 0;
const titre = (d) => { if (kayit.ayar.titresim !== false && navigator.vibrate) { try { navigator.vibrate(d); } catch {} } };

function boyutla() {
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, kalite);
  tuval.width = Math.round(W * dpr); tuval.height = Math.round(H * dpr);
  const ust = 56 + ustBosluk(), oyunda = mod === 'oyun' && oyun;
  const alt = oyunda ? Math.min(70, H * 0.1) : mod === 'secim' || !kayit.sahip ? Math.min(236, H * 0.34) : Math.max(H < 620 ? 112 : 136, $('#panel').offsetHeight + 24);
  sahne.boyut(W, H, dpr, ust, alt); kedi.ortam = sahne.ortam;
  if (oyunda) oyunYerlestir();
  else {
    const S = sahne.S; kedi.zemin = S.zemin; kedi.s = sinirla(Math.min((W * 0.6) / 162, (S.zemin - ust - 104) / 266), 0.5, 1.75);
    const dx = kedi.x - evX; evX = S.cx; kedi.x = kedi.eskiX = evX + (mod === 'normal' ? sinirla(dx, -W * 0.25, W * 0.25) : 0);
    const tepe = S.zemin - (kedi.giysi.bas === 'yok' ? 228 : 266) * kedi.s - 12;
    document.documentElement.style.setProperty('--balon-alt', `${Math.max(90, H - Math.max(ust + 76, tepe))}px`);
  }
}
let olcBosluk = null;
function ustBosluk() { if (!olcBosluk) { olcBosluk = document.createElement('div'); olcBosluk.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top);visibility:hidden'; govde.append(olcBosluk); } return olcBosluk.offsetHeight; }

// ---------- konuşma ----------
const slug = (s) => s.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]/g, '');
const doldur = (m, isim = kayit.sahip) => m.replaceAll('{isim}', isim || '').replaceAll('{kedi}', veri.kedi);
// Kural: kedi sözünü bitirir. Konuşurken gelen dokunuş tepkileri yüz ve hareketle kalır, yeni cümle başlatmaz (bkz. `tepki`).
let soyleNo = 0, konusuyor = false, siradaki = null, balonZaman = 0, hizliYaz = false, zamanlar = {};
// Bir ses dosyasını çalar; her adımda o ana kadar söylenen harf sayısını `yaz`a verir, ağzı sesin gücüyle oynatır.
// Ses çalmadıysa 'sessiz', araya başka söz girdiyse 'kesildi', sonuna geldiyse 'bitti' döner.
async function seslendir(dosya, metin, yaz, sure) {
  const no = soyleNo, ses = await Ses.konus(dosya, sure); if (no !== soyleNo) return 'kesildi'; if (!ses) return 'sessiz';
  const yer = yaziYeri(zamanlar[dosya], metin.length, ses.sure); let bitti = false, son = -1, an = -1, durdu = 0; ses.bitti.then(() => { bitti = true; }); kedi.konus = true;
  while (!bitti) {
    const t = ses.an(), i = hizliYaz ? metin.length : yer(t + 0.06); if (i !== son) { son = i; yaz(i); } kedi.hece = Ses.guc();
    if (t === an && !document.hidden) { if ((durdu += 33) > 2500) { ses.dur(); break; } Ses.devam(); } else durdu = 0; if (t > ses.sure + 1.5) break; an = t; // telefon sesi elimizden aldıysa yazı yarıda kalmasın
    await bekle(33); if (no !== soyleNo) return 'kesildi';
  }
  yaz(metin.length); kedi.konus = false; return 'bitti';
}
async function soyle(metin, dosya) { // sonuna kadar söylendiyse true
  Ses.konusmaDur(); const no = ++soyleNo; konusuyor = true; hizliYaz = false; kedi.konus = false; clearTimeout(balonZaman);
  const b = $('#balon'), p = $('#balon-metin'), acik = A.el('span', { class: 'var' }), kalan = A.el('span', {}); let acildi = false; goster(b, false);
  const yaz = (i) => { if (!acildi) { acildi = true; clearTimeout(dusun); p.replaceChildren(acik, kalan); $('#balon-okuyucu').textContent = metin; goster(b, false); void b.offsetWidth; goster(b, true); } acik.textContent = metin.slice(0, i); kalan.textContent = metin.slice(i); }; // balon baştan son boyunda açılır, yazı kaymaz
  const dusun = setTimeout(() => { if (no === soyleNo && !acildi) { p.replaceChildren(A.el('span', { class: 'dusunen' }, A.el('i'), A.el('i'), A.el('i'))); goster(b, true); } }, 500); // ses inerken üç nokta
  const r = await seslendir(dosya, metin, yaz); clearTimeout(dusun); if (no !== soyleNo) return false;
  if (r === 'sessiz') { // ses kapalı ya da inmedi: yazı kendi hızında akar, ses açıksa kedi dili konuşur
    kedi.konus = true;
    for (let i = 1; i <= metin.length; i++) {
      yaz(hizliYaz ? (i = metin.length) : i); const h = metin[i - 1], unlu = /[aeıioöuüâîō]/i.test(h);
      if (!hizliYaz && Ses.hece(h.toLocaleLowerCase('tr'), i / metin.length, metin.endsWith('?'))) kedi.hece = /[aeoöâ]/i.test(h) ? 1 : 0.6; else if (unlu) kedi.hece = 0.8;
      await bekle(/[.!?]/.test(h) && i < metin.length ? 260 : h === ',' ? 130 : 48); if (no !== soyleNo) return false;
    }
  }
  kedi.konus = false; konusuyor = false; balonZaman = setTimeout(() => { if (no === soyleNo) goster(b, false); }, r === 'sessiz' ? 2600 + metin.length * 24 : 1800 + metin.length * 12); siradakiniSoyle(); return true;
}
function sus() { soyleNo++; konusuyor = false; siradaki = null; kedi.konus = false; clearTimeout(balonZaman); Ses.konusmaDur(); goster('#balon', false); }
const torbalar = {};
const lafKat = () => { const r = Math.random(), s = new Date().getHours(); return s < 5 && r < 0.12 ? 'gec_saat' : r < 0.5 ? 'tatli' : r < 0.74 ? 'absurt' : 'meme'; };
// Aynı cümle, hepsi bitmeden tekrar etmez. Kedi konuşuyorsa: normalde söylenmez · 'sirada': sözü bitince söylenir · 'kes': araya girer.
function tepki(kat, kural) {
  const l = veri.tepki[kat]; if (!l) return Promise.resolve();
  if (konusuyor && kural !== 'kes') { if (kural === 'sirada') siradaki = { kat, mod, son: Date.now() + 9000 }; return Promise.resolve(); }
  if (!torbalar[kat]?.length) torbalar[kat] = [...l.keys()].sort(() => Math.random() - 0.5);
  const i = torbalar[kat].shift(); return soyle(doldur(l[i]), `${kat}_${String(i + 1).padStart(2, '0')}`);
}
function siradakiniSoyle() { // bayatlamadıysa ve kedi hâlâ aynı haldeyse
  const s = siradaki; siradaki = null; if (!s) return;
  setTimeout(() => { if (!konusuyor && s.mod === mod && Date.now() < s.son) tepki(s.kat); }, 450);
}
const sikSesler = () => ['tatli', 'absurt', 'oksa', 'gidik', 'sarilma', 'gobek', 'salla', 'mama', 'sinir1', 'sinir2', 'kacis', 'donus', 'bosta', 'uyu', 'uyan', 'meme', 'gec_saat'].flatMap((k) => veri.tepki[k].map((_, i) => `${k}_${String(i + 1).padStart(2, '0')}`));
function isimli(anahtar, isim = kayit.sahip) {
  const k = veri.isimli[anahtar], m = typeof k === 'string' ? k : k[veri.cinsiyet[isim]] || Object.values(k)[0];
  return soyle(doldur(m, isim), `${anahtar}_${slug(isim)}`);
}

// ---------- yüz ve efekt kısayolları ----------
let yuzZaman = 0;
const temelYuz = () => (mod === 'uyku' || mod === 'baslangic' ? 'uykulu' : 'normal');
function yuz(ad, ms) { kedi.yuz(ad); clearTimeout(yuzZaman); if (ms) yuzZaman = setTimeout(() => { if (mod !== 'oyun') kedi.yuz(temelYuz()); }, ms); }
const ust = () => kedi.zemin - (kedi.y + 190) * kedi.s;
const kalpler = (n = 3) => parca.kalpler(kedi.x, ust(), n, 55 * kedi.s);
kedi.onKon = konma;
function konma(hiz) { if (hiz > 200 && !kacHizli) { Ses.efekt('kon'); parca.toz(kedi.x, kedi.zemin, hiz > 500 ? 8 : 4, kedi.s); } if (hiz > 560) titre(8); }

// ---------- renk, giysi, yer ----------
let gokkusagi = false;
function renkUygula(r) { gokkusagi = r === 'gokkusagi'; if (!gokkusagi) renkHedef = renkCoz(r); }
const ILK_ISIK = '#fff4e0'; // ışık seçilene kadar sade beyaz
let renkHedef = renkCoz(ILK_ISIK);
const dogumGunu = () => I.dogumGunuMu(kayit, Date.now());
function giyin() { Object.assign(kedi.giysi, kayit.giysi); if (kayit.giysi.bas === 'yok' && dogumGunu()) kedi.giysi.bas = 'parti'; kedi.desen = kayit.desen; kedi.gozRenk = kayit.goz; kedi.harf = (kayit.sahip || '')[0] || ''; }
const dolapIsleri = {
  ses: (a) => Ses.efekt(a),
  renk(r) { kayit.renk = r; kaydet(); renkUygula(r); kedi.durt(kedi.x, kedi.zemin - 120 * kedi.s, 0.6); Ses.efekt('trill'); },
  gorunus(tur, id) { if (kayit[tur] === id) return; kayit[tur] = id; giyin(); kaydet(); Ses.efekt('pop'); kedi.durt(kedi.x, kedi.zemin - 120 * kedi.s, 0.6); yuz('mutlu', 1400); },
  esya(e) {
    if (e.id !== 'yok' && !I.sahipMi(kayit, e.id)) {
      const s = I.satinAl(kayit, e.id);
      if (s !== 'tamam') { Ses.efekt('olmaz'); kedi.yuz('bikkin'); yuz('bikkin', 1500); A.haber(s === 'balik' ? `${e.fiyat - kayit.balik} balık daha lazım` : s === 'seviye' ? `${e.seviye}. seviyede açılır` : 'Rüya defterini bitirince açılır'); if (!konusuyor) tepki(s === 'balik' ? 'para_yok' : 'seviye_yok'); return; }
      Ses.efekt('al'); A.haber(`${e.ad} artık sizin`); sonucIsle(I.olay(kayit, 'giyin')); tepki('satin');
    } else if (e.tur === 'zemin') { if (kayit.zemin === e.id) return; Ses.efekt('vjj'); if (!konusuyor && Math.random() < 0.5) tepki('zemin'); }
    else { if (kayit.giysi[e.tur] === e.id) return; Ses.efekt('pop'); if (e.id !== 'yok') { sonucIsle(I.olay(kayit, 'giyin')); if (!konusuyor) tepki('giyin'); } }
    if (e.tur === 'zemin') { kayit.zemin = e.id; sahne.sec(e.id); kedi.ortam = sahne.ortam; Ses.muzikOda(e.id); kedi.zipla(0.6); }
    else { kayit.giysi[e.tur] = e.id; giyin(); kedi.sapkaY.v -= 260; kedi.durt(kedi.x, ust(), 0.5); parca.patla('yildiz', kedi.x, ust(), 10, { renkler: ['#ffe27a', '#fff', css(kedi.renk)] }); yuz('mutlu', 1600); boyutla(); }
    kaydet(); bilgi();
  },
};

// ---------- ilerleme ----------
const bilgi = () => { A.bilgi(kayit); goster('#defter-nokta', kayit.gorev.liste.some((g) => g.n < I.GOREVLER[g.id].hedef) && kayit.defterGun !== kayit.gorev.gun); };
function sonucIsle(r) {
  for (const g of r.gorevler) A.haber(`Görev bitti: ${I.GOREVLER[g].ad}`, 20);
  if (r.hepsi) { A.haber('Bugünün bütün işleri bitti', 35); setTimeout(() => { if (mod === 'normal' && !konusuyor) tepki('gorev'); }, 5000); }
  for (const z of r.rozetler) A.haber(`Rozet: ${I.ROZETLER.find((x) => x.id === z).ad}`, 15);
  if (r.gorevler.length || r.rozetler.length) Ses.efekt('al');
  if (r.seviye) seviyeAtla(r.seviye);
  kaydet(); bilgi();
}
function seviyeAtla(s) { A.haber(`${s.no}. seviye: ${s.unvan}`); Ses.efekt('seviye'); parca.konfeti(W); titre([20, 40, 20]); if (mod === 'normal' && !A.kagitAcik()) setTimeout(() => { if (mod === 'normal') { yuz('ask', 3000); kedi.zipla(1); tepki('seviye', 'sirada'); } }, 700); }
function olay(ad, xp = 0, t = 0, m = 0) {
  I.zamanGecir(kayit, Date.now(), mod === 'uyku');
  kayit.tokluk = sinirla(kayit.tokluk + t, 0, 100); kayit.mutluluk = sinirla(kayit.mutluluk + m, 0, 100);
  const s = xp ? I.yakinlik(kayit, xp) : null, r = I.olay(kayit, ad); if (s) r.seviye = r.seviye || s; sonucIsle(r);
}
function ogren(adim) { // ilk günün üç ipucu: okşa → mama → oyna
  if (kayit.ogren !== adim) return; kayit.ogren = adim + 1; kaydet();
  const kat = ['ilk_oksa', 'ilk_mama', 'ilk_oyna'][adim];
  (async () => { await bekle(1200); while (konusuyor) await bekle(400); await bekle(900); if (mod === 'normal' && !A.kagitAcik()) tepki(kat, 'sirada'); })();
}

// ---------- uyanma ve sahiplenme ----------
const vakit = () => { const s = new Date().getHours(); return s >= 5 && s < 11 ? 'sabah' : s >= 11 && s < 17 ? 'ogle' : s >= 17 && s < 22 ? 'aksam' : 'gece'; };
function arayuzAc() {
  for (const x of ['#isimler', '#onay', '#uyandir', '#kod-ac', '#isik-sec', '#soru']) goster(x, false);
  goster('#panel', true); goster('#ust', true); I.zamanGecir(kayit, Date.now()); I.gorevleriYenile(kayit, Date.now()); kaydet(); bilgi(); boyutla();
}
function isigiAc() { kedi.uyuyor = false; karanlik.h = 0; kedi.isik.d = 0.5; kedi.isik.v = 9; govde.classList.remove('uyku'); } // ışık titreyip açılır
async function uyandir() {
  if (mod !== 'baslangic') return;
  Ses.ac(); Ses.ayarla({ ses: kayit.ayar.ses !== false, muzik: kayit.ayar.muzik !== false }); Ses.muzikOda(kayit.zemin); izinIste();
  navigator.storage?.persist?.().catch(() => {});
  goster('#uyandir', false); goster('#kod-ac', false); A.kagitKapat(); mod = kayit.sahip ? 'normal' : 'secim'; isigiAc(); yuz('saskin', 900); kedi.zipla(0.9); Ses.efekt('miyav'); parca.patla('yildiz', kedi.x, ust(), 14, { renkler: ['#fff', '#ffe9b0'] }); etkilesim();
  if (!kayit.sahip) { await bekle(600); await soyle(doldur(veri.giris, ''), 'giris'); if (mod === 'secim' && !secilen) goster('#isimler', true); return; }
  const once = kayit.sonZiyaret; kayit.sonZiyaret = Date.now(); kayit.ziyaret = (kayit.ziyaret || 0) + 1; kaydet();
  if (!kayit.renk) { mod = 'secim'; boyutla(); await bekle(500); await isikSec(); mod = 'normal'; } // ilk seferde ışığı seçmeden çıkmış
  arayuzAc(); await bekle(650);
  if (dogumGunu() && kayit.dogumYil !== new Date().getFullYear()) { kayit.dogumYil = new Date().getFullYear(); kayit.balik += 50; kaydet(); bilgi(); A.haber(`İyi ki doğdun, ${kayit.sahip}!`, 50); parca.konfeti(W, 120); Ses.efekt('seviye'); yuz('ask', 5000); kedi.zipla(1.2); kalpler(12); await bekle(1600); }
  if (sahne.yilbasi && kayit.yilbasi !== new Date().getFullYear()) { kayit.yilbasi = new Date().getFullYear(); kaydet(); parca.konfeti(W, 110); yuz('ask', 4000); await tepki('yilbasi'); }
  else if (once && Date.now() - once > 864e5) { yuz('kizgin', 1500); await isimli('ozledim'); } else await isimli(vakit());
  await bekle(1100); if (mod !== 'normal') return; const h = I.gunlukHediye(kayit, Date.now());
  if (h) { kaydet(); bilgi(); A.haber(h.seri > 1 ? `${h.seri} gün üst üste geldin` : 'Günün balığı', h.balik); Ses.efekt('altin'); parca.patla('balik', kedi.x, ust(), 12, { renkler: ['#5db8f0', '#ffcf3f'], hiz: 260 }); if (!konusuyor) await tepki('gunluk'); }
  else if (kayit.tokluk < 30 && !konusuyor) tepki('ac');
  ogren(0);
}
let secilen = null;
function isimSec(isim) { secilen = isim; goster('#isimler', false); goster('#onay', true); Ses.efekt('pop'); yuz('saskin', 1500); kedi.zipla(0.5); isimli('onay', isim); }
let isikBitti = null;
function isikSec() { // ışığın rengini sahibi seçer; hiçbiri seçili gelmez
  return new Promise((bitir) => {
    isikBitti = bitir; $('#isik-renkler').replaceChildren(...A.RENKLER.map(([r, ad]) => A.el('button', { class: `renk${r === 'gokkusagi' ? ' gokkusagi' : ''}`, type: 'button', 'aria-label': ad, 'aria-pressed': 'false', style: r[0] === '#' ? `background:${r}` : undefined, onclick: (e) => {
      for (const b of $('#isik-renkler').children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); kayit.renk = r; renkUygula(r); Ses.efekt('pop'); kedi.durt(kedi.x, kedi.zemin - 120 * kedi.s, 0.7); kedi.zipla(0.4); $('#isik-tamam').disabled = false;
    } })));
    $('#isik-tamam').disabled = true; goster('#isik-sec', true);
  });
}
async function onayla() {
  if (!secilen || kayit.sahip) return;
  Object.assign(kayit, { sahip: secilen, tarih: new Date().toISOString(), ziyaret: 1, sonZiyaret: Date.now(), ogren: 0 }); // kilit: bundan sonra bu telefonda değişmez
  kaydet(); goster('#onay', false); giyin();
  yuz('ask', 4500); kalpler(14); parca.konfeti(W, 90); kedi.zipla(1.2); Ses.efekt('seviye'); titre([30, 50, 30]); etkilesim();
  isimli('sahiplendi', secilen); await bekle(1500); await isikSec();
  I.gunlukHediye(kayit, Date.now()); kaydet(); mod = 'normal'; etkilesim(); arayuzAc(); kalpler(6); kedi.zipla(0.8); ogren(0);
}

// ---------- sinir ölçeri: çok uğraşırsan önce uyarır, sonra kaçar ----------
let sinir = 0, uyari1 = false, uyari2 = false, gitti = false, sonYokum = 0, kacHizli = false;
function kizdir(n) {
  if (mod !== 'normal') return true;
  sinir += n; if (konusuyor) sinir = Math.min(sinir, 99); // sözünün ortasında kaçmaz
  if (sinir >= 100) { kac(); return true; }
  if (sinir >= 70 && !uyari2) { uyari2 = true; yuz('kizgin', 2500); kedi.seker(0.6); Ses.efekt('tisla'); tepki('sinir2', 'sirada'); return true; }
  if (sinir >= 45 && !uyari1) { uyari1 = true; yuz('kizgin', 1800); tepki('sinir1', 'sirada'); return true; }
  return false;
}
async function kac() { // lamba kaçınca ışık da gider
  mod = 'kacti'; govde.classList.add('kacti'); mama = null; sinek = null; parmakBirak(true); A.kagitKapat(); yuz('kizgin'); kedi.seker(0.8); Ses.efekt('tisla'); const soz = tepki('kacis', 'kes'); olay('kacis');
  await Promise.all([bekle(2300), Promise.race([soz, bekle(9000)])]); sus(); // sözünü bitirip kaçar
  kacHizli = true; const v = W * 1.05;
  while (kedi.x < W + 130 * kedi.s) { kedi.zipla(0.62, v); Ses.efekt('hop'); parca.toz(kedi.x, kedi.zemin, 4, kedi.s); await bekle(420); }
  gitti = true; karanlik.h = 1; $('#yok-yazi').textContent = `${KEDI_ADI} evden kaçtı. Işık da onunla gitti.`; goster('#yok-yazi', true);
  await bekle(aralik(11000, 14000)); for (let i = 0; konusuyor && i < 40; i++) await bekle(200); goster('#yok-yazi', false); sus(); kedi.x = kedi.eskiX = -130 * kedi.s; gitti = false; karanlik.h = 0; yuz('normal');
  while (Math.abs(kedi.x - evX) > 12) { kedi.zipla(0.62, sinirla((evX - kedi.x) / 0.3, -v, v)); Ses.efekt('hop'); await bekle(430); }
  kacHizli = false; sinir = 0; uyari1 = uyari2 = false; mod = 'normal'; govde.classList.remove('kacti'); etkilesim(); Ses.efekt('trill'); kayit.mutluluk = Math.max(0, kayit.mutluluk - 10); bilgi(); tepki('donus');
}

// ---------- dokunma çeşitleri ----------
let parmak = null, uzunZaman = 0, sarilFazla = 0, oksamaT = 0, oksamaKonustu = false, oksamaYasak = 0, sonGidik = 0, sonGobek = 0, sonKalp = 0; const dokunuslar = [];
function oksamaBasla() { parmak.oksama = true; clearTimeout(uzunZaman); yuz('mutlu'); kedi.mirr = 1; Ses.mirrBasla(); oksamaT = saat; oksamaKonustu = false; }
function oksamaSur() {
  const s = saat - oksamaT; sinir = Math.max(0, sinir - 1);
  if (s > 8) { oksamaYasak = saat + 4; parmakBirak(true); yuz('kizgin', 2200); tepki('oksa_fazla'); return; } // fazla sevgi
  if (!oksamaKonustu && s > 1.3) { oksamaKonustu = true; tepki('oksa'); olay('oksa', 4, 0, 6); ogren(1); }
  if (saat - sonKalp > 0.28) { sonKalp = saat; parca.kalpler(parmak.x, parmak.y - 12, 1, 8); }
}
function sarilma() {
  parmak.uzun = true; yuz('ask'); Ses.efekt('trill'); kalpler(5); kedi.mirr = 0.6; titre(15); if (!konusuyor) tepki('sarilma'); olay('saril', 4, 0, 5);
  sarilFazla = setTimeout(() => { if (parmak?.uzun) { yuz('sersem', 2000); tepki('sarilma_fazla'); } }, 5500);
}
function parmakBirak(iptal) {
  clearTimeout(uzunZaman); clearTimeout(sarilFazla); const p = parmak; parmak = null; kedi.bastir(0, 0, false); Ses.mirrDur(); kedi.mirr = 0;
  if (!p || iptal) return;
  if (p.oksama) yuz('mutlu', 900); else if (p.uzun) { if (kedi.ifade === 'ask') yuz('ask', 1200); } else dokun(p);
}
function dokun(p) {
  const t = saat, [lx, ly] = kedi.yerel(p.x, p.y); dokunuslar.push(t); while (dokunuslar.length && t - dokunuslar[0] > 1.6) dokunuslar.shift();
  kedi.durt(p.x, p.y, 1); titre(6); parca.patla('nokta', p.x, p.y, 5, { hiz: 90, b: 0.5, g: 120, renkler: ['#fff', css(kedi.renk)] }); const hizli = dokunuslar.length >= 3;
  if (kizdir(hizli ? 5 : 2)) return;
  if (dokunuslar.length >= 6 && t - sonGidik > 3.5) { sonGidik = t; dokunuslar.length = 0; sinir += 10; yuz('gidik', 3200); kedi.seker(0.9); Ses.efekt('kikir'); setTimeout(() => { if (mod === 'normal') tepki('gidik'); }, 350); olay('gidik', 2, 0, -2); return; }
  if (hizli) { kalpler(1); kedi.zipla(0.3); olay('dokun'); return; }
  if (ly > -62 && Math.random() < 0.5 && t - sonGobek > 6) { sonGobek = t; sinir += 10; yuz('kizgin', 2600); kedi.seker(0.4); Ses.efekt('tisla'); setTimeout(() => { if (mod === 'normal') tepki('gobek'); }, 450); olay('gobek', 0, 0, -3); return; }
  if (ly < -186 && Math.abs(lx) > 18) kedi[lx < 0 ? 'kulSol' : 'kulSag'].v -= 14;
  if (Math.random() < 0.2) Ses.efekt('miyav'); kalpler(3); yuz('mutlu', 900); kedi.zipla(0.42); olay('dokun', 1, 0, 1);
  if (!konusuyor) setTimeout(() => { if (!konusuyor && mod === 'normal' && !parmak) tepki(lafKat()); }, 450);
}
const etkilesim = () => { sonEtki = saat; };
function girdiKur() {
  let no = null;
  tuval.addEventListener('pointerdown', (e) => {
    if (no !== null && e.pointerId !== no) return; no = e.pointerId; try { tuval.setPointerCapture(no); } catch {}
    const x = e.clientX, y = e.clientY; etkilesim(); Ses.devam();
    if (mod === 'oyun') { if (oyun.dur === 'oyun') oyun.o.bas?.(x, y); return; }
    if (mod === 'secim' && konusuyor) hizliYaz = true;
    if (mod === 'baslangic') return; // uyandırma 'click' ile: iPhone sesi ve hareket iznini ancak o zaman verir
    if (mod === 'uyku') { if (kedi.icinde(x, y)) uyan(); return; }
    if (mod === 'kacti') { if (gitti && saat - sonYokum > 3.5) { sonYokum = saat; tepki('yokum'); } return; }
    kedi.bak(x, y);
    if (mod === 'secim') { if (kedi.icinde(x, y)) { kedi.durt(x, y, 1); } return; }
    if (soruAcik) return;
    if (sinek && Math.hypot(x - sinek.x, y - sinek.y) < 46) { sinekYakala(); return; }
    if (sahne.kayan && Math.hypot(x - sahne.kayan.x + 20, y - sahne.kayan.y + 8) < 60) { dilek(); return; }
    if (kedi.icinde(x, y)) {
      parmak = { x, y, yol: 0, oksama: false, uzun: false }; kedi.bastir(x, y, true); clearTimeout(uzunZaman); uzunZaman = setTimeout(() => { if (parmak && !parmak.oksama && parmak.yol < 18) sarilma(); }, 620); return;
    }
    const d = sahne.dokunulan(x, y); if (d) { dekor(d); return; }
    if (y > sahne.S.masa - 10) { ziplaGit(x); } // masaya dokununca oraya zıplar
  });
  tuval.addEventListener('pointermove', (e) => {
    const x = e.clientX, y = e.clientY;
    if (mod === 'oyun') { if (e.pointerId === no || e.pointerType === 'mouse') { if (oyun.dur === 'oyun' && (e.pointerId === no && e.buttons || oyun.id === 'lazer' || oyun.id === 'yagmur')) oyun.o.surukle?.(x, y); } return; }
    if (mod === 'normal' || mod === 'secim') kedi.bak(x, y);
    if (!parmak || e.pointerId !== no) return;
    const dx = x - parmak.x, dy = y - parmak.y; parmak.yol += Math.hypot(dx, dy); parmak.x = x; parmak.y = y; kedi.bastir(x, y, true); kedi.surukle(dx, dy);
    if (!parmak.oksama && !parmak.uzun && parmak.yol > 45 && saat > oksamaYasak) oksamaBasla();
    if (parmak?.oksama) { etkilesim(); oksamaSur(); }
  });
  const birak = (e) => { if (e.pointerId !== no) return; no = null; if (mod === 'oyun') { oyun?.o.birak?.(); return; } if (parmak) parmakBirak(e.type === 'pointercancel'); };
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak); addEventListener('contextmenu', (e) => { if (!e.target.closest?.('input, textarea, img')) e.preventDefault(); });
  tuval.addEventListener('click', (e) => { if (mod === 'baslangic' && kedi.icinde(e.clientX, e.clientY, 20)) uyandir(); });
  for (const o of ['pointerup', 'touchend', 'click']) addEventListener(o, () => { if (mod !== 'baslangic') Ses.devam(); }, { passive: true });
  addEventListener('touchmove', (e) => { if (!e.target.closest?.('#kagit')) e.preventDefault(); }, { passive: false }); // iOS sayfa esnemesi
  addEventListener('keydown', (e) => { if (mod === 'oyun' && oyun.dur === 'oyun' && (e.code === 'Space' || e.code.startsWith('Arrow'))) { e.preventDefault(); if (e.code === 'ArrowLeft') oyun.o.surukle?.(kedi.x - 90, kedi.zemin - 60); else if (e.code === 'ArrowRight') oyun.o.surukle?.(kedi.x + 90, kedi.zemin - 60); else if (!e.repeat) oyun.o.bas?.(W / 2, H / 2); } });
  addEventListener('keyup', (e) => { if (mod === 'oyun' && (e.code === 'Space' || e.code === 'ArrowUp')) oyun.o.birak?.(); });
}
function ziplaGit(x) { if (!kedi.yerde || mod !== 'normal') return; const g = 0.75, u = (2 * 620 * g) / kedi.yercekimi, hx = sinirla(x, 85 * kedi.s, W - 85 * kedi.s); kedi.zipla(g, (hx - kedi.x) / u); Ses.efekt('hop'); }
function dekor(d) { kedi.bak(d.x, d.y); Ses.efekt('pop'); parca.patla('yildiz', d.x, d.y, 6, { hiz: 110, b: 0.7, renkler: ['#fff', '#ffe9b0'] }); if (!konusuyor) tepki(`dekor_${d.id}`); }
function dilek() { const k = sahne.kayan; sahne.kayan = null; Ses.efekt('dilek'); parca.patla('yildiz', k.x, k.y, 18, { renkler: ['#fff', '#ffe27a'], g: 80 }); kayit.balik += 10; A.haber('Dilek tuttun', 10); yuz('ask', 2500); kedi.zipla(0.6); tepki('dilek'); olay('dilek', 5, 0, 5); }

// ---------- sallama, eğme, ters çevirme (iPhone'da izin dokunuşun içinde istenmeli) ----------
let hareketKurulu = false, sonIvme = null, sarsim = [], sonSalla = 0, egim = 0, asagiBas = 0, sonAsagi = 0;
function izinIste() {
  const D = window.DeviceMotionEvent, O = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === 'function') { D.requestPermission().then((s) => { if (s === 'granted') hareketKur(); }).catch(() => {}); if (O && typeof O.requestPermission === 'function') O.requestPermission().catch(() => {}); } else hareketKur();
}
function hareketKur() {
  if (hareketKurulu) return; hareketKurulu = true;
  addEventListener('devicemotion', (e) => {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
    if (sonIvme) {
      const dx = a.x - sonIvme.x, d = Math.abs(dx) + Math.abs(a.y - sonIvme.y) + Math.abs(a.z - sonIvme.z);
      if (mod === 'normal' && d > 3) { kedi.egik.v -= sinirla(dx, -14, 14) * 0.12; kedi.ez.v += sinirla(a.y - sonIvme.y, -14, 14) * 0.05; } // telefon sarsılınca jöle titrer
      if (d > 24) { const t = Date.now(); sarsim = sarsim.filter((x) => t - x < 900); sarsim.push(t); if (sarsim.length >= 3 && t - sonSalla > 4000 && mod === 'normal') { sonSalla = t; sarsim = []; salla(); } }
    }
    sonIvme = { x: a.x, y: a.y, z: a.z };
  });
  addEventListener('deviceorientation', (e) => {
    if (e.gamma != null) egim = sinirla(e.gamma, -45, 45);
    if (e.beta != null && Math.abs(e.beta) > 155) { if (!asagiBas) asagiBas = Date.now(); else if (Date.now() - asagiBas > 1200 && Date.now() - sonAsagi > 30000 && mode()) { sonAsagi = Date.now(); tepki('yuz_asagi'); } } else asagiBas = 0;
  });
}
const mode = () => mod === 'normal' && !A.kagitAcik();
function salla() { if (soruAcik || kizdir(25)) return; etkilesim(); yuz('sersem', 3000); kedi.seker(0.7); Ses.efekt('miyav'); setTimeout(() => { if (mod === 'normal') tepki('salla'); }, 400); olay('salla', 1, 0, -2); }

// ---------- bakım ----------
let mama = null;
function mamaVer() {
  if (mod !== 'normal' || mama || soruAcik) return; I.zamanGecir(kayit, Date.now());
  if (kayit.tokluk > 92) { yuz('bikkin', 1800); if (konusuyor) A.haber('Karnı tok'); else tepki('tok'); return; }
  mama = { t: 0, x: kedi.x + aralik(-60, 60), a: aralik(-2, 2) }; yuz('saskin'); Ses.efekt('vjj');
}
function mamaAdim(dt) {
  if (!mama) return; mama.t += dt / 0.62; const ax = kedi.x, ay = kedi.zemin - (110 + kedi.y) * kedi.s; mama.X = mama.x + (ax - mama.x) * mama.t; mama.Y = -30 + (ay + 30) * mama.t * mama.t; kedi.bak(mama.X, mama.Y);
  if (mama.t < 1) return;
  mama = null; yuz('yiyor', 1500); Ses.efekt('cigneme'); kedi.durt(kedi.x, ay, 0.8); olay('mama', 3, 25, 5);
  for (let i = 0; i < 5; i++) setTimeout(() => parca.patla('kirinti', kedi.x, ay, 4, { hiz: 120, renkler: ['#9fdcff', '#5db8f0', '#fff'], b: 0.9 }), i * 190); setTimeout(() => { if (mod === 'normal') { tepki('mama'); ogren(2); } }, 900);
}
function uykuDugmesi(uyuyor) { const b = $('#uyku-dugme'); b.replaceChildren(A.simge(uyuyor ? 'gunes' : 'ay'), A.el('span', {}, uyuyor ? 'Uyandır' : 'Uyut')); }
let uykuT = 0, zT = 0, ruyaNo = null, ruyaBakildi = false;
function uyut() { if (mod === 'uyku') return uyan(); if (mod !== 'normal' || soruAcik) return; mod = 'uyku'; uykuT = 0; ruyaNo = null; ruyaBakildi = false; sinek = null; Ses.efekt('esne'); kedi.uyuyor = true; karanlik.h = 1; yuz('uykulu'); uykuDugmesi(true); tepki('uyu', 'sirada'); olay('uyku', 3); Ses.muzikOda(kayit.zemin, 0.6); }
function uyan() {
  if (mod !== 'uyku') return; mod = 'normal'; isigiAc(); uykuDugmesi(false); goster('#ruya-balonu', false); yuz('saskin', 1100); kedi.zipla(0.8); Ses.efekt('miyav'); Ses.muzikOda(kayit.zemin); etkilesim();
  if (ruyaNo !== null) { A.haber('Rüya deftere yazıldı'); ruyaNo = null; } setTimeout(() => { if (mod === 'normal' && !A.kagitAcik()) tepki('uyan', 'sirada'); }, 350);
}
function uykuAdim(dt) {
  const once = uykuT; uykuT += dt; if ((zT -= dt) < 0) { zT = 1.5; parca.ekle('z', kedi.x + 46 * kedi.s, ust() + 14, { vx: 14, vy: -26, omur: 2.6, b: aralik(0.8, 1.5), renk: '#e6dcff', sal: 14 }); }
  if (Math.floor(once) !== Math.floor(uykuT)) { I.zamanGecir(kayit, Date.now(), true); bilgi(); }
  if (!ruyaBakildi && uykuT >= 7 && !konusuyor) { ruyaBakildi = true; const n = I.ruyaGor(kayit, Date.now()); if (n !== null) { ruyaNo = n; kaydet(); sus(); goster('#ruya-balonu', true); Ses.efekt('dilek'); } }
}

// ---------- canlılık: sinek, hapşırık, boşta konuşma, trip soruları ----------
let sonEtki = 0, bostaSure = 22, bostaSayi = 0, kimilT = 9, sinek = null, sinekT = aralik(45, 80), soruAcik = null, soruZaman = 0; const sorulan = new Set();
function soruSor(s) { soruAcik = s; sorulan.add(s.id); $('#soru-evet').textContent = s.evet.replace(/\s*\p{Extended_Pictographic}/gu, ''); $('#soru-hayir').textContent = s.hayir; goster('#panel', false); goster('#soru', true); yuz('saskin'); clearTimeout(soruZaman); soruZaman = setTimeout(() => { if (soruAcik === s) soruKapat(); }, 25000); soyle(s.soru, `soru_${s.id}`); }
function soruKapat() { soruAcik = null; goster('#soru', false); goster('#panel', true); yuz('normal'); }
async function ruyaOku(i, yer) { // defterde dokunulan rüyayı okur; okunan yer koyulaşır
  sus(); A.okumaBitir(); if (i === undefined || !yer) return; konusuyor = true; const yaz = A.okumaBasla(yer, ekstra.ruyalar[i].metin);
  const r = await seslendir(`ruya_${String(i + 1).padStart(2, '0')}`, ekstra.ruyalar[i].metin, yaz, 8000); if (r === 'kesildi') return; konusuyor = false; A.okumaBitir(); if (r === 'sessiz' && kayit.ayar.ses === false) A.haber('Ses ayarlardan kapalı');
}
function soruCevap(evet) {
  const s = soruAcik; if (!s) return; clearTimeout(soruZaman); soruKapat(); etkilesim(); const y = evet ? s.yuz_evet : s.yuz_hayir; yuz(y, y === 'kus' ? 8000 : 3000);
  if (y === 'ask') { kalpler(9); Ses.efekt('trill'); kayit.mutluluk = Math.min(100, kayit.mutluluk + 8); } else if (y === 'kus' || y === 'kizgin') { Ses.efekt('tisla'); kayit.mutluluk = Math.max(0, kayit.mutluluk - 5); } else kedi.zipla(0.6);
  kaydet(); bilgi(); soyle(evet ? s.cevap_evet : s.cevap_hayir, `soru_${s.id}_${evet ? 'evet' : 'hayir'}`);
}
function canlilik(dt) {
  if (Math.abs(kedi.x - evX) > 26 && saat - sonEtki > 6 && kedi.yerde) ziplaGit(evX); // eve dönüş
  if (A.kagitAcik() || soruAcik || mama || parmak) return;
  if ((kimilT -= dt) < 0 && !konusuyor && kedi.yerde) {
    kimilT = aralik(7, 15); const r = Math.random(), g = vakit() === 'gece';
    if (r < 0.07) { yuz('bikkin', 700); Ses.efekt('hapsu'); setTimeout(() => { kedi.ez.v -= 5; kedi.isik.v -= 9; yuz('gidik', 500); parca.patla('nokta', kedi.x, kedi.zemin - 108 * kedi.s, 12, { hiz: 200, b: 0.5 }); if (mode()) tepki('hapsu'); }, 320); }
    else if (r < (g ? 0.35 : 0.14)) { yuz('uykulu', 1700); Ses.efekt('esne'); kedi.ez.v += 1.6; }
    else if (r < 0.6) { kedi.bak(aralik(0, W), aralik(H * 0.1, H * 0.7)); } else if (r < 0.8) { kedi.zipla(0.35); Ses.efekt('hop'); } else { kedi.kulSol.v -= 14; kedi.kulSag.v -= 14; }
    if (kayit.sarj < 12 && Math.random() < 0.4) { tepki('sarj_az'); return; }
  }
  if (!sinek && (sinekT -= dt) < 0 && !konusuyor) { sinekT = aralik(90, 170); sinek = { x: -20, y: H * 0.35, t: 0, a: 0 }; if (Math.random() < 0.6) tepki('sinek'); }
  if (saat - sonEtki > bostaSure && !konusuyor && bostaSayi < 8) { etkilesim(); bostaSayi++; bostaSure = aralik(22, 42); const k = veri.sorular.filter((s) => !sorulan.has(s.id)); if (k.length && Math.random() < 0.4) soruSor(sec(k)); else { yuz('saskin', 900); kedi.zipla(0.4); tepki(Math.random() < 0.7 ? 'bosta' : 'meme'); } }
}
function sinekAdim(dt) {
  if (!sinek) return; const s = sinek; s.t += dt; s.a += aralik(-9, 9) * dt; const hx = kedi.x + Math.cos(s.t * 0.9) * W * 0.34, hy = ust() + 30 + Math.sin(s.t * 1.7) * 70, cik = s.t > 13;
  s.x += ((cik ? W + 80 : hx) - s.x) * dt * 1.6 + Math.cos(s.a * 6) * 60 * dt; s.y += ((cik ? H * 0.2 : hy) - s.y) * dt * 1.6 + Math.sin(s.a * 7) * 60 * dt; if (mod === 'normal') { kedi.bak(s.x, s.y); if (kedi.ifade === 'normal') kedi.yuz('odak'); }
  if (cik && s.x > W + 30) { sinek = null; yuz('normal'); if (mode() && !konusuyor) tepki('sinek_kacti'); }
}
function sinekYakala() { const s = sinek; sinek = null; Ses.efekt('hop'); kedi.zipla(0.95, sinirla((s.x - kedi.x) * 2, -260, 260)); setTimeout(() => { parca.patla('nokta', s.x, s.y, 8, { renkler: ['#fff', '#4a4468'], b: 0.6 }); Ses.efekt('pop'); yuz('mutlu', 1600); if (mod === 'normal') tepki('sinek_yakala'); kayit.balik += 5; A.haber('Sinek yakalandı', 5); olay('sinek', 4, 2, 4); }, 260); }

// ---------- mini oyunlar ----------
function oyunYerlestir() {
  const S = sahne.S, o = oyun.o, k = Math.min(W / 390, H / 740, 1.5), z = typeof o.zeminOrani === 'function' ? o.zeminOrani() : o.zeminOrani;
  kedi.zemin = z ? H * z : S.zemin; kedi.s = o.kendiArka ? o.olcek * k : Math.min(o.olcek * k, (kedi.zemin - 70) / 250); kedi.x = kedi.eskiX = W * (o.kx || 0.5);
}
function oyunAc(id) { if (id === 'lazer') { oyunBasla(id); return; } A.anlatimKagidi(kayit, id, () => oyunBasla(id), null); }
function oyunBasla(id) {
  A.kagitKapat(); if (kayit.ogren < 3) { kayit.ogren = 3; kaydet(); } sus(); parmakBirak(true); parca.temizle(); sinek = null; mama = null; clearTimeout(yuzZaman); mod = 'oyun';
  for (const x of ['#ust', '#panel', '#soru']) goster(x, false); goster('#oyun-ust', true); goster('#oyun-puan', id !== 'lazer'); kedi.y = 0; kedi.vy = kedi.vx = 0; kedi.ziplaIste = null; kedi.onKon = konma; kedi.yuz('normal');
  // Önce ölçüleri kur, sonra oyunu yarat: oyunlar ölçüleri başta okur.
  const O = { lazer: { olcek: 0.95 }, itme: { olcek: 0.74, zeminOrani: 0.6, kx: 0.5 - (0.26 * Math.min(W, H * 0.66)) / W }, yagmur: { olcek: 0.8 }, ruya: { olcek: 0.42, kendiArka: true, kx: 0.27 }, hafiza: { olcek: 0.92, zeminOrani: (H - Math.min(H * 0.34, 262) - 50) / H } }[id];
  oyun = { id, o: O, puan: 0, can: 0, sure: null, dur: 'oyun' }; boyutla();
  const o = FABRIKA[id]({ S: sahne.S, kedi, parca, ses: (a) => Ses.efekt(a), sarsinti: (n) => { sarsinti = Math.min(10, sarsinti + n); titre(Math.min(30, n * 7)); }, canSayisi: () => oyun.can, olay: (a) => sonucIsle(I.olay(kayit, a)), laf: (k, p) => { if (Math.random() < p) tepki(k, p >= 1 ? 'sirada' : ''); },
    puan(n, x, y, renk, ad) { oyun.puan += n; $('#oyun-puan').textContent = oyun.puan; A.zipla($('#oyun-puan')); parca.yazi(ad ? `${ad} +${n}` : `+${n}`, sinirla(x, 60, W - 60), y, { renk, b: ad ? 21 : 24 }); },
    can(n) { oyun.can = Math.min(oyun.canMax, oyun.can + n); canCiz(); if (n < 0) titre(60); if (oyun.can <= 0) oyunBitir(900); } });
  oyun.o = { ...O, ...o, olcek: O.olcek, zeminOrani: O.zeminOrani, kx: O.kx }; oyun.can = oyun.canMax = o.can || 0; oyun.sure = o.sure || null; $('#oyun-puan').textContent = '0'; canCiz(); sureCiz(); Ses.muzikOda(id === 'ruya' ? 'bulut' : kayit.zemin, id === 'lazer' || id === 'itme' ? 1.5 : 1.25); Ses.efekt('trill'); oyun.o.basla();
}
function canCiz() { $('#oyun-can').replaceChildren(...[...Array(oyun.canMax)].map((_, i) => { const s = A.simge('kalp'); if (i >= oyun.can) s.classList.add('yok'); return s; })); $('#oyun-can').setAttribute('aria-label', `${oyun.can} can`); }
let sonSure = -1; function sureCiz() { const s = oyun.sure === null ? '' : `${Math.ceil(oyun.sure)} sn`; if (s !== sonSure) { sonSure = s; $('#oyun-sure').textContent = s; } }
async function oyunBitir(gecikme = 0) {
  if (!oyun || oyun.dur !== 'oyun') return; const bu = oyun; bu.dur = 'bitti'; Ses.efekt('bitti'); bu.o.birak?.(); await bekle(gecikme || 350); if (oyun !== bu) return;
  kedi.egik.h = 0; kedi.takip = false; kedi.ucuyor = false; kedi.kanat = 0; kedi.don.h = 0; kedi.isik.h = 1; kedi.soluk = 1; kedi.onKon = konma; if (kedi.y > 0) kedi.vx = 0; bu.o.bitis?.();
  if (bu.id === 'lazer') { odayaDon(); yuz('sersem', 2500); tepki('lazer_bitti', 'sirada'); return; } // oyuncak: puan, balık, yakınlık yok
  kayit.sarj = Math.max(0, kayit.sarj - 8); kayit.tokluk = Math.max(0, kayit.tokluk - 3); if (bu.puan) kayit.mutluluk = Math.min(100, kayit.mutluluk + 8);
  const enIyi = kayit.rekor[bu.id] || 0, r = I.oyunBitti(kayit, bu.id, bu.puan); r.enIyi = Math.max(enIyi, bu.puan); kaydet();
  odayaDon(); sonucIsle(r); if (r.rekor && bu.puan > 0) { parca.konfeti(W); Ses.efekt('seviye'); yuz('ask', 4000); } else yuz(bu.puan > enIyi * 0.5 ? 'mutlu' : 'bikkin', 3000);
  if (bu.puan || enIyi) A.sonucKagidi(bu.id, bu.puan, r, () => oyunBasla(bu.id), () => { A.kagitKapat(); }); tepki(r.rekor && bu.puan > 0 ? 'oyun_rekor' : bu.puan > enIyi * 0.5 ? 'oyun_iyi' : 'oyun_kotu', 'sirada');
}
function odayaDon() { mod = 'normal'; oyun = null; parca.temizle(); goster('#oyun-ust', false); goster('#ust', true); goster('#panel', true); kedi.y = 0; kedi.vy = 0; kedi.ziplaIste = null; kedi.x = kedi.eskiX = W / 2; boyutla(); kedi.x = kedi.eskiX = evX; kedi.zipla(0.5); Ses.muzikOda(kayit.zemin); etkilesim(); }

// ---------- fotoğraf ----------
function fotoCek() {
  if (mod !== 'normal' && mod !== 'uyku') return; Ses.efekt('foto'); parlama = 0; const w = Math.min(W, H * 0.8), h = Math.min(H * 0.8, w * 1.25), o = 1008 / w, kare = document.createElement('canvas'); kare.width = 1008; kare.height = Math.round(h * o);
  const sol = sinirla(kedi.x - w / 2, 0, W - w), tepe = sinirla(kedi.zemin + 60 - h, 0, H - h); ciz(); kare.getContext('2d').drawImage(tuval, sol * dpr, tepe * dpr, w * dpr, h * dpr, 0, 0, kare.width, kare.height); parlama = 1;
  const isik = css(gokkusagi ? [255, 190, 220] : kedi.renk), tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const cercevele = (not) => new Promise((r) => { // altına ad, istenirse not ve tarih yazılır
    const b = document.createElement('canvas'), x = b.getContext('2d'); b.width = 1080; b.height = kare.height + 36 + (not ? 216 : 160); const g = x.createLinearGradient(0, kare.height, 0, b.height); g.addColorStop(0, '#f3f0fa'); g.addColorStop(1, isik); x.fillStyle = '#f3f0fa'; x.fillRect(0, 0, b.width, b.height); x.globalAlpha = 0.45; x.fillStyle = g; x.fillRect(0, kare.height, b.width, b.height - kare.height); x.globalAlpha = 1; x.drawImage(kare, 36, 36);
    x.fillStyle = '#2a2140'; x.textAlign = 'center'; const yaz = (m, y, kal, boy) => { do { x.font = `${kal} ${boy}px "National Park",system-ui,sans-serif`; boy -= 2; } while (x.measureText(m).width > 1000 && boy > 20); x.fillText(m, 540, y); }; const y = kare.height + 36;
    yaz(`${KEDI_ADI} ve ${kayit.sahip}`, y + 72, 700, 58); if (not) yaz(not, y + 130, 700, 40); yaz(tarih, b.height - 34, 400, 34); b.toBlob(r, 'image/jpeg', 0.92);
  });
  const AD = 'otistik-pamuk.jpg', dosyaYap = (blob) => new File([blob], AD, { type: 'image/jpeg' });
  cercevele('').then((blob) => {
    if (!blob) return; let paylasir = false; try { paylasir = !!navigator.canShare?.({ files: [dosyaYap(blob)] }); } catch {}
    A.fotoKagidi(blob, { ad: `${KEDI_ADI} ve ${kayit.sahip}`, cercevele, paylas: paylasir ? (bl) => navigator.share({ files: [dosyaYap(bl)] }).catch(() => {}) : null, indir: (url) => { const a = A.el('a', { href: url, download: AD }); govde.append(a); a.click(); a.remove(); } });
    if (mod === 'normal') { yuz('mutlu', 2000); if (!konusuyor) tepki('foto'); } olay('foto', 2);
  });
}
let parlama = 0;

// ---------- döngü ----------
let onceki = performance.now(), kareT = 0, kareN = 0, kare = 0, renkAdi = '', kaliteOnce = null, kaliteSabit = false;
function guncelle(dt) {
  saat += dt; sinir = Math.max(0, sinir - dt * 7); if (sinir < 30) uyari1 = false; if (sinir < 50) uyari2 = false;
  if (!(mod === 'oyun' && oyun.id === 'hafiza')) kedi.renk = gokkusagi ? hsl((saat * 34) % 360, 0.95, 0.68) : renkKar(kedi.renk, renkHedef, Math.min(1, dt * 6));
  if (mod !== 'oyun') {
    kedi.isik.h = mod === 'baslangic' ? 0.07 + 0.04 * Math.sin(saat * 1.6) : mod === 'uyku' ? 0.13 + 0.05 * Math.sin(saat * 1.5) : 0.68 + 0.32 * Math.min(1, kayit.sarj / 35) - (kayit.sarj < 10 && Math.sin(saat * 17) > 0.8 ? 0.25 : 0);
    if (mod === 'normal' || mod === 'secim') { kedi.egik.h = egim * 0.006; if (Math.abs(egim) > 8 && !kedi.bakT) { kedi.gozX.h = (egim / 45) * 4; } }
  }
  karanlik.adim(dt); sahne.karanlik = sinirla(karanlik.d, 0, 1);
  if (mod === 'normal') { canlilik(dt); mamaAdim(dt); } else if (mod === 'uyku') uykuAdim(dt);
  sinekAdim(dt);
  if (mod === 'oyun' && oyun.dur === 'oyun') { oyun.o.guncelle(dt); if (oyun?.sure !== null && oyun?.dur === 'oyun') { oyun.sure -= dt; sureCiz(); if (oyun.sure <= 0) oyunBitir(500); } }
  kedi.guncelle(dt); parca.guncelle(dt); sahne.guncelle(dt, saat); sarsinti = Math.max(0, sarsinti - dt * 18); parlama = Math.max(0, parlama - dt * 3);
}
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
function ciz() {
  const o = mod === 'oyun' ? oyun.o : null, g = azHareket.matches ? 0 : sarsinti; c.setTransform(dpr, 0, 0, dpr, Math.sin(saat * 91) * g * dpr, Math.cos(saat * 77) * g * dpr);
  if (!o?.kendiArka) sahne.arka(c, saat, gitti ? { ...HAYALET, zemin: kedi.zemin } : kedi);
  o?.arka?.(c, saat); if (!gitti && (kedi.soluk ?? 1) === 1) kedi.ciz(c); o?.on?.(c, saat);
  if (mama) { c.save(); c.translate(mama.X, mama.Y); c.rotate(mama.a * (1 - mama.t) - 1.2); c.fillStyle = '#5db8f0'; c.beginPath(); c.ellipse(0, 0, 21, 13, 0, 0, TAU); c.fill(); c.fillStyle = '#3a8fd0'; c.beginPath(); c.moveTo(14, 0); c.lineTo(31, -12); c.lineTo(31, 12); c.fill(); c.fillStyle = '#231b33'; c.beginPath(); c.arc(-11, -3, 2.6, 0, TAU); c.fill(); c.restore(); }
  if (sinek) { const v = Math.sin(saat * 90) * 4; c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(sinek.x - 4, sinek.y - 5, 6, 3 + Math.abs(v) * 0.6, -0.7, 0, TAU); c.ellipse(sinek.x + 5, sinek.y - 5, 6, 3 + Math.abs(v) * 0.6, 0.7, 0, TAU); c.fill(); c.fillStyle = '#231b33'; c.beginPath(); c.ellipse(sinek.x, sinek.y, 5.5, 4.5, 0, 0, TAU); c.fill(); }
  if (!o?.kendiArka) sahne.on(c, saat); parca.ciz(c); if (parlama > 0) { c.fillStyle = `rgba(255,255,255,${parlama})`; c.fillRect(-20, -20, W + 40, H + 40); }
}
const HAYALET = { isik: { d: 0 }, x: 0, y: 0, s: 1, renk: [0, 0, 0] };
function dongu(t) {
  const ham = t - onceki; onceki = t; guncelle(Math.min(0.05, Math.max(0.001, ham / 1000))); ciz();
  kare++; if (ham < 200) { kareT += ham; kareN++; } if (kareN >= 90) { kaliteBak(kareT / kareN); kareT = kareN = 0; }
  if (kare % 6 === 0) { const r = css(kedi.renk); if (r !== renkAdi) { renkAdi = r; document.documentElement.style.setProperty('--renk', r); } }
  requestAnimationFrame(dongu);
}

// Telefon yetişemiyorsa çözünürlüğü kademeli düşürür. Düşürmek işe yaramadıysa (ör. iPhone'un Düşük Güç Modu zaten saniyede 30 kare verir) geri alır ve bir daha denemez.
function kaliteBak(ms) {
  if (kaliteSabit) return;
  if (kaliteOnce) { if (ms > kaliteOnce.ms * 0.88) { kalite = kaliteOnce.kalite; kaliteSabit = true; kaliteOnce = null; boyutla(); return; } kaliteOnce = null; }
  if (ms > 21 && dpr > 1) { kaliteOnce = { ms, kalite }; kalite = Math.max(1, dpr - 0.5); boyutla(); }
}

// ---------- başlangıç ----------
async function basla() {
  const ham = await ambar.oku(); kayit = I.hazirla(ham); // iPhone depoyu sildiyse kopyalardan gelir
  if (kayit.sahip && kayit.ogren === undefined) kayit.ogren = 3; // eski oyunculara ipucu verme
  if (kayit.sahip && !kayit.renk && ham.ogren >= 1) kayit.renk = '#ffb86b'; // eskiden seçmeyenler turuncuydu
  const d = new Date(); sahne.yilbasi = (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() <= 2);
  renkUygula(kayit.renk || ILK_ISIK); kedi.renk = renkHedef; giyin(); sahne.id = kayit.zemin; kedi.isik.d = 0.07; kedi.x = kedi.eskiX = innerWidth / 2; boyutla(); requestAnimationFrame(dongu);
  addEventListener('resize', () => { if (mod === 'oyun' && oyun) { const g = innerWidth !== W; boyutla(); if (g) oyunBitir(); } else boyutla(); });
  const getir = async (u) => { for (let i = 0; ; i++) { try { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u); return await r.json(); } catch (e) { if (i > 5) throw e; if (i === 1) A.haber('Bağlantı zayıf, yeniden deniyorum'); await bekle(700 * (i + 1)); } } };
  [veri, ekstra, zamanlar] = await Promise.all(['cumleler.json?v=7ddfc658', 'oyun.json?v=7ddfc658', 'ses/zaman.json?v=7ddfc658'].map(getir)); Object.assign(veri.tepki, ekstra.tepki);
  veri.isimler.forEach((isim) => $('#isimler').append(A.el('button', { class: 'isim', onclick: () => isimSec(isim) }, isim)));
  const kisa = ['miyav1', 'miyav2', 'miyav3', 'mirr', 'trill', 'tisla', 'kikir', 'cigneme'];
  Ses.onceden(kayit.sahip ? [vakit(), 'ozledim'].map((k) => `${k}_${slug(kayit.sahip)}`).concat(kisa, sikSesler()) : ['giris', ...['onay', 'sahiplendi'].flatMap((k) => veri.isimler.map((x) => `${k}_${slug(x)}`)), ...kisa, 'ilk_oksa_01', 'ilk_mama_01', 'ilk_oyna_01', ...sikSesler()]);
  A.kagitKur(); girdiKur(); $('#uyandir').addEventListener('click', uyandir); $('#onay-evet').addEventListener('click', onayla); $('#uyandir').disabled = false; goster('#kod-ac', !kayit.sahip); $('#kod-ac').addEventListener('click', () => A.kodKagidi(yedekSor));
  $('#isik-tamam').addEventListener('click', () => { if (!kayit.renk || !isikBitti) return; goster('#isik-sec', false); Ses.efekt('al'); kaydet(); const f = isikBitti; isikBitti = null; f(); });
  $('#onay-hayir').addEventListener('click', () => { secilen = null; goster('#onay', false); goster('#isimler', true); tepki('yeniden', 'kes'); });
  $('#soru-evet').addEventListener('click', () => soruCevap(true)); $('#soru-hayir').addEventListener('click', () => soruCevap(false));
  $('#ruya-balonu').addEventListener('click', () => { const n = ruyaNo; if (n === null) return; ruyaNo = null; goster('#ruya-balonu', false); Ses.efekt('pop'); if (kayit.ruya.length >= I.RUYA_SAYISI) A.haber('Borçlu kaşık dolapta'); ruyaOku(n, A.ruyaKagidi(ekstra.ruyalar[n], () => ruyaOku())); sonucIsle(I.olay(kayit, 'uykuda')); });
  const defter = (s) => { if (mod !== 'normal' && mod !== 'uyku') return; I.gorevleriYenile(kayit, Date.now()); kayit.defterGun = kayit.gorev.gun; kaydet(); bilgi(); Ses.efekt('tik'); A.defterKagidi(kayit, ekstra, s, ruyaOku); };
  const EYLEM = { mama: mamaVer, uyku: uyut, oyna: () => { if (mod === 'normal') { Ses.efekt('tik'); A.oynaKagidi(kayit, oyunAc); } }, dolap: () => { if (mod === 'normal') { Ses.efekt('tik'); A.dolapKagidi(kayit, dolapIsleri); } }, defter: () => defter() };
  document.querySelectorAll('#eylemler button').forEach((b) => b.addEventListener('click', () => { etkilesim(); if (mod === 'uyku' && b.dataset.eylem !== 'uyku' && b.dataset.eylem !== 'defter') { uyan(); return; } EYLEM[b.dataset.eylem](); }));
  $('#seviye').addEventListener('click', () => defter('bugun')); $('#foto').addEventListener('click', fotoCek); $('#oyun-cik').addEventListener('click', () => { if (oyun) oyunBitir(1); });
  $('#ayar').addEventListener('click', () => {
    if (mod === 'oyun') return; Ses.efekt('tik');
    A.ayarKagidi(kayit, {
      ayar(a, v) { kayit.ayar[a] = v; kaydet(); Ses.ayarla({ ses: kayit.ayar.ses !== false, muzik: kayit.ayar.muzik !== false }); if (a === 'ses' && !v) { sus(); Ses.mirrDur(); } if (v) Ses.efekt('pop'); if (v && a === 'titresim') titre(20); },
      dogum(d) { if (d) kayit.dogum = d; else delete kayit.dogum; kaydet(); giyin(); },
      link: () => `${location.origin}${location.pathname}#yedek=${I.yedekYaz(kayit)}`, yukle: yedekSor, onceki: ambar.onceki(),
    });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { kaydet(); gizlendi = Date.now(); Ses.mirrDur(); Ses.uyu(); if (parmak) parmakBirak(true); return; } onceki = performance.now(); Ses.devam(); const s = ambar.simdi(); if (s?.sahip && (s.no || 0) > (kayit.no || 0)) benimse(s); if (gizlendi && Date.now() - gizlendi > 20000 && mode() && !soruAcik) { etkilesim(); setTimeout(() => { if (mode()) { yuz('kizgin', 1800); tepki('sekme_donus'); } }, 700); } });
  matchMedia('(orientation: landscape)').addEventListener?.('change', (e) => { if (e.matches && mode() && 'ontouchstart' in window) { yuz('sersem', 2000); tepki('yan'); } });
  addEventListener('storage', (e) => { if (e.key !== ambar.ASIL && e.key !== null) return; const s = ambar.simdi(); if (!s?.sahip) { if (kayit.sahip) location.reload(); } else if ((s.no || 0) > (kayit.no || 0)) benimse(s); });
  addEventListener('pagehide', kaydet); addEventListener('hashchange', () => { if (location.hash.startsWith('#yedek=')) location.reload(); });
  setInterval(() => { if (!document.hidden && kayit.sahip && mod !== 'baslangic') { I.zamanGecir(kayit, Date.now(), mod === 'uyku'); I.gorevleriYenile(kayit, Date.now()); kaydet(); bilgi(); } }, 20000);
  if (gelistirici) { goster('#sifirla', true); $('#sifirla').addEventListener('click', async () => { silindi = true; await ambar.temizle(); location.reload(); }); window.__miyav = { get kayit() { return kayit; }, ses: Ses, seslendir, soyle, kedi, sahne, parca, oyunBasla, tepki, bilgi, boyutla, get mod() { return mod; }, get oyun() { return oyun; }, kac, soruSor, veri, sinekGetir() { sinekT = 0; }, get sinek() { return sinek; }, hiz: (n) => { for (let i = 0; i < n; i++) guncelle(1 / 60); } }; }
  if (gelenYedek) yedekSor(gelenYedek); else if (bozukYedek) A.haber('Bu link eksik kopyalanmış');
}
// Başka telefondan gelen kayıt: sorup onay alınca yerleşir. Çözülemezse false döner.
function yedekSor(gelen) {
  const y = typeof gelen === 'string' ? I.yedekOku(gelen) : gelen; if (!y || !veri.isimler.includes(y.sahip)) return false;
  const ozet = (k) => `${k.sahip}: ${I.seviye(k.xp).no}. seviye, ${k.balik} balık, ${k.ruya.length} rüya`, ayni = kayit.sahip && I.yedekYaz(y) === I.yedekYaz(kayit); if (ayni) { A.haber('Bu kayıt zaten burada'); return true; }
  A.soruKagidi('Seni hatırladım galiba', [`Gelen kayıt ${ozet(y)}.`, kayit.sahip ? `Bu telefondaki kaydın yerine geçer (${ozet(kayit)}). Eskisi silinmez, ayarlardan geri getirebilirsin.` : 'Kaldığın yerden devam edelim mi?'], 'Devam et', async () => { y.ogren = 3; silindi = true; if (await ambar.degistir(y)) location.reload(); else { silindi = false; A.haber('Kayıt yazılamadı. Gizli sekmeden çık.'); } });
  return true;
}
let gizlendi = 0;
basla().catch((e) => { console.error(e); A.haber('Kedi uyanamadı. Sayfayı yenile.'); });
