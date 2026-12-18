// Contador de visitas (GoatCounter). Se ve en https://naafi.goatcounter.com
// Lo cargan sitio.js, lanzamiento.js y links/. Solo cuenta en naafi.mx.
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
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = 'https://naafi.goatcounter.com/count';
  document.head.append(s);
})();
