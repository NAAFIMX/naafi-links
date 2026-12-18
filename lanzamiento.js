// Página de cada lanzamiento: idioma, play y compartir.
'use strict';
(() => {
  const pg = document.querySelector('.pg');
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
    boton.textContent = t('EN', 'ES');
    nombra(boton, t('View in English', 'Ver en español'));
    nombra(comparte, t('Compartir', 'Share'));
    if (flechas) { nombra(flechas.children[0], t('Anteriores', 'Previous')); nombra(flechas.children[1], t('Siguientes', 'Next')); }
  }
  boton.hidden = false;
  boton.onclick = () => { en = !en; try { localStorage.setItem('naafi-idioma', t('es', 'en')); } catch {} traduce(); };
  traduce();

  // SoundCloud se carga hasta que le dan play; en celular se le pide tocar cuando avisa que está listo
  const play = pg.querySelector('.play');
  if (play) play.onclick = () => {
    const m = document.createElement('iframe');
    m.className = 'bc sc'; m.allow = 'autoplay'; m.title = 'SoundCloud';
    m.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(play.dataset.sc)}&auto_play=true&color=%23000000&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&visual=false`;
    let pedido = false;
    addEventListener('message', e => {
      if (pedido || e.origin !== 'https://w.soundcloud.com' || e.source !== m.contentWindow || !matchMedia('(hover: none)').matches) return;
      let d = e.data;
      try { if (typeof d === 'string') d = JSON.parse(d); } catch { return; }
      if (d?.method !== 'ready') return;
      pedido = true;
      m.contentWindow.postMessage('{"method":"play"}', 'https://w.soundcloud.com');
    });
    play.parentNode.after(m);
    play.remove();
  };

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
        const s = await (await fetch('/datos.js')).text();
        const todos = JSON.parse(s.slice(s.indexOf('const DATOS = ') + 14).trim().replace(/;$/, '')).discos.filter(d => d.multi);
        const ya = new Set([...tira.children].map(a => a.getAttribute('href'))).add(location.pathname.replace(/\/?$/, '/'));
        const mios = pg.querySelector('.mas').dataset.artista.split('|').filter(Boolean);
        const suyo = d => d.artista.split(/ & |, /).some(a => mios.includes(a));
        const faltan = todos.filter(d => !ya.has(`/${d.multi}/`));
        tira.append(...[...faltan.filter(suyo), ...faltan.filter(d => !suyo(d))].map(d => {
          const a = document.createElement('a'), i = new Image(400, 400), n = document.createElement('small');
          a.href = `/${d.multi}/`; i.loading = 'lazy'; i.alt = ''; i.src = `/${d.foto}`; n.textContent = d.artista;
          a.append(i, d.titulo, n);
          return a;
        }));
      } catch {} // sin conexión se quedan los cuatro de siempre
    }, { rootMargin: '600px' });
    ve.observe(tira);
  }

  const link = document.querySelector('link[rel=canonical]').href;
  comparte.onclick = async () => {
    if (navigator.share && matchMedia('(hover: none)').matches) {
      try { await navigator.share({ title: document.title, url: link }); } catch {}
      return;
    }
    try { await navigator.clipboard.writeText(link); aviso.textContent = t('Link copiado', 'Link copied'); } catch { aviso.textContent = link; }
    setTimeout(() => { aviso.textContent = ''; }, 2500);
  };
})();

// Contador de visitas
{ const s = document.createElement('script'); s.src = '/contador.js'; s.async = true; if (location.hostname === 'naafi.mx') document.head.append(s); }
