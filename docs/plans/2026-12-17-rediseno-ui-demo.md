# Rediseño visual de ConstructERP (demo de portafolio)

- **Fecha:** 2026-12-17
- **Rama:** `feat/rediseno-ui-demo`
- **Repo:** `Benchav/Constructora` (frontend Vite + React 18 + TS + shadcn/Tailwind)
- **Producción:** https://rikiconstructora.vercel.app (API: https://api-constructora.vercel.app/api)

## Objetivo

Elevar la calidad visual y percibida de la demo pública (login, registro, shell y los 16 módulos) para que se vea como un producto SaaS/ERP terminado y no como una plantilla MVP, **sin cambiar la lógica de negocio ni los contratos con la API**.

## Diagnóstico (evidencia)

Capturas en vivo a 1440 px (usuario demo `ceo` / `123`) guardadas en `~/workspace/erp-qa/live-*.png`.

1. **Login** (`src/pages/Login.tsx`): tarjeta única centrada con icono genérico, sin marca, sin mostrar/ocultar contraseña, sin credenciales demo, sin enlace a registro; hace scroll en pantallas bajas.
2. **Sin registro**: `src/App.tsx` solo expone `/` (Login). La API (`Api_Constructora/src/routes/auth.js`) solo tiene `login`, `me` y `logout`; no existe endpoint público de registro.
3. **Shell** (`components/layout/*`): navbar blanco plano de 64 px con chip de usuario y logout icon-only; sidebar claro con título "Navegación", 16 enlaces sin agrupar, rol en minúsculas; en móvil no hay cabecera de marca coherente.
4. **Tokens** (`index.css`): sin tipografía propia (fuente del sistema), `--accent` naranja brillante usado como superficie hover de shadcn, radios y sombras planos, sin animaciones.
5. **Páginas**: 16 módulos repiten cabecera `text-3xl font-bold` + subtítulo y tarjetas KPI hechas a mano con anatomías distintas (unas con icono, otras sin él); tablas con cabecera sin jerarquía; estados de carga en texto plano ("Cargando proyectos...").
6. **Dashboard** (`Dashboard.tsx`): KPIs en 2 columnas, gráficos con `margin left: -18` (riesgo de recorte de eje), sin jerarquía ejecutiva.
7. **Portafolio** (`Portafolio.tsx`): 3 tarjetas con imagen `h-48`, sin tratamiento de marca; el iframe 3D pesa visualmente dentro de la tarjeta.
8. **NotFound** con estilos hardcodeados (`bg-gray-100`, `text-blue-500`).
9. **Detalles**: `<title>` con emoji 🐴, `lang="en"`, rol `ceo` en minúsculas, "Cargando..." sin skeletons, targets del navbar < 44 px.

## Dirección de arte

- **Tema:** SaaS de ingeniería/construcción sobrio y premium: canvas gris azulado muy claro, superficies blancas, **azul marino profundo** como primario y **ámbar** como acento puntual.
- **Tipografía:** `Plus Jakarta Sans` (títulos/marca) + `Inter` (cuerpo) vía Google Fonts (CSP ya permite `fonts.googleapis.com` y `fonts.gstatic.com`).
- **Tokens:** `--primary` azul marino `219 76% 32%`, `--accent` gris de superficie (no naranja), tokens nuevos `--brand` (tinta clara para fondos oscuros) y `--brand-accent` (ámbar), `--radius: 0.75rem`, sombra `shadow-card` en capas.
- **Shell:** sidebar oscura fija de 272 px con logo, navegación agrupada por secciones y estado activo con indicador ámbar; topbar translúcida con breadcrumb, avatar con iniciales y menú de usuario; drawer en móvil.
- **Componentes compartidos:** `PageHeader`, `KpiCard`, `EmptyState`, `LoadingState`, `AuthShell`. Animación de entrada `fade-up` suave por vista y respeto a `prefers-reduced-motion`.
- **Registro:** `/registro` como *solicitud de acceso* con validación; como la API no tiene endpoint público, guarda la solicitud en `localStorage` y lo indica claramente (modo demo) sin simular cuentas reales.

## Etapas

- [x] **E1. Sistema de diseño + shell** — `index.css`, `tailwind.config.ts`, `index.html`, primitivos `ui/*` (card, button, input, badge, table, dialog, select, textarea, label, tabs, alert), `components/layout/*` (nav-items, sidebar, navbar, layout, PageHeader), `components/ui/kpi-card.tsx`, `empty-state.tsx`, `loading-state.tsx`, `pages/NotFound.tsx`, `ProtectedRoute` loader.
  - Aceptación: build + tsc verdes; navegación agrupada filtra por rol igual que antes; sidebar oscura en desktop, drawer en móvil; targets ≥ 44 px.
- [x] **E2. Autenticación** — `pages/Login.tsx`, `pages/Register.tsx`, ruta `/registro` en `App.tsx`, ajuste de normalización de roles en Login.
  - Aceptación: login demo `ceo/123` entra al dashboard; botón "Usar credenciales demo" rellena el formulario; toggle de contraseña; registro valida y muestra estado de éxito honesto; sin scroll a 900 px de alto.
- [x] **E3. Dashboard** — `pages/Dashboard.tsx`.
  - Aceptación: 4 KPIs con `KpiCard`, gráficos sin recorte de eje, estados vacíos y skeleton; datos reales intactos.
- [x] **E4. Proyectos y portafolio** — `Proyectos.tsx`, `ProyectoDetalle.tsx`, `Portafolio.tsx`, `MiProyecto.tsx`.
- [ ] **E5. Finanzas y recursos** — `GestionFinanzas.tsx`, `GestionCompras.tsx`, `InventarioTotal.tsx`, `GestionInventario.tsx`.
- [ ] **E6. Operación de obra** — `GestionReportes.tsx`, `GestionPlanos.tsx`, `GestionCalidad.tsx`, `GestionSeguridad.tsx`.
- [ ] **E7. Comercial y administración** — `GestionLicitaciones.tsx`, `Solicitudes.tsx`, `GestionRRHH.tsx`, `GestionUsuarios.tsx`.
- [ ] **E8. QA y cierre** — `tsc`, `npm run build`, QA real en navegador 1440/390 (overflow, targets, foco, contraste), preview deploy de Vercel y verificación de URL. Merge a `main` + push solo con confirmación del usuario.

## Validación por etapa

- `npx tsc -p tsconfig.app.json --noEmit`
- `npm run build`
- QA en navegador (preview local `npm run preview` o producción) a 1440×900 y 390×844: sin overflow horizontal, contraste, targets ≥ 44 px, foco visible.

## Riesgos y rollback

- **Riesgo:** romper lógica de páginas al editar JSX. **Mitigación:** solo cambios de presentación, conservar handlers/estado/efectos; `tsc --noEmit` + build + QA por etapa.
- **Riesgo:** CSP bloquea fuentes nuevas. **Mitigación:** `style-src`/`font-src` ya permiten Google Fonts; verificar en preview y fallback a fuente del sistema.
- **Riesgo:** API CORS no permite previews. **Mitigación:** CORS ya admite `https://rikiconstructora*.vercel.app`; si el preview no coincide, se valida con datos de producción desde el build local.
- **Rollback:** cada etapa es un commit atómico en `feat/rediseno-ui-demo`; `git revert` del commit o volver a `master`.

## Estado final

_(pendiente de cierre)_
