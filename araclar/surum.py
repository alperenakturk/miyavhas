#!/usr/bin/env python3
"""Yayından önce çalıştır: python3 -I araclar/surum.py

Kod dosyalarının adresine içeriklerinden çıkan bir sürüm damgası ekler (app.js?v=1a2b3c).
Böylece telefon, güncellemeden sonra eski ve yeni dosyaları karıştırmaz.
"""
import hashlib, pathlib, re

KOK = pathlib.Path(__file__).resolve().parent.parent
DOSYALAR = [KOK / "index.html", KOK / "app.js", *sorted((KOK / "js").glob("*.js"))]
DAMGA = re.compile(r"((?:\./|js/|\./js/)?[\w-]+\.(?:js|css|json))\?v=\w*")

temiz = {d: DAMGA.sub(r"\1", d.read_text(encoding="utf-8")) for d in DOSYALAR}
ozet = hashlib.sha256()
for d in DOSYALAR:
    ozet.update(temiz[d].encode())
for ek in ("style.css", "cumleler.json", "oyun.json", "ses/zaman.json"):
    ozet.update((KOK / ek).read_bytes())
v = ozet.hexdigest()[:8]

for d, m in temiz.items():
    if d.name == "index.html":
        m = re.sub(r'((?:href|src)="(?:js/)?[\w-]+\.(?:js|css))"', rf'\1?v={v}"', m)
    else:
        m = re.sub(r"(from '\./(?:js/)?[\w-]+\.js)'", rf"\1?v={v}'", m)
        m = re.sub(r"'((?:ses/)?[\w-]+\.json)'", rf"'\1?v={v}'", m)
    if m != d.read_text(encoding="utf-8"):
        d.write_text(m, encoding="utf-8")
print("sürüm", v)
