// src/pages/Dashboard.tsx
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import apiClient from "@/lib/api";
import { toast } from "sonner";
import {
  Building2,
  Users,
  DollarSign,
  Package,
  RefreshCw,
  CheckCircle2,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";
import { Proyecto, Empleado, SolicitudDinero, SolicitudMaterial, Finanza } from "@/data/models";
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
} from "recharts";
import { useAuth } from "@/hooks/useAuth";

// Paleta sobria: tinta → cobalto → pizarra
const COLORS = ["hsl(var(--chart-2))", "hsl(var(--chart-1))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

const getMonthShort = (dateStr: string | Date): string => {
  try {
    const date = new Date(dateStr);
    return date.toLocaleString("es-ES", { month: "short" }).replace(".", "");
  } catch (e) {
    return "Unk";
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
  distribucionEmpleados: { name: string; value: number }[];
  flujoCaja: { mes: string; ingresos: number; costos: number }[];
}

const MetricCell = ({
  label,
  value,
  hint,
  hintClassName,
}: {
  label: string;
  value: string | number;
  hint: string;
  hintClassName?: string;
}) => (
  <div className="bg-card p-4 sm:p-5">
    <p className="min-h-[2.1em] text-[11px] font-medium uppercase leading-tight tracking-[0.07em] text-muted-foreground">{label}</p>
    <p className="tabular mt-2 font-display text-[26px] font-semibold leading-none tracking-[-0.02em] text-foreground sm:text-[30px]">
      {value}
    </p>
    <p className={`mt-2 text-xs leading-snug ${hintClassName ?? "text-muted-foreground"}`}>{hint}</p>
  </div>
);

const Dashboard = () => {
  const { user, loading: authLoading, canAccess } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const safeGetData = <T,>(r: PromiseSettledResult<any>): T => {
    if (r && (r as PromiseFulfilledResult<any>).status === "fulfilled") {
      const fulfilled = r as PromiseFulfilledResult<any>;
      return (fulfilled.value?.data ?? []) as T;
    }
    return ([] as unknown) as T;
  };

  const canViewDashboard = (() => {
    if (!user) return false;
    const userRole = (user.rol || "").toString().toLowerCase();
    if (userRole.includes("ceo") || userRole.includes("gerente general")) return true;
    const módulosClave = ["proyectos", "reportes", "finanzas"];
    return módulosClave.some((m) => canAccess(m));
  })();

  useEffect(() => {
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
          apiClient.get<Proyecto[]>("/proyectos"),
          apiClient.get<Empleado[]>("/empleados"),
          apiClient.get<SolicitudDinero[]>("/solicitudesDinero"),
          apiClient.get<SolicitudMaterial[]>("/solicitudesMateriales"),
          apiClient.get<Finanza[]>("/finanzas"),
        ];

        const results = await Promise.allSettled(promises);

        const endpoints = ["/proyectos", "/empleados", "/solicitudesDinero", "/solicitudesMateriales", "/finanzas"];
        results.forEach((r, idx) => {
          if (r.status === "rejected") {
            const reason = (r as PromiseRejectedResult).reason;
            const status = reason?.response?.status;
            if (status === 403) {
              toast.error(`Sin permiso para ${endpoints[idx]}. Algunos datos pueden faltar.`);
            } else {
              console.error(`Error cargando ${endpoints[idx]}:`, reason);
            }
          }
        });

        const proyectosData = safeGetData<Proyecto[]>(results[0]);
        const empleadosData = safeGetData<Empleado[]>(results[1]);
        const solDineroData = safeGetData<SolicitudDinero[]>(results[2]);
        const solMaterialesData = safeGetData<SolicitudMaterial[]>(results[3]);
        const finanzasData = safeGetData<Finanza[]>(results[4]);

        const rentabilidadProyectos = (proyectosData || []).map((proyecto) => {
          const ingresos = (finanzasData || [])
            .filter((f) => Number(f.proyectoId) === Number(proyecto.id) && String(f.tipo) === "Ingreso")
            .reduce((sum, f) => sum + (Number(f.monto) || 0), 0);
          const costos = (finanzasData || [])
            .filter((f) => Number(f.proyectoId) === Number(proyecto.id) && String(f.tipo) === "Costo")
            .reduce((sum, f) => sum + (Number(f.monto) || 0), 0);
          return {
            nombre: proyecto?.nombre ? String(proyecto.nombre).split(" ")[0] : "—",
            rentabilidad: ingresos - costos,
          };
        });

        const distribucionEmpleados = (proyectosData || [])
          .map((proyecto) => ({
            name: proyecto?.nombre ? String(proyecto.nombre).split(" ")[0] : "—",
            value: (empleadosData || []).filter((e) => Number(e.proyectoAsignadoId) === Number(proyecto.id)).length,
          }))
          .filter((d) => d.value > 0);

        const flujoCajaMap = new Map<string, { mes: string; ingresos: number; costos: number; yearMonth: string }>();

        (finanzasData || []).forEach((f) => {
          if (!f.fecha || !f.monto || !f.tipo) return;
          try {
            const date = new Date(f.fecha);
            const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
            const mes = getMonthShort(date);

            if (!flujoCajaMap.has(yearMonth)) {
              flujoCajaMap.set(yearMonth, {
                mes: mes.charAt(0).toUpperCase() + mes.slice(1),
                ingresos: 0,
                costos: 0,
                yearMonth,
              });
            }

            const entry = flujoCajaMap.get(yearMonth)!;
            if (String(f.tipo) === "Ingreso") {
              entry.ingresos += Number(f.monto) || 0;
            } else if (String(f.tipo) === "Costo") {
              entry.costos += Number(f.monto) || 0;
            }
          } catch (e) {
            console.warn("Fecha inválida en finanzas:", f.fecha);
          }
        });

        const flujoCaja = Array.from(flujoCajaMap.values())
          .sort((a, b) => a.yearMonth.localeCompare(b.yearMonth))
          .slice(-6);

        const dashboardData: DashboardData = {
          proyectosActivos: (proyectosData || []).filter((p) => p?.estado === "En Curso").length,
          totalEmpleados: (empleadosData || []).length,
          solicitudesDineroPendientes: (solDineroData || []).filter((s) => s?.estado === "Pendiente").length,
          solicitudesMaterialesPendientes: (solMaterialesData || []).filter((s) => s?.estado === "Pendiente").length,
          rentabilidadProyectos,
          ultimasSolicitudesDinero: (solDineroData || []).filter((s) => s?.estado === "Pendiente").slice(0, 3),
          ultimasSolicitudesMateriales: (solMaterialesData || []).filter((s) => s?.estado === "Pendiente").slice(0, 3),
          distribucionEmpleados,
          flujoCaja,
        };

        setData(dashboardData);
        setLastUpdated(new Date());
      } catch (err) {
        console.error("Error general cargando dashboard:", err);
        toast.error("No se pudo cargar el resumen del dashboard");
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
    const sign = value < 0 ? "-" : "";
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(0)}K`;
    return `${sign}$${abs}`;
  };

  const tooltipStyle = {
    borderRadius: 10,
    border: "1px solid hsl(var(--border))",
    background: "hsl(var(--card))",
    boxShadow: "0 12px 32px -12px hsl(224 24% 10% / 0.18)",
    fontSize: 12,
    padding: "8px 10px",
  } as const;

  const today = new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const updatedLabel = lastUpdated
    ? `Actualizado a las ${lastUpdated.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`
    : null;

  const header = (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-[0.09em] text-muted-foreground">{today}</p>
        <h1 className="mt-1.5 font-display text-[22px] font-semibold tracking-[-0.02em] text-foreground sm:text-[26px]">
          Hola, {user?.nombre || user?.username || "equipo"}
        </h1>
        <p className="mt-1 text-[13px] text-muted-foreground">Resumen operativo y financiero de tus proyectos.</p>
      </div>
      <div className="flex items-center gap-3 self-start sm:self-auto">
        {updatedLabel && <span className="hidden text-[11px] text-muted-foreground sm:inline">{updatedLabel}</span>}
        <Button
          variant="outline"
          className="h-10 gap-2"
          onClick={() => setReloadKey((k) => k + 1)}
          disabled={loading}
        >
          <RefreshCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          Actualizar
        </Button>
      </div>
    </div>
  );

  if (!canViewDashboard && !authLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {header}
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-destructive/25 bg-destructive/[0.06] text-destructive">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-medium">Acceso restringido</p>
                <p className="mt-1 max-w-md text-[13px] text-muted-foreground">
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
            <div className="h-80 animate-pulse rounded-xl border border-border bg-card" />
            <div className="h-80 animate-pulse rounded-xl border border-border bg-card" />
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
  const totalEmpleadosDist = data.distribucionEmpleados.reduce((sum, item) => sum + item.value, 0);
  // Porcentajes con método de mayores restos: siempre suman 100 %
  const porcentajes = (() => {
    if (!totalEmpleadosDist) return data.distribucionEmpleados.map(() => 0);
    const exactos = data.distribucionEmpleados.map((item) => (item.value / totalEmpleadosDist) * 100);
    const bases = exactos.map((v) => Math.floor(v));
    let resto = 100 - bases.reduce((a, b) => a + b, 0);
    const orden = exactos
      .map((v, i) => ({ i, frac: v - Math.floor(v) }))
      .sort((a, b) => b.frac - a.frac);
    for (const { i } of orden) {
      if (resto <= 0) break;
      bases[i] += 1;
      resto -= 1;
    }
    return bases;
  })();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {header}

        {/* Metric strip */}
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border shadow-card lg:grid-cols-4">
          <MetricCell label="Proyectos activos" value={data.proyectosActivos} hint="En ejecución" />
          <MetricCell label="Empleados totales" value={data.totalEmpleados} hint="Activos en proyectos" />
          <MetricCell
            label="Solicitudes de dinero"
            value={data.solicitudesDineroPendientes}
            hint={data.solicitudesDineroPendientes > 0 ? "Pendientes de aprobación" : "Sin pendientes"}
            hintClassName={data.solicitudesDineroPendientes > 0 ? "text-warning font-medium" : undefined}
          />
          <MetricCell
            label="Solicitudes de materiales"
            value={data.solicitudesMaterialesPendientes}
            hint={data.solicitudesMaterialesPendientes > 0 ? "Pendientes de aprobación" : "Sin pendientes"}
            hintClassName={data.solicitudesMaterialesPendientes > 0 ? "text-warning font-medium" : undefined}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Rentabilidad por proyecto</CardTitle>
              <p className="text-[13px] text-muted-foreground">Ingresos menos costos registrados</p>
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
                    <CartesianGrid strokeDasharray="4 4" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis
                      dataKey="nombre"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                      dy={8}
                    />
                    <YAxis
                      width={56}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                      tickFormatter={(v) => fmtCompact(Number(v))}
                    />
                    <Tooltip
                      cursor={{ fill: "hsl(var(--muted))" }}
                      contentStyle={tooltipStyle}
                      formatter={(value: any) => [fmtMoney(Number(value)), "Rentabilidad"]}
                    />
                    <Bar dataKey="rentabilidad" radius={[4, 4, 0, 0]} maxBarSize={44} animationDuration={600}>
                      {data.rentabilidadProyectos.map((entry, index) => (
                        <Cell
                          key={`bar-${index}`}
                          fill={
                            Number(entry.rentabilidad) >= 0
                              ? "hsl(var(--cobalt))"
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
            <CardHeader>
              <CardTitle>Distribución de empleados</CardTitle>
              <p className="text-[13px] text-muted-foreground">Personal asignado por proyecto</p>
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
                <div className="flex flex-col items-center gap-5 sm:flex-row">
                  <div className="relative w-full min-w-0 flex-1">
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="tabular font-display text-[26px] font-semibold leading-none tracking-[-0.02em] text-foreground">
                        {totalEmpleadosDist}
                      </span>
                      <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.07em] text-muted-foreground">
                        empleados
                      </span>
                    </div>
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie
                          data={data.distribucionEmpleados}
                          cx="50%"
                          cy="50%"
                          innerRadius={64}
                          outerRadius={88}
                          paddingAngle={2}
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
                  <ul className="w-full space-y-3 sm:w-44">
                    {data.distribucionEmpleados.map((entry, index) => (
                      <li key={entry.name} className="flex items-center justify-between gap-3 text-[13px]">
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ background: COLORS[index % COLORS.length] }}
                          />
                          <span className="truncate text-muted-foreground">{entry.name}</span>
                        </span>
                        <span className="tabular font-medium text-foreground">
                          {entry.value}
                          <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">
                            {porcentajes[index] ?? 0}%
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Flujo de caja · últimos 6 meses</CardTitle>
            <p className="text-[13px] text-muted-foreground">Comparativo de ingresos y costos por mes</p>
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
                      <stop offset="0%" stopColor="hsl(var(--chart-2))" stopOpacity={0.16} />
                      <stop offset="100%" stopColor="hsl(var(--chart-2))" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="fillCostos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--chart-3))" stopOpacity={0.12} />
                      <stop offset="100%" stopColor="hsl(var(--chart-3))" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis
                    dataKey="mes"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    dy={8}
                  />
                  <YAxis
                    width={56}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    tickFormatter={(v) => fmtCompact(Number(v))}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: any, name: any) => [fmtMoney(Number(value)), name === "ingresos" ? "Ingresos" : "Costos"]}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 12, paddingTop: 10 }}
                    formatter={(value) => (value === "ingresos" ? "Ingresos" : "Costos")}
                  />
                  <Area
                    type="monotone"
                    dataKey="ingresos"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={1.75}
                    fill="url(#fillIngresos)"
                    dot={false}
                    activeDot={{ r: 3.5, strokeWidth: 0 }}
                    animationDuration={600}
                  />
                  <Area
                    type="monotone"
                    dataKey="costos"
                    stroke="hsl(var(--chart-3))"
                    strokeWidth={1.75}
                    fill="url(#fillCostos)"
                    dot={false}
                    activeDot={{ r: 3.5, strokeWidth: 0 }}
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
              <p className="text-[13px] text-muted-foreground">Últimas solicitudes esperando aprobación</p>
            </div>
            <span className="tabular rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {totalPendientes} pendientes
            </span>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <section>
              <h4 className="mb-2.5 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.07em] text-muted-foreground">
                <DollarSign className="h-3.5 w-3.5" /> Solicitudes de dinero
              </h4>
              {data.ultimasSolicitudesDinero.length > 0 ? (
                <ul className="divide-y divide-border/70 rounded-lg border border-border bg-card">
                  {data.ultimasSolicitudesDinero.map((sol) => (
                    <li key={sol.id} className="flex items-center justify-between gap-3 px-3.5 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-foreground">{sol.motivo}</p>
                        <p className="truncate text-xs text-muted-foreground">{sol.solicitante}</p>
                      </div>
                      <span className="tabular whitespace-nowrap text-[13px] font-medium text-foreground">
                        {fmtMoney(Number(sol.monto))}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-border bg-muted/20 px-3.5 py-3 text-[13px] text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> Sin solicitudes de dinero pendientes.
                </div>
              )}
            </section>

            <section>
              <h4 className="mb-2.5 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.07em] text-muted-foreground">
                <Package className="h-3.5 w-3.5" /> Solicitudes de materiales
              </h4>
              {data.ultimasSolicitudesMateriales.length > 0 ? (
                <ul className="divide-y divide-border/70 rounded-lg border border-border bg-card">
                  {data.ultimasSolicitudesMateriales.map((sol) => (
                    <li key={sol.id} className="flex items-center justify-between gap-3 px-3.5 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-foreground">{sol.item}</p>
                        <p className="truncate text-xs text-muted-foreground">{sol.solicitante}</p>
                      </div>
                      <span className="tabular whitespace-nowrap text-[13px] font-medium text-foreground">
                        {sol.cantidad ?? "—"} uds
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-border bg-muted/20 px-3.5 py-3 text-[13px] text-muted-foreground">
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