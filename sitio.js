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
// Plataformas en el orden en que salen en el reproductor: [clave, nombre, ícono]
const PLATAFORMAS = [
  ['bandcamp', 'Bandcamp', '<path d="M0 18.75l7.437-13.5H24l-7.438 13.5H0z"/>'],
  ['soundcloud', 'SoundCloud', '<path d="M23.999 14.165c-.052 1.796-1.612 3.169-3.4 3.169h-8.18a.68.68 0 0 1-.675-.683V7.862a.747.747 0 0 1 .452-.724s.75-.513 2.333-.513a5.364 5.364 0 0 1 2.763.755 5.433 5.433 0 0 1 2.57 3.54c.282-.08.574-.121.868-.12.884 0 1.73.358 2.347.992s.948 1.49.922 2.373ZM10.721 8.421c.247 2.98.427 5.697 0 8.672a.264.264 0 0 1-.53 0c-.395-2.946-.22-5.718 0-8.672a.264.264 0 0 1 .53 0ZM9.072 9.448c.285 2.659.37 4.986-.006 7.655a.277.277 0 0 1-.55 0c-.331-2.63-.256-5.02 0-7.655a.277.277 0 0 1 .556 0Zm-1.663-.257c.27 2.726.39 5.171 0 7.904a.266.266 0 0 1-.532 0c-.38-2.69-.257-5.21 0-7.904a.266.266 0 0 1 .532 0Zm-1.647.77a26.108 26.108 0 0 1-.008 7.147.272.272 0 0 1-.542 0 27.955 27.955 0 0 1 0-7.147.275.275 0 0 1 .55 0Zm-1.67 1.769c.421 1.865.228 3.5-.029 5.388a.257.257 0 0 1-.514 0c-.21-1.858-.398-3.549 0-5.389a.272.272 0 0 1 .543 0Zm-1.655-.273c.388 1.897.26 3.508-.01 5.412-.026.28-.514.283-.54 0-.244-1.878-.347-3.54-.01-5.412a.283.283 0 0 1 .56 0Zm-1.668.911c.4 1.268.257 2.292-.026 3.572a.257.257 0 0 1-.514 0c-.241-1.262-.354-2.312-.023-3.572a.283.283 0 0 1 .563 0Z"/>'],
  ['boomkat', 'Boomkat', '<circle cx="12" cy="12" r="12"/><text x="12" y="16.4" text-anchor="middle">BK</text>'],
  ['spotify', 'Spotify', '<path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>'],
  ['apple', 'Apple Music', '<path d="M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z"/>'],
];
const ICONO_INSTAGRAM = '<path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/>';
const ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7.5 7 12 2.5 16.5 7M8 10H5v11h14V10h-3"/></svg>';

// Piezas de cada ficha. d = { url, foto, titulo, detalle, suena, compra }
//   suena: data-disco o data-tape. Portada y botón de play lo reproducen; con Cmd o Ctrl se abre su página
//   pagina: la página del disco en naafi.mx. La abre el título; sin ella el título hace lo mismo que la portada
//   artista: en los discos va en lugar de detalle, y cada nombre lleva a lo suyo
//   compra: los productos abren Bandcamp en una ventana encima de la página
const destino = d => `href="${escapa(d.url)}" target="_blank" rel="noopener"${d.compra ? ' data-compra' : ''}${d.suena ? ` ${d.suena}` : ''}`;
const caratula = (d, lado, carga = ' loading="lazy"') => `<div class="caratula">
    <a ${destino(d)} tabindex="-1" aria-hidden="true"><img class="foto" src="${escapa(d.foto)}" width="${lado}" height="${lado}" alt=""${carga}></a>
    ${d.suena ? `<button class="reproduce" ${d.suena} aria-label="${t('Reproducir', 'Play')} ${escapa(d.titulo)}">${ICONO_PLAY}</button>` : ''}</div>`;
