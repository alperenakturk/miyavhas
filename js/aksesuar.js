// Takılar. Her biri kendi bağlama noktasında (kafa üstü / göz hizası / boyun) (0,0)'a göre çizilir.
// b(hex) = ışığa göre karartılmış renk · sal = sallanma açısı · onde = yüz öne dönükse 1 · kx = boynun öndeki orta noktası
import { TAU } from './araclar.js?v=7ddfc658';

const dolu = (c, r) => { c.fillStyle = r; c.fill(); };
const daire = (c, x, y, r, renk) => { c.beginPath(); c.arc(x, y, r, 0, TAU); dolu(c, renk); };
const oval = (c, x, y, a, b, renk, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); dolu(c, renk); };
const kutu = (c, x, y, w, h, r, renk) => { c.beginPath(); c.roundRect(x, y, w, h, r); dolu(c, renk); };
const onbellek = new Map();
const P = (d) => { let p = onbellek.get(d); if (!p) onbellek.set(d, (p = new Path2D(d))); return p; };
const yol = (c, d, renk) => { c.fillStyle = renk; c.fill(P(d)); };
const cizgiP = (c, p, renk, w) => { c.strokeStyle = renk; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); };
const cizgi = (c, d, renk, w) => cizgiP(c, P(d), renk, w);
const hareketli = (c, d, renk, w) => cizgiP(c, new Path2D(d), renk, w); // her karede değişen yollar önbelleğe girmez

const CAM = 'M11 -10 Q28 -14 44 -9 Q46 10 30 13 Q12 13 11 -10 Z';
const CAM2 = `${CAM} M-11 -10 Q-28 -14 -44 -9 Q-46 10 -30 13 Q-12 13 -11 -10 Z`;
const KALP = 'M0 15 C-24 1 -19 -17 -7 -15 C-2 -14 0 -10 0 -8 C0 -10 2 -14 7 -15 C19 -17 24 1 0 15 Z';
const KULAH = 'M-23 4 L0 -62 L23 4 Q0 12 -23 4 Z';
const KRAVAT = 'M-6 6 L-13 46 L0 60 L13 46 L6 6 Z';

