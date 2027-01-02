# OpoPamplona

App de estudio para la oposición de Arquitecto del Ayuntamiento de Pamplona. Cómo arrancarla y las
comprobaciones antes de publicar están en `README.md`.

## Publicar sin llenar Vercel

La cuenta de Vercel es Hobby: 10 GB de Deployment Storage para todos los proyectos de Marcos juntos, y cada
push crea un despliegue que ocupa espacio. En octubre de 2026 se llenaron los 10 GB (este repo llegó a 21
pushes en un solo día).

- Agrupa los cambios y haz un solo push al terminar, no uno por commit ni por archivo.
- Si un cambio necesita varios commits (por ejemplo, varios `push_files` porque no cabe en uno), pon
  `[skip deploy]` en el mensaje de todos menos el último: `vercel.json` (`ignoreCommand`) hace que Vercel
  no construya esos commits, y solo el último genera despliegue. Sube primero los datos y al final los
  archivos que los importan, para que cualquier commit intermedio compile igual.
- Trabaja en `main` o en una sola rama por cambio. Al fusionarla, borra la rama: mientras exista, Vercel
  conserva su última preview.
- No crees ramas de prueba, temporales o variantes (`-v2`, `-final`, `-fix`…). Si hace falta conservar algo,
  usa una etiqueta (`git tag archivo/<nombre>`), que no genera despliegues.

## Dónde vive el contenido

- Preguntas: un archivo por tema en `src/data/preguntas/<TEMA>.js` (`export default [...]`).
  `src/data/preguntas.js` conserva la cabecera con las reglas de calidad y solo importa y une los temas.
- Resúmenes: un archivo por tema en `src/data/resumenes/<TEMA>.js` (`export default {...}`).
  `src/data/resumenes.js` conserva la cabecera con el formato y solo importa y une los temas.
- Tema nuevo: crea sus dos archivos y añade el `import` y la entrada en ambos índices, en el orden
  G1–G13, E1–E59. Comprueba con `npm run check` antes de publicar.
- Núcleo: `src/data/nucleo.js` agrupa las preguntas por artículo y decide el repaso diario. Se genera con
  `node scripts/generar_nucleo.mjs` (correcciones a mano en `scripts/nucleo_ajustes.json`). Vuelve a generarlo
  al añadir, retirar o cambiar de referencia preguntas que no sean variantes, y no cambies las claves de los
  artículos: el progreso de Marcos se guarda con ellas en `state.nucleo`.
- 68 preguntas propias están reescritas en `src/data/reescritas/` y mandan sobre su versión de `src/data/preguntas/` y
  `src/data/variantes/`: para corregir una de esas, edita allí.
- `src/data/mismoDato.js` agrupa las preguntas que piden el mismo dato con otras palabras: en una tanda sale solo una
  de cada grupo. Al añadir una pregunta (no variante) cuyo dato ya pregunta otra, apúntala en su grupo.
- Tarjetas: `src/data/tarjetas/`, una o dos frases por artículo del núcleo con los datos en huecos
  `{{correcta|falsa|falsa}}`. Todo artículo del núcleo necesita la suya. Comprueba el dato con el texto del
  tema y que las falsas lo sean de verdad en ese hueco (cuidado con las listas de orden intercambiable).

## Publicar desde una conversación normal

Marcos no trabaja desde Claude Code: pide los cambios en conversaciones normales y no quiere tocar
código. Los cambios se suben con el conector de GitHub (`push_files`), en un solo commit por tarea y
solo con los archivos del tema tocado más los índices si cambian. Por eso los datos están divididos por
tema: no vuelvas a juntarlos en un único archivo grande, porque el conector no puede subirlo.
La interfaz también va dividida: `src/App.jsx` (cabecera y pestañas), `src/vistas/` (una pantalla por archivo)
y `src/base.jsx` (lo que comparten). Mantén cada archivo por debajo de 60 KB, para poder subirlo entero.
Después de subir, compara lo publicado con lo local (`git fetch` y `git show origin/main:<archivo>`).

## Vigencia de las normas

Se estudia la normativa vigente el 21-05-2026, fecha de publicación de la convocatoria en el BON. Lo dice la
base 6.6: «todas las materias se exigirán conforme a la normativa vigente a la fecha de publicación de la
presente convocatoria». Lo publicado o en vigor después de esa fecha no se estudia, aunque sea anterior al examen.

Antes de hacer el resumen o las preguntas de un tema, comprueba que el TXT de `temas/` refleja la redacción
vigente en esa fecha: artículos o capítulos derogados, modificaciones posteriores y «Notas de vigencia» sin
resolver. Contrasta con el texto consolidado oficial (BOE o LexNavarra). Si el TXT está desfasado, no estudies
lo derogado y corrige lo que se muestra en «Leer temas» desde `src/data/textosTemas.js`.
