// Konuşan kedi lambası — tek sayfa, sunucusuz. Sahip, renk, takı ve bakım durumu telefonun tarayıcısında (localStorage) tutulur.
(() => {
  'use strict';
  const ANAHTAR = 'miyav.v2';
  const GELISTIRICI = 'miyav.gelistirici';
  const RENKLER = ['#ff5d5d', '#ffb86b', '#ffe66b', '#6bff95', '#6bd6ff', '#5d7bff', '#b06bff', '#ff6bd6', '#fff4e0'];
  const AKSESUARLAR = [['yok', '🚫'], ['bere', '🎅'], ['parti', '🥳'], ['tac', '👑'], ['fiyonk', '🎀'], ['gozluk', '🕶️']];
  const ZEMINLER = [['oda', '🌙'], ['yildiz', '✨'], ['kar', '❄️'], ['disko', '🪩'], ['bulut', '🌸']];
  const MIYAVLAR = ['miyav1', 'miyav2', 'miyav3'];
  const $ = (s) => document.querySelector(s);
  const kok = document.documentElement;
  const govde = document.body;
  const kedi = $('#kedi');
  const kediDis = $('#kedi-dis');

  // ---------- geliştirici modu (yalnızca Alperen'in telefonu) ----------
  // Bir kere .../miyavhas/#gelistirici açılınca o telefonda köşede "Sıfırla" düğmesi çıkar. #normal ile kapanır.
  try {
    if (location.hash === '#gelistirici') localStorage.setItem(GELISTIRICI, '1');
    if (location.hash === '#normal') localStorage.removeItem(GELISTIRICI);
    if (location.hash) history.replaceState(null, '', location.pathname);
  } catch {}
  const gelistirici = (() => { try { return localStorage.getItem(GELISTIRICI) === '1'; } catch { return false; } })();

  // ---------- kayıt ----------
  const kayit = (() => { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch { return {}; } })();
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch {} };

  // ---------- yardımcılar ----------
  const slug = (s) => s.toLocaleLowerCase('tr')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .replace(/[^a-z0-9]/g, '');
  const pad2 = (n) => String(n).padStart(2, '0');
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  const goster = (el, acik = true) => el.classList.toggle('gizli', !acik);
  const rastgele = (a) => a[Math.floor(Math.random() * a.length)];
  const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
  let veri = null;
  const doldur = (m, isim = kayit.sahip) => m.replaceAll('{isim}', isim || '').replaceAll('{kedi}', veri.kedi);
  function isimli(anahtar, isim = kayit.sahip) {
    const k = veri.isimli[anahtar];
    const kalip = typeof k === 'string' ? k : k[veri.cinsiyet[isim]] || Object.values(k)[0];
    return soyle(doldur(kalip, isim), `${anahtar}_${slug(isim)}`);
  }

  // ---------- ses motoru ----------
  // Tüm sesler Web Audio ile çalınır: iOS'ta ilk dokunuşta açılır, sonra gecikmesiz çalar.
  // Dosya yoksa (henüz üretilmediyse) küçük yapay sesler devreye girer.
  const Ses = (() => {
    let ctx = null, ana = null, gurultu = null, konusma = null, konusNo = 0, mirr = null, mirrNo = 0;
    const tampon = new Map();

    function ac() {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      if (!ctx) {
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
        ctx = new C();
        ana = ctx.createGain(); ana.connect(ctx.destination);
      }
      if (ctx.state !== 'running') ctx.resume();
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ana); s.start(0);
    }
    function devam() { if (ctx && ctx.state !== 'running') ctx.resume(); }

    function yukle(ad) {
      if (!ctx) return Promise.resolve(null);
      if (!tampon.has(ad)) {
        tampon.set(ad, fetch(`ses/${ad}.mp3`)
          .then((r) => (r.ok ? r.arrayBuffer() : null))
          .then((ab) => (ab ? new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)) : null))
          .catch(() => null));
      }
      return tampon.get(ad);
    }

    function cal(buf, { dongu = false, ses = 1, hiz = 1 } = {}) {
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = dongu; s.playbackRate.value = hiz;
      const g = ctx.createGain(); g.gain.value = ses;
      s.connect(g).connect(ana); s.start();
      const bitti = new Promise((r) => { s.onended = r; });
      return { bitti, dur() { try { g.gain.setTargetAtTime(0, ctx.currentTime, 0.04); s.stop(ctx.currentTime + 0.2); } catch {} } };
    }

    function gurultuTampon() {
      if (!gurultu) {
        const n = ctx.sampleRate * 2;
        gurultu = ctx.createBuffer(1, n, ctx.sampleRate);
        const d = gurultu.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      return gurultu;
    }
    function zarf(g, t, tepe, sure) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(tepe, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    }
    function gurultuCal(t, sure, filtreTip, frekans, tepe) {
      const s = ctx.createBufferSource(); s.buffer = gurultuTampon();
      const f = ctx.createBiquadFilter(); f.type = filtreTip; f.frequency.value = frekans;
      const g = ctx.createGain(); zarf(g, t, tepe, sure);
      s.connect(f).connect(g).connect(ana); s.start(t); s.stop(t + sure + 0.05);
    }
    function ton(t, f1, f2, sure, tip = 'sine', tepe = 0.25) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tip; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + sure);
      zarf(g, t, tepe, sure); o.connect(g).connect(ana); o.start(t); o.stop(t + sure + 0.05);
    }

    const sentez = {
      miyav() {
        const t = ctx.currentTime, p = 0.85 + Math.random() * 0.4;
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 1400 * p; f.Q.value = 2;
        o.frequency.setValueAtTime(520 * p, t);
        o.frequency.linearRampToValueAtTime(880 * p, t + 0.18);
        o.frequency.linearRampToValueAtTime(420 * p, t + 0.55);
        zarf(g, t, 0.35, 0.6);
        o.connect(f).connect(g).connect(ana); o.start(t); o.stop(t + 0.65);
        return bekle(650);
      },
      tisla() { gurultuCal(ctx.currentTime, 0.7, 'highpass', 2500, 0.25); return bekle(700); },
      cigneme() { const t = ctx.currentTime; for (let i = 0; i < 4; i++) gurultuCal(t + i * 0.17, 0.08, 'lowpass', 900, 0.5); return bekle(700); },
      trill() { const t = ctx.currentTime; for (let i = 0; i < 5; i++) ton(t + i * 0.05, 700, 1000, 0.05, 'triangle', 0.18); return bekle(350); },
      kikir() { const t = ctx.currentTime; [900, 1000, 1150, 1300].forEach((f, i) => ton(t + i * 0.11, f, f * 1.2, 0.07, 'triangle', 0.2)); return bekle(500); },
      mirrDongu() {
        const s = ctx.createBufferSource(); s.buffer = gurultuTampon(); s.loop = true;
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180;
        const g = ctx.createGain(); g.gain.value = 0;
        const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 24; lg.gain.value = 0.5;
        lfo.connect(lg).connect(g.gain);
        s.connect(f).connect(g).connect(ana); s.start(); lfo.start();
        return { dur() { try { g.disconnect(); s.stop(); lfo.stop(); } catch {} } };
      },
    };

    async function efekt(ad) {
      if (!ctx) return;
      const buf = await yukle(ad);
      if (buf) return cal(buf, { hiz: ad.startsWith('miyav') ? 0.94 + Math.random() * 0.14 : 1, ses: 0.9 }).bitti;
      const s = sentez[ad.replace(/\d+$/, '')];
      return s ? s() : undefined;
    }

    async function mirrBasla() {
      if (!ctx || mirr) return;
      const no = ++mirrNo;
      mirr = { dur() {} };
      const buf = await yukle('mirr');
      if (no !== mirrNo) return;
      mirr = buf ? cal(buf, { dongu: true, ses: 0.7 }) : sentez.mirrDongu();
    }
    function mirrDur() { mirrNo++; if (mirr) mirr.dur(); mirr = null; }

    function konusmaDur() { konusNo++; if (konusma) konusma.dur(); konusma = null; }
    async function konus(ad) {
      if (!ctx) return;
      konusmaDur();
      const no = konusNo;
      const buf = await yukle(ad);
      if (no !== konusNo) return;
      if (!buf) { await sentez.miyav(); return; }
      konusma = cal(buf);
      await konusma.bitti;
    }

    return { ac, devam, yukle, efekt, mirrBasla, mirrDur, konus };
  })();

  // ---------- konuşma balonu ----------
  let soyleNo = 0, konusuyor = false, balonZaman = null;
  async function soyle(metin, dosya) {
    const no = ++soyleNo;
    konusuyor = true;
    clearTimeout(balonZaman);
    const balon = $('#balon'), yazi = $('#balon-metin');
    goster(balon, true);
    yazi.textContent = '';
    govde.classList.add('konusuyor');
    const ses = Ses.konus(dosya);
    for (let i = 1; i <= metin.length; i++) {
      if (no !== soyleNo) return;
      yazi.textContent = metin.slice(0, i);
      await bekle(24);
    }
    await ses;
    if (no !== soyleNo) return;
    govde.classList.remove('konusuyor');
    konusuyor = false;
    balonZaman = setTimeout(() => { if (no === soyleNo) goster(balon, false); }, 7000);
  }

  const torbalar = {};
  function torbadan(anahtar, uzunluk) {
    if (!torbalar[anahtar] || !torbalar[anahtar].length) {
      torbalar[anahtar] = [...Array(uzunluk).keys()].sort(() => Math.random() - 0.5);
    }
    return torbalar[anahtar].shift();
  }
  function tepki(kat) {
    const liste = veri.tepki[kat];
    const i = torbadan(kat, liste.length);
    return soyle(doldur(liste[i]), `${kat}_${pad2(i + 1)}`);
  }
  // Çoğunlukla tatlı, arada absürt.
  const dokunKonus = () => tepki(Math.random() < 0.65 ? 'tatli' : 'absurt');

  // ---------- yüz ve efektler ----------
  let mod = 'baslangic'; // baslangic · secim · normal · uyku · lazer · kacti
  let yuzZaman = null;
  const temelYuz = () => (mod === 'uyku' || mod === 'baslangic' ? 'uykulu' : 'normal');
  function yuz(ad, ms) {
    kedi.dataset.yuz = ad;
    clearTimeout(yuzZaman);
    if (ms) yuzZaman = setTimeout(() => { kedi.dataset.yuz = temelYuz(); }, ms);
  }
  function sinif(ad, ms) {
    kedi.classList.remove(ad); void kedi.offsetWidth; kedi.classList.add(ad);
    setTimeout(() => kedi.classList.remove(ad), ms);
  }
  const zipla = () => sinif('zipla', 460);

  function kalpler(adet = 3, isaretler = ['💛', '🩷', '✨', '💜', '🧡'], boyut) {
    const r = kedi.getBoundingClientRect();
    for (let i = 0; i < adet; i++) {
      const k = document.createElement('span');
      k.className = 'kalp';
      k.textContent = isaretler[(i + Math.floor(Math.random() * 5)) % isaretler.length];
      k.style.left = `${r.left + r.width / 2 + (Math.random() - 0.5) * r.width * 0.6}px`;
      k.style.top = `${r.top + r.height * 0.3}px`;
      k.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
      k.style.animationDelay = `${i * 0.07}s`;
      if (boyut) k.style.fontSize = boyut;
      document.body.appendChild(k);
      setTimeout(() => k.remove(), 1800);
    }
  }

  let gozZaman = null;
  function gozBak(x, y) {
    const r = kedi.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.42);
    const u = Math.hypot(dx, dy) || 1, k = Math.min(1, u / 120) * 3.6;
    $('#pupiller').style.transform = `translate(${(dx / u) * k}px, ${(dy / u) * k}px)`;
    clearTimeout(gozZaman);
    gozZaman = setTimeout(() => { $('#pupiller').style.transform = ''; }, 1500);
  }

  // ---------- dolap: renk, takı, yer ----------
  let gokkusagi = null;
  function renkUygula(r) {
    clearInterval(gokkusagi);
    if (r === 'gokkusagi') {
      let h = 0;
      gokkusagi = setInterval(() => { h = (h + 2) % 360; kok.style.setProperty('--renk', `hsl(${h} 95% 68%)`); }, 60);
    } else {
      kok.style.setProperty('--renk', r);
    }
    document.querySelectorAll('.renk').forEach((d) => d.classList.toggle('secili', d.dataset.renk === r));
  }
  function aksUygula(a) {
    kedi.dataset.aks = a;
    document.querySelectorAll('#aksesuarlar .cip').forEach((d) => d.classList.toggle('secili', d.dataset.deger === a));
  }
  function zeminUygula(z) {
    govde.dataset.zemin = z;
    const k = $('#zemin');
    k.innerHTML = '';
    if (z === 'yildiz') {
      for (let i = 0; i < 70; i++) {
        const s = document.createElement('span'); s.className = 'yildiz';
        const b = 1 + Math.random() * 2;
        Object.assign(s.style, { left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, width: `${b}px`, height: `${b}px`, animationDelay: `${-Math.random() * 3}s` });
        k.appendChild(s);
      }
    } else if (z === 'kar') {
      for (let i = 0; i < 45; i++) {
        const s = document.createElement('span'); s.className = 'kar';
        const b = 3 + Math.random() * 4, sure = 6 + Math.random() * 8;
        Object.assign(s.style, { left: `${Math.random() * 100}%`, width: `${b}px`, height: `${b}px`, animationDuration: `${sure}s`, animationDelay: `${-Math.random() * sure}s` });
        k.appendChild(s);
      }
    } else if (z === 'disko') {
      k.innerHTML = '<div class="disko"></div>';
    }
    document.querySelectorAll('#zeminler .cip').forEach((d) => d.classList.toggle('secili', d.dataset.deger === z));
  }
  function dolapKur() {
    const renkler = $('#renkler');
    [...RENKLER, 'gokkusagi'].forEach((r) => {
      const d = document.createElement('button');
      d.className = 'renk' + (r === 'gokkusagi' ? ' gokkusagi' : '');
      d.dataset.renk = r;
      d.setAttribute('aria-label', r === 'gokkusagi' ? 'Gökkuşağı' : `Renk ${r}`);
      if (r !== 'gokkusagi') d.style.background = r;
      d.addEventListener('click', () => {
        kayit.renk = r; kaydet(); renkUygula(r);
        if (mod === 'normal') { zipla(); Ses.efekt('trill'); }
      });
      renkler.appendChild(d);
    });
    const cipler = (kutu, liste, tikla) => liste.forEach(([deger, etiket]) => {
      const d = document.createElement('button');
      d.className = 'cip'; d.dataset.deger = deger; d.textContent = etiket;
      d.addEventListener('click', () => tikla(deger));
      kutu.appendChild(d);
    });
    cipler($('#aksesuarlar'), AKSESUARLAR, (a) => {
      const once = kayit.aks;
      kayit.aks = a; kaydet(); aksUygula(a);
      if (mod === 'normal' && a !== 'yok' && a !== once) { zipla(); yuz('mutlu', 1500); Ses.efekt('trill'); if (!konusuyor) tepki('giyin'); }
    });
    cipler($('#zeminler'), ZEMINLER, (z) => {
      const once = kayit.zemin;
      kayit.zemin = z; kaydet(); zeminUygula(z);
      if (mod === 'normal' && z !== once && !konusuyor && Math.random() < 0.5) { yuz('saskin', 1000); tepki('zemin'); }
    });
  }

  // ---------- bakım (tokluk / mutluluk) ----------
  function cubuklar() {
    $('#tokluk').style.width = `${kayit.tokluk}%`;
    $('#mutluluk').style.width = `${kayit.mutluluk}%`;
  }
  function bakimGuncelle() {
    const simdi = Date.now();
    if (kayit.zaman) {
      const saat = (simdi - kayit.zaman) / 36e5;
      kayit.tokluk = sinirla(kayit.tokluk - saat * 5, 0, 100);
      kayit.mutluluk = sinirla(kayit.mutluluk - saat * 3, 0, 100);
    } else {
      kayit.tokluk = 70; kayit.mutluluk = 70;
    }
    kayit.zaman = simdi; kaydet(); cubuklar();
  }
  function degis(t = 0, m = 0) {
    bakimGuncelle();
    kayit.tokluk = sinirla(kayit.tokluk + t, 0, 100);
    kayit.mutluluk = sinirla(kayit.mutluluk + m, 0, 100);
    kaydet(); cubuklar();
  }

  // ---------- akış ----------
  function vakit() {
    const s = new Date().getHours();
    if (s >= 5 && s < 11) return 'sabah';
    if (s >= 11 && s < 17) return 'ogle';
    if (s >= 17 && s < 22) return 'aksam';
    return 'gece';
  }

  function arayuzAc() {
    goster($('#isimler'), false);
    goster($('#onay'), false);
    goster($('#panel'), true);
    if ((kayit.ziyaret || 0) > 3) goster($('#ipucu'), false);
    const s = $('#sayac');
    s.textContent = `${veri.kedi} ile ${kayit.ziyaret}. buluşma`;
    goster(s, true);
    bakimGuncelle();
  }

  function izinIste() {
    // iPhone'da hareket sensörü için izin, mutlaka dokunuşun içinde istenmeli.
    const D = window.DeviceMotionEvent, O = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {
      D.requestPermission().then((s) => { if (s === 'granted') hareketKur(); }).catch(() => {});
      if (O && typeof O.requestPermission === 'function') O.requestPermission().catch(() => {});
    } else {
      hareketKur();
    }
  }

  async function uyandir() {
    if (mod !== 'baslangic') return;
    Ses.ac();
    izinIste();
    [...MIYAVLAR, 'mirr', 'tisla', 'cigneme', 'trill', 'kikir'].forEach(Ses.yukle);
    goster($('#uyandir'), false);
    govde.classList.remove('uyku');
    yuz('saskin', 900);
    zipla();
    Ses.efekt(rastgele(MIYAVLAR));
    sonEtkilesim = Date.now();
    if (kayit.sahip) {
      mod = 'normal';
      const once = kayit.sonZiyaret;
      kayit.sonZiyaret = Date.now();
      kayit.ziyaret = (kayit.ziyaret || 0) + 1;
      kaydet();
      arayuzAc();
      await bekle(600);
      if (once && Date.now() - once > 864e5) {
        yuz('kizgin', 1500);
        await isimli('ozledim');
      } else {
        await isimli(vakit());
      }
      if (kayit.tokluk < 30 && mod === 'normal') { await bekle(1200); if (!konusuyor) tepki('ac'); }
    } else {
      mod = 'secim';
      await bekle(500);
      await soyle(doldur(veri.giris, ''), 'giris');
      goster($('#isimler'), true);
    }
  }

  let secilen = null;
  async function isimSec(isim) {
    secilen = isim;
    goster($('#isimler'), false);
    goster($('#onay'), true);
    yuz('saskin', 1500);
    await isimli('onay', isim);
  }

  async function onayla() {
    if (!secilen || kayit.sahip) return;
    kayit.sahip = secilen; // kilit: bundan sonra bu telefonda değişmez
    kayit.tarih = new Date().toISOString();
    kayit.ziyaret = 1;
    kayit.sonZiyaret = Date.now();
    kaydet();
    mod = 'normal';
    goster($('#onay'), false);
    yuz('ask', 3500);
    kalpler(10);
    zipla();
    Ses.efekt('trill');
    arayuzAc();
    sonEtkilesim = Date.now();
    await isimli('sahiplendi', secilen);
  }

  // ---------- sinir ölçeri: çok uğraşırsan önce uyarır, sonra kaçar ----------
  let sinir = 0, uyari1 = false, uyari2 = false;
  function kizdir(n) {
    if (mod !== 'normal') return true;
    sinir += n;
    if (sinir >= 100) { kac(); return true; }
    if (sinir >= 70 && !uyari2) { uyari2 = true; yuz('kizgin', 2500); sinif('titre', 800); Ses.efekt('tisla'); tepki('sinir2'); return true; }
    if (sinir >= 45 && !uyari1) { uyari1 = true; yuz('kizgin', 1800); tepki('sinir1'); return true; }
    return false;
  }
  let sonYokum = 0, gitti = false;
  async function kac() {
    mod = 'kacti';
    bas = null; clearInterval(sarilmaKalp); Ses.mirrDur(); kedi.classList.remove('oksaniyor');
    goster($('#dolap'), false);
    yuz('kizgin'); sinif('titre', 900); Ses.efekt('tisla');
    tepki('kacis');
    await bekle(1500);
    const alan = $('#kedi-alan');
    kalpler(3, ['💨'], '40px');
    alan.classList.add('kacti');
    Ses.efekt('miyav2');
    await bekle(800);
    gitti = true;
    goster($('#yok-yazi'), true);
    await bekle(12000 + Math.random() * 3000);
    gitti = false;
    goster($('#yok-yazi'), false);
    yuz('normal');
    alan.classList.add('donus-hazir');
    alan.classList.remove('kacti');
    void alan.offsetWidth;
    alan.classList.remove('donus-hazir');
    await bekle(1300);
    sinir = 0; uyari1 = uyari2 = false;
    mod = 'normal';
    sonEtkilesim = Date.now();
    zipla(); Ses.efekt('trill');
    degis(0, -10);
    tepki('donus');
  }

  // ---------- dokunma çeşitleri ----------
  let bas = null, uzunZaman = null, sarilmaKalp = null, sarilmaFazla = null;
  let oksamaT = 0, oksamaKonustu = false, oksamaYasak = 0;
  const dokunuslar = [];
  let sonGidik = 0, sonGobek = 0;

  function oksamaBasla() {
    yuz('mutlu'); kedi.classList.add('oksaniyor'); Ses.mirrBasla();
    oksamaT = performance.now(); oksamaKonustu = false;
  }
  function oksamaSurdur() {
    const s = performance.now() - oksamaT;
    sinir = Math.max(0, sinir - 1);
    if (s > 7000) {
      // fazla sevgi: "hadi yeter, git şimdi"
      oksamaYasak = performance.now() + 4000;
      if (bas) { bas.oksama = false; bas.iptal = true; }
      Ses.mirrDur(); kedi.classList.remove('oksaniyor');
      yuz('kizgin', 2200); tepki('oksa_fazla');
      return;
    }
    if (!oksamaKonustu && s > 1400) { oksamaKonustu = true; tepki('oksa'); degis(0, 6); }
    if (Math.random() < 0.05) kalpler(1, ['💛', '✨']);
  }
  function oksamaBitir() {
    Ses.mirrDur(); kedi.classList.remove('oksaniyor'); yuz('mutlu', 900); degis(0, 2);
  }
  function sarilma() {
    yuz('ask'); Ses.efekt('trill'); kalpler(4, ['🩷', '💕']);
    sarilmaKalp = setInterval(() => kalpler(1, ['🩷', '💕', '💗']), 280);
    if (!konusuyor) tepki('sarilma');
    degis(0, 5);
    sarilmaFazla = setTimeout(() => {
      if (bas && bas.uzun) { clearInterval(sarilmaKalp); yuz('sersem', 2000); tepki('sarilma_fazla'); }
    }, 5000);
  }
  function sarilmaBitir() { clearInterval(sarilmaKalp); clearTimeout(sarilmaFazla); if (kedi.dataset.yuz === 'ask') yuz('ask', 1200); }

  function dokun(bolge) {
    const t = performance.now();
    dokunuslar.push(t);
    while (dokunuslar.length && t - dokunuslar[0] > 1600) dokunuslar.shift();
    zipla();
    const hizli = dokunuslar.length >= 3;
    if (kizdir(hizli ? 5 : 2)) return;
    if (dokunuslar.length >= 6 && t - sonGidik > 3500) {
      sonGidik = t; dokunuslar.length = 0; sinir += 10;
      yuz('gidik', 3200); sinif('titre', 900); Ses.efekt('kikir');
      setTimeout(() => tepki('gidik'), 350);
      degis(0, -2);
      return;
    }
    if (hizli) { Ses.efekt(rastgele(MIYAVLAR)); kalpler(1); return; }
    if (bolge > 0.7 && Math.random() < 0.5 && t - sonGobek > 6000) {
      sonGobek = t; sinir += 10;
      yuz('kizgin', 2600); Ses.efekt('tisla');
      setTimeout(() => tepki('gobek'), 500);
      degis(0, -3);
      return;
    }
    Ses.efekt(rastgele(MIYAVLAR)); kalpler(3); yuz('mutlu', 900); degis(0, 1);
    if (!konusuyor) setTimeout(() => { if (!konusuyor && mod === 'normal') dokunKonus(); }, 450);
  }

  function dokunmaKur() {
    kedi.addEventListener('pointerdown', (e) => {
      if (mod !== 'normal' || soruAcik) return;
      try { kedi.setPointerCapture(e.pointerId); } catch {}
      const r = kedi.getBoundingClientRect();
      bas = { x: e.clientX, y: e.clientY, yol: 0, uzun: false, oksama: false, iptal: false, bolge: (e.clientY - r.top) / r.height };
      clearTimeout(uzunZaman);
      uzunZaman = setTimeout(() => { if (bas && !bas.oksama && bas.yol < 18) { bas.uzun = true; sarilma(); } }, 650);
    });
    kedi.addEventListener('pointermove', (e) => {
      if (!bas || bas.iptal) return;
      bas.yol += Math.hypot(e.clientX - bas.x, e.clientY - bas.y);
      bas.x = e.clientX; bas.y = e.clientY;
      if (!bas.oksama && !bas.uzun && bas.yol > 45 && performance.now() > oksamaYasak) { bas.oksama = true; clearTimeout(uzunZaman); oksamaBasla(); }
      if (bas.oksama) oksamaSurdur();
    });
    const birak = (e) => {
      clearTimeout(uzunZaman);
      if (!bas) return;
      const b = bas; bas = null;
      if (b.iptal) return;
      if (b.oksama) oksamaBitir();
      else if (b.uzun) sarilmaBitir();
      else if (e.type === 'pointerup') dokun(b.bolge);
    };
    kedi.addEventListener('pointerup', birak);
    kedi.addEventListener('pointercancel', birak);
    kedi.addEventListener('click', () => {
      if (mod === 'baslangic') uyandir();
      else if (mod === 'uyku') uyan();
    });
    kedi.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('pointermove', (e) => { if (mod === 'normal' || mod === 'secim') gozBak(e.clientX, e.clientY); });
    addEventListener('pointerdown', (e) => {
      sonEtkilesim = Date.now();
      Ses.devam();
      if (mod === 'normal' || mod === 'secim') gozBak(e.clientX, e.clientY);
      if (mod === 'kacti' && gitti && Date.now() - sonYokum > 3500 && !e.target.closest('button')) { sonYokum = Date.now(); tepki('yokum'); }
    });
  }

  // ---------- telefonu sallama / eğme / ters çevirme / yan yatırma ----------
  let hareketKurulu = false, sonIvme = null, sarsintilar = [], sonSalla = 0, egim = 0, asagiBas = 0, sonAsagi = 0;
  function hareketKur() {
    if (hareketKurulu) return;
    hareketKurulu = true;
    addEventListener('devicemotion', (e) => {
      const a = e.accelerationIncludingGravity;
      if (!a || a.x == null) return;
      if (sonIvme) {
        const d = Math.abs(a.x - sonIvme.x) + Math.abs(a.y - sonIvme.y) + Math.abs(a.z - sonIvme.z);
        if (d > 24) {
          const t = Date.now();
          sarsintilar = sarsintilar.filter((x) => t - x < 900);
          sarsintilar.push(t);
          if (sarsintilar.length >= 3 && t - sonSalla > 4000 && mod === 'normal') { sonSalla = t; sarsintilar = []; salla(); }
        }
      }
      sonIvme = { x: a.x, y: a.y, z: a.z };
    });
    addEventListener('deviceorientation', (e) => {
      if (e.gamma != null) egim = sinirla(e.gamma, -45, 45);
      if (e.beta != null && Math.abs(e.beta) > 155) {
        if (!asagiBas) asagiBas = Date.now();
        else if (Date.now() - asagiBas > 1200 && Date.now() - sonAsagi > 30000 && mod === 'normal') { sonAsagi = Date.now(); tepki('yuz_asagi'); }
      } else asagiBas = 0;
    });
  }
  function salla() {
    if (kizdir(25)) return;
    yuz('sersem', 3000); sinif('sersem', 2900);
    Ses.efekt('miyav2');
    setTimeout(() => tepki('salla'), 400);
    degis(0, -2);
  }

  // ---------- bakım eylemleri ----------
  let mesgul = false;
  async function mamaVer() {
    if (mod !== 'normal' || mesgul) return;
    bakimGuncelle();
    if (kayit.tokluk > 90) { yuz('kizgin', 1500); tepki('tok'); return; }
    mesgul = true;
    const b = document.createElement('span');
    b.className = 'balik'; b.textContent = '🐟';
    b.style.setProperty('--hedef', `${kedi.getBoundingClientRect().height * 0.47 + 60}px`);
    $('#kedi-alan').appendChild(b);
    yuz('saskin');
    await bekle(700);
    b.remove();
    yuz('yiyor', 1800); Ses.efekt('cigneme'); zipla();
    degis(25, 5);
    await bekle(700);
    tepki('mama');
    kalpler(3, ['🐟', '✨']);
    mesgul = false;
  }

  function uyut() {
    if (mod === 'uyku') return uyan();
    if (mod !== 'normal') return;
    mod = 'uyku';
    govde.classList.add('uyku');
    yuz('uykulu');
    $('#uyku-dugme').innerHTML = '<span>☀️</span><small>Uyandır</small>';
    tepki('uyu');
  }
  function uyan() {
    if (mod !== 'uyku') return;
    mod = 'normal';
    govde.classList.remove('uyku');
    $('#uyku-dugme').innerHTML = '<span>🌙</span><small>Uyut</small>';
    yuz('saskin', 1100); zipla();
    Ses.efekt('miyav2');
    setTimeout(() => tepki('uyan'), 300);
  }

  // ---------- lazer oyunu ----------
  const lazer = { x: 0, y: 0, yakin: 0, skor: 0, bekleme: 0, baslangic: 0, yorgun: false };
  function lazerNokta() { $('#lazer-nokta').style.transform = `translate(${lazer.x}px, ${lazer.y}px)`; }
  function lazerBasla() {
    if (mod !== 'normal') return;
    mod = 'lazer';
    govde.classList.add('lazer');
    goster($('#lazer-katman'), true);
    const r = kedi.getBoundingClientRect();
    Object.assign(lazer, { x: innerWidth * 0.5, y: Math.max(40, r.top - 40), yakin: 0, skor: 0, bekleme: 0, baslangic: performance.now(), yorgun: false });
    $('#lazer-skor').textContent = '0';
    lazerNokta();
    yuz('saskin', 1200);
    tepki('lazer_basla');
  }
  function lazerBitir(yoruldu = false) {
    if (mod !== 'lazer') return;
    mod = 'normal';
    govde.classList.remove('lazer');
    goster($('#lazer-katman'), false);
    degis(0, Math.min(20, lazer.skor * 3));
    sonEtkilesim = Date.now();
    if (yoruldu) { yuz('uykulu', 3500); tepki('lazer_bitti'); } else yuz('mutlu', 1200);
  }
  function lazerYakala() {
    lazer.skor++; lazer.yakin = 0; lazer.bekleme = 1.2;
    $('#lazer-skor').textContent = String(lazer.skor);
    zipla(); yuz('mutlu', 1000); kalpler(4, ['🔴', '✨', '💛']);
    Ses.efekt(rastgele(MIYAVLAR));
    degis(0, 3);
    if (!konusuyor && !lazer.yorgun && (lazer.skor === 1 || lazer.skor % 3 === 0)) setTimeout(() => tepki('lazer_yakala'), 400);
  }
  function lazerKur() {
    const k = $('#lazer-katman');
    const tasi = (e) => {
      if (e.target.closest('button')) return;
      lazer.x = e.clientX; lazer.y = e.clientY; lazerNokta();
    };
    k.addEventListener('pointerdown', tasi);
    k.addEventListener('pointermove', tasi);
    $('#lazer-bitir').addEventListener('click', () => lazerBitir(false));
  }

  // ---------- trip soruları ve boşta kalma ----------
  let soruAcik = null, soruZaman = null, sonEtkilesim = Date.now(), bostaBekleme = 22000, bostaSayisi = 0;
  const sorulan = new Set();
  async function soruSor(s) {
    soruAcik = s; sorulan.add(s.id);
    $('#soru-evet').textContent = s.evet;
    $('#soru-hayir').textContent = s.hayir;
    goster($('#dolap'), false);
    goster($('#eylemler'), false);
    goster($('#soru'), true);
    yuz('saskin');
    clearTimeout(soruZaman);
    soruZaman = setTimeout(() => { if (soruAcik === s) soruKapat(); }, 25000);
    await soyle(s.soru, `soru_${s.id}`);
  }
  function soruKapat() {
    soruAcik = null;
    goster($('#soru'), false);
    goster($('#eylemler'), true);
    yuz('normal');
  }
  function soruCevap(evet) {
    const s = soruAcik;
    if (!s) return;
    soruKapat();
    sonEtkilesim = Date.now();
    const yz = evet ? s.yuz_evet : s.yuz_hayir;
    yuz(yz, yz === 'kus' ? 8000 : 3000);
    if (yz === 'ask') { kalpler(8); Ses.efekt('trill'); degis(0, 8); }
    else if (yz === 'kus' || yz === 'kizgin') { Ses.efekt('tisla'); degis(0, -5); }
    else { zipla(); degis(0, 4); }
    soyle(evet ? s.cevap_evet : s.cevap_hayir, `soru_${s.id}_${evet ? 'evet' : 'hayir'}`);
  }
  function bostaKontrol() {
    if (mod !== 'normal' || konusuyor || soruAcik || mesgul || bas) return;
    if (Date.now() - sonEtkilesim < bostaBekleme) return;
    sonEtkilesim = Date.now();
    bostaBekleme = 20000 + Math.random() * 20000;
    if (++bostaSayisi > 8) return;
    const kalan = veri.sorular.filter((s) => !sorulan.has(s.id));
    if (kalan.length && Math.random() < 0.45) soruSor(rastgele(kalan));
    else { yuz('saskin', 900); zipla(); tepki('bosta'); }
  }

  // Uygulamadan çıkıp dönünce / telefonu yan yatırınca
  let gizlendi = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { gizlendi = Date.now(); return; }
    if (gizlendi && Date.now() - gizlendi > 20000 && mod === 'normal') {
      sonEtkilesim = Date.now();
      setTimeout(() => { yuz('kizgin', 1800); tepki('sekme_donus'); }, 700);
    }
  });
  const yatay = window.matchMedia && matchMedia('(orientation: landscape)');
  if (yatay) {
    const yanDegisti = (e) => { if (e.matches && mod === 'normal' && 'ontouchstart' in window) { yuz('sersem', 2000); tepki('yan'); } };
    if (yatay.addEventListener) yatay.addEventListener('change', yanDegisti); else if (yatay.addListener) yatay.addListener(yanDegisti);
  }

  // ---------- hareket döngüsü (eğim, lazer kovalama, sinir sönümü) ----------
  let kx = 0, ky = 0, kr = 0, onceki = performance.now();
  function dongu(t) {
    const dt = Math.min(0.05, (t - onceki) / 1000); onceki = t;
    sinir = Math.max(0, sinir - dt * 7);
    if (sinir < 30) uyari1 = false;
    if (sinir < 50) uyari2 = false;
    let hx = egim * 1.1, hy = 0, hr = egim * 0.3;
    if (mod === 'lazer') {
      const r = kedi.getBoundingClientRect();
      const merkezX = r.left + r.width / 2 - kx;
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.55;
      hx = sinirla(lazer.x - merkezX, -innerWidth * 0.3, innerWidth * 0.3);
      hy = lazer.y < r.top ? -Math.min(36, (r.top - lazer.y) * 0.25) : 0;
      hr = sinirla((lazer.x - cx) * 0.04, -12, 12);
      gozBak(lazer.x, lazer.y);
      lazer.bekleme = Math.max(0, lazer.bekleme - dt);
      const yakin = Math.hypot(lazer.x - cx, lazer.y - cy) < r.width * 0.5;
      lazer.yakin = yakin && !lazer.bekleme ? lazer.yakin + dt : Math.max(0, lazer.yakin - dt * 2);
      if (lazer.yakin > 0.45) lazerYakala();
      const sure = (t - lazer.baslangic) / 1000;
      if (sure > 30 && !lazer.yorgun) { lazer.yorgun = true; yuz('sersem', 2500); tepki('lazer_yorgun'); }
      if (sure > 45) lazerBitir(true);
    } else if (egim && mod === 'normal') {
      $('#pupiller').style.transform = `translate(${(egim / 45) * 3.5}px, 0)`;
    }
    const hiz = mod === 'lazer' ? 0.1 : 0.08;
    kx += (hx - kx) * hiz; ky += (hy - ky) * 0.15; kr += (hr - kr) * 0.1;
    kediDis.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px) rotate(${kr.toFixed(2)}deg)`;
    requestAnimationFrame(dongu);
  }

  async function basla() {
    dolapKur();
    renkUygula(kayit.renk || RENKLER[1]);
    aksUygula(kayit.aks || 'yok');
    zeminUygula(kayit.zemin || 'oda');
    if (gelistirici) {
      const s = $('#sifirla');
      goster(s, true);
      s.addEventListener('click', () => { localStorage.removeItem(ANAHTAR); location.reload(); });
    }
    veri = await fetch('cumleler.json', { cache: 'no-cache' }).then((r) => r.json());
    const kutu = $('#isimler');
    veri.isimler.forEach((isim) => {
      const b = document.createElement('button');
      b.className = 'isim'; b.textContent = isim;
      b.addEventListener('click', () => isimSec(isim));
      kutu.appendChild(b);
    });
    $('#uyandir').addEventListener('click', uyandir);
    $('#onay-evet').addEventListener('click', onayla);
    $('#onay-hayir').addEventListener('click', () => {
      secilen = null; goster($('#onay'), false); goster($('#isimler'), true);
      tepki('yeniden');
    });
    $('#soru-evet').addEventListener('click', () => soruCevap(true));
    $('#soru-hayir').addEventListener('click', () => soruCevap(false));
    document.querySelectorAll('#eylemler button').forEach((b) => b.addEventListener('click', () => {
      const e = b.dataset.eylem;
      if (e === 'mama') mamaVer();
      else if (e === 'lazer') lazerBasla();
      else if (e === 'uyku') uyut();
      else if (e === 'dolap') $('#dolap').classList.toggle('gizli');
    }));
    dokunmaKur();
    lazerKur();
    setInterval(() => { if (kayit.sahip) bakimGuncelle(); }, 60000);
    setInterval(bostaKontrol, 1000);
    requestAnimationFrame(dongu);
  }

  basla();
})();
