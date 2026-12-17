# ConstructERP — más color, responsive móvil real y 3D rápido

- **Fecha:** 2026-12-17
- **Rama:** `feat/ui-color-responsive-3d`
- **Repo:** `Benchav/Constructora` (Vite + React 18 + TS + shadcn/Tailwind)
- **Producción:** https://rikiconstructora.vercel.app

## Objetivo

1. Subir el nivel visual: paleta más rica (acentos por módulo, KPIs y gráficos a color, hero del dashboard, login con más color) sin perder el look profesional.
2. Responsive móvil de verdad: navegación inferior tipo app, diálogos como bottom-sheet, tarjetas en lugar de tablas en móvil, KPIs en 2 columnas, acciones a ancho completo.
3. Carga rápida: eliminar los 3 iframes de Sketchfab del render inicial (carga bajo demanda en modal), dividir el bundle por rutas (code-splitting) y optimizar imágenes.

## Diagnóstico con evidencia

- **3D:** `Portafolio.tsx` monta **3 `<iframe>` de Sketchfab** al entrar. En la demo en producción los tres visores aparecen como **rectángulos grises vacíos** (captura `~/workspace/erp-qa/posters/frame-0.png`); el embed directo `https://sketchfab.com/models/…/embed` responde **504** desde esta red y bloquea el navegador (timeout de `Page.navigate` a los 5 s). Es un bloqueo de render y un riesgo de página colgada para quien abre la demo desde el portafolio.
- **Bundle:** `npm run build` genera **un único JS de 966–973 KB** (≈271 KB gzip) y **un CSS de 72 KB**: el login carga el código de todos los módulos, Recharts incluido.
- **Móvil:** las 10 vistas con tabla dependen de scroll horizontal; los `PageHeader` apilan botones de ancho variable; los diálogos son tarjetas centradas de 90vh; los KPIs quedan en 1 columna (mucho scroll); no hay navegación inferior.
- **Color:** el rediseño anterior quedó muy monocromo (azul marino + gris + ámbar puntual); todos los módulos comparten el mismo acento y los KPIs/gráficos usan 2–3 colores.
- **Prueba de render real:** `document.querySelectorAll('iframe').length === 3` en `/portafolio` tras cargar; `load` no espera a los iframes, pero el peso y los hilos de WebGL sí afectan interacción en móvil.

## Dirección de arte (iteración 2)

- **Acentos por módulo:** cada `PageHeader` recibe `accent` (blue, emerald, amber, violet, rose, cyan, indigo) con tile degradado y eyebrow del color; los `KpiCard` amplían tonos (blue/emerald/amber/violet/rose/cyan) con tile degradado, barra lateral y halo suave.
- **Profundidad:** fondo `aurora` muy sutil en el layout, barra superior con línea degradada, sidebar con glows azul/cian/ámbar, botón primario degradado, progreso degradado, hero degradado en el Panel General con chips glass.
- **Portafolio:** póster + botón "Ver recorrido 3D"; el iframe se monta solo al abrir el modal (1 a la vez), con estado de carga, timeout/fallback a Sketchfab y desmontaje al cerrar; `preconnect`/`dns-prefetch` solo al entrar al portafolio; CSP actualizada para `*.sketchfab.com`.
- **Rendimiento:** `React.lazy` + `Suspense` por ruta, `manualChunks` para vendor/recharts, imágenes con `decoding="async"`.
- **Móvil:** `MobileBottomNav` (4 accesos + "Menú" que abre el drawer), `Dialog` como bottom-sheet en `<640px`, KPIs en 2 columnas, tarjetas móviles en todas las vistas con tabla, acciones de cabecera a ancho completo, targets ≥ 44 px.

## Etapas

- [x] **E1. Sistema de color + shell + primitivos** — `index.css` (tokens violet/cyan/rose, aurora, gradientes, sidebar con glows), `tailwind.config.ts`, `PageHeader` (accent), `KpiCard` (tonos+halo+barra), `Button`, `Progress`, `Dialog` bottom-sheet móvil, `Navbar`, `MobileBottomNav`, `DashboardLayout`, `AuthShell`.
  - Aceptación: build/tsc verdes; navegación móvil con bottom nav + drawer; sin overflow 390.
- [x] **E2. Color y diseño por pantalla** — `Dashboard` (hero degradado, KPIs multicolor, gráficos con paleta ampliada y área degradada), `Login`/`Register` (acentos de color), `Portafolio`, `Proyectos`, `ProyectoDetalle`, `MiProyecto` y acentos en los 10 módulos restantes.
- [x] **E3. Responsive móvil** — tarjetas móviles en Finanzas, Compras, InventarioTotal, Inventario, Calidad, Seguridad, Licitaciones, RRHH, Usuarios y Solicitudes (materiales/dinero); KPIs en 2 columnas; acciones de header full-width; ajustes de espaciado y targets 44 px.
  - Aceptación: a 390 px ninguna tabla obliga a scroll horizontal; todas las acciones alcanzables con targets ≥ 44 px.
- [x] **E4. Rendimiento 3D y bundle** — `Portafolio` con modal bajo demanda, posters ligeros, fallback Sketchfab, preconnect dinámico; `App.tsx` con lazy routes + `Suspense`; `vite.config.ts` con `manualChunks`; `vercel.json` CSP.
  - Aceptación: `/portafolio` monta **0 iframes** y **0 solicitudes a Sketchfab** en carga inicial; al pulsar "Ver recorrido 3D" se monta exactamente 1 iframe y se desmonta al cerrar; bundle inicial reducido y chunk de Recharts separado.
- [ ] **E5. QA, despliegue y evidencia** — `tsc`, build, QA 1440/768/390, medición de bundle y de iframes antes/después, capturas, merge a `master`, push y verificación de producción.

## Riesgos y rollback

- **Riesgo:** regresiones de lógica al tocar JSX de tablas (se duplica la vista móvil). **Mitigación:** solo presentación, handlers reutilizados; `tsc` + build + QA por etapa; commits atómicos.
- **Riesgo:** el embed 3D tarda o falla en algunas redes. **Mitigación:** carga bajo demanda, estado de carga, aviso a los 10 s y enlace "Abrir en Sketchfab" siempre visible; no bloquea la página.
- **Riesgo:** `max-sm:` en `DialogContent` afecta modales existentes. **Mitigación:** verificar a 390 px apertura/cierre de diálogos y usabilidad de formularios; el visor 3D sobreescribe a pantalla completa.
- **Rollback:** `git revert` del merge o volver a `86b6414`.

## Estado final

- Etapas E1–E4 commiteadas en `feat/ui-color-responsive-3d`. Gates: `npx tsc -p tsconfig.app.json --noEmit` OK; `npm run build` OK.
- **Rendimiento (medido):** JS inicial del login **127.5 KB gzip** (antes 271.0 KB, **-53 %**); el Dashboard con Recharts viaja en un chunk lazy propio de **112.7 KB gzip** que solo se descarga al entrar al panel; `dist/index.html` solo precarga `react`; las 13 peticiones JS del login ya no incluyen Dashboard/Recharts.
- **3D:** `/portafolio` monta **0 iframes** al entrar (3 botones "Ver en 3D"); al pulsar se abre un modal de 1100×685 con **1 iframe** (y a pantalla completa 390×844 en móvil); al cerrar el modal el iframe se desmonta (0 iframes). Aviso de espera a los 9 s + enlace "Abrir en Sketchfab" siempre disponible; `preconnect`/`dns-prefetch` solo al entrar al portafolio; CSP `frame-src` ampliada a `https://*.sketchfab.com`.
- **QA navegador (preview local contra API de producción):**
  - 1440 px: 16 rutas sin overflow; H1 correctos; gráficos renderizados (3 barras, 3 sectores de dona, 2 áreas).
  - 390 px: 16 rutas sin overflow; **0 tablas visibles** (todas convertidas a tarjetas); bottom nav con 4 accesos + "Menú" según rol; diálogo en bottom-sheet (`x=0`, `w=390`, pegado a `bottom=844`).
  - 768 px: dashboard, portafolio y usuarios sin overflow.
- Nota: el título con emoji que muestra el navegador de pruebas es inyección del harness; el HTML servido (`curl`) contiene el título limpio.
- **Despliegue verificado:** merge `--no-ff` a `master` (`87c9399`), push `86b6414..87c9399`, deployment Production `Ready` en Vercel. `https://rikiconstructora.vercel.app` responde 200 con `index-B0s2oC_g.js`, `Portafolio-*.js` (12.4 KB, contiene "Ver en 3D") y `Dashboard-*.js` (429 KB) solo bajo demanda; `modulepreload` del HTML inicial solo incluye `react`.
- **QA en producción:** login sin chunks de Dashboard (`false`), dashboard con `Hola, Antonioool`, 3 barras y 2 sectores de dona, móvil 390 con bottom nav y sin overflow; `/portafolio` con **0 iframes** iniciales → modal 1100×685 con **1 iframe** → cierre deja **0 iframes**.