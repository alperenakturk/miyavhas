// Küçük yardımcılar: matematik, yay (spring) ve renk.
export const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
export const karis = (a, b, t) => a + (b - a) * t;
export const aralik = (a, b) => a + Math.random() * (b - a);
export const sec = (a) => a[Math.floor(Math.random() * a.length)];
export const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
export const yumusak = (t) => t * t * (3 - 2 * t);
export const geriTep = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
export const TAU = Math.PI * 2;

// Sönümlü yay: `h` hedefine doğru sallanarak gider.
export class Yay {
  constructor(d = 0, k = 180, c = 16) { this.d = d; this.h = d; this.v = 0; this.k = k; this.c = c; }
  adim(dt) { this.v += ((this.h - this.d) * this.k - this.v * this.c) * dt; this.d += this.v * dt; return this.d; }
}

// Renkler [r, g, b] dizisidir.
export function renkCoz(s) {
  const n = parseInt(s.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
export function hsl(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return [f(0), f(8), f(4)];
}
export const renkKar = (a, b, t) => [karis(a[0], b[0], t), karis(a[1], b[1], t), karis(a[2], b[2], t)];
export const css = (r, a = 1) => `rgba(${r[0] | 0},${r[1] | 0},${r[2] | 0},${a})`;

// Tohumlu rastgele: aynı tohum hep aynı diziyi verir (oda çizimleri her seferinde aynı kalsın diye).
export function tohumlu(t) {
  return () => { t = (t + 0x6d2b79f5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
// iOS 15 ve öncesinde roundRect yok.
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
  };
}
