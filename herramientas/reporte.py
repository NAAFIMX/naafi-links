#!/usr/bin/env python3
"""Reporte mensual de naafi.mx, en PDF con la identidad de NAAFI.

Uso: python3 herramientas/reporte.py datos.json salida.pdf
Los números salen de GoatCounter (herramientas/reporte.js, se corre en el tablero del mes) y de la lista de Brevo.
Los datos no se guardan en este repositorio: es público. Formato de datos.json:
{"mes": "Enero", "anio": 2027, "dias": [["2027-01-01", 12], ...], "ultimo_dia": 31,
 "paginas": [["/kings", "Kings — OMAAR — NAAFI", 20], ...], "eventos": [["play/omaarmusic/album/kings", "Kings", 9], ...],
 "origen": [["Google", 6], ...], "paises": [["México", 54], ...], "equipos": {"celular": 13, "computadora": 45},
 "antes": 58 o null, "newsletter": {"nuevos": 2, "total": 909}, "ejemplo": false, "nota": "", "ideas": ["...", "..."]}
"""
import sys, json, os, re, html, subprocess, urllib.parse
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(sys.argv[1])); salida = sys.argv[2]
W = json.loads(subprocess.check_output(['node', '-e', "const s=require('fs').readFileSync(process.argv[1],'utf8');process.stdout.write(JSON.stringify(eval(s+';DATOS')))", R + '/datos.js']))
e = html.escape
pagina = open(R + '/index.html', encoding='utf-8').read()
logo = re.search(r'<path id="logo"[^>]*? d="([^"]+)"', pagina)[1]
sellos = re.findall(r'<path id="sello-(\d+)" style="transform-origin:([\d.]+)px ([\d.]+)px" d="([^"]+)"', pagina)
LOGO = f'<svg class="logo" viewBox="181.1 406.9 884.1 182.8"><path fill="currentColor" d="{logo}"/></svg>'
def sello(i, lado):
    n, x, y, p = sellos[i % len(sellos)]; x, y = float(x), float(y)
    return f'<svg style="width:{lado:.0f}px;height:{lado:.0f}px" viewBox="{x-46} {y-46} 92 92"><path fill="currentColor" fill-rule="evenodd" d="{p}"/></svg>'
porRuta = {x['ruta']: x for x in W['discos']}
porMulti = {x['multi']: x for x in W['discos'] if x.get('multi')}
mil = lambda n: f'{n:,}'.replace(',', ' ')
def barras(filas, tope=None, foto=False, fmt=None):
    fmt = fmt or mil
    if not filas: return '<p class="vacio">Sin datos este mes.</p>'
    m = tope or max(f[1] for f in filas)
    return '<div class="barras">' + ''.join(
        f'<div class="b{" f" if foto else ""}">' + (f'<img src="file://{R}/{f[3]}">' if foto else '') +
        f'<div><div class="r"><span><b>{e(f[0])}</b>{"<i>"+e(f[2])+"</i>" if len(f) > 2 and f[2] else ""}</span><b>{fmt(f[1])}</b></div><div class="l"><u style="width:{max(1.5, 100*f[1]/m):.1f}%"></u></div></div></div>' for f in filas) + '</div>'
visitas = sum(p[2] for p in d['paginas'])
# Origen, países y equipos en GoatCounter también cuentan la actividad (plays, clics), así que van en porcentaje
def pct(filas):
    t = sum(f[1] for f in filas) or 1
    return [[f[0], round(100 * f[1] / t)] + list(f[2:]) for f in filas]
mil_pct = lambda n: f'{n}%'
discos, artistas = [], []
for ruta, titulo, n in d['paginas']:
    a = re.match(r'/\?artista=(.+)', ruta)
    if a: artistas.append([urllib.parse.unquote_plus(a[1]), n]); continue
    x = porMulti.get(ruta.strip('/'))
    if x: discos.append([x['titulo'], n, x['artista'], x['foto']])
