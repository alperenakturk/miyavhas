// Konuşan kedi — tek sayfa, sunucusuz. Sahip ve renk telefonun tarayıcısında (localStorage) tutulur.
(() => {
  const ANAHTAR = 'miyav.v1';
  const RENKLER = ['#ff5d5d', '#ffb86b', '#ffe66b', '#6bff95', '#6bd6ff', '#5d7bff', '#b06bff', '#ff6bd6', '#ffffff'];
  const $ = (s) => document.querySelector(s);
  const govde = document.body;

  // ---------- kayıt ----------
  const kayit = (() => {
    try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch { return {}; }
  })();
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch {} };

  // ---------- yardımcılar ----------
  const slug = (s) => s.toLocaleLowerCase('tr')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .replace(/[^a-z0-9]/g, '');
  const doldur = (m, isim) => m.replaceAll('{isim}', isim || '').replaceAll('{kedi}', veri.kedi);
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  const goster = (el, acik = true) => el.classList.toggle('gizli', !acik);

  function vakit() {
    const s = new Date().getHours();
    if (s >= 5 && s < 11) return 'sabah';
    if (s >= 11 && s < 17) return 'ogle';
    if (s >= 17 && s < 22) return 'aksam';
    return 'gece';
  }

  // ---------- ses ----------
  // iOS'ta ses yalnızca kullanıcının dokunuşuyla açılabildiği için tek bir <audio> nesnesi tekrar tekrar kullanılır.
  const oynatici = new Audio();
  oynatici.preload = 'auto';
  let actx = null;

  function sentetikMiyav() {
    // Ses dosyası yoksa küçük bir yapay miyav.
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime;
      const o = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter();
      o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 2;
      o.frequency.setValueAtTime(520, t);
      o.frequency.linearRampToValueAtTime(880, t + 0.18);
      o.frequency.linearRampToValueAtTime(420, t + 0.55);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(f).connect(g).connect(actx.destination);
      o.start(t); o.stop(t + 0.62);
    } catch {}
    return bekle(650);
  }

  function cal(dosya) {
    // Dosya varsa çalar ve bitince döner; yoksa yapay miyav.
    return new Promise((tamam) => {
      let bitti = false;
      const son = () => { if (!bitti) { bitti = true; temizle(); tamam(true); } };
      const hata = () => { if (!bitti) { bitti = true; temizle(); sentetikMiyav().then(() => tamam(false)); } };
      const temizle = () => { oynatici.removeEventListener('ended', son); oynatici.removeEventListener('error', hata); };
      oynatici.addEventListener('ended', son);
      oynatici.addEventListener('error', hata);
      oynatici.src = `ses/${dosya}.mp3`;
      const p = oynatici.play();
      if (p && p.catch) p.catch(hata);
    });
  }

  // ---------- konuşma ----------
  let konusmaNo = 0;
  async function soyle(metin, dosya) {
    const no = ++konusmaNo;
    const balon = $('#balon'), yazi = $('#balon-metin');
    goster(balon, true);
    yazi.textContent = '';
    govde.classList.add('konusuyor');
    const ses = cal(dosya);
    // harf harf yaz
    for (let i = 1; i <= metin.length; i++) {
      if (no !== konusmaNo) return;
      yazi.textContent = metin.slice(0, i);
      await bekle(28);
    }
    await ses;
    if (no === konusmaNo) govde.classList.remove('konusuyor');
  }

  function kalpler(adet = 5) {
    const r = $('#kedi').getBoundingClientRect();
    for (let i = 0; i < adet; i++) {
      const k = document.createElement('span');
      k.className = 'kalp';
      k.textContent = ['💛', '🩷', '✨', '💜', '🧡'][i % 5];
      k.style.left = `${r.left + r.width / 2 + (Math.random() - 0.5) * r.width * 0.5}px`;
      k.style.top = `${r.top + r.height * 0.35}px`;
      k.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
      k.style.animationDelay = `${i * 0.08}s`;
      document.body.appendChild(k);
      setTimeout(() => k.remove(), 1800);
    }
  }

  function zipla() {
    const k = $('#kedi');
    k.classList.remove('zipla'); void k.offsetWidth; k.classList.add('zipla');
  }

  // ---------- renk ----------
  let gokkusagiZamanlayici = null;
  function renkUygula(r) {
    clearInterval(gokkusagiZamanlayici);
    if (r === 'gokkusagi') {
      let h = 0;
      gokkusagiZamanlayici = setInterval(() => {
        h = (h + 2) % 360;
        document.documentElement.style.setProperty('--renk', `hsl(${h} 95% 68%)`);
      }, 60);
    } else {
      document.documentElement.style.setProperty('--renk', r);
    }
    document.querySelectorAll('.renk').forEach((d) => d.classList.toggle('secili', d.dataset.renk === r));
  }
  function renkleriKur() {
    const kutu = $('#renkler');
    [...RENKLER, 'gokkusagi'].forEach((r) => {
      const d = document.createElement('button');
      d.className = 'renk' + (r === 'gokkusagi' ? ' gokkusagi' : '');
      d.dataset.renk = r;
      d.setAttribute('aria-label', r === 'gokkusagi' ? 'Gökkuşağı' : `Renk ${r}`);
      if (r !== 'gokkusagi') d.style.background = r;
      d.addEventListener('click', () => { kayit.renk = r; kaydet(); renkUygula(r); zipla(); });
      kutu.appendChild(d);
    });
  }

  // ---------- akış ----------
  let veri = null;
  let sira = [];
  let mesgul = false;

  function sonrakiGenel() {
    if (!sira.length) {
      sira = veri.genel.map((_, i) => i).sort(() => Math.random() - 0.5);
      if (sira[0] === kayit.sonGenel) sira.push(sira.shift());
    }
    const i = sira.shift();
    kayit.sonGenel = i; kaydet();
    return i;
  }

  function sahipEkrani() {
    goster($('#isimler'), false);
    goster($('#onay'), false);
    goster($('#renkler'), true);
    goster($('#ipucu'), true);
    kayit.ziyaret = (kayit.ziyaret || 0) + 1; kaydet();
    const s = $('#sayac');
    s.textContent = `${veri.kedi} ile ${kayit.ziyaret}. buluşma`;
    goster(s, true);
  }

  async function uyandir() {
    goster($('#uyandir'), false);
    govde.classList.remove('uyku');
    zipla();
    if (kayit.sahip) {
      sahipEkrani();
      const v = vakit();
      await soyle(doldur(veri.isimli[v], kayit.sahip), `${v}_${slug(kayit.sahip)}`);
    } else {
      await soyle(doldur(veri.giris), 'giris');
      goster($('#isimler'), true);
    }
  }

  let secilen = null;
  async function isimSec(isim) {
    secilen = isim;
    goster($('#isimler'), false);
    goster($('#onay'), true);
    await soyle(doldur(veri.isimli.onay, isim), `onay_${slug(isim)}`);
  }

  async function onayla() {
    if (!secilen) return;
    kayit.sahip = secilen;
    kayit.tarih = new Date().toISOString();
    kaydet();
    goster($('#onay'), false);
    govde.classList.add('mutlu');
    kalpler(9);
    zipla();
    await soyle(doldur(veri.isimli.sahiplendi, secilen), `sahiplendi_${slug(secilen)}`);
    govde.classList.remove('mutlu');
    sahipEkrani();
  }

  async function dokun() {
    if (govde.classList.contains('uyku')) return uyandir();
    if (!kayit.sahip || mesgul) return;
    zipla();
    kalpler(3);
    // her dördüncü dokunuşta önce mırlar
    kayit.dokunus = (kayit.dokunus || 0) + 1; kaydet();
    if (kayit.dokunus % 4 === 0) {
      mesgul = true;
      govde.classList.add('mutlu');
      await cal('mirr');
      govde.classList.remove('mutlu');
      mesgul = false;
    }
    const i = sonrakiGenel();
    soyle(doldur(veri.genel[i], kayit.sahip), `genel_${String(i + 1).padStart(2, '0')}`);
  }

  // Gizli sıfırlama: kediye 5 saniye basılı tut.
  function sifirlamaKur() {
    const k = $('#kedi');
    let z = null, uzun = false;
    const iptal = () => clearTimeout(z);
    k.addEventListener('pointerdown', () => {
      uzun = false;
      z = setTimeout(() => {
        uzun = true;
        if (confirm('Kedinin sahibi sıfırlansın mı? (Yanlış isim seçildiyse)')) {
          localStorage.removeItem(ANAHTAR);
          location.reload();
        }
      }, 5000);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => k.addEventListener(e, iptal));
    k.addEventListener('click', (e) => { if (uzun) { e.preventDefault(); return; } dokun(); });
    k.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  async function basla() {
    govde.classList.add('uyku');
    renkleriKur();
    renkUygula(kayit.renk || RENKLER[1]);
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
      soyle('Peki, tekrar seç bakalım. Kimsin sen?', 'miyav');
    });
    sifirlamaKur();
  }

  basla();
})();
