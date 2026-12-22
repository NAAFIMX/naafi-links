// Contador de visitas (GoatCounter). Se ve en https://naafi.goatcounter.com
// Lo cargan reproductor.js y links/. Solo cuenta en naafi.mx.
(() => {
  if (location.hostname !== 'naafi.mx' || window.cuentaVisita) return;
  // Las vistas de artista se cuentan aparte: /?artista=Lao
  const ruta = () => {
    const a = new URLSearchParams(location.search).get('artista');
    return location.pathname + (a && location.pathname === '/' ? '?artista=' + a : '');
  };
  let ultima = ruta();
  window.goatcounter = { path: ruta };
  window.cuentaVisita = () => {
    if (ruta() === ultima) return;
    ultima = ruta();
    window.goatcounter.count?.({ path: ultima, title: document.title });
  };

  // Actividad, en totales y sin saber de quién es: qué se escucha, a qué le hacen clic y cuánto se quedan.
  // En GoatCounter salen como eventos: play/…, clic/plataforma/…, compra/…, buscador/…, compartir/…, newsletter y tiempo/…
  const anota = (path, title) => { try { window.goatcounter.count?.({ path, title, event: true }); } catch {} };
  const limpio = s => (s || '').replace(/\s+/g, ' ').trim().slice(0, 90);
  const deBandcamp = u => (u || '').replace(/^https:\/\/([^.]+)\.bandcamp\.com\/([^?#]+).*$/, '$1/$2');
  const tituloPagina = () => limpio(document.title.split(' — ').slice(0, 2).join(', '));
  const discoPagina = () => deBandcamp(document.querySelector('.vista:not([hidden]) .tiendas a[href*=".bandcamp.com/"], .tiendas a[href*=".bandcamp.com/"]')?.href);
  const PLATAFORMAS = [[/bandcamp\.com/, 'Bandcamp'], [/boomkat\.com/, 'Boomkat'], [/beatport\.com/, 'Beatport'], [/soundcloud\.com/, 'SoundCloud'], [/music\.apple\.com/, 'Apple Music'],
    [/spotify\.com/, 'Spotify'], [/tidal\.com/, 'Tidal'], [/qobuz\.com/, 'Qobuz'], [/instagram\.com/, 'Instagram'], [/nts\.live/, 'NTS'], [/traxsource\.com/, 'Traxsource'], [/youtu/, 'YouTube'], [/x\.com/, 'X']];
  document.addEventListener('click', e => {
    const x = e.target.closest?.('a, button');
    if (!x) return;
    const caja = x.closest('.ficha, .fila, .lamina, .carta');
    const nombre = limpio((caja?.querySelector('b, h2') || caja?.querySelector('a:not([tabindex])'))?.textContent);
    if (x.closest('#resultados')) anota(`buscador/${nombre || limpio(x.textContent)}`, 'Desde el buscador');
    const suena = x.dataset.disco || x.dataset.tape;
    if (suena) { anota(`play/${x.dataset.tape ? 'tape/' : ''}${suena}`, nombre || limpio(x.dataset.titulo) || suena); return; }
    if (x.dataset.comparte) { anota(`compartir/${x.dataset.comparte.replace(/^https?:\/\//, '')}`, limpio(x.dataset.titulo)); return; }
    const p = x.href && PLATAFORMAS.find(([r]) => { try { return r.test(new URL(x.href).hostname); } catch { return false; } });
    if (!p) return;
    const barra = x.closest('#reproductor') && limpio(document.getElementById('sonando-titulo')?.textContent);
    const merch = x.closest('#productos, #productos-artista, .compra, .fisico, #resultados, .lamina');
    if (merch) anota(`compra/${x.href.replace(/^https?:\/\/(www\.)?/, '').split('?')[0]}`, nombre || tituloPagina());
    else anota(`clic/${p[1]}/${barra || (location.pathname === '/' ? 'inicio' : location.pathname.replace(/\//g, ''))}`, `${p[1]}: ${barra || tituloPagina()}`);
  }, true);
  // Hacer clic en el reproductor de Bandcamp de un lanzamiento: está en un marco ajeno, se nota porque se lleva el foco
  addEventListener('blur', () => setTimeout(() => {
    const m = document.activeElement;
    if (m?.tagName === 'IFRAME' && /bandcamp\.com\/EmbeddedPlayer/.test(m.src) && location.pathname !== '/') anota(`play/${discoPagina() || location.pathname}`, tituloPagina());
  }));
  // Se apuntó al newsletter: lo avisa sitio.js
  addEventListener('naafi-newsletter', () => anota('newsletter', 'Se apuntó al newsletter'));
  // Pidió la promo de DJs y prensa: lo avisa promo/index.html
  addEventListener('naafi-promo', () => anota('promo', 'Pidió la promo de DJs y prensa'));
  // Tiempo con la página a la vista o con música; se suma entre páginas de la misma visita
  const METAS = [[30, '30 s'], [120, '2 min'], [300, '5 min'], [600, '10 min'], [1800, '30 min']];
  let segundos = 0;
  try { segundos = Number(sessionStorage.getItem('naafi-tiempo')) || 0; } catch {}
  setInterval(() => {
    if (document.hidden && !document.body.classList.contains('con-musica')) return;
    const antes = segundos;
    segundos += 5;
    try { sessionStorage.setItem('naafi-tiempo', segundos); } catch {}
    METAS.filter(([m]) => antes < m && segundos >= m).forEach(([m, n]) => anota(`tiempo/${String(m).padStart(4, '0')}`, `Se quedó ${n} o más`));
  }, 5000);

  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = 'https://naafi.goatcounter.com/count';
  document.head.append(s);
})();
