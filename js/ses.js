// Ses motoru: konuşma (ses/*.mp3 varsa o, yoksa "kedi dili"), efektler ve müzik kutusu.
// Tüm sesler Web Audio ile çalınır: iOS'ta ilk dokunuşta açılır, sonra gecikmesiz çalar.
import { aralik, sec, sinirla } from './araclar.js?v=7ddfc658';

// Kedi dili: her ünlü için iki tını frekansı (formant)
const UNLU = { a: [850, 1450], e: [620, 2050], ı: [440, 1500], i: [340, 2600], o: [520, 980], ö: [460, 1650], u: [380, 860], ü: [330, 2050], â: [850, 1600], î: [340, 2600], ō: [520, 980] };
// Odaların müzik kutusu dizileri (yarım ton, 0 = La)
const DIZI = { oda: [0, 3, 5, 7, 10], yildiz: [0, 2, 7, 9, 14], kar: [0, 4, 7, 11, 14], disko: [0, 3, 5, 6, 10], bulut: [0, 2, 4, 7, 9], mutfak: [0, 2, 4, 7, 9], tokyo: [0, 1, 5, 7, 8], deniz: [0, 2, 3, 7, 10] };

export const Ses = (() => {
  let ctx = null, ana = null, sfx = null, muzikG = null, yanki = null, gurultu = null, konusG = null, olcer = null, olcum = null;
  let konusma = null, konusNo = 0, mirr = null, mirrNo = 0, sonHece = 0;
  const ayar = { ses: true, muzik: true };
  const tampon = new Map();

  function ac() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    if (!ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
      ctx = new C();
      const k = ctx.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.connect(ctx.destination);
      ana = ctx.createGain(); ana.connect(k); sfx = ana;
      muzikG = ctx.createGain(); muzikG.gain.value = 0; muzikG.connect(k);
      yanki = ctx.createDelay(1); yanki.delayTime.value = 0.36; const g = ctx.createGain(); g.gain.value = 0.34; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800;
      yanki.connect(f).connect(g).connect(yanki); g.connect(muzikG);
      konusG = ctx.createGain(); konusG.connect(ana); olcer = ctx.createAnalyser(); olcer.fftSize = 512; olcum = new Uint8Array(olcer.fftSize); konusG.connect(olcer); // ağız, sesin o anki gücüyle oynar
      ayarla(ayar);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ana); s.start(0);
  }
  const devam = () => { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); };
  const uyu = () => { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); };
  function ayarla(a) {
    Object.assign(ayar, a);
    if (!ctx) return;
    ana.gain.setTargetAtTime(ayar.ses ? 1 : 0, ctx.currentTime, 0.03);
    muzikG.gain.setTargetAtTime(ayar.muzik ? 0.5 : 0, ctx.currentTime, 0.4);
  }

  // ---------- dosyalar ----------
  // `ham`: inmiş mp3'ler (küçük, hepsi durur) · `tampon`: çözülmüş sesler (büyük; yalnızca son kullanılanlar durur, telefonun belleği dolmasın).
  const ham = new Map(), COZULMUS = 24;
  function indir(ad) {
    if (!ham.has(ad)) ham.set(ad, fetch(`ses/${ad}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null).then((ab) => { if (!ab) ham.delete(ad); return ab; })); // inmediyse sonra yeniden denenir
    return ham.get(ad);
  }
  function yukle(ad) {
    if (!ctx) return Promise.resolve(null);
    let p = tampon.get(ad);
    if (p) tampon.delete(ad); // en sona alınır: en son kullanılan
    else p = indir(ad).then((ab) => (ab ? new Promise((res, rej) => ctx.decodeAudioData(ab.slice(0), res, rej)) : null)).catch(() => null).then((buf) => { if (!buf) tampon.delete(ad); return buf; });
    tampon.set(ad, p);
    if (tampon.size > COZULMUS) tampon.delete(tampon.keys().next().value);
    return p;
  }
  // Sesleri ikişer ikişer indirir (ses motoru açılmadan da çalışır).
  async function onceden(adlar) {
    if (navigator.connection?.saveData) return;
    const l = [...adlar], kol = async () => { while (l.length) await indir(l.shift()); };
    await Promise.all([kol(), kol()]);
  }
  function cal(buf, { dongu = false, ses = 1, hiz = 1, yumusak = false, hedef = ana } = {}) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = dongu; s.playbackRate.value = hiz;
    const g = ctx.createGain(); g.gain.value = ses;
    if (yumusak) { // tiz cızırtıyı keser, sesi yavaşça açar
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; s.connect(f).connect(g);
      g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.linearRampToValueAtTime(ses, ctx.currentTime + 0.06);
    } else s.connect(g);
    g.connect(hedef); const bas = ctx.currentTime; s.start();
    const bitti = new Promise((r) => { s.onended = r; });
    return { bitti, sure: buf.duration, an: () => ctx.currentTime - bas - (ctx.outputLatency || 0), dur() { try { g.gain.setTargetAtTime(0, ctx.currentTime, 0.04); s.stop(ctx.currentTime + 0.2); } catch {} } };
  }

  // ---------- yapay sesler ----------
  function gurultuTampon() {
    if (!gurultu) {
      const n = ctx.sampleRate * 2; gurultu = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = gurultu.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    return gurultu;
  }
  function zarf(g, t, tepe, sure, atak = 0.012) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, tepe), t + atak); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(atak + 0.01, sure));
  }
  function hisir(t, sure, tip, f1, tepe, f2 = f1) {
    const s = ctx.createBufferSource(); s.buffer = gurultuTampon(); const f = ctx.createBiquadFilter(); f.type = tip; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + sure);
    const g = ctx.createGain(); zarf(g, t, tepe, sure); s.connect(f).connect(g).connect(sfx); s.start(t, Math.random()); s.stop(t + sure + 0.05);
  }
  function ton(t, f1, f2, sure, tip = 'sine', tepe = 0.2, hedef = sfx) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tip; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + sure);
    zarf(g, t, tepe, sure); o.connect(g).connect(hedef); o.start(t); o.stop(t + sure + 0.05);
  }
  function agiz(t, { f, f2 = f, f3 = f2, sure, F1, F1b = F1, F2, F2b = F2, tepe }) { // testere dalgası + iki formant = gırtlak
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), k = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; k.gain.value = 0.5;
    for (const x of [o, o2]) { x.frequency.setValueAtTime(f, t); x.frequency.linearRampToValueAtTime(f2, t + sure * 0.4); x.frequency.linearRampToValueAtTime(f3, t + sure); }
    for (const [a, b, q] of [[F1, F1b, 5], [F2, F2b, 8]]) { const x = ctx.createBiquadFilter(); x.type = 'bandpass'; x.Q.value = q; x.frequency.setValueAtTime(a, t); x.frequency.linearRampToValueAtTime(b, t + sure); o.connect(x).connect(g); }
    o2.connect(k).connect(g); zarf(g, t, tepe, sure, Math.min(0.03, sure * 0.3)); g.connect(sfx);
    for (const x of [o, o2]) { x.start(t); x.stop(t + sure + 0.05); }
  }
  const sentez = {
    miyav(t) { const p = aralik(0.88, 1.2), s = aralik(0.38, 0.6); agiz(t, { f: 560 * p, f2: 830 * p, f3: 480 * p, sure: s, F1: 420, F1b: 900, F2: 2300, F2b: 1300, tepe: 0.5 }); return s; },
    tisla(t) { hisir(t, 0.6, 'highpass', 3400, 0.3, 2200); return 0.6; },
    cigneme(t) { for (let i = 0; i < 6; i++) hisir(t + i * 0.15, 0.06, 'bandpass', aralik(700, 1500), 0.7); return 0.9; },
    trill(t) { for (let i = 0; i < 6; i++) ton(t + i * 0.045, 620 + i * 60, 900 + i * 70, 0.05, 'triangle', 0.22); return 0.35; },
    kikir(t) { for (let i = 0; i < 5; i++) agiz(t + i * 0.1, { f: 760 + (i % 2) * 130, sure: 0.075, F1: 350, F2: 2500, tepe: 0.34 }); return 0.5; },
    hop(t) { ton(t, 190, 380, 0.11, 'sine', 0.06); },
    kon(t) { ton(t, 160, 80, 0.11, 'sine', 0.09); },
    pop(t) { ton(t, 420, 980, 0.06, 'sine', 0.2); },
    tik(t) { ton(t, 900, 620, 0.035, 'triangle', 0.14); },
    boing(t) { ton(t, 150, 290, 0.08, 'triangle', 0.22); ton(t + 0.07, 290, 170, 0.18, 'triangle', 0.2); },
    balik(t) { ton(t, 980, 1000, 0.07, 'square', 0.05); ton(t + 0.07, 1318, 1330, 0.22, 'square', 0.05); },
    altin(t) { [1046, 1318, 1568, 2093].forEach((f, i) => ton(t + i * 0.055, f, f, 0.2, 'triangle', 0.14)); },
    al(t) { [523, 659, 784, 1046].forEach((f, i) => ton(t + i * 0.07, f, f, 0.28, 'triangle', 0.17)); },
    olmaz(t) { ton(t, 230, 190, 0.11, 'square', 0.06); ton(t + 0.12, 190, 150, 0.17, 'square', 0.06); },
    seviye(t) { [523, 659, 784, 1046, 1318].forEach((f, i) => { ton(t + i * 0.1, f, f, 0.5, 'triangle', 0.16); ton(t + i * 0.1, f * 2, f * 2, 0.3, 'sine', 0.06); }); },
    bitti(t) { [784, 659, 784, 1046].forEach((f, i) => ton(t + i * 0.12, f, f, 0.3, 'triangle', 0.16)); },
    can(t) { ton(t, 440, 130, 0.36, 'sawtooth', 0.09); },
    kirik(t) { hisir(t, 0.35, 'highpass', 3800, 0.55, 6000); for (let i = 0; i < 7; i++) ton(t + Math.random() * 0.2, aralik(1900, 4600), aralik(1700, 4000), 0.12, 'triangle', 0.09); },
    pat(t) { ton(t, 115, 42, 0.26, 'sine', 0.6); hisir(t, 0.16, 'lowpass', 520, 0.6); },
    surt(t) { hisir(t, 0.1, 'bandpass', 480, 0.05); },
    vjj(t) { hisir(t, 0.22, 'bandpass', 500, 0.28, 2400); },
    korku(t) { agiz(t, { f: 700, f2: 1300, f3: 1250, sure: 0.32, F1: 500, F1b: 900, F2: 2400, F2b: 2800, tepe: 0.5 }); },
    hapsu(t) { agiz(t, { f: 430, f2: 560, sure: 0.2, F1: 800, F2: 1400, tepe: 0.22 }); hisir(t + 0.3, 0.2, 'highpass', 2200, 0.5, 4200); agiz(t + 0.3, { f: 720, f2: 420, sure: 0.15, F1: 380, F2: 1000, tepe: 0.35 }); },
    esne(t) { agiz(t, { f: 420, f2: 600, f3: 270, sure: 1.1, F1: 400, F1b: 750, F2: 1600, F2b: 900, tepe: 0.22 }); },
    civ(t) { ton(t, 1700, 2500, 0.06, 'sine', 0.1); ton(t + 0.08, 2200, 1500, 0.08, 'sine', 0.1); },
    dilek(t) { for (let i = 0; i < 9; i++) ton(t + i * 0.05, 1200 * 1.122 ** i, 1200 * 1.122 ** i, 0.35, 'sine', 0.07); },
    foto(t) { hisir(t, 0.03, 'highpass', 3000, 0.5); hisir(t + 0.08, 0.05, 'highpass', 2000, 0.4); },
    kanat(t) { hisir(t, 0.12, 'lowpass', 700, 0.22, 300); },
    isik0(t) { ton(t, 392, 392, 0.45, 'triangle', 0.24); }, isik1(t) { ton(t, 523, 523, 0.45, 'triangle', 0.24); },
    isik2(t) { ton(t, 659, 659, 0.45, 'triangle', 0.22); }, isik3(t) { ton(t, 784, 784, 0.45, 'triangle', 0.22); },
  };
  // Gerçek kedi sesleri geri planda kalır: konuşmanın epey altında, seyrek ve konuşurken hiç.
  const DOSYALI = { miyav: 0.1, trill: 0.1, kikir: 0.16, tisla: 0.16, cigneme: 0.3 };
  const KEDI_ARA = 9; // iki kedi sesi arası en az saniye
  let kediSes = null, sonKedi = -99;
  // Efekt çalar; aynı adda ses dosyası üretildiyse onu kullanır.
  async function efekt(ad) {
    if (!ctx || !ayar.ses) return;
    const kok = ad === 'miyav' ? sec(['miyav1', 'miyav2', 'miyav3']) : ad, sade = ad.replace(/^(miyav)\d$/, '$1');
    if (DOSYALI[sade]) {
      if (sade !== 'cigneme') { if (konusma || ctx.currentTime - sonKedi < KEDI_ARA) return; sonKedi = ctx.currentTime; }
      const buf = await yukle(kok);
      if (konusma && sade !== 'cigneme') return;
      if (buf) { kediSes = cal(buf, { hiz: sade === 'miyav' ? aralik(0.94, 1.08) : 1, ses: DOSYALI[sade], yumusak: true }); return kediSes.bitti; }
    }
    sentez[sade]?.(ctx.currentTime + 0.005);
  }

  async function mirrBasla() {
    if (!ctx || mirr) return;
    const no = ++mirrNo; mirr = { dur() {} };
    const buf = await yukle('mirr');
    if (no !== mirrNo) return;
    if (buf) { mirr = cal(buf, { dongu: true, ses: 0.3, yumusak: true }); return; }
    // Nefes alıp veren 25 Hz'lik darbeler
    const s = ctx.createBufferSource(); s.buffer = gurultuTampon(); s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240;
    const g = ctx.createGain(), n = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), z = ctx.createOscillator(), zg = ctx.createGain(); g.gain.value = 0.5; n.gain.value = 0;
    n.gain.setTargetAtTime(0.5, ctx.currentTime, 0.12); l.type = 'sawtooth'; l.frequency.value = 25; lg.gain.value = 0.5; z.frequency.value = 0.55; zg.gain.value = 4;
    z.connect(zg).connect(l.frequency); l.connect(lg).connect(g.gain); s.connect(f).connect(g).connect(n).connect(ana); s.start(); l.start(); z.start();
    mirr = { dur() { n.gain.setTargetAtTime(0, ctx.currentTime, 0.08); for (const x of [s, l, z]) x.stop(ctx.currentTime + 0.5); } };
  }
  function mirrDur() { mirrNo++; if (mirr) mirr.dur(); mirr = null; }

  // ---------- konuşma ----------
  function konusmaDur() { konusNo++; if (konusma) konusma.dur(); konusma = null; }
  // Kayıtlı ses varsa çalar ve bitişini bekler; yoksa null döner (o zaman heceler konuşur).
  // Ses `sure` ms içinde inmezse ya da telefon sesi açmadıysa da null döner ve sonradan çalmaz (hecelerle üst üste binmesin).
  async function konus(ad, sure = 3500) {
    konusmaDur();
    if (!ctx || !ayar.ses) return null;
    const no = konusNo, buf = await Promise.race([yukle(ad), new Promise((r) => setTimeout(r, sure, null))]);
    if (!buf || no !== konusNo) return null;
    if (ctx.state !== 'running') { devam(); for (let i = 0; i < 12 && ctx.state !== 'running'; i++) await new Promise((r) => setTimeout(r, 50)); if (ctx.state !== 'running' || no !== konusNo) return null; }
    kediSes?.dur(); kediSes = null;
    const bu = konusma = cal(buf, { hedef: konusG }); bu.bitti.then(() => { if (konusma === bu) konusma = null; }); return bu;
  }
  // Konuşmanın o anki gücü (0-1)
  function guc() { if (!konusma || !olcer) return 0; olcer.getByteTimeDomainData(olcum); let t = 0; for (const v of olcum) t += (v - 128) ** 2; return sinirla(Math.sqrt(t / olcum.length) / 26, 0, 1); }
  function hece(harf, oran, soru) {
    if (!ctx || !ayar.ses || ctx.state !== 'running') return false;
    const u = UNLU[harf]; if (!u || ctx.currentTime - sonHece < 0.07) return !!u;
    sonHece = ctx.currentTime;
    const p = 590 * (1 - oran * 0.12 + (soru && oran > 0.75 ? (oran - 0.75) * 1.6 : 0)) * aralik(0.92, 1.1);
    agiz(ctx.currentTime + 0.005, { f: p, f2: p * aralik(0.95, 1.12), f3: p * 0.94, sure: aralik(0.075, 0.1), F1: u[0] * 1.15, F2: u[1] * 1.15, tepe: 0.2 });
    return true;
  }

  // ---------- müzik kutusu ----------
  let oda = 'oda', sonraki = 0, adim = 0, sonNota = 4, tempo = 1;
  function muzikAdim() {
    if (!ctx || ctx.state !== 'running' || !ayar.muzik) { sonraki = 0; return; }
    if (sonraki < ctx.currentTime) sonraki = ctx.currentTime + 0.1;
    while (sonraki < ctx.currentTime + 0.5) {
      const d = DIZI[oda] || DIZI.oda, vurus = 0.42 / tempo, m = adim % 16;
      const nota = (i, o) => 220 * 2 ** ((d[((i % 5) + 5) % 5] + 12 * (Math.floor(i / 5) + o)) / 12);
      if (m % 8 === 0) { const f = nota([0, 3, 1, 2][(adim >> 3) % 4], -1); ton(sonraki, f, f, 2.6, 'sine', 0.11, muzikG); }
      if (m % 2 === 0 ? Math.random() < 0.74 : Math.random() < 0.2) {
        sonNota = sinirla(sonNota + sec([-2, -1, -1, 1, 1, 2]), 0, 10); const f = nota(sonNota, 1);
        for (const [k, a, s] of [[1, 0.07, 1.5], [3.01, 0.018, 0.5]]) { ton(sonraki, f * k, f * k, s, 'sine', a, muzikG); if (k === 1) ton(sonraki, f, f, 0.9, 'sine', 0.03, yanki); }
      }
      sonraki += vurus; adim++;
    }
  }
  setInterval(muzikAdim, 160);
  const muzikOda = (id, hiz = 1) => { oda = id; tempo = hiz; };

  return { ac, devam, uyu, yukle, onceden, efekt, mirrBasla, mirrDur, konus, konusmaDur, guc, hece, ayarla, muzikOda };
})();
