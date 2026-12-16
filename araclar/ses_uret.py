#!/usr/bin/env python3
"""cumleler.json'daki her cümle ve efekt için ElevenLabs ile MP3 üretir (ses/ klasörüne).

API anahtarı hiçbir dosyaya yazılmaz. Sırayla şuralara bakılır:
  1) ELEVENLABS_API_KEY ortam değişkeni
  2) macOS Anahtar Zinciri'nde "elevenlabs" adlı kayıt
     (bir kere: security add-generic-password -a "$USER" -s elevenlabs -w   → anahtarı sorar)

Kullanım:
  python3 -I araclar/ses_uret.py --say                       # kaç dosya / kaç karakter
  python3 -I araclar/ses_uret.py --liste                     # hesabındaki seslerin adı + ID'si
  python3 -I araclar/ses_uret.py --ses ID --deneme "Miyav!"  # tek deneme -> ses/deneme.mp3
  python3 -I araclar/ses_uret.py --ses ID                    # bütün cümleler (var olanları atlar)
  python3 -I araclar/ses_uret.py --ses ID --sadece giris onay_nevin
  python3 -I araclar/ses_uret.py --efekt                     # miyav, mırr vb. efektler
  python3 -I araclar/ses_uret.py --oyun --say                # oyunla gelen ek cümleler (oyun.json; ayrı karakter harcar)
  python3 -I araclar/ses_uret.py --oyun --ses ID             # o ek cümleleri üret
"""
import argparse, json, os, pathlib, subprocess, sys, urllib.error, urllib.request

KOK = pathlib.Path(__file__).resolve().parent.parent
SES = KOK / "ses"
API = "https://api.elevenlabs.io/v1"


