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
// El reproductor, compartir y el cambio de página sin cortar la música están en reproductor.js
const { PLATAFORMAS, ICONO_PLAY, urlBandcamp, linkDe, compartir, marcaSonando, toca, deSoundCloud } = Repro;
const ICONO_INSTAGRAM = '<path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/>';

// Piezas de cada ficha. d = { url, foto, titulo, detalle, suena, compra }
//   suena: data-disco o data-tape. Portada y botón de play lo reproducen; con Cmd o Ctrl se abre su página
//   pagina: la página del disco en naafi.mx. La abre el título; sin ella el título hace lo mismo que la portada
//   artista: en los discos va en lugar de detalle, y cada nombre lleva a lo suyo
//   compra: los productos abren Bandcamp en una ventana encima de la página
const destino = d => `href="${escapa(d.url)}" target="_blank" rel="noopener"${d.compra ? ' data-compra' : ''}${d.suena ? ` ${d.suena}` : ''}`;
const caratula = (d, lado, carga = ' loading="lazy"') => `<div class="caratula">
    <a ${destino(d)} tabindex="-1" aria-hidden="true"><img class="foto" src="${escapa(d.foto)}" width="${lado}" height="${lado}" alt=""${carga}></a>
    ${d.suena ? `<button class="reproduce" ${d.suena} aria-label="${t('Reproducir', 'Play')} ${escapa(d.titulo)}">${ICONO_PLAY}</button>` : ''}</div>`;
// Cada artista por separado, con link a sus discos y mixes; "N.A.A.F.I" y "V/A" no llevan
const firma = s => s.split(/( & |, )/).map((a, i) => (i % 2 || a === 'V/A' || a === 'N.A.A.F.I'
  ? escapa(a) : `<a href="?artista=${encodeURIComponent(a)}" data-artista="${escapa(a)}">${escapa(a)}</a>`)).join('');
const ficha = (d, clase = '') => `<article class="ficha ${clase}">
  ${caratula(d, 400)}
  <div class="texto">${d.artista
    ? `<div class="nombre"><a ${d.pagina ? `href="${d.pagina}"` : destino(d)}><b>${escapa(d.titulo)}</b></a><span>${firma(d.artista)}</span>${d.generos ? `<span class="gen">${d.generos.slice(0, 3).map(g => `<button type="button" data-genero="${escapa(g)}">${escapa(g)}</button>`).join(' · ')}</span>` : ''}</div>`
    : `<a class="nombre" ${destino(d)}><b>${escapa(d.titulo)}</b><span>${escapa(d.detalle)}</span></a>`}${compartir(d)}</div></article>`;
const paginaNTS = ruta => `https://www.nts.live/shows/naafi/episodes/${encodeURIComponent(ruta)}`;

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
  p.precio ? p.precio + (p.lugar ? ` ${t('en', 'at')} ${p.lugar}` : '') : t('agotado', 'sold out'),
].filter(Boolean).join(', ');
const dondeSeCompra = p => p.venta || urlBandcamp(p.ruta);

/* ---------- Idioma ---------- */
// El que se escogió con el botón; si no, el del teléfono o la computadora (igual que en lanzamiento.js)
let ingles = !/^es/i.test(navigator.language || 'es');
try { const guardado = localStorage.getItem('naafi-idioma'); if (guardado) ingles = guardado === 'en'; } catch {}
const t = (es, en) => (ingles ? en : es);

