// Odalar ve ışık.
// Her oda iki katman: `uzak` (kendi ışığı olan gökyüzü/manzara) ve `oda` (duvar, masa, eşya; tam aydınlıkta boyanır).
// Karede: uzak → oda × ortam ışığı → oda × lambanın rengi (ekleyerek, kediden uzaklaştıkça söner).
// Böylece kedinin rengi değişince ya da kedi yer değiştirince odanın aydınlanması gerçekten değişir.
import { sinirla, karis, aralik, renkKar, renkCoz, css, tohumlu, TAU } from './araclar.js?v=7ddfc658';

const tuval = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, w | 0); k.height = Math.max(1, h | 0); return k; };
const dolu = (c, r) => { c.fillStyle = r; c.fill(); };
const daire = (c, x, y, r, renk) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); dolu(c, renk); };
const oval = (c, x, y, a, b, renk, d = 0) => { c.beginPath(); c.ellipse(x, y, a, b, d, 0, TAU); dolu(c, renk); };
const kutu = (c, x, y, w, h, r, renk) => { c.beginPath(); c.roundRect(x, y, w, h, r); dolu(c, renk); };
const cokgen = (c, p, renk) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); dolu(c, renk); };
const dikey = (c, y0, y1, ...d) => { const g = c.createLinearGradient(0, y0, 0, y1); d.forEach((r, i) => g.addColorStop(i / (d.length - 1), r)); return g; };
const hale = (c, x, y, r, renk, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(renk, a)); g.addColorStop(1, css(renk, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

// ---------- günün saati ----------
const GOK = [ // saat, gök üstü, gök altı, yıldız, oda ışığı
  [0, '#0c1036', '#2d2764', 1, '#54498c'], [5.5, '#141a4a', '#4a3a78', 0.9, '#5a4e92'], [7.6, '#4d5a9e', '#f3a488', 0.1, '#a98fa8'],
  [9, '#74aee0', '#d9e8f2', 0, '#cfd3e2'], [15, '#6fa6dc', '#dfe6ee', 0, '#cdd0e0'], [17.2, '#4a4f9a', '#ff9d6e', 0.1, '#b08aa0'],
  [18.6, '#221f58', '#a0557e', 0.6, '#6a5590'], [20, '#0f1340', '#352a6c', 1, '#564a8e'], [24, '#0c1036', '#2d2764', 1, '#54498c'],
];
function vakit(s) {
  let i = 0; while (i < GOK.length - 2 && GOK[i + 1][0] <= s) i++;
  const a = GOK[i], b = GOK[i + 1], t = sinirla((s - a[0]) / (b[0] - a[0]), 0, 1), r = (j) => renkKar(renkCoz(a[j]), renkCoz(b[j]), t);
  return { ust: r(1), alt: r(2), yildiz: karis(a[3], b[3], t), ortam: r(4) };
}

// ---------- ortak çizimler ----------
function yildizlar(c, W, y1, n, a, tohum = 3) { const r = tohumlu(tohum); for (let i = 0; i < n; i++) { const p = r(); daire(c, r() * W, r() * y1, 0.5 + p * p * 1.3, `rgba(255,255,255,${a * (0.3 + r() * 0.7)})`); } }
function ay(c, x, y, r, a = 1) { hale(c, x, y, r * 4.5, [255, 240, 205], 0.28 * a); daire(c, x, y, r, css([255, 243, 214], a)); daire(c, x - r * 0.3, y - r * 0.15, r * 0.2, css([232, 214, 180], a * 0.7)); daire(c, x + r * 0.28, y + r * 0.34, r * 0.14, css([232, 214, 180], a * 0.7)); daire(c, x + r * 0.2, y - r * 0.42, r * 0.1, css([232, 214, 180], a * 0.6)); }
function masa(c, S, ust, on, damar) {
  c.fillStyle = dikey(c, S.masa, S.on, ust[0], ust[1]); c.fillRect(0, S.masa, S.W, S.on - S.masa);
  const r = tohumlu(11); c.lineWidth = 1.2;
  for (let i = 0; i < 15; i++) { const y = karis(S.masa + 5, S.on - 3, (i + r() * 0.6) / 15), x = r() * S.W, u = 60 + r() * 190; c.strokeStyle = damar; c.beginPath(); c.moveTo(x - u, y); c.quadraticCurveTo(x, y + r() * 5 - 2, x + u, y); c.stroke(); }
  c.fillStyle = dikey(c, S.on, S.H, on[0], on[1]); c.fillRect(0, S.on - 1, S.W, S.H - S.on + 2); c.fillStyle = 'rgba(255,240,220,.14)'; c.fillRect(0, S.on, S.W, 2);
  c.fillStyle = dikey(c, S.on + 2, S.on + 22, 'rgba(20,8,30,.38)', 'rgba(20,8,30,0)'); c.fillRect(0, S.on + 2, S.W, 20);
}
function golge(c, x, y, w, h = 5) { oval(c, x, y, w, h, 'rgba(25,12,40,.3)'); }
function bulutCiz(c, x, y, u, renk) { c.fillStyle = renk; c.beginPath(); for (const [a, b, r] of [[-1, 0.1, 0.5], [-0.45, -0.25, 0.62], [0.2, -0.32, 0.72], [0.85, 0, 0.55], [0, 0.18, 0.6]]) { c.moveTo(x + a * u + r * u, y + b * u); c.arc(x + a * u, y + b * u, r * u, 0, TAU); } c.roundRect(x - u * 1.45, y + u * 0.05, u * 2.85, u * 0.62, u * 0.31); c.fill(); }
function cam(c, x, y, b, renk, kar) { // çam ağacı
  for (let i = 0; i < 3; i++) { const w = b * (0.34 - i * 0.085), t = y - b * (0.12 + i * 0.24), h = b * 0.4; cokgen(c, [[x - w, t], [x, t - h], [x + w, t]], renk); if (kar) cokgen(c, [[x - w * 0.5, t - h * 0.5], [x, t - h], [x + w * 0.5, t - h * 0.5], [x + w * 0.2, t - h * 0.38], [x, t - h * 0.52], [x - w * 0.22, t - h * 0.36]], kar); }
}

// İstanbul: köprü, tepede cami, Galata Kulesi, evler ve su. y = su çizgisi, g = yükseklik birimi
function istanbul(c, x0, x1, y, g, v) {
  const W = x1 - x0, r = tohumlu(29), ton = (a) => css(renkKar(renkCoz('#1a1844'), v.alt, a)), gece = v.yildiz;
  const isik = (x, yy, w = 2, h = 2.6) => { if (gece > 0.05) { c.fillStyle = css(r() > 0.25 ? [255, 214, 130] : [255, 170, 110], (0.4 + r() * 0.6) * gece); c.fillRect(x, yy, w, h); } };
  // uzak tepeler + köprü
  c.beginPath(); c.moveTo(x0, y); for (let i = 0; i <= 20; i++) c.lineTo(x0 + (W * i) / 20, y - g * (0.34 + 0.12 * Math.sin(i * 0.8 + 1) + 0.05 * Math.sin(i * 2.1))); c.lineTo(x1, y); dolu(c, ton(0.62));
  c.strokeStyle = ton(0.3); c.lineWidth = 2; const a = x0 + W * 0.55, b = x0 + W * 0.93, ky = y - g * 0.3;
  for (const x of [a, b]) { c.fillStyle = ton(0.3); c.fillRect(x - 2, y - g * 0.78, 4, g * 0.78); }
  c.beginPath(); c.moveTo(x0 + W * 0.4, ky); c.lineTo(x1, ky); c.stroke();
  c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0 + W * 0.42, ky); c.quadraticCurveTo(a - W * 0.06, ky, a, y - g * 0.76); c.quadraticCurveTo((a + b) / 2, y - g * 0.14, b, y - g * 0.76); c.stroke();
  for (let i = 0; i <= 12; i++) { const t = i / 12, x = karis(a, b, t), yy = y - g * (0.76 - 0.9 * t * (1 - t) * 1.38); c.globalAlpha = 0.5; c.beginPath(); c.moveTo(x, yy); c.lineTo(x, ky); c.stroke(); c.globalAlpha = 1; if (gece > 0.05) daire(c, x, yy, 1.3, css([255, 140, 200], gece)); }
  // cami
  const mx = x0 + W * 0.36, mb = y - g * 0.3, m = ton(0.22); c.fillStyle = m; c.fillRect(mx - g * 0.4, mb - g * 0.16, g * 0.8, g * 0.5);
  c.beginPath(); c.ellipse(mx, mb - g * 0.16, g * 0.27, g * 0.27, 0, Math.PI, TAU); c.fill(); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(mx + d * g * 0.3, mb - g * 0.13, g * 0.13, g * 0.12, 0, Math.PI, TAU); c.fill(); }
  for (const d of [-0.5, 0.5]) { const q = mx + d * g; c.fillRect(q - 1.8, mb - g * 0.62, 3.6, g * 0.95); cokgen(c, [[q - 2.6, mb - g * 0.62], [q, mb - g * 0.8], [q + 2.6, mb - g * 0.62]], m); }
  // yamaç evleri
  c.beginPath(); c.moveTo(x0, y); c.lineTo(x0, y - g * 0.5); c.quadraticCurveTo(x0 + W * 0.22, y - g * 0.52, x0 + W * 0.5, y - g * 0.1); c.lineTo(x0 + W * 0.56, y); dolu(c, ton(0.14));
  for (let i = 0; i < 30; i++) {
    const t = r(), x = x0 + W * t * 0.5, yy = y - g * (0.48 * (1 - t) * r() + 0.03), w = g * (0.1 + r() * 0.08), h = g * (0.14 + r() * 0.14);
    c.fillStyle = ton(0.1 + r() * 0.14); c.fillRect(x, yy - h, w, h + 3); c.fillStyle = css([236, 238, 255], 0.85); c.fillRect(x - 1, yy - h - 2, w + 2, 2.4); // çatı karı
    for (let j = 0; j < 4; j++) if (r() > 0.35) isik(x + 2 + (j % 2) * w * 0.45, yy - h + 4 + (j >> 1) * h * 0.4);
  }
  // Galata Kulesi
  const q = x0 + W * 0.17, qb = y - g * 0.34, kw = g * 0.125; c.fillStyle = ton(0.2); c.fillRect(q - kw, qb - g * 0.78, kw * 2, g * 0.85); c.fillRect(q - kw * 1.25, qb - g * 0.82, kw * 2.5, g * 0.09);
  cokgen(c, [[q - kw * 1.2, qb - g * 0.82], [q, qb - g * 1.22], [q + kw * 1.2, qb - g * 0.82]], css(renkKar(renkCoz('#3b2a66'), v.alt, 0.2))); cokgen(c, [[q - kw * 0.75, qb - g * 0.97], [q, qb - g * 1.22], [q + kw * 0.5, qb - g * 1.02], [q, qb - g * 1.0]], 'rgba(240,242,255,.9)');
  for (let i = -1; i <= 1; i++) { isik(q + i * kw * 0.62 - 1.4, qb - g * 0.7, 2.8, 5); isik(q + i * kw * 0.62 - 1.4, qb - g * 0.36, 2.8, 4); }
  if (gece > 0.1) hale(c, q, qb - g * 0.55, g * 0.55, [255, 190, 110], 0.22 * gece);
}

