# ConstructERP

ConstructERP es una aplicación web para la gestión integral de proyectos de construcción. Proporciona una interfaz de administración por roles para supervisar proyectos, finanzas, personal, inventario, compras, licitaciones, planos, calidad, seguridad y solicitudes operativas.

Aplicación publicada: https://rikiconstructora.vercel.app/

## Características

- Gestión de proyectos y acceso a la información detallada de cada obra.
- Dashboard operativo con indicadores sobre proyectos, personal, solicitudes y finanzas.
- Control de inventario general y de obra.
- Administración de personal y usuarios.
- Gestión de finanzas y órdenes de compra.
- Seguimiento de licitaciones y solicitudes internas.
- Gestión de planos y documentación.
- Reportes diarios de obra.
- Control de inspecciones de calidad e incidentes de seguridad.
- Portafolio de proyectos completados con recorridos 3D alojados en Sketchfab.
- Navegación adaptable a escritorio y dispositivos móviles.
- Control de acceso basado en roles.
- Integración con una API mediante Axios y autenticación por cookies HttpOnly con token Bearer como respaldo.

## Stack tecnológico

| Categoría | Tecnología |
| --- | --- |
| Lenguaje | TypeScript |
| Framework | React 18 |
| Enrutamiento | React Router DOM |
| Build | Vite 5 |
| Estilos | Tailwind CSS |
| Componentes | shadcn/ui y Radix UI |
| Formularios | React Hook Form y Zod |
| Datos remotos | Axios y TanStack Query |
| Gráficos | Recharts |
| UI y notificaciones | Lucide React y Sonner |
| Contenido 3D | Sketchfab |
| Servidor de producción | Nginx |
| Contenedores | Docker |

## Arquitectura

La aplicación sigue una arquitectura de frontend SPA:

```text
Navegador
   |
   | HTTP / HTTPS
   v
React + Vite
   |
   | /api o VITE_API_URL
   v
API REST Constructora
```

La estructura principal del proyecto es:

```text
src/
├── components/       Componentes reutilizables y componentes de interfaz
├── contexts/         Estado global de autenticación
├── data/             Modelos, datos y catálogos auxiliares
├── hooks/            Hooks personalizados
├── lib/              Cliente HTTP y utilidades compartidas
├── pages/            Páginas asociadas a las rutas de la aplicación
├── utils/            Funciones auxiliares
├── App.tsx           Rutas, roles y configuración de proveedores
├── main.tsx          Punto de entrada de React
└── index.css         Estilos globales y tema
```

## Requisitos

- Node.js 20 o superior
- npm
- Acceso a una instancia de la API Constructora
- Docker y Docker Compose opcional para ejecución con contenedores

## Instalación local

1. Clona el repositorio:

```bash
git clone https://github.com/Benchav/Constructora.git
cd Constructora
```

2. Instala las dependencias:

```bash
npm ci
```

3. Configura la variable de entorno si necesitas apuntar a una API distinta:

```bash
touch .env
```

El proyecto no incluye actualmente un archivo `.env.example`.

4. Inicia el servidor de desarrollo:

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:8080`.

## Configuración

### Variables de entorno

| Variable | Descripción | Valor predeterminado |
| --- | --- | --- |
| `VITE_API_URL` | URL base utilizada por el cliente Axios | `https://api-constructora.vercel.app/api` |

Ejemplo:

```env
VITE_API_URL=http://localhost:3000/api
```

Para una ejecución local con backend propio, reinicia el servidor de Vite después de modificar la variable.

## Rutas de la aplicación

| Ruta | Módulo |
| --- | --- |
| `/` | Inicio de sesión |
| `/registro` | Solicitud de registro |
| `/dashboard` | Panel general |
| `/proyectos` | Gestión de proyectos |
| `/proyecto/:id` | Detalle de proyecto |
| `/mi-proyecto` | Proyecto asignado a obra |
| `/portafolio` | Portafolio y recorridos 3D |
| `/usuarios` | Gestión de usuarios |
| `/inventario` | Inventario de una obra |
| `/inventario-total` | Inventario general |
| `/finanzas` | Gestión financiera |
| `/rrhh` | Gestión de personal |
| `/licitaciones` | Gestión de licitaciones |
| `/planos` | Planos y documentación |
| `/reportes` | Reportes diarios |
| `/solicitudes` | Solicitudes de materiales y dinero |
| `/compras` | Órdenes de compra |
| `/calidad` | Control de calidad |
| `/seguridad` | Seguridad e elementos de protección |

