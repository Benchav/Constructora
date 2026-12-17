import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { KpiCard } from '@/components/ui/kpi-card';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { useAuth } from '@/hooks/useAuth';
import { Proyecto, InventarioItem, Empleado, Plano } from '@/data/models';
import apiClient from '@/lib/api';
import { toast } from 'sonner';
import { MapPin, Users, Package, FileText, TrendingUp, DollarSign, HardHat, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const MiProyecto = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [proyecto, setProyecto] = useState<Proyecto | null>(null);
  const [inventario, setInventario] = useState<InventarioItem[]>([]);
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMiProyecto = async () => {
      const proyectoId = user?.proyectoAsignadoId;

      if (!proyectoId) {
        setProyecto(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [proyectoRes, inventarioRes, empleadosRes, planosRes] = await Promise.allSettled([
          apiClient.get<Proyecto>(`/proyectos/${proyectoId}`),
          apiClient.get<InventarioItem[]>('/inventario'),
          apiClient.get<Empleado[]>('/empleados'),
          apiClient.get<Plano[]>('/planos'),
        ]);

        // Proyecto principal
        if (proyectoRes.status === "fulfilled" && proyectoRes.value.data) {
          setProyecto(proyectoRes.value.data);
        } else {
          toast.warning("No se pudo cargar la información del proyecto.");
          setProyecto(null);
        }

        // Inventario filtrado
        if (inventarioRes.status === "fulfilled" && Array.isArray(inventarioRes.value.data)) {
          setInventario(inventarioRes.value.data.filter(i => i.proyectoId === proyectoId));
        } else {
          setInventario([]);
        }

        // Empleados filtrados
        if (empleadosRes.status === "fulfilled" && Array.isArray(empleadosRes.value.data)) {
          setEmpleados(empleadosRes.value.data.filter(e => e.proyectoAsignadoId === proyectoId));
        } else {
          setEmpleados([]);
        }

        // Planos filtrados
        if (planosRes.status === "fulfilled" && Array.isArray(planosRes.value.data)) {
          setPlanos(planosRes.value.data.filter(p => p.proyectoId === proyectoId));
        } else {
          setPlanos([]);
        }

        // Si todo falló
        if (
          proyectoRes.status === "rejected" &&
          inventarioRes.status === "rejected" &&
          empleadosRes.status === "rejected" &&
          planosRes.status === "rejected"
        ) {
          throw new Error("No se pudieron obtener los datos del proyecto.");
        }

      } catch (err) {
        console.error("❌ Error al cargar datos del proyecto:", err);
        toast.error("Error al cargar la información del proyecto.");
        setError("Error al cargar datos");
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchMiProyecto();
  }, [user]);

  const backHeader = (
    <PageHeader
      accent="cyan"
      icon={HardHat}
      eyebrow="Operación de obra"
      title="Mi Proyecto"
      description="Resumen operativo de la obra que tienes asignada."
    />
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {backHeader}
          <div className="h-44 animate-pulse rounded-2xl border border-border/60 bg-card" />
          <LoadingState variant="cards" label="Cargando datos de Mi Proyecto…" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {backHeader}
          <EmptyState
            icon={HardHat}
            title="Ocurrió un error"
            description={error}
            action={<Button onClick={() => window.location.reload()}>Reintentar</Button>}
          />
        </div>
      </DashboardLayout>
    );
  }

  if (!proyecto) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {backHeader}
          <EmptyState
            icon={HardHat}
            title="No tienes un proyecto asignado"
            description="Contacta al administrador para que te asigne una obra."
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {backHeader}

        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
          <div className="relative bg-gradient-to-br from-primary via-[hsl(224_78%_36%)] to-[hsl(196_86%_42%)] px-6 py-6">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-brand-accent/30 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-cyan-300/25 blur-3xl" aria-hidden="true" />
            <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <Badge variant="outline" className="mb-2 border-white/25 bg-white/10 text-white backdrop-blur">
                  {proyecto.estado || "Sin estado"}
                </Badge>
                <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {proyecto.nombre || "Proyecto sin nombre"}
                </h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-white/70">
                  <MapPin className="h-4 w-4" />
                  {proyecto.ubicacion || "Ubicación no especificada"}
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Avance</p>
                <p className="tabular font-display text-2xl font-bold text-brand-accent">{proyecto.avance ?? 0}%</p>
              </div>
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Progreso de obra</span>
              <span className="tabular font-semibold text-foreground">{proyecto.avance ?? 0}%</span>
            </div>
            <Progress value={proyecto.avance ?? 0} className="h-2.5" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          <KpiCard label="Personal asignado" value={empleados.length} hint="Empleados activos" icon={Users} tone="primary" />
          <KpiCard label="Items en inventario" value={inventario.length} hint="Tipos de materiales" icon={Package} tone="warning" />
          <KpiCard className="col-span-2 lg:col-span-1" label="Planos disponibles" value={planos.length} hint="Documentos técnicos" icon={FileText} tone="success" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Accesos rápidos</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Las tareas más frecuentes de tu jornada en obra</p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Button
                variant="outline"
                className="group h-auto flex-col items-start gap-1.5 rounded-2xl p-5 text-left hover:border-primary/40 hover:bg-primary/[0.04]"
                onClick={() => navigate('/inventario')}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10 text-warning">
                  <Package className="h-5 w-5" />
                </span>
                <span className="mt-1 font-display text-sm font-semibold">Inventario</span>
                <span className="text-xs font-normal text-muted-foreground">Gestionar materiales</span>
              </Button>

              <Button
                variant="outline"
                className="group h-auto flex-col items-start gap-1.5 rounded-2xl p-5 text-left hover:border-primary/40 hover:bg-primary/[0.04]"
                onClick={() => navigate('/planos')}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </span>
                <span className="mt-1 font-display text-sm font-semibold">Planos</span>
                <span className="text-xs font-normal text-muted-foreground">Ver documentación</span>
              </Button>

              <Button
                variant="outline"
                className="group h-auto flex-col items-start gap-1.5 rounded-2xl p-5 text-left hover:border-primary/40 hover:bg-primary/[0.04]"
                onClick={() => navigate('/reportes')}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10 text-success">
                  <TrendingUp className="h-5 w-5" />
                </span>
                <span className="mt-1 font-display text-sm font-semibold">Reportes</span>
                <span className="text-xs font-normal text-muted-foreground">Registrar avances</span>
              </Button>

              <Button
                variant="outline"
                className="group h-auto flex-col items-start gap-1.5 rounded-2xl p-5 text-left hover:border-primary/40 hover:bg-primary/[0.04]"
                onClick={() => navigate('/solicitudes')}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-chart-4/10 text-chart-4">
                  <DollarSign className="h-5 w-5" />
                </span>
                <span className="mt-1 font-display text-sm font-semibold">Solicitudes</span>
                <span className="text-xs font-normal text-muted-foreground">Pedir material o dinero</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default MiProyecto;