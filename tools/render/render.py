"""Render procedural architectural visualisations to public/images/*.png
.
Usage: python3 tools/render/render.py [name ...]   (run from project root)"""
import sys, subprocess, time, io, random
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageFilter, ImageDraw
import numpy as np

JOBS = {
 # name: (scene, variant, w, h)
 'hero-villa-dusk': ('villa','b',2000,1250),
 'villa-day': ('villa','a',1600,1000),
 'tower-day': ('tower','a',1200,1500),
 'tower-dusk': ('tower','b',1600,1000),
 'resort-dusk': ('resort','a',1600,1000),
 'clinic-day': ('clinic','a',1600,1000),
 'campus-day': ('campus','a',1600,1000),
 'industrial-day': ('industrial','a',1600,1000),
 'construction': ('construction','a',1600,1000),
 'construction-early': ('construction','b',1200,1500),
 'interior-light': ('interior','a',1600,1000),
 'interior-warm': ('interior','b',1200,1500),
 'landscape-court': ('landscape','a',1600,1000),
 'mep-ceiling': ('mep','a',1600,1000),
 'stone-detail': ('detail','a',1200,1500),
 'massing-model': ('model','a',1600,1000),
 'stair-light': ('stair','a',1000,1300),
 'facade-fins': ('fins','a',1600,1000),
}

def post(png: bytes, out: Path):
    im = Image.open(io.BytesIO(png)).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - w/2)/(w/2))**2 + ((yy - h/2)/(h/2))**2)
    a *= (1 - 0.28 * np.clip(d - 0.35, 0, 1)**1.6)[..., None]          # vignette
    a += np.random.normal(0, 3.2, a.shape[:2])[..., None]               # film grain
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    im.save(out, 'WEBP', quality=82, method=6)

def main():
    names = sys.argv[1:] or list(JOBS)
    root = Path('.').resolve()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--bind', '127.0.0.1'], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    out = root / 'public/images'; out.mkdir(parents=True, exist_ok=True)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
            for n in names:
                sc, v, w, h = JOBS[n]
                pg = b.new_page(viewport={'width': w, 'height': h})
                errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.goto(f'http://127.0.0.1:8765/tools/render/render.html?scene={sc}&v={v}&w={w}&h={h}')
                pg.wait_for_function('window.__done === true', timeout=180000)
                post(pg.screenshot(), out / f'{n}.png
')
                print('ok', n, errs[:2]); pg.close()
            b.close()
    finally:
        srv.terminate()

main()