Las rutas protegidas verifican el rol del usuario antes de renderizar el módulo correspondiente.

## Roles compatibles

- CEO
- Gerente General
- Director de Proyectos
- Director de Finanzas
- Director Comercial
- Jefe de Oficina Técnica
- Jefe de Logística
- Jefe de Obra
- Maestro de Obra
- Bodeguero
- Recursos Humanos
- Asistente Administrativo
- Operador de Maquinaria
- Albañil

Los permisos visibles en el menú y los permisos de las rutas deben mantenerse sincronizados con las reglas de autorización de la API.

## Integración con la API

El cliente HTTP se configura en `src/lib/api.ts`.

- URL base configurable mediante `VITE_API_URL`.
- Valor predeterminado: `https://api-constructora.vercel.app/api`.
- Uso de cookies HttpOnly con `withCredentials: true`.
- Token Bearer enviado como respaldo desde `localStorage`.
- Gestión centralizada de respuestas 401, 403 y errores de validación.

Principales recursos consumidos por la interfaz:

```text
/auth
/usuarios
/empleados
/proyectos
/finanzas
/inventario
/planos
/reportes
/licitaciones
/ordenescompra
/solicitudesDinero
/solicitudesMateriales
/inspeccionesCalidad
/incidentesSeguridad
```

La API REST es un requisito externo. Este repositorio contiene únicamente el frontend.

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo en el puerto 8080 |
| `npm run build` | Genera el build de producción en `dist/` |
| `npm run build:dev` | Genera un build con modo de desarrollo |
| `npm run preview` | Sirve localmente el build de producción |
| `npm run lint` | Ejecuta ESLint sobre el proyecto |

## Build de producción

Genera los archivos estáticos:

```bash
npm run build
```

El resultado se crea en el directorio `dist/`.

Para probar el resultado localmente:

```bash
npm run preview
```

## Despliegue con Vercel

El archivo `vercel.json`:

- Redirige todas las rutas al punto de entrada de React para compatibilidad con React Router.
- Configura cabeceras de seguridad.
- Permite Sketchfab como origen de contenido embebido.
- Autoriza la comunicación con la API publicada.

Al desplegar en Vercel, configura `VITE_API_URL` en los Environment Variables del proyecto si se utiliza otra API.

## Ejecución con Docker

Construye la imagen:

```bash
docker build -t constructerp .
```

Ejecuta el contenedor:

```bash
docker run --rm -p 8080:80 constructerp
```

La interfaz estará disponible en `http://localhost:8080`.

La configuración de Nginx utiliza `/api/` como proxy hacia `http://backend:3000/api/`. Para que las llamadas dinámicas funcionen dentro de Docker, el contenedor debe estar conectado a una red Docker donde exista un servicio llamado `backend` en el puerto 3000. Si la API se ejecuta en otro host, actualiza `nginx.conf` o define `VITE_API_URL` antes del build.

Ejemplo de configuración equivalente con Docker Compose:

```yaml
services:
  frontend:
    build: .
    ports:
      - "8080:80"
    networks:
      - constructerp

  backend:
    image: nombre-de-tu-api
    networks:
      - constructerp

networks:
  constructerp:
```

El healthcheck de la imagen verifica el contenido servido por Nginx cada 30 segundos.

## Desarrollo

Convenciones principales:

- Utiliza el alias `@/` para importaciones desde `src/`.
- Mantén las páginas bajo `src/pages/`.
- Reutiliza componentes de `src/components/`.
- Conserva los tipos compartidos en `src/data/models.ts`.
- Usa `apiClient` de `src/lib/api.ts` para las llamadas al backend.
- Extiende los permisos y rutas protegidas en `src/App.tsx`.
- Mantén sincronizado `DynamicSidebar` y la configuración de roles con las rutas disponibles.

Antes de entregar cambios ejecuta:

```bash
npm run lint
npm run build
```

## Seguridad

La aplicación incluye:

- Protección de rutas por rol.
- Cookies HttpOnly gestionadas por el backend.
- Bearer token como mecanismo alternativo.
- Cabeceras de seguridad en Vercel y Nginx.
- Política de seguridad de contenido.
- Prevención de framing mediante `X-Frame-Options: DENY`.
- Bloqueo de acceso a recursos como cámara, micrófono y ubicación.

No debes almacenar secretos sensibles en variables `VITE_*`, ya que estas quedan expuestas en el JavaScript del navegador.

## Licencia

Este proyecto no declara actualmente una licencia en el repositorio. Revisa el propietario y los términos aplicables antes de redistribuir o utilizar el código con fines comerciales.