// Cada disco comparte su multi link (naafi.mx/carpeta); lo que no tiene comparte su página de Bandcamp o NTS
const linkDe = d => d.multi ? `https://naafi.mx/${d.multi}/` : urlBandcamp(d.ruta);
const compartir = d => `<button class="compartir" data-comparte="${escapa(d.comparte || d.url)}" data-titulo="${escapa(d.titulo)}" aria-label="${t('Compartir', 'Share')} ${escapa(d.titulo)}" title="${t('Compartir', 'Share')}">${ICONO_COMPARTIR}</button>`;
// Cada artista por separado, con link a sus discos y mixes; "N.A.A.F.I" y "V/A" no llevan
const firma = s => s.split(/( & |, )/).map((a, i) => (i % 2 || a === 'V/A' || a === 'N.A.A.F.I'
  ? escapa(a) : `<a href="?artista=${encodeURIComponent(a)}" data-artista="${escapa(a)}">${escapa(a)}</a>`)).join('');
const ficha = (d, clase = '') => `<article class="ficha ${clase}">
  ${caratula(d, 400)}
  <div class="texto">${d.artista
    ? `<div class="nombre"><a ${d.pagina ? `href="${d.pagina}"` : destino(d)}><b>${escapa(d.titulo)}</b></a><span>${firma(d.artista)}</span></div>`
    : `<a class="nombre" ${destino(d)}><b>${escapa(d.titulo)}</b><span>${escapa(d.detalle)}</span></a>`}${compartir(d)}</div></article>`;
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
  $('busca').placeholder = t('Buscar artista o título', 'Search artist or title');
  $('busca').setAttribute('aria-label', $('busca').placeholder);
  $('antes').setAttribute('aria-label', t('Anterior', 'Previous'));
  $('sigue').setAttribute('aria-label', t('Siguiente', 'Next'));
  $('idioma').textContent = t('EN', 'ES');
  $('idioma').setAttribute('aria-label', t('View in English', 'Ver en español'));
  pintaDetalles();
  pintaPlataformas();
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
    url: urlBandcamp(d.ruta), pagina: d.multi && `https://naafi.mx/${d.multi}/`, comparte: linkDe(d), foto: d.foto, titulo: d.titulo, artista: d.artista, suena: d.bandcamp && `data-disco="${d.ruta}"`,
  })).join('');

  const n = encontrados.length;
  const unidad = n === 1 ? t('lanzamiento', 'release') : t('lanzamientos', 'releases');
  const cuenta = n
    ? `${corto ? `${visibles.length} ${t('de', 'of')} ` : ''}${n} ${unidad}${artistaElegido ? ` ${t('de', 'by')} ${escapa(artistaElegido)}` : ''}`
    : t('Nada con esa búsqueda', 'No results');
  $('cuenta').innerHTML = `<span>${cuenta}</span>${filtrado ? `<button data-filtro="todo">${t('Ver todo', 'Show all')}</button>` : ''}`;

  // Con un artista escogido, la sección lleva su nombre y suma su merch y sus tapes
  $('titulo-catalogo').textContent = artistaElegido || t('Catálogo', 'Catalog');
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
    return `<a href="${escapa(url)}" target="_blank" rel="noopener" aria-label="${escapa(dice)}" title="${escapa(dice)}"><svg viewBox="0 0 24 24" aria-hidden="true">${icono}</svg></a>`;
  }).join('');
}

function muestra({ nuevoFiltro = '', artista = '' } = {}) {
  filtro = nuevoFiltro;
  artistaElegido = artista;
  $('busca').value = '';
  ponDireccion();
  pintaCatalogo();
}
// naafi.mx/?artista=Lao abre directo en ese artista; es a donde mandan los nombres en las páginas de lanzamientos
function ponDireccion() {
  try { history.replaceState(null, '', artistaElegido ? `?artista=${encodeURIComponent(artistaElegido)}` : location.pathname); } catch {}
  window.cuentaVisita?.();
}

