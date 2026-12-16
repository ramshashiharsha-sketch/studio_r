"""Turn the static export (out/) into a preview that runs from a sub-folder (preview/).

Used for hosting the preview as a Claude artifact, where files are served under a
versioned path and names starting with "_" are reserved. Run after:
    STATIC_EXPORT=1 npx next build
then:
    python3 tools/preview/make_preview.py
"""
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC, DST = ROOT / "out", ROOT / "preview"

# Computes the artifact root, adds <base> so relative asset paths resolve there, and turns
# internal links into full page loads inside that root (the client router assumes "/").
BOOT = """<script>(function(){var p=location.pathname,m=p.match(/^\\/_f\\/[^/]+\\//),r=m?m[0]:"/";
document.write('<base href="'+r+'">');
document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(!a)return;
var h=a.getAttribute("href");if(!h||h.charAt(0)!=="/"||h.charAt(1)==="/"||a.target==="_blank")return;
e.preventDefault();e.stopImmediatePropagation();var parts=h.split("#"),path=parts[0].replace(/^\\//,"");
if(path&&path.slice(-1)!=="/")path+="/";location.href=r+path+location.search+(parts[1]?"#"+parts[1]:"");},true);})();</script>"""

if DST.exists():
    shutil.rmtree(DST)
shutil.copytree(SRC, DST)
(DST / "_next").rename(DST / "n")

for p in sorted(DST.rglob("*"), reverse=True):
    rel = p.relative_to(DST)
    if any(part.startswith("_") for part in rel.parts) or rel.parts[0] == "404":
        if p.is_dir():
            shutil.rmtree(p, ignore_errors=True)
        elif p.exists():
            p.unlink()

for p in DST.rglob("*"):
    if p.suffix not in {".html", ".txt", ".js", ".css"} or not p.is_file():
        continue
    s = p.read_text(encoding="utf-8")
    t = s.replace("/_next/", "n/").replace('"/images/', '"images/').replace('"/videos/', '"videos/').replace("url(/images/", "url(images/")
    if p.suffix == ".html" and "<head>" in t:
        t = t.replace("<head>", "<head>" + BOOT, 1)
    if t != s:
        p.write_text(t, encoding="utf-8")

print("files:", sum(1 for f in DST.rglob("*") if f.is_file()))
