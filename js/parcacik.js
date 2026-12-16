// Uçuşan küçük şeyler: kalp, kıvılcım, kırıntı, duman, z harfi, cam kırığı, yazı.
import { aralik, sec, TAU, sinirla, geriTep } from './araclar.js?v=7ddfc658';

const SEKIL = {
  kalp(c) { c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-10, -1, -7, -9, 0, -4); c.bezierCurveTo(7, -9, 10, -1, 0, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-3, -3, 1.2, 0, TAU); c.fill(); },
  yildiz(c) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 2.2 : 8; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); },
  nokta(c) { c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill(); },
  duman(c) { c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); },
  kirinti(c) { c.fillRect(-2.6, -2, 5.2, 4); },
  cam(c) { c.beginPath(); c.moveTo(-5, 4); c.lineTo(1, -7); c.lineTo(6, 3); c.fill(); },
  konfeti(c) { c.fillRect(-3, -5, 6, 10); },
  z(c) { c.font = '800 20px "National Park", system-ui'; c.textAlign = 'center'; c.fillText('z', 0, 6); },
  balik(c) { c.beginPath(); c.ellipse(-1, 0, 8, 5, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(5, 0); c.lineTo(12, -5); c.lineTo(12, 5); c.fill(); c.fillStyle = '#231b33'; c.beginPath(); c.arc(-5, -1, 1.2, 0, TAU); c.fill(); },
  nota(c) { c.beginPath(); c.ellipse(-2, 5, 4, 3, -0.3, 0, TAU); c.fill(); c.fillRect(1, -8, 2, 13); c.fillRect(1, -8, 7, 3); },
};
const KALPLER = ['#ff5f8a', '#ff8fb0', '#ffd166', '#c58bff'];

export class Parcaciklar {
  constructor() { this.l = []; this.y = []; }
  ekle(tur, x, y, o = {}) {
    if (this.l.length > 260) this.l.shift();
    this.l.push({ tur, x, y, vx: 0, vy: 0, g: 0, omur: 1, t: 0, b: 1, a: 0, va: 0, renk: '#fff', surt: 0, sal: 0, ...o });
  }
  kalpler(x, y, n = 3, yay = 60) { for (let i = 0; i < n; i++) this.ekle('kalp', x + aralik(-yay, yay), y + aralik(-10, 10), { vx: aralik(-25, 25), vy: aralik(-130, -70), omur: aralik(1.1, 1.7), b: aralik(1, 1.8), renk: sec(KALPLER), t: -i * 0.06, sal: 16, a: aralik(-0.3, 0.3) }); }
  patla(tur, x, y, n, o = {}) { const { hiz = 180, renkler = ['#fff'], g = 420, b = 1, omur = 0.8 } = o; for (let i = 0; i < n; i++) { const a = aralik(0, TAU), h = aralik(0.3, 1) * hiz; this.ekle(tur, x, y, { vx: Math.cos(a) * h, vy: Math.sin(a) * h - hiz * 0.4, g, omur: omur * aralik(0.6, 1.2), b: b * aralik(0.6, 1.3), renk: sec(renkler), a, va: aralik(-9, 9), surt: 1.2 }); } }
  toz(x, y, n = 6, guc = 1) { for (let i = 0; i < n; i++) { const y1 = i % 2 ? 1 : -1; this.ekle('duman', x + y1 * 40 * guc, y, { vx: y1 * aralik(30, 110) * guc, vy: aralik(-26, -4), omur: aralik(0.35, 0.6), b: aralik(0.3, 0.7), renk: 'rgba(255,255,255,.5)', surt: 4 }); } }
  konfeti(W, n = 70) { for (let i = 0; i < n; i++) this.ekle('konfeti', aralik(0, W), aralik(-90, -10), { vx: aralik(-40, 40), vy: aralik(90, 240), g: 60, omur: aralik(1.8, 3), b: aralik(0.7, 1.3), renk: sec(['#ff5f8a', '#ffd166', '#6bd6ff', '#7fe0a0', '#b98bff']), a: aralik(0, 6), va: aralik(-8, 8), sal: 22 }); }
  yazi(m, x, y, o = {}) { if (this.y.length > 12) this.y.shift(); this.y.push({ m, x, y, t: 0, renk: '#fff', b: 24, omur: 1.1, ...o }); }
  temizle() { this.l.length = 0; this.y.length = 0; }
  guncelle(dt) {
    for (const p of this.l) { p.t += dt; if (p.t < 0) continue; p.vy += p.g * dt; const s = Math.exp(-p.surt * dt); p.vx *= s; p.vy *= s; p.x += (p.vx + (p.sal ? Math.sin(p.t * 5 + p.b * 9) * p.sal : 0)) * dt; p.y += p.vy * dt; p.a += p.va * dt; }
    this.l = this.l.filter((p) => p.t < p.omur);
    for (const y of this.y) y.t += dt;
    this.y = this.y.filter((y) => y.t < y.omur);
  }
  ciz(c) {
    for (const p of this.l) {
      if (p.t < 0) continue;
      const u = p.t / p.omur, b = p.b * sinirla(p.t * 9, 0.2, 1) * (p.tur === 'duman' ? 1 + u * 1.6 : 1);
      c.save(); c.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; c.translate(p.x, p.y); c.rotate(p.a); c.scale(b, p.tur === 'konfeti' ? b * Math.cos(p.t * 9 + p.b * 9) : b); c.fillStyle = p.renk; SEKIL[p.tur](c); c.restore();
    }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const y of this.y) {
      const u = y.t / y.omur, b = Math.max(0.01, geriTep(sinirla(y.t * 5, 0, 1)));
      c.save(); c.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; c.translate(y.x, y.y - u * 44); c.scale(b, b); c.font = `700 ${y.b}px "National Park", system-ui, sans-serif`;
      c.lineWidth = y.b * 0.24; c.strokeStyle = 'rgba(35,27,51,.8)'; c.strokeText(y.m, 0, 0); c.fillStyle = y.renk; c.fillText(y.m, 0, 0); c.restore();
    }
  }
}