def slug(s: str) -> str:
    s = s.translate(str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")).lower()
    return "".join(c for c in s if c.isascii() and c.isalnum())


def isler(veri):
    """(dosya_adı, metin) listesi; app.js ile aynı adlandırma."""
    k = veri["kedi"]
    dolu = lambda m, isim="": m.replace("{isim}", isim).replace("{kedi}", k)
    out = [("giris", dolu(veri["giris"]))]
    for anahtar, kalip in veri["isimli"].items():
        for isim in veri["isimler"]:
            k = kalip if isinstance(kalip, str) else kalip[veri["cinsiyet"][isim]]
            out.append((f"{anahtar}_{slug(isim)}", dolu(k, isim)))
    for kat, liste in veri["tepki"].items():
        for i, m in enumerate(liste, 1):
            out.append((f"{kat}_{i:02d}", dolu(m)))
    for s in veri.get("sorular", []):
        out += [(f"soru_{s['id']}", s["soru"]),
                (f"soru_{s['id']}_evet", s["cevap_evet"]),
                (f"soru_{s['id']}_hayir", s["cevap_hayir"])]
    return out


def oyun_isleri(veri):
    """oyun.json'dan gelen cümleler, rüyalar ve şarkılar."""
    ek = json.loads((KOK / "oyun.json").read_text(encoding="utf-8"))
    liste = [(f"{kat}_{i:02d}", m.replace("{kedi}", veri["kedi"])) for kat, l in ek["tepki"].items() for i, m in enumerate(l, 1)]
    liste += [(f"ruya_{i:02d}", r["metin"]) for i, r in enumerate(ek["ruyalar"], 1)]
    tonlar = (("ja", "singing softly, sweet melodic lullaby"), ("tr", "singing, same melody, playful"), ("en", "singing, same melody, warm finale"))
    for s in ek["sarkilar"]:  # üç dilde, tek parça hâlinde söylenir
        liste.append((f"sarki_{s['id']}", "\n\n".join(f"[{ton}] ♪ " + " ♪\n".join(s[d]) + " ♪" for d, ton in tonlar)))
    return liste


def hepsi():
    """zaman_uret.py için: bütün sesli metinler, ekranda göründüğü gibi (şarkılarda yönerge ve nota yok)."""
    veri = json.loads((KOK / "cumleler.json").read_text(encoding="utf-8"))
    ek = json.loads((KOK / "oyun.json").read_text(encoding="utf-8"))
    sarki = {f"sarki_{s['id']}": "\n\n".join("\n".join(s[d]) for d in ("ja", "tr", "en")) for s in ek["sarkilar"]}
    return isler(veri) + [(ad, sarki.get(ad, m)) for ad, m in oyun_isleri(veri)]


def efektler():
    return list(json.loads((KOK / "cumleler.json").read_text(encoding="utf-8"))["efekt"])


def anahtar_al():
    k = os.environ.get("ELEVENLABS_API_KEY")
    if k:
        return k.strip()
    try:
        r = subprocess.run(["security", "find-generic-password", "-s", "elevenlabs", "-w"],
                           capture_output=True, text=True, check=True)
        return r.stdout.strip() or None
    except Exception:
        return None


def istek(yol, anahtar, govde=None, kabul="audio/mpeg"):
    req = urllib.request.Request(
        f"{API}{yol}", method="POST" if govde is not None else "GET",
        data=json.dumps(govde).encode() if govde is not None else None,
        headers={"xi-api-key": anahtar, "Content-Type": "application/json", "Accept": kabul},
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs hatası {e.code}: {e.read().decode(errors='replace')[:400]}")


def konus(metin, ses_id, model, anahtar):
    return istek(f"/text-to-speech/{ses_id}?output_format=mp3_44100_128", anahtar, {
        "text": metin, "model_id": model,
        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},  # sitede onaylanan denemenin ayarları
    })


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--ses", help="ElevenLabs voice_id")
    p.add_argument("--model", default="eleven_v4")
    p.add_argument("--deneme", help="tek cümle dene -> ses/deneme.mp3")
    p.add_argument("--sadece", nargs="*", help="yalnızca bu dosya adları")
    p.add_argument("--yeniden", action="store_true", help="var olanları da yeniden üret")
    p.add_argument("--efekt", action="store_true", help="efektleri üret")
    p.add_argument("--liste", action="store_true", help="hesaptaki sesleri listele")
    p.add_argument("--say", action="store_true")
    p.add_argument("--oyun", action="store_true", help="cumleler.json yerine oyun.json'daki ek cümleler")
    a = p.parse_args()

    veri = json.loads((KOK / "cumleler.json").read_text(encoding="utf-8"))
    liste = oyun_isleri(veri) if a.oyun else isler(veri)
    if a.say:
        print(f"{len(liste)} konuşma dosyası, {sum(len(m) for _, m in liste)} karakter; {len(veri['efekt'])} efekt")
        return

    anahtar = anahtar_al()
    if not anahtar:
        sys.exit('API anahtarı bulunamadı. Bir kere şunu çalıştır: security add-generic-password -a "$USER" -s elevenlabs -w')
    SES.mkdir(exist_ok=True)

    if a.liste:
        for v in json.loads(istek("/voices", anahtar, kabul="application/json"))["voices"]:
            print(f"{v['voice_id']}  {v['name']}  ({v.get('category', '')})")
        return

    if a.efekt:
        for ad, e in veri["efekt"].items():
            if a.sadece and ad not in a.sadece:
                continue
            hedef = SES / f"{ad}.mp3"
            if hedef.exists() and not a.yeniden:
                continue
            hedef.write_bytes(istek("/sound-generation", anahtar,
                                    {"text": e["tarif"], "duration_seconds": e["sure"], "prompt_influence": 0.5}))
            print("✓", ad)
        return

    if not a.ses:
        sys.exit("--ses <VOICE_ID> gerekli (ID'leri görmek için --liste)")
    if a.deneme:
        (SES / "deneme.mp3").write_bytes(konus(a.deneme, a.ses, a.model, anahtar))
        print("✓ ses/deneme.mp3")
        return

    for ad, metin in liste:
        if a.sadece and ad not in a.sadece:
            continue
        hedef = SES / f"{ad}.mp3"
        if hedef.exists() and not a.yeniden:
            continue
        hedef.write_bytes(konus(metin, a.ses, a.model, anahtar))
        print("✓", ad)


if __name__ == "__main__":
    main()
