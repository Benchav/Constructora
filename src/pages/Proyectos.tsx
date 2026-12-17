import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { KpiCard } from '@/components/ui/kpi-card';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { Proyecto } from '@/data/models';
import apiClient from '@/lib/api';
import { toast } from 'sonner';
import { ArrowRight, Building2, HardHat, Layers, MapPin, Search, Wallet } from 'lucide-react';

const Proyectos = () => {
  const navigate = useNavigate();
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const fetchProyectos = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get<Proyecto[]>('/proyectos');
        setProyectos(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        toast.error('No se pudieron cargar los proyectos');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProyectos();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return proyectos;
    return proyectos.filter(
      (p) => (p.nombre || '').toLowerCase().includes(q) || (p.ubicacion || '').toLowerCase().includes(q),
    );
  }, [proyectos, query]);

  const enCurso = proyectos.filter((p) => p.estado === 'En Curso').length;
  const presupuestoTotal = proyectos.reduce((sum, p) => sum + (Number(p.presupuesto) || 0), 0);
  const presupuestoLabel =
    presupuestoTotal >= 1_000_000
      ? `$${(presupuestoTotal / 1_000_000).toFixed(1)}M`
      : `$${(presupuestoTotal / 1_000).toFixed(0)}K`;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          accent="blue"
          icon={Building2}
          eyebrow="Dirección"
          title="Todos los Proyectos"
          description="Gestión completa de los proyectos de la empresa."
        />

        {loading ? (
          <LoadingState label="Cargando proyectos…" variant="cards" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              <KpiCard label="Proyectos" value={proyectos.length} hint="Registrados" icon={Layers} tone="primary" />
              <KpiCard label="En curso" value={enCurso} hint="Actualmente en ejecución" icon={HardHat} tone="success" />
              <KpiCard className="col-span-2 lg:col-span-1" label="Presupuesto total" value={presupuestoLabel} hint="Cartera de proyectos" icon={Wallet} tone="violet" />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                <Input
                  placeholder="Buscar proyecto o ubicación…"
                  className="pl-10"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Buscar proyectos"
                />
              </div>
              <p className="text-[13px] text-muted-foreground">
                {filtered.length} de {proyectos.length} proyectos
              </p>
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon={Building2}
                title={proyectos.length === 0 ? 'Aún no hay proyectos registrados' : 'Sin resultados'}
                description={
                  proyectos.length === 0
                    ? 'Cuando se registren proyectos aparecerán aquí con su avance y presupuesto.'
                    : 'Prueba con otro nombre o ubicación.'
                }
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((proyecto) => (
                  <Card
                    key={proyecto.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/proyecto/${proyecto.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/proyecto/${proyecto.id}`);
                      }
                    }}
                    className="card-hover group cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <CardContent className="space-y-4 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                            <Building2 className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <h2 className="truncate font-display text-[15px] font-semibold tracking-[-0.01em] text-foreground transition-colors group-hover:text-cobalt">
                              {proyecto.nombre}
                            </h2>
                            <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                              <MapPin className="h-3.5 w-3.5 shrink-0" />
                              {proyecto.ubicacion}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={proyecto.estado === 'En Curso' ? "shrink-0 border-cobalt/25 bg-cobalt/10 text-cobalt" : "shrink-0 border-success/25 bg-success/10 text-success"}
                        >
                          {proyecto.estado}
                        </Badge>
                      </div>

                      <div>
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Avance de obra</span>
                          <span className="tabular font-medium text-foreground">{proyecto.avance}%</span>
                        </div>
                        <Progress value={proyecto.avance} />
                      </div>

                      <div className="flex items-end justify-between border-t border-border/70 pt-3">
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-[0.07em] text-muted-foreground">Presupuesto</p>
                          <p className="tabular mt-1 font-display text-[18px] font-semibold leading-none text-foreground">
                            ${(proyecto.presupuesto / 1_000_000).toFixed(1)}M
                          </p>
                        </div>
                        <span className="flex items-center gap-1 text-[12px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                          Ver detalle
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Proyectos;