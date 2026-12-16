// Kayıt deposu. Aynı kayıt üç yerde durur: asıl, bu açılıştan önceki sağlam kopya ve IndexedDB aynası.
// Biri silinir ya da bozulursa açılışta ötekinden geri gelir. `no` her yazışta artar; NFC her okutmada yeni sekme
// açtığı için eski bir sekme daha yeni bir kaydın üstüne yazamaz.
const ASIL = 'miyav.v2', KOPYA = 'miyav.v2.kopya', ONCEKI = 'miyav.v2.onceki';
const coz = (m) => { try { const h = JSON.parse(m); return h && typeof h === 'object' && !Array.isArray(h) ? h : null; } catch { return null; } };

export function depo(ls, idb = null) {
  const al = (a) => { try { return coz(ls.getItem(a)); } catch { return null; } };
  const koy = (a, m) => { try { ls.setItem(a, m); return true; } catch { return false; } };
  const sil = (a) => { try { ls.removeItem(a); } catch {} };
  return {
    ASIL,
    async oku() {
      const asil = al(ASIL);
      if (asil?.sahip) { koy(KOPYA, JSON.stringify(asil)); idb?.yaz(asil); return asil; }
      const kopya = al(KOPYA), ayna = kopya?.sahip ? null : await idb?.oku(), k = kopya?.sahip ? kopya : ayna?.sahip ? ayna : null;
      if (k) koy(ASIL, JSON.stringify(k));
      return k || asil || {};
    },
    // Yazdıysa true, yer yoksa false; başka sekme daha yeni bir kayıt yazmışsa o kaydı döndürür (üstüne yazmaz).
    yaz(k) {
      const var1 = al(ASIL);
      if (var1?.sahip && (var1.no || 0) > (k.no || 0)) return var1;
      k.no = (k.no || 0) + 1;
      const oldu = koy(ASIL, JSON.stringify(k)); if (k.sahip) idb?.yaz(k);
      return oldu;
    },
    simdi: () => al(ASIL),
    // Başka telefondan gelen kaydı yerleştirir; buradaki kayıt "önceki" olarak saklanır.
    async degistir(yeni) {
      const eski = al(ASIL); if (eski?.sahip) koy(ONCEKI, JSON.stringify(eski));
      const k = { ...yeni, no: Math.max(eski?.no || 0, yeni.no || 0) + 1 }, m = JSON.stringify(k), oldu = koy(ASIL, m) && koy(KOPYA, m);
      await idb?.yaz(k, true); return oldu;
    },
    onceki: () => { const o = al(ONCEKI); return o?.sahip ? o : null; },
    async temizle() { [ASIL, KOPYA, ONCEKI].forEach(sil); await idb?.sil(); },
  };
}

// IndexedDB aynası: en çok 3 saniyede bir yazar; olmayan ya da takılan tarayıcıda sessizce devre dışı kalır.
export function ayna() {
  if (typeof indexedDB === 'undefined') return null;
  let son = 0, bekleyen = null, zaman = 0;
  const ac = new Promise((r) => {
    setTimeout(r, 1500, null);
    try { const i = indexedDB.open('miyav', 1); i.onupgradeneeded = () => i.result.createObjectStore('kayit'); i.onsuccess = () => r(i.result); i.onerror = () => r(null); } catch { r(null); }
  });
  const is = async (tur, f) => {
    const db = await ac; if (!db) return null;
    return new Promise((r) => { setTimeout(r, 1500, null); try { const t = db.transaction('kayit', tur), i = f(t.objectStore('kayit')); t.oncomplete = () => r(i.result ?? null); t.onerror = t.onabort = () => r(null); } catch { r(null); } });
  };
  const yolla = () => { clearTimeout(zaman); zaman = 0; const m = bekleyen; bekleyen = null; son = Date.now(); return m ? is('readwrite', (d) => d.put(m, 'son')) : null; };
  return {
    oku: async () => coz(await is('readonly', (d) => d.get('son'))),
    yaz(k, hemen = false) { bekleyen = JSON.stringify(k); if (hemen || Date.now() - son > 3000) return yolla(); if (!zaman) zaman = setTimeout(yolla, 3000); return null; },
    sil() { bekleyen = null; clearTimeout(zaman); zaman = 0; return is('readwrite', (d) => d.delete('son')); },
  };
}
