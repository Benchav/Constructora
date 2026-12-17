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
          <div className="h-44 animate-pulse rounded-xl border border-border bg-card" />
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

        <Card className="overflow-hidden">
          <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <Badge variant="outline" className="border-cobalt/25 bg-cobalt/10 text-cobalt">
                {proyecto.estado || "Sin estado"}
              </Badge>
              <h1 className="mt-3 font-display text-[24px] font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
                {proyecto.nombre || "Proyecto sin nombre"}
              </h1>
              <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {proyecto.ubicacion || "Ubicación no especificada"}
              </p>
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
              <div className="bg-card px-5 py-3.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.07em] text-muted-foreground">Avance</p>
                <p className="tabular mt-1.5 font-display text-[22px] font-semibold leading-none text-foreground">{proyecto.avance ?? 0}%</p>
              </div>
              <div className="bg-card px-5 py-3.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.07em] text-muted-foreground">Estado</p>
                <p className="mt-1.5 truncate font-display text-[15px] font-semibold leading-tight text-foreground">{proyecto.estado || "—"}</p>
              </div>
            </div>
          </div>
          <div className="border-t border-border/70 px-5 py-4 sm:px-6">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Progreso de obra</span>
              <span className="tabular font-medium text-foreground">{proyecto.avance ?? 0}%</span>
            </div>
            <Progress value={proyecto.avance ?? 0} />
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          <KpiCard label="Personal asignado" value={empleados.length} hint="Empleados activos" icon={Users} tone="primary" />
          <KpiCard label="Items en inventario" value={inventario.length} hint="Tipos de materiales" icon={Package} tone="warning" />
          <KpiCard className="col-span-2 lg:col-span-1" label="Planos disponibles" value={planos.length} hint="Documentos técnicos" icon={FileText} tone="success" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Accesos rápidos</CardTitle>
            <p className="mt-1 text-[13px] text-muted-foreground">Las tareas más frecuentes de tu jornada en obra</p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Button
                variant="outline"
                className="group h-auto flex-col items-start gap-1.5 rounded-xl p-4 text-left hover:border-foreground/20 hover:bg-muted/40"
                onClick={() => navigate('/inventario')}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                  <Package className="h-5 w-5" />
                </span>
                <span className="mt-1 font-display text-[13px] font-semibold">Inventario</span>
                <span className="text-xs font-normal text-muted-foreground">Gestionar materiales</span>
              </Button>

              <Button
                variant="outline"
                className="group h-auto flex-col items-start gap-1.5 rounded-xl p-4 text-left hover:border-foreground/20 hover:bg-muted/40"
                onClick={() => navigate('/planos')}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                  <FileText className="h-5 w-5" />
                </span>
                <span className="mt-1 font-display text-[13px] font-semibold">Planos</span>
                <span className="text-xs font-normal text-muted-foreground">Ver documentación</span>
              </Button>

              <Button
                variant="outline"
                className="group h-auto flex-col items-start gap-1.5 rounded-xl p-4 text-left hover:border-foreground/20 hover:bg-muted/40"
                onClick={() => navigate('/reportes')}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                  <TrendingUp className="h-5 w-5" />
                </span>
                <span className="mt-1 font-display text-[13px] font-semibold">Reportes</span>
                <span className="text-xs font-normal text-muted-foreground">Registrar avances</span>
              </Button>

              <Button
                variant="outline"
                className="group h-auto flex-col items-start gap-1.5 rounded-xl p-4 text-left hover:border-foreground/20 hover:bg-muted/40"
                onClick={() => navigate('/solicitudes')}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                  <DollarSign className="h-5 w-5" />
                </span>
                <span className="mt-1 font-display text-[13px] font-semibold">Solicitudes</span>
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