import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { KpiCard } from '@/components/ui/kpi-card';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { useParams, useNavigate } from 'react-router-dom';
import { Proyecto, Finanza, InventarioItem, Empleado, Plano, SolicitudMaterial, SolicitudDinero } from '@/data/models';
import apiClient from '@/lib/api';
import { toast } from 'sonner';
import { MapPin, DollarSign, Users, Package, FileText, ArrowLeft, Building2, ClipboardList, Wallet } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from '@/components/ui/button';

const ProyectoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [proyecto, setProyecto] = useState<Proyecto | null>(null);
  const [finanzas, setFinanzas] = useState<Finanza[]>([]);
  const [inventario, setInventario] = useState<InventarioItem[]>([]);
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [solicitudesMateriales, setSolicitudesMateriales] = useState<SolicitudMaterial[]>([]);
  const [solicitudesDinero, setSolicitudesDinero] = useState<SolicitudDinero[]>([]);
  
  const [loading, setLoading] = useState(true);
  
  // Convertir el ID de la URL a número
  const proyectoIdNum = Number(id);

  useEffect(() => {
    if (!id || isNaN(proyectoIdNum)) {
      toast.error('ID de proyecto no válido');
      navigate('/proyectos');
      return;
    }

    const fetchProyectoDetalle = async () => {
      setLoading(true);
      try {
        // CORREGIDO: Cargar todos los datos desde sus endpoints reales en paralelo
        // Esto soluciona la "pantalla en blanco"
        const [
          proyectoRes,
          finanzasRes,
          inventarioRes,
          empleadosRes,
          planosRes,
          solMaterialesRes,
          solDineroRes
        ] = await Promise.all([
          apiClient.get<Proyecto>(`/proyectos/${id}`), // 1. Cargar el proyecto
          apiClient.get<Finanza[]>('/finanzas'), // 2. Cargar TODAS las finanzas
          apiClient.get<InventarioItem[]>('/inventario'), // 3. Cargar TODO el inventario
          apiClient.get<Empleado[]>('/empleados'), // 4. Cargar TODOS los empleados
          apiClient.get<Plano[]>('/planos'), // 5. Cargar TODOS los planos
          apiClient.get<SolicitudMaterial[]>('/solicitudesMateriales'), // 6. ...
          apiClient.get<SolicitudDinero[]>('/solicitudesDinero') // 7. ...
        ]);

        // Guardar el proyecto principal
        setProyecto(proyectoRes.data);
        
        // CORREGIDO: Filtrar los datos en el frontend
        setFinanzas(finanzasRes.data.filter(f => f.proyectoId === proyectoIdNum));
        setInventario(inventarioRes.data.filter(i => i.proyectoId === proyectoIdNum));
        setEmpleados(empleadosRes.data.filter(e => e.proyectoAsignadoId === proyectoIdNum));
        setPlanos(planosRes.data.filter(p => p.proyectoId === proyectoIdNum));
        setSolicitudesMateriales(solMaterialesRes.data.filter(s => s.proyectoId === proyectoIdNum));
        setSolicitudesDinero(solDineroRes.data.filter(s => s.proyectoId === proyectoIdNum));

      } catch (error) {
        toast.error('No se pudo cargar el detalle del proyecto');
        console.error(error);
        navigate('/proyectos');
      } finally {
        setLoading(false);
      }
    };
    fetchProyectoDetalle();
  }, [id, navigate, proyectoIdNum]); // Asegurarse de incluir las dependencias

  const backButton = (
    <Button variant="ghost" onClick={() => navigate('/proyectos')} className="-ml-2 h-10 gap-2 px-3 text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-4 w-4" />
      Volver a Proyectos
    </Button>
  );

  const estadoBadgeClass = (estado: string) =>
    estado === 'Pendiente'
      ? 'border-warning/30 bg-warning/10 text-warning'
      : estado === 'Aprobada'
        ? 'border-success/30 bg-success/10 text-success'
        : 'border-destructive/30 bg-destructive/10 text-destructive';

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {backButton}
          <div className="h-48 animate-pulse rounded-2xl border border-border/60 bg-card" />
          <LoadingState variant="cards" label="Cargando detalle del proyecto…" />
        </div>
      </DashboardLayout>
    );
  }

  if (!proyecto) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {backButton}
          <EmptyState
            icon={Building2}
            title="Proyecto no encontrado"
            description="El proyecto que buscas no existe o fue eliminado."
            action={<Button onClick={() => navigate('/proyectos')}>Ver todos los proyectos</Button>}
          />
        </div>
      </DashboardLayout>
    );
  }

  const totalIngresos = finanzas.filter(f => f.tipo === 'Ingreso').reduce((sum, f) => sum + f.monto, 0);
  const totalCostos = finanzas.filter(f => f.tipo === 'Costo').reduce((sum, f) => sum + f.monto, 0);
  const balance = totalIngresos - totalCostos;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {backButton}

        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
          <div className="relative bg-gradient-to-br from-primary via-[hsl(224_78%_36%)] to-[hsl(196_86%_42%)] px-6 py-6">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-brand-accent/30 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-cyan-300/25 blur-3xl" aria-hidden="true" />
            <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <Badge variant="outline" className="mb-2 border-white/25 bg-white/10 text-white backdrop-blur">
                  {proyecto.estado}
                </Badge>
                <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{proyecto.nombre}</h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-white/70">
                  <MapPin className="h-4 w-4" />
                  {proyecto.ubicacion}
                </p>
              </div>
              <div className="flex gap-3">
                <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Avance</p>
                  <p className="tabular font-display text-2xl font-bold text-white">{proyecto.avance}%</p>
                </div>
                <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Presupuesto</p>
                  <p className="tabular font-display text-2xl font-bold text-brand-accent">
                    ${(proyecto.presupuesto / 1000000).toFixed(1)}M
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Progreso de obra</span>
              <span className="tabular font-semibold text-foreground">{proyecto.avance}%</span>
            </div>
            <Progress value={proyecto.avance} className="h-2.5" />
          </div>
        </div>

        <Tabs defaultValue="resumen" className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-3 gap-1 p-1 lg:grid-cols-6">
            <TabsTrigger value="resumen" className="py-2">Resumen</TabsTrigger>
            <TabsTrigger value="finanzas" className="py-2">Finanzas</TabsTrigger>
            <TabsTrigger value="inventario" className="py-2">Inventario</TabsTrigger>
            <TabsTrigger value="rrhh" className="py-2">RRHH</TabsTrigger>
            <TabsTrigger value="planos" className="py-2">Planos</TabsTrigger>
            <TabsTrigger value="solicitudes" className="py-2">Solicitudes</TabsTrigger>
          </TabsList>

          <TabsContent value="resumen" className="mt-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <KpiCard
                label="Balance"
                value={`$${balance.toLocaleString()}`}
                hint="Ingresos menos costos"
                icon={DollarSign}
                tone={balance >= 0 ? "success" : "destructive"}
                valueClassName={balance >= 0 ? "text-success" : "text-destructive"}
              />
              <KpiCard label="Empleados" value={empleados.length} hint="Asignados al proyecto" icon={Users} tone="primary" />
              <KpiCard label="Items en stock" value={inventario.length} hint="Materiales registrados" icon={Package} tone="warning" />
            </div>
          </TabsContent>

          <TabsContent value="finanzas" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Movimientos financieros</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Ingresos y costos registrados para este proyecto</p>
              </CardHeader>
              <CardContent>
                {finanzas.length === 0 ? (
                  <EmptyState icon={Wallet} title="Sin movimientos" description="Aún no hay ingresos ni costos registrados para este proyecto." />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Descripción</TableHead>
                        <TableHead>Categoría</TableHead>
                        <TableHead className="text-right">Monto</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {finanzas.map((f) => (
                        <TableRow key={f.id}>
                          <TableCell className="whitespace-nowrap text-muted-foreground">{f.fecha}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={f.tipo === 'Ingreso' ? 'border-success/30 bg-success/10 text-success' : 'border-destructive/30 bg-destructive/10 text-destructive'}>
                              {f.tipo}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{f.descripcion}</TableCell>
                          <TableCell className="text-muted-foreground">{f.categoria || '-'}</TableCell>
                          <TableCell className={`tabular whitespace-nowrap text-right font-bold ${f.tipo === 'Ingreso' ? 'text-success' : 'text-destructive'}`}>
                            ${f.monto.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventario" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Inventario del proyecto</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Materiales disponibles en la obra</p>
              </CardHeader>
              <CardContent>
                {inventario.length === 0 ? (
                  <EmptyState icon={Package} title="Sin materiales" description="Este proyecto todavía no tiene items en inventario." />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Unidad</TableHead>
                        <TableHead className="text-right">Stock</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {inventario.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.item}</TableCell>
                          <TableCell className="text-muted-foreground">{item.unidad}</TableCell>
                          <TableCell className="tabular text-right font-bold">{item.stock}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rrhh" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Empleados asignados</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Personal que trabaja actualmente en la obra</p>
              </CardHeader>
              <CardContent>
                {empleados.length === 0 ? (
                  <EmptyState icon={Users} title="Sin personal asignado" description="Asigna empleados a este proyecto para verlos aquí." />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nombre</TableHead>
                        <TableHead>Puesto</TableHead>
                        <TableHead className="text-right">Salario</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {empleados.map((emp) => (
                        <TableRow key={emp.id}>
                          <TableCell className="font-medium">{emp.nombre}</TableCell>
                          <TableCell className="text-muted-foreground">{emp.puesto}</TableCell>
                          <TableCell className="tabular text-right">${emp.salario.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="planos" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Planos del proyecto</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Documentación técnica disponible</p>
              </CardHeader>
              <CardContent>
                {planos.length === 0 ? (
                  <EmptyState icon={FileText} title="Sin planos" description="Aún no se han cargado planos para este proyecto." />
                ) : (
                  <div className="space-y-3">
                    {planos.map((plano) => (
                      <div key={plano.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 p-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <FileText className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{plano.nombre}</p>
                            <p className="text-sm text-muted-foreground">{plano.categoria}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="shrink-0">{plano.fecha}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="solicitudes" className="mt-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Solicitudes de materiales</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Pedidos de material realizados por el equipo de obra</p>
              </CardHeader>
              <CardContent>
                {solicitudesMateriales.length === 0 ? (
                  <EmptyState icon={ClipboardList} title="Sin solicitudes de materiales" description="No hay pedidos de material registrados en este proyecto." />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Cantidad</TableHead>
                        <TableHead>Solicitante</TableHead>
                        <TableHead>Estado</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {solicitudesMateriales.map((sol) => (
                        <TableRow key={sol.id}>
                          <TableCell className="font-medium">{sol.item}</TableCell>
                          <TableCell className="tabular">{sol.cantidad}</TableCell>
                          <TableCell className="text-muted-foreground">{sol.solicitante}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={estadoBadgeClass(sol.estado)}>{sol.estado}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Solicitudes de dinero</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Fondos solicitados para la ejecución de la obra</p>
              </CardHeader>
              <CardContent>
                {solicitudesDinero.length === 0 ? (
                  <EmptyState icon={Wallet} title="Sin solicitudes de dinero" description="No hay solicitudes de fondos registradas en este proyecto." />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Motivo</TableHead>
                        <TableHead>Monto</TableHead>
                        <TableHead>Solicitante</TableHead>
                        <TableHead>Estado</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {solicitudesDinero.map((sol) => (
                        <TableRow key={sol.id}>
                          <TableCell className="font-medium">{sol.motivo}</TableCell>
                          <TableCell className="tabular">${sol.monto.toLocaleString()}</TableCell>
                          <TableCell className="text-muted-foreground">{sol.solicitante}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={estadoBadgeClass(sol.estado)}>{sol.estado}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default ProyectoDetalle;