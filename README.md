# Cegre

Sitio de una página para Cegre, construido con HTML, CSS y JavaScript sin frameworks ni librerías de runtime.

**Sitio publicado:** https://goatja.github.io/Cegre/

Cada push a `main` despliega automáticamente con GitHub Pages mediante `.github/workflows/deploy.yml`.

## Licencia

El código, el diseño y los recursos de este repositorio son propiedad de Cegre. Consulta `LICENSE`. No se concede permiso de uso o reutilización sin autorización escrita.

## Ver el sitio

Abre `index.html` en el navegador o sirve la carpeta con cualquier servidor estático:

```powershell
npx serve .
```

No hay compilación, dependencias ni paso de build.

## Recorrido visual

Las seis escenas del relato, capturadas del sitio en escritorio:

| | |
| --- | --- |
| ![Portada con el logotipo de Cegre y el titular de la empresa](docs/screenshots/01-portada.jpg) | ![Nosotros, con la historia de la empresa y las cifras principales](docs/screenshots/02-nosotros.jpg) |
| ![Servicios, con las seis especialidades de construcción](docs/screenshots/03-servicios.jpg) | ![Proyectos, con cuatro obras entregadas y acceso al portafolio](docs/screenshots/04-proyectos.jpg) |
| ![Proceso, del plano a la entrega, con el testimonio de una clienta](docs/screenshots/05-proceso.jpg) | ![Contacto, con el formulario de cotización y los datos de la empresa](docs/screenshots/06-contacto.jpg) |

La misma narrativa en móvil:

| | | |
| --- | --- | --- |
| ![Portada en móvil](docs/screenshots/07-movil-portada.jpg) | ![Servicios en móvil](docs/screenshots/08-movil-servicios.jpg) | ![Contacto en móvil](docs/screenshots/09-movil-contacto.jpg) |

## Estructura

- `index.html`: estructura, seis escenas y diálogos de contacto y portafolio.
- `styles.css`: sistema visual, composición de escenas, responsive y fallback de movimiento reducido.
- `app.js`: progreso de scroll, parallax, transiciones, contadores, navegación y formulario.
- `assets/layers/`: capas vectoriales de las seis escenas y la cortina de transición.
- `assets/projects/`: ilustraciones del portafolio.
- `assets/cegre-logo.png` y `assets/favicon.png`: logo recortado y favicon. `assets/cegre.png` es el logo original sin recortar.
- `fonts/anton-latin.woff2`: fuente de titulares autoalojada.

## Antes de publicar

1. Reemplaza los datos de ejemplo en `index.html` y `app.js`:
   - Teléfono y WhatsApp: `+503 7000 0000` / `50370000000`.
   - Correo: `proyectos@cegre.com.sv`.
   - Dirección: `Calle La Reforma 245, San Salvador`.
   - Horario: `Lunes a viernes, 8:00 a 17:00`.
2. Sustituye las ilustraciones de `assets/layers/` y `assets/projects/` por fotografía real de obra cuando esté disponible. Cada escena usa tres capas (`far`, `mid`, `near`) de 1920×1080 con fondo transparente; si cambias a WebP o PNG, actualiza el `src` correspondiente en `index.html` y conserva la transparencia y la proporción 16:9.
3. Revisa las cifras y el testimonio de la escena de proceso.
4. Ajusta `theme-color` si cambia el color principal.

## Controles de revisión

- `?p=2.5`: fija el progreso del relato entre 0 y 5.
- `?screenshot=1`: omite la pantalla de carga.
- `?reducedMotion=1`: fuerza el modo estático de una sola columna.

## Notas

- El formulario no usa backend: abre el cliente de correo o WhatsApp con el mensaje preparado.
- El modo de movimiento reducido convierte el relato en una página de secciones normales y detiene todo el parallax.
- Las cifras y los nombres de proyectos son contenido de demostración.
