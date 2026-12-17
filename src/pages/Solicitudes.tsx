import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { KpiCard } from '@/components/ui/kpi-card';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SolicitudMaterial, SolicitudDinero, Proyecto } from '@/data/models'; // Importar modelos
import apiClient from '@/lib/api'; // Importar API Client
import { CheckCircle, XCircle, Clock, Package, DollarSign, FileStack } from 'lucide-react';
import { toast } from 'sonner';

// Definir los tipos de estado explícitamente
type SolicitudEstado = "Pendiente" | "Aprobada" | "Rechazada";

const Solicitudes = () => {
  // --- Estados de Datos (API) ---
  const [solicitudesMateriales, setSolicitudesMateriales] = useState<SolicitudMaterial[]>([]);
  const [solicitudesDinero, setSolicitudesDinero] = useState<SolicitudDinero[]>([]);
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Carga de Datos (API) ---
  useEffect(() => {
    const fetchSolicitudes = async () => {
      setLoading(true);
      try {
        const [resMateriales, resDinero, resProyectos] = await Promise.all([
          apiClient.get<SolicitudMaterial[]>('/solicitudesMateriales'),
          apiClient.get<SolicitudDinero[]>('/solicitudesDinero'),
          apiClient.get<Proyecto[]>('/proyectos')
        ]);
        
        setSolicitudesMateriales(Array.isArray(resMateriales.data) ? resMateriales.data : []);
        setSolicitudesDinero(Array.isArray(resDinero.data) ? resDinero.data : []);
        setProyectos(Array.isArray(resProyectos.data) ? resProyectos.data : []);

      } catch (error) {
        toast.error('No se pudieron cargar las solicitudes');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchSolicitudes();
  }, []);

  // --- Helper de Proyecto (usa estado 'proyectos') ---
  const getProjectName = (proyectoId: number) => {
    const proyecto = proyectos.find(p => p.id === proyectoId);
    return proyecto ? proyecto.nombre : `ID: ${proyectoId}`;
  };

  // --- Lógica de Aprobación (API) ---
  const handleUpdateMaterial = async (id: string | number, nuevoEstado: SolicitudEstado) => {
    // 1. Encontrar la solicitud original (comparando como string para evitar problemas de tipo)
    const solicitudOriginal = solicitudesMateriales.find(s => String(s.id) === String(id));
    if (!solicitudOriginal) {
      toast.error("No se encontró la solicitud para actualizar.");
      return;
    }

    // 2. Crear el payload completo
    const payload: SolicitudMaterial = { ...solicitudOriginal, estado: nuevoEstado };

    try {
      // 3. Usar apiClient.put con el payload completo
      const res = await apiClient.put<SolicitudMaterial>(`/solicitudesMateriales/${id}`, payload);
      
      setSolicitudesMateriales(prev => 
        prev.map(s => (String(s.id) === String(id) ? res.data : s))
      );
      toast.success(`Solicitud de material ${nuevoEstado.toLowerCase()}`);
    } catch (error) {
      toast.error('Error al actualizar la solicitud de material');
      console.error(error);
    }
  };

  const handleUpdateDinero = async (id: string | number, nuevoEstado: SolicitudEstado) => {
    // 1. Encontrar la solicitud original (comparando como string para evitar problemas de tipo)
    const solicitudOriginal = solicitudesDinero.find(s => String(s.id) === String(id));
    if (!solicitudOriginal) {
      toast.error("No se encontró la solicitud para actualizar.");
      return;
    }

    // 2. Crear el payload completo
    const payload: SolicitudDinero = { ...solicitudOriginal, estado: nuevoEstado };
    
    try {
      // 3. Usar apiClient.put con el payload completo
      const res = await apiClient.put<SolicitudDinero>(`/solicitudesDinero/${id}`, payload);

      setSolicitudesDinero(prev => 
        prev.map(s => (String(s.id) === String(id) ? res.data : s))
      );
      toast.success(`Solicitud de dinero ${nuevoEstado.toLowerCase()}`);
    } catch (error) {
      toast.error('Error al actualizar la solicitud de dinero');
      console.error(error);
    }
  };

  // --- KPIs (calculados desde el estado) ---
  const materialesPendientes = solicitudesMateriales.filter(s => s.estado === 'Pendiente').length;
  const dineroPendiente = solicitudesDinero.filter(s => s.estado === 'Pendiente').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          accent="amber"
          icon={FileStack}
          eyebrow="Comercial"
          title="Gestión de Solicitudes"
          description="Aprueba o rechaza solicitudes de materiales y dinero."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <KpiCard label="Materiales pendientes" value={materialesPendientes} hint="Esperando aprobación" icon={Package} tone="cyan" valueClassName={materialesPendientes > 0 ? "text-warning" : undefined} />
          <KpiCard label="Dinero pendiente" value={dineroPendiente} hint="Esperando aprobación" icon={DollarSign} tone="warning" valueClassName={dineroPendiente > 0 ? "text-warning" : undefined} />
        </div>

        {loading ? (
          <LoadingState variant="table" label="Cargando solicitudes…" />
        ) : (
          <Tabs defaultValue="materiales">
            <TabsList className="grid h-11 w-full grid-cols-2">
              <TabsTrigger value="materiales" className="gap-2">
                <Package className="h-4 w-4" />
                Materiales
                {materialesPendientes > 0 && (
                  <Badge variant="outline" className="ml-1 border-warning/30 bg-warning/10 text-warning">{materialesPendientes}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="dinero" className="gap-2">
                <DollarSign className="h-4 w-4" />
                Dinero
                {dineroPendiente > 0 && (
                  <Badge variant="outline" className="ml-1 border-warning/30 bg-warning/10 text-warning">{dineroPendiente}</Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Pestaña de Materiales */}
            <TabsContent value="materiales" className="mt-4">
              <Card>
                <CardHeader className="flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle>Solicitudes de materiales</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">{solicitudesMateriales.length} solicitudes registradas</p>
                  </div>
                </CardHeader>
                <CardContent>
                  {solicitudesMateriales.length === 0 ? (
                    <EmptyState icon={Package} title="Sin solicitudes de materiales" description="No hay pedidos de material registrados por las obras." />
                  ) : (
                  <>
                  <div className="space-y-3 md:hidden">
                    {solicitudesMateriales.map((solicitud) => (
                      <div key={solicitud.id} className="rounded-2xl border border-border/70 bg-card p-4 shadow-card">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">{solicitud.item}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {getProjectName(solicitud.proyectoId)} · {solicitud.fecha ? new Date(solicitud.fecha).toLocaleDateString('es-ES') : "-"}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className={
                              solicitud.estado === 'Pendiente'
                                ? 'shrink-0 border-warning/30 bg-warning/10 text-warning'
                                : solicitud.estado === 'Aprobada'
                                  ? 'shrink-0 border-success/30 bg-success/10 text-success'
                                  : 'shrink-0 border-destructive/30 bg-destructive/10 text-destructive'
                            }
                          >
                            {solicitud.estado}
                          </Badge>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3 text-sm">
                          <span className="text-muted-foreground">
                            Cantidad: <span className="tabular font-bold text-foreground">{solicitud.cantidad}</span>
                          </span>
                          <span className="truncate text-xs text-muted-foreground">{solicitud.solicitante}</span>
                        </div>
                        {solicitud.estado === 'Pendiente' && (
                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-11 gap-1 text-success hover:border-success/40 hover:bg-success/10 hover:text-success"
                              onClick={() => handleUpdateMaterial(solicitud.id, 'Aprobada')}
                            >
                              <CheckCircle className="h-4 w-4" /> Aprobar
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-11 gap-1 text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => handleUpdateMaterial(solicitud.id, 'Rechazada')}
                            >
                              <XCircle className="h-4 w-4" /> Rechazar
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="hidden overflow-x-auto md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Proyecto</TableHead>
                          <TableHead>Item</TableHead>
                          <TableHead>Cantidad</TableHead>
                          <TableHead>Solicitante</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {solicitudesMateriales.map((solicitud) => (
                          <TableRow key={solicitud.id}>
                            <TableCell>{solicitud.fecha ? new Date(solicitud.fecha).toLocaleDateString('es-ES') : '-'}</TableCell>
                            <TableCell>
                              {getProjectName(solicitud.proyectoId)}
                            </TableCell>
                            <TableCell className="font-medium">{solicitud.item}</TableCell>
                            <TableCell className="font-bold">{solicitud.cantidad}</TableCell>
                            <TableCell>{solicitud.solicitante}</TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={
                                  solicitud.estado === 'Pendiente'
                                    ? 'border-warning/30 bg-warning/10 text-warning'
                                    : solicitud.estado === 'Aprobada'
                                      ? 'border-success/30 bg-success/10 text-success'
                                      : 'border-destructive/30 bg-destructive/10 text-destructive'
                                }
                              >
                                {solicitud.estado === 'Pendiente' && <Clock className="h-3 w-3" />}
                                {solicitud.estado === 'Aprobada' && <CheckCircle className="h-3 w-3" />}
                                {solicitud.estado === 'Rechazada' && <XCircle className="h-3 w-3" />}
                                {solicitud.estado}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {solicitud.estado === 'Pendiente' && (
                                <div className="flex justify-end gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1 text-success hover:border-success/40 hover:bg-success/10 hover:text-success"
                                    onClick={() => handleUpdateMaterial(solicitud.id, 'Aprobada')}
                                  >
                                    <CheckCircle className="h-3 w-3" />
                                    Aprobar
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1 text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                                    onClick={() => handleUpdateMaterial(solicitud.id, 'Rechazada')}
                                  >
                                    <XCircle className="h-3 w-3" />
                                    Rechazar
                                  </Button>
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Pestaña de Dinero */}
            <TabsContent value="dinero" className="mt-4">
              <Card>
                <CardHeader className="flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle>Solicitudes de dinero</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">{solicitudesDinero.length} solicitudes registradas</p>
                  </div>
                </CardHeader>
                <CardContent>
                  {solicitudesDinero.length === 0 ? (
                    <EmptyState icon={DollarSign} title="Sin solicitudes de dinero" description="No hay solicitudes de fondos registradas por las obras." />
                  ) : (
                  <>
                  <div className="space-y-3 md:hidden">
                    {solicitudesDinero.map((solicitud) => (
                      <div key={solicitud.id} className="rounded-2xl border border-border/70 bg-card p-4 shadow-card">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">{solicitud.motivo}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {getProjectName(solicitud.proyectoId)} · {solicitud.fecha ? new Date(solicitud.fecha).toLocaleDateString('es-ES') : "-"}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className={
                              solicitud.estado === 'Pendiente'
                                ? 'shrink-0 border-warning/30 bg-warning/10 text-warning'
                                : solicitud.estado === 'Aprobada'
                                  ? 'shrink-0 border-success/30 bg-success/10 text-success'
                                  : 'shrink-0 border-destructive/30 bg-destructive/10 text-destructive'
                            }
                          >
                            {solicitud.estado}
                          </Badge>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
                          <span className="tabular font-display text-lg font-bold text-foreground">
                            ${(Number(solicitud.monto) || 0).toLocaleString()}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">{solicitud.solicitante}</span>
                        </div>
                        {solicitud.estado === 'Pendiente' && (
                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-11 gap-1 text-success hover:border-success/40 hover:bg-success/10 hover:text-success"
                              onClick={() => handleUpdateDinero(solicitud.id, 'Aprobada')}
                            >
                              <CheckCircle className="h-4 w-4" /> Aprobar
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-11 gap-1 text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => handleUpdateDinero(solicitud.id, 'Rechazada')}
                            >
                              <XCircle className="h-4 w-4" /> Rechazar
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="hidden overflow-x-auto md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Proyecto</TableHead>
                          <TableHead>Motivo</TableHead>
                          <TableHead>Monto</TableHead>
                          <TableHead>Solicitante</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {solicitudesDinero.map((solicitud) => (
                          <TableRow key={solicitud.id}>
                            <TableCell>{solicitud.fecha ? new Date(solicitud.fecha).toLocaleDateString('es-ES') : '-'}</TableCell>
                            <TableCell>
                              {getProjectName(solicitud.proyectoId)}
                            </TableCell>
                            <TableCell className="font-medium">{solicitud.motivo}</TableCell>
                            <TableCell className="font-bold text-success">
                              ${(Number(solicitud.monto) || 0).toLocaleString()}
                            </TableCell>
                            <TableCell>{solicitud.solicitante}</TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={
                                  solicitud.estado === 'Pendiente'
                                    ? 'border-warning/30 bg-warning/10 text-warning'
                                    : solicitud.estado === 'Aprobada'
                                      ? 'border-success/30 bg-success/10 text-success'
                                      : 'border-destructive/30 bg-destructive/10 text-destructive'
                                }
                              >
                                {solicitud.estado === 'Pendiente' && <Clock className="h-3 w-3" />}
                                {solicitud.estado === 'Aprobada' && <CheckCircle className="h-3 w-3" />}
                                {solicitud.estado === 'Rechazada' && <XCircle className="h-3 w-3" />}
                                {solicitud.estado}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {solicitud.estado === 'Pendiente' && (
                                <div className="flex justify-end gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1 text-success hover:border-success/40 hover:bg-success/10 hover:text-success"
                                    onClick={() => handleUpdateDinero(solicitud.id, 'Aprobada')}
                                  >
                                    <CheckCircle className="h-3 w-3" />
                                    Aprobar
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1 text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                                    onClick={() => handleUpdateDinero(solicitud.id, 'Rechazada')}
                                  >
                                    <XCircle className="h-3 w-3" />
                                    Rechazar
                                  </Button>
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Solicitudes;