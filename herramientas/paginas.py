#!/usr/bin/env python3
"""Vuelve a armar las páginas de los lanzamientos con las funciones del generador.

Uso: python3 herramientas/paginas.py todas | carpeta [carpeta...]
Lee generador/catalogo.json (links), generador/fichas.json (textos, canciones y créditos) y datos.js (discos y productos).
Necesita playwright y Google Chrome o Chromium.
"""
import sys, json, os, threading, functools, http.server
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class M(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(M, directory=R))
threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{srv.server_port}/'
cat = json.load(open(R + '/generador/catalogo.json'))['releases']
quiero = sys.argv[1:]
if not quiero: sys.exit(__doc__)
with sync_playwright() as p:
    ruta = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(x)), None)
    b = p.chromium.launch(executable_path=ruta, args=['--no-sandbox']); g = b.new_page()
    g.on('pageerror', lambda e: print('ERROR', e))
    g.route('**/*', lambda r: r.continue_() if r.request.url.startswith(B) else r.abort())
    v = open(R + '/generador/version.txt').read().strip()
    g.goto(B + 'generador/?v=' + v); g.wait_for_function('window.NAAFI')
    if not g.evaluate('NAAFI.LISTO'): sys.exit('No cargaron fichas.json o datos.js')
    g.evaluate('document.fonts.load("700 200px Simplex").then(()=>document.fonts.ready).then(()=>1)')
    n = 0
    for k, r in cat.items():
        s = r['page'].rstrip('/').split('/')[-1]
        if quiero != ['todas'] and s not in quiero: continue
        h = g.evaluate('([r,k,s,w])=>NAAFI.final(r,k,s,w)', [r, k, s, r.get('cw') or 400])
        open(f'{R}/{s}/index.html', 'w', encoding='utf-8').write(h); n += 1
    print(n, 'páginas'); b.close()
for k, f in json.load(open(R + '/generador/fichas.json')).items():
    if bool(f['x']) != bool(f.get('xe')): print('FALTA TRADUCIR', k, '(x = español, xe = inglés)')