// ---------- odalar ----------
// uzak: gökyüzü (dakikada bir) · oda: eşyalar (boyut değişince) · canli: her karede, eşyaların arkasında · isiklar: eşyaların önünde · onde: kedinin önünde
export const ODALAR = {
  oda: {
    gok: true,
    pencere: (S) => { const w = Math.min(S.W * 0.8, 520), y = S.ust + 8; return { x: S.cx - w / 2, y, w, h: Math.max(60, S.masa - 34 - y) }; },
    uzak(c, S, v) {
      const p = this.pencere(S), su = p.y + p.h * 0.84; c.fillStyle = dikey(c, p.y, su, css(v.ust), css(v.alt)); c.fillRect(p.x, p.y, p.w, p.h);
      c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip(); c.translate(p.x, p.y); yildizlar(c, p.w, p.h * 0.6, 60, v.yildiz); if (v.yildiz > 0.05) ay(c, p.w * 0.8, p.h * 0.16, Math.min(17, p.w * 0.05), v.yildiz); c.restore();
      c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip(); istanbul(c, p.x, p.x + p.w, su, Math.min(p.h * 0.36, p.w * 0.36), v);
      c.fillStyle = dikey(c, su, p.y + p.h, css(renkKar(v.alt, [20, 24, 80], 0.45)), css(renkKar(v.ust, [10, 14, 50], 0.4))); c.fillRect(p.x, su, p.w, p.h); c.restore();
    },
    canli(c, S, t, v) {
      const p = this.pencere(S), su = p.y + p.h * 0.84; c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip();
      for (let i = 0; i < 9; i++) { c.globalAlpha = 0.14 + 0.12 * Math.sin(t * 1.3 + i * 2); c.fillStyle = v.yildiz > 0.4 ? '#ffd9a0' : '#fff'; c.fillRect(p.x + ((i * 0.117 + 0.04 + Math.sin(t * 0.3 + i) * 0.01) % 1) * p.w, su + 4 + (i % 4) * 5, 16, 1.5); } c.globalAlpha = 1;
      const x = p.x + ((t * 5) % (p.w + 120)) - 60, y = su + 5 + Math.sin(t) * 0.8; // vapur
      c.fillStyle = '#f2ede6'; c.fillRect(x - 17, y - 8, 30, 5); c.fillRect(x - 10, y - 12, 17, 4); cokgen(c, [[x - 23, y - 4], [x + 22, y - 4], [x + 16, y + 2], [x - 19, y + 2]], '#2a2850'); c.fillStyle = '#d8452f'; c.fillRect(x - 3, y - 18, 5, 6); c.fillStyle = css([255, 214, 130], 0.4 + v.yildiz * 0.6); for (let i = 0; i < 5; i++) c.fillRect(x - 14 + i * 5, y - 7, 2.6, 2.4);
      kar(c, p.x, p.y, p.w, p.h, t, 34, 0.8); c.restore();
    },
    isiklar(c, S, t) { ampuller(c, S, t, this.pencere(S).y - 10); },
    oda(c, S) {
      const p = this.pencere(S), W = S.W; c.fillStyle = dikey(c, 0, S.masa, '#8f7fc0', '#b59ccb'); c.fillRect(0, 0, W, S.masa);
      c.fillStyle = 'rgba(255,255,255,.09)'; for (let x = (S.cx % 44) - 44; x < W; x += 44) c.fillRect(x, 0, 20, S.masa);
      c.clearRect(p.x, p.y, p.w, p.h); // pencere boşluğu
      c.strokeStyle = '#f7f1ee'; c.lineWidth = 11; c.strokeRect(p.x, p.y, p.w, p.h); c.lineWidth = 5; c.beginPath(); c.moveTo(S.cx, p.y); c.lineTo(S.cx, p.y + p.h); c.moveTo(p.x, p.y + p.h * 0.36); c.lineTo(p.x + p.w, p.y + p.h * 0.36); c.stroke();
      kutu(c, p.x - 16, p.y + p.h + 1, p.w + 32, 13, 4, '#fbf6f2'); c.fillStyle = 'rgba(60,30,80,.2)'; c.fillRect(p.x - 12, p.y + p.h + 14, p.w + 24, 5);
      for (const y of [-1, 1]) { // perdeler
        const k = y < 0 ? p.x - 22 : p.x + p.w + 22, g = p.w * 0.2; c.beginPath(); c.moveTo(k, p.y - 14); c.lineTo(k - y * g, p.y - 14); c.bezierCurveTo(k - y * g * 1.05, p.y + p.h * 0.4, k - y * g * 0.2, p.y + p.h * 0.5, k - y * g * 0.32, p.y + p.h + 22); c.lineTo(k + y * 8, p.y + p.h + 22); c.closePath(); dolu(c, '#e8798f');
        c.strokeStyle = 'rgba(140,30,70,.28)'; c.lineWidth = 3; for (let i = 1; i < 4; i++) { const q = (i / 4) * g; c.beginPath(); c.moveTo(k - y * q, p.y - 12); c.bezierCurveTo(k - y * q, p.y + p.h * 0.4, k - y * q * 0.2, p.y + p.h * 0.55, k - y * q * 0.32, p.y + p.h + 20); c.stroke(); }
      }
      kutu(c, p.x - 34, p.y - 20, p.w + 68, 8, 4, '#a06a48');
      masa(c, S, ['#c98f62', '#b87a50'], ['#8f5a3e', '#6f4231'], 'rgba(110,55,30,.2)');
      const bz = S.masa + 13; golge(c, 34, bz + 2, 30); // kitaplar
      [['#3f8f8a', 58, 13], ['#f2b84b', 50, 11], ['#d8546a', 54, 14]].reduce((y, [r, w, h]) => { kutu(c, 34 - w / 2, y - h, w, h, 3, r); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(34 - w / 2 + 6, y - h + 3, 3, h - 6); return y - h; }, bz);
      const kx = W - 40; golge(c, kx, bz + 3, 25); // kupa, içinde o kaşık
      c.save(); c.translate(kx + 4, bz - 26); c.rotate(0.3); kutu(c, -2.5, -34, 5, 40, 2.5, '#c9d0e0'); oval(c, 0, -42, 8, 11, '#dde2ee'); oval(c, 0.6, -41, 5.5, 8, '#b3bbcf'); c.restore();
      c.strokeStyle = '#f4efe9'; c.lineWidth = 6; c.beginPath(); c.arc(kx + 19, bz - 15, 9, -1.3, 1.5); c.stroke(); kutu(c, kx - 18, bz - 32, 36, 34, 7, '#fffaf4'); daire(c, kx - 4, bz - 14, 4.5, '#f7a3b5'); for (const [a, b] of [[-11, -20], [-5, -23], [2, -20]]) daire(c, kx + a, bz + b, 2.3, '#f7a3b5');
    },
    dokun: (S) => [{ id: 'kasik', x: S.W - 36, y: S.masa - 14, r: 38 }, { id: 'kitap', x: 34, y: S.masa, r: 34 }],
  },

  yildiz: { // çatı
    gok: true, sabitVakit: 23,
    uzak(c, S) {
      c.fillStyle = dikey(c, 0, S.masa, '#090b2e', '#1c1c5c', '#55408f'); c.fillRect(0, 0, S.W, S.H); c.save(); c.translate(S.W * 0.5, S.masa * 0.4); c.rotate(-0.6);
      const r = tohumlu(5); for (let i = 0; i < 46; i++) hale(c, (r() - 0.5) * S.H * 1.3, (r() - 0.5) * S.masa * 0.22, 24 + r() * 56, r() > 0.5 ? [170, 130, 255] : [110, 160, 255], 0.085); for (let i = 0; i < 260; i++) daire(c, (r() - 0.5) * S.H * 1.4, (r() + r() - 1) * S.masa * 0.2, r() * 0.9, `rgba(255,255,255,${r() * 0.8})`); c.restore();
      yildizlar(c, S.W, S.masa, 120, 1, 9); ay(c, S.W * 0.2, S.ust + S.masa * 0.14, 22);
      istanbul(c, -20, S.W + 20, S.masa + 4, Math.min(S.masa * 0.24, 110), vakit(23));
    },
    canli(c, S, t) { const r = tohumlu(21); for (let i = 0; i < 16; i++) { const x = r() * S.W, y = r() * S.masa * 0.62, a = Math.max(0, Math.sin(t * (0.8 + r()) + i * 3)); c.globalAlpha = a; c.fillStyle = '#fff'; c.fillRect(x - 4, y - 0.5, 8, 1); c.fillRect(x - 0.5, y - 4, 1, 8); } c.globalAlpha = 1;
      const x = S.W - 46, y = S.masa - 64; for (let i = 0; i < 5; i++) { const u = (t * 0.16 + i / 5) % 1; daire(c, x + Math.sin(u * 5 + i) * 9 + u * 16, y - u * 92, 5 + u * 17, `rgba(205,205,240,${0.2 * (1 - u)})`); } },
    oda(c, S) {
      const x = S.W - 46; c.fillStyle = '#b5654e'; c.fillRect(x - 18, S.masa - 56, 36, 76); c.strokeStyle = 'rgba(255,230,210,.35)'; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const y = S.masa - 48 + i * 12; c.beginPath(); c.moveTo(x - 18, y); c.lineTo(x + 18, y); c.moveTo(x + (i % 2 ? -6 : 7), y); c.lineTo(x + (i % 2 ? -6 : 7), y + 12); c.stroke(); } kutu(c, x - 23, S.masa - 64, 46, 10, 3, '#d8907a'); kutu(c, x - 24, S.masa - 69, 48, 7, 3.5, '#fff');
      // kiremitler
      c.fillStyle = '#b4573f'; c.fillRect(0, S.masa, S.W, S.H - S.masa); const h = 25; for (let j = 0; j * h < S.H - S.masa + h; j++) for (let i = -1; i < S.W / 34 + 1; i++) { const q = i * 34 + (j % 2) * 17, y = S.masa + j * h; c.beginPath(); c.moveTo(q, y); c.lineTo(q + 34, y); c.lineTo(q + 34, y + h * 0.6); c.arc(q + 17, y + h * 0.6, 17, 0, Math.PI); c.closePath(); dolu(c, ['#cf6f52', '#c4644a', '#d97b5c'][(i * 7 + j * 5 + 70) % 3]); c.strokeStyle = 'rgba(80,20,20,.3)'; c.lineWidth = 2; c.stroke(); }
      c.beginPath(); c.moveTo(0, S.masa + 9); for (let q = 0; q <= S.W; q += 13) c.lineTo(q, S.masa + 8 + Math.sin(q * 0.11) * 4 + Math.sin(q * 0.047) * 3); c.lineTo(S.W, S.masa - 4); c.lineTo(0, S.masa - 4); dolu(c, '#f4f5ff');
    },
    dokun: (S) => [{ id: 'baca', x: S.W - 46, y: S.masa - 36, r: 36 }, { id: 'ay', x: S.W * 0.2, y: S.ust + S.masa * 0.14, r: 34 }],
  },

  kar: {
    gok: true, sabitVakit: 22,
    uzak(c, S) {
      c.fillStyle = dikey(c, 0, S.masa, '#0b1440', '#1f3a78', '#5f86b8'); c.fillRect(0, 0, S.W, S.H); yildizlar(c, S.W, S.masa * 0.7, 90, 0.9, 4);
      cokgen(c, [[0, S.masa], [0, S.masa * 0.72], [S.W * 0.2, S.masa * 0.55], [S.W * 0.42, S.masa * 0.78], [S.W * 0.66, S.masa * 0.5], [S.W * 0.86, S.masa * 0.7], [S.W, S.masa * 0.6], [S.W, S.masa]], '#3d5c97');
      cokgen(c, [[S.W * 0.1, S.masa * 0.635], [S.W * 0.2, S.masa * 0.55], [S.W * 0.29, S.masa * 0.64], [S.W * 0.22, S.masa * 0.625], [S.W * 0.17, S.masa * 0.655]], '#e8f0ff'); cokgen(c, [[S.W * 0.55, S.masa * 0.625], [S.W * 0.66, S.masa * 0.5], [S.W * 0.76, S.masa * 0.6], [S.W * 0.69, S.masa * 0.585], [S.W * 0.63, S.masa * 0.63]], '#e8f0ff');
    },
    canli(c, S, t) { // kutup ışığı
      c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const r = [[70, 255, 190], [90, 190, 255], [190, 120, 255]][k]; for (let i = 0; i < 20; i++) { const x = (i / 19) * S.W, y = S.masa * (0.2 + k * 0.07) + Math.sin(i * 0.5 + t * 0.35 + k * 2) * S.masa * 0.06, h = S.masa * (0.2 + 0.07 * Math.sin(i * 0.9 - t * 0.5)); const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, css(r, 0)); g.addColorStop(0.8, css(r, 0.11 + 0.05 * Math.sin(i + t))); g.addColorStop(1, css(r, 0)); c.fillStyle = g; c.fillRect(x - S.W / 26, y - h, S.W / 13, h); } } c.restore();
    },
    oda(c, S) {
      const r = tohumlu(8); for (let i = 0; i < 13; i++) { const x = (i / 12) * S.W + (r() - 0.5) * 26, u = Math.abs(x - S.cx) / S.cx; cam(c, x, S.masa + 8, 74 + u * 70 + r() * 26, ['#2f6a63', '#3b7c70', '#295a5a'][i % 3], '#eef5ff'); }
      c.beginPath(); c.moveTo(0, S.masa + 4); c.quadraticCurveTo(S.W * 0.25, S.masa - 13, S.cx, S.masa); c.quadraticCurveTo(S.W * 0.8, S.masa + 12, S.W, S.masa - 4); c.lineTo(S.W, S.H); c.lineTo(0, S.H); dolu(c, dikey(c, S.masa, S.H, '#f6f9ff', '#c3d2ef'));
      for (let i = 0; i < 26; i++) oval(c, r() * S.W, S.masa + 16 + r() * (S.H - S.masa), 9 + r() * 24, 2.5, 'rgba(120,150,210,.16)');
      const x = 48, y = S.masa + 20; golge(c, x, y + 1, 30); daire(c, x, y - 19, 22, '#fff'); daire(c, x, y - 50, 15, '#fff'); oval(c, x + 6, y - 14, 15, 17, 'rgba(120,150,210,.16)'); daire(c, x - 5, y - 53, 2, '#231b33'); daire(c, x + 5, y - 53, 2, '#231b33'); cokgen(c, [[x, y - 50], [x + 15, y - 47], [x, y - 45.5]], '#ff8a3c'); kutu(c, x - 14, y - 41, 28, 7, 3.5, '#d8465c'); kutu(c, x + 3, y - 39, 7, 19, 3, '#d8465c'); kutu(c, x - 15, y - 66, 30, 5, 2, '#2c2746'); kutu(c, x - 9, y - 82, 18, 18, 2, '#2c2746');
    },
    onde(c, S, t) { kar(c, 0, 0, S.W, S.H, t, 60, 1.5); },
    dokun: (S) => [{ id: 'kardanadam', x: 48, y: S.masa - 22, r: 46 }],
  },

  disko: {
    uzak(c, S) { c.fillStyle = dikey(c, 0, S.masa, '#150a38', '#3a1466', '#6a1d78'); c.fillRect(0, 0, S.W, S.H); },
    ortam: '#6a5a9c',
    canli(c, S, t) {
      c.save(); c.globalCompositeOperation = 'lighter'; const x = S.cx, y = S.ust + 46;
      for (let i = 0; i < 6; i++) { const a = Math.sin(t * 0.6 + i * 1.1) * 0.9 + Math.PI / 2, r = [[255, 80, 150], [80, 200, 255], [255, 220, 90], [150, 100, 255], [90, 255, 170], [255, 130, 80]][i], L = S.H; const g = c.createLinearGradient(x, y, x + Math.cos(a) * L * 0.8, y + Math.sin(a) * L * 0.8); g.addColorStop(0, css(r, 0.32)); g.addColorStop(1, css(r, 0)); cokgen(c, [[x, y], [x + Math.cos(a - 0.1) * L, y + Math.sin(a - 0.1) * L], [x + Math.cos(a + 0.1) * L, y + Math.sin(a + 0.1) * L]], g); }
      for (let i = 0; i < 34; i++) { const u = i * 2.39 + t * 0.35, d = 60 + ((i * 53) % 300); oval(c, x + Math.cos(u) * d, y + 40 + Math.abs(Math.sin(u * 0.7)) * d * 1.2, 5, 3.4, css([255, 240, 255], 0.13)); } c.restore();
      c.strokeStyle = '#8a7ab8'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - 30); c.stroke(); c.save(); c.beginPath(); c.arc(x, y, 31, 0, TAU); c.clip(); c.fillStyle = '#4b4470'; c.fillRect(x - 31, y - 31, 62, 62);
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) { const fi = j * 0.36, te = i * 0.36 + ((t * 0.5) % 0.36); if (Math.abs(te) > 1.57) continue; const q = x + Math.sin(te) * Math.cos(fi) * 31, w = y + Math.sin(fi) * 31, p = 0.5 + 0.5 * Math.sin(i * 3.1 + j * 5.7 + Math.floor(t * 3) * 1.7); c.fillStyle = css(renkKar([120, 110, 175], [255, 250, 255], p), 0.95); c.fillRect(q - 4.4 * Math.cos(te), w - 4.2, 8.8 * Math.cos(te), 8.6); } c.restore(); hale(c, x - 10, y - 11, 22, [255, 255, 255], 0.5);
    },
    oda(c, S) { c.clearRect(0, 0, S.W, S.H); // dama zemin, kaçış noktalı
      const n = 8, y0 = S.masa, y1 = S.H + 40; for (let j = 0; j < 9; j++) { const a = (j / 9) ** 1.6, b = ((j + 1) / 9) ** 1.6, ya = karis(y0, y1, a), yb = karis(y0, y1, b), ga = karis(0.75, 2.1, a), gb = karis(0.75, 2.1, b); for (let i = 0; i < n; i++) { const X = (u, g) => S.cx + (u / n - 0.5) * S.W * g * 1.4; cokgen(c, [[X(i, ga), ya], [X(i + 1, ga), ya], [X(i + 1, gb), yb + 1], [X(i, gb), yb + 1]], (i + j) % 2 ? '#e9defa' : '#7a5cc0'); } } c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, S.masa, S.W, 2);
      for (const y of [-1, 1]) { const x = y < 0 ? 30 : S.W - 30; golge(c, x, S.masa + 17, 30); kutu(c, x - 25, S.masa - 74, 50, 90, 6, '#3b3358'); daire(c, x, S.masa - 14, 19, '#1c1730'); daire(c, x, S.masa - 14, 11, '#57508a'); daire(c, x, S.masa - 52, 11, '#1c1730'); daire(c, x, S.masa - 52, 5.5, '#57508a'); } },
    dokun: (S) => [{ id: 'top', x: S.cx, y: S.ust + 46, r: 38 }, { id: 'hoparlor', x: 30, y: S.masa - 26, r: 42 }],
  },

  bulut: {
    gok: true, sabitVakit: 17.4, ortam: '#c09ab8',
    uzak(c, S) { c.fillStyle = dikey(c, 0, S.masa, '#5c5bb8', '#c884c4', '#ffc2a8', '#ffe3bd'); c.fillRect(0, 0, S.W, S.H); yildizlar(c, S.W, S.masa * 0.35, 30, 0.6, 2); hale(c, S.W * 0.78, S.masa * 0.62, S.W * 0.6, [255, 225, 160], 0.55); daire(c, S.W * 0.78, S.masa * 0.62, 34, '#fff3cf'); },
    canli(c, S, t) { const d = [[0.18, 0.34, 34, 4, 0.5], [0.72, 0.24, 24, 3, 0.45], [0.45, 0.5, 44, 6, 0.6], [0.02, 0.66, 52, 8, 0.8], [0.8, 0.8, 60, 10, 0.92]]; for (const [x, y, u, h, a] of d) { const W = S.W + u * 4, q = ((x * W + t * h) % W) - u * 2; bulutCiz(c, q, y * S.masa + Math.sin(t * 0.4 + x * 9) * 4, u, `rgba(255,236,244,${a})`); }
      const x = S.W * 0.18, y = S.masa * 0.78 + Math.sin(t * 0.8) * 6; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.6) * 0.05); c.beginPath(); c.arc(0, -34, 27, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(7, -4); c.lineTo(-7, -4); c.closePath(); dolu(c, '#ff7f9c'); c.save(); c.clip(); c.fillStyle = '#ffe0a3'; c.fillRect(-9, -64, 18, 62); c.restore(); c.strokeStyle = '#8a5a7a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-7, -4); c.lineTo(-5, 6); c.moveTo(7, -4); c.lineTo(5, 6); c.stroke(); kutu(c, -6.5, 5, 13, 9, 2, '#b4754e'); c.restore(); },
    oda(c, S) { c.clearRect(0, 0, S.W, S.H); for (let k = 0; k < 4; k++) { const y = S.masa + 14 + k * 30, r = tohumlu(k + 40); c.fillStyle = ['#ffe9f1', '#fff4f7', '#fbdfec', '#f3cfe2'][k]; c.beginPath(); for (let x = -20; x < S.W + 40; x += 42) { const R = 24 + r() * 17; c.moveTo(x + R, y); c.arc(x, y, R, 0, TAU); } c.rect(0, y, S.W, S.H); c.fill(); } },
    dokun: (S) => [{ id: 'balon', x: S.W * 0.18, y: S.masa * 0.78 - 26, r: 40 }],
  },

  mutfak: {
    ortam: '#5d5c96',
    uzak(c, S) { c.fillStyle = '#26295c'; c.fillRect(0, 0, S.W, S.H); },
    oda(c, S) {
      const W = S.W; c.fillStyle = '#a9c8c4'; c.fillRect(0, 0, W, S.masa); for (let y = S.masa - 22, j = 0; y > S.masa * 0.36; y -= 23, j++) for (let x = -23; x < W; x += 47) kutu(c, x + (j % 2) * 23, y, 45, 21, 2.5, ['#e8f3ef', '#dfeeea', '#f3f9f6'][(x * 3 + j * 7 + 999) % 3 | 0]);
      const fx = W - Math.min(116, W * 0.3), fw = W - fx + 14, fy = S.masa * 0.2; kutu(c, fx, fy, fw, S.masa - fy + 26, 15, '#e9eef6'); kutu(c, fx + 5, fy + 5, 9, S.masa - fy, 5, '#fff'); c.fillStyle = 'rgba(60,70,120,.28)'; c.fillRect(fx, fy + (S.masa - fy) * 0.4, fw, 3); kutu(c, fx + 13, fy + (S.masa - fy) * 0.21, 6, 32, 3, '#a9b2c8'); kutu(c, fx + 13, fy + (S.masa - fy) * 0.48, 6, 46, 3, '#a9b2c8');
      [['#ff6b7d', 46, 0.12], ['#ffd75a', 74, 0.16], ['#5cc8a8', 56, 0.86]].forEach(([r, x, y]) => kutu(c, fx + x, fy + (S.masa - fy) * y, 11, 11, 3, r));
      const ry = S.masa * 0.5; kutu(c, 0, ry, Math.min(150, W * 0.36), 8, 2, '#a5714c'); [['#e8a04c', 20, 30], ['#c8556a', 25, 36], ['#6c9f5a', 18, 26]].forEach(([r, w, h], i) => { const x = 12 + i * 36; kutu(c, x, ry - h, w, h, 4, r); kutu(c, x - 1, ry - h - 5, w + 2, 7, 2, '#f6efe6'); });
      masa(c, S, ['#dfe3ea', '#c9cedb'], ['#f3efe9', '#cfc6cf'], 'rgba(90,100,140,.14)');
      const x = 46, y = S.masa + 16; golge(c, x, y + 1, 34); // çaydanlık
      c.strokeStyle = '#a93b48'; c.lineWidth = 6; c.beginPath(); c.arc(x - 24, y - 20, 12, 1.5, 4.8); c.stroke(); cokgen(c, [[x + 18, y - 16], [x + 43, y - 37], [x + 38, y - 41], [x + 14, y - 30]], '#d8485a'); oval(c, x, y - 19, 26, 20, '#d8485a'); oval(c, x - 8, y - 26, 8, 6, 'rgba(255,255,255,.35)'); oval(c, x, y - 38, 14, 4, '#a93b48'); kutu(c, x - 9, y - 58, 18, 19, 7, '#e8606f'); daire(c, x, y - 61, 4, '#2c2746');
    },
    canli(c, S, t) { const x = 88, y = S.masa - 28; for (let i = 0; i < 4; i++) { const u = (t * 0.3 + i / 4) % 1; daire(c, x + Math.sin(u * 6 + i) * 5 + u * 8, y - u * 60, 3 + u * 9, `rgba(235,240,255,${0.22 * (1 - u)})`); }
      const fw = Math.min(116, S.W * 0.3), fx = S.W - fw * 0.45, fy = S.masa * 0.2, h = S.masa - fy, g = Math.sin(t * 0.7) > 0.96 ? 0.1 : 1; // buzdolabının yüzü (çok soğuk biri)
      c.fillStyle = '#2b3160'; for (const d of [-13, 13]) { c.save(); c.translate(fx + d, fy + h * 0.6); c.scale(1, g); c.beginPath(); c.arc(0, 0, 3.6, 0, TAU); c.fill(); c.restore(); } c.fillRect(fx - 8, fy + h * 0.665, 16, 2.6); },
    dokun: (S) => [{ id: 'buzdolabi', x: S.W - 50, y: S.masa * 0.6, r: 56 }, { id: 'caydanlik', x: 46, y: S.masa - 8, r: 40 }],
  },

  tokyo: {
    gok: true, sabitVakit: 22, ortam: '#5a4a94',
    uzak(c, S) {
      c.fillStyle = dikey(c, 0, S.masa, '#100a35', '#3b1660', '#a03378'); c.fillRect(0, 0, S.W, S.H); yildizlar(c, S.W, S.masa * 0.3, 24, 0.6, 6); const r = tohumlu(17);
      const tx = S.W * 0.5, tb = S.masa * 0.9, th = S.masa * 0.5; c.strokeStyle = '#ff7a5c'; c.lineWidth = 2.4; c.beginPath(); for (const y of [-1, 1]) { c.moveTo(tx + y * th * 0.2, tb); c.quadraticCurveTo(tx + y * th * 0.05, tb - th * 0.5, tx, tb - th); } for (let i = 1; i < 8; i++) { const u = i / 8, w = th * 0.2 * (1 - u) ** 1.7; c.moveTo(tx - w, tb - th * u); c.lineTo(tx + w, tb - th * u); } c.stroke(); hale(c, tx, tb - th * 0.6, th * 0.5, [255, 110, 80], 0.3); kutu(c, tx - 12, tb - th * 0.46, 24, 6, 2, '#ffe0c0');
      for (let k = 0; k < 2; k++) for (let x = -10; x < S.W; ) { const w = 30 + r() * 36, d = Math.abs(x + w / 2 - S.cx) / S.cx, h = S.masa * ((k ? 0.16 : 0.26) + d * (k ? 0.5 : 0.36) * (0.6 + r() * 0.5)); c.fillStyle = k ? '#1d1240' : '#321a5a'; c.fillRect(x, S.masa - h, w + 1, h + 10); for (let y = S.masa - h + 8; y < S.masa - 10; y += 11) for (let q = x + 5; q < x + w - 6; q += 9) if (r() > 0.56) { c.fillStyle = css([[255, 214, 130], [130, 220, 255], [255, 150, 200]][(r() * 3) | 0], 0.35 + r() * 0.5); c.fillRect(q, y, 4.4, 5.4); } x += w; }
    },
    canli(c, S, t) { // neon tabelalar (kana: kedi, ramen, iyi geceler)
      const N = (x, y, m, r, f, dikeyMi) => { const a = Math.sin(t * 23 + f) > 0.93 && Math.sin(t * 0.9 + f) > 0.6 ? 0.35 : 1, n = m.length, w = dikeyMi ? 28 : 19 * n + 12, h = dikeyMi ? 20 * n + 12 : 29; hale(c, x, y, Math.max(w, h) * 0.95, r, 0.34 * a); c.lineWidth = 2.4; c.strokeStyle = css(r, a); c.fillStyle = 'rgba(16,6,40,.82)'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 6); c.fill(); c.stroke(); c.fillStyle = css(renkKar(r, [255, 255, 255], 0.6), a); c.font = '700 17px "Hiragino Maru Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; [...m].forEach((h1, i) => c.fillText(h1, dikeyMi ? x : x - ((n - 1) / 2 - i) * 19, dikeyMi ? y - ((n - 1) / 2 - i) * 20 : y + 1)); };
      N(32, S.masa * 0.6, 'ラーメン', [255, 110, 90], 1, true); N(S.W - 34, S.masa * 0.5, 'おやすみ', [100, 220, 255], 4, true); N(S.W - 52, S.masa * 0.84, 'ねこ', [255, 110, 200], 7, false);
      c.strokeStyle = 'rgba(190,200,255,.3)'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < 44; i++) { const x = ((i * 0.618) % 1) * S.W, y = (i * 61 + t * (420 + (i % 5) * 60)) % S.masa; c.moveTo(x, y); c.lineTo(x - 2.5, y + 14); } c.stroke(); },
    oda(c, S) { c.clearRect(0, 0, S.W, S.H); c.fillStyle = dikey(c, S.masa, S.H, '#8c80b8', '#54487e'); c.fillRect(0, S.masa, S.W, S.H); kutu(c, -5, S.masa - 5, S.W + 10, 13, 3, '#b7acd8'); const r = tohumlu(31); for (let i = 0; i < 8; i++) oval(c, r() * S.W, S.masa + 24 + r() * (S.on - S.masa), 22 + r() * 42, 3.6, 'rgba(255,215,255,.2)');
      const x = 40, y = S.masa + 19; golge(c, x, y + 1, 30); kutu(c, x - 14, y - 6, 28, 7, 2, '#4a3550'); c.beginPath(); c.moveTo(x - 29, y - 33); c.quadraticCurveTo(x - 23, y - 4, x, y - 4); c.quadraticCurveTo(x + 23, y - 4, x + 29, y - 33); c.closePath(); dolu(c, '#e84a5a'); oval(c, x, y - 33, 29, 7, '#fbeedd'); oval(c, x, y - 32, 25, 5, '#e8a860'); oval(c, x - 9, y - 33, 7, 3.6, '#fff8ee'); oval(c, x - 9, y - 33, 3, 1.8, '#ffb52e'); oval(c, x + 9, y - 33, 6, 3, '#f6b8c0'); c.strokeStyle = '#8a4b32'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 3, y - 34); c.lineTo(x + 31, y - 58); c.moveTo(x + 8, y - 33); c.lineTo(x + 37, y - 52); c.stroke(); },
    dokun: (S) => [{ id: 'ramen', x: 42, y: S.masa - 16, r: 42 }, { id: 'neon', x: S.W - 44, y: S.masa * 0.8, r: 40 }],
  },

  deniz: {
    ortam: '#4f7fae',
    uzak(c, S) { c.fillStyle = dikey(c, 0, S.masa, '#1fa0c0', '#1769a8', '#123a7c'); c.fillRect(0, 0, S.W, S.H); },
    canli(c, S, t) {
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = S.W * (i / 5) + Math.sin(t * 0.25 + i) * 30, g = c.createLinearGradient(0, 0, 0, S.masa); g.addColorStop(0, 'rgba(190,250,255,.2)'); g.addColorStop(1, 'rgba(190,250,255,0)'); cokgen(c, [[x - 12, -10], [x + 16, -10], [x + 64 + i * 4, S.masa], [x - 34, S.masa]], g); } c.restore();
      for (let i = 0; i < 8; i++) { const yon = i % 2 ? 1 : -1, h = 14 + (i % 3) * 9, W = S.W + 90, q = ((i * 137 + t * h) % W) - 45, x = yon > 0 ? q : S.W - q, y = S.ust + 22 + ((i * 71) % Math.max(60, S.masa - S.ust - 92)) + Math.sin(t * 1.4 + i) * 6, b = 8 + (i % 4) * 3.4, r = ['#ffb03c', '#ff6f7d', '#ffe36b', '#9af0c8'][i % 4]; c.save(); c.translate(x, y); c.scale(yon, 1); cokgen(c, [[-b * 0.8, 0], [-b * 1.6, -b * 0.62 - Math.sin(t * 9 + i) * 2], [-b * 1.6, b * 0.62 + Math.sin(t * 9 + i) * 2]], r); oval(c, 0, 0, b, b * 0.64, r); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-b * 0.15, -b * 0.6, b * 0.22, b * 1.2); daire(c, b * 0.5, -b * 0.12, 1.9, '#231b33'); c.restore(); }
      c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = i < 6 ? 6 + i * 14 : S.W - 6 - (i - 6) * 14, h = 58 + ((i * 37) % 70), s = Math.sin(t * 0.9 + i * 0.7) * 13; c.strokeStyle = ['#1f9a78', '#2fb88a', '#157a66'][i % 3]; c.lineWidth = 7; c.beginPath(); c.moveTo(x, S.masa + 12); c.bezierCurveTo(x + s * 0.4, S.masa - h * 0.35, x - s, S.masa - h * 0.7, x + s * 1.3, S.masa - h); c.stroke(); } },
    oda(c, S) { c.clearRect(0, 0, S.W, S.H); c.beginPath(); c.moveTo(0, S.masa); c.quadraticCurveTo(S.W * 0.3, S.masa - 13, S.cx, S.masa + 2); c.quadraticCurveTo(S.W * 0.8, S.masa + 11, S.W, S.masa - 5); c.lineTo(S.W, S.H); c.lineTo(0, S.H); dolu(c, dikey(c, S.masa, S.H, '#f6dda6', '#c69f70')); const r = tohumlu(51); for (let i = 0; i < 70; i++) oval(c, r() * S.W, S.masa + 12 + r() * (S.H - S.masa), 1 + r() * 2.4, 1, 'rgba(120,80,40,.25)');
      c.strokeStyle = '#ff7f96'; c.lineCap = 'round'; const dal = (x, y, a, u, k) => { if (u < 7) return; const q = x + Math.cos(a) * u, w = y + Math.sin(a) * u; c.lineWidth = k; c.beginPath(); c.moveTo(x, y); c.lineTo(q, w); c.stroke(); dal(q, w, a - 0.5, u * 0.72, k * 0.75); dal(q, w, a + 0.42, u * 0.7, k * 0.75); }; dal(S.W - 52, S.masa + 18, -1.6, 25, 9);
      const x = 46, y = S.masa + 22; golge(c, x, y, 29); kutu(c, x - 26, y - 28, 52, 28, 4, '#8a5532'); c.beginPath(); c.ellipse(x, y - 28, 26, 15, 0, Math.PI, TAU); dolu(c, '#a0683f'); c.fillStyle = '#f2c14e'; c.fillRect(x - 26, y - 30, 52, 4); c.fillRect(x - 16, y - 42, 5, 42); c.fillRect(x + 11, y - 42, 5, 42); kutu(c, x - 5, y - 32, 10, 12, 2, '#ffdf85'); daire(c, x, y - 27, 1.8, '#4a2c1c'); },
    onde(c, S, t) { for (let i = 0; i < 16; i++) { const u = (t * (0.07 + (i % 4) * 0.02) + i * 0.137) % 1, x = ((i * 83) % S.W) + Math.sin(t * 1.5 + i) * 8, r = 2 + (i % 4) * 1.5; c.strokeStyle = 'rgba(225,250,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, S.masa * 1.1 * (1 - u), r, 0, TAU); c.stroke(); } },
    dokun: (S) => [{ id: 'sandik', x: 46, y: S.masa, r: 40 }],
  },
};

