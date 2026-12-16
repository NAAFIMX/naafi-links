// Funciones de naafi.mx. Los discos, productos y carrusel salen de datos.js.
'use strict';

// Al entrar se ven filas completas; cuántas fichas caben por fila depende de la pantalla
const FILAS_CATALOGO = 3;
const FILAS_TIENDA = 2; // también CDMX Tapes
const FILAS_TIENDA_CELULAR = 3; // cuando solo caben dos columnas
const DISCOS_EN_LISTA = 15;

const $ = id => document.getElementById(id);
const escapa = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sinAcentos = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const urlBandcamp = ruta => ruta.replace(/^([^/]+)/, 'https://$1.bandcamp.com');
const ICONO_PLAY = '<svg class="boton-play" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24"/><path class="play" d="M19 14v20l16-10z"/><path class="suena" d="M14 21h4v12h-4zM22 14h4v19h-4zM30 25h4v8h-4z"/></svg>';
const ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7.5 7 12 2.5 16.5 7M8 10H5v11h14V10h-3"/></svg>';

// Piezas de cada ficha. d = { url, foto, titulo, detalle, suena, compra }
//   suena: data-disco o data-tape. Portada, título y botón de play lo reproducen; con Cmd o Ctrl se abre su página
//   compra: los productos abren Bandcamp en una ventana encima de la página
const destino = d => `href="${escapa(d.url)}" target="_blank" rel="noopener"${d.compra ? ' data-compra' : ''}${d.suena ? ` ${d.suena}` : ''}`;
const caratula = (d, lado, carga = ' loading="lazy"') => `<div class="caratula">
    <a ${destino(d)} tabindex="-1" aria-hidden="true"><img class="foto" src="${escapa(d.foto)}" width="${lado}" height="${lado}" alt=""${carga}></a>
    ${d.suena ? `<button class="reproduce" ${d.suena} aria-label="${t('Reproducir', 'Play')} ${escapa(d.titulo)}">${ICONO_PLAY}</button>` : ''}</div>`;
const compartir = d => `<button class="compartir" data-comparte="${escapa(d.url)}" data-titulo="${escapa(d.titulo)}" aria-label="${t('Compartir', 'Share')} ${escapa(d.titulo)}" title="${t('Compartir', 'Share')}">${ICONO_COMPARTIR}</button>`;
const ficha = (d, clase = '') => `<article class="ficha ${clase}">
  ${caratula(d, 400)}
  <div class="texto"><a class="nombre" ${destino(d)}><b>${escapa(d.titulo)}</b><span>${escapa(d.detalle)}</span></a>${compartir(d)}</div></article>`;
const paginaNTS = ruta => `https://www.nts.live/shows/naafi/episodes/${encodeURIComponent(ruta)}`;

const columnas = id => getComputedStyle($(id)).gridTemplateColumns.split(' ').length;

let sonando = ''; // ruta del disco o programa que está en el reproductor

/* ---------- Datos ---------- */
const discos = DATOS.discos.map(d => ({
  ...d,
  compilacion: d.artista === 'V/A' || d.artista === 'N.A.A.F.I',
  artistas: d.artista.split(/ & |, /),
}));
const productos = DATOS.productos;

// Tipos de producto: [español, inglés]
const TIPOS = {
  c3: ['3 CD', '3 CD'],
  cd: ['CD', 'CD'],
  lp: ['Vinilo', 'Vinyl'],
  pl: ['Playera', 'T-shirt'],
  su: ['Sudadera', 'Hoodie'],
  ca: ['Casete', 'Cassette'],
  ri: ['Rifa', 'Raffle'],
  ll: ['Llavero', 'Keychain'],
  oc: ['Ocarina', 'Ocarina'],
};
const describe = p => [
  p.tipo && t(...(TIPOS[p.tipo] || [p.tipo, p.tipo])),
  p.precio || t('agotado', 'sold out'),
].filter(Boolean).join(', ');

/* ---------- Idioma ---------- */
let ingles = false;
try { ingles = localStorage.getItem('naafi-idioma') === 'en'; } catch {}
const t = (es, en) => (ingles ? en : es);

