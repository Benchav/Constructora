// src/App.tsx
import { lazy, Suspense } from 'react';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';

// Páginas (carga diferida por ruta para reducir el bundle inicial)
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Proyectos = lazy(() => import('./pages/Proyectos'));
const ProyectoDetalle = lazy(() => import('./pages/ProyectoDetalle'));
const GestionUsuarios = lazy(() => import('./pages/GestionUsuarios'));
const GestionInventario = lazy(() => import('./pages/GestionInventario'));
const GestionFinanzas = lazy(() => import('./pages/GestionFinanzas'));
const GestionRRHH = lazy(() => import('./pages/GestionRRHH'));
const GestionLicitaciones = lazy(() => import('./pages/GestionLicitaciones'));
const GestionPlanos = lazy(() => import('./pages/GestionPlanos'));
const GestionReportes = lazy(() => import('./pages/GestionReportes'));
const MiProyecto = lazy(() => import('./pages/MiProyecto'));
const InventarioTotal = lazy(() => import('./pages/InventarioTotal'));
const Solicitudes = lazy(() => import('./pages/Solicitudes'));
const GestionCompras = lazy(() => import('./pages/GestionCompras'));
const GestionCalidad = lazy(() => import('./pages/GestionCalidad'));
const GestionSeguridad = lazy(() => import('./pages/GestionSeguridad'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Portafolio = lazy(() => import('./pages/Portafolio'));

const RouteFallback = () => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <div className="flex flex-col items-center gap-4" role="status" aria-live="polite">
      <span className="h-9 w-9 animate-spin rounded-full border-2 border-muted border-t-primary" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">Cargando…</p>
    </div>
  </div>
);

const queryClient = new QueryClient();

//  Roles y permisos
const ROLES = {
  CEO: "ceo",
  GERENTE_GENERAL: "gerente general",
  DIR_PROYECTOS: "director de proyectos",
  DIR_FINANZAS: "director finanzas",
  DIR_COMERCIAL: "director comercial",
  JEFE_OT: "jefe oficina tecnica",
  JEFE_LOGISTICA: "jefe de logistica",
  JEFE_OBRA: "jefe de obra",
  MAESTRO_OBRA: "maestro de obra",
  BODEGUERO: "bodeguero",
  RRHH: "rrhh",
  ADMIN: "asistente administrativo",
  OPERADOR: "operador de maquinaria",
  ALBANIL: "albanil",
};


//  Mapeo de rutas a roles permitidos
const ROUTE_ROLES = {
  dashboard: [ROLES.CEO, ROLES.GERENTE_GENERAL, ROLES.DIR_PROYECTOS, ROLES.DIR_FINANZAS, ROLES.DIR_COMERCIAL, ROLES.JEFE_OT],
  proyectos: [ROLES.CEO, ROLES.GERENTE_GENERAL, ROLES.DIR_PROYECTOS],
  portafolio: [ROLES.CEO, ROLES.GERENTE_GENERAL],
  miProyecto: [ROLES.JEFE_OBRA, ROLES.MAESTRO_OBRA],
  usuarios: [ROLES.CEO, ROLES.GERENTE_GENERAL],
  inventario: [ROLES.JEFE_OBRA, ROLES.BODEGUERO],
  inventarioTotal: [ROLES.CEO, ROLES.GERENTE_GENERAL, ROLES.DIR_PROYECTOS, ROLES.JEFE_LOGISTICA],
  finanzas: [ROLES.CEO, ROLES.GERENTE_GENERAL, ROLES.DIR_FINANZAS, ROLES.ADMIN],
  rrhh: [ROLES.CEO, ROLES.GERENTE_GENERAL, ROLES.RRHH],
  licitaciones: [ROLES.CEO, ROLES.GERENTE_GENERAL, ROLES.DIR_COMERCIAL],
  planos: [ROLES.CEO, ROLES.GERENTE_GENERAL, ROLES.DIR_PROYECTOS, ROLES.JEFE_OT, ROLES.JEFE_OBRA, ROLES.MAESTRO_OBRA, ROLES.ALBANIL, ROLES.OPERADOR],
  reportes: [ROLES.JEFE_OBRA, ROLES.MAESTRO_OBRA],
  solicitudes: [ROLES.CEO, ROLES.GERENTE_GENERAL, ROLES.DIR_PROYECTOS, ROLES.DIR_FINANZAS, ROLES.JEFE_OBRA],
  compras: [ROLES.CEO, ROLES.GERENTE_GENERAL, ROLES.JEFE_LOGISTICA],
  calidad: [ROLES.DIR_PROYECTOS, ROLES.JEFE_OT, ROLES.JEFE_OBRA],
  seguridad: [ROLES.DIR_PROYECTOS, ROLES.JEFE_OBRA, ROLES.MAESTRO_OBRA],
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* RUTAS PÚBLICAS */}
            <Route path="/" element={<Login />} />
            <Route path="/registro" element={<Register />} />

            {/* RUTAS PROTEGIDAS */}
            <Route
              path="/dashboard"
              element={<ProtectedRoute roles={ROUTE_ROLES.dashboard}><Dashboard /></ProtectedRoute>}
            />
            <Route
              path="/proyectos"
              element={<ProtectedRoute roles={ROUTE_ROLES.proyectos}><Proyectos /></ProtectedRoute>}
            />
            <Route
              path="/portafolio"
              element={<ProtectedRoute roles={ROUTE_ROLES.portafolio}><Portafolio /></ProtectedRoute>}
            />
            <Route
              path="/proyecto/:id"
              element={<ProtectedRoute roles={ROUTE_ROLES.proyectos}><ProyectoDetalle /></ProtectedRoute>}
            />
            <Route
              path="/mi-proyecto"
              element={<ProtectedRoute roles={ROUTE_ROLES.miProyecto}><MiProyecto /></ProtectedRoute>}
            />
            <Route
              path="/usuarios"
              element={<ProtectedRoute roles={ROUTE_ROLES.usuarios}><GestionUsuarios /></ProtectedRoute>}
            />
            <Route
              path="/inventario"
              element={<ProtectedRoute roles={ROUTE_ROLES.inventario}><GestionInventario /></ProtectedRoute>}
            />
            <Route
              path="/inventario-total"
              element={<ProtectedRoute roles={ROUTE_ROLES.inventarioTotal}><InventarioTotal /></ProtectedRoute>}
            />
            <Route
              path="/finanzas"
              element={<ProtectedRoute roles={ROUTE_ROLES.finanzas}><GestionFinanzas /></ProtectedRoute>}
            />
            <Route
              path="/rrhh"
              element={<ProtectedRoute roles={ROUTE_ROLES.rrhh}><GestionRRHH /></ProtectedRoute>}
            />
            <Route
              path="/licitaciones"
              element={<ProtectedRoute roles={ROUTE_ROLES.licitaciones}><GestionLicitaciones /></ProtectedRoute>}
            />
            <Route
              path="/planos"
              element={<ProtectedRoute roles={ROUTE_ROLES.planos}><GestionPlanos /></ProtectedRoute>}
            />
            <Route
              path="/reportes"
              element={<ProtectedRoute roles={ROUTE_ROLES.reportes}><GestionReportes /></ProtectedRoute>}
            />
            <Route
              path="/solicitudes"
              element={<ProtectedRoute roles={ROUTE_ROLES.solicitudes}><Solicitudes /></ProtectedRoute>}
            />
            <Route
              path="/compras"
              element={<ProtectedRoute roles={ROUTE_ROLES.compras}><GestionCompras /></ProtectedRoute>}
            />
            <Route
              path="/calidad"
              element={<ProtectedRoute roles={ROUTE_ROLES.calidad}><GestionCalidad /></ProtectedRoute>}
            />
            <Route
              path="/seguridad"
              element={<ProtectedRoute roles={ROUTE_ROLES.seguridad}><GestionSeguridad /></ProtectedRoute>}
            />

            {/* RUTA POR DEFECTO */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;