function traduce() {
  document.documentElement.lang = t('es', 'en');
  // Cada texto fijo del HTML lleva su versión en inglés en data-en
  document.querySelectorAll('[data-en]').forEach(e => {
    e.dataset.es ??= e.textContent;
    e.textContent = t(e.dataset.es, e.dataset.en);
  });
  $('busca').placeholder = t('Buscar artista, título o género', 'Search artist, title or genre');
  $('busca').setAttribute('aria-label', $('busca').placeholder);
  $('antes').setAttribute('aria-label', t('Anterior', 'Previous'));
  $('sigue').setAttribute('aria-label', t('Siguiente', 'Next'));
  $('idioma').textContent = t('EN', 'ES');
  $('idioma').setAttribute('aria-label', t('View in English', 'Ver en español'));
  $('busca-todo').placeholder = t('Artistas, discos, merch', 'Artists, records, merch');
  $('busca-todo').setAttribute('aria-label', $('busca-todo').placeholder);
  $('abre-buscador').setAttribute('aria-label', t('Buscar', 'Search'));
  $('tu-correo').placeholder = t('Tu correo', 'Your email');
  $('tu-correo').setAttribute('aria-label', $('tu-correo').placeholder);
  avisaNewsletter();
  pintaResultados();
  pintaDetalles();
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
    p.innerHTML = [d.artista && firma(d.artista), d.producto && escapa(describe(d))].filter(Boolean).join('. ');
  });
}
const laminaDe = d => ({ url: urlBandcamp(d.ruta), comparte: linkDe(d), foto: d.foto, titulo: d.titulo, compra: d.producto, suena: !d.producto && d.bandcamp && `data-disco="${d.ruta}"` });
pista.innerHTML = laminasDatos.map((d, i) => `<article class="lamina">
  ${caratula(laminaDe(d), 800, i ? undefined : '')}
  <div><h2><a ${d.multi ? `href="https://naafi.mx/${d.multi}/"` : destino(laminaDe(d))}>${escapa(d.titulo)}</a></h2><p></p>${compartir(laminaDe(d))}</div></article>`).join('');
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
let artistaElegido = '';  // sale cuando hay un solo artista escogido: el catálogo lleva su nombre, redes, merch y tapes

/* Fonoteca: filtros que se combinan. Dentro de un filtro suman (tribal o dembow); entre filtros se cruzan (tribal y México).
   Géneros: etiquetas de Bandcamp ("generos" en datos.js). País: el lugar del lanzamiento en Bandcamp ("pais"). Año: "anio".
   La dirección los guarda: naafi.mx/?genero=tribal,dembow&pais=México&anio=2016&orden=viejo */