function traduce() {
  document.documentElement.lang = t('es', 'en');
  // Cada texto fijo del HTML lleva su versión en inglés en data-en
  document.querySelectorAll('[data-en]').forEach(e => {
    e.dataset.es ??= e.textContent;
    e.textContent = t(e.dataset.es, e.dataset.en);
  });
  $('busca').placeholder = t('Buscar artista o título', 'Search artist or title');
  $('busca').setAttribute('aria-label', $('busca').placeholder);
  $('antes').setAttribute('aria-label', t('Anterior', 'Previous'));
  $('sigue').setAttribute('aria-label', t('Siguiente', 'Next'));
  $('idioma').textContent = t('EN', 'ES');
  $('idioma').setAttribute('aria-label', t('View in English', 'Ver en español'));
  pintaDetalles();
  $('cancion-antes').setAttribute('aria-label', t('Canción anterior', 'Previous track'));
  $('cancion-sigue').setAttribute('aria-label', t('Canción siguiente', 'Next track'));
  $('cerrar-reproductor').setAttribute('aria-label', t('Cerrar reproductor', 'Close player'));
  pintaCatalogo();
  pintaTienda();
  pintaTapes();
  pintaArtistas();
}
$('idioma').onclick = () => {
  ingles = !ingles;
  try { localStorage.setItem('naafi-idioma', t('es', 'en')); } catch {}
  traduce();
};

/* ---------- Carrusel ---------- */
const pista = $('pista');
const laminasDatos = DATOS.carrusel.map(c => {
  const d = c.disco ? discos.find(x => x.ruta === c.disco) : productos.find(x => x.id === c.producto);
  return d && { ...d, foto: c.foto, producto: Boolean(c.producto) };
}).filter(Boolean);

function pintaDetalles() {
  pista.querySelectorAll('.lamina p').forEach((p, i) => {
    const d = laminasDatos[i];
    p.textContent = d.producto ? [d.artista, describe(d)].filter(Boolean).join('. ') : d.artista;
  });
}
const laminaDe = d => ({ url: urlBandcamp(d.ruta), foto: d.foto, titulo: d.titulo, compra: d.producto, suena: !d.producto && d.bandcamp && `data-disco="${d.ruta}"` });
pista.innerHTML = laminasDatos.map((d, i) => `<article class="lamina">
  ${caratula(laminaDe(d), 800, i ? undefined : '')}
  <div><h2><a ${destino(laminaDe(d))}>${escapa(d.titulo)}</a></h2><p></p>${compartir(laminaDe(d))}</div></article>`).join('');
$('puntos').innerHTML = laminasDatos.map((d, i) =>
  `<button aria-label="${i + 1} / ${laminasDatos.length}: ${escapa(d.titulo)}"></button>`).join('');
['puntos', 'antes', 'sigue'].forEach(id => { $(id).hidden = laminasDatos.length < 2; });

const laminas = [...pista.children];
const puntos = [...$('puntos').children];
const ancho = () => (laminas[1] ? laminas[1].offsetLeft - laminas[0].offsetLeft : pista.clientWidth) || 1;
const actual = () => Math.round(pista.scrollLeft / ancho());
const irA = i => pista.scrollTo({ left: ((i + laminas.length) % laminas.length) * ancho() });
const marcaPunto = () => puntos.forEach((p, i) => p.setAttribute('aria-current', i === actual()));

pista.addEventListener('scroll', marcaPunto, { passive: true });
pista.addEventListener('keydown', e => {
  const paso = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (paso) { e.preventDefault(); irA(actual() + paso); }
});
puntos.forEach((p, i) => { p.onclick = () => irA(i); });
$('antes').onclick = () => irA(actual() - 1);
$('sigue').onclick = () => irA(actual() + 1);
marcaPunto();

/* ---------- Catálogo ---------- */
let filtro = '';        // '' = vista corta, 'todo' o 'compilaciones'
let artistaElegido = '';

