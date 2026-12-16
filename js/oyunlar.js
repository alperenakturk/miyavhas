// Mini oyunlar. Her oyun bir fabrika: (o) => ({ basla, guncelle(dt), arka(c), on(c), bas(x,y), surukle(x,y), birak() }).
// o = oyun kabuğu (app.js): S ölçüler · kedi · parca · ses(ad) · puan(n, x, y, renk) · can(n) · sarsinti(n) · laf(kategori) · bitir() · sure
import { sinirla, karis, aralik, sec, TAU, Yay, yumusak, css, tohumlu } from './araclar.js?v=7ddfc658';

const dolu = (c, r) => { c.fillStyle = r; c.fill(); };
const daire = (c, x, y, r, renk) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); dolu(c, renk); };
const oval = (c, x, y, a, b, renk, d = 0) => { c.beginPath(); c.ellipse(x, y, a, b, d, 0, TAU); dolu(c, renk); };
const kutu = (c, x, y, w, h, r, renk) => { c.beginPath(); c.roundRect(x, y, w, h, r); dolu(c, renk); };
const cokgen = (c, p, renk) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); dolu(c, renk); };
const cizgi = (c, p, renk, w) => { c.strokeStyle = renk; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const MUR = '#231b33';

function balikCiz(c, renk, t, b = 1) {
  c.save(); c.scale(b, b); const k = Math.sin(t * 14) * 3;
  cokgen(c, [[10, 0], [23, -9 + k], [23, 9 + k]], renk[1]); cokgen(c, [[-4, -8], [4, -16], [9, -6]], renk[1]);
  oval(c, 0, 0, 16, 10, renk[0]); oval(c, -2, 4, 11, 5, 'rgba(255,255,255,.45)'); daire(c, -9, -2, 2.2, MUR); daire(c, -9.7, -2.8, 0.8, '#fff'); c.restore();
}
const BALIK = { mavi: ['#5db8f0', '#3a8fd0'], altin: ['#ffcf3f', '#f09a1a'], turuncu: ['#ff9a5c', '#e8693a'] };

// ---------- Lazer: oyun değil oyuncak. Puan, süre, ödül yok; kedi ışığı kovalar, ışık kıpırdamazsa sıkılır ----------
function lazer(o) {
  const { S, kedi, parca } = o, s = kedi.s, n = { x: S.W * 0.5, y: S.zemin - 60 * s };
  let dur = 'izle', t = 1.4, gecen = 0, yoruldu = false, iz = [], ayni = 0, son = { ...n }; // ayni: ışık yerinden oynamadan kaç kere atladı
  const ust = S.zemin - 250 * s, alt = S.on - 4, bekleme = () => aralik(0.35, 0.9);
  const tasi = (x, y) => {
    n.x = sinirla(x, 10, S.W - 10); n.y = sinirla(y, ust, alt);
    if (Math.hypot(n.x - son.x, n.y - son.y) > 45 * s) { son = { ...n }; ayni = 0; if (dur === 'sikildi') { dur = 'izle'; t = 0.35; kedi.yuz('odak'); } }
  };
  kedi.onKon = (hiz) => {
    if (dur !== 'ucus') return;
    o.ses('kon'); parca.toz(kedi.x, S.zemin, 8, s); o.sarsinti(hiz / 420); ayni++;
    const d = Math.hypot(n.x - kedi.x, (n.y - (S.zemin - 70 * s)) * 0.55);
    if (d < 64 * s) { // patisinin altında
      kedi.yuz('mutlu'); o.ses('miyav'); parca.yazi('Yakaladı!', kedi.x, S.zemin - 250 * s, { b: 21, renk: '#ff9ab4' }); parca.patla('yildiz', n.x, n.y, 12, { renkler: ['#ff5f6d', '#ffd166', '#fff'] }); dur = 'keyif'; t = 1; o.laf('lazer_yakala', 0.25);
    } else { dur = 'izle'; t = bekleme(); if (d < 165 * s) { o.ses('pop'); parca.yazi('Kıl payı', n.x, n.y - 24, { b: 18, renk: '#ffe27a' }); } }
    if (ayni >= 3) { dur = 'sikildi'; kedi.yuz('bikkin'); }
  };
  return {
    basla() { kedi.yuz('odak'); kedi.takip = true; o.laf('lazer_basla', 1); },
    guncelle(dt) {
      t -= dt; iz.unshift([n.x, n.y]); iz.length = Math.min(iz.length, 8);
      if (dur === 'sikildi') { kedi.bak(S.cx, S.H); return; } // sana bakar: "oynat şunu"
      gecen += dt; kedi.bak(n.x, n.y); // gecen: yalnızca koşturduğu süre
      if (dur === 'izle') {
        if (t < 0.4 && kedi.yerde) kedi.egik.v += Math.sin(gecen * 46) * dt * 34; // kıç sallama
        if (t < 0 && kedi.yerde) { const g = aralik(0.85, 1.1), u = (2 * 620 * g) / kedi.yercekimi, hx = sinirla(n.x, 70 * s, S.W - 70 * s); kedi.zipla(g, (hx - kedi.x) / u); dur = 'ucus'; o.ses('hop'); }
      } else if (dur === 'keyif' && t < 0) { kedi.yuz('odak'); dur = 'izle'; t = bekleme(); }
      if (gecen > 30 && !yoruldu) { yoruldu = true; o.laf('lazer_yorgun', 1); }
    },
    on(c) {
      iz.forEach(([x, y], i) => daire(c, x, y, 7 - i * 0.8, `rgba(255,50,70,${0.28 - i * 0.033})`));
      const g = c.createRadialGradient(n.x, n.y, 1, n.x, n.y, 30); g.addColorStop(0, 'rgba(255,70,90,.95)'); g.addColorStop(0.25, 'rgba(255,40,60,.6)'); g.addColorStop(1, 'rgba(255,40,60,0)'); c.fillStyle = g; c.fillRect(n.x - 30, n.y - 30, 60, 60); daire(c, n.x, n.y, 5, '#fff');
    },
    bas: tasi, surukle: tasi,
  };
}

// ---------- 2. Masadan itme: insan bakmıyorken it ----------
const ESYA = [
  { ad: 'Kalem', p: 5, a: 0.5, w: 34, h: 12, laf: 'Zaten yazmıyordu.', ciz(c) { c.save(); c.translate(0, -6); kutu(c, -17, -4, 25, 8, 2, '#ffc93c'); cokgen(c, [[8, -4], [17, 0], [8, 4]], '#f3dcc0'); daire(c, 16, 0, 1.6, MUR); kutu(c, -20, -4, 5, 8, 2, '#ff8fa8'); c.restore(); } },
  { ad: 'Bardak', p: 10, a: 0.7, w: 28, h: 38, laf: 'Yarısı doluydu. Artık değil.', ciz(c) { cokgen(c, [[-14, -38], [14, -38], [11, 0], [-11, 0]], 'rgba(210,240,255,.75)'); cokgen(c, [[-12.6, -22], [12.6, -22], [11, 0], [-11, 0]], '#7fd0f5'); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(-9, -34, 3, 26); } },
  { ad: 'Kupa', p: 12, a: 0.8, w: 34, h: 32, laf: 'En sevdiğin kupaydı. Biliyorum.', ciz(c) { c.strokeStyle = '#fff6ee'; c.lineWidth = 5; c.beginPath(); c.arc(17, -16, 8, -1.4, 1.5); c.stroke(); kutu(c, -17, -32, 34, 32, 6, '#fffaf4'); daire(c, 0, -13, 4.5, '#f7a3b5'); for (const [x, y] of [[-7, -20], [0, -23], [7, -20]]) daire(c, x, y, 2.3, '#f7a3b5'); } },
  { ad: 'Kaktüs', p: 15, a: 0.95, w: 34, h: 52, laf: 'O başlattı.', ciz(c) { cokgen(c, [[-15, -20], [15, -20], [11, 0], [-11, 0]], '#d9764a'); kutu(c, -17, -24, 34, 6, 3, '#ea8f62'); kutu(c, -9, -52, 18, 32, 9, '#49a86b'); kutu(c, 7, -42, 12, 8, 4, '#49a86b'); kutu(c, 13, -50, 7, 15, 3.5, '#49a86b'); daire(c, 0, -53, 4.5, '#ff8fb5'); for (const [x, y] of [[-4, -44], [3, -38], [-3, -30], [4, -27]]) { c.fillStyle = '#e8ffe9'; c.fillRect(x, y, 1.5, 4); } } },
  { ad: 'Vazo', p: 20, a: 1.1, w: 36, h: 56, laf: 'Antikaydı. Artık yapboz.', ciz(c) { cizgi(c, [[0, -50], [-9, -76]], '#4f9a5c', 2.5); cizgi(c, [[0, -50], [9, -72]], '#4f9a5c', 2.5); for (const [x, y, r] of [[-9, -78, '#ff7f9f'], [9, -74, '#ffd05c']]) { for (let i = 0; i < 5; i++) daire(c, x + Math.cos(i * 1.257) * 5, y + Math.sin(i * 1.257) * 5, 3.8, r); daire(c, x, y, 3, '#fff3c4'); } c.beginPath(); c.moveTo(-8, -54); c.lineTo(8, -54); c.bezierCurveTo(4, -42, 20, -34, 18, -18); c.quadraticCurveTo(16, 0, 8, 0); c.lineTo(-8, 0); c.quadraticCurveTo(-16, 0, -18, -18); c.bezierCurveTo(-20, -34, -4, -42, -8, -54); dolu(c, '#4b79d8'); c.save(); c.clip(); c.fillStyle = '#f4f6ff'; c.fillRect(-20, -29, 40, 4); c.fillRect(-20, -14, 40, 4); c.restore(); } },
  { ad: 'Çalar saat', p: 15, a: 0.85, w: 36, h: 40, laf: 'Beş dakika daha. Sonsuza kadar.', ciz(c, t) { c.save(); c.rotate(Math.sin(t * 40) * 0.03); daire(c, -10, -36, 7, '#d8485a'); daire(c, 10, -36, 7, '#d8485a'); cizgi(c, [[-9, -5], [-13, 0]], MUR, 4); cizgi(c, [[9, -5], [13, 0]], MUR, 4); daire(c, 0, -19, 18, '#f0566a'); daire(c, 0, -19, 13.5, '#fffaf4'); cizgi(c, [[0, -27], [0, -19], [6, -16]], MUR, 2.4); c.restore(); } },
  { ad: 'Laptop', p: 30, a: 1.5, w: 62, h: 42, laf: 'Ödev mi? Ne ödevi?', ciz(c) { kutu(c, -27, -42, 54, 38, 4, '#59607f'); kutu(c, -24, -39, 48, 31, 2, '#8fd8ff'); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) c.fillRect(-19, -34 + i * 6, 14 + ((i * 11) % 20), 2.4); kutu(c, -32, -5, 64, 5, 2.5, '#aab2cf'); } },
  { ad: 'Akvaryum', p: 35, a: 1.7, w: 58, h: 48, laf: 'Balık iyi. Balık benimle artık.', ciz(c, t) { kutu(c, -29, -48, 58, 48, 8, 'rgba(200,240,255,.55)'); kutu(c, -27, -38, 54, 36, 6, '#4fb4e0'); c.fillStyle = '#f0d9a0'; c.fillRect(-26, -8, 52, 6); c.save(); c.translate(Math.sin(t * 1.4) * 11, -22); c.scale(Math.cos(t * 1.4) > 0 ? -0.75 : 0.75, 0.75); balikCiz(c, BALIK.turuncu, t); c.restore(); } },
  { ad: 'Borçlu kaşık', p: 50, a: 1.2, w: 20, h: 62, laf: 'Borcunu alana kadar dönme.', nadir: 1, ciz(c) { kutu(c, -3.5, -40, 7, 40, 3.5, '#b8bfd2'); oval(c, 0, -52, 12, 16, '#dde2ee'); oval(c, 1, -51, 8.5, 12, '#aab2c8'); daire(c, -4, -53, 1.7, MUR); daire(c, 4, -53, 1.7, MUR); cizgi(c, [[-3, -46], [0, -48], [3, -46]], MUR, 1.6); } },
  { ad: 'Televizyon', p: 60, a: 2.4, w: 80, h: 62, laf: 'Dizi bitti.', zor: 1, ciz(c, t) { cizgi(c, [[-12, -76], [0, -60], [14, -80]], '#4a4468', 3); kutu(c, -40, -62, 80, 56, 8, '#4a4468'); kutu(c, -34, -56, 56, 44, 6, '#bfe8ff'); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(30,30,60,${(Math.sin(i * 91 + Math.floor(t * 14) * 7) + 1) * 0.28})`; c.fillRect(-32 + ((i * 17) % 50), -54 + ((i * 23) % 39), 5, 3); } daire(c, 31, -46, 4, '#ffcf5c'); daire(c, 31, -33, 4, '#ff7f9f'); kutu(c, -30, -7, 12, 7, 2, '#332e4e'); kutu(c, 18, -7, 12, 7, 2, '#332e4e'); } },
];
function itme(o) {
  const { S, kedi, parca } = o;
  const s = kedi.s, G = Math.min(S.W, S.H * 0.66), kx = kedi.x, raf = { x1: kx + G * 0.56, y: kedi.zemin }, yer = Math.min(S.H - 34, raf.y + 230);
  const ins = { d: 'arka', t: 2, don: new Yay(0, 90, 15), egil: new Yay(0, 120, 12) };
  let esya = null, dusen = [], itiyor = false, kombo = 0, gecen = 0, sira = [], surt = 0, ceza = 0, riskli = false;
  const yeniEsya = () => {
    if (!sira.length) sira = ESYA.filter((e) => (!e.zor || gecen > 22) && (!e.nadir || Math.random() < 0.5)).sort(() => Math.random() - 0.5).sort((a, b) => (gecen < 10 ? a.p - b.p : 0));
    const e = sira.shift(); esya = { e, x: kx + 80 * s + e.w * 0.62 + 12, v: 0, t: 0, egik: 0 }; riskli = false;
  };
  return {
    sure: 60, can: 3, olcek: 0.6, zeminOrani: 0.63, kx: 0.24,
    basla() { yeniEsya(); kedi.yuz('normal'); },
    bas() { if (ceza <= 0) itiyor = true; }, birak() { itiyor = false; },
    guncelle(dt) {
      gecen += dt; ceza -= dt; ins.t -= dt; ins.don.adim(dt); ins.egil.adim(dt); const hizli = karis(1, 0.62, Math.min(1, gecen / 55));
      if (ins.t < 0) {
        if (ins.d === 'arka') { if (Math.random() < 0.28) { ins.egil.v = 5; ins.t = aralik(0.6, 1.2); } else { ins.d = 'suphe'; ins.t = aralik(0.5, 0.75) * hizli; ins.don.h = 0.35; o.ses('tik'); } }
        else if (ins.d === 'suphe') { ins.d = 'bakis'; ins.t = aralik(0.9, 1.9); ins.don.h = 1; ins.don.v = 6; }
        else { ins.d = 'arka'; ins.t = aralik(1.3, 3.2) * hizli; ins.don.h = 0; }
      }
      const goruyor = ins.d === 'bakis' && ins.don.d > 0.6;
      const hedefX = itiyor && esya ? esya.x - esya.e.w * 0.5 - 66 * s : kx; // itince gövdesiyle yaslanır
      kedi.x += (hedefX - kedi.x) * Math.min(1, dt * 14);
      if (itiyor) { if (ceza <= 0) kedi.yuz('odak'); kedi.egik.h = 0.22; kedi.bak(S.W, raf.y - 50); } else { kedi.egik.h = 0; if (ceza <= 0) kedi.yuz('normal'); if (ins.d === 'bakis') kedi.bak(kx + G * 0.31, 0); }
      if (esya) {
        esya.t += dt; const temas = itiyor && kedi.x > hedefX - 7;
        esya.v += ((temas ? 118 / esya.e.a : 0) - esya.v) * Math.min(1, dt * 9); esya.x += esya.v * dt; esya.egik = Math.sin(esya.t * 30) * Math.min(0.05, esya.v * 0.0006);
        if (esya.v > 12 && (surt -= dt) < 0) { surt = 0.11; o.ses('surt'); if (ins.d === 'suphe') riskli = true; }
        if (goruyor && temas && esya.v > 14) {
          itiyor = false; ceza = 1.5; kombo = 0; o.can(-1); o.ses('can'); kedi.yuz('korku'); kedi.seker(0.35); ins.t = 1.5; ins.egil.v = -9; parca.yazi(sec(['HEY!', 'Otistik Pamuk!', 'Gördüm!']), kx + G * 0.31, raf.y - 300 * s - 30, { b: 30, renk: '#ff8f9f' }); esya.x = Math.max(kx + 80 * s + esya.e.w * 0.62 + 12, esya.x - 46);
        } else if (esya.x > raf.x1) { dusen.push({ ...esya, y: raf.y, vy: 0, vx: esya.v * 0.8 + 20, don: 0 }); esya = null; kedi.yuz('mutlu'); o.ses('vjj'); ceza = 0.55; itiyor = false; }
      } else if (ceza < 0 && !dusen.some((d) => d.y < yer - 40)) yeniEsya();
      for (const d of dusen) {
        d.vy += 1350 * dt; d.y += d.vy * dt; d.x += d.vx * dt; d.don += dt * 4;
        if (d.y > yer) { d.bitti = true; kombo++; const e = d.e, p = e.p * Math.min(4, 1 + (kombo - 1) * 0.25) + (riskli ? 10 : 0); o.puan(Math.round(p / 5) * 5, Math.min(d.x, S.W - 74), yer - 64, '#ffe27a'); o.olay('kirilan'); o.ses(e.a > 1.3 ? 'pat' : 'kirik'); o.sarsinti(1 + e.a * 1.6); parca.patla('cam', d.x, yer - 6, 16, { hiz: 260, g: 700, renkler: ['#cfefff', '#fff', '#8fd0f0', '#ffd9a0'], b: 1 }); parca.toz(d.x, yer, 8); parca.yazi(e.laf, S.cx, yer - 112, { b: 17, omur: 2.1 }); kedi.zipla(0.45); }
      }
      dusen = dusen.filter((d) => !d.bitti);
    },
    arka(c, t) { // insan: kapüşonlu, bereli, telefona dalmış
      const x = kx + G * 0.31, y = raf.y - 40 * s, d = sinirla(ins.don.d, 0, 1.15), b = Math.min(1.25, G / 330) * (s / 0.72) * 0.95; c.save(); c.translate(x, y + 12); c.scale(b, b); c.rotate(ins.egil.d * 0.03);
      c.fillStyle = 'rgba(15,8,40,.28)'; c.beginPath(); c.ellipse(0, 4, 118, 30, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-104, 40); c.bezierCurveTo(-100, -44, -54, -62, 0, -62); c.bezierCurveTo(54, -62, 100, -44, 104, 40); c.closePath(); dolu(c, '#5b6bb5'); c.beginPath(); c.ellipse(0, -58, 46, 18, 0, 0, TAU); dolu(c, '#4a589c');
      const bx = d * 4, by = -108 + Math.sin(t * 1.6) * 1.5; oval(c, bx, by, 45, 48, '#f0bd98'); for (const y1 of [-1, 1]) oval(c, bx + y1 * 45 * (1 - d * 0.1), by + 6, 7, 10, '#e2a882');
      c.save(); c.beginPath(); c.ellipse(bx, by, 45.5, 48.5, 0, 0, TAU); c.clip(); c.fillStyle = '#4a3040'; c.fillRect(bx - 50, by - 56 , 100, karis(96, 34, d)); // saç: dönünce açılır
      if (d > 0.2) { const yx = karis(52, 0, yumusak(sinirla((d - 0.2) / 0.8, 0, 1))), gor = ins.d === 'bakis'; for (const y1 of [-1, 1]) { oval(c, bx + yx + y1 * 17, by + 4, 8, gor ? 9.5 : 5, '#fff'); daire(c, bx + yx + y1 * 17 - 3, by + 7, 4, MUR); cizgi(c, [[bx + yx + y1 * 17 - 8, by - 10 - (gor ? y1 * -3 : 0)], [bx + yx + y1 * 17 + 8, by - 10 - (gor ? y1 * 3 : 0)]], '#4a3040', 3.4); } cizgi(c, gor ? [[bx + yx - 8, by + 27], [bx + yx, by + 24], [bx + yx + 8, by + 27]] : [[bx + yx - 5, by + 26], [bx + yx + 6, by + 26]], '#8a4a44', 3); }
      c.restore(); c.beginPath(); c.ellipse(bx, by - 17, 48, 40, 0, Math.PI, TAU); dolu(c, '#f2a541'); kutu(c, bx - 50, by - 24, 100, 15, 7.5, '#ffd08a'); daire(c, bx, by - 59, 10, '#ffd08a');
      if (d < 0.3) { c.globalAlpha = 0.85; kutu(c, 62, -52, 26, 42, 5, '#1b1630'); kutu(c, 65, -49, 20, 36, 2, '#a8e6ff'); c.globalAlpha = 1; }
      if (ins.d === 'suphe') { c.font = '700 40px "National Park",system-ui'; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = 'rgba(35,27,51,.85)'; c.strokeText('?', bx + 62, by - 34); c.fillStyle = '#ffe27a'; c.fillText('?', bx + 62, by - 34); } else if (ins.d === 'bakis') { c.font = '700 46px "National Park",system-ui'; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = 'rgba(35,27,51,.85)'; c.strokeText('!', bx + 64, by - 34); c.fillStyle = '#ff7f8f'; c.fillText('!', bx + 64, by - 34); } c.restore();
      // raf
      c.fillStyle = 'rgba(15,6,30,.3)'; c.fillRect(0, raf.y + 16, raf.x1 - 8, 12); kutu(c, -20, raf.y - 4, raf.x1 + 20, 20, 5, '#c98f62'); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, raf.y - 3, raf.x1 - 3, 3); c.fillStyle = '#8a5638'; c.fillRect(kx - G * 0.12, raf.y + 16, 10, 34); c.fillRect(kx + G * 0.38, raf.y + 16, 10, 34);
    },
    on(c, t) {
      const ciz = (x, y, e, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s / 0.62, s / 0.62); e.ciz(c, t); c.restore(); };
      if (esya) { const b = sinirla(esya.t * 5, 0, 1); oval(c, esya.x, raf.y - 1, esya.e.w * 0.55, 4, 'rgba(20,8,30,.3)'); c.save(); c.globalAlpha = b; ciz(esya.x, raf.y - 3 - (1 - b) * 40, esya.e, esya.egik); c.restore(); c.font = '700 14px "National Park",system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.92)'; c.fillText(`${esya.e.ad}  +${esya.e.p}`, Math.min(esya.x, S.W - 74), raf.y + 42); }
      for (const d of dusen) ciz(d.x, d.y, d.e, d.don);
    },
  };
}

// ---------- 3. Balık yağmuru: balıkları kafanla yakala, salatalıktan kaç ----------
function yagmur(o) {
  const { S, kedi, parca } = o, s = kedi.s; let l = [], t1 = 0.6, gecen = 0, hedef = S.cx, kombo = 0, kork = 0, tut = null;
  const at = () => { const r = Math.random(), z = Math.min(1, gecen / 60); const tur = r < 0.2 + z * 0.16 ? 'salata' : r > 0.95 ? 'altin' : r > 0.925 && o.canSayisi() < 3 ? 'kalp' : 'balik'; l.push({ tur, x: aralik(34, S.W - 34), y: -30, v: aralik(150, 210) * (1 + z * 1.15), a: aralik(-0.4, 0.4), va: aralik(-2, 2), f: Math.random() * 9 }); };
  return {
    can: 3, olcek: 0.72,
    basla() { kedi.yuz('odak'); kedi.takip = true; },
    bas(x) { tut = x; hedef = x; }, surukle(x) { hedef = x; }, birak() { tut = null; },
    guncelle(dt) {
      gecen += dt; kork -= dt; if ((t1 -= dt) < 0) { at(); t1 = aralik(0.55, 0.85) * karis(1, 0.42, Math.min(1, gecen / 75)); if (gecen > 18 && Math.random() < 0.18) at(); }
      if (kork <= 0) { const h = sinirla(hedef, 52 * s, S.W - 52 * s), v = (h - kedi.x) * 13; kedi.x += sinirla(v, -950, 950) * dt; }
      const yakin = l.filter((p) => p.y > S.H * 0.15).sort((a, b) => b.y - a.y)[0]; if (yakin) kedi.bak(yakin.x, yakin.y);
      const ust = S.zemin - (205 * (1 + kedi.ez.d) + kedi.y) * s;
      for (const p of l) {
        p.y += p.v * dt; p.a += p.va * dt; const k = p.tur === 'salata' ? 0.82 : 1;
        if (p.y > ust - 12 && p.y < ust + 90 * s && Math.abs(p.x - kedi.x) < (64 * s + 12) * k && kork <= 0.2) {
          p.bitti = true;
          if (p.tur === 'salata') { kombo = 0; kork = 0.9; o.can(-1); o.ses('korku'); kedi.yuz('korku'); kedi.zipla(1.15, kedi.x > S.cx ? -90 : 90); o.sarsinti(3); parca.yazi('SALATALIK!', sinirla(p.x, 90, S.W - 90), ust - 30, { renk: '#b6f07a', b: 26 }); parca.patla('nokta', p.x, p.y, 12, { renkler: ['#6fbf4a', '#b6f07a'] }); }
          else if (p.tur === 'kalp') { o.can(1); o.ses('al'); parca.kalpler(p.x, p.y, 5, 20); }
          else { const al = p.tur === 'altin', n = al ? 5 : 1 + Math.floor(kombo / 12); kombo++; o.puan(n, p.x, ust - 22, al ? '#ffd84d' : '#fff'); o.ses(al ? 'altin' : 'balik'); kedi.durt(p.x, ust + 14, al ? 0.9 : 0.5); if (kork <= 0) { kedi.yuz('yiyor'); kork = -0.0001; this.cig = 0.35; } parca.patla(al ? 'yildiz' : 'nokta', p.x, p.y, al ? 14 : 5, { renkler: al ? ['#ffd84d', '#fff'] : ['#9fdcff', '#fff'], hiz: 120, b: 0.7 }); if (kombo % 12 === 0) { parca.yazi(`Kombo ×${1 + kombo / 12}`, S.cx, S.H * 0.3, { b: 30, renk: '#ffe27a' }); o.ses('altin'); } }
        } else if (p.y > S.on + 8) { p.bitti = true; if (p.tur === 'balik' || p.tur === 'altin') { if (kombo >= 12) parca.yazi('Kombo bitti', S.cx, S.H * 0.3, { b: 20, renk: '#d9d2f0' }); kombo = 0; parca.patla('nokta', p.x, p.y, 5, { renkler: ['#9fdcff'], hiz: 90, b: 0.6 }); } }
      }
      if (this.cig > 0 && (this.cig -= dt) <= 0 && kork <= 0) kedi.yuz('odak'); if (kork > 0 && kork - dt <= 0) kedi.yuz('odak'); l = l.filter((p) => !p.bitti);
    },
    on(c, t) { for (const p of l) { c.save(); c.translate(p.x, p.y); if (p.tur === 'salata') { c.rotate(p.a + 0.6); kutu(c, -23, -8, 46, 16, 8, '#4c9a3a'); kutu(c, -20, -6, 40, 5, 2.5, '#7fc45a'); for (let i = 0; i < 5; i++) daire(c, -15 + i * 8, 3, 1.4, '#2f6f28'); daire(c, 23, 0, 3, '#d8c07a'); } else if (p.tur === 'kalp') { c.scale(1.9, 1.9); c.fillStyle = '#ff4f7d'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-10, -1, -7, -9, 0, -4); c.bezierCurveTo(7, -9, 10, -1, 0, 6); c.fill(); } else { c.rotate(p.a * 0.5 - 1.1); if (p.tur === 'altin') { const g = c.createRadialGradient(0, 0, 4, 0, 0, 34); g.addColorStop(0, 'rgba(255,220,90,.55)'); g.addColorStop(1, 'rgba(255,220,90,0)'); c.fillStyle = g; c.fillRect(-34, -34, 68, 68); } balikCiz(c, p.tur === 'altin' ? BALIK.altin : BALIK.mavi, t + p.f, 1.05); } c.restore(); } },
  };
}

// ---------- 4. Rüya uçuşu: basılı tut yüksel, vergi zarflarından kaç ----------
function ruya(o) {
  const { S, kedi, parca } = o, s = kedi.s, YY = 92 * s; let y = S.H * 0.45, v = 0, bas = false, gecen = 0, hiz = 170, yol = 0, l = [], sonEngel = S.W * 0.9, dokunulmaz = 0, kanatSes = 0;
  const bulut = (c, x, yy, u, a) => { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); for (const [q, w, r] of [[-1, 0.1, 0.5], [-0.4, -0.25, 0.62], [0.3, -0.3, 0.7], [0.95, 0.05, 0.5]]) { c.moveTo(x + q * u + r * u, yy + w * u); c.arc(x + q * u, yy + w * u, r * u, 0, TAU); } c.roundRect(x - u * 1.45, yy, u * 2.9, u * 0.6, u * 0.3); c.fill(); };
  const r0 = tohumlu(77), yil = [...Array(70)].map(() => [r0(), r0(), r0()]);
  const uret = (x) => {
    const r = Math.random(), ustS = 96, altS = S.H - 40, ara = karis(250, 178, Math.min(1, gecen / 70)) * Math.min(1, S.H / 700 + 0.12);
    if (r < 0.5) { const m = aralik(ustS + ara / 2, altS - ara / 2); l.push({ tur: 'kapi', x, m, ara }); for (let i = -1; i <= 1; i++) l.push({ tur: 'yildiz', x: x + i * 34, y: m + Math.abs(i) * 8, f: i }); }
    else if (r < 0.8) { l.push({ tur: 'vergi', x, y0: aralik(ustS + 40, altS - 40), y: 0, g: aralik(20, 80), f: aralik(0, 6) }); const yy = aralik(ustS + 30, altS - 30); for (let i = 0; i < 3; i++) l.push({ tur: 'yildiz', x: x + 70 + i * 30, y: yy, f: i }); }
    else { const a = aralik(ustS + 60, altS - 60), g = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < 6; i++) l.push({ tur: i === 5 && Math.random() < 0.4 ? 'ay' : 'yildiz', x: x + i * 32, y: sinirla(a + Math.sin(i * 0.65) * 60 * g, ustS, altS), f: i }); }
  };
  const carp = (p) => { if (dokunulmaz > 0) return; dokunulmaz = 1.7; o.can(-1); o.ses('can'); o.sarsinti(4); kedi.yuz('korku'); kedi.seker(0.4); parca.yazi(p.tur === 'vergi' ? sec(['Vergi borcu!', 'Gecikme faizi!', 'Son ödeme günü!']) : sec(['Kaşık!', 'Yine o kaşık!']), S.W * 0.45, kedi.zemin - YY - 60, { renk: '#ff9aa8', b: 22 }); parca.patla('yildiz', kedi.x, kedi.zemin - YY, 10, { renkler: ['#ff9aa8', '#fff'] }); };
  return {
    can: 3, olcek: 0.44, kendiArka: true, kx: 0.27,
    basla() { kedi.ucuyor = true; kedi.y = 0; kedi.yuz('mutlu'); },
    bitis() { kedi.ucuyor = false; kedi.kanat = 0; kedi.don.h = 0; },
    bas() { bas = true; }, birak() { bas = false; },
    guncelle(dt) {
      gecen += dt; dokunulmaz -= dt; kedi.kanat = Math.min(1, kedi.kanat + dt * 3); kedi.kanatT = bas ? 1 : 0; hiz = karis(170, 300, Math.min(1, gecen / 80)) * Math.max(0.9, Math.min(1.5, S.W / 420)); yol += hiz * dt;
      if (gecen > 0.7 || bas) v += (bas ? -1050 : 880) * dt; v = sinirla(v, -340, 400); y += v * dt; if (y < 92) { y = 92; v = Math.max(0, v); } if (y > S.H - 34) { y = S.H - 34; v = -230; kedi.ez.v -= 2; o.ses('boing'); }
      if (bas && (kanatSes -= dt) < 0) { kanatSes = 0.19; o.ses('kanat'); }
      kedi.x = S.W * 0.27; kedi.zemin = y + YY; kedi.don.h = sinirla(v / 60, -4.5, 5); kedi.egik.h = sinirla(-v / 2600, -0.14, 0.14); if (dokunulmaz < 0.6 && kedi.ifade === 'korku') kedi.yuz('mutlu');
      sonEngel -= hiz * dt; if (sonEngel < S.W * 0.35) { uret(S.W + 50); sonEngel = S.W + 50 + aralik(0, 40) - karis(0, 60, Math.min(1, gecen / 60)); }
      for (const p of l) {
        p.x -= hiz * dt * (p.tur === 'vergi' ? 1.16 : 1); const dx = p.x - kedi.x;
        if (p.tur === 'vergi') { p.y = p.y0 + Math.sin(gecen * 2 + p.f) * p.g; if (Math.abs(dx) < 66 * s + 14 && Math.abs(p.y - y) < 84 * s + 10) carp(p); }
        else if (p.tur === 'kapi') { if (Math.abs(dx) < 58 * s + 11 && Math.abs(y - p.m) > p.ara / 2 - 78 * s) carp(p); if (!p.gecti && dx < -40) { p.gecti = true; if (dokunulmaz <= 0) { o.puan(2, kedi.x + 20, y - 66, '#fff'); o.ses('pop'); } } }
        else if (Math.hypot(dx, p.y - y) < 100 * s + 12) { p.bitti = true; const b = p.tur === 'ay' ? 8 : 1; o.puan(b, p.x, p.y - 12, '#ffe27a', b > 1 ? 'Ay parçası' : ''); o.ses(b > 1 ? 'altin' : 'balik'); parca.patla('yildiz', p.x, p.y, b > 1 ? 14 : 4, { renkler: ['#ffe27a', '#fff'], hiz: 100, b: 0.6 }); }
      }
      l = l.filter((p) => p.x > -90 && !p.bitti); if (Math.random() < dt * 14) parca.ekle('yildiz', kedi.x - 30, y + aralik(-20, 20), { vx: -hiz * 0.6, omur: 0.7, b: aralik(0.2, 0.55), renk: css(kedi.renk) });
    },
    arka(c, t) {
      const g = c.createLinearGradient(0, 0, 0, S.H); g.addColorStop(0, '#2a2270'); g.addColorStop(0.45, '#7b4fb0'); g.addColorStop(0.8, '#f08fb0'); g.addColorStop(1, '#ffd0a8'); c.fillStyle = g; c.fillRect(0, 0, S.W, S.H);
      for (const [a, b, d] of yil) { c.globalAlpha = (1 - b) * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + a * 20))); daire(c, (((a * S.W * 1.2 - yol * 0.03) % (S.W * 1.2)) + S.W * 1.2) % (S.W * 1.2), b * S.H * 0.62, 0.6 + d * 1.5, '#fff'); } c.globalAlpha = 1; daire(c, S.W * 0.78, S.H * 0.2, 46, '#fff2cf'); daire(c, S.W * 0.78 + 15, S.H * 0.2 - 9, 39, '#4b3590');
      for (const [k, n, u, a] of [[0.12, 5, 40, 0.16], [0.3, 4, 60, 0.26], [0.55, 4, 86, 0.4]]) for (let i = 0; i < n; i++) { const W = S.W + u * 4, x = ((((i * W) / n + i * 37 - yol * k) % W) + W) % W - u * 2; bulut(c, x, S.H * (0.42 + k * 0.82) + Math.sin(i * 5) * 40, u, a); }
      const gy = kedi.zemin - YY, h = c.createRadialGradient(kedi.x, gy, 10, kedi.x, gy, 190); h.addColorStop(0, css(kedi.renk, 0.5)); h.addColorStop(1, css(kedi.renk, 0)); c.fillStyle = h; c.fillRect(kedi.x - 190, gy - 190, 380, 380);
      const kasik = (x, yy, yon) => { c.save(); c.translate(x, yy); c.scale(1, yon); kutu(c, -7, 26, 14, S.H, 7, '#aeb7cf'); kutu(c, -5, 26, 4, S.H, 2, '#e6eaf5'); oval(c, 0, 8, 23, 31, '#d5dbe9'); oval(c, 1, 10, 17, 24, '#9aa4bd'); oval(c, -8, -6, 4, 8, '#fff', 0.4); c.scale(1, yon); daire(c, -7, yon * 8, 2.6, MUR); daire(c, 7, yon * 8, 2.6, MUR); cizgi(c, [[-5, yon * 8 + 11], [0, yon * 8 + 8], [5, yon * 8 + 11]], MUR, 2.2); c.restore(); };
      for (const p of l) {
        if (p.tur === 'kapi') { kasik(p.x, p.m + p.ara / 2 + 23, 1); kasik(p.x, p.m - p.ara / 2 - 23, -1); }
        else if (p.tur === 'vergi') { c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(t * 5 + p.f) * 0.12); kutu(c, -27, -18, 54, 36, 4, '#fff7e6'); c.strokeStyle = '#c9a878'; c.lineWidth = 2; c.beginPath(); c.moveTo(-26, -17); c.lineTo(0, 4); c.lineTo(26, -17); c.stroke(); c.rotate(-0.12); c.font = '700 12px "National Park",system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e0364c'; c.fillText('VERGİ', 0, 9); c.strokeStyle = '#e0364c'; c.strokeRect(-22, 1, 44, 15); c.restore(); }
        else { const b = p.tur === 'ay' ? 2.1 : 1.2 + Math.sin(t * 6 + p.f) * 0.12; c.save(); c.translate(p.x, p.y); c.rotate(t * 1.2 + p.f); c.scale(b, b); c.fillStyle = p.tur === 'ay' ? '#fff6cf' : '#ffe066'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, r = i % 2 ? 4.4 : 9; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); }
      }
      if (dokunulmaz > 0) kedi.soluk = Math.floor(t * 14) % 2 ? 0.35 : 1; else kedi.soluk = 1;
    },
  };
}

// ---------- 5. Işık hafızası: kedinin yaktığı renkleri aynı sırayla tekrarla ----------
const PEDLER = [{ r: [255, 93, 109], ad: 'kalp' }, { r: [255, 208, 74], ad: 'yildiz' }, { r: [86, 214, 140], ad: 'balik' }, { r: [96, 170, 255], ad: 'ay' }];
function hafiza(o) {
  const { S, kedi, parca } = o, eskiRenk = kedi.renk; let dizi = [], i = 0, dur = 'bekle', t = 0.9, tur = 0; const yanik = [0, 0, 0, 0], basik = [0, 0, 0, 0];
  const pw = Math.min(S.W - 36, 400), ph = Math.min(S.H * 0.34, 262), px = S.cx - pw / 2, py = S.H - ph - 22, ped = (k) => [px + (k % 2) * (pw / 2 + 6), py + (k >> 1) * (ph / 2 + 6), pw / 2 - 6, ph / 2 - 6];
  const yak = (k) => { yanik[k] = 1; kedi.renk = PEDLER[k].r; kedi.isik.h = 1.15; kedi.durt(kedi.x, kedi.zemin - 60 * kedi.s, 0.5); o.ses(`isik${k}`); };
  const aralikT = () => Math.max(0.27, 0.62 - tur * 0.03);
  return {
    can: 2, olcek: 0.82, zeminOrani: () => (py - 26) / S.H,
    basla() { kedi.isik.h = 0.35; },
    bitis() { kedi.renk = eskiRenk; kedi.isik.h = 1; },
    guncelle(dt) {
      for (let k = 0; k < 4; k++) { yanik[k] = Math.max(0, yanik[k] - dt * 2.6); basik[k] = Math.max(0, basik[k] - dt * 6); } t -= dt; if (Math.max(...yanik) < 0.15) kedi.isik.h = 0.3;
      if (dur === 'bekle' && t < 0) { dizi.push((Math.random() * 4) | 0); i = 0; dur = 'goster'; t = 0.2; kedi.yuz('odak'); }
      else if (dur === 'goster' && t < 0) { if (i < dizi.length) { yak(dizi[i++]); t = aralikT(); } else { dur = 'sira'; i = 0; kedi.yuz('saskin'); parca.yazi('Sıra sende', S.cx, kedi.zemin - 250 * kedi.s, { b: 22 }); } }
    },
    bas(x, y) {
      if (dur !== 'sira') return; const k = [0, 1, 2, 3].find((q) => { const [a, b, w, h] = ped(q); return x > a && x < a + w && y > b && y < b + h; }); if (k === undefined) return;
      basik[k] = 1; yak(k);
      if (k !== dizi[i]) { o.can(-1); o.ses('olmaz'); o.sarsinti(3); kedi.yuz('kizgin'); parca.yazi(o.canSayisi() > 0 ? 'Yok, o değildi. Bir daha bak' : 'Unuttun', S.cx, kedi.zemin - 250 * kedi.s, { b: 20, renk: '#ff9aa8', omur: 1.4 }); i = 0; dur = 'goster'; t = 1.3; return; }
      if (++i === dizi.length) { tur++; o.puan(1, S.cx, kedi.zemin - 265 * kedi.s, '#ffe27a'); kedi.yuz('mutlu'); kedi.zipla(0.6); setTimeout(() => o.ses('al'), 180); parca.kalpler(kedi.x, kedi.zemin - 180 * kedi.s, 4); dur = 'bekle'; t = 1.15; }
    },
    on(c) {
      for (let k = 0; k < 4; k++) {
        const [x, y, w, h] = ped(k), a = yanik[k], b = basik[k], r = PEDLER[k].r, e = b * 4; c.save(); c.globalAlpha = dur === 'sira' || a > 0.05 ? 1 : 0.72; if (a > 0.02) { const g = c.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w * 0.95); g.addColorStop(0, css(r, 0.6 * a)); g.addColorStop(1, css(r, 0)); c.fillStyle = g; c.fillRect(x - w * 0.5, y - h * 0.6, w * 2, h * 2.2); }
        kutu(c, x, y + 5, w, h, 28, css(r.map((q) => q * 0.42))); const g = c.createRadialGradient(x + w / 2, y + h * 0.7, 6, x + w / 2, y + h * 0.6, w * 0.8); const m = (u) => css(r.map((q) => karis(q * 0.72, karis(q, 255, u), 0.35 + a * 0.65))); g.addColorStop(0, m(0.85)); g.addColorStop(1, m(0.1)); kutu(c, x + e, y + e, w - e * 2, h - e * 2, 26, g); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.roundRect(x + 18, y + 8 + e, w - 36, 7, 3.5); c.fill();
        c.translate(x + w / 2, y + h / 2 + 2); c.fillStyle = 'rgba(35,20,50,.62)'; c.beginPath(); if (k === 0) { c.moveTo(0, 14); c.bezierCurveTo(-24, -3, -16, -21, 0, -9); c.bezierCurveTo(16, -21, 24, -3, 0, 14); } else if (k === 1) for (let q = 0; q < 10; q++) { const z = (q * Math.PI) / 5 - Math.PI / 2, R = q % 2 ? 7.5 : 17; c.lineTo(Math.cos(z) * R, Math.sin(z) * R); } else if (k === 2) { c.ellipse(-4, 0, 15, 9, 0, 0, TAU); c.moveTo(8, 0); c.lineTo(20, -9); c.lineTo(20, 9); } else { c.arc(0, 0, 15, 0.6, 5); c.arc(6, -4, 12, 4.6, 0.9, true); } c.fill(); c.restore();
      }
    },
  };
}

export const FABRIKA = { lazer, itme, yagmur, ruya, hafiza };
export const ANLATIM = {
  lazer: ['Parmağını gezdir, ışığı kovalasın. Puan yok, sadece eğlence.'],
  itme: ['Basılı tut: Otistik Pamuk eşyayı iter.', 'İnsan dönerse hemen bırak. Sen hiçbir şey yapmadın.'],
  yagmur: ['Parmağını kaydır, balıkları kafanla yakala.', 'Salatalığa dikkat. Kediler salatalıktan korkar, sebebini kimse bilmiyor.'],
  ruya: ['Basılı tut: yüksel. Bırak: süzül.', 'Yıldızları topla. Kaşıklardan ve vergi zarflarından uzak dur.'],
  hafiza: ['Otistik Pamuk’un yaktığı ışıkları izle.', 'Aynı sırayla sen de bas. Her turda bir ışık eklenir.'],
};
