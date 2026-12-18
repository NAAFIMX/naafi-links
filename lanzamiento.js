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
  const boton = pg.querySelector('.idioma'), comparte = pg.querySelector('.comparte'), aviso = pg.querySelector('.aviso');
  function traduce() {
    document.documentElement.lang = t('es', 'en');
    textos.forEach(([e, a, b]) => { e.textContent = t(a, b); });
    boton.textContent = t('EN', 'ES');
    nombra(boton, t('View in English', 'Ver en español'));
    nombra(comparte, t('Compartir', 'Share'));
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