const TAKI = {
  // ---------- baş ----------
  bere(c, { b, sal }) {
    yol(c, 'M-40 -2 C-36 -36 -6 -56 26 -48 C44 -43 50 -28 48 -18 C36 -30 32 -18 40 -2 Z', b('#d9293f'));
    yol(c, 'M-28 -20 C-18 -40 2 -50 22 -46 C6 -40 -8 -28 -12 -8 L-32 -6 Z', b('#f04a58'));
    c.save(); c.translate(47, -20); c.rotate(sal * 2.4); daire(c, 1, 8, 9, b('#ffffff')); daire(c, -2, 5, 5, b('#fff8f2', 20)); c.restore();
    kutu(c, -46, -9, 92, 16, 8, b('#fbf7f4'));
    for (let i = -38; i < 44; i += 12) oval(c, i, 2, 5, 3.4, b('#ebe4ec'));
  },
  parti(c, { b, sal, t }) {
    c.rotate(-0.16); yol(c, KULAH, b('#3fb7e8'));
    c.save(); c.clip(P(KULAH));
    cizgi(c, 'M-26 -1 Q0 7 26 -9', b('#ff5fa8'), 6); cizgi(c, 'M-26 -21 Q0 -13 26 -29', b('#ffd84d'), 6); cizgi(c, 'M-26 -39 Q0 -31 26 -47', b('#ff5fa8'), 6);
    yol(c, 'M6 -50 L24 6 L12 8 Z', 'rgba(20,20,70,.14)'); c.restore();
    c.translate(0, -62); c.rotate(sal * 2 + Math.sin(t * 2) * 0.05);
    for (let i = 0; i < 9; i++) { c.rotate(TAU / 9); cizgi(c, 'M0 0 L0 -11', b(i % 2 ? '#ffd84d' : '#ffffff'), 3.4); }
  },
  tac(c, { b, t }) {
    yol(c, 'M-34 4 L-38 -30 L-20 -14 L0 -40 L20 -14 L38 -30 L34 4 Q0 13 -34 4 Z', b('#f5b62a'));
    yol(c, 'M-34 4 L-38 -30 L-20 -14 L0 -40 L0 8 Q-18 8 -34 4 Z', b('#ffd75a')); cizgi(c, 'M-34 -3 Q0 6 34 -3', b('#d48c0c'), 3);
    for (const [x, y, r] of [[-38, -31, '#ff5470'], [0, -41, '#5cc8ff'], [38, -31, '#63e08a']]) { daire(c, x, y, 4.6, b(r)); daire(c, x - 1.4, y - 1.5, 1.4, '#fff'); }
    const p = (t * 0.45) % 3;
    if (p < 1) { c.globalAlpha = Math.sin(p * Math.PI); c.translate(p * 30, 0); cizgi(c, 'M-16 -18 l0 9 M-20.5 -13.5 l9 0', '#fff', 2); }
  },
  fiyonk(c, { b, sal }) {
    c.translate(36, -8); c.rotate(0.25 + sal);
    yol(c, 'M-2 4 L-12 26 L-3 22 L2 28 L5 5 Z', b('#d63b72'));
    yol(c, 'M0 0 C-12 -20 -32 -18 -31 -2 C-31 13 -12 14 0 0 Z M0 0 C12 -20 32 -18 31 -2 C31 13 12 14 0 0 Z', b('#ff5c93'));
    yol(c, 'M-4 0 C-12 -9 -22 -9 -22 -2 C-21 6 -12 6 -4 0 Z M4 0 C12 -9 22 -9 22 -2 C21 6 12 6 4 0 Z', b('#e23f78')); oval(c, 0, 0, 7, 8, b('#ff8bb3'));
  },
  simit(c, { b, sal }) {
    c.translate(-6, -16); c.rotate(-0.12 + sal);
    const halka = (renk, w, a = 0, z = TAU, y = 0) => { c.beginPath(); c.ellipse(0, y, 31, 20, 0, a, z); c.strokeStyle = renk; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
    halka(b('#8f4a17'), 16); halka(b('#c9772b'), 12); halka(b('#eaa050'), 4, Math.PI * 1.05, Math.PI * 1.75, -3);
    for (let i = 0; i < 40; i++) { const a = i * 2.4, k = 1 + Math.sin(i * 5.3) * 0.15; oval(c, Math.cos(a) * 31 * k, Math.sin(a) * 20 * k, 2, 1.2, b('#fdeec8'), a * 3); }
  },
  mantar(c, { b }) {
    yol(c, 'M-14 4 C-12 -8 -14 -14 -16 -20 L16 -20 C14 -14 12 -8 14 4 Q0 9 -14 4 Z', b('#f7ecd8')); oval(c, 0, -20, 24, 5, b('#d9c7a8'));
    yol(c, 'M-40 -20 C-42 -50 -18 -62 0 -62 C18 -62 42 -50 40 -20 Q0 -10 -40 -20 Z', b('#d93a3a')); yol(c, 'M-36 -28 C-34 -50 -14 -58 4 -59 C-14 -50 -22 -40 -24 -22 Z', b('#f2605a'));
    for (const [x, y, r] of [[-20, -34, 6], [4, -47, 7.5], [24, -32, 5.5], [2, -25, 4]]) oval(c, x, y, r, r * 0.85, b('#fff6ea'));
  },
  kulaklik(c, { b, yon, onde }) {
    cizgi(c, 'M-64 52 C-66 -2 -36 -26 0 -26 C36 -26 66 -2 64 52', b('#2c2746'), 9); cizgi(c, 'M-54 20 C-50 -8 -28 -23 0 -23', b('#5b5390'), 3);
    for (const y of [-1, 1]) { const x = y * 67 + yon * 5 * onde; oval(c, x, 58, 11, 19, b('#2c2746')); oval(c, x + y * 2, 58, 7, 14, b('#ff6f91')); }
  },
  balikci(c, { b, sal, t }) {
    c.translate(0, -15); c.rotate(-0.1 + sal * 1.2);
    c.save(); c.translate(30, 0); c.rotate(Math.sin(t * 2.2) * 0.24); yol(c, 'M-4 0 C8 -18 20 -20 24 -16 C18 -6 18 6 24 16 C18 20 8 16 -4 0 Z', b('#3f8fd0')); c.restore();
    yol(c, 'M-10 -14 C-2 -32 14 -30 16 -11 Z', b('#3f8fd0')); yol(c, 'M-42 0 C-34 -22 6 -26 32 0 C6 24 -34 20 -42 0 Z', b('#58b0ea')); yol(c, 'M-40 3 C-30 18 6 20 30 1 C4 10 -20 12 -40 3 Z', b('#d9f0ff'));
    cizgi(c, 'M-18 -11 Q-12 0 -18 11', b('#3f8fd0'), 2.4); cizgi(c, 'M-32 -8 l7 7 M-25 -8 l-7 7', '#231b33', 2.4);
  },
  cam(c, { b, sal, t }) {
    c.rotate(sal * 0.6); kutu(c, -7, -8, 14, 14, 3, b('#7a4a2a'));
    yol(c, 'M0 -30 L34 -4 Q0 4 -34 -4 Z', b('#1f8a55')); yol(c, 'M0 -30 L-34 -4 Q-17 1 -7 0 Z', b('#2fae6c'));
    yol(c, 'M0 -46 L27 -22 Q0 -14 -27 -22 Z', b('#1f8a55')); yol(c, 'M0 -46 L-27 -22 Q-14 -17 -5 -18 Z', b('#2fae6c'));
    yol(c, 'M0 -62 L19 -38 Q0 -30 -19 -38 Z', b('#1f8a55')); yol(c, 'M0 -62 L-19 -38 Q-10 -33 -4 -34 Z', b('#2fae6c'));
    [[-18, -6], [4, -10], [20, -7], [-9, -26], [12, -24], [0, -40]].forEach(([x, y], i) => {
      const r = ['#ff5470', '#ffd84d', '#5cc8ff'][i % 3], p = Math.sin(t * 4 + i * 2);
      c.globalAlpha = 0.25 + 0.2 * p; daire(c, x, y, 7, r); c.globalAlpha = 1; daire(c, x, y, 3.2, p > -0.2 ? r : b(r));
    });
    c.translate(0, -61); c.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 4 : 9; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    dolu(c, '#ffe066');
  },
  sihirbaz(c, { b, sal, t }) {
    yol(c, 'M-27 2 C-22 -26 -10 -50 6 -70 C10 -78 26 -74 30 -64 C20 -66 16 -58 18 -44 C20 -24 24 -10 27 2 Z', b('#4a3aa8')); yol(c, 'M-27 2 C-22 -26 -10 -50 6 -70 C0 -50 -8 -24 -8 4 Z', b('#6a57d6'));
    oval(c, 0, 2, 50, 10, b('#4a3aa8')); oval(c, 0, -1, 46, 7, b('#5d4bc4')); yol(c, 'M-27 1 L-24 -9 Q0 -1 25 -9 L27 1 Q0 10 -27 1 Z', b('#f5b62a'));
    [['M-10 -28 h8 M-6 -32 v8', 0], ['M5 -42 h6 M8 -45 v6', 2], ['M6.6 -18 h6.8 M10 -21.4 v6.8', 4]].forEach(([d, f]) => { c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 3 + f); cizgi(c, d, '#ffe79a', 2); });
    c.globalAlpha = 1; c.translate(30, -64); c.rotate(sal * 3); daire(c, 0, 5, 4.5, b('#f5b62a'));
  },
  boynuz(c, { b }) {
    for (const y of [-1, 1]) { c.save(); c.scale(y, 1); yol(c, 'M10 2 C10 -14 18 -26 32 -32 C28 -20 28 -10 27 -1 Z', b('#c9243c')); yol(c, 'M13 0 C14 -12 20 -22 30 -29 C23 -18 20 -10 19 0 Z', b('#f0566a')); c.restore(); }
  },
  hale(c, { t }) {
    const y = -34 + Math.sin(t * 2) * 3;
    for (const [w, r] of [[16, 'rgba(255,224,120,.2)'], [10, 'rgba(255,224,120,.3)'], [5, '#fff0b0']]) { c.lineWidth = w; c.strokeStyle = r; c.beginPath(); c.ellipse(0, y, 34, 10, 0, 0, TAU); c.stroke(); }
  },
  kasik(c, { b, sal }) {
    c.rotate(0.18 + sal * 1.5); kutu(c, -4, -44, 8, 46, 4, b('#b8bfd2')); oval(c, 0, -58, 15, 20, b('#c9d0e0')); oval(c, 1, -56, 11, 15.5, b('#9aa3ba')); oval(c, -6, -67, 2.5, 5, '#fff', 0.4);
    daire(c, -5, -58, 1.9, '#231b33'); daire(c, 5, -58, 1.9, '#231b33'); cizgi(c, 'M-4 -50 Q0 -53.5 4 -50', '#231b33', 1.8);
  },

  // ---------- yüz ----------
  gozluk(c, { t }) {
    cizgi(c, 'M-48 -6 L-42 -4 M48 -6 L42 -4 M-12 -2 Q0 -9 12 -2', '#17131f', 4); yol(c, CAM2, '#17131f');
    c.save(); c.clip(P(CAM2)); cizgi(c, 'M-38 -5 l8 -2 M17 -5 l8 -2', 'rgba(255,255,255,.75)', 2.6);
    c.translate(-60 + ((t * 0.3) % 2) * 65, 0); cizgi(c, 'M0 16 l12 -34', 'rgba(255,255,255,.28)', 6); c.restore();
  },
  biyik(c, { b }) {
    c.translate(0, 11);
    for (const y of [-1, 1]) { c.save(); c.scale(y, 1); yol(c, 'M0 0 C6 -8 18 -6 24 1 C29 6 36 4 38 -3 C42 8 32 16 22 12 C12 9 4 9 0 3 Z', b('#4a2c1c')); c.restore(); }
  },
  kalpgoz(c, { b }) {
    cizgi(c, 'M-10 -3 Q0 -8 10 -3 M-45 -5 l6 0 M45 -5 l-6 0', b('#e02858'), 4);
    for (const y of [-1, 1]) { c.save(); c.translate(y * 27, 0); yol(c, KALP, 'rgba(255,60,110,.78)'); cizgi(c, KALP, b('#e02858'), 2.8); cizgi(c, 'M-10 -7 q2 -4 6 -3', 'rgba(255,255,255,.85)', 2.4); c.restore(); }
  },
  monokl(c, { b, t }) {
    c.beginPath(); c.arc(27, 0, 15, 0, TAU); dolu(c, 'rgba(210,235,255,.22)'); c.strokeStyle = b('#e8b33c'); c.lineWidth = 3.4; c.stroke(); cizgi(c, 'M20 -7 q4 -4 9 -3', 'rgba(255,255,255,.8)', 2);
    const s = Math.sin(t * 1.6) * 3; hareketli(c, `M40 8 Q${50 + s} 34 ${42 + s} 58`, b('#e8b33c'), 1.6);
  },

  // ---------- boyun ----------
  papyon(c, { b, kx, onde, sal }) {
    if (onde < 0.1) return;
    c.translate(kx, 2); c.scale(onde, 1); c.rotate(sal * 0.4);
    yol(c, 'M0 0 L-25 -14 Q-29 0 -25 14 Z M0 0 L25 -14 Q29 0 25 14 Z', b('#7b2ff2')); yol(c, 'M0 0 L-25 2 L-25 14 Z M0 0 L25 2 L25 14 Z', b('#5a1ec0'));
    for (const [x, y] of [[-18, -6], [-17, 6], [18, -6], [17, 6]]) daire(c, x, y, 1.8, b('#ffffff'));
    kutu(c, -6, -7, 12, 14, 5, b('#9b5cff'));
  },
  atki(c, { b, kx, onde, sal }) {
    yol(c, 'M-79 -9 Q0 13 79 -9 L80 8 Q0 32 -80 8 Z', b('#1f9a8a')); cizgi(c, 'M-78 0 Q0 22 78 0', b('#f7efe0'), 4);
    if (onde <= 0) return;
    c.translate(kx + 30 * onde, 14); c.rotate(sal * 1.4 - 0.08);
    for (let i = -8; i <= 8; i += 5.3) kutu(c, i - 1.5, 40, 3, 12, 1.5, b('#1f9a8a'));
    kutu(c, -11, -8, 22, 52, 5, b('#25ad9b')); kutu(c, -11, 18, 22, 5, 0, b('#f7efe0')); kutu(c, -11, 29, 22, 5, 0, b('#f7efe0'));
  },
  can(c, { b, kx, onde, sal }) {
    yol(c, 'M-79 -6 Q0 14 79 -6 L80 3 Q0 25 -80 3 Z', b('#e2384f'));
    if (onde <= 0) return;
    c.translate(kx, 16); c.rotate(sal * 2.5); daire(c, 0, 6, 11, b('#f5b62a')); daire(c, -3, 2, 4, b('#ffe08a')); cizgi(c, 'M-10 7 H10', b('#b97a08'), 2.4); daire(c, 0, 11, 2.4, b('#6b4200'));
  },
  isimlik(c, { b, kx, onde, sal, harf }) { // sahibinin baş harfi
    yol(c, 'M-79 -6 Q0 14 79 -6 L80 3 Q0 25 -80 3 Z', b('#2b7fc4'));
    if (onde <= 0) return;
    c.translate(kx, 15); c.scale(Math.max(0.2, onde), 1); c.rotate(sal * 1.8); daire(c, 0, 13, 16, b('#d9982a')); daire(c, 0, 13, 13.4, b('#ffd46b')); daire(c, 0, -3, 3.4, b('#d9982a'));
    c.fillStyle = b('#5a3200'); c.font = '700 20px "National Park", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(harf || '♥', 0, 14);
  },
  kravat(c, { b, kx, onde, sal }) {
    if (onde < 0.1) return;
    c.translate(kx, 2); c.scale(onde, 1); c.rotate(sal * 0.9); yol(c, KRAVAT, b('#26407a'));
    c.save(); c.clip(P(KRAVAT)); cizgi(c, 'M-16 18 L16 2 M-16 31 L16 15 M-16 44 L16 28 M-16 57 L16 41 M-16 70 L16 54', b('#e8b33c'), 3); c.restore();
    yol(c, 'M-9 -7 L9 -7 L6 8 L-6 8 Z', b('#33549c'));
  },
};

export function takiCiz(c, id, o) { if (TAKI[id]) { c.save(); TAKI[id](c, o); c.restore(); } }
