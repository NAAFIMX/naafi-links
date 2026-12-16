"""Pone al día naafi.mx a partir de Bandcamp: catálogo, carrusel y tienda.

Si algo no cuadra (Bandcamp cambió o respondió a medias) termina con error y no modifica nada.
"""
import hashlib
import io
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SELLO = 'naafi'
BANDCAMP = f'https://{SELLO}.bandcamp.com'
IMAGENES = 'https://f4.bcbits.com/img'
AVISO = '// Lo escribe robot/actualizar.py a partir de Bandcamp. Se pueden corregir títulos, artistas y tipos: el robot los respeta.\n'

TIPOS = [  # palabras de Bandcamp o del título -> clave de TIPOS en sitio.js
    (r'raffle|rifa', 'ri'), (r'keychain|llavero', 'll'), (r'hood|sweat|sudadera|suéter', 'su'),
    (r'cassette|casete', 'ca'), (r'vinyl|vinilo|record', 'lp'), (r'compact disc|disco compacto|\bcd\b', 'cd'),
    (r'shirt|apparel|camis|playera', 'pl'),
]


# ---------- Archivos ----------
def lee():
    texto = (RAIZ / 'datos.js').read_text('utf-8')
    return json.loads(texto[texto.index('{'):texto.rindex('}') + 1])


def escribe(datos):
    partes = []
    for clave in ('discos', 'carrusel', 'productos'):
        lineas = ',\n'.join('    ' + json.dumps(x, ensure_ascii=False) for x in datos[clave])
        partes.append(f'  "{clave}": [\n{lineas}\n  ]')
    (RAIZ / 'datos.js').write_text(AVISO + 'const DATOS = {\n' + ',\n'.join(partes) + '\n};\n', 'utf-8')


def baja(url, intentos=4):
    for n in range(intentos):
        try:
            pedido = urllib.request.Request(url, headers={'User-Agent': 'naafi.mx (info@naafi.mx)', 'Accept-Language': 'en'})
            with urllib.request.urlopen(pedido, timeout=40) as r:
                return r.read()
        except Exception as e:
            if n == intentos - 1:
                raise
            print(f'  reintento {url}: {e}')
            time.sleep(5 * (n + 1))


# ---------- Bandcamp ----------
def limpia(texto):
    return re.sub(r'\s+', ' ', re.sub('[​﻿]', '', texto or '')).strip()


def ruta(enlace):
    enlace = enlace.split('?')[0]
    if enlace.startswith('/'):
        return SELLO + enlace
    m = re.match(r'https?://([^.]+)\.bandcamp\.com(/.+)', enlace)
    if not m:
        raise ValueError(f'Enlace que no reconozco: {enlace}')
    return m[1] + m[2]


def titulo_y_artista(elemento):
    p = elemento.select_one('.title')
    artista = p.select_one('.artist-override')
    nombre = limpia(artista.extract().get_text()) if artista else ''
    return limpia(p.get_text()), nombre


def foto(elemento):
    img = elemento.select_one('img')
    return re.search(r'/img/(a?\d+)_', img.get('data-original') or img['src'])[1]


def lee_musica(html):
    from bs4 import BeautifulSoup
    cuadricula = BeautifulSoup(html, 'html.parser').select_one('#music-grid')
    discos = []
    for li in cuadricula.select('li'):
        titulo, artista = titulo_y_artista(li)
        discos.append(dict(titulo=titulo, artista=artista or 'N.A.A.F.I', ruta=ruta(li.a['href']), img=foto(li), fijado='featured' in li['class']))
    for x in json.loads(cuadricula.get('data-client-items') or '[]'):
        discos.append(dict(titulo=limpia(x['title']), artista=limpia(x.get('artist') or x.get('band_name')) or 'N.A.A.F.I',
                           ruta=ruta(x['page_url']), img='a%010d' % x['art_id'], fijado=False))
    return list({d['ruta']: d for d in reversed(discos)}.values())[::-1]


def lee_tienda(html):
    from bs4 import BeautifulSoup
    productos = []
    for li in BeautifulSoup(html, 'html.parser').select('#merch-grid li'):
        titulo, artista = titulo_y_artista(li)
        tipo = li.select_one('.merchtype')
        precio, moneda = li.select_one('span.price'), li.select_one('.currency')
        productos.append(dict(
            id=li['data-item-id'], titulo=titulo, artista=artista, ruta=ruta(li.a['href']), img=foto(li),
            tipo=limpia(tipo.get_text()) if tipo else '', fijado='featured' in li['class'],
            precio=limpia(f"{precio.get_text()} {moneda.get_text() if moneda else ''}") if precio else None))
    return productos


# ---------- Fotos ----------
def cuadra(im):
    """Foto de producto en cuadro: recorta el fondo liso que sobra y rellena o recorta según el borde."""
    from PIL import Image, ImageChops, ImageStat
    w, h = im.size
    fondo = im.getpixel((3, 3))
    dif = ImageChops.difference(im, Image.new('RGB', im.size, fondo)).convert('L').point(lambda v: 255 if v > 28 else 0)
    orilla = max(4, min(w, h) // 100)
    cajas = [(0, 0, w, orilla), (0, h - orilla, w, h), (0, 0, orilla, h), (w - orilla, 0, w, h)]
    if all(ImageStat.Stat(dif.crop(c)).mean[0] < 3 for c in cajas):  # fondo liso en las cuatro orillas
        caja = dif.crop((orilla, orilla, w - orilla, h - orilla)).reduce(4).point(lambda v: 255 if v > 90 else 0).getbbox()
        if caja:
            x0, y0, x1, y1 = [v * 4 + orilla for v in caja]
            lado = int(max(x1 - x0, y1 - y0) * 1.2)
            cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
            lienzo = Image.new('RGB', (lado, lado), fondo)
            lienzo.paste(im, (lado // 2 - cx, lado // 2 - cy))
            return lienzo
    if w == h:
        return im
    lado = max(w, h)
    if w > h:
        a, b = im.crop((0, 0, w, 3)), im.crop((0, h - 3, w, h))
    else:
        a, b = im.crop((0, 0, 3, h)), im.crop((w - 3, 0, w, h))
    if max(max(ImageStat.Stat(x).stddev) for x in (a, b)) > 18:  # foto con textura: se recorta al centro
        m = min(w, h)
        return im.crop(((w - m) // 2, (h - m) // 2, (w + m) // 2, (h + m) // 2))
    ca, cb = (tuple(int(v) for v in ImageStat.Stat(x).median) for x in (a, b))
    lienzo = Image.new('RGB', (lado, lado), ca)
    lienzo.paste(cb, (0, lado // 2, lado, lado) if w > h else (lado // 2, 0, lado, lado))
    lienzo.paste(im, ((lado - w) // 2, (lado - h) // 2))
    return lienzo


def guarda_foto(img, carpeta, lado, producto=False):
    from PIL import Image
    destino = RAIZ / carpeta / f'{img}.jpg'
    if not destino.exists():
        im = Image.open(io.BytesIO(baja(f'{IMAGENES}/{img}_{10 if producto or lado > 700 else 16}.jpg'))).convert('RGB')
        if producto:
            im = cuadra(im)
        else:
            m = min(im.size)
            im = im.crop(((im.width - m) // 2, (im.height - m) // 2, (im.width + m) // 2, (im.height + m) // 2))
        destino.parent.mkdir(exist_ok=True)
        im.resize((lado, lado), Image.LANCZOS).save(destino, quality=84, optimize=True, progressive=True)
        time.sleep(.2)
    return f'{carpeta}/{img}.jpg'


# ---------- Actualización ----------
def exige(condicion, mensaje):
    if not condicion:
        sys.exit(f'No cambié nada. {mensaje}')


def clave_tipo(tipo, titulo):
    for texto in (titulo if re.search(r'raffle|rifa|keychain|llavero', titulo, re.I) else tipo, tipo, titulo):
        for patron, clave in TIPOS:
            if re.search(patron, texto, re.I):
                return clave
    return tipo


def actualiza(viejo, musica, tienda):
    antes = {d['ruta']: d for d in viejo['discos']}
    antes_p = {p['id']: p for p in viejo['productos']}
    faltan = [r for r in antes if r not in {d['ruta'] for d in musica}]
    exige(musica and len(faltan) <= 3, f'Faltan {len(faltan)} discos que ya estaban: {faltan[:5]}')
    exige(len([p for p in antes_p if p not in {t['id'] for t in tienda}]) <= max(3, len(antes_p) // 3), 'Faltan demasiados productos de la tienda.')
    exige(all(x['titulo'] for x in musica + tienda), 'Hay títulos vacíos.')

    # Un artista que ya está en la página conserva la forma en que está escrito (LAO, no Lao)
    nombres = {a.lower(): a for d in viejo['discos'] for a in re.split(r' & |, ', d['artista'])}
    nombres.update({'va': 'V/A', 'various artists': 'V/A', 'various': 'V/A', 'naafi': 'N.A.A.F.I'})
    escribe_artista = lambda s: ''.join(nombres.get(x.lower(), x) for x in re.split(r'( & |, )', s))

    discos = []
    for d in musica:
        previo = antes.get(d['ruta'], {})
        discos.append(dict(titulo=previo.get('titulo', d['titulo']), artista=previo.get('artista') or escribe_artista(d['artista']),
                           ruta=d['ruta'], foto=guarda_foto(d['img'], 'portadas', 600)))
    productos = []
    for p in tienda:
        previo = antes_p.get(p['id'])
        base = previo or dict(titulo=p['titulo'], artista=escribe_artista(p['artista']), tipo=clave_tipo(p['tipo'], p['titulo']))
        productos.append(dict(id=p['id'], titulo=base['titulo'], artista=base['artista'], tipo=base['tipo'],
                              precio=p['precio'], ruta=p['ruta'], foto=guarda_foto(p['img'], 'tienda', 600, True)))

    # Carrusel: el más nuevo, los discos fijados y los productos fijados que se puedan comprar
    laminas = [musica[0]] + [d for d in musica[1:] if d['fijado']]
    carrusel = [dict(disco=d['ruta'], foto=guarda_foto(d['img'], 'carrusel', 1000)) for d in laminas]
    carrusel += [dict(producto=p['id'], foto=guarda_foto(p['img'], 'carrusel', 1000, True)) for p in tienda if p['fijado'] and p['precio']]
    return dict(discos=discos, carrusel=carrusel, productos=productos)


def main():
    viejo = lee()
    nuevo = actualiza(viejo, lee_musica(baja(f'{BANDCAMP}/music').decode()), lee_tienda(baja(f'{BANDCAMP}/merch').decode()))
    if nuevo == viejo:
        print('Todo estaba al día.')
        return
    escribe(nuevo)

    usadas = {x['foto'] for lista in nuevo.values() for x in lista}
    for carpeta in ('portadas', 'tienda', 'carrusel'):
        for f in (RAIZ / carpeta).glob('*.jpg'):
            if f'{carpeta}/{f.name}' not in usadas:
                f.unlink()

    # Número de versión para que los navegadores carguen los datos nuevos
    version = hashlib.sha1((RAIZ / 'datos.js').read_bytes()).hexdigest()[:8]
    index = RAIZ / 'index.html'
    texto, n = re.subn(r'datos\.js\?v=\w+', f'datos.js?v={version}', index.read_text('utf-8'))
    exige(n == 1, 'No encontré datos.js en index.html.')
    index.write_text(texto, 'utf-8')

    rutas = {d['ruta'] for d in viejo['discos']}
    print('Discos nuevos:', [d['titulo'] for d in nuevo['discos'] if d['ruta'] not in rutas] or 'ninguno')
    print(f"Catálogo: {len(nuevo['discos'])}. Tienda: {len(nuevo['productos'])}. Carrusel: {len(nuevo['carrusel'])}.")


if __name__ == '__main__':
    main()
