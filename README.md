# Oposición Arquitecto — Ayuntamiento de Pamplona

App de estudio: resúmenes por tema, test de la 1ª prueba (corrección con penalización 1/3) y supuestos prácticos de la 2ª prueba con cronómetro y guión de corrección. Seguimiento de fallos por tema.

## Arrancar en local

```bash
npm install
npm run dev
```

Abre la URL que indica la terminal (normalmente http://localhost:5173).

## Comprobaciones antes de publicar

```bash
# Lo que valida GitHub: estructura del banco y compilación de la app.
npm run check

# Añade la auditoría de las fuentes locales de trabajo (`temas/`).
npm run check:local
```

`temas/` permanece deliberadamente fuera de GitHub: contiene el material local
de trabajo. Por ello la auditoría de fuentes solo se ejecuta en el ordenador
donde está esa carpeta; GitHub valida el banco y la aplicación publicados.

La comprobación de preguntas bloquea errores estructurales (ID duplicado,
respuesta inválida, opciones incompletas o explicación ausente). Los avisos de
calidad editorial, como un distractor absoluto o una respuesta demasiado larga,
se conservan en el informe pero no bloquean el despliegue.

En GitHub, el workflow **Calidad del banco de estudio** se ejecuta en cada pull
request a `main`, en cada actualización de `main` y manualmente. Para que sea
un requisito real antes de producción, activa en GitHub: *Settings → Branches
→ Add branch protection rule → main → Require status checks to pass*, y marca
el check `comprobar`.

## Subir a Vercel

1. Sube esta carpeta a un repositorio de GitHub.
2. En vercel.com → New Project → importa el repo.
3. Framework preset: **Vite**. Build: `npm run build`. Output: `dist`.
4. Deploy. Ya tienes la URL para abrir desde los dos ordenadores y el móvil.

Sin más configuración, el progreso se guarda en cada dispositivo por separado (localStorage).

## Sincronizar entre dispositivos (opcional, Supabase)

La app admite una clave publicable de Supabase en el navegador. Esa clave no es
un secreto: la protección real la hace RLS.

1. En Supabase → SQL Editor, ejecuta `scripts/supabase-security-v2.sql`.
   El script es idempotente, conserva los datos y sustituye las antiguas
   políticas permisivas por políticas que exigen demostrar conocimiento del
   código de sincronización mediante su hash SHA-256.
2. En Vercel → Project Settings → Environment Variables, añade:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (preferida), o temporalmente
     `VITE_SUPABASE_ANON_KEY` en proyectos antiguos.
3. Redeploy.
4. En la app usa **Generar seguro**. El código generado tiene 128 bits aleatorios.
   Guárdalo únicamente en tus dispositivos y no lo incluyas en capturas, backups
   ni repositorios.

Las tablas de progreso, subrayados e intentos quedan limitadas por RLS al código
correcto. `temas` es solo lectura pública. La `service_role`/secret key nunca
debe llegar al navegador.

## Uso sin conexión

`public/sw.js` guarda en el dispositivo la última versión de la app (la página y
su archivo de `/assets`, con todas las preguntas, resúmenes y repasos). La
cabecera dice «✈ lista sin conexión» cuando ya está entera. Funciona todo menos
«Leer temas», que baja los textos de Supabase. Con conexión se pide siempre
antes la versión nueva, así que cada despliegue se ve al momento.

Lo que se hace sin conexión queda en el dispositivo como pendiente y se sube al
recuperar la red. Si otro dispositivo guardó algo entretanto, los dos progresos
se fusionan (`src/lib/storage.js` y `src/lib/fusion.js`).

### Endpoint privado de generación de preguntas

`/api/generar-preguntas` está desactivado salvo que Vercel tenga estas dos
variables de servidor:

- `GEMINI_API_KEY`
- `GENERAR_PREGUNTAS_TOKEN`

Las peticiones deben usar `Authorization: Bearer <GENERAR_PREGUNTAS_TOKEN>`.
No pongas ninguna de esas variables con prefijo `VITE_`.

## Cómo elige las preguntas la sesión de hoy

El repaso va por artículos del núcleo, no por preguntas (`src/lib/nucleo.js`). El avance de cada
artículo se guarda en `state.nucleo[clave]`. Cada sesión sale así:

1. los artículos fallados la última vez, al principio;
2. los que toca repasar, cada uno con otra de sus preguntas;
3. algunos artículos nuevos, antes los del bloque del día y los que más caen;
4. si sobra sitio, preguntas de fuera del núcleo de los temas del bloque.

Un acierto seguro vuelve a los 3 y 7 días y con el tercero queda superado; con duda no sube de paso
a la primera; un fallo, un blanco o un acierto a ciegas vuelve al día siguiente.

Después del test salen las tarjetas de lo fallado o dudado (`src/data/tarjetas.js`): el dato de cada
artículo con huecos, para elegir entre tres o decirlo de memoria. Lo acertado se queda puesto y la tarjeta solo vuelve con los
datos fallados; la ronda a medias se guarda en el navegador hasta el final del día. Las fases hasta el examen están en `src/lib/fases.js`; en
la última no entra nada nuevo y se vuelve a pasar todo el núcleo.

## Cómo crece el contenido

Todo el contenido vive en `src/data/`, separado de la lógica, con un archivo por tema:

- `preguntas/<TEMA>.js` — banco de test de cada tema. Cada archivo exporta una lista de
  objetos `{ id, tema, q, o, c, exp }`. `preguntas.js` conserva las reglas de calidad en su
  cabecera y solo une los temas. Para retirar una pregunta auditada sin borrar su historial,
  añade `estado: "retirada"` y, si existe, `sustituidaPor: "E3-XX"`. Las retiradas no salen en
  test ni en repaso de fallos; sus datos históricos se conservan.
- `resumenes/<TEMA>.js` — resumen de cada tema. `resumenes.js` explica el formato y une los temas.
- `supuestos.js` — supuestos prácticos de la 2ª prueba.
- `temas.js` — índice oficial (no tocar salvo erratas).

- `nucleo.js` — los artículos que más caen (los que se repiten en los exámenes de Navarra y las
  reglas propias de Pamplona), con sus preguntas. Lo genera `node scripts/generar_nucleo.mjs` a
  partir de las referencias de las preguntas y de `scripts/nucleo_ajustes.json`; no se edita a mano.

Para un tema nuevo se crean sus dos archivos y se añaden el `import` y la entrada en
`preguntas.js` y `resumenes.js`, en el orden G1–G13, E1–E59.

Los `tema` usan código: `G1`–`G13` (generales) y `E1`–`E59` (específicos).

### Generar más preguntas con Claude Code

En la carpeta del proyecto, con los PDFs de los temas a mano:

> "Lee tema7.pdf y añade 25 preguntas del tema E31 a src/data/preguntas/E31.js
> siguiendo el formato y las reglas de calidad del comentario de cabecera:
> 4 opciones plausibles, sin absolutos delatores (únicamente/todos/solo),
> la dificultad en el matiz técnico, y citar el artículo en 'exp'."

Así el banco crece sin pasar por el chat ni chocar con límites de conversación.
