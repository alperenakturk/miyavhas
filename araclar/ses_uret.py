#!/usr/bin/env python3
"""cumleler.json'daki her cümle için ElevenLabs ile MP3 üretir (ses/ klasörüne).

API anahtarı yalnızca ortam değişkeninden okunur, hiçbir dosyaya yazılmaz:
    export ELEVENLABS_API_KEY=...        (bu terminalde)
    python3 -I araclar/ses_uret.py --ses <VOICE_ID> --deneme "Miyav! Ben Pamuk."   # tek deneme -> ses/deneme.mp3
    python3 -I araclar/ses_uret.py --ses <VOICE_ID>                                # hepsi (var olanları atlar)
    python3 -I araclar/ses_uret.py --ses <VOICE_ID> --sadece giris onay_nevin      # bazıları
    python3 -I araclar/ses_uret.py --efekt                                         # miyav + mırr efektleri
    python3 -I araclar/ses_uret.py --say                                           # kaç dosya / kaç karakter
"""
import argparse, json, os, pathlib, sys, urllib.request, urllib.error

KOK = pathlib.Path(__file__).resolve().parent.parent
SES = KOK / "ses"
API = "https://api.elevenlabs.io/v1"


def slug(s: str) -> str:
    tr = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")
    s = s.translate(tr).lower()
    return "".join(c for c in s if c.isalnum() and c.isascii())


def isler(veri):
    """(dosya_adı, metin) listesi — app.js ile aynı adlandırma."""
    k = veri["kedi"]
    out = [("giris", veri["giris"].replace("{kedi}", k))]
    for anahtar, kalip in veri["isimli"].items():
        for isim in veri["isimler"]:
            out.append((f"{anahtar}_{slug(isim)}", kalip.replace("{isim}", isim).replace("{kedi}", k)))
    for i, m in enumerate(veri["genel"], 1):
        out.append((f"genel_{i:02d}", m.replace("{kedi}", k)))
    return out


def istek(yol, govde, anahtar):
    req = urllib.request.Request(
        f"{API}{yol}", data=json.dumps(govde).encode(), method="POST",
        headers={"xi-api-key": anahtar, "Content-Type": "application/json", "Accept": "audio/mpeg"},
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs hatası {e.code}: {e.read().decode(errors='replace')[:400]}")


def konus(metin, ses_id, model, anahtar):
    return istek(
        f"/text-to-speech/{ses_id}?output_format=mp3_44100_128",
        {"text": metin, "model_id": model,
         "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True}},
        anahtar,
    )


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--ses", help="ElevenLabs voice_id")
    p.add_argument("--model", default="eleven_multilingual_v2")
    p.add_argument("--deneme", help="tek cümle dene -> ses/deneme.mp3")
    p.add_argument("--sadece", nargs="*", help="yalnızca bu dosya adları")
    p.add_argument("--yeniden", action="store_true", help="var olanları da yeniden üret")
    p.add_argument("--efekt", action="store_true", help="miyav + mırr efektlerini üret")
    p.add_argument("--say", action="store_true")
    a = p.parse_args()

    veri = json.loads((KOK / "cumleler.json").read_text(encoding="utf-8"))
    liste = isler(veri)
    if a.say:
        print(f"{len(liste)} dosya, {sum(len(m) for _, m in liste)} karakter")
        return

    anahtar = os.environ.get("ELEVENLABS_API_KEY")
    if not anahtar:
        sys.exit("ELEVENLABS_API_KEY ortam değişkeni yok (export ELEVENLABS_API_KEY=... ile bu terminalde ayarla).")
    SES.mkdir(exist_ok=True)

    if a.efekt:
        for ad, tarif in veri["efekt"].items():
            (SES / f"{ad}.mp3").write_bytes(istek("/sound-generation", {"text": tarif, "duration_seconds": 1.5 if ad == "miyav" else 2.5}, anahtar))
            print("✓", ad)
        return

    if not a.ses:
        sys.exit("--ses <VOICE_ID> gerekli")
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
