// Se corre en el tablero de GoatCounter del mes, ya cargado:
// https://naafi.goatcounter.com/?period-start=2027-01-01&period-end=2027-01-31&daily=on
// Devuelve lo que pide herramientas/reporte.py: días, páginas, eventos, origen, países y equipos.
await (async () => {
  const z = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 25; i++) {
    const b = [...document.querySelectorAll('.load-more')].filter(x => x.offsetParent);
    if (!b.length) break;
    b.forEach(x => x.click());
    await z(1200);
  }
  const esEvento = p => /^(play|clic|compra|buscador|compartir|tiempo)\/|^newsletter$/.test(p.replace(/^\//, ''));
  const filas = [...new Map([...document.querySelectorAll('tr[id][data-count]')].map(r => [r.id, r])).values()];
  const datos = filas.map(r => [r.id, r.querySelector('.page-title')?.textContent.trim() || '', Number(r.dataset.count)]);
  const tabla = n => {
    const b = [...document.querySelectorAll('.hchart')].find(x => x.querySelector('h2')?.textContent.trim() === n && x.querySelector('.rows'));
    return b ? [...b.querySelectorAll('.rows > div')].map(r => [r.querySelector('.col-name').innerText.trim(), Number([...r.querySelectorAll('.col-count')].pop().innerText.replace(/\D/g, ''))]).filter(x => x[1]) : [];
  };
  // Los días se suman de las páginas, para no contar los eventos como visitas
  const dias = {};
  filas.filter(r => !esEvento(r.id)).forEach(r => JSON.parse(r.querySelector('[data-stats]')?.dataset.stats || '[]').forEach(x => { dias[x.day] = (dias[x.day] || 0) + x.daily; }));
  return JSON.stringify({
    dias: Object.entries(dias).filter(x => x[1]),
    paginas: datos.filter(f => !esEvento(f[0])),
    eventos: datos.filter(f => esEvento(f[0])).map(f => [f[0].replace(/^\//, ''), f[1], f[2]]),
    origen: tabla('Top referrers'), paises: tabla('Locations'), tamanos: tabla('Sizes'),
  });
})()
