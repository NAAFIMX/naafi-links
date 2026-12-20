// Reproductor de abajo, compartir y cambio de página sin cortar la música.
// Va en la página principal (antes de sitio.js) y en las de lanzamiento (antes de lanzamiento.js).
'use strict';
window.Repro = (() => {
  const $ = id => document.getElementById(id);
  const escapa = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const t = (es, en) => (document.documentElement.lang === 'en' ? en : es);
  const urlBandcamp = ruta => ruta.replace(/^([^/]+)/, 'https://$1.bandcamp.com');
  // Cada disco comparte su multi link (naafi.mx/carpeta); lo que no tiene comparte su página de Bandcamp o NTS
  const linkDe = d => d.multi ? `https://naafi.mx/${d.multi}/` : urlBandcamp(d.ruta);
  // Plataformas en el orden en que salen en el reproductor: [clave, nombre, ícono]
  const PLATAFORMAS = [
    ['bandcamp', 'Bandcamp', '<path d="M0 18.75l7.437-13.5H24l-7.438 13.5H0z"/>'],
    ['boomkat', 'Boomkat', '<circle cx="12" cy="12" r="12"/><text x="12" y="16.4" text-anchor="middle">BK</text>'],
    ['soundcloud', 'SoundCloud', '<path d="M23.999 14.165c-.052 1.796-1.612 3.169-3.4 3.169h-8.18a.68.68 0 0 1-.675-.683V7.862a.747.747 0 0 1 .452-.724s.75-.513 2.333-.513a5.364 5.364 0 0 1 2.763.755 5.433 5.433 0 0 1 2.57 3.54c.282-.08.574-.121.868-.12.884 0 1.73.358 2.347.992s.948 1.49.922 2.373ZM10.721 8.421c.247 2.98.427 5.697 0 8.672a.264.264 0 0 1-.53 0c-.395-2.946-.22-5.718 0-8.672a.264.264 0 0 1 .53 0ZM9.072 9.448c.285 2.659.37 4.986-.006 7.655a.277.277 0 0 1-.55 0c-.331-2.63-.256-5.02 0-7.655a.277.277 0 0 1 .556 0Zm-1.663-.257c.27 2.726.39 5.171 0 7.904a.266.266 0 0 1-.532 0c-.38-2.69-.257-5.21 0-7.904a.266.266 0 0 1 .532 0Zm-1.647.77a26.108 26.108 0 0 1-.008 7.147.272.272 0 0 1-.542 0 27.955 27.955 0 0 1 0-7.147.275.275 0 0 1 .55 0Zm-1.67 1.769c.421 1.865.228 3.5-.029 5.388a.257.257 0 0 1-.514 0c-.21-1.858-.398-3.549 0-5.389a.272.272 0 0 1 .543 0Zm-1.655-.273c.388 1.897.26 3.508-.01 5.412-.026.28-.514.283-.54 0-.244-1.878-.347-3.54-.01-5.412a.283.283 0 0 1 .56 0Zm-1.668.911c.4 1.268.257 2.292-.026 3.572a.257.257 0 0 1-.514 0c-.241-1.262-.354-2.312-.023-3.572a.283.283 0 0 1 .563 0Z"/>'],
    ['apple', 'Apple Music', '<path d="M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z"/>'],
    ['spotify', 'Spotify', '<path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>'],
  ];
  const ICONO_PLAY = '<svg class="boton-play" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24"/><path class="play" d="M19 14v20l16-10z"/><path class="suena" d="M14 21h4v12h-4zM22 14h4v19h-4zM30 25h4v8h-4z"/></svg>';
  const ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7.5 7 12 2.5 16.5 7M8 10H5v11h14V10h-3"/></svg>';
  const compartir = d => `<button class="compartir" data-comparte="${escapa(d.comparte || d.url)}" data-titulo="${escapa(d.titulo)}" aria-label="${t('Compartir', 'Share')} ${escapa(d.titulo)}" title="${t('Compartir', 'Share')}">${ICONO_COMPARTIR}</button>`;

  // Los datos de datos.js: en la página principal ya están cargados; en las de lanzamiento se piden una vez
  let pedidos = null;
  const datos = () => pedidos ??= typeof DATOS !== 'undefined' ? Promise.resolve(DATOS) : fetch('/datos.js').then(r => r.text())
    .then(s => JSON.parse(s.slice(s.indexOf('const DATOS = ') + 14).trim().replace(/;$/, '')))
    .catch(e => { pedidos = null; throw e; });

  /* ---------- Piezas ---------- */
  // Todo lo que haya en la página se guarda en una "vista"; el reproductor queda afuera y por eso sobrevive al cambiar
  const envuelve = (tipo, hijos) => {
    const v = document.createElement('div');
    v.className = 'vista';
    v.dataset.tipo = tipo;
    v.append(...hijos);
    return v;
  };
  const guion = document.currentScript;
  let vista = envuelve(document.querySelector('main.pg') ? 'disco' : 'inicio',
    [...document.body.children].filter(e => e.tagName !== 'SCRIPT'));
  document.body.prepend(vista);
  guion.insertAdjacentHTML('beforebegin', `<aside id="reproductor" hidden>
  <div class="sonando">
    <b id="sonando-titulo"></b>
    <button id="cancion-antes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h3v14H5zM20 5v14L9 12z"/></svg></button>
    <button id="cancion-sigue"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h3v14h-3zM4 5v14l11-7z"/></svg></button>
    <div id="plataformas"></div>
    <button id="cerrar-reproductor">×</button>
  </div>
  <div id="audio"></div>
</aside><div id="aviso" role="status"></div>`);

  /* ---------- Reproductor ---------- */
  // Uno solo para todo: discos (SoundCloud; si no están ahí, Bandcamp) y programas (SoundCloud o Mixcloud)
  // Al escoger un disco salen los íconos de las plataformas donde está; los programas llevan su página de NTS
  let sonando = ''; // ruta del disco o programa que está en la barra
  let abierto = null; // { titulo, pagina, comparte, enlaces } de lo que suena
  // El reproductor de Bandcamp de la página de lanzamiento: { marco, hueco, ruta, enUso, abajo }
  let propio = null;
  let bajado = null;

  function pintaPlataformas() {
    $('cancion-antes').setAttribute('aria-label', t('Canción anterior', 'Previous track'));
    $('cancion-sigue').setAttribute('aria-label', t('Canción siguiente', 'Next track'));
    $('cerrar-reproductor').setAttribute('aria-label', t('Cerrar reproductor', 'Close player'));
    if (!abierto) return;
    const { titulo, pagina, comparte, enlaces } = abierto;
    $('plataformas').innerHTML = (enlaces
      ? PLATAFORMAS.filter(([clave]) => enlaces[clave]).map(([clave, nombre, icono]) =>
        `<a href="${escapa(enlaces[clave])}" target="_blank" rel="noopener" aria-label="${nombre}" title="${nombre}" data-compra><svg viewBox="0 0 24 24" aria-hidden="true">${icono}</svg></a>`).join('')
      : `<a class="nts" href="${escapa(pagina)}" target="_blank" rel="noopener" data-compra>${t('Ver en NTS', 'View on NTS')}</a>`)
      + compartir({ url: comparte, titulo });
  }
  new MutationObserver(pintaPlataformas).observe(document.documentElement, { attributeFilter: ['lang'] });

  function marcaSonando() {
    document.body.classList.toggle('con-musica', Boolean(sonando));
    document.querySelectorAll('[data-disco], [data-tape]').forEach(e =>
      e.classList.toggle('activa', (e.dataset.disco || e.dataset.tape) === sonando));
  }
  function abreBarra({ clave, titulo, pagina, pagNaafi, comparte = pagina, enlaces, oscuro, conSaltos }) {
    sonando = clave;
    $('audio').classList.toggle('oscuro', oscuro);
    ['cancion-antes', 'cancion-sigue'].forEach(id => { $(id).hidden = !conSaltos; });
    // El título lleva a la página del lanzamiento, también sin cortar la música
    $('sonando-titulo').innerHTML = pagNaafi ? `<a href="${escapa(pagNaafi)}">${escapa(titulo)}</a>` : escapa(titulo);
    abierto = { titulo, pagina, comparte, enlaces };
    pintaPlataformas();
    $('reproductor').hidden = false;
    marcaSonando();
  }
  function cierra() {
    sonando = '';
    abierto = null;
    $('audio').replaceChildren();
    bajado?.marco.remove();
    bajado = null;
    $('reproductor').hidden = true;
    marcaSonando();
  }
  function toca({ clave, reproductor, titulo, ...resto }) {
    if (clave === sonando) return;
    bajado?.marco.remove();
    bajado = null;
    callaPropio();
    const marco = document.createElement('iframe');
    marco.title = titulo;
    marco.allow = 'autoplay; encrypted-media';
    marco.src = reproductor;
    $('audio').replaceChildren(marco);
    abreBarra({
      clave, titulo, ...resto,
      oscuro: reproductor.includes('bandcamp.com'),
      // Los discos con varias canciones en SoundCloud llevan botones de anterior y siguiente
      conSaltos: reproductor.includes('w.soundcloud.com') && reproductor.includes('%2Fsets%2F'),
    });
  }
  const deSoundCloud = url => `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&color=%23000000&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&visual=false`;
  const fichaDe = d => ({
    clave: d.ruta,
    titulo: `${d.titulo}, ${d.artista}`,
    pagina: urlBandcamp(d.ruta),
    pagNaafi: d.multi && `/${d.multi}/`,
    comparte: linkDe(d),
    enlaces: { bandcamp: urlBandcamp(d.ruta), soundcloud: d.soundcloud && `https://soundcloud.com/${d.soundcloud}`, ...d.enlaces },
  });
  async function tocaDisco(ruta) {
    let d;
    try { d = (await datos()).discos.find(x => x.ruta === ruta); } catch {}
    if (!d) { open(urlBandcamp(ruta), '_blank', 'noopener'); return; }
    toca({
      ...fichaDe(d),
      reproductor: d.soundcloud
        ? deSoundCloud(`https://soundcloud.com/${d.soundcloud}`)
        : `https://bandcamp.com/EmbeddedPlayer/${d.bandcamp}/size=large/bgcol=333333/linkcol=ffffff/tracklist=false/artwork=none/`,
    });
  }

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
  new ResizeObserver(() => document.body.style.setProperty('--escala', $('audio').clientWidth / 700)).observe($('audio'));
  // La página y el aviso dejan libre el alto del reproductor
  new ResizeObserver(() => document.body.style.setProperty('--alto', `${$('reproductor').offsetHeight}px`)).observe($('reproductor'));
  $('cancion-antes').onclick = () => ordena('prev');
  $('cancion-sigue').onclick = () => ordena('next');
  $('cerrar-reproductor').onclick = cierra;

  /* ---------- Reproductor de Bandcamp de la página de lanzamiento ---------- */
  // Un iframe que se mueve de lugar se recarga y se calla. Por eso no va dentro de la página: se pone encima de su hueco
  const acomoda = () => {
    if (!propio) return;
    const r = propio.hueco.getBoundingClientRect();
    Object.assign(propio.marco.style, { left: `${r.left + scrollX}px`, top: `${r.top + scrollY}px`, width: `${r.width}px`, height: `${r.height}px` });
  };
  const mide = new ResizeObserver(acomoda);
  mide.observe(document.body);
  addEventListener('resize', acomoda);
  function ponPropio() {
    const hueco = vista.querySelector('[data-marco]');
    if (!hueco) return;
    const marco = document.createElement('iframe');
    marco.className = 'marco';
    marco.title = hueco.dataset.titulo;
    marco.allow = 'autoplay; encrypted-media';
    marco.src = hueco.dataset.marco;
    propio = { marco, hueco, ruta: hueco.dataset.ruta, pagNaafi: location.pathname, enUso: false };
    $('reproductor').before(marco);
    mide.observe(hueco);
    acomoda();
  }
  // Bandcamp no avisa cuándo suena: se toma como en uso desde que le hacen clic adentro, y entonces se calla la barra
  function revisaPropio() {
    if (!propio || propio.enUso || document.activeElement !== propio.marco) return;
    propio.enUso = true;
    if (sonando) cierra();
  }
  addEventListener('blur', () => setTimeout(revisaPropio));
  setInterval(revisaPropio, 300); // al hacer clic de un reproductor a otro la página no se entera
  // Para callarlo hay que volver a cargarlo
  function callaPropio() {
    if (!propio?.enUso) return;
    propio.enUso = false;
    const nuevo = propio.marco.cloneNode();
    propio.marco.replaceWith(nuevo);
    propio.marco = nuevo;
  }
  async function guardaPropio() {
    if (!propio) return;
    const p = propio;
    propio = null;
    mide.unobserve(p.hueco);
    if (!p.enUso) { p.marco.remove(); return; }
    p.marco.removeAttribute('style');
    p.marco.classList.add('abajo');
    bajado = p;
    $('audio').replaceChildren();
    const basico = { clave: p.ruta, titulo: p.marco.title, pagina: urlBandcamp(p.ruta), pagNaafi: p.pagNaafi, comparte: `https://naafi.mx${p.pagNaafi}`, enlaces: { bandcamp: urlBandcamp(p.ruta) }, oscuro: true };
    abreBarra(basico);
    try {
      const d = (await datos()).discos.find(x => x.ruta === p.ruta);
      if (d && bajado === p) abreBarra({ ...basico, ...fichaDe(d) });
    } catch {} // sin datos se queda con lo básico
  }

  /* ---------- Clics ---------- */
  // Comprar y las plataformas se abren en una ventana encima de la página (data-compra), para no salirse ni cortar la música.
  // Es una sola: el siguiente link entra en la misma. En celular, o si el navegador no la deja, abre una pestaña o la app
  let ventana = null;
  function abreCompra(url) {
    if (matchMedia('(hover: none), (max-width: 900px)').matches) return false;
    if (ventana && !ventana.closed) {
      try { ventana.location.href = url; ventana.focus(); return true; } catch {}
    }
    const w = 1040;
    const h = Math.min(800, screen.availHeight - 60);
    ventana = open(url, '_blank', `popup,width=${w},height=${h},left=${Math.round(screenX + (outerWidth - w) / 2)},top=${Math.round(screenY + (outerHeight - h) / 2)}`);
    // No se le quita el opener: sin él el navegador ya no deja cambiarle el link y se juntarían ventanas
    ventana?.focus();
    return Boolean(ventana);
  }
  // Spotify y Apple Music en computadora: intenta abrir la app; si en un momento la ventana no perdió el foco, no hay app y abre la web.
  // Mientras, sale un botón para irse a la web a mano (si cancelan el permiso del navegador, por ejemplo).
  // En celular no hace falta: el link normal abre la app. La app de Apple Music solo se intenta en Mac
  const ESPERA_APP = 1500;
  const enApp = url => {
    const s = url.match(/^https:\/\/open\.spotify\.com\/(?:intl-[\w-]+\/)?(album|track|artist|playlist)\/(\w+)/);
    if (s) return `spotify:${s[1]}:${s[2]}`;
    return /^https:\/\/music\.apple\.com\//.test(url) && /Mac/.test(navigator.platform) ? url.replace(/^https/, 'music') : '';
  };
  let quitaApp = null;
  function abreApp(url) {
    const app = !matchMedia('(hover: none), (max-width: 900px)').matches && enApp(url);
    if (!app) return false;
    quitaApp?.();
    const boton = document.createElement('a');
    boton.id = 'a-la-web';
    boton.href = url;
    boton.target = '_blank';
    boton.rel = 'noopener';
    boton.textContent = t('¿No se abrió la app? Abrir en la web', "App didn't open? Open on the web");
    const marco = document.createElement('iframe'); // en un marco aparte, para que un fallo no saque de la página
    marco.hidden = true;
    let salio = false;
    const sale = () => { salio = true; };
    addEventListener('blur', sale);
    document.body.append(boton, marco);
    marco.src = app;
    const prueba = setTimeout(() => {
      removeEventListener('blur', sale);
      if (!salio && document.hasFocus() && !document.hidden && abreCompra(url)) quitaApp?.();
    }, ESPERA_APP);
    const adios = setTimeout(() => quitaApp?.(), 10000);
    boton.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.stopPropagation();
      if (abreCompra(url)) e.preventDefault();
      setTimeout(() => quitaApp?.());
    };
    quitaApp = () => {
      clearTimeout(prueba);
      clearTimeout(adios);
      removeEventListener('blur', sale);
      boton.remove();
      marco.remove();
      quitaApp = null;
    };
    return true;
  }
  let relojAviso;
  function avisa(texto) {
    $('aviso').textContent = texto;
    $('aviso').classList.add('visible');
    clearTimeout(relojAviso);
    relojAviso = setTimeout(() => $('aviso').classList.remove('visible'), 2200);
  }
  // Compartir: en celular abre el menú del teléfono; en computadora copia el link
  async function comparte(url, titulo) {
    if (navigator.share && matchMedia('(hover: none)').matches) {
      try { await navigator.share({ title: `${titulo} | NAAFI`, url }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); avisa(t('Link copiado', 'Link copied')); }
    catch { avisa(url); }
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-comparte]');
    if (c) { comparte(c.dataset.comparte, c.dataset.titulo); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // quien quiere otra pestaña, la tiene
    const conApp = e.target.closest('a[href^="https://open.spotify.com/"], a[href^="https://music.apple.com/"]');
    if (conApp && abreApp(conApp.href)) { e.preventDefault(); return; }
    const x = e.target.closest('[data-disco], [data-compra]');
    if (!x) return;
    if (x.dataset.disco) { e.preventDefault(); tocaDisco(x.dataset.disco); }
    else if (abreCompra(x.href)) e.preventDefault();
  });

  /* ---------- Pasar de una página a otra sin recargar ---------- */
  // Solo entre la página principal y las de lanzamiento. Si algo falla, se abre como siempre
  const OTRAS = /^\/(generador|links|singles|ep-lp)\//;
  const pasa = u => u.pathname === '/' || (/^\/[\w-]+\/$/.test(u.pathname) && !OTRAS.test(u.pathname));
  const version = doc => doc.querySelector('script[src*="reproductor.js"]')?.getAttribute('src').split('?')[1];
  const miVersion = version(document);
  let inicio = vista.dataset.tipo === 'inicio' ? vista : null; // la página principal no se borra, solo se esconde
  const cabeza = doc => ({ titulo: doc.title, canonico: doc.querySelector('link[rel=canonical]')?.href, descripcion: doc.querySelector('meta[name=description]')?.content });
  let cabezaInicio = inicio && cabeza(document);
  const hojaInicio = () => document.querySelector('link[href*="estilos.css"]');
  const alturas = new Map(); // hasta dónde se había bajado en cada página, para el botón de regresar
  let paso = 0, aqui = 0, turno = 0, ruta = location.pathname;

  const cargaHoja = href => new Promise((ok, mal) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href; l.onload = ok; l.onerror = mal;
    // Antes que las demás, para que el orden sea el mismo que en la página principal
    document.head.prepend(l);
  });
  const cargaGuion = src => new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = mal;
    document.body.append(s);
  });
  const trae = async url => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    return new DOMParser().parseFromString(await r.text(), 'text/html');
  };

  async function ve(u, atras) {
    const mio = ++turno, destino = u.pathname + u.search + u.hash;
    const abre = () => (atras ? location.reload() : location.assign(destino));
    try {
      const aInicio = u.pathname === '/';
      const doc = aInicio && inicio ? null : await trae(u.pathname);
      if (mio !== turno) return;
      if (doc && (version(doc) !== miVersion || (!aInicio && !doc.querySelector('main.pg')))) { abre(); return; }
      let guiones = [], nueva = inicio, cab = cabezaInicio;
      if (doc) {
        cab = cabeza(doc);
        doc.querySelectorAll('noscript').forEach(e => e.remove());
      }
      if (!aInicio && !window.arrancaDisco) {
        // Primera página de lanzamiento desde la principal: faltan su diseño y sus funciones
        await Promise.all([cargaHoja(doc.querySelector('link[href*="lanzamiento.css"]').getAttribute('href')), cargaGuion(doc.querySelector('script[src*="lanzamiento.js"]').getAttribute('src'))]);
        if (mio !== turno) return;
      }
      if (aInicio && !inicio) {
        guiones = [...doc.querySelectorAll('script[src*="datos.js"], script[src*="sitio.js"]')].map(s => `/${s.getAttribute('src')}`);
        // La hoja de la página principal entra apagada y se prende junto con su vista
        await cargaHoja(`/${doc.querySelector('link[href*="estilos.css"]').getAttribute('href')}`);
        if (mio !== turno) { hojaInicio().remove(); return; }
      }

      alturas.set(aqui, scrollY);
      history.scrollRestoration = 'manual';
      if (atras) aqui = history.state?.paso ?? 0;
      else { aqui = ++paso; history.pushState({ paso: aqui }, '', destino); }
      ruta = u.pathname;
      // Ya con la dirección nueva, para que las fotos de la página se pidan de su carpeta
      if (doc) nueva = envuelve(aInicio ? 'inicio' : 'disco', [...doc.body.children].filter(e => e.tagName !== 'SCRIPT').map(e => document.adoptNode(e)));

      guardaPropio();
      if (vista === inicio) vista.hidden = true; else vista.remove();
      vista = nueva;
      if (hojaInicio()?.sheet) hojaInicio().sheet.disabled = !aInicio;
      if (!vista.isConnected) document.body.prepend(vista);
      vista.hidden = false;
      document.title = cab.titulo;
      if (cab.canonico) document.querySelector('link[rel=canonical]').href = cab.canonico;
      if (cab.descripcion) document.querySelector('meta[name=description]')?.setAttribute('content', cab.descripcion);
      const y = atras ? alturas.get(aqui) || 0 : 0;
      scrollTo({ top: y, behavior: 'instant' });

      if (aInicio) {
        if (inicio) Repro.alVolver?.(atras);
        else {
          inicio = vista; cabezaInicio = cab;
          for (const g of guiones) await cargaGuion(g);
        }
        if (vista !== inicio) return;
        if (atras) scrollTo({ top: y, behavior: 'instant' });
        else if (u.hash) document.getElementById(u.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
      } else {
        window.arrancaDisco(vista);
        ponPropio();
        if (atras) scrollTo({ top: y, behavior: 'instant' });
      }
      marcaSonando();
      window.cuentaVisita?.();
    } catch { if (mio === turno) abre(); }
  }
  // En window, para que antes pasen los clics que la página ya atiende (play, artistas, compartir)
  addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href);
    if (u.origin !== location.origin && u.origin !== 'https://naafi.mx') return;
    if (!pasa(u)) return;
    if (u.pathname === location.pathname && u.pathname === '/') return; // anclas de la página principal
    e.preventDefault();
    if (u.pathname === location.pathname) scrollTo({ top: 0 });
    else ve(u);
  });
  addEventListener('popstate', () => {
    if (location.pathname !== ruta) { ve(new URL(location.href), true); return; }
    turno++; // se quedó a medio camino de otra página
    if (history.scrollRestoration === 'manual' && ruta === '/') {
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
      else scrollTo({ top: 0, behavior: 'instant' });
    }
  });
  addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
  paso = aqui = history.state?.paso ?? 0;

  return { PLATAFORMAS, ICONO_PLAY, urlBandcamp, linkDe, compartir, marcaSonando, toca, deSoundCloud, datos, escapa, ponPropio };
})();

// Contador de visitas
{ const s = document.createElement('script'); s.src = '/contador.js'; s.async = true; if (location.hostname === 'naafi.mx') document.head.append(s); }
