"""Стикерүүдийг PNG (512x512, тунгалаг дэвсгэр) болон SVG файл болгож, ZIP үүсгэнэ. Мөн аппын дүрс тэмдгүүдийг гаргана.
Ажиллуулах:  pip install playwright && playwright install chromium
            python tools/export_stickers.py      (төслийн үндсэн хавтаснаас)
"""
import http.server, threading, functools, os, zipfile, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = functools.partial(Q, directory=ROOT)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/tools/render.html'
os.makedirs(f'{ROOT}/stickers/png', exist_ok=True); os.makedirs(f'{ROOT}/stickers/svg', exist_ok=True); os.makedirs(f'{ROOT}/icons', exist_ok=True)
exe = os.environ.get('CHROME')
with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': exe} if exe else {}))
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.goto(url); pg.wait_for_function('window.ready'); pg.wait_for_timeout(300)
    ids = pg.evaluate('IDS')
    for i in ids:
        svg = pg.evaluate(f'render({i!r})')
        open(f'{ROOT}/stickers/svg/{i}.svg', 'w', encoding='utf-8').write(svg)
        pg.locator('#s').screenshot(path=f'{ROOT}/stickers/png/{i}.png', omit_background=True)
    with zipfile.ZipFile(f'{ROOT}/stickers/mongol-mood-stickers.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        for i in ids: z.write(f'{ROOT}/stickers/png/{i}.png', f'mongol-mood-stickers/{i}.png')
    fav = pg.evaluate("ger('happy')")
    open(f'{ROOT}/icons/favicon.svg', 'w', encoding='utf-8').write(fav.replace('aria-hidden="true"', '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1) if 'xmlns' not in fav else fav)
    for name, size, pad in [('icon-512', 512, '78%'), ('maskable-512', 512, '62%'), ('icon-192', 192, '78%'), ('apple-touch-icon', 180, '72%')]:
        pg.evaluate(f'icon({pad!r})'); pg.set_viewport_size({'width': 512, 'height': 512})
        pg.locator('#ic').screenshot(path=f'{ROOT}/icons/{name}.png')
        if size != 512:
            from PIL import Image
            Image.open(f'{ROOT}/icons/{name}.png').resize((size, size), Image.LANCZOS).save(f'{ROOT}/icons/{name}.png')
    pg.set_viewport_size({'width': 1200, 'height': 630}); pg.evaluate('og()'); pg.wait_for_timeout(200)
    pg.locator('#og').screenshot(path=f'{ROOT}/icons/og.png')
    b.close()
print(f'{len(ids)} стикер гаргалаа')
