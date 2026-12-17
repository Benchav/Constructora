import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/PageHeader';
import { KpiCard } from '@/components/ui/kpi-card';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InventarioItem, Proyecto } from '@/data/models';
import apiClient from '@/lib/api';
import { toast } from 'sonner';
import { Search, Package, AlertTriangle, Boxes, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
// Nota: 'Building2' del Archivo 2 no se usó en la versión final de la UI (Archivo 1),
// así que lo omití para alinearme con el diseño del Archivo 1.

const InventarioTotal = () => {
  // --- Estados de API (del Archivo 2) ---
  const [inventario, setInventario] = useState<InventarioItem[]>([]);
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Estados de UI (del Archivo 1) ---
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProyecto, setSelectedProyecto] = useState<string>('todos');

  // --- Carga de datos (del Archivo 2) ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [invRes, proyRes] = await Promise.all([
          apiClient.get<InventarioItem[]>('/inventario'),
          apiClient.get<Proyecto[]>('/proyectos'), // Necesario para el filtro
        ]);

        const safeInv = Array.isArray(invRes.data) ? invRes.data : [];
        const safeProy = Array.isArray(proyRes.data) ? proyRes.data : [];

        setInventario(safeInv);
        setProyectos(safeProy);

        if (safeInv.length === 0) {
          toast.info("No hay inventario registrado o no tienes permisos para verlo.");
        }

      } catch (error) {
        toast.error('No se pudo cargar el inventario total');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- Lógica de Filtro (del Archivo 1, adaptada a estado de API) ---
  const filteredInventario = inventario
    .filter(i => {
      const itemNombre = i.item ?? ""; // Defensa contra null/undefined
      const proyectoId = i.proyectoId ?? 0; // Defensa contra null/undefined

      const matchesSearch = itemNombre.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesProyecto = selectedProyecto === 'todos' || proyectoId.toString() === selectedProyecto;
      
      return matchesSearch && matchesProyecto;
    });

  // --- Lógica de KPIs (del Archivo 1, adaptada a estado de API) ---
  const totalItems = inventario.length;
  // Usamos (i.stock ?? 0) para defendernos de valores nulos
  const itemsCriticos = inventario.filter(i => (i.stock ?? 0) < 20).length;
  const valorTotal = inventario.reduce((sum, i) => sum + (i.stock ?? 0), 0);


  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          accent="cyan"
          icon={Package}
          eyebrow="Finanzas y recursos"
          title="Inventario Total de la Empresa"
          description="Vista consolidada del inventario en todos los proyectos."
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          <KpiCard label="Total de items" value={totalItems} hint="Registros en inventario" icon={Layers} tone="cyan" />
          <KpiCard
            label="Items críticos"
            value={itemsCriticos}
            hint="Stock menor a 20"
            icon={AlertTriangle}
            tone="destructive"
            valueClassName={itemsCriticos > 0 ? "text-destructive" : undefined}
          />
          <KpiCard className="col-span-2 lg:col-span-1" label="Unidades totales" value={valorTotal.toLocaleString()} hint="Suma de existencias" icon={Boxes} tone="violet" />
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-3 space-y-0">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Inventario consolidado</CardTitle>
              <p className="text-sm text-muted-foreground">{filteredInventario.length} de {inventario.length} items</p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                <Input
                  placeholder="Buscar item…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  aria-label="Buscar items"
                />
              </div>
              {/* Select (del Archivo 1, usando 'proyectos' de API) */}
              <Select value={selectedProyecto} onValueChange={setSelectedProyecto}>
                <SelectTrigger className="w-full sm:w-[250px]">
                  <SelectValue placeholder="Todos los Proyectos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los Proyectos</SelectItem>
                  {proyectos.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>{p.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {/* Lógica de Carga (del Archivo 2) */}
            {loading ? (
              <LoadingState variant="table" label="Cargando inventario…" />
            ) : inventario.length === 0 ? (
              <EmptyState icon={Package} title="Sin registros de inventario" description="Cuando haya materiales registrados en las obras aparecerán aquí." />
            ) : filteredInventario.length === 0 ? (
              <EmptyState icon={Search} title="Sin resultados" description="No hay items que coincidan con los filtros seleccionados." />
            ) : (
              <>
              <div className="space-y-3 md:hidden">
                {filteredInventario.map((item) => {
                  const stock = item.stock ?? 0;
                  const estado = stock < 20 ? 'Crítico' : stock < 50 ? 'Bajo' : 'Normal';
                  return (
                    <div key={item.id} className="rounded-2xl border border-border/70 bg-card p-4 shadow-card">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{item.item ?? "N/A"}</p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {proyectos.find((p) => p.id === item.proyectoId)?.nombre ?? "N/A"}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={
                            stock < 20
                              ? 'shrink-0 border-destructive/30 bg-destructive/10 text-destructive'
                              : stock < 50
                                ? 'shrink-0 border-warning/30 bg-warning/10 text-warning'
                                : 'shrink-0 border-success/30 bg-success/10 text-success'
                          }
                        >
                          {estado}
                        </Badge>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3">
                        <span className="text-xs text-muted-foreground">
                          Unidad: <span className="font-medium text-foreground">{item.unidad ?? "N/A"}</span>
                        </span>
                        <span className="tabular font-display text-xl font-bold text-foreground">{stock}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Proyecto</TableHead>
                      <TableHead>Unidad</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInventario.map((item) => {
                      const stock = item.stock ?? 0; // Defensa
                      return (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.item ?? "N/A"}</TableCell>
                          <TableCell>
                            {/* Lógica de encontrar proyecto (del Archivo 1, usando 'proyectos' de API) */}
                            {proyectos.find(p => p.id === item.proyectoId)?.nombre ?? "N/A"}
                          </TableCell>
                          <TableCell>{item.unidad ?? "N/A"}</TableCell>
                          <TableCell className="tabular text-base font-bold">{stock}</TableCell>
                          <TableCell>
                            {/* Lógica de Badge (combinando ambas versiones para robustez) */}
                            <Badge
                              variant="outline"
                              className={
                                stock < 20
                                  ? 'border-destructive/30 bg-destructive/10 text-destructive'
                                  : stock < 50
                                    ? 'border-warning/30 bg-warning/10 text-warning'
                                    : 'border-success/30 bg-success/10 text-success'
                              }
                            >
                              {stock < 20 ? 'Crítico' : stock < 50 ? 'Bajo' : 'Normal'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default InventarioTotal;