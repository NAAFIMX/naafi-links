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
const enlace = (clase, url) => `<a class="${clase}" href="${url}" target="_blank" rel="noopener"`;

const columnas = id => getComputedStyle($(id)).gridTemplateColumns.split(' ').length;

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
  $('cerrar-reproductor').setAttribute('aria-label', t('Cerrar reproductor', 'Close player'));
  pintaCatalogo();
  pintaTienda();
  pintaTapes();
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
pista.innerHTML = laminasDatos.map((d, i) => `${enlace('lamina', urlBandcamp(d.ruta))}>
  <img class="foto" src="${d.foto}" width="800" height="800" alt=""${i ? ' loading="lazy"' : ''}>
  <div><h2>${escapa(d.titulo)}</h2><p></p></div></a>`).join('');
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

  $('lista').innerHTML = visibles.map(d => `${enlace('ficha', urlBandcamp(d.ruta))}>
    <img class="foto" src="${d.foto}" width="400" height="400" alt="" loading="lazy">
    <b>${escapa(d.titulo)}</b><span>${escapa(d.artista)}</span></a>`).join('');

  const n = encontrados.length;
  const unidad = n === 1 ? t('lanzamiento', 'release') : t('lanzamientos', 'releases');
  const cuenta = n
    ? `${corto ? `${visibles.length} ${t('de', 'of')} ` : ''}${n} ${unidad}${artistaElegido ? ` ${t('de', 'by')} ${escapa(artistaElegido)}` : ''}`
    : t('Nada con esa búsqueda', 'No results');
  $('cuenta').innerHTML = `<span>${cuenta}</span>${filtrado ? `<button data-filtro="todo">${t('Ver todo', 'Show all')}</button>` : ''}`;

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
  $('productos').innerHTML = visibles.map(p => `${enlace(p.precio ? 'ficha' : 'ficha agotado', urlBandcamp(p.ruta))}>
    <img class="foto" src="${p.foto}" width="400" height="400" alt="" loading="lazy">
    <b>${escapa([p.artista, p.titulo].filter(Boolean).join(', '))}</b><span>${escapa(describe(p))}</span></a>`).join('');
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
let sonando = '';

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

function pintaTapes() {
  const visibles = tapesCompletos ? tapes : tapes.slice(0, topeFilas('programas'));
  $('programas').innerHTML = visibles.map(p => `<button class="ficha tape" data-ruta="${escapa(p.ruta)}" aria-pressed="${p.ruta === sonando}">
    <span class="caratula"><img class="foto" src="${escapa(p.foto)}" width="400" height="400" alt="" loading="lazy"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24"/><path class="play" d="M19 14v20l16-10z"/><path class="suena" d="M14 21h4v12h-4zM22 14h4v19h-4zM30 25h4v8h-4z"/></svg></span>
    <b>${escapa(p.titulo)}</b><span>${fechaLarga(p.fecha)}</span></button>`).join('');
  $('programas').querySelectorAll('img').forEach(i => { i.onerror = () => { i.style.visibility = 'hidden'; }; });
  $('mas-tapes').hidden = !totalTapes;
  $('mas-tapes').textContent = tapesCompletos
    ? t('Ver menos', 'Show less')
    : t(`Ver los ${totalTapes} programas`, `Show all ${totalTapes} shows`);
}

function toca(p) {
  sonando = p.ruta;
  const direccion = encodeURIComponent(p.audio.split('?')[0]);
  const reproductor = document.createElement('iframe');
  reproductor.title = p.titulo;
  reproductor.allow = 'autoplay; encrypted-media';
  reproductor.src = p.audio.includes('mixcloud.com')
    ? `https://www.mixcloud.com/widget/iframe/?hide_cover=1&autoplay=1&feed=${encodeURIComponent(new URL(p.audio).pathname)}`
    : `https://w.soundcloud.com/player/?url=${direccion}&auto_play=true&color=%23000000&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&visual=false`;
  $('audio').replaceChildren(reproductor);
  $('sonando-titulo').textContent = `CDMX Tapes: ${p.titulo}`;
  $('sonando-enlace').href = `https://www.nts.live/shows/naafi/episodes/${encodeURIComponent(p.ruta)}`;
  $('reproductor').hidden = false;
  marcaSonando();
}
const marcaSonando = () => {
  document.body.classList.toggle('con-musica', Boolean(sonando));
  document.querySelectorAll('.tape').forEach(b => b.setAttribute('aria-pressed', b.dataset.ruta === sonando));
};

$('programas').onclick = e => {
  const boton = e.target.closest('.tape');
  const p = boton && tapes.find(x => x.ruta === boton.dataset.ruta);
  if (p && p.ruta !== sonando) toca(p);
};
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
  if (tapes.length < totalTapes) {
    $('mas-tapes').disabled = true;
    $('mas-tapes').textContent = t('Cargando…', 'Loading…');
    try {
      const paginas = await Promise.all(Array.from({ length: Math.ceil(totalTapes / POR_PAGINA) }, (_, i) => pideNTS(i * POR_PAGINA)));
      tapes = paginas.flatMap(p => p.results).map(deNTS).filter(p => p.audio);
    } catch {
      open('https://www.nts.live/shows/naafi', '_blank', 'noopener');
      pintaTapes();
      return;
    } finally {
      $('mas-tapes').disabled = false;
    }
  }
  tapesCompletos = true;
  pintaTapes();
};

// Los programas nuevos se suman solos. Si NTS no responde, se queda la lista de datos.js
pideNTS(0).then(j => {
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
$('nombres').innerHTML = [...conteo]
  .sort(([a], [b]) => a.localeCompare(b, 'es', { sensitivity: 'base' }))
  .map(([a, n]) => `<button data-artista="${escapa(a)}">${escapa(a)}<span>${n}</span></button>`).join('');
$('nombres').onclick = e => {
  const boton = e.target.closest('button');
  if (!boton) return;
  muestra({ artista: boton.dataset.artista });
  $('catalogo').scrollIntoView();
};

/* ---------- Logo y "Catálogo": regresan a la página como al entrar ---------- */
document.querySelectorAll('a[href="#inicio"], a[href="#catalogo"]').forEach(a => a.addEventListener('click', () => {
  irA(0);
  tiendaCompleta = false;
  tapesCompletos = false;
  pintaTienda();
  pintaTapes();
  $('lista').classList.remove('lista');
  $('vista').setAttribute('aria-pressed', false);
  muestra();
}));

traduce();

/* ---------- Al cambiar el tamaño de la ventana, las filas se vuelven a completar ---------- */
const acomodo = { lista: columnas('lista'), productos: columnas('productos'), programas: columnas('programas') };
addEventListener('resize', () => {
  for (const [id, pinta] of [['lista', pintaCatalogo], ['productos', pintaTienda], ['programas', pintaTapes]]) {
    const ahora = columnas(id);
    if (ahora !== acomodo[id]) { acomodo[id] = ahora; pinta(); }
  }
});