discos.sort(key=lambda x: -x[1]); artistas.sort(key=lambda x: -x[1])
ev = d.get('eventos') or []
def deTipo(pre): return sorted([[p[len(pre):], t, n] for p, t, n in ev if p.startswith(pre)], key=lambda x: -x[2])
plays = deTipo('play/'); compras = deTipo('compra/'); tiempo = {p: n for p, _, n in deTipo('tiempo/')}
clics = {}
for p, _, n in deTipo('clic/'): clics[p.split('/')[0]] = clics.get(p.split('/')[0], 0) + n
def filaPlay(p):
    x = porRuta.get(p[0])
    return [x['titulo'] if x else (p[1] or p[0]), p[2], x['artista'] if x else ('CDMX Tapes' if p[0].startswith('tape/') else ''), x['foto'] if x else 'icon.png']
# Los días, como sellos: más visitas, más grande
dias = {int(x[0][-2:]): x[1] for x in d['dias']}; mx = max(dias.values() or [1])
cel = ''.join(f'<div class="dia"><div>{sello(i, 30 + 66 * (dias[i+1] / mx) ** .5) if dias.get(i+1) else "<s></s>"}</div><small>{i+1}</small></div>' for i in range(d['ultimo_dia']))
if d.get('antes'):
    c = round(100 * (visitas - d['antes']) / d['antes']); cambio = f'{"+" if c >= 0 else ""}{c}% contra el mes anterior ({mil(d["antes"])})'
else: cambio = 'Primer mes: todavía no hay con qué comparar'
eq = d['equipos']; te = sum(eq.values()) or 1; nl = d['newsletter']
tasa = f'{100 * nl["nuevos"] / visitas:.1f}'.replace('.0', '') if visitas else '0'
etiqueta = '<div class="ej">Números de ejemplo: esto se empezó a contar el 20 de diciembre</div>' if d.get('ejemplo') else (f'<div class="ej">{e(d["nota_actividad"])}</div>' if d.get('nota_actividad') else '')
pie = lambda n: f'<footer>{LOGO}<span>{e(d["mes"])} {d["anio"]}</span><span>{n}</span></footer>'
METAS = [('0030', '30 segundos'), ('0120', '2 minutos'), ('0300', '5 minutos'), ('0600', '10 minutos')]
H = f'''<!doctype html><html lang="es"><meta charset="utf-8"><style>
@font-face {{ font-family: Simplex; font-weight: 700; src: url(file://{R}/fuentes/Simplex-Bold.woff2); }}
@page {{ size: 1080px 1350px; margin: 0; }}
* {{ box-sizing: border-box; margin: 0; }}
body {{ font: 700 26px/1.35 Simplex, Helvetica, Arial, sans-serif; -webkit-print-color-adjust: exact; }}
section {{ width: 1080px; height: 1350px; padding: 64px 64px 110px; position: relative; break-after: page; overflow: hidden; background: #fff; color: #000; --m: #5c5c5c; --l: #d6d6d6; }}
section:last-child {{ break-after: auto; }}
.n {{ background: #000; color: #fff; --m: #a6a6a6; --l: #444; }}
.logo {{ display: block; width: 190px; }}
footer {{ position: absolute; inset: auto 64px 40px; display: flex; justify-content: space-between; align-items: center; font-size: 20px; color: var(--m); }} footer .logo {{ width: 100px; }}
h1 {{ font-size: 124px; line-height: .98; letter-spacing: -.03em; margin-top: 52px; }} h2 {{ font-size: 64px; line-height: 1.05; letter-spacing: -.02em; margin-bottom: 28px; }} h3 {{ font-size: 34px; margin: 40px 0 18px; }}
.gran {{ font-size: 340px; line-height: .86; letter-spacing: -.05em; margin: 36px 0 18px -10px; }} .m {{ color: var(--m); }}
.cal {{ display: grid; grid-template-columns: repeat(11, 1fr); gap: 2px; margin-top: 30px; }} .dia {{ text-align: center; }} .dia > div {{ height: 96px; display: grid; place-items: center; }} .dia s {{ width: 8px; height: 8px; border-radius: 50%; background: var(--l); }} .dia small {{ font-size: 17px; color: var(--m); }}
.barras {{ display: grid; gap: 20px; }} .r {{ display: flex; justify-content: space-between; gap: 20px; }} .r i {{ font-style: normal; color: var(--m); margin-left: .5em; }}
.l {{ height: 10px; margin-top: 8px; background: var(--l); }} .l u {{ display: block; height: 100%; background: currentColor; }}
.f {{ display: grid; grid-template-columns: 104px 1fr; gap: 24px; align-items: center; }} .f img {{ width: 104px; height: 104px; object-fit: cover; display: block; }} .f .r i {{ display: block; margin: 0; }} .f .r {{ align-items: end; }} .f .r > b {{ font-size: 40px; line-height: 1; }}
.dos {{ display: grid; grid-template-columns: 1fr 1fr; gap: 0 64px; }} .num {{ font-size: 150px; line-height: .95; letter-spacing: -.04em; }}
.n h2 {{ margin-bottom: 14px; }} .n h3 {{ margin: 30px 0 16px; }} .n .barras {{ gap: 17px; }} .ej {{ border: 2px solid currentColor; border-radius: 99px; padding: 10px 24px; display: inline-block; font-size: 22px; margin-bottom: 26px; }}
.vacio {{ color: var(--m); }} ol {{ padding: 0; list-style: none; display: grid; gap: 64px; margin-top: 64px; }} li {{ display: grid; grid-template-columns: 150px 1fr; gap: 40px; align-items: center; font-size: 38px; line-height: 1.3; }}
</style><body>
<section class="n">{LOGO}<h1>{e(d["mes"])}<br>{d["anio"]}</h1><div class="gran">{mil(visitas)}</div><p style="font-size:40px">visitas a naafi.mx</p><p class="m">{e(cambio)}. {e(d.get("nota", ""))}</p><div class="cal">{cel}</div></section>
<section><h2>Lo más visto</h2>{barras(discos[:6], foto=True)}<h3>Artistas</h3>{barras(artistas[:3])}{pie(2)}</section>
<section><h2>De dónde llegaron</h2>{barras(pct(d["origen"])[:5], 100, fmt=mil_pct)}<div class="dos"><div><h3>Países</h3>{barras(pct(d["paises"])[:5], 100, fmt=mil_pct)}</div><div><h3>Con qué entraron</h3>{barras(pct([["Computadora", eq["computadora"]], ["Celular", eq["celular"]]]), 100, fmt=mil_pct)}</div></div>
<h2 style="margin-top:72px">Newsletter</h2><div class="dos"><div><div class="num">{mil(nl["nuevos"])}</div><p>{"se apuntó" if nl["nuevos"] == 1 else "se apuntaron"} en la página</p><p class="m">{tasa} de cada 100 visitas</p></div><div><div class="num">{mil(nl["total"])}</div><p>contactos en la lista</p></div></div>{pie(3)}</section>
<section class="n">{etiqueta}<h2>Qué hicieron</h2><div class="dos"><div><div class="num">{mil(sum(p[2] for p in plays))}</div><p>plays</p></div><div><div class="num">{mil(sum(c[2] for c in compras))}</div><p>clics a comprar</p></div></div><h3>Lo más escuchado</h3>{barras([filaPlay(p) for p in plays[:3]], foto=True)}<div class="dos"><div><h3>Se fueron a</h3>{barras(sorted([[k, v] for k, v in clics.items()], key=lambda x: -x[1])[:4])}</div><div><h3>Se quedaron más de</h3>{barras([[t, tiempo[k]] for k, t in METAS if k in tiempo], max([visitas] + list(tiempo.values())) or 1)}</div></div>{pie(4)}</section>
<section><h2>Qué haría ahora</h2><ol>{"".join(f"<li>{sello(i * 4 + 3, 150)}<span>{e(x)}</span></li>" for i, x in enumerate(d["ideas"]))}</ol>{pie(5)}</section></body></html>'''
tmp = os.path.splitext(salida)[0] + '.html'; open(tmp, 'w', encoding='utf-8').write(H)
with sync_playwright() as p:
    ruta = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(x)), None)
    b = p.chromium.launch(executable_path=ruta, args=['--no-sandbox', '--allow-file-access-from-files']); g = b.new_page(viewport={'width': 1080, 'height': 1350})
    g.goto('file://' + os.path.abspath(tmp)); g.wait_for_timeout(700)
    for i, s in enumerate(g.query_selector_all('section'), 1):
        if s.evaluate('x=>{const f=x.querySelector("footer"),y=[...x.children].filter(c=>c!==f).at(-1).getBoundingClientRect().bottom-x.getBoundingClientRect().top;return y>(f?1270:1330)}'): print('SE DESBORDA la página', i)
    g.pdf(path=salida, prefer_css_page_size=True, print_background=True); b.close()
os.remove(tmp); print(salida)
