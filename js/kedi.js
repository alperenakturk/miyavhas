// Silikon kedi: jöle gövde fiziği, yüz ifadeleri ve çizim.
// Yerel birimler: taban ortası (0,0), yukarısı eksi; kedi ~160 geniş, ~220 uzun.
import { Yay, sinirla, karis, aralik, renkKar, css, TAU, yumusak } from './araclar.js?v=7ddfc658';
import { takiCiz } from './aksesuar.js?v=7ddfc658';

const BEYAZ = [255, 255, 255], MUREKKEP = '#231b33', PATI = [247, 150, 172];

// ---------- silüet ----------
const SOL = [
  ['L', -54, -1], ['C', -74, -15, -82, -50, -80, -84], ['C', -78, -126, -69, -160, -58, -184],
  ['C', -55, -200, -52, -214, -46, -219], ['C', -40, -223, -33, -213, -27, -205], ['C', -22, -199, -16, -196, -8, -196], ['L', 0, -196],
];
function silueti(n) {
  const p = [[0, -1]];
  for (const s of SOL) {
    const [x0, y0] = p[p.length - 1];
    for (let i = 1; i <= 24; i++) {
      const t = i / 24, u = 1 - t;
      if (s[0] === 'L') p.push([karis(x0, s[1], t), karis(y0, s[2], t)]);
      else p.push([u ** 3 * x0 + 3 * u * u * t * s[1] + 3 * u * t * t * s[3] + t ** 3 * s[5], u ** 3 * y0 + 3 * u * u * t * s[2] + 3 * u * t * t * s[4] + t ** 3 * s[6]]);
    }
  }
  // eşit aralıklı yarım silüet, sonra aynala
  const L = [0];
  for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const yarim = []; let j = 0;
  for (let i = 0; i <= n / 2; i++) {
    const h = (L[L.length - 1] * i) / (n / 2);
    while (j < L.length - 2 && L[j + 1] < h) j++;
    const t = (h - L[j]) / (L[j + 1] - L[j] || 1);
    yarim.push([karis(p[j][0], p[j + 1][0], t), karis(p[j][1], p[j + 1][1], t)]);
  }
  return [...yarim, ...yarim.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
}
const N = 88;

// ---------- ifadeler ----------
// goz: hangi göz çizilir · agiz: açıklık · yuvarlak: "o" ağzı · kas: − kızgın, + üzgün
// kulak: − yatık, + dik · ters: ağız aşağı · cok: çökme · arka: sırtını döner
const IFADE = {
  normal: { goz: 'nokta' },
  mutlu: { goz: 'mutlu', yanak: 1, kulak: 0.1 },
  ask: { goz: 'kalp', yanak: 1.3, kulak: 0.15 },
  uykulu: { goz: 'uykulu', kulak: -0.25, cok: -0.03 },
  saskin: { goz: 'buyuk', agiz: 0.45, yuvarlak: 1, kulak: 0.3 },
  kizgin: { goz: 'bikkin', kas: -1, kulak: -0.75, ters: 1 },
  gidik: { goz: 'sikili', agiz: 0.9, yanak: 1.2, kulak: -0.2 },
  sersem: { goz: 'sersem', agiz: 0.3, yuvarlak: 0.6, kulak: -0.3 },
  yiyor: { goz: 'mutlu', yanak: 1.2, cigner: 1 },
  bikkin: { goz: 'bikkin', kulak: -0.2, ters: 0.5 },
  korku: { goz: 'buyuk', agiz: 0.8, kas: 1, kulak: -0.9, ters: 0.6 },
  odak: { goz: 'buyuk', kulak: 0.4, kas: -0.35 },
  uzgun: { goz: 'nokta', kas: 1, kulak: -0.5, ters: 0.8 },
  kus: { goz: 'bikkin', kas: -1, kulak: -0.6, ters: 1, arka: 1 },
};
const YAYLAR = ['isik', 'ez', 'egik', 'don', 'yon', 'bas', 'kulSol', 'kulSag', 'yuzX', 'yuzY', 'bastirma', 'agiz', 'yuvarlak', 'ters', 'yanak', 'kas', 'gozX', 'gozY'];

export class Kedi {
  constructor() {
    // yer ve hareket (x, zemin ekran pikseli; y yerden yükseklik, yerel birim)
    this.x = 0; this.zemin = 0; this.s = 1; this.y = 0; this.vy = 0; this.vx = 0; this.eskiX = 0; this.eskiHiz = 0;
    this.yercekimi = 2500; this.ucuyor = false; this.ziplaIste = null; this.onKon = null;
    // görünüş
    this.renk = [255, 184, 107]; this.ortam = [70, 62, 110]; this.giysi = { bas: 'yok', yuz: 'yok', boyun: 'yok' };
    this.desen = 'sade'; this.gozRenk = MUREKKEP; this.harf = '';
    this.ifade = 'uykulu'; this.goz = 'uykulu'; this.yeniGoz = null; this.kapak = 1; this.kapakYon = 0; this.kirpma = 2;
    // yaylar
    this.isik = new Yay(0.1, 60, 15);
    this.ez = new Yay(0, 300, 13); this.egik = new Yay(0, 130, 11); this.don = new Yay(0, 150, 12);
    this.yon = new Yay(0, 70, 14); this.bas = new Yay(0, 90, 15);
    this.kulSol = new Yay(0, 320, 15); this.kulSag = new Yay(0, 320, 15);
    this.yuzX = new Yay(0, 220, 15); this.yuzY = new Yay(0, 220, 15);
    this.bastirma = new Yay(0, 420, 24); this.basX = 0; this.basY = -100;
    this.agiz = new Yay(0, 420, 30); this.yuvarlak = new Yay(0, 200, 24); this.ters = new Yay(0, 120, 18);
    this.yanak = new Yay(0.6, 90, 14); this.kas = new Yay(0, 160, 18);
    this.gozX = new Yay(0, 260, 26); this.gozY = new Yay(0, 260, 26);
    this.sapkaA = new Yay(0, 120, 7); this.sapkaY = new Yay(0, 260, 12);
    // durum
    this.t = 0; this.uyuyor = true; this.konus = false; this.hece = 0; this.cigne = 0; this.mirr = 0; this.titreme = 0;
    this.kanat = 0; this.kanatT = 0; this.bakis = [0, 0]; this.bakT = 0; this.takip = false;
    // jöle noktaları: r = ev, o = kayma, w = hız, X/Y = son konum
    const s = silueti(N);
    this.rx = Float32Array.from(s, (p) => p[0]); this.ry = Float32Array.from(s, (p) => p[1]);
    for (const a of ['ox', 'oy', 'wx', 'wy', 'X', 'Y']) this[a] = new Float32Array(N);
    this.ka = Float32Array.from(s, ([x, y]) => (Math.abs(x) > 12 ? yumusak(sinirla((-y - 186) / 26, 0, 1)) : 0)); // kulak ağırlığı
    this.noktalar();
  }

  // ---------- dışarıdan verilen komutlar ----------
  yuz(ad) {
    this.ifade = ad;
    const g = IFADE[ad].goz;
    if (g === this.goz) this.yeniGoz = null;
    else if (g !== this.yeniGoz) { this.yeniGoz = g; this.kapakYon = -1; }
  }
  get yerde() { return this.y <= 0 && !this.ziplaIste && !this.ucuyor; }
  zipla(guc = 1, vx = 0) { if (this.yerde) this.ziplaIste = { t: 0.08, vy: 620 * guc, vx }; }
  yerel(px, py) { return [(px - this.x) / this.s, (py - this.zemin) / this.s + this.y]; }
  icinde(px, py, pay = 10) {
    const [x, y] = this.yerel(px, py);
    if (y > 6 + pay || y < -224 - pay) return false;
    const h = -y / 220, g = h < 0.4 ? 81 : karis(81, 46, (h - 0.4) / 0.6);
    return Math.abs(x) < g + pay;
  }
  seker(sn) { this.titreme = sn; }
  durt(px, py, guc = 1) {
    const [x, y] = this.yerel(px, py), ic = Math.abs(x) > 30 ? -Math.sign(x) : 0;
    for (let i = 0; i < N; i++) {
      const dx = this.X[i] - x, dy = this.Y[i] - y, d = Math.hypot(dx, dy) || 1;
      const yakin = Math.exp(-((d / 42) ** 2)), uzak = Math.exp(-((d / 110) ** 2));
      this.wx[i] += ((dx / d) * uzak * 130 + ic * yakin * 520) * guc;
      this.wy[i] += ((dy / d) * uzak * 90 + yakin * 160) * guc;
    }
    this.ez.v -= 2.1 * guc; this.egik.v -= (x / 80) * 3.2 * guc; this.yuzX.v -= (x / 80) * 120 * guc; this.yuzY.v += 60 * guc;
    this.sapkaY.v -= 160 * guc;
    if (y < -180) this[x < 0 ? 'kulSol' : 'kulSag'].v -= 16 * guc;
  }
  bastir(px, py, acik) {
    if (acik) [this.basX, this.basY] = this.yerel(px, py);
    this.bastirma.h = acik ? 1 : 0;
  }
  surukle(dx, dy) {
    const k = 1 / this.s;
    this.yuzX.v += dx * k * 26; this.yuzY.v += dy * k * 20; this.egik.v += dx * k * 0.11; this.ez.v -= dy * k * 0.03;
    for (let i = 0; i < N; i++) {
      const d = Math.hypot(this.X[i] - this.basX, this.Y[i] - this.basY), g = Math.exp(-((d / 60) ** 2));
      this.wx[i] += dx * k * g * 18; this.wy[i] += dy * k * g * 18;
    }
  }
  bak(px, py) { // göz ve kafa o noktaya döner
    const [x, y] = this.yerel(px, py), u = Math.hypot(x, y + 124) || 1, g = Math.min(1, u / 130);
    this.bakis = [(x / u) * g, ((y + 124) / u) * g];
    this.gozX.h = this.bakis[0] * 4.4; this.gozY.h = this.bakis[1] * 3.4; this.bakT = 1.6;
  }

  // ---------- fizik (sabit adım: 60 Hz ve 120 Hz ekranda aynı davranır) ----------
  guncelle(dt) {
    this.t += dt;
    const n = Math.max(1, Math.ceil(dt * 120));
    for (let i = 0; i < n; i++) this.adim(dt / n);
    this.noktalar();
  }
  adim(dt) {
    const F = IFADE[this.ifade];
    if (this.ziplaIste) { // önce çömelir, sonra fırlar
      this.ez.h = -0.16;
      if ((this.ziplaIste.t -= dt) <= 0) {
        this.vy = this.ziplaIste.vy; this.vx = this.ziplaIste.vx; this.y = 0.01; this.ez.v = 3.4; this.ziplaIste = null;
        this.kulSol.v += 5; this.kulSag.v += 5;
      }
    } else {
      const nefes = Math.sin(this.t * (this.uyuyor ? 1.5 : 2.3)) * (this.uyuyor ? 0.022 : 0.011);
      const hava = !this.ucuyor && this.y > 0 ? sinirla(Math.abs(this.vy) / 9000, 0, 0.07) : 0;
      this.ez.h = nefes + (F.cok || 0) + hava + this.mirr * Math.sin(this.t * 90) * 0.004 - this.bastirma.d * 0.05;
    }
    if (!this.ucuyor && this.y > 0) {
      this.vy -= this.yercekimi * dt; this.y += this.vy * dt; this.x += this.vx * dt;
      if (this.y <= 0) this.kon();
    }
    // yana hareketin ataleti: gövde, yüz ve şapka geride kalır
    const hizX = (this.x - this.eskiX) / dt / this.s, ivme = sinirla(hizX - this.eskiHiz, -260, 260);
    this.eskiX = this.x; this.eskiHiz = hizX;
    this.egik.v -= ivme * 0.006; this.sapkaA.v -= ivme * 0.016; this.yuzX.v -= ivme * 0.12;
    if (this.titreme > 0) { this.titreme -= dt; this.don.v += Math.sin(this.t * 75) * 2.6; this.egik.v += Math.cos(this.t * 62) * 0.8; }

    if ((this.bakT -= dt) < 0 && !this.takip) { this.bakT = 0; this.gozX.h = this.gozY.h = 0; this.bakis = [0, 0]; }
    this.yon.h = F.arka ? Math.PI : this.bakis[0] * 0.34;
    this.bas.h = F.arka ? 0 : this.bakis[1] * 6;
    this.kulSol.h = this.kulSag.h = F.kulak || 0;
    if (Math.random() < dt * (this.uyuyor ? 0.15 : 0.3)) this[Math.random() < 0.5 ? 'kulSol' : 'kulSag'].v -= aralik(6, 13); // kulak seğirmesi
    this.yanak.h = F.yanak ?? 0.6; this.kas.h = F.kas || 0; this.ters.h = F.ters || 0;
    this.yuvarlak.h = this.konus ? 0.25 : F.yuvarlak || 0;
    this.hece = Math.max(0, this.hece - dt * 7); this.cigne += dt * 15;
    this.agiz.h = F.cigner ? 0.35 + 0.35 * Math.sin(this.cigne) : this.konus ? this.hece : F.agiz || 0;

    for (const a of YAYLAR) this[a].adim(dt);
    this.ez.d = sinirla(this.ez.d, -0.42, 0.36); this.egik.d = sinirla(this.egik.d, -0.75, 0.75);
    this.sapkaA.h = -this.egik.v * 0.05; this.sapkaA.adim(dt); this.sapkaA.d = sinirla(this.sapkaA.d, -0.5, 0.5);
    this.sapkaY.adim(dt); if (this.sapkaY.d > 4) { this.sapkaY.d = 4; this.sapkaY.v *= -0.3; }
    this.kapakAdim(dt);
    this.joleAdim(dt);
  }
  kon() {
    const hiz = -this.vy;
    this.ez.v -= hiz * 0.0062; this.egik.v += (this.vx * 0.006) / this.s;
    this.y = 0; this.vy = 0; this.vx = 0;
    this.kulSol.v -= hiz * 0.012; this.kulSag.v -= hiz * 0.012; this.sapkaY.v += hiz * 0.16; this.yuzY.v += hiz * 0.25;
    for (let i = 0; i < N; i++) this.wx[i] += Math.sign(this.rx[i]) * hiz * 0.16 * Math.exp(-(((this.ry[i] + 40) / 50) ** 2));
    if (this.onKon) this.onKon(hiz);
  }
  kapakAdim(dt) { // ifade değişimi göz kırpmanın arkasına saklanır
    if (this.kapakYon) {
      this.kapak += this.kapakYon * dt * 13;
      if (this.kapak <= 0) { this.kapak = 0; if (this.yeniGoz) { this.goz = this.yeniGoz; this.yeniGoz = null; } this.kapakYon = 1; }
      if (this.kapak >= 1 && this.kapakYon > 0) { this.kapak = 1; this.kapakYon = 0; }
    } else if ((this.kirpma -= dt) < 0) { this.kapakYon = -1; this.kirpma = Math.random() < 0.2 ? 0.25 : aralik(1.8, 5.5); }
  }
  joleAdim(dt) { // her nokta eve dönmek ister ve komşusuna bağlıdır
    const { ox, oy, wx, wy, rx, ry } = this, b = this.bastirma.d;
    for (let i = 0; i < N; i++) {
      const a = (i + N - 1) % N, c = (i + 1) % N;
      let hx = 0, hy = 0;
      if (b > 0.01) {
        const dx = this.X[i] - ox[i] - this.basX, dy = this.Y[i] - oy[i] - this.basY, d = Math.hypot(dx, dy) || 1;
        const it = 9 * b * Math.exp(-((d / 95) ** 2)), gom = 17 * b * Math.exp(-((d / 30) ** 2));
        hx = (dx / d) * it - Math.sign(rx[i]) * gom; hy = (dy / d) * it * 0.6;
      }
      const sert = ry[i] > -14 ? 900 : 230;
      wx[i] += ((hx - ox[i]) * sert + (ox[a] + ox[c] - 2 * ox[i]) * 1500 - wx[i] * 11) * dt;
      wy[i] += ((hy - oy[i]) * sert + (oy[a] + oy[c] - 2 * oy[i]) * 1500 - wy[i] * 11) * dt;
    }
    for (let i = 0; i < N; i++) { ox[i] = sinirla(ox[i] + wx[i] * dt, -34, 34); oy[i] = sinirla(oy[i] + wy[i] * dt, -34, 34); }
  }
  // Ezilme + eğilme (hacim korunur: basılınca yana şişer)
  donustur(x, y) {
    const h = sinirla(-y / 214, 0, 1.1), e = this.ez.d;
    return [x * (1 - e * (0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, h * 0.95 + 0.05)))) + this.egik.d * h ** 1.6 * 62, y * (1 + e)];
  }
  noktalar() {
    for (let i = 0; i < N; i++) {
      let x = this.rx[i], y = this.ry[i];
      const k = this.ka[i];
      if (k) {
        const yan = Math.sign(x), a = (yan < 0 ? this.kulSol.d : this.kulSag.d) * k, cx = yan * 44, cy = -184;
        const r = a * yan * -0.5, dx = x - cx, dy = (y - cy) * (1 + a * 0.28);
        x = cx + dx * Math.cos(r) - dy * Math.sin(r); y = cy + dx * Math.sin(r) + dy * Math.cos(r);
      }
      const p = this.donustur(x, y);
      this.X[i] = p[0] + this.ox[i]; this.Y[i] = Math.min(0, p[1] + this.oy[i]);
    }
  }

  // ---------- çizim ----------
  yol(c) {
    const { X, Y } = this;
    c.beginPath(); c.moveTo((X[N - 1] + X[0]) / 2, (Y[N - 1] + Y[0]) / 2);
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; c.quadraticCurveTo(X[i], Y[i], (X[i] + X[j]) / 2, (Y[i] + Y[j]) / 2); }
    c.closePath();
  }
  // Yüzdeki noktayı silindir gibi döndürür → [x, y, yatay ölçek]; arkadaysa ölçek <= 0
  yuzde(x, y) {
    const R = 80, a = Math.asin(sinirla(x / R, -1, 1)) + this.yon.d;
    const p = this.donustur(Math.sin(a) * R, y + this.bas.d);
    return [p[0] + this.yuzX.d * 0.35, p[1] + this.yuzY.d * 0.3, Math.cos(a)];
  }
  // Takılar için ışığa göre karartılmış boya
  boya = (hex, parlak = 0) => {
    const n = parseInt(hex.slice(1), 16), r = [n >> 16, (n >> 8) & 255, n & 255], i = sinirla(this.isik.d, 0, 1);
    const l = renkKar(renkKar(this.ortam, BEYAZ, 0.25), renkKar(BEYAZ, this.renk, 0.28), 0.25 + i * 0.75);
    return css(r.map((v, j) => Math.min(255, (v * l[j]) / 255 + parlak)));
  };

  ciz(c) {
    const s = this.s;
    if (!this.ucuyor) { // gölge
      const uzak = sinirla(this.y / 260, 0, 1);
      c.save(); c.translate(this.x, this.zemin); c.scale(s, s);
      c.fillStyle = `rgba(12,6,28,${0.42 * (1 - uzak * 0.75)})`;
      c.beginPath(); c.ellipse(0, 1, 66 * (1 - uzak * 0.4) * (1 - this.ez.d * 0.4), 8 * (1 - uzak * 0.3), 0, 0, TAU); c.fill();
      c.restore();
    }
    c.save(); c.translate(this.x, this.zemin - this.y * s); c.scale(s, s); c.rotate(this.don.d * 0.12);
    if (this.kanat > 0.01) this.kanatCiz(c);
    this.govdeCiz(c);
    this.arkaCiz(c);
    this.yuzCiz(c);
    this.takilar(c);
    c.restore();
  }
  govdeCiz(c) {
    const i = sinirla(this.isik.d, 0, 1.2), R = this.renk, e = this.egik.d * 14;
    const los = renkKar(this.ortam, [196, 188, 226], 0.42);
    const ara = (a, b) => renkKar(los, renkKar(BEYAZ, R, a), sinirla(i * b, 0, 1));
    const kenar = renkKar(R, [60, 20, 70], 0.45);
    // Silikon: ampul altta, ışık içeriden yukarı doğru sönerek yayılır.
    this.yol(c);
    const g = c.createRadialGradient(e * 0.4, -62, 6, e, -92, 150);
    g.addColorStop(0, css(ara(0.12, 1.15))); g.addColorStop(0.28, css(ara(0.42, 1.05)));
    g.addColorStop(0.62, css(ara(0.6, 0.98))); g.addColorStop(1, css(renkKar(ara(0.78, 0.9), los, 0.14)));
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    for (const [w, a] of [[34, 0.026], [28, 0.03], [22, 0.035], [17, 0.04], [12, 0.045], [8, 0.05], [4, 0.07]]) { c.lineWidth = w; c.strokeStyle = css(kenar, a); this.yol(c); c.stroke(); } // malzeme kalınlığı
    const led = c.createRadialGradient(0, -6, 2, 0, -6, 62);
    led.addColorStop(0, css(BEYAZ, 0.8 * i)); led.addColorStop(0.5, css(renkKar(R, BEYAZ, 0.5), 0.3 * i)); led.addColorStop(1, css(R, 0));
    c.fillStyle = led; c.fillRect(-80, -70, 160, 70);
    this.desenCiz(c, kenar, i);
    // yumuşak parıltı
    const p = this.donustur(-34, -158);
    c.save(); c.translate(p[0] + this.yuzX.d * 0.2, p[1]); c.rotate(0.32); c.scale(0.62, 1.15);
    const pr = c.createRadialGradient(0, 0, 2, 0, 0, 34);
    pr.addColorStop(0, `rgba(255,255,255,${0.35 + i * 0.4})`); pr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = pr; c.fillRect(-36, -36, 72, 72); c.restore();
    const ks = this.donustur(63, -60);
    c.fillStyle = `rgba(255,255,255,${0.08 + i * 0.12})`; c.beginPath(); c.ellipse(ks[0], ks[1], 5, 30, 0.08, 0, TAU); c.fill();
    // kulak içleri
    const onde = Math.max(0, Math.cos(this.yon.d));
    for (const y of [-1, 1]) {
      const k = y < 0 ? this.kulSol.d : this.kulSag.d, q = this.donustur(y * 45 + y * Math.sin(k * 0.5) * 14, -198 + (k < 0 ? -k * 7 : 0));
      c.fillStyle = css(PATI, 0.5 * onde); c.beginPath(); c.ellipse(q[0] + this.yon.d * 4 * onde, q[1], 5.2, Math.max(2, 10 * (1 + k * 0.25)), y * (0.2 - k * 0.5), 0, TAU); c.fill();
    }
    if (this.bastirma.d > 0.02) { // parmağın altındaki çukur
      const b = sinirla(this.bastirma.d, 0, 1), ck = c.createRadialGradient(this.basX, this.basY, 3, this.basX, this.basY, 34);
      ck.addColorStop(0, css(kenar, 0.3 * b)); ck.addColorStop(0.55, css(kenar, 0.1 * b));
      ck.addColorStop(0.8, `rgba(255,255,255,${0.3 * b})`); ck.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = ck; c.fillRect(this.basX - 36, this.basY - 36, 72, 72);
    }
    c.restore();
    // plastik taban
    const tb = 1 - this.ez.d * 0.25;
    c.fillStyle = css(renkKar(los, renkKar(BEYAZ, R, 0.12), sinirla(i, 0, 1) * 0.9));
    c.beginPath(); c.roundRect(-57 * tb, -8, 114 * tb, 9.5, 4.8); c.fill();
    c.fillStyle = css(kenar, 0.18); c.fillRect(-52 * tb, -1.5, 104 * tb, 1.6);
  }
  // Kürk deseni: silikonun içindeki boya. Gövdeyle birlikte ezilir, kedi dönünce onunla döner.
  desenCiz(c, kenar, i) {
    if (this.desen === 'sade') return;
    const koyu = css(renkKar(kenar, [92, 52, 40], 0.55), 0.34 + i * 0.1), sicak = css(renkKar(kenar, [226, 120, 48], 0.7), 0.5);
    const leke = (x, y, a, b, d, renk) => { const [px, py, k] = this.yuzde(x, y); if (k <= 0.08) return; c.fillStyle = renk; c.beginPath(); c.ellipse(px, py, a * Math.max(0.35, k), b, d, 0, TAU); c.fill(); };
    const serit = (n, w) => { const l = n.map(([x, y]) => this.yuzde(x, y)); if (l.every((p) => p[2] <= 0.02)) return; c.strokeStyle = koyu; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(l[0][0], l[0][1]); c.quadraticCurveTo(l[1][0], l[1][1], l[2][0], l[2][1]); c.stroke(); };
    if (this.desen === 'cizgi') {
      serit([[0, -190], [0, -178], [0, -160]], 7); for (const y of [-1, 1]) { serit([[y * 15, -188], [y * 16, -176], [y * 13, -163]], 6); for (const [h, u] of [[-96, 50], [-74, 46], [-52, 48], [-30, 54]]) serit([[y * 79, h - 7], [y * 66, h - 3], [y * u, h + 2]], 7.5); }
    } else if (this.desen === 'leke') {
      leke(31, -134, 25, 27, 0.2, koyu); leke(-62, -62, 24, 30, 0.3, koyu); leke(40, -30, 21, 16, -0.3, koyu); leke(-40, -200, 20, 17, 0, koyu);
    } else if (this.desen === 'ucrenk') {
      leke(-42, -186, 35, 34, 0.35, sicak); leke(44, -190, 32, 32, -0.35, koyu); leke(64, -72, 27, 33, -0.2, sicak); leke(-58, -40, 28, 30, 0.25, koyu);
    } else for (const [x, y, b] of [[-52, -119, 2.4], [-44, -122, 2], [-36, -118, 2.2], [52, -119, 2.4], [44, -122, 2], [36, -118, 2.2], [-8, -172, 2.4], [6, -178, 2], [15, -169, 2.2], [-58, -70, 3], [-44, -56, 2.4], [60, -62, 3], [46, -80, 2.4], [28, -44, 2.6], [-26, -38, 2.6]]) leke(x, y, b, b, 0, css(renkKar(kenar, [92, 52, 40], 0.6), 0.7));
  }
  // Sırtı: lambanın düğmesi ve şarj girişi (kuyruk yok; bu konuyu konuşmak istemiyor)
  arkaCiz(c) {
    const d = this.yuzde(0, -34), k = -d[2];
    if (k <= 0.05) return;
    c.globalAlpha = sinirla(k * 1.4, 0, 1);
    c.fillStyle = 'rgba(60,40,80,.28)'; c.beginPath(); c.ellipse(d[0], d[1], 12 * k, 6.5, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(d[0] + 4 * k, d[1], 5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(40,25,60,.5)'; c.beginPath(); c.ellipse(d[0], d[1] + 15, 5 * k, 2, 0, 0, TAU); c.fill();
    c.globalAlpha = 1;
  }
  yuzCiz(c) {
    if (Math.cos(this.yon.d) < -0.2) return;
    c.lineCap = c.lineJoin = 'round';
    for (const y of [-1, 1]) { // yanaklar
      const [x, yy, k] = this.yuzde(y * 43, -108);
      if (k <= 0.05) continue;
      c.fillStyle = css(PATI, sinirla(0.32 + this.yanak.d * 0.4, 0, 0.95));
      c.beginPath(); c.ellipse(x, yy, Math.max(1, 8 + this.yanak.d * 1.8) * k, Math.max(1, 3.6 + this.yanak.d), 0, 0, TAU); c.fill();
    }
    for (const y of [-1, 1]) { // gözler + kaşlar
      const [x, yy, k] = this.yuzde(y * 27, -124);
      if (k <= 0.05) continue;
      c.save(); c.translate(x, yy); c.scale(k, 1);
      if (Math.abs(this.kas.d) > 0.05) {
        const e = this.kas.d * 3.4 * y;
        c.strokeStyle = MUREKKEP; c.lineWidth = 2.8; c.globalAlpha = sinirla(Math.abs(this.kas.d) * 1.6, 0, 1);
        c.beginPath(); c.moveTo(-7, -13.5 - e); c.lineTo(7, -13.5 + e); c.stroke(); c.globalAlpha = 1;
      }
      this.gozCiz(c, y, this.kapak);
      c.restore();
    }
    this.agizCiz(c);
  }
  gozCiz(c, yan, ac) {
    const gx = this.gozX.d, gy = this.gozY.d;
    c.fillStyle = MUREKKEP; c.strokeStyle = MUREKKEP; c.lineWidth = 3.3;
    const top = (r, ust = 1) => {
      c.save(); c.translate(gx, gy); c.scale(1, Math.max(0.1, ac * ust)); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      if (this.gozRenk !== MUREKKEP) { c.fillStyle = this.gozRenk; c.beginPath(); c.arc(0, 0, r * 0.84, 0, TAU); c.fill(); c.fillStyle = MUREKKEP; c.beginPath(); c.ellipse(0, 0, r * 0.4, r * 0.56, 0, 0, TAU); c.fill(); }
      if (ac * ust > 0.35) {
        c.fillStyle = '#fff'; c.beginPath(); c.arc(r * 0.32, -r * 0.36, r * 0.32, 0, TAU); c.fill();
        c.beginPath(); c.arc(-r * 0.34, r * 0.36, r * 0.15, 0, TAU); c.fill();
      }
      c.restore();
    };
    const egri = (y0, y1) => { c.save(); c.scale(1, karis(0.15, 1, ac)); c.beginPath(); c.moveTo(-7.5, y0); c.quadraticCurveTo(0, y1, 7.5, y0); c.stroke(); c.restore(); };
    switch (this.goz) {
      case 'nokta': top(6); break;
      case 'buyuk': top(8.8); break;
      case 'bikkin':
        top(6.4, 0.75); c.lineWidth = 3; c.beginPath(); c.moveTo(-8 + gx * 0.4, -3.6 + gy * 0.5); c.lineTo(8 + gx * 0.4, -3.6 + gy * 0.5); c.stroke(); break;
      case 'mutlu': egri(2.5, -8.5); break;
      case 'uykulu': egri(-1, 7); break;
      case 'sikili': c.scale(-yan, karis(0.2, 1, ac)); c.beginPath(); c.moveTo(-6, -6.5); c.lineTo(6, 0); c.lineTo(-6, 6.5); c.stroke(); break;
      case 'sersem':
        c.rotate(this.t * 6 * yan); c.scale(Math.max(0.01, ac), Math.max(0.01, ac)); c.lineWidth = 2.2; c.beginPath();
        for (let a = 0; a < 15; a += 0.4) c.lineTo(Math.cos(a) * a * 0.6, Math.sin(a) * a * 0.6);
        c.stroke(); break;
      case 'kalp': {
        const b = Math.max(0.01, ac * (1.75 + Math.sin(this.t * 9) * 0.15));
        c.scale(b, b); c.fillStyle = '#ff3f6c'; c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-8, -1, -5.5, -7, 0, -3.2); c.bezierCurveTo(5.5, -7, 8, -1, 0, 5); c.fill();
        c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(-2.4, -2.6, 0.9, 0, TAU); c.fill(); break;
      }
    }
  }
  agizCiz(c) {
    const [x, y, k] = this.yuzde(0, -111);
    if (k <= 0.1) return;
    const a = sinirla(this.agiz.d, 0, 1.1), yv = sinirla(this.yuvarlak.d, 0, 1), t = this.ters.d;
    c.save(); c.translate(x, y); c.scale(k, 1);
    if (a > 0.06) {
      const w = karis(10.5, 4.6, yv), h = a * karis(13, 8, yv);
      c.fillStyle = '#4a1f38'; c.beginPath(); c.moveTo(-w, 0.5); c.quadraticCurveTo(0, karis(3, -h * 1.1, yv), w, 0.5);
      c.bezierCurveTo(w, h * 0.9, w * 0.5, h + 1, 0, h + 1); c.bezierCurveTo(-w * 0.5, h + 1, -w, h * 0.9, -w, 0.5); c.fill();
      if (h > 4) { c.save(); c.clip(); c.fillStyle = '#ff8aa5'; c.beginPath(); c.ellipse(0, h + 1.5, w * 0.62, h * 0.48, 0, 0, TAU); c.fill(); c.restore(); }
    }
    c.globalAlpha = 1 - yv * sinirla(a * 3, 0, 1);
    c.strokeStyle = MUREKKEP; c.lineWidth = 2.9; c.beginPath();
    const d = 6.4 * (1 - t * 1.75);
    c.moveTo(-11, t * 3); c.quadraticCurveTo(-5.5, d + t * 3, 0, t * 2); c.quadraticCurveTo(5.5, d + t * 3, 11, t * 3); c.stroke();
    c.restore();
  }
  kanatCiz(c) {
    const p = this.donustur(0, -108), hizli = this.kanatT > 0, vur = Math.sin(this.t * (hizli ? 34 : 8)) * (hizli ? 0.6 : 0.2);
    for (const y of [-1, 1]) {
      c.save(); c.translate(p[0] + y * 66, p[1]); c.scale(y * this.kanat, this.kanat); c.rotate(-0.35 - vur);
      c.fillStyle = this.boya('#ffffff'); c.strokeStyle = 'rgba(80,60,130,.22)'; c.lineWidth = 2;
      for (const [r, u] of [[0.42, 54], [0.12, 66], [-0.2, 72]]) { c.save(); c.rotate(r); c.beginPath(); c.ellipse(u * 0.5, 0, u * 0.62, 13, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
      c.restore();
    }
  }
  takilar(c) {
    const { bas, yuz, boyun } = this.giysi, yon = this.yon.d, onde = Math.cos(yon), b = this.boya, t = this.t, sal = this.sapkaA.d;
    if (boyun !== 'yok') {
      const p = this.yuzde(0, -84), q = this.donustur(0, -84);
      c.save(); c.translate(q[0], p[1]); takiCiz(c, boyun, { b, t, sal, onde, kx: p[0] - q[0], harf: this.harf }); c.restore();
    }
    if (yuz !== 'yok' && onde > 0.05) {
      const p = this.yuzde(0, -124);
      c.save(); c.translate(p[0], p[1]); c.rotate(this.egik.d * 0.12); c.scale(karis(1, onde, 0.8), 1); takiCiz(c, yuz, { b, t, sal, onde }); c.restore();
    }
    if (bas !== 'yok') {
      const p = this.donustur(0, -194), m = N / 2;
      c.save(); c.translate(p[0] + this.ox[m], p[1] + this.oy[m] + Math.min(3, this.sapkaY.d * 0.35)); c.rotate(this.egik.d * 0.42 + sal * 0.35);
      takiCiz(c, bas, { b, t, sal, onde, yon, isik: this.isik.d }); c.restore();
    }
  }
}
