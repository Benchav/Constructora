// src/pages/Dashboard.tsx
import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { KpiCard } from '@/components/ui/kpi-card';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import apiClient from '@/lib/api';
import { toast } from 'sonner';
import {
  Building2,
  Users,
  DollarSign,
  Package,
  RefreshCw,
  LayoutDashboard,
  CheckCircle2,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { Proyecto, Empleado, SolicitudDinero, SolicitudMaterial, Finanza } from '@/data/models';
import {
  Area,
  AreaChart,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useAuth } from '@/hooks/useAuth';

// Colores para el gráfico de torta
const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];
const BAR_COLORS = ['hsl(217 91% 55%)', 'hsl(36 96% 54%)', 'hsl(158 72% 38%)', 'hsl(262 72% 60%)', 'hsl(192 84% 44%)'];

// Helper para obtener el nombre corto del mes
const getMonthShort = (dateStr: string | Date): string => {
  try {
    const date = new Date(dateStr);
    // 'es-ES' para meses en español (ej. 'oct.')
    return date.toLocaleString('es-ES', { month: 'short' }).replace('.', '');
  } catch (e) {
    return 'Unk';
  }
};

interface DashboardData {
  proyectosActivos: number;
  totalEmpleados: number;
  solicitudesDineroPendientes: number;
  solicitudesMaterialesPendientes: number;
  rentabilidadProyectos: { nombre: string; rentabilidad: number }[];
  ultimasSolicitudesDinero: SolicitudDinero[];
  ultimasSolicitudesMateriales: SolicitudMaterial[];
  // --- Datos para nuevos gráficos ---
  distribucionEmpleados: { name: string; value: number }[];
  flujoCaja: { mes: string; ingresos: number; costos: number }[];
}

