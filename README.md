# naafi.mx

- Página principal de NAAFI:
  - `datos.js`: discos, carrusel, productos y respaldo de CDMX Tapes (los programas nuevos llegan solos de NTS). Es lo que se edita al sacar algo nuevo.
  - En cada disco, `enlaces` lleva sus páginas en Boomkat, Spotify y Apple Music. Salen como íconos en el reproductor; la que falte no sale. Los links se pueden tomar de `generador/`.
  - En cada disco, `multi` es la carpeta de su multi link (naafi.mx/carpeta). Es lo que manda el botón de compartir.
  - `redes` en `datos.js`: Instagram, Bandcamp y SoundCloud de cada artista, para los íconos de su vista (naafi.mx/?artista=Lao).
  - `portadas/` y `tienda/`: fotos.
  - `index.html`, `estilos.css`, `sitio.js`, `fuentes/`: estructura, diseño, funciones y tipografía.
  - Al cambiar `estilos.css`, `datos.js` o `sitio.js`, subir el número `?v=` en `index.html` para que los navegadores carguen lo nuevo.
- `links/`: lista de multi links.
- Una carpeta por lanzamiento (`atrabancado/`): su multi link, en naafi.mx/atrabancado. Todos los discos de `datos.js` tienen la suya.
  - Es la página del lanzamiento: portada, play, tiendas, físico, texto, canciones, créditos y más discos. No se edita a mano.
  - `lanzamiento.css` y `lanzamiento.js`: diseño y funciones de todas esas páginas. Al cambiarlos, subir `V` en `generador/index.html` y volver a armarlas.
  - `generador/fichas.json`: por cada disco de Bandcamp, fecha (`f`), texto en español (`x`) y en inglés (`xe`), créditos (`c`) y canciones con segundos (`l`). Al sacar algo nuevo se suma su entrada aquí.
  - **Los textos van siempre en los dos idiomas.** Bandcamp suele traer uno solo: al sumar o actualizar un lanzamiento, el texto original se pone tal cual en su idioma (`x` si es español, `xe` si es inglés) y Claude traduce el otro en ese mismo paso, sin pedir permiso. `paginas.py` avisa si a alguno le falta.
  - Los físicos salen solos de `productos` en `datos.js`, cuando su `ruta` es la del disco. `copias` es el tamaño de la edición. Si se vende fuera de Bandcamp (como el vinilo de Potpourri en Boomkat), lleva `venta` con el link y `lugar` con la tienda.
  - `python3 herramientas/paginas.py todas` (o una carpeta) vuelve a armar las páginas con esa información. El generador usa las mismas funciones al guardar.

Al agregar un multi link, crear su carpeta y sumarlo a `links/index.html`. No reemplazar el `index.html` de la raíz.

Los links publicados no se borran ni se renombran: si un lanzamiento necesita un link nuevo, se crea otra carpeta (`atrabancado-2/`) y la anterior se queda funcionando.

`herramientas/publicar.py` crea la página de un multi link. Lo usa la tarea "Publicar multi link de NAAFI", que arranca al guardar en el generador NAAFI Multi Link. No borrar esa carpeta.

`generador/`: el generador de multi links, en naafi.mx/generador. Guarda directo en este repositorio con la clave de GitHub de quien lo usa.
  - `generador/catalogo.json`: lanzamientos guardados (`releases`) y los que se suman al buscador (`extra`). No borrar ni cambiar su forma.
  - `generador/portadas/`: portadas de lanzamientos que aún no tienen página.

Apps de portadas (instalables en el teléfono, funcionan sin internet):
  - `singles/`: Singles NAAFI, círculo del catálogo + artista y título, portada de 3000 × 3000. En naafi.mx/singles.
  - `ep-lp/`: NAAFI EP/LP, portadas de 3000 × 3000 para EPs y LPs. En naafi.mx/ep-lp.
  Para actualizar una app se reemplaza su `index.html`. No borrar estas carpetas.

`sitemap.xml` y `robots.txt`: para Google. Los multi links nuevos también los encuentra por `links/`, así que no es obligatorio sumarlos.

`contador.js`: visitas con GoatCounter, en naafi.goatcounter.com. Lo cargan `reproductor.js` y `links/index.html`. No quitarlo.

Reproductor de las páginas de lanzamiento: siempre Bandcamp, para que compren. Los botones de escuchar de la página principal usan SoundCloud (`soundcloud` en `datos.js`) y, si el disco no lo tiene, Bandcamp.

`reproductor.js` y `reproductor.css`: la barra de abajo, compartir y el paso entre la página principal y los lanzamientos sin recargar, para que la música no se corte. Van en `index.html` y en todas las páginas de lanzamiento. Al cambiarlos, subir `?v=` en `index.html` y `VR` en `generador/index.html` (el mismo número en los dos) y volver a armar las páginas.

`google39c58cde831c22fc.html`: comprueba ante Google Search Console que la página es de NAAFI. No borrarlo.

Buscador: la lupa de la barra busca en artistas, lanzamientos y productos de `datos.js` y en los programas de NTS (en `sitio.js`, "Buscador de la barra"). Lo nuevo aparece solo al agregar el disco.

Newsletter: la caja de la página manda el correo y el idioma a la lista "Newsletter NAAFI" de Brevo (en `sitio.js`, "Newsletter"). Si se borra o se vuelve a hacer el formulario en Brevo, hay que cambiar la dirección `BREVO`.

Promo de DJs y prensa: `/promo/` manda la solicitud (nombre, alias, correo, tipo, medio, ciudad, país, links, géneros, idioma) a la lista "Solicitudes promo" de Brevo, con el formulario "Promo DJs y prensa". Los aprobados se mueven a "Promo DJs" (les llegan singles, EPs y álbumes) o a "Promo prensa y radio" (solo EPs y álbumes) o a "Promo playlists" (link de presave de cada lanzamiento). El código de Bandcamp de cada persona va en el campo CODIGO. Los links a la promo están en la caja del Newsletter y en Contacto; en la página principal abren la promo en una ventana encima (`promo.js` y `promo.css`, que también usa `/promo/`). El formulario está copiado en `index.html` (ventana `caja-promo`) y en `promo/index.html`: si se cambia, cambiarlo en los dos.

Aviso de privacidad: al final de `index.html`, en español e inglés. Si cambia qué datos se piden o para qué (por ejemplo, la lista de DJs), hay que actualizarlo con su fecha. No lleva el domicilio completo, por decisión de Tomás.

Spotify y Apple Music: en computadora el link intenta abrir la app y, si no hay, abre la web (en `reproductor.js`, `abreApp`). En celular el link normal ya abre la app.

Actividad: `contador.js` también cuenta, en totales, plays, clics a plataformas, compras, buscador, compartir, newsletter y tiempo. En GoatCounter salen como eventos. Si se cuenta algo nuevo, se dice en el aviso de privacidad.

Reporte mensual: `herramientas/reporte.js` saca los números del tablero de GoatCounter y `herramientas/reporte.py` hace el PDF. Los datos no van en este repositorio, que es público.

Textos: se dice "hacer clic", no "picar".

Géneros: `generos` en cada disco de `datos.js`, sacados de las etiquetas de Bandcamp de cada lanzamiento (limpias: sin ciudades, sin "Electronic", sin nombres; los más específicos primero y los generales como club o bass al final). Salen hasta 3 en la ficha del catálogo y como botones en la página del lanzamiento, y la ficha lleva la línea "Género" con todos. Cada uno lleva a naafi.mx/?genero=tribal, que filtra el catálogo; el buscador también busca por género. Nunca se pone "neoperreo" (decisión de Tomás). Si cambian las etiquetas en Bandcamp, se vuelven a leer y se arman las páginas.

Fonoteca (filtros del catálogo): Género · Artista · Formato · País · Año · Orden, debajo del buscador. Se pueden escoger varios en cada filtro (suman) y se cruzan entre filtros. Cada disco lleva en `datos.js` "generos", "formato" (Single 1–3 canciones, EP 4–6, Álbum 7 o más; los "track" de Bandcamp son Single), "pais" (del lugar que tiene en Bandcamp) y "anio" (de su fecha). La dirección guarda la combinación: naafi.mx/?genero=tribal,dembow&pais=México&anio=2016&orden=viejo (sin importar acentos). Con un solo artista escogido, el catálogo lleva su nombre, redes, merch y tapes, como ?artista=Lao. En celular los filtros se despliegan desde un botón "Filtros".
