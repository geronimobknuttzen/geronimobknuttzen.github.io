# CV interactivo — Gerónimo Banegas Knuttzen

Sitio de currículum de una sola página, sin frameworks ni backend: **HTML**, **Tailwind CSS compilado** y **JavaScript vainilla**. Está pensado para publicarse gratis en GitHub Pages.

- Diseño responsive (móvil, tablet y escritorio).
- Modo claro y oscuro: arranca según la preferencia del sistema y se puede alternar con el botón.
- Experiencia laboral en acordeones accesibles (teclado, `aria-expanded`).
- Proyectos con filtros por tecnología y contadores calculados en vivo.
- Botón de descarga directa de PDF (`assets/cv-geronimo-banegas.pdf`).
- Navegación con sección activa, menú móvil y animaciones que respetan `prefers-reduced-motion`.
- Metadatos Open Graph, datos estructurados `Person` y favicon propio.

```
.
├── index.html                     # Página principal
├── assets/
│   ├── styles.css                 # Tailwind compilado (no editar a mano)
│   ├── main.js                    # Tema, acordeones, filtros, navegación
│   ├── cv-geronimo-banegas.pdf    # PDF que descarga el botón
│   ├── favicon.svg
│   └── og.png                     # Imagen para compartir en redes
├── print/cv.html                  # Versión A4 que genera el PDF
├── src/input.css                  # Fuente de estilos (tokens + componentes)
├── tailwind.config.js
├── scripts/
│   ├── make-pdf.mjs               # Regenera el PDF desde print/cv.html
│   └── make-og.mjs                # Regenera assets/og.png
└── package.json
```

## 1. Ver el sitio en tu computadora

No hace falta compilar nada para verlo: `assets/styles.css` ya está generado.

```bash
# Opción A — con Node
npx serve .

# Opción B — con Python
python3 -m http.server 8000
```

Abrí `http://localhost:3000` (o `http://localhost:8000`). También podés abrir `index.html` con doble clic, aunque algunos navegadores bloquean la comprobación del PDF en `file://`.

## 2. Desplegarlo gratis en GitHub Pages

### Paso 1 — Crear el repositorio

1. Entrá a [github.com/new](https://github.com/new).
2. Nombre: `cv` (o el que prefieras).
3. Visibilidad: **Public** (Pages gratuito requiere repositorio público en cuentas free).
4. No marques "Add a README file". Creá el repositorio.

### Paso 2 — Subir los archivos

Desde la carpeta del proyecto:

```bash
git init
git add .
git commit -m "CV interactivo: HTML, Tailwind y JavaScript"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/cv.git
git push -u origin main
```

Reemplazá `TU-USUARIO` por tu usuario de GitHub. Si te pide credenciales, usá un token personal (Settings → Developer settings → Personal access tokens) como contraseña.

> `node_modules/` está en `.gitignore`: no se sube.

### Paso 3 — Activar Pages

1. En el repositorio, abrí **Settings** → **Pages** (barra lateral izquierda).
2. En *Build and deployment* → *Source*, elegí **Deploy from a branch**.
3. Branch: **main** · Folder: **/ (root)**. Guardá con **Save**.
4. Esperá 1–2 minutos. La URL aparece arriba:

```
https://TU-USUARIO.github.io/cv/
```

### Paso 4 — Verificar

- Abrí la URL en una ventana privada.
- Probá el toggle de tema, un acordeón, un filtro y la descarga del PDF.
- En el celular, comprobá el menú y que no haya scroll horizontal.

### Paso 5 — Actualizar contenido

Cada cambio se publica solo:

```bash
git add .
git commit -m "Actualizo experiencia"
git push
```

GitHub Pages tarda entre 30 segundos y 2 minutos en reflejarlo. Si ves la versión vieja, recargá con `Ctrl/Cmd + Shift + R`.

### Dominio propio (opcional)

En **Settings → Pages → Custom domain** ingresá tu dominio, agregá en tu DNS un `CNAME` apuntando a `TU-USUARIO.github.io` y activá *Enforce HTTPS* cuando el certificado esté listo.

## 3. Editar el CV

| Qué querés cambiar | Dónde |
| --- | --- |
| Textos, secciones, experiencia, proyectos | `index.html` |
| Colores, tipografías, espaciados | `src/input.css` (bloque `:root` y `[data-theme='dark']`) |
| Familias tipográficas | `<head>` de `index.html` (Fontshare + Google Fonts) |
| Metadatos para compartir | etiquetas `og:*` y el JSON-LD en `index.html` |
| PDF descargable | `print/cv.html` y luego regenerar (ver abajo) |

### Agregar un proyecto

1. Copiá un bloque `<article class="project" data-tech="...">` dentro de `#project-grid`.
2. En `data-tech` poné las categorías separadas por espacio (`backend datos seguridad`).
3. Si la categoría es nueva, agregá un botón `<button class="chip" data-filter="mi-categoria">` en la fila de filtros. El contador se calcula solo.

### Cambiar los estilos

El CSS se compila con Tailwind. Después de tocar `src/input.css` o clases en el HTML:

```bash
npm install
npm run build      # genera assets/styles.css minificado
npm run dev        # modo watch mientras editás
```

## 4. Regenerar el PDF

El PDF incluido se generó desde `print/cv.html` (A4, 2 páginas). Si cambiás contenido:

```bash
npm install
npm i -D playwright
npx playwright install chromium
npm run pdf
```

El script reescribe `assets/cv-geronimo-banegas.pdf`. Para editar el diseño del PDF, modificá `print/cv.html`; para editar solo el diseño en pantalla, `index.html`.

> Si preferís no usar Playwright, abrí `print/cv.html` en el navegador y usá **Imprimir → Guardar como PDF** con márgenes en "Ninguno" y "Gráficos de fondo" activado.

## 5. Antes de publicar

- [ ] Confirmá el usuario de LinkedIn.
- [ ] Cambiá `og:image` por la URL absoluta (`https://TU-USUARIO.github.io/cv/assets/og.png`) para que la vista previa se vea bien en LinkedIn y WhatsApp.
- [ ] Actualizá la fecha del footer si cambia el año.
- [ ] Regenerá el PDF si tocaste contenido.
- [ ] Probá la URL final en el celular.

## 6. Problemas frecuentes

| Síntoma | Causa / solución |
| --- | --- |
| 404 en la URL de Pages | Todavía está desplegando, o el archivo no se llama `index.html` en la raíz de la rama. |
| La página se ve sin estilos | Falta `assets/styles.css` en el repo, o cambiaste la ruta relativa. |
| El PDF abre en otra pestaña | El archivo no está en `assets/`; el sitio cae automáticamente en `print/cv.html`. |
| Aparece el tema equivocado al cargar | Es el script inline del `<head>`: verificá que no lo hayas movido al final del documento. |
| El tema no se recuerda al recargar | Es intencional: el sitio no usa `localStorage` para poder previsualizarse embebido. En un dominio propio podés guardar la elección en `applyTheme()` si lo querés persistente. |
| Los filtros no funcionan | Cada botón necesita `data-filter` y cada tarjeta su `data-tech` con esa palabra. |

## 7. Regenerar la imagen para redes

```bash
npm run og
```

Escribe `assets/og.png` (1200×630) con una captura del hero en modo oscuro.

## Créditos técnicos

Tailwind CSS 3.4 (compilado, sin CDN en producción) · Tipografías Cabinet Grotesk y Satoshi (Fontshare) y JetBrains Mono (Google Fonts) · Sin dependencias de runtime.