function pintaCatalogo() {
  const texto = sinAcentos($('busca').value.trim());
  const encontrados = discos.filter(d =>
    (filtro !== 'compilaciones' || d.compilacion) &&
    (!artistaElegido || d.artistas.includes(artistaElegido)) &&
    (!texto || sinAcentos(`${d.titulo} ${d.artista}`).includes(texto)));
  const filtrado = Boolean(texto || artistaElegido || filtro === 'compilaciones');
  const corto = !filtrado && filtro !== 'todo';
  const tope = $('lista').classList.contains('lista') ? DISCOS_EN_LISTA : FILAS_CATALOGO * columnas('lista');
  const visibles = corto ? encontrados.slice(0, tope) : encontrados;

  $('lista').innerHTML = visibles.map(d => ficha({
    url: urlBandcamp(d.ruta), foto: d.foto, titulo: d.titulo, detalle: d.artista, suena: d.bandcamp && `data-disco="${d.ruta}"`,
  })).join('');

  const n = encontrados.length;
  const unidad = n === 1 ? t('lanzamiento', 'release') : t('lanzamientos', 'releases');
  const cuenta = n
    ? `${corto ? `${visibles.length} ${t('de', 'of')} ` : ''}${n} ${unidad}${artistaElegido ? ` ${t('de', 'by')} ${escapa(artistaElegido)}` : ''}`
    : t('Nada con esa búsqueda', 'No results');
  $('cuenta').innerHTML = `<span>${cuenta}</span>${filtrado ? `<button data-filtro="todo">${t('Ver todo', 'Show all')}</button>` : ''}`;

  marcaSonando();
  pintaTapesArtista();
  $('mas-discos').hidden = filtrado;
  $('mas-discos').textContent = corto
    ? t(`Ver los ${discos.length} lanzamientos`, `Show all ${discos.length} releases`)
    : t('Ver menos', 'Show less');
  document.querySelectorAll('.filtros [data-filtro]').forEach(b =>
    b.setAttribute('aria-pressed', b.dataset.filtro === filtro));
}

function muestra({ nuevoFiltro = '', artista = '' } = {}) {
  filtro = nuevoFiltro;
  artistaElegido = artista;
  $('busca').value = '';
  pintaCatalogo();
}

$('catalogo').addEventListener('click', e => {
  const elegido = e.target.dataset.filtro;
  if (elegido) muestra({ nuevoFiltro: elegido });
});
$('busca').oninput = () => {
  artistaElegido = '';
  if (filtro === 'todo') filtro = '';
  pintaCatalogo();
};
$('vista').onclick = () => {
  $('vista').setAttribute('aria-pressed', $('lista').classList.toggle('lista'));
  pintaCatalogo();
};
$('mas-discos').onclick = () => {
  const cerrar = filtro === 'todo';
  muestra({ nuevoFiltro: cerrar ? '' : 'todo' });
  if (cerrar) $('catalogo').scrollIntoView();
};

const topeFilas = id => {
  const porFila = columnas(id);
  return porFila * (porFila === 2 ? FILAS_TIENDA_CELULAR : FILAS_TIENDA);
};

/* ---------- Tienda ---------- */
let tiendaCompleta = false;

function pintaTienda() {
  const disponibles = productos.filter(p => p.precio);
  const agotados = productos.filter(p => !p.precio);
  const tope = topeFilas('productos');
  // Si los disponibles no alcanzan para llenar las filas, se completan con agotados
  const todos = [...disponibles, ...agotados];
  const visibles = tiendaCompleta ? todos : todos.slice(0, tope);
  $('productos').innerHTML = visibles.map(p => ficha({
    url: urlBandcamp(p.ruta), foto: p.foto, titulo: [p.artista, p.titulo].filter(Boolean).join(', '), detalle: describe(p), compra: true,
  }, p.precio ? '' : 'agotado')).join('');
  $('mas-productos').textContent = tiendaCompleta
    ? t('Ver menos', 'Show less')
    : t(`Ver los ${productos.length} productos`, `Show all ${productos.length} products`);
}
$('mas-productos').onclick = () => {
  tiendaCompleta = !tiendaCompleta;
  pintaTienda();
  if (!tiendaCompleta) $('tienda').scrollIntoView();
};

/* ---------- CDMX Tapes ---------- */
const NTS = 'https://www.nts.live/api/v2/shows/naafi/episodes';
const POR_PAGINA = 12; // máximo que entrega NTS por pedido
let tapes = DATOS.tapes;
let totalTapes = 0;    // 0 = NTS todavía no responde
let tapesCompletos = false;

const deNTS = e => ({
  titulo: e.name.replace(/^(cdmx( tapes)?|naafi)\s*(w\/|-)\s*/i, '').trim(),
  fecha: e.broadcast.slice(0, 10),
  ruta: e.episode_alias,
  audio: ((e.audio_sources || [])[0] || {}).url || e.mixcloud || '',
  foto: e.media.picture_medium_large,
});
const pideNTS = async desde => {
  const r = await fetch(`${NTS}?offset=${desde}&limit=${POR_PAGINA}`);
  if (!r.ok) throw new Error(r.status);
  return r.json();
};
const fechaLarga = f => new Date(f).toLocaleDateString(t('es-MX', 'en-US'), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

// Pide la lista completa una sola vez. Devuelve false si NTS no responde
let cargando = null;
function cargaTapes() {
  cargando ??= (async () => {
    const primera = await pideNTS(0);
    totalTapes = primera.metadata.resultset.count;
    const resto = await Promise.all(Array.from({ length: Math.ceil(totalTapes / POR_PAGINA) - 1 }, (_, i) => pideNTS((i + 1) * POR_PAGINA)));
    tapes = [primera, ...resto].flatMap(p => p.results).map(deNTS).filter(p => p.audio);
    return true;
  })().catch(() => { cargando = null; return false; });
  return cargando;
}

function ponTapes(id, lista) {
  $(id).innerHTML = lista.map(p => ficha({
    url: paginaNTS(p.ruta), foto: p.foto, titulo: p.titulo, detalle: fechaLarga(p.fecha), suena: `data-tape="${escapa(p.ruta)}"`,
  })).join('');
  $(id).querySelectorAll('img').forEach(i => { i.onerror = () => { i.style.visibility = 'hidden'; }; });
  marcaSonando();
}

// Programas en los que participó un artista. Compara sin puntos, acentos, mayúsculas ni "DJ": O.M.A.A.R = OMAAR
const soloNombre = s => sinAcentos(s).replace(/^\s*dj\s+/, '').replace(/[^\p{L}\p{N}]/gu, '');
const tapesDe = artista => tapes.filter(p =>
  p.titulo.split(/,|&|:|\band\b|\bb2b\b/i).some(x => soloNombre(x) === soloNombre(artista)));
async function pintaTapesArtista() {
  const artista = artistaElegido;
  const pon = () => {
    const suyos = artista ? tapesDe(artista) : [];
    $('tapes-artista').hidden = !suyos.length;
    ponTapes('programas-artista', suyos);
  };
  pon();
  if (artista && await cargaTapes() && artista === artistaElegido) pon();
}

function pintaTapes() {
  const visibles = tapesCompletos ? tapes : tapes.slice(0, topeFilas('programas'));
  ponTapes('programas', visibles);
  $('mas-tapes').hidden = !totalTapes;
  $('mas-tapes').textContent = tapesCompletos
    ? t('Ver menos', 'Show less')
    : t(`Ver los ${totalTapes} programas`, `Show all ${totalTapes} shows`);
}

/* ---------- Reproductor ---------- */
// Uno solo para todo: discos (Bandcamp) y programas (SoundCloud o Mixcloud)
function toca({ clave, titulo, reproductor, pagina, esDisco }) {
  if (clave === sonando) return;
  sonando = clave;
  const marco = document.createElement('iframe');
  marco.title = titulo;
  marco.allow = 'autoplay; encrypted-media';
  marco.src = reproductor;
  $('audio').replaceChildren(marco);
  $('audio').classList.toggle('oscuro', reproductor.includes('bandcamp.com'));
  // Los discos con varias canciones en SoundCloud llevan botones de anterior y siguiente
  const conSaltos = reproductor.includes('w.soundcloud.com') && reproductor.includes('%2Fsets%2F');
  ['cancion-antes', 'cancion-sigue'].forEach(id => { $(id).hidden = !conSaltos; });
  $('sonando-titulo').textContent = titulo;
  $('sonando-enlace').href = pagina;
  $('sonando-enlace').dataset.es = esDisco ? 'Comprar' : 'Ver en NTS';
  $('sonando-enlace').dataset.en = esDisco ? 'Buy' : 'View on NTS';
  $('sonando-enlace').textContent = t($('sonando-enlace').dataset.es, $('sonando-enlace').dataset.en);
  $('sonando-enlace').toggleAttribute('data-compra', esDisco);
  $('reproductor').hidden = false;
  marcaSonando();
}
function marcaSonando() {
  document.body.classList.toggle('con-musica', Boolean(sonando));
  document.querySelectorAll('[data-disco], [data-tape]').forEach(e =>
    e.classList.toggle('activa', (e.dataset.disco || e.dataset.tape) === sonando));
}
const deSoundCloud = url => `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&color=%23000000&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&visual=false`;
function tocaDisco(ruta) {
  const d = discos.find(x => x.ruta === ruta);
  toca({
    clave: ruta,
    titulo: `${d.titulo}, ${d.artista}`,
    reproductor: d.soundcloud
      ? deSoundCloud(`https://soundcloud.com/${d.soundcloud}`)
      : `https://bandcamp.com/EmbeddedPlayer/${d.bandcamp}/size=medium/bgcol=333333/linkcol=ffffff/tracklist=true/`,
    pagina: urlBandcamp(ruta),
    esDisco: true,
  });
}
function tocaTape(ruta) {
  const p = tapes.find(x => x.ruta === ruta);
  toca({
    clave: ruta,
    titulo: `CDMX Tapes: ${p.titulo}`,
    reproductor: p.audio.includes('mixcloud.com')
      ? `https://www.mixcloud.com/widget/iframe/?hide_cover=1&autoplay=1&feed=${encodeURIComponent(new URL(p.audio).pathname)}`
      : deSoundCloud(p.audio.split('?')[0]),
    pagina: paginaNTS(ruta),
    esDisco: false,
  });
}
// La compra se abre en una ventana encima de la página. En celular, o si el navegador no la deja, abre una pestaña
function abreCompra(url) {
  if (matchMedia('(hover: none), (max-width: 900px)').matches) return false;
  const w = 1040;
  const h = Math.min(800, screen.availHeight - 60);
  const ventana = open(url, 'naafi-compra', `popup,width=${w},height=${h},left=${Math.round(screenX + (outerWidth - w) / 2)},top=${Math.round(screenY + (outerHeight - h) / 2)}`);
  if (ventana) { ventana.opener = null; ventana.focus(); }
  return Boolean(ventana);
}
document.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return; // quien quiere otra pestaña, la tiene
  const x = e.target.closest('[data-disco], [data-tape], [data-compra]');
  if (!x) return;
  if (x.dataset.disco) { e.preventDefault(); tocaDisco(x.dataset.disco); }
  else if (x.dataset.tape) { e.preventDefault(); tocaTape(x.dataset.tape); }
  else if (abreCompra(x.href)) e.preventDefault();
});
const ordena = orden => $('audio').firstElementChild?.contentWindow.postMessage(JSON.stringify({ method: orden }), 'https://w.soundcloud.com');
$('cancion-antes').onclick = () => ordena('prev');
$('cancion-sigue').onclick = () => ordena('next');
$('cerrar-reproductor').onclick = () => {
  sonando = '';
  $('audio').replaceChildren();
  $('reproductor').hidden = true;
  marcaSonando();
};

$('mas-tapes').onclick = async () => {
  if (tapesCompletos) {
    tapesCompletos = false;
    pintaTapes();
    $('tapes').scrollIntoView();
    return;
  }
  $('mas-tapes').disabled = true;
  $('mas-tapes').textContent = t('Cargando…', 'Loading…');
  const completa = await cargaTapes();
  $('mas-tapes').disabled = false;
  if (!completa) {
    open('https://www.nts.live/shows/naafi', '_blank', 'noopener');
    pintaTapes();
    return;
  }
  tapesCompletos = true;
  pintaTapes();
};

// Los programas nuevos se suman solos. Si NTS no responde, se queda la lista de datos.js
pideNTS(0).then(j => {
  if (tapes.length > 100) return;
  const recientes = j.results.map(deNTS).filter(p => p.audio);
  const rutas = new Set(recientes.map(p => p.ruta));
  tapes = [...recientes, ...tapes.filter(p => !rutas.has(p.ruta))];
  totalTapes = j.metadata.resultset.count;
  pintaTapes();
}).catch(() => {});

/* ---------- Artistas ---------- */
const conteo = new Map();
discos.filter(d => !d.compilacion).flatMap(d => d.artistas)
  .forEach(a => conteo.set(a, (conteo.get(a) || 0) + 1));
const artistas = [...conteo].sort(([a], [b]) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
// Vista corta: los que tienen más lanzamientos
const artistasTop = [...artistas].sort(([, a], [, b]) => b - a);
const columnasArtistas = () => Math.max(1, Math.min(4, Math.floor(($('nombres').clientWidth + 24) / (130 + 24))));
let artistasCompletos = false;

function pintaArtistas() {
  const cols = columnasArtistas();
  const visibles = artistasCompletos ? artistas : artistasTop.slice(0, cols * (cols <= 2 ? 8 : 6));
  $('nombres').innerHTML = visibles.map(([a, n]) =>
    `<button data-artista="${escapa(a)}">${escapa(a)}<span>${n}</span></button>`).join('');
  $('mas-artistas').textContent = artistasCompletos
    ? t('Ver menos', 'Show less')
    : t(`Ver los ${artistas.length} artistas`, `Show all ${artistas.length} artists`);
}
$('mas-artistas').onclick = () => {
  artistasCompletos = !artistasCompletos;
  pintaArtistas();
  if (!artistasCompletos) $('artistas').scrollIntoView();
};
$('nombres').onclick = e => {
  const boton = e.target.closest('button');
  if (!boton) return;
  muestra({ artista: boton.dataset.artista });
  $('catalogo').scrollIntoView();
};

/* ---------- Compartir ---------- */
// En celular abre el menú de compartir del teléfono; en computadora copia el link
let relojAviso;
function avisa(texto) {
  $('aviso').textContent = texto;
  $('aviso').classList.add('visible');
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => $('aviso').classList.remove('visible'), 2200);
}
async function comparte(url, titulo) {
  if (navigator.share && matchMedia('(hover: none)').matches) {
    try { await navigator.share({ title: `${titulo} | NAAFI`, url }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); avisa(t('Link copiado', 'Link copied')); }
  catch { avisa(url); }
}
document.addEventListener('click', e => {
  const x = e.target.closest('[data-comparte]');
  if (x) comparte(x.dataset.comparte, x.dataset.titulo);
});

/* ---------- Logo y "Catálogo": regresan a la página como al entrar ---------- */
document.querySelectorAll('a[href="#inicio"], a[href="#catalogo"]').forEach(a => a.addEventListener('click', () => {
  irA(0);
  tiendaCompleta = false;
  tapesCompletos = false;
  artistasCompletos = false;
  pintaTienda();
  pintaTapes();
  pintaArtistas();
  $('lista').classList.remove('lista');
  $('vista').setAttribute('aria-pressed', false);
  muestra();
}));

traduce();

/* ---------- Al cambiar el tamaño de la ventana, las filas se vuelven a completar ---------- */
const acomodo = { lista: columnas('lista'), productos: columnas('productos'), programas: columnas('programas') };
let acomodoArtistas = columnasArtistas();
addEventListener('resize', () => {
  if (columnasArtistas() !== acomodoArtistas) { acomodoArtistas = columnasArtistas(); pintaArtistas(); }
  for (const [id, pinta] of [['lista', pintaCatalogo], ['productos', pintaTienda], ['programas', pintaTapes]]) {
    const ahora = columnas(id);
    if (ahora !== acomodo[id]) { acomodo[id] = ahora; pinta(); }
  }
});
