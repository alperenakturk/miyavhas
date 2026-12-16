#!/usr/bin/env python3
"""Ses dosyalarını telefona hazırlar ve yazının sesle birlikte akması için zaman çizelgesi çıkarır.

  python3 -I araclar/zaman_uret.py          # yeni/değişen dosyaları işler, ses/zaman.json'u yazar
  python3 -I araclar/zaman_uret.py --rapor  # hiçbir şey yazmaz, şüpheli dosyaları listeler

ses_uret.py ile yeni cümle ürettikten sonra bir kere çalıştır. ffmpeg gerekir.

1) Dosya 70 kbps'ten büyükse: baştaki sessizliği kırpar, ses düzeyini eşitler, 64 kbps yapar.
2) Cümledeki noktalama yerlerini sesteki duraklamalarla eşleştirir.
   zaman.json: { dosya: [[harf sırası, saniye], …] }; aradaki harfler app tarafında eşit dağıtılır.
"""
import array, json, math, pathlib, re, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parent.parent
SES = KOK / "ses"
sys.path.insert(0, str(KOK / "araclar"))
import ses_uret  # noqa: E402

KARE = 0.01  # saniye
HEDEF_LUFS = -17.0


def calistir(*a, **k):
    return subprocess.run(a, capture_output=True, check=True, **k)


def bit_hizi(yol):
    return int(calistir("ffprobe", "-v", "error", "-show_entries", "format=bit_rate", "-of", "csv=p=0", str(yol)).stdout or 0)


def zarf(yol):
    """10 ms'lik karelerin desibel değeri."""
    pcm = array.array("h", calistir("ffmpeg", "-v", "error", "-i", str(yol), "-ac", "1", "-ar", "8000", "-f", "s16le", "-").stdout)
    n = int(8000 * KARE)
    return [10 * math.log10(sum(x * x for x in pcm[i:i + n]) / n + 1) for i in range(0, len(pcm) - n, n)]


def sesli(db):
    """(ilk kare, son kare, duraklamalar[(bas, son)])"""
    tepe = sorted(db)[int(len(db) * 0.95)]
    esik = tepe - 27
    acik = [i for i, d in enumerate(db) if d > esik]
    bas, son = acik[0], acik[-1] + 1
    dur, i = [], bas
    while i < son:
        if db[i] <= esik:
            j = i
            while j < son and db[j] <= esik:
                j += 1
            if j - i >= 8:
                dur.append((i, j))
            i = j
        else:
            i += 1
    return bas, son, dur


def hazirla(yol):
    if bit_hizi(yol) <= 70000:
        return
    bas = max(0, sesli(zarf(yol))[0] * KARE - 0.04)
    olcum = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(yol), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", olcum)[-1])
    kazanc = max(-12, min(12, HEDEF_LUFS - lufs))
    gecici = yol.with_suffix(".yeni.mp3")
    calistir("ffmpeg", "-v", "error", "-y", "-ss", f"{bas:.3f}", "-i", str(yol), "-af", f"volume={kazanc:.2f}dB,alimiter=limit=0.89:level=false",
             "-ac", "1", "-ar", "44100", "-b:a", "64k", str(gecici))
    gecici.replace(yol)


def agirlik(h):
    h = h.lower()
    if h in "aeıioöuüâî":
        return 1.0
    if h in "ōūā":
        return 1.8
    if h.isdigit():
        return 4.0
    if h.isalpha():
        return 2.2 if ord(h) > 0x2E80 else 0.62
    return 0.12 if h == " " else 0.0


def hizala(metin, db):
    """Noktalama yerlerini duraklamalarla eşleştirir (dinamik programlama)."""
    bas, son, dur = sesli(db)
    yer = [m.end() for m in re.finditer(r"[.!?…,:”]+(?=\s)|\n+", metin)]
    cum = [0.0]
    for h in metin:
        cum.append(cum[-1] + agirlik(h))
    konusma = (son - bas) - sum(b - a for a, b in dur)
    hiz = konusma / (cum[-1] or 1)
    # sessizlikler çıkarılmış zaman
    def net(k):
        a = dur[k][0] - bas
        return a - sum(b - x for x, b in dur[:k])
    en = {(-1, -1): (0.0, None)}
    sira = [(-1, -1)]
    for i, y in enumerate(yer):
        for k in range(len(dur)):
            iyi = None
            for (pi, pk) in sira:
                if pi >= i or pk >= k:
                    continue
                w = (cum[y] - (cum[yer[pi]] if pi >= 0 else 0)) * hiz
                g = net(k) - (net(pk) if pk >= 0 else 0)
                atla = sum(22 if metin[yer[q] - 1] in ".!?…" else 7 for q in range(pi + 1, i))
                bos = sum(min(40, (dur[q][1] - dur[q][0])) * 0.5 for q in range(pk + 1, k))
                m = en[(pi, pk)][0] + (g - w) ** 2 / (w + 12) + atla + bos
                if iyi is None or m < iyi[0]:
                    iyi = (m, (pi, pk))
            if iyi:
                en[(i, k)] = iyi
                sira.append((i, k))
    def kapanis(d):
        pi, pk = d
        w = (cum[-1] - (cum[yer[pi]] if pi >= 0 else 0)) * hiz
        g = konusma - (net(pk) if pk >= 0 else 0)
        atla = sum(22 if metin[yer[q] - 1] in ".!?…" else 7 for q in range(pi + 1, len(yer)))
        bos = sum(min(40, (b - a)) * 0.5 for a, b in dur[pk + 1:])
        return en[d][0] + (g - w) ** 2 / (w + 12) + atla + bos
    d = min(sira, key=kapanis)
    maliyet = kapanis(d)
    yol = []
    while d != (-1, -1):
        yol.append(d)
        d = en[d][1]
    nokta = [[0, bas * KARE]]
    for i, k in reversed(yol):
        sonra = yer[i]
        while sonra < len(metin) and metin[sonra].isspace():
            sonra += 1
        nokta += [[yer[i], dur[k][0] * KARE], [sonra, dur[k][1] * KARE]]
    nokta.append([len(metin), son * KARE])
    return [[a, round(t, 2)] for a, t in nokta], maliyet / (len(metin) ** 0.5), len(yol), len(yer)


def main():
    rapor = "--rapor" in sys.argv
    liste = ses_uret.hepsi()
    cikti, supheli, eksik = {}, [], []
    for ad, metin in liste:
        yol = SES / f"{ad}.mp3"
        if not yol.exists() or yol.stat().st_size < 4000:
            eksik.append(ad)
            continue
        if not rapor:
            hazirla(yol)
        db = zarf(yol)
        z, puan, es, top = hizala(metin, db)
        cikti[ad] = z
        hiz = len(metin) / (z[-1][1] - z[0][1])
        if hiz < 7 or hiz > 22 or puan > 12:
            supheli.append(f"{ad}: {hiz:.1f} harf/sn, uyumsuzluk {puan:.1f}, duraklama {es}/{top}")
    if not rapor:
        for ad in ses_uret.efektler():
            hazirla(SES / f"{ad}.mp3")
        (SES / "zaman.json").write_text(json.dumps(cikti, ensure_ascii=False, separators=(",", ":")).replace('],"', '],\n"') + "\n", encoding="utf-8")
    print(f"{len(cikti)} ses, eksik: {eksik or 'yok'}")
    print("\n".join(supheli) or "şüpheli yok")


if __name__ == "__main__":
    main()
