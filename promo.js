// Promo NAAFI: manda la solicitud a la lista "Solicitudes promo" de Brevo (formulario "Promo DJs y prensa naafi.mx").
// Lo usan /promo/ y la ventana que se abre en la página principal. El idioma sale del lang de la página.
(() => {
  const $ = id => document.getElementById(id);
  const forma = $('forma-promo');
  if (!forma) return;
  const BREVO = 'https://462ad2f9.sibforms.com/serve/MUIFAHDDng8imzFWRtS26xuBmnJuKeUyimTMc9zSMdTvSX62GFxgFnXY3Np2WBWZqFUO6k2vhaDVbSOpx_Bvfc4LRnWgeSHB7YVWIJzYCQBWH6-RWjnbk0lMVq80haXPruMBRq_upcsu3uiucnFJd4crSfjo5OUO8l2hf2YHYVjx6QYKfp3-3tF1lZhSaOhuGnrFQTh3ev64xPaNog==?isAjax=1';
  const t = (es, en) => (document.documentElement.lang === 'en' ? en : es);
  const AVISOS = {
    nada: ['', ''],
    falta: ['Falta tu nombre, un correo válido o elegir qué eres.', 'Add your name, a valid email and what you do.'],
    acepta: ['Marca la casilla para seguir.', 'Tick the box to continue.'],
    enviando: ['Enviando…', 'Sending…'],
    error: ['No se pudo. Inténtalo otra vez.', "That didn't work. Try again."],
  };
  let aviso = 'nada';
  const avisa = (c = aviso) => { aviso = c; if ($('aviso-promo')) $('aviso-promo').textContent = t(...AVISOS[c]); };
  const textos = () => {
    $('p-medio').placeholder = t('Ej. NTS, Rinse FM, Berghain, tu residencia', 'E.g. NTS, Rinse FM, Berghain, your residency');
    $('p-generos').placeholder = t('Ej. club, tribal, bass, experimental', 'E.g. club, tribal, bass, experimental');
    avisa();
  };
  new MutationObserver(textos).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  textos();

  // "Soy": varios a la vez. Idioma de los correos: solo uno, el de la página al abrir
  $('p-tipo').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  });
  const idiomaCorreos = v => $('p-idioma').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v));
  $('p-idioma').addEventListener('click', e => { const b = e.target.closest('button'); if (b) idiomaCorreos(b.dataset.v); });
  idiomaCorreos(t('es', 'en'));

  const valor = id => $(id).value.trim();
  // Brevo no acepta textos de más de ~250 caracteres: a los links les quita lo de rastreo (utm, si, igsh…) y todo se corta a 250
  const limpiaLink = l => {
    try {
      const u = new URL(/^https?:\/\//i.test(l) ? l : 'https://' + l);
      [...u.searchParams.keys()].filter(k => /^(utm_|si$|igsh|igshid|fbclid|ref|ref_src|feature|share)/i.test(k)).forEach(k => u.searchParams.delete(k));
      u.hash = '';
      return u.toString().replace(/\?$/, '');
    } catch { return l; }
  };
  const corta = v => (v.length > 250 ? v.slice(0, 250) : v);
  forma.onsubmit = async e => {
    e.preventDefault();
    if (valor('p-trampa') || aviso === 'enviando') return; // solo un robot llena la trampa
    const correo = valor('p-correo');
    const tipos = [...$('p-tipo').querySelectorAll('[aria-pressed=true]')].map(b => b.dataset.v);
    if (!valor('p-nombre') || !/^[^@\s]+@[^@\s]+\.[^@.\s]+$/.test(correo) || !tipos.length) { avisa('falta'); return; }
    if (!$('p-acepto').checked) { avisa('acepta'); return; }
    avisa('enviando');
    const campos = {
      EMAIL: correo, NOMBRE: valor('p-nombre'), ALIAS: valor('p-alias'), TIPO: tipos.join(', '),
      MEDIO: valor('p-medio'), CIUDAD: valor('p-ciudad'), PAIS: valor('p-pais'),
      LINKS: [valor('p-link1'), valor('p-link2')].filter(Boolean).map(limpiaLink).join(' | '), GENEROS: valor('p-generos'),
      IDIOMA: $('p-idioma').querySelector('[aria-pressed=true]').dataset.v, email_address_check: '', locale: t('es', 'en'),
    };
    const datos = new FormData();
    for (const [k, v] of Object.entries(campos)) datos.append(k, corta(v));
    try {
      const r = await fetch(BREVO, { method: 'POST', body: datos });
      if (r.ok && (await r.json()).success) {
        dispatchEvent(new Event('naafi-promo'));
        const listo = document.createElement('p');
        listo.id = 'listo';
        listo.textContent = t('Listo, recibimos tu solicitud. Te escribimos cuando la revisemos.', "Done, we got your request. We'll write to you once we review it.");
        forma.replaceWith(listo);
        return;
      }
      avisa('error');
    } catch { avisa('error'); }
  };

  // En la página principal: los links a la promo abren la ventana encima, sin cambiar de página
  const caja = $('caja-promo');
  if (!caja) return;
  const abre = e => { e?.preventDefault(); caja.showModal(); caja.scrollTop = 0; history.replaceState(null, '', '#promo'); };
  document.querySelectorAll('a[href="promo/"]').forEach(a => a.addEventListener('click', abre));
  caja.querySelector('.cierra').onclick = () => caja.close();
  caja.addEventListener('click', e => { if (e.target === caja) caja.close(); }); // clic fuera de la ventana
  caja.addEventListener('close', () => { if (location.hash === '#promo') history.replaceState(null, '', location.pathname + location.search); });
  caja.querySelector('a[href="/#privacidad"]').addEventListener('click', e => {
    e.preventDefault(); caja.close(); $('privacidad').open = true; $('privacidad').scrollIntoView();
  });
  if (location.hash === '#promo') abre();
})();