$('catalogo').addEventListener('click', e => {
  const elegido = e.target.dataset.filtro;
  if (elegido) muestra({ nuevoFiltro: elegido });
});
$('busca').oninput = () => {
  if (artistaElegido) { artistaElegido = ''; ponDireccion(); }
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
    url: urlBandcamp(p.ruta), foto: p.foto, titulo: [p.artista, p.titulo].filter(Boolean).join(', '), detalle: describe(p), compra: true,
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
// Al escoger un disco salen los íconos de las plataformas donde está; los programas llevan su página de NTS
let abierto = null; // { titulo, pagina, comparte, enlaces } de lo que suena
function pintaPlataformas() {
  if (!abierto) return;
  const { titulo, pagina, comparte, enlaces } = abierto;
  $('plataformas').innerHTML = (enlaces
    ? PLATAFORMAS.filter(([clave]) => enlaces[clave]).map(([clave, nombre, icono]) =>
      `<a href="${escapa(enlaces[clave])}" target="_blank" rel="noopener" aria-label="${nombre}" title="${nombre}"${clave === 'bandcamp' ? ' data-compra' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${icono}</svg></a>`).join('')
    : `<a class="nts" href="${escapa(pagina)}" target="_blank" rel="noopener">${t('Ver en NTS', 'View on NTS')}</a>`)
    + compartir({ url: comparte, titulo });
}
function toca({ clave, titulo, reproductor, pagina, comparte = pagina, enlaces }) {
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
  abierto = { titulo, pagina, comparte, enlaces };
  pintaPlataformas();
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
      : `https://bandcamp.com/EmbeddedPlayer/${d.bandcamp}/size=large/bgcol=333333/linkcol=ffffff/tracklist=false/artwork=none/`,
    pagina: urlBandcamp(ruta),
    comparte: linkDe(d),
    enlaces: { bandcamp: urlBandcamp(ruta), soundcloud: d.soundcloud && `https://soundcloud.com/${d.soundcloud}`, ...d.enlaces },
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
// En celular SoundCloud puede no arrancar solo: cuando avisa que está listo, se le pide tocar, una vez por disco
let yaPedido = null;
addEventListener('message', e => {
  const marco = $('audio').firstElementChild;
  if (e.origin !== 'https://w.soundcloud.com' || !marco || e.source !== marco.contentWindow || marco === yaPedido) return;
  if (!matchMedia('(hover: none)').matches) return;
  let aviso = e.data;
  try { if (typeof aviso === 'string') aviso = JSON.parse(aviso); } catch { return; }
  if (aviso?.method !== 'ready') return;
  yaPedido = marco;
  ordena('play');
});
// El reproductor de Bandcamp no pasa de 700 px: en pantallas más anchas se agranda hasta llenar la barra
new ResizeObserver(() => $('audio').style.setProperty('--escala', $('audio').clientWidth / 700)).observe($('audio'));
// La página y el aviso dejan libre el alto del reproductor
new ResizeObserver(() => document.body.style.setProperty('--alto', `${$('reproductor').offsetHeight}px`)).observe($('reproductor'));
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
// Los nombres de artistas llevan a sus discos y mixes desde cualquier parte: esta lista, el catálogo, el slide y "Acerca de"
document.addEventListener('click', e => {
  const x = e.target.closest('[data-artista]');
  if (!x || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  muestra({ artista: x.dataset.artista });
  $('catalogo').scrollIntoView();
});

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

const pedido = sinAcentos(new URLSearchParams(location.search).get('artista') || '');
if (pedido) artistaElegido = discos.flatMap(d => d.artistas).find(a => sinAcentos(a) === pedido) || '';
traduce();
if (artistaElegido) {
  // El carrusel y las fotos terminan de acomodarse después: se baja al cargar y se corrige al final
  const baja = () => $('catalogo').scrollIntoView({ behavior: 'instant' });
  baja();
  if (document.readyState !== 'complete') addEventListener('load', baja, { once: true });
}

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

// Contador de visitas
{ const s = document.createElement('script'); s.src = '/contador.js'; s.async = true; if (location.hostname === 'naafi.mx') document.head.append(s); }
