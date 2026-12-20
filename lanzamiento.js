// Página de cada lanzamiento: idioma, play, más lanzamientos y compartir.
// reproductor.js la vuelve a llamar con cada lanzamiento que se abre sin recargar
'use strict';
window.arrancaDisco = vista => {
  const pg = vista.querySelector('.pg');
  const link = document.querySelector('link[rel=canonical]').href;
  // Idioma: el que se escogió en naafi.mx; si no, el del teléfono o la computadora
  let en = !/^es/i.test(navigator.language || 'es');
  try { const g = localStorage.getItem('naafi-idioma'); if (g) en = g === 'en'; } catch {}
  const t = (a, b) => (en ? b : a);
  const textos = [...pg.querySelectorAll('[data-en]')].map(e => [e, e.textContent, e.dataset.en]);
  const nombra = (e, s) => { e.setAttribute('aria-label', s); e.title = s; };
  const boton = pg.querySelector('.idioma'), comparte = pg.querySelector('.comparte'), aviso = pg.querySelector('.aviso'), flechas = pg.querySelector('.flechas');
  function traduce() {
    document.documentElement.lang = t('es', 'en');
    textos.forEach(([e, a, b]) => { e.textContent = t(a, b); });
    pg.querySelectorAll('.texto > [lang]').forEach(e => { e.hidden = e.lang !== t('es', 'en'); });
    boton.textContent = t('EN', 'ES');
    nombra(boton, t('View in English', 'Ver en español'));
    nombra(comparte, t('Compartir', 'Share'));
    pg.querySelectorAll('.carta .reproduce').forEach(b => { b.setAttribute('aria-label', `${t('Reproducir', 'Play')} ${b.dataset.titulo}`); });
    if (flechas) { nombra(flechas.children[0], t('Anteriores', 'Previous')); nombra(flechas.children[1], t('Siguientes', 'Next')); }
  }
  boton.hidden = false;
  boton.onclick = () => { en = !en; try { localStorage.setItem('naafi-idioma', t('es', 'en')); } catch {} traduce(); };
  traduce();

  // Solo si el disco no tiene reproductor en Bandcamp: este play lo toca en la barra de abajo
  const play = pg.querySelector('.play');
  if (play) play.onclick = () => Repro.toca({ clave: play.dataset.sc, titulo: pg.querySelector('h1').textContent, reproductor: Repro.deSoundCloud(play.dataset.sc), pagina: play.dataset.sc, pagNaafi: location.pathname, comparte: link, enlaces: { soundcloud: play.dataset.sc } });

  // Más lanzamientos: al acercarse a la tira se suma todo el catálogo, primero lo demás del mismo artista
  const tira = pg.querySelector('.tira');
  if (tira) {
    const mueve = paso => {
      const fin = tira.scrollWidth - tira.clientWidth - 4, ancho = tira.children[0].offsetWidth + 20;
      const salto = Math.max(1, Math.floor((tira.clientWidth + 20) / ancho)) * ancho;
      if (paso > 0 && tira.scrollLeft >= fin) tira.scrollTo({ left: 0, behavior: 'instant' });
      else if (paso < 0 && tira.scrollLeft <= 4) tira.scrollTo({ left: fin + 4, behavior: 'instant' });
      else tira.scrollBy({ left: paso * salto });
    };
    flechas.children[0].onclick = () => mueve(-1);
    flechas.children[1].onclick = () => mueve(1);
    flechas.hidden = false;
    const ve = new IntersectionObserver(async ([x]) => {
      if (!x.isIntersecting) return;
      ve.disconnect();
      try {
        const todos = (await Repro.datos()).discos.filter(d => d.multi);
        const ya = new Set([...tira.querySelectorAll('a')].map(a => a.getAttribute('href'))).add(new URL(link).pathname);
        const mios = pg.querySelector('.mas').dataset.artista.split('|').filter(Boolean);
        const suyo = d => d.artista.split(/ & |, /).some(a => mios.includes(a));
        const faltan = todos.filter(d => !ya.has(`/${d.multi}/`));
        // Cada artista lleva a lo suyo en el catálogo; las compilaciones no
        const firma = x => x.split(/( & |, )/).map((n, i) => (i % 2 || n === 'V/A' || n === 'N.A.A.F.I'
          ? Repro.escapa(n) : `<a href="https://naafi.mx/?artista=${encodeURIComponent(n)}">${Repro.escapa(n)}</a>`)).join('');
        tira.append(...[...faltan.filter(suyo), ...faltan.filter(d => !suyo(d))].map(d => {
          const c = document.createElement('div'), e = Repro.escapa;
          c.className = 'carta';
          c.innerHTML = `<div class="tapa"><a href="/${e(d.multi)}/" data-disco="${e(d.ruta)}" tabindex="-1" aria-hidden="true"><img src="/${e(d.foto)}" width="400" height="400" alt="" loading="lazy"></a><button type="button" class="reproduce" data-disco="${e(d.ruta)}" data-titulo="${e(d.titulo)}" aria-label="${t('Reproducir', 'Play')} ${e(d.titulo)}">${Repro.ICONO_PLAY}</button></div><a href="/${e(d.multi)}/">${e(d.titulo)}</a><small>${firma(d.artista)}</small>`;
          return c;
        }));
        Repro.marcaSonando();
      } catch {} // sin conexión se quedan los cuatro de siempre
    }, { rootMargin: '600px' });
    ve.observe(tira);
  }

  comparte.onclick = async () => {
    if (navigator.share && matchMedia('(hover: none)').matches) {
      try { await navigator.share({ title: document.title, url: link }); } catch {}
      return;
    }
    try { await navigator.clipboard.writeText(link); aviso.textContent = t('Link copiado', 'Link copied'); } catch { aviso.textContent = link; }
    setTimeout(() => { aviso.textContent = ''; }, 2500);
  };
};
if (document.querySelector('.pg')) { arrancaDisco(document); Repro.ponPropio(); }
