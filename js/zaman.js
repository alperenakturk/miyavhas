// Yazı ile sesi birlikte yürütür. ses/zaman.json: { dosya: [[harf sırası, saniye], …] } (araclar/zaman_uret.py üretir).
// Saniyeyi verince o ana kadar kaç harfin söylendiğini döndürür. Ekrana ve sese dokunmaz; testlidir.
export function yaziYeri(cizelge, uzunluk, sure) {
  let z = Array.isArray(cizelge) && cizelge.length > 1 ? cizelge : null;
  if (!z || z[z.length - 1][0] !== uzunluk) z = [[0, 0], [uzunluk, Math.max(0.2, sure * 0.96)]]; // çizelge yoksa ya da metin değiştiyse süreye böl
  return (t) => {
    if (t <= z[0][1]) return 0;
    for (let i = 1; i < z.length; i++) {
      const [h0, t0] = z[i - 1], [h1, t1] = z[i];
      if (t < t1) return Math.min(uzunluk, Math.ceil(h0 + ((h1 - h0) * (t - t0)) / (t1 - t0 || 1)));
    }
    return uzunluk;
  };
}
