#!/usr/bin/env python3
"""Crea o actualiza la página de un multi link en este repositorio.

Uso: python3 herramientas/publicar.py ID pub.json cover.json [--hd URL]
  ID          id del lanzamiento en la colección `releases` del generador
  pub.json    documento publish/ID  {slug, html, title, artists, cat}
  cover.json  documento covers/ID   {src: "data:image/...;base64,..."}
  --hd        imagen grande en Bandcamp, https://f4.bcbits.com/img/..._10.jpg

Imprime la dirección final. Nunca borra ni pisa la página de otro lanzamiento:
si el nombre ya está ocupado usa nombre-2, nombre-3, etcétera.
"""
import sys, json, re, os, io, base64, html as H
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://naafi.mx/'
PERMITIDOS = re.compile(r'(naafi\.mx|bandcamp\.com|boomkat\.com|beatport\.com|traxsource\.com|qobuz\.com|apple\.com|apple\.co|spotify\.com|spotify\.link|tidal\.com|soundcloud\.com|youtube\.com|youtu\.be)$')


def datos(ruta):
    """Acepta el documento solo, o la línea que guarda db_get ({id, data, ...})."""
    t = open(ruta, encoding='utf-8').read().strip()
    d = json.loads(t)
    return d['data'] if isinstance(d.get('data'), dict) else d


def main():
    a = sys.argv[1:]
    hd = ''
    if '--hd' in a:
        i = a.index('--hd'); hd = a[i + 1]; del a[i:i + 2]
        if not re.fullmatch(r'https://f4\.bcbits\.com/img/\w+\.jpg', hd):
            sys.exit('La imagen grande no es de Bandcamp')
    ident, pub, cov = a[0], datos(a[1]), datos(a[2])
    if not re.fullmatch(r'[\w-]{1,80}', ident):
        sys.exit('ID inválido')
    slug = re.sub(r'[^a-z0-9]+', '-', pub['slug'].lower()).strip('-')[:60] or 'lanzamiento'
    h = pub['html']
    if not h.startswith('<!DOCTYPE html>') or h.count('<style>:root') != 1 or '<script' in h.lower() or re.search(r'\son\w+\s*=', h):
        sys.exit('El HTML no tiene la forma esperada')
    for u in re.findall(r'href="([^"]*)"', h):
        m = re.match(r'https?://([^/?#]+)', u)
        if not m:
            sys.exit('Link raro: ' + u)
        if not PERMITIDOS.search(m[1]):
            print('aviso: link fuera de las plataformas conocidas:', u, file=sys.stderr)
    marca = f'<meta name="naafi-id" content="{ident}">'
    n, s = 1, slug
    while os.path.exists(os.path.join(RAIZ, s)):
        p = os.path.join(RAIZ, s, 'index.html')
        if os.path.exists(p) and marca in open(p, encoding='utf-8').read():
            break
        n += 1; s = f'{slug}-{n}'
    d = os.path.join(RAIZ, s); os.makedirs(d, exist_ok=True)
    im = Image.open(io.BytesIO(base64.b64decode(cov['src'].split(',', 1)[1]))).convert('RGB')
    im.save(os.path.join(d, 'cover.jpg'), quality=90)
    im.resize((180, 180), Image.LANCZOS).save(os.path.join(d, 'icon.png'))
    w, t, u = im.width, H.escape(pub['title'], True), BASE + s + '/'
    if hd:
        h = h.replace('src="cover.jpg"', f'src="{hd}" onerror="this.onerror=null;this.src=\'cover.jpg\'"', 1)
    meta = (marca + f'<meta property="og:image" content="{u}cover.jpg"><meta property="og:image:type" content="image/jpeg">'
            f'<meta property="og:image:width" content="{w}"><meta property="og:image:height" content="{w}">'
            f'<meta property="og:image:alt" content="{t} cover art"><meta property="og:url" content="{u}">'
            '<meta property="og:type" content="website"><meta property="og:site_name" content="NAAFI">'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{u}cover.jpg">'
            '<link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png">')
    fuente = open(os.path.join(RAIZ, 'herramientas', 'fuente.html'), encoding='utf-8').read()
    h = h.replace('<style>:root', meta + '<style>:root', 1).replace('</body>', fuente + '</body>', 1)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(h)
    lista = os.path.join(RAIZ, 'links', 'index.html')
    l = open(lista, encoding='utf-8').read()
    li = (f'<li><a href="../{s}/"><img src="../{s}/cover.jpg" alt="" width="{w}" height="{w}" loading="lazy"><b>{t}</b>'
          f'<span>{H.escape(pub.get("artists", ""))}</span><span>{H.escape(pub.get("cat", ""))}</span></a></li>')
    v = re.compile(r'<li><a href="\.\./' + re.escape(s) + r'/">.*?</li>', re.S)
    l = v.sub(lambda m: li, l) if v.search(l) else l.replace('<ul>\n', '<ul>\n' + li + '\n', 1)
    open(lista, 'w', encoding='utf-8').write(l)
    print(BASE + s)


main()