const Dashboard = () => {
  const { user, loading: authLoading, canAccess } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  // helper seguro para extraer data de PromiseSettledResult
  const safeGetData = <T,>(r: PromiseSettledResult<any>): T => {
    if (r && (r as PromiseFulfilledResult<any>).status === 'fulfilled') {
      const fulfilled = r as PromiseFulfilledResult<any>;
      return (fulfilled.value?.data ?? []) as T;
    }
    return ([] as unknown) as T;
  };

  const canViewDashboard = (() => {
    if (!user) return false;
   const userRole = (user.rol || '').toString().toLowerCase();
    if (userRole.includes('ceo') || userRole.includes('gerente general')) return true;
    const módulosClave = ['proyectos', 'reportes', 'finanzas'];
    return módulosClave.some((m) => canAccess(m));
  })();

  useEffect(() => {
    // Si el auth todavía carga o el usuario no puede ver dashboard, no pedimos nada
    if (authLoading) return;
    if (!canViewDashboard) {
      setLoading(false);
      setData(null);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const promises = [
          apiClient.get<Proyecto[]>('/proyectos'),
          apiClient.get<Empleado[]>('/empleados'),
          apiClient.get<SolicitudDinero[]>('/solicitudesDinero'),
          apiClient.get<SolicitudMaterial[]>('/solicitudesMateriales'),
          apiClient.get<Finanza[]>('/finanzas'),
        ];

        const results = await Promise.allSettled(promises);

        const endpoints = ['/proyectos', '/empleados', '/solicitudesDinero', '/solicitudesMateriales', '/finanzas'];
        results.forEach((r, idx) => {
          if (r.status === 'rejected') {
            const reason = (r as PromiseRejectedResult).reason;
            const status = reason?.response?.status;
            if (status === 403) {
              toast.error(`Sin permiso para ${endpoints[idx]}. Algunos datos pueden faltar.`);
            } else {
              console.error(`Error cargando ${endpoints[idx]}:`, reason);
            }
          }
        });

        // Extraer datos con seguridad
        const proyectosData = safeGetData<Proyecto[]>(results[0]);
        const empleadosData = safeGetData<Empleado[]>(results[1]);
        const solDineroData = safeGetData<SolicitudDinero[]>(results[2]);
        const solMaterialesData = safeGetData<SolicitudMaterial[]>(results[3]);
        const finanzasData = safeGetData<Finanza[]>(results[4]);

        // --- Cálculos de Rentabilidad (Existente) ---
        const rentabilidadProyectos = (proyectosData || []).map((proyecto) => {
          const ingresos = (finanzasData || [])
            .filter((f) => Number(f.proyectoId) === Number(proyecto.id) && String(f.tipo) === 'Ingreso')
            .reduce((sum, f) => sum + (Number(f.monto) || 0), 0);
          const costos = (finanzasData || [])
            .filter((f) => Number(f.proyectoId) === Number(proyecto.id) && String(f.tipo) === 'Costo')
            .reduce((sum, f) => sum + (Number(f.monto) || 0), 0);
          return {
            nombre: proyecto?.nombre ? String(proyecto.nombre).split(' ')[0] : '—',
            rentabilidad: ingresos - costos,
          };
        });

        // --- Nuevos Cálculos (de la v2 de diseño) ---

        // 1. Distribución de Empleados (Pie Chart)
        const distribucionEmpleados = (proyectosData || []).map(proyecto => ({
          name: proyecto?.nombre ? String(proyecto.nombre).split(' ')[0] : '—',
          value: (empleadosData || []).filter(e => Number(e.proyectoAsignadoId) === Number(proyecto.id)).length
        })).filter(d => d.value > 0); // Opcional: filtrar proyectos sin empleados

        // 2. Flujo de Caja (Line Chart)
        const flujoCajaMap = new Map<string, { mes: string; ingresos: number; costos: number; yearMonth: string }>();

        (finanzasData || []).forEach(f => {
          if (!f.fecha || !f.monto || !f.tipo) return;

          try {
            const date = new Date(f.fecha);
            const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // '2023-10'
            const mes = getMonthShort(date); // 'oct'

            if (!flujoCajaMap.has(yearMonth)) {
              flujoCajaMap.set(yearMonth, { mes: mes.charAt(0).toUpperCase() + mes.slice(1), ingresos: 0, costos: 0, yearMonth });
            }

            const entry = flujoCajaMap.get(yearMonth)!;

            if (String(f.tipo) === 'Ingreso') {
              entry.ingresos += Number(f.monto) || 0;
            } else if (String(f.tipo) === 'Costo') {
              entry.costos += Number(f.monto) || 0;
            }
          } catch (e) {
            console.warn("Fecha inválida en finanzas:", f.fecha);
          }
        });

        // Ordenar por mes y tomar los últimos 6
        const flujoCaja = Array.from(flujoCajaMap.values())
          .sort((a, b) => a.yearMonth.localeCompare(b.yearMonth))
          .slice(-6); // Mostrar solo los últimos 6 meses

        // --- Ensamblar Data ---

        const dashboardData: DashboardData = {
          proyectosActivos: (proyectosData || []).filter((p) => p?.estado === 'En Curso').length,
          totalEmpleados: (empleadosData || []).length,
          solicitudesDineroPendientes: (solDineroData || []).filter((s) => s?.estado === 'Pendiente').length,
          solicitudesMaterialesPendientes: (solMaterialesData || []).filter((s) => s?.estado === 'Pendiente').length,
          rentabilidadProyectos,
          ultimasSolicitudesDinero: (solDineroData || []).filter((s) => s?.estado === 'Pendiente').slice(0, 3),
          ultimasSolicitudesMateriales: (solMaterialesData || []).filter((s) => s?.estado === 'Pendiente').slice(0, 3),
          // Nuevos
          distribucionEmpleados,
          flujoCaja,
        };

        setData(dashboardData);
      } catch (err) {
        console.error('Error general cargando dashboard:', err);
        toast.error('No se pudo cargar el resumen del dashboard');
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, canViewDashboard, user, reloadKey]);

  const fmtMoney = (value: number) => `$${Number(value || 0).toLocaleString("en-US")}`;
  const fmtCompact = (value: number) => {
    const abs = Math.abs(Number(value) || 0);
    if (abs >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
    return `$${value}`;
  };

  const tooltipStyle = {
    borderRadius: 12,
    border: "1px solid hsl(var(--border))",
    background: "hsl(var(--card))",
    boxShadow: "0 12px 30px -12px hsl(222 47% 11% / 0.25)",
    fontSize: 12,
  } as const;

  const today = new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
  const pendientesHero = data ? data.solicitudesDineroPendientes + data.solicitudesMaterialesPendientes : null;

  const header = (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[hsl(224_78%_36%)] to-[hsl(194_88%_32%)] p-5 text-white shadow-card-hover sm:p-8">
      <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand-accent/35 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-300/25 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute right-1/4 top-1/2 h-40 w-40 rounded-full bg-violet-400/25 blur-3xl" aria-hidden="true" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85 backdrop-blur">
            <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
            <span className="truncate">Dirección · {today}</span>
          </p>
          <h1 className="text-balance font-display text-[25px] font-extrabold leading-tight tracking-tight sm:text-[34px]">
            Hola, {user?.nombre || user?.username || "equipo"}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75 sm:text-[15px]">
            Este es el pulso de tus obras: avance, equipo, solicitudes y flujo de caja en un solo lugar.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-stretch">
          <div className="flex min-w-[132px] items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-accent/25 text-brand-accent">
              <Building2 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">Proyectos</p>
              <p className="tabular font-display text-lg font-bold leading-none">{data ? data.proyectosActivos : "—"}</p>
            </div>
          </div>
          <div className="flex min-w-[132px] items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-300/25 text-cyan-100">
              <Package className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">Pendientes</p>
              <p className="tabular font-display text-lg font-bold leading-none">{pendientesHero !== null ? pendientesHero : "—"}</p>
            </div>
          </div>
          <Button
            onClick={() => setReloadKey((k) => k + 1)}
            disabled={loading}
            className="col-span-2 h-11 w-full gap-2 border border-white/20 bg-white/15 text-white shadow-none backdrop-blur hover:bg-white/25 hover:brightness-100 sm:col-span-1 sm:h-auto sm:min-h-[54px] sm:w-auto"
          >
            <RefreshCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            Actualizar
          </Button>
        </div>
      </div>
    </section>
  );

  if (!canViewDashboard && !authLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {header}
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <ShieldAlert className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-base font-semibold">Acceso restringido</p>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  Tu rol no tiene permisos para ver el panel general. Consulta con el administrador del sistema.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {header}
          <LoadingState variant="cards" label="Cargando resumen ejecutivo…" />
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="h-80 animate-pulse rounded-2xl border border-border/60 bg-card" />
            <div className="h-80 animate-pulse rounded-2xl border border-border/60 bg-card" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!data) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {header}
          <EmptyState
            icon={ShieldAlert}
            title="No se pudieron cargar los datos"
            description="Revisa tu conexión o vuelve a intentarlo en unos segundos."
            action={<Button variant="outline" onClick={() => setReloadKey((k) => k + 1)}>Reintentar</Button>}
          />
        </div>
      </DashboardLayout>
    );
  }

  const totalPendientes = data.solicitudesDineroPendientes + data.solicitudesMaterialesPendientes;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {header}

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <KpiCard label="Proyectos activos" value={data.proyectosActivos} hint="En ejecución" icon={Building2} tone="primary" />
          <KpiCard label="Empleados totales" value={data.totalEmpleados} hint="Activos en proyectos" icon={Users} tone="cyan" />
          <KpiCard
            label="Solicitudes de dinero"
            value={data.solicitudesDineroPendientes}
            hint={data.solicitudesDineroPendientes > 0 ? "Pendientes de aprobación" : "Sin pendientes"}
            icon={DollarSign}
            tone="warning"
          />
          <KpiCard
            label="Solicitudes de materiales"
            value={data.solicitudesMaterialesPendientes}
            hint={data.solicitudesMaterialesPendientes > 0 ? "Pendientes de aprobación" : "Sin pendientes"}
            icon={Package}
            tone="violet"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Rentabilidad por proyecto</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Ingresos menos costos registrados</p>
              </div>
              <span className="hidden h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30 sm:flex">
                <TrendingUp className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              {data.rentabilidadProyectos.length === 0 ? (
                <EmptyState
                  icon={Building2}
                  title="Sin proyectos registrados"
                  description="Agrega un proyecto para ver su rentabilidad."
                  className="border-0 bg-transparent py-10"
                />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data.rentabilidadProyectos} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis
                      dataKey="nombre"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                      dy={8}
                    />
                    <YAxis
                      width={56}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(v) => fmtCompact(Number(v))}
                    />
                    <Tooltip
                      cursor={{ fill: "hsl(var(--muted) / 0.6)" }}
                      contentStyle={tooltipStyle}
                      formatter={(value: any) => [fmtMoney(Number(value)), "Rentabilidad"]}
                    />
                    <Bar dataKey="rentabilidad" radius={[6, 6, 0, 0]} maxBarSize={64} animationDuration={600}>
                      {data.rentabilidadProyectos.map((entry, index) => (
                        <Cell
                          key={`bar-${index}`}
                          fill={
                            Number(entry.rentabilidad) >= 0
                              ? BAR_COLORS[index % BAR_COLORS.length]
                              : "hsl(var(--destructive))"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Distribución de empleados</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Personal asignado por proyecto</p>
              </div>
              <span className="hidden h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-md shadow-violet-500/30 sm:flex">
                <Users className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              {data.distribucionEmpleados.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="Sin personal asignado"
                  description="Asigna empleados a un proyecto para ver la distribución."
                  className="border-0 bg-transparent py-10"
                />
              ) : (
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  <div className="relative w-full min-w-0 flex-1">
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="tabular font-display text-2xl font-bold leading-none text-foreground">
                        {data.distribucionEmpleados.reduce((sum, item) => sum + item.value, 0)}
                      </span>
                      <span className="mt-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">empleados</span>
                    </div>
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie
                          data={data.distribucionEmpleados}
                          cx="50%"
                          cy="50%"
                          innerRadius={58}
                          outerRadius={88}
                          paddingAngle={3}
                          dataKey="value"
                          strokeWidth={0}
                          animationDuration={600}
                        >
                          {data.distribucionEmpleados.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={tooltipStyle}
                          formatter={(value: any, name: any) => [`${value} empleados`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="w-full space-y-2 sm:w-40">
                    {data.distribucionEmpleados.map((entry, index) => (
                      <li key={entry.name} className="flex items-center justify-between gap-3 text-sm">
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ background: COLORS[index % COLORS.length] }}
                          />
                          <span className="truncate text-muted-foreground">{entry.name}</span>
                        </span>
                        <span className="tabular font-semibold text-foreground">{entry.value}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Flujo de caja · últimos 6 meses</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Comparativo de ingresos y costos por mes</p>
            </div>
            <span className="hidden h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/30 sm:flex">
              <DollarSign className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent>
            {data.flujoCaja.length === 0 ? (
              <EmptyState
                icon={DollarSign}
                title="Sin movimientos financieros"
                description="Registra ingresos y costos para ver la evolución del flujo de caja."
                className="border-0 bg-transparent py-10"
              />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data.flujoCaja} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fillIngresos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="fillCostos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis
                    dataKey="mes"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    dy={8}
                  />
                  <YAxis
                    width={56}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    tickFormatter={(v) => fmtCompact(Number(v))}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: any, name: any) => [fmtMoney(Number(value)), name === "ingresos" ? "Ingresos" : "Costos"]}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                    formatter={(value) => (value === "ingresos" ? "Ingresos" : "Costos")}
                  />
                  <Area
                    type="monotone"
                    dataKey="ingresos"
                    stroke="hsl(var(--chart-3))"
                    strokeWidth={2.5}
                    fill="url(#fillIngresos)"
                    dot={false}
                    activeDot={{ r: 4 }}
                    animationDuration={600}
                  />
                  <Area
                    type="monotone"
                    dataKey="costos"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2.5}
                    fill="url(#fillCostos)"
                    dot={false}
                    activeDot={{ r: 4 }}
                    animationDuration={600}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Solicitudes pendientes</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Últimas solicitudes esperando aprobación</p>
            </div>
            <span className="rounded-full bg-warning/10 px-2.5 py-1 text-xs font-semibold text-warning">
              {totalPendientes} pendientes
            </span>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <section>
              <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <DollarSign className="h-3.5 w-3.5" /> Solicitudes de dinero
              </h4>
              {data.ultimasSolicitudesDinero.length > 0 ? (
                <ul className="space-y-2.5">
                  {data.ultimasSolicitudesDinero.map((sol) => (
                    <li key={sol.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 p-3.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{sol.motivo}</p>
                        <p className="truncate text-xs text-muted-foreground">{sol.solicitante}</p>
                      </div>
                      <span className="tabular whitespace-nowrap text-sm font-bold text-warning">
                        {fmtMoney(Number(sol.monto))}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-4 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> Sin solicitudes de dinero pendientes.
                </div>
              )}
            </section>

            <section>
              <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Package className="h-3.5 w-3.5" /> Solicitudes de materiales
              </h4>
              {data.ultimasSolicitudesMateriales.length > 0 ? (
                <ul className="space-y-2.5">
                  {data.ultimasSolicitudesMateriales.map((sol) => (
                    <li key={sol.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 p-3.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{sol.item}</p>
                        <p className="truncate text-xs text-muted-foreground">{sol.solicitante}</p>
                      </div>
                      <span className="tabular whitespace-nowrap text-sm font-bold text-primary">
                        {sol.cantidad ?? "—"} uds
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-4 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> Sin solicitudes de materiales pendientes.
                </div>
              )}
            </section>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;