const CRITERIOS = {
  genero: ['Género', 'Genre'],
  artista: ['Artista', 'Artist'],
  formato: ['Formato', 'Format'],
  pais: ['País', 'Country'],
  anio: ['Año', 'Year'],
};
const FORMATOS = ['Single', 'EP', 'Álbum'];  // "formato" en datos.js: por número de canciones (1–3, 4–6, 7 o más)
const ORDENES = {
  nuevo: ['Más nuevo', 'Newest'],
  viejo: ['Más viejo', 'Oldest'],
  artista: ['Artista A–Z', 'Artist A–Z'],
  titulo: ['Título A–Z', 'Title A–Z'],
};
const PAISES_EN = {
  'México': 'Mexico', 'Estados Unidos': 'United States', 'Japón': 'Japan', 'Países Bajos': 'Netherlands', 'Reino Unido': 'United Kingdom',
  'Francia': 'France', 'Brasil': 'Brazil', 'Italia': 'Italy', 'España': 'Spain', 'Alemania': 'Germany', 'Turquía': 'Turkey',
  'Suiza': 'Switzerland', 'Bélgica': 'Belgium', 'Sudáfrica': 'South Africa', 'Perú': 'Peru',
};
const elegidos = { genero: new Set(), artista: new Set(), formato: new Set(), pais: new Set(), anio: new Set() };
let orden = 'nuevo';
let critAbierto = '';      // en computadora: el filtro cuyo recuadro está abierto
let filtrosAbiertos = false; // en celular: todos los filtros se despliegan juntos
const enCelular = matchMedia('(max-width: 640px)');
const valoresDe = (d, c) => c === 'genero' ? (d.generos || []) : c === 'artista' ? d.artistas : c === 'pais' ? (d.pais ? [d.pais] : []) : c === 'formato' ? [d.formato] : [String(d.anio)];
const nombreValor = (c, v) => c === 'pais' ? t(v, PAISES_EN[v] || v) : c === 'formato' && v === 'Álbum' ? t('Álbum', 'Album') : v;
const pasaFiltros = (d, sin = '') => Object.entries(elegidos).every(([c, s]) => c === sin || !s.size || valoresDe(d, c).some(v => s.has(v)));
const hayFiltros = () => Object.values(elegidos).some(s => s.size);
const sincroniza = () => { artistaElegido = elegidos.artista.size === 1 ? [...elegidos.artista][0] : ''; };
const porNombre = (a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' });

function pintaCatalogo() {
  const texto = sinAcentos($('busca').value.trim());
  const encontrados = discos.filter(d =>
    (filtro !== 'compilaciones' || d.compilacion) &&
    pasaFiltros(d) &&
    (!texto || sinAcentos(`${d.titulo} ${d.artista} ${(d.generos || []).join(' ')}`).includes(texto)));
  if (orden === 'viejo') encontrados.reverse();
  if (orden === 'artista') encontrados.sort((a, b) => porNombre(a.artista, b.artista) || porNombre(a.titulo, b.titulo));
  if (orden === 'titulo') encontrados.sort((a, b) => porNombre(a.titulo, b.titulo));
  const filtrado = Boolean(texto || hayFiltros() || orden !== 'nuevo' || filtro === 'compilaciones');
  const corto = !filtrado && filtro !== 'todo';
  const tope = $('lista').classList.contains('lista') ? DISCOS_EN_LISTA : FILAS_CATALOGO * columnas('lista');
  const visibles = corto ? encontrados.slice(0, tope) : encontrados;

  $('lista').innerHTML = visibles.map(d => ficha({
    url: urlBandcamp(d.ruta), pagina: d.multi && `https://naafi.mx/${d.multi}/`, comparte: linkDe(d), foto: d.foto, titulo: d.titulo, artista: d.artista, suena: d.bandcamp && `data-disco="${d.ruta}"`, generos: d.generos && [...d.generos.filter(g => elegidos.genero.has(g)), ...d.generos.filter(g => !elegidos.genero.has(g))],
  })).join('');

  const n = encontrados.length;
  const unidad = n === 1 ? t('lanzamiento', 'release') : t('lanzamientos', 'releases');
  const cuenta = n
    ? `${corto ? `${visibles.length} ${t('de', 'of')} ` : ''}${n} ${unidad}${artistaElegido ? ` ${t('de', 'by')} ${escapa(artistaElegido)}` : ''}`
    : t('Nada con esa búsqueda', 'No results');
  $('cuenta').innerHTML = `<span>${cuenta}</span>${filtrado ? `<button data-filtro="todo">${t('Ver todo', 'Show all')}</button>` : ''}`;

  // Con un artista escogido, la sección lleva su nombre y suma su merch y sus tapes
  const soloGenero = elegidos.genero.size === 1 && Object.entries(elegidos).every(([c, x]) => c === 'genero' || !x.size) && [...elegidos.genero][0];
  $('titulo-catalogo').textContent = artistaElegido || (soloGenero && soloGenero[0].toUpperCase() + soloGenero.slice(1)) || t('Catálogo', 'Catalog');
  pintaCriterios();
  pintaRedes();
  const suyos = artistaElegido ? productos.filter(p => p.artista.split(/ & |, /).includes(artistaElegido)) : [];
  $('merch-artista').hidden = !suyos.length;
  $('productos-artista').innerHTML = suyos.map(fichaProducto).join('');
  marcaSonando();
  pintaTapesArtista();
  $('mas-discos').hidden = filtrado;
  $('mas-discos').textContent = corto
    ? t(`Ver los ${discos.length} lanzamientos`, `Show all ${discos.length} releases`)
    : t('Ver menos', 'Show less');
  document.querySelectorAll('.filtros [data-filtro]').forEach(b =>
    b.setAttribute('aria-pressed', b.dataset.filtro === filtro));
}

// Instagram, Bandcamp y SoundCloud del artista escogido; salen los que estén en DATOS.redes
function pintaRedes() {
  const suyas = DATOS.redes[artistaElegido] || {};
  $('redes-artista').hidden = !Object.keys(suyas).length;
  $('redes-artista').innerHTML = [
    ['instagram', 'Instagram', 'https://www.instagram.com/$/', ICONO_INSTAGRAM],
    ...PLATAFORMAS.filter(([clave]) => clave === 'bandcamp' || clave === 'soundcloud').map(([clave, nombre, icono]) =>
      [clave, nombre, clave === 'bandcamp' ? 'https://$.bandcamp.com/' : 'https://soundcloud.com/$', icono]),
  ].filter(([clave]) => suyas[clave]).map(([clave, nombre, forma, icono]) => {
    const url = /^https:/.test(suyas[clave]) ? suyas[clave] : forma.replace('$', suyas[clave]);
    const dice = `${nombre} ${t('de', 'of')} ${artistaElegido}`;
    return `<a href="${escapa(url)}" target="_blank" rel="noopener" aria-label="${escapa(dice)}" title="${escapa(dice)}" data-compra><svg viewBox="0 0 24 24" aria-hidden="true">${icono}</svg></a>`;
  }).join('');
}

function muestra({ nuevoFiltro = '', artista = '', genero = '' } = {}) {
  filtro = nuevoFiltro;
  Object.values(elegidos).forEach(s => s.clear());
  if (artista) elegidos.artista.add(artista);
  if (genero) elegidos.genero.add(genero);
  orden = 'nuevo';
  sincroniza();
  $('busca').value = '';
  ponDireccion();
  pintaCatalogo();
}
// naafi.mx/?artista=Lao abre directo en ese artista; es a donde mandan los nombres en las páginas de lanzamientos
function ponDireccion() {
  const p = Object.entries(elegidos).filter(([, v]) => v.size).map(([c, v]) => `${c}=${[...v].map(encodeURIComponent).join(',')}`);
  if (orden !== 'nuevo') p.push(`orden=${orden}`);
  const q = p.length ? `?${p.join('&')}` : location.pathname;
  try { history.replaceState(history.state, '', q); } catch {}
  window.cuentaVisita?.();
}

$('catalogo').addEventListener('click', e => {
  const elegido = e.target.dataset.filtro;
  if (elegido) muestra({ nuevoFiltro: elegido });
  const genero = e.target.dataset.genero;
  if (genero) { muestra({ genero }); $('catalogo').scrollIntoView(); }
});

/* ---------- Fonoteca: botones de filtros, recuadros y filtros activos ---------- */
function opciones(c) {
  // Cuántos lanzamientos hay con cada valor, con los otros filtros ya puestos
  const n = new Map();
  discos.filter(d => (filtro !== 'compilaciones' || d.compilacion) && pasaFiltros(d, c))
    .forEach(d => valoresDe(d, c).forEach(v => n.set(v, (n.get(v) || 0) + 1)));
  elegidos[c].forEach(v => n.has(v) || n.set(v, 0));
  const lista = [...n];
  if (c === 'anio') return lista.sort(([a], [b]) => b - a);
  if (c === 'formato') return lista.sort(([a], [b]) => FORMATOS.indexOf(a) - FORMATOS.indexOf(b));
  if (c === 'artista') return lista.filter(([v]) => v !== 'V/A' && v !== 'N.A.A.F.I').sort(([a], [b]) => porNombre(a, b));
  return lista.sort(([a, x], [b, y]) => y - x || porNombre(a, b));
}
function chipsDe(c) {
  if (c === 'orden') return `<div class="chips">${Object.entries(ORDENES).map(([v, [es, en]]) =>
    `<button type="button" data-c="orden" data-v="${v}" aria-pressed="${orden === v}">${t(es, en)}</button>`).join('')}</div>`;
  const busca = c === 'artista' ? `<input class="busca-crit" type="search" placeholder="${t('Buscar artista', 'Search artist')}" aria-label="${t('Buscar artista', 'Search artist')}">` : '';
  return `${busca}<div class="chips">${opciones(c).map(([v, n]) =>
    `<button type="button" data-c="${c}" data-v="${escapa(v)}" aria-pressed="${elegidos[c].has(v)}"${!n && !elegidos[c].has(v) ? ' hidden' : ''}>${escapa(nombreValor(c, v))}<small>${n}</small></button>`).join('')}</div>`;
}
const nombreCrit = c => c === 'orden' ? t('Orden', 'Order') : t(...CRITERIOS[c]);
function etiquetaCrit(c) {
  if (c === 'orden') return t(...ORDENES[orden]);
  const s = [...elegidos[c]];
  return `${nombreCrit(c)}${s.length === 1 ? ` · ${nombreValor(c, s[0])}` : s.length ? ` · ${s.length}` : ''}`;
}
function pintaCriterios() {
  const caja = $('criterios'), panel = $('panel-crit');
  const activos = Object.values(elegidos).reduce((n, s) => n + s.size, 0);
  caja.querySelectorAll('.crit').forEach(b => {
    const c = b.dataset.crit;
    b.innerHTML = `<span>${escapa(etiquetaCrit(c))}</span>`;
    b.classList.toggle('activo', c === 'orden' ? orden !== 'nuevo' : elegidos[c].size > 0);
    b.setAttribute('aria-expanded', critAbierto === c && !enCelular.matches);
  });
  const abre = caja.querySelector('.abre-filtros');
  abre.innerHTML = `<span>${t('Filtros', 'Filters')}${activos ? ` · ${activos}` : ''}</span>`;
  abre.classList.toggle('activo', activos > 0);
  abre.setAttribute('aria-expanded', filtrosAbiertos);

  const abiertas = new Set([...panel.querySelectorAll('details[open]')].map(x => x.dataset.c));
  if (enCelular.matches) {
    panel.hidden = !filtrosAbiertos;
    panel.className = 'panel-crit acordeon';
    panel.style.left = '';
    if (filtrosAbiertos) {
      const n = discos.filter(d => (filtro !== 'compilaciones' || d.compilacion) && pasaFiltros(d)).length;
      panel.innerHTML = [...Object.keys(CRITERIOS), 'orden'].map(c => {
        const valor = c === 'orden' ? t(...ORDENES[orden]) : [...elegidos[c]].map(v => nombreValor(c, v)).join(', ');
        return `<details data-c="${c}"${abiertas.has(c) ? ' open' : ''}><summary><span>${nombreCrit(c)}</span><em>${escapa(valor)}</em></summary>${chipsDe(c)}</details>`;
      }).join('') + `<button type="button" class="ver-filtros">${n === 1 ? t('Ver 1 lanzamiento', 'Show 1 release') : t(`Ver ${n} lanzamientos`, `Show ${n} releases`)}</button>`;
    }
  } else {
    panel.hidden = !critAbierto;
    panel.className = 'panel-crit';
    if (critAbierto) {
      panel.innerHTML = `<b>${nombreCrit(critAbierto)}</b>${chipsDe(critAbierto)}`;
      const boton = caja.querySelector(`[data-crit="${critAbierto}"]`);
      panel.style.left = `${Math.max(0, Math.min(boton.offsetLeft, caja.clientWidth - panel.offsetWidth))}px`;
    }
  }

  const lista = Object.entries(elegidos).flatMap(([c, s]) => [...s].map(v => [c, v]));
  $('activos').hidden = !lista.length;
  $('activos').innerHTML = lista.map(([c, v]) =>
    `<button type="button" data-quita="${c}" data-v="${escapa(v)}" aria-label="${t('Quitar', 'Remove')} ${escapa(nombreValor(c, v))}">${escapa(nombreValor(c, v))}</button>`).join('') +
    (lista.length > 1 ? `<button type="button" class="quita-todo">${t('Quitar filtros', 'Clear filters')}</button>` : '');
}
function cambiaFiltros() {
  sincroniza();
  if (filtro === 'todo') filtro = '';
  ponDireccion();
  pintaCatalogo();
}
$('criterios').addEventListener('click', e => {
  const crit = e.target.closest('.crit');
  if (crit) { critAbierto = critAbierto === crit.dataset.crit ? '' : crit.dataset.crit; pintaCriterios(); return; }
  if (e.target.closest('.abre-filtros')) { filtrosAbiertos = !filtrosAbiertos; pintaCriterios(); return; }
  if (e.target.closest('.ver-filtros')) { filtrosAbiertos = false; pintaCriterios(); $('cuenta').scrollIntoView({ block: 'start' }); return; }
  const chip = e.target.closest('[data-c]');
  if (!chip || chip.tagName !== 'BUTTON') return;
  const { c, v } = chip.dataset;
  if (c === 'orden') orden = v;
  else elegidos[c].has(v) ? elegidos[c].delete(v) : elegidos[c].add(v);
  cambiaFiltros();
});
$('criterios').addEventListener('input', e => {
  if (!e.target.matches('.busca-crit')) return;
  const q = sinAcentos(e.target.value.trim());
  e.target.nextElementSibling.querySelectorAll('button').forEach(b => {
    b.style.display = !q || sinAcentos(b.dataset.v).includes(q) ? '' : 'none';
  });
});
$('activos').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.classList.contains('quita-todo')) Object.values(elegidos).forEach(s => s.clear());
  else elegidos[b.dataset.quita].delete(b.dataset.v);
  cambiaFiltros();
});
// El recuadro se cierra al hacer clic fuera o con Esc
document.addEventListener('click', e => {
  // composedPath: el botón o la opción a la que se le hizo clic ya se volvió a pintar, pero sigue contando como dentro
  if (critAbierto && !e.composedPath().includes($('criterios'))) { critAbierto = ''; pintaCriterios(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (critAbierto || filtrosAbiertos)) { critAbierto = ''; filtrosAbiertos = false; pintaCriterios(); }
});
enCelular.addEventListener('change', () => { critAbierto = ''; filtrosAbiertos = false; pintaCriterios(); });
$('busca').oninput = () => {
  if (hayFiltros()) { Object.values(elegidos).forEach(x => x.clear()); sincroniza(); ponDireccion(); }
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
function fichaProducto(p) {
  return ficha({
    url: dondeSeCompra(p), foto: p.foto, titulo: [p.artista, p.titulo].filter(Boolean).join(', '), detalle: describe(p), compra: true,
  }, p.precio ? '' : 'agotado');
}

function pintaTienda() {
  const disponibles = productos.filter(p => p.precio);
  const agotados = productos.filter(p => !p.precio);
  const tope = topeFilas('productos');
  // Si los disponibles no alcanzan para llenar las filas, se completan con agotados
  const todos = [...disponibles, ...agotados];
  const visibles = tiendaCompleta ? todos : todos.slice(0, tope);
  $('productos').innerHTML = visibles.map(fichaProducto).join('');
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

// En las portadas de NTS hasta mediados de 2020 el objeto está a la derecha: el recorte cuadrado va de ese lado
const ladoFoto = p => (p.fecha < '2020-06-15' && p.fecha !== '2020-03-06' ? 'derecha' : '');
function ponTapes(id, lista) {
  $(id).innerHTML = lista.map(p => ficha({
    url: paginaNTS(p.ruta), foto: p.foto, titulo: p.titulo, detalle: fechaLarga(p.fecha), suena: `data-tape="${escapa(p.ruta)}"`,
  }, ladoFoto(p))).join('');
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

/* ---------- Tocar un programa ---------- */
function tocaTape(ruta) {
  const p = tapes.find(x => x.ruta === ruta);
  toca({
    clave: ruta,
    titulo: `CDMX Tapes: ${p.titulo}`,
    reproductor: p.audio.includes('mixcloud.com')
      ? `https://www.mixcloud.com/widget/iframe/?hide_cover=1&autoplay=1&feed=${encodeURIComponent(new URL(p.audio).pathname)}`
      : deSoundCloud(p.audio.split('?')[0]),
    pagina: paginaNTS(ruta),
  });
}
document.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return; // quien quiere otra pestaña, la tiene
  const x = e.target.closest('[data-tape]');
  if (x) { e.preventDefault(); tocaTape(x.dataset.tape); }
});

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
// Los nombres de artistas llevan a sus discos y mixes desde cualquier parte: esta lista, el catálogo, el slide y "Acerca de"
document.addEventListener('click', e => {
  const x = e.target.closest('[data-artista]');
  if (!x || !x.closest('[data-tipo="inicio"]') || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  muestra({ artista: x.dataset.artista });
  $('catalogo').scrollIntoView();
});

/* ---------- Buscador de la barra ---------- */
// El artista lleva a sus discos en el catálogo; el lanzamiento, a su página; el merch, a Bandcamp; los programas suenan. Enter abre el primero
const RESULTADOS = { artistas: 6, discos: 18, productos: 9, tapes: 12 };
const simple = s => sinAcentos(s).replace(/[^\p{L}\p{N} ]/gu, ''); // "naafi" encuentra N.A.A.F.I
// Todo sale del más nuevo al más viejo. Si no caben todos, no se quedan fuera los que empiezan con lo escrito
function recientes(lista, texto, campo, tope) {
  if (lista.length <= tope) return lista;
  const exactos = lista.filter(x => simple(campo(x)).startsWith(texto)).slice(0, tope);
  const van = new Set([...exactos, ...lista.filter(x => !exactos.includes(x))].slice(0, tope));
  return lista.filter(x => van.has(x));
}
const grupo = (clase, titulo, filas) => (filas.length ? `<div class="${clase}"><h3>${titulo}</h3><div>${filas.join('')}</div></div>` : '');
// Con suena (data-disco o data-tape), la portada es el botón de play, sin cerrar la búsqueda; el nombre abre lo suyo
const fila = (attrs, foto, titulo, detalle, { suena = '', clase = '' } = {}) => {
  const img = `<img class="${clase}" src="${escapa(foto)}" width="72" height="72" alt="">`;
  const dice = `<span><b>${escapa(titulo)}</b><span>${escapa(detalle)}</span></span>`;
  return suena
    ? `<div class="fila"><button class="toca" ${suena} aria-label="${t('Reproducir', 'Play')} ${escapa(titulo)}">${img}${ICONO_PLAY}</button><a ${attrs}>${dice}</a></div>`
    : `<a class="fila" ${attrs}>${img}${dice}</a>`;
};
function pintaResultados() {
  const texto = simple($('busca-todo').value).trim();
  if (!texto) { $('resultados').innerHTML = ''; return; }
  const busca = (lista, donde, campo, tope) => recientes(lista.filter(x => simple(donde(x)).includes(texto)), texto, campo, tope);
  const arts = busca(artistas, x => x[0], x => x[0], RESULTADOS.artistas);
  const lanz = busca(discos, d => `${d.titulo} ${d.artista} ${(d.generos || []).join(' ')}`, d => d.titulo, RESULTADOS.discos);
  // Merch y ediciones físicas: también por tipo (playera, vinilo, CD, casete…), en los dos idiomas. Lo agotado va al final
  const prods = busca(productos, p => `${p.titulo} ${p.artista || ''} ${(TIPOS[p.tipo] || [p.tipo || '']).join(' ')}`, p => p.titulo, productos.length)
    .sort((x, y) => Boolean(y.precio) - Boolean(x.precio)).slice(0, RESULTADOS.productos);
  const shows = busca([...tapes].sort((x, y) => y.fecha.localeCompare(x.fecha)), p => p.titulo, () => '', RESULTADOS.tapes);
  const resto = grupo('lanz', t('Lanzamientos', 'Releases'), lanz.map(d =>
    fila(d.multi ? `href="https://naafi.mx/${d.multi}/"` : `href="${escapa(urlBandcamp(d.ruta))}" target="_blank" rel="noopener"`, d.foto, d.titulo, d.artista, { suena: d.bandcamp && `data-disco="${d.ruta}"` })))
    + grupo('lanz', t('Tienda', 'Shop'), prods.map(p =>
      fila(destino({ url: dondeSeCompra(p), compra: true }), p.foto, [p.artista, p.titulo].filter(Boolean).join(', '), describe(p))))
    + grupo('lanz', 'CDMX Tapes', shows.map(p =>
      fila(destino({ url: paginaNTS(p.ruta), suena: `data-tape="${escapa(p.ruta)}"` }), p.foto, p.titulo, fechaLarga(p.fecha), { suena: `data-tape="${escapa(p.ruta)}"`, clase: ladoFoto(p) })));
  $('resultados').classList.toggle('junto', !arts.length || !resto);
  $('resultados').innerHTML = grupo('arts', t('Artistas', 'Artists'), arts.map(([a, n]) =>
    `<a href="?artista=${encodeURIComponent(a)}" data-artista="${escapa(a)}">${escapa(a)}<span>${n}</span></a>`))
    + (resto && `<div class="resto">${resto}</div>`)
    || `<p>${t('Nada con esa búsqueda', 'No results')}</p>`;
  marcaSonando();
}
function abreBuscador(abierto) {
  $('buscador').hidden = !abierto;
  $('abre-buscador').setAttribute('aria-expanded', abierto);
  if (abierto) {
    $('busca-todo').focus();
    cargaTapes().then(bien => bien && pintaResultados()); // todos los programas de NTS, no solo los recientes
  }
  else { $('busca-todo').value = ''; pintaResultados(); }
}
$('abre-buscador').onclick = () => abreBuscador($('buscador').hidden);
$('busca-todo').oninput = pintaResultados;
$('buscador').querySelector('form').onsubmit = e => {
  e.preventDefault();
  $('resultados').querySelector('a')?.click();
};
$('resultados').addEventListener('click', e => {
  const a = e.target.closest('a');
  if (a && !a.matches('[data-tape], [data-compra]') && !(e.metaKey || e.ctrlKey || e.shiftKey)) setTimeout(() => abreBuscador(false));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('buscador').hidden) { abreBuscador(false); $('abre-buscador').focus(); }
});
document.addEventListener('pointerdown', e => {
  if (!$('buscador').hidden && !e.target.closest('#buscador, #abre-buscador, #idioma, #reproductor, #a-la-web')) abreBuscador(false);
});

/* ---------- Newsletter ---------- */
// Guarda el correo y el idioma de la página en la lista "Newsletter NAAFI" de Brevo (formulario "Newsletter naafi.mx")
const BREVO = 'https://462ad2f9.sibforms.com/serve/MUIFAB-1rTPZCFEuRdcLqXVyzfSaLOYcIcdjWEodfoobWdqUuuw5r-Xrinkribfoq8RwVnFrVelouj-yFr4zQeq4nhRVQsTOXBP-fmIMZnpf7XqSRl94KbBoNJcgxqp8SyGaG_CQHD0zdcSmYc-a-RLtO9SHDxEOqV0X1_0Pfstt-0IxVb0jj70S8z-9vUQ8spNhtIZj4YVb3vKRtg==?isAjax=1';
const AVISOS = {
  inicio: ['Te sales cuando quieras.', 'You can leave anytime.'],
  falta: ['Revisa tu correo, algo no cuadra.', 'Check your email, something looks off.'],
  enviando: ['Enviando…', 'Sending…'],
  listo: ['Listo, ya estás en la lista.', "Done, you're on the list."],
  error: ['No se pudo. Inténtalo otra vez.', "That didn't work. Try again."],
};
let avisoNewsletter = 'inicio';
function avisaNewsletter(cual = avisoNewsletter) {
  avisoNewsletter = cual;
  $('aviso-newsletter').textContent = t(...AVISOS[cual]);
}
$('forma-newsletter').onsubmit = async e => {
  e.preventDefault();
  const campo = $('tu-correo');
  campo.value = campo.value.trim();
  if (!campo.checkValidity() || !/@[^@]+\.[^@.]+$/.test(campo.value)) { avisaNewsletter('falta'); campo.focus(); return; }
  if ($('trampa').value || avisoNewsletter === 'enviando') return; // solo un robot llena la trampa
  avisaNewsletter('enviando');
  const datos = new FormData();
  for (const [clave, valor] of [['EMAIL', campo.value], ['IDIOMA', t('es', 'en')], ['email_address_check', ''], ['locale', t('es', 'en')]]) datos.append(clave, valor);
  try {
    const r = await fetch(BREVO, { method: 'POST', body: datos });
    const bien = r.ok && (await r.json()).success;
    if (bien) { campo.value = ''; dispatchEvent(new Event('naafi-newsletter')); }
    avisaNewsletter(bien ? 'listo' : 'error');
  } catch { avisaNewsletter('error'); }
};

document.querySelector('a[href="#privacidad"]').onclick = () => { $('privacidad').open = true; };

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

// Lee los filtros de la dirección (?artista=Lao, ?genero=tribal,dembow&pais=México…), sin importar acentos ni mayúsculas
const pideDireccion = () => {
  const q = new URLSearchParams(location.search);
  const firma = () => Object.entries(elegidos).map(([c, s]) => `${c}:${[...s].join(',')}`).join('|') + orden;
  const antes = firma();
  Object.keys(elegidos).forEach(c => {
    elegidos[c].clear();
    const todos = [...new Set(discos.flatMap(d => valoresDe(d, c)))];
    (q.get(c) || '').split(',').map(sinAcentos).filter(Boolean).forEach(p => {
      const v = todos.find(x => sinAcentos(x) === p);
      if (v) elegidos[c].add(v);
    });
  });
  orden = ORDENES[q.get('orden')] ? q.get('orden') : 'nuevo';
  sincroniza();
  return firma() !== antes;
};
const baja = () => $('catalogo').scrollIntoView({ behavior: 'instant' });
pideDireccion();
traduce();
if (hayFiltros()) {
  // El carrusel y las fotos terminan de acomodarse después: se baja al cargar y se corrige al final
  baja();
  if (document.readyState !== 'complete') addEventListener('load', baja, { once: true });
}
// Al volver aquí desde un lanzamiento sin recargar (reproductor.js). atras: con el botón de regresar, se queda como estaba
Repro.alVolver = atras => {
  let guardado;
  try { guardado = localStorage.getItem('naafi-idioma'); } catch {}
  const cambia = guardado && (guardado === 'en') !== ingles;
  if (cambia) ingles = !ingles;
  const cambio = pideDireccion();
  if (!atras || cambio) { filtro = ''; $('busca').value = ''; pintaCatalogo(); }
  if (cambia) traduce();
  document.documentElement.lang = t('es', 'en');
  dispatchEvent(new Event('resize'));
  if (!atras && hayFiltros()) baja();
};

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
