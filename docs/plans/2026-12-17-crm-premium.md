# ConstructERP — rediseño como panel CRM de alta gama

- **Fecha:** 2026-12-17
- **Rama:** `feat/crm-premium`
- **Motivo:** feedback directo del usuario: el rediseño anterior (degradados, arcoíris de acentos, glass, Plus Jakarta) "parece muy generado por IA"; se pide un **panel CRM profesional de alta gama**, no diseños genéricos.

## Diagnóstico

- La capa visual actual abusa de recursos que gritan "plantilla IA": gradientes azul→cian→ámbar, tiles de KPIs con degradado + halo + barra, botones y progresos degradados, hero con orbes, tipografía Plus Jakarta Sans, chips de colores, CTA violeta→fucsia.
- El shell no tiene detalles de producto de un CRM real: no hay búsqueda global / paleta de comandos, no hay menú de usuario, el topbar tiene una línea arcoíris, el sidebar tiene glows.
- La información es correcta y densa, pero la jerarquía visual compite con el color decorativo.

## Dirección: CRM premium (referencias: Attio, Linear, Stripe Dashboard)

- **Neutro editorial:** fondo `#F6F7F9`, superficies blancas, tinta `#13161F`, bordes hairline `#E2E5EA`, texto secundario `#5F6775`. **Color solo funcional**: un acento cobalto (`#2F5BFF`) para foco/activo/progreso/datos, y semánticos (verde/ámbar/rojo) únicamente en estados.
- **Tipografía:** cuerpo `Inter`, display `Inter Tight` (se elimina Plus Jakarta Sans), tracking cerrado, cifras tabulares, micro-etiquetas 10–11 px en mayúsculas con tracking moderado.
- **Superficies:** cards `rounded-xl` (12 px), borde 1 px y sombra casi imperceptible; sin degradados ni halos. Hover por borde/tono, no por elevación agresiva.
- **Densidad CRM:** inputs/botones 36–40 px, cabeceras de tabla 36 px en mayúsculas discretas, filas 40 px, divisores hairline, números a la derecha.
- **Shell:** sidebar grafito (`#0C0E13`) con workspace switcher ("Constructora Riki · ConstructERP Demo"), secciones y activo por superficie sutil + indicador cobalto de 2 px; topbar 56 px con **búsqueda global ⌘K** (paleta de comandos real con `cmdk`) y **menú de usuario** (perfil + cerrar sesión); sin línea arcoíris. Bottom nav móvil blanca con indicador cobalto; sin degradados.
- **KPIs:** *metric strip* — una superficie con divisores (o tarjetas sobrias): etiqueta, cifra grande en tinta, pista contextual, icono monocromo; un punto de color semántico, sin fondos pintados. Se quitan los `valueClassName` de colores en las cifras.
- **Gráficos:** una sola familia cromática (tinta, cobalto, pizarra, gris claro); barras negativas en rojo apagado; áreas/líneas finas con relleno casi plano; rejilla hairline.
- **Login/Registro:** panel izquierdo grafito con retícula técnica muy tenue, composición editorial (eyebrow con punto cobalto, titular grande, lista numerada 01/02/03), sin orbes de colores; panel derecho limpio.
- **Portafolio:** tarjetas sobrias; CTA 3D como fila hairline con icono cúbico; modal 3D bajo demanda se conserva (rendimiento ya validado).

## Etapas

- [x] **E1. Tokens y primitivos** — `index.html` (Inter Tight), `index.css`, `tailwind.config.ts` (cobalto, sombras hairline, radios), `card`, `button`, `input`, `textarea`, `label`, `badge`, `table`, `tabs`, `dialog`, `progress`, `select`, `PageHeader` y `KpiCard` monocromos.
- [x] **E2. Shell CRM** — `CommandPalette` (⌘K + búsqueda de módulos/acciones por rol), `Navbar` (búsqueda + menú de usuario), `DynamicSidebar` (workspace + grafito), `MobileBottomNav`, `DashboardLayout`, `AuthShell`, `BrandMark`.
- [x] **E3. Pantallas clave** — `Login`, `Register`, `Dashboard` (metric strip + gráficos sobrios + solicitudes), `Portafolio` (CTA 3D sobrio), `Proyectos`, `ProyectoDetalle`, `MiProyecto`.
- [x] **E4. Barrido de módulos y QA** — quitar colores en cifras (`valueClassName`), ajustar botones `h-11`→`h-10`, restos de gradientes; QA 1440/768/390, contraste, foco, ⌘K, 3D; build; merge a `master`, push y verificación en producción.

## Riesgos y rollback

- **Riesgo:** que el look quede demasiado plano. **Mitigación:** jerarquía por tipografía, densidad y microdetalles (divisores, estados, tabular nums, sombras hairline), no por color.
- **Riesgo:** romper lógica al tocar JSX. **Mitigación:** solo presentación; `tsc` + build + QA por etapa; commits atómicos.
- **Rollback:** `git revert` del merge o volver a `2004e8d`.

## Estado final

- **Sistema:** tokens neutros (`background 220 20% 97%`, `foreground 224 24% 10%`, `border 220 14% 90%`, primario tinta `224 24% 12%`) + acento único `--cobalt 221 80% 52%`; semánticos solo para estado. Se eliminaron `bg-aurora`, gradientes de marca, botones/progresos degradados y Plus Jakarta Sans; display ahora **Inter Tight** + Inter.
- **Primitivos:** `Card` hairline 12 px con sombra 1 px, `Button` tinta con highlight interior (sin degradados), `Input/Select/Textarea` 40 px con foco cobalto, `Badge` rectángulo 11 px, `Table` densa (cabecera 36 px en mayúsculas, filas 40 px), `Tabs` segmentadas, `Dialog` bottom-sheet móvil, `Progress` 6 px cobalto, `PageHeader`/`KpiCard` monocromos.
- **Shell CRM:** sidebar grafito con workspace "Constructora Riki · ConstructERP Demo", activo con superficie sutil + indicador cobalto de 2 px; topbar 56 px con breadcrumb, **búsqueda global ⌘K** (paleta de comandos real: 17 comandos filtrables por rol, navegación con teclado, acción cerrar sesión) y **menú de usuario** (perfil + cerrar sesión); bottom nav móvil blanca con indicador tinta; sin línea arcoíris.
- **Pantallas:** login/registro editoriales (panel grafito con retícula tenue, principios 01/02/03, formulario limpio con nota de recuperación y demo discreta); Dashboard con header operativo (fecha con año, "Actualizado a las HH:MM"), **metric strip sin iconos** con divisores hairline y altura de etiqueta uniforme, barras cobalto/rojo, dona tinta/cobalto/pizarra con porcentajes que suman 100 (método de mayores restos), flujo de caja sobrio, solicitudes en listas hairline; portafolio con CTA 3D hairline (se conserva carga bajo demanda: 0 iframes al entrar, 1 al abrir modal, 0 al cerrar).
- **QA:** 16 rutas sin overflow a 1440 y 390 px; 0 tablas visibles en móvil (tarjetas); ⌘K filtra ("licit" → Licitaciones/Solicitudes) y navega con Enter; `tsc` OK; build OK.
- **Nota de datos:** la API de demo devuelve textos como "Antonioool", "materiale", "Aquiler Grúa"; son datos de la API, no del frontend (corregirlos requiere editar la BD de la demo, fuera de alcance).