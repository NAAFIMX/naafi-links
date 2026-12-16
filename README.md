# naafi.mx

- Página principal de NAAFI:
  - `datos.js`: discos, carrusel y productos. **Lo escribe solo `robot/actualizar.py`** una vez al día a partir de Bandcamp. Los títulos, artistas y tipos que ya están se respetan, así que se pueden corregir a mano.
  - `portadas/`, `tienda/` y `carrusel/`: fotos. También las baja y las borra el robot.
  - `.github/workflows/bandcamp.yml`: el horario del robot. Para correrlo en el momento: Actions > Actualizar desde Bandcamp > Run workflow.
  - `index.html`, `estilos.css`, `sitio.js`, `fuentes/`: estructura, diseño, funciones y tipografía.
  - Al cambiar `estilos.css`, `datos.js` o `sitio.js`, subir el número `?v=` en `index.html` para que los navegadores carguen lo nuevo.
- `links/`: lista de multi links.
- Una carpeta por lanzamiento (`atrabancado/`): su multi link, en naafi.mx/atrabancado.

Al agregar un multi link, crear su carpeta y sumarlo a `links/index.html`. No reemplazar el `index.html` de la raíz.

Los links publicados no se borran ni se renombran: si un lanzamiento necesita un link nuevo, se crea otra carpeta (`atrabancado-2/`) y la anterior se queda funcionando.

`herramientas/publicar.py` crea la página de un multi link. Lo usa la tarea "Publicar multi link de NAAFI", que arranca al guardar en el generador NAAFI Multi Link. No borrar esa carpeta.