function kar(c, x, y, w, h, t, n, b) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); for (let i = 0; i < n; i++) { const p = (i * 0.618) % 1, q = (i * 0.377) % 1, v = 16 + p * 26, X = x + ((q * w + Math.sin(t * 0.6 + i) * 12 + t * 5) % w + w) % w, Y = y + ((p * h + t * v) % h), r = b * (0.6 + p); c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } c.fill(); }
function ampuller(c, S, t, y) {
  const n = Math.max(7, Math.round(S.W / 46)), R = [[255, 120, 120], [255, 214, 110], [120, 220, 255], [150, 255, 170]], f = (u) => y - 8 + Math.sin(u * Math.PI * 2.5) ** 2 * 13;
  c.strokeStyle = 'rgba(30,20,60,.75)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 50; i++) c.lineTo((i / 50) * S.W, f(i / 50)); c.stroke();
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = u * S.W, yy = f(u) + 6, p = 0.55 + 0.45 * Math.sin(t * 1.4 + i * 1.9), r = R[i % 4]; hale(c, x, yy, 17, r, 0.42 * p); oval(c, x, yy, 3.4, 4.8, css(renkKar(r, [255, 255, 255], 0.3 * p), 0.55 + 0.45 * p)); }
}

// ---------- sahne ----------
export class Sahne {
  constructor() { this.id = 'oda'; this.S = { W: 1, H: 1, masa: 1, zemin: 1, on: 1, cx: 0, ust: 0 }; this.karanlik = 0; this.lamba = tuval(1, 1); this.kayan = null; this.havai = []; this.uzakZaman = 0; this.yilbasi = false; }
  boyut(W, H, dpr, ust, alt) {
    const on = H - alt, zemin = on - sinirla(H * 0.085, 26, 84), masaY = zemin - sinirla(H * 0.06, 20, 54);
    this.S = { W, H, on, zemin, masa: masaY, cx: W / 2, ust }; this.dpr = dpr; this.boya();
  }
  sec(id) { this.id = ODALAR[id] ? id : 'oda'; this.boya(); }
  get O() { return ODALAR[this.id]; }
  saat() { const d = new Date(); return this.O.sabitVakit ?? d.getHours() + d.getMinutes() / 60; }
  boya() {
    const { W, H } = this.S, k = (f, o) => { const b = tuval(W * o, H * o), c = b.getContext('2d'); c.scale(o, o); f(c); return b; };
    this.odaB = k((c) => this.O.oda(c, this.S), this.dpr);
    this.lamba = tuval(W / 2, H / 2); this.uzakBoya();
  }
  uzakBoya() { // gökyüzü + ortam ışığıyla çarpılmış oda (saat ilerledikçe yenilenir)
    const { W, H } = this.S, o = this.dpr, v = (this.v = vakit(this.saat())); this.ortam = this.O.ortam ? renkCoz(this.O.ortam) : v.ortam; this.uzakZaman = performance.now();
    this.uzakB = tuval(W * o, H * o); let c = this.uzakB.getContext('2d'); c.scale(o, o); this.O.uzak(c, this.S, v);
    this.losB = tuval(W * o, H * o); c = this.losB.getContext('2d'); c.drawImage(this.odaB, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = css(this.ortam); c.fillRect(0, 0, W * o, H * o); c.globalCompositeOperation = 'destination-in'; c.drawImage(this.odaB, 0, 0);
  }
  dokunulan(x, y) { return (this.O.dokun?.(this.S) || []).find((d) => Math.hypot(x - d.x, y - d.y) < d.r) || null; }
  guncelle(dt, t) {
    if (performance.now() - this.uzakZaman > 120000 && !this.O.sabitVakit) this.uzakBoya();
    const gokVar = this.O.gok && this.v.yildiz > 0.4;
    if (!this.kayan && gokVar && Math.random() < dt / 26) this.kayan = { x: aralik(0.15, 0.6) * this.S.W, y: this.S.ust + aralik(10, 70), t: 0 };
    if (this.kayan && (this.kayan.t += dt) > 2.4) this.kayan = null;
    if (this.kayan) { this.kayan.x += dt * 105; this.kayan.y += dt * 44; }
    if (this.yilbasi && gokVar && this.havai.length < 5 && Math.random() < dt * 1.1) this.havai.push({ x: aralik(0.15, 0.85) * this.S.W, y: this.S.ust + aralik(0.05, 0.4) * (this.S.masa - this.S.ust), t: 0, r: [[255, 110, 130], [255, 220, 120], [120, 220, 255], [190, 140, 255], [140, 255, 170]][(Math.random() * 5) | 0] });
    this.havai = this.havai.filter((h) => (h.t += dt) < 1.5); this.t = t;
  }
  arka(c, t, kedi) {
    const { W, H } = this.S, i = sinirla(kedi.isik.d, 0, 1.2);
    c.drawImage(this.uzakB, 0, 0, W, H);
    this.havaiCiz(c);
    if (this.kayan) this.kayanCiz(c);
    if (this.id !== 'mutfak') { this.O.canli?.(c, this.S, t, this.v); c.drawImage(this.losB, 0, 0, W, H); } else { c.drawImage(this.losB, 0, 0, W, H); this.O.canli(c, this.S, t, this.v); }
    if (this.karanlik > 0.01) { c.fillStyle = `rgba(8,5,30,${0.55 * this.karanlik})`; c.fillRect(0, 0, W, H); }
    this.isikVer(c, kedi, i);
    this.O.isiklar?.(c, this.S, t);
  }
  isikVer(c, kedi, i) {
    if (i < 0.03) return;
    const { W, H } = this.S, l = this.lamba.getContext('2d'), w = this.lamba.width, h = this.lamba.height, x = kedi.x / 2, y = (kedi.zemin - (kedi.y + 85) * kedi.s) / 2, R = (Math.min(W, 560) * 0.95 + 120) / 2;
    l.globalCompositeOperation = 'copy'; l.drawImage(this.odaB, 0, 0, w, h);
    l.globalCompositeOperation = 'multiply'; l.fillStyle = css(kedi.renk); l.fillRect(0, 0, w, h);
    l.globalCompositeOperation = 'destination-in'; l.drawImage(this.odaB, 0, 0, w, h);
    const g = l.createRadialGradient(x, y, 6, x, y, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.3, 'rgba(0,0,0,.62)'); g.addColorStop(0.65, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.fillRect(0, 0, w, h);
    const los = 1 - (this.ortam[0] + this.ortam[1] + this.ortam[2]) / 765;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = sinirla(i * karis(0.34, 1, los), 0, 1); c.drawImage(this.lamba, 0, 0, W, H); c.globalAlpha = 1;
    // havadaki hale + masadaki parlak leke
    hale(c, kedi.x, y * 2, 235 * kedi.s, kedi.renk, 0.3 * i * karis(0.4, 1, los));
    c.translate(kedi.x, kedi.zemin); c.scale(1, 0.2); hale(c, 0, 0, 150 * kedi.s, renkKar(kedi.renk, [255, 255, 255], 0.35), 0.5 * i * sinirla(1 - kedi.y / 420, 0.25, 1)); c.restore();
  }
  kayanCiz(c) { const k = this.kayan, a = Math.sin((k.t / 2.4) * Math.PI), g = c.createLinearGradient(k.x - 62, k.y - 26, k.x, k.y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${a})`); c.strokeStyle = g; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(k.x - 62, k.y - 26); c.lineTo(k.x, k.y); c.stroke(); hale(c, k.x, k.y, 15, [255, 250, 220], a); }
  havaiCiz(c) { for (const h of this.havai) { const u = h.t / 1.5, R = 52 * (1 - (1 - u) ** 3); c.fillStyle = css(h.r, 1 - u); for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, r = R * (i % 2 ? 1 : 0.62); c.beginPath(); c.arc(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r + u * u * 20, 1.8, 0, TAU); c.fill(); } } }
  on(c, t) { this.O.onde?.(c, this.S, t); }
}

// Dolap için küçük oda resmi
export function odaResmi(id, w, h) {
  const b = tuval(w * 2, h * 2), c = b.getContext('2d'), o = (w * 2) / 390, S = { W: 390, H: h * 2 / o, cx: 195, ust: 20 }; S.on = S.H * 0.95; S.zemin = S.H * 0.86; S.masa = S.H * 0.76;
  c.scale(o, o); const O = ODALAR[id], v = vakit(O.sabitVakit ?? 21), k = tuval(S.W, S.H); O.uzak(c, S, v); if (id !== 'mutfak') O.canli?.(c, S, 3, v); O.oda(k.getContext('2d'), S); c.drawImage(k, 0, 0); if (id === 'mutfak') O.canli(c, S, 3, v); O.isiklar?.(c, S, 3); O.onde?.(c, S, 3); return b;
}
