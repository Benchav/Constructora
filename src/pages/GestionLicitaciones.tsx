// src/pages/GestionLicitaciones.tsx
import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/PageHeader';
import { KpiCard } from '@/components/ui/kpi-card';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription, // Importado para el modal de borrado
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Licitacion } from '@/data/models'; // Importar modelo
import apiClient from '@/lib/api'; // Importar API Client
import { Plus, Pencil, Trash2, Search, Briefcase, Trophy, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

// Definición de tipo para el formulario
type LicitacionFormData = {
  nombre: string;
  estado: string;
  monto: string;
  fechaLimite: string;
};

// --- Mover estado inicial fuera ---
const initialFormData: LicitacionFormData = {
  nombre: '',
  estado: 'En Preparacion', // Estado por defecto
  monto: '',
  fechaLimite: '',
};

// ====================================================================
// 1. EXTRAER EL FORMULARIO A SU PROPIO COMPONENTE
// ====================================================================
interface LicitacionFormProps {
  formData: LicitacionFormData;
  setFormData: React.Dispatch<React.SetStateAction<LicitacionFormData>>;
}

const LicitacionForm = React.memo(({ formData, setFormData }: LicitacionFormProps) => {

  // 2. CREAR MANEJADORES DE CAMBIO ESTABLES
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, estado: value }));
  };
  
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="nombre">Nombre del Proyecto</Label>
        <Input
          id="nombre"
          value={formData.nombre}
          onChange={handleInputChange} // Usar manejador estable
          placeholder="Ej: Hospital Regional"
        />
      </div>
      <div>
        <Label htmlFor="estado">Estado</Label>
        <Select 
          value={formData.estado} 
          onValueChange={handleSelectChange} // Usar manejador estable
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccione estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="En Preparacion">En Preparación</SelectItem>
            <SelectItem value="Presentada">Presentada</SelectItem>
            <SelectItem value="Ganada">Ganada</SelectItem>
            <SelectItem value="Perdida">Perdida</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="monto">Monto de la Propuesta ($)</Label>
        <Input
          id="monto"
          type="number"
          value={formData.monto}
          onChange={handleInputChange} // Usar manejador estable
          placeholder="0.00"
        />
      </div>
      <div>
        <Label htmlFor="fechaLimite">Fecha Límite (Opcional)</Label>
        <Input
          id="fechaLimite"
          type="date"
          value={formData.fechaLimite}
          onChange={handleInputChange} // Usar manejador estable
        />
      </div>
    </div>
  );
});

// ====================================================================
// 3. COMPONENTE PRINCIPAL (Ahora más limpio)
// ====================================================================
const GestionLicitaciones = () => {
  // --- Estados de Datos (API) ---
  const [licitaciones, setLicitaciones] = useState<Licitacion[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Estados de UI (CRUD, Búsqueda) ---
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingLicitacion, setEditingLicitacion] = useState<Licitacion | null>(null);

  // --- Estados para Diálogos ---
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);

  const [formData, setFormData] = useState<LicitacionFormData>(initialFormData);

  // --- Carga de Datos (API) ---
  useEffect(() => {
    const fetchLicitaciones = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get<Licitacion[]>('/licitaciones');
        setLicitaciones(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        toast.error('No se pudieron cargar las licitaciones');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchLicitaciones();
  }, []);

  // --- Lógica de UI (Filtros, KPIs) ---
  const filteredLicitaciones = licitaciones.filter(l =>
    (l.nombre?.toLowerCase() ?? '').includes(searchTerm.toLowerCase())
  );

  const ganadas = licitaciones.filter(l => l.estado === 'Ganada').length;
  const presentadas = licitaciones.filter(l => l.estado === 'Presentada').length;
  const enPreparacion = licitaciones.filter(l => l.estado === 'En Preparacion').length;

  // --- Helpers ---
  const resetForm = () => {
    setFormData(initialFormData);
    setEditingLicitacion(null);
  };

  const handleCreateOpenChange = (open: boolean) => {
    if (open) resetForm();
    setIsCreateOpen(open);
  };

  const handleEditOpenChange = (open: boolean) => {
    if (!open) { setEditingLicitacion(null); resetForm(); }
    setIsEditOpen(open);
  };

  // --- Lógica CRUD (API) ---

  const handleCreate = async () => {
    if (!formData.nombre || !formData.estado || !formData.monto) {
      toast.error('Por favor complete todos los campos requeridos');
      return;
    }

    const newLicitacionPayload = {
      nombre: formData.nombre,
      estado: formData.estado as Licitacion["estado"],
      monto: parseFloat(formData.monto),
      fechaLimite: formData.fechaLimite || undefined, // Enviar undefined si está vacío
    };

    try {
      const res = await apiClient.post<Licitacion>('/licitaciones', newLicitacionPayload);
      setLicitaciones([...licitaciones, res.data]);
      handleCreateOpenChange(false);
      toast.success('Licitación registrada exitosamente');
    } catch (error) {
      toast.error('Error al registrar la licitación');
      console.error(error);
    }
  };

  const handleEdit = (licitacion: Licitacion) => {
    setEditingLicitacion(licitacion);
    setFormData({
      nombre: licitacion.nombre,
      estado: licitacion.estado,
      monto: String(licitacion.monto),
      fechaLimite: licitacion.fechaLimite ? licitacion.fechaLimite.split('T')[0] : '',
    });
    handleEditOpenChange(true);
  };

  const handleUpdate = async () => {
    if (!editingLicitacion || !formData.nombre || !formData.estado || !formData.monto) {
      toast.error('Por favor complete todos los campos requeridos');
      return;
    }

    const updatedLicitacionPayload = {
      nombre: formData.nombre,
      estado: formData.estado as Licitacion["estado"],
      monto: parseFloat(formData.monto),
      fechaLimite: formData.fechaLimite || undefined,
    };

    try {
      const res = await apiClient.put<Licitacion>(`/licitaciones/${editingLicitacion.id}`, updatedLicitacionPayload);
      setLicitaciones(licitaciones.map(l => (l.id === editingLicitacion.id ? res.data : l)));
      handleEditOpenChange(false);
      toast.success('Licitación actualizada exitosamente');
    } catch (error) {
      toast.error('Error al actualizar la licitación');
      console.error(error);
    }
  };

  const openDeleteDialog = (id: string | number) => {
    setDeletingId(id);
    setIsDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await apiClient.delete(`/licitaciones/${deletingId}`);
      setLicitaciones(licitaciones.filter(l => l.id !== deletingId));
      toast.success('Licitación eliminada exitosamente');
    } catch (error) {
      toast.error('Error al eliminar la licitación');
    } finally {
      setIsDeleteOpen(false);
      setDeletingId(null);
    }
  };
  

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          accent="violet"
          icon={Briefcase}
          eyebrow="Comercial"
          title="Gestión de Licitaciones"
          description="Seguimiento de licitaciones y propuestas comerciales."
          actions={
          <Dialog open={isCreateOpen} onOpenChange={handleCreateOpenChange}>
            <DialogTrigger asChild>
              <Button className="h-11 gap-2">
                <Plus className="h-4 w-4" />
                Nueva Licitación
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Registrar Nueva Licitación</DialogTitle>
              </DialogHeader>
              {/* 4. USAR EL COMPONENTE EXTRAÍDO */}
              <LicitacionForm
                formData={formData}
                setFormData={setFormData}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => handleCreateOpenChange(false)}>Cancelar</Button>
                <Button onClick={handleCreate}>Registrar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          }
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          <KpiCard label="Ganadas" value={ganadas} hint="Licitaciones adjudicadas" icon={Trophy} tone="success" valueClassName="text-success" />
          <KpiCard label="Presentadas" value={presentadas} hint="Propuestas en evaluación" icon={Briefcase} tone="violet" />
          <KpiCard className="col-span-2 lg:col-span-1" label="En preparación" value={enPreparacion} hint="Borradores en curso" icon={Clock} tone="warning" valueClassName="text-warning" />
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Lista de licitaciones</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">{filteredLicitaciones.length} licitaciones registradas</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                placeholder="Buscar licitación…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                aria-label="Buscar licitaciones"
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <LoadingState variant="table" label="Cargando licitaciones…" />
            ) : filteredLicitaciones.length === 0 ? (
              <EmptyState icon={Briefcase} title="Sin licitaciones" description={searchTerm ? "No hay licitaciones que coincidan con tu búsqueda." : "Registra la primera licitación para dar seguimiento a tus propuestas."} />
            ) : (
              <>
              <div className="space-y-3 md:hidden">
                {filteredLicitaciones.map((licitacion) => (
                  <div key={licitacion.id} className="rounded-2xl border border-border/70 bg-card p-4 shadow-card">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{licitacion.nombre}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Límite: {licitacion.fechaLimite ? new Date(licitacion.fechaLimite).toLocaleDateString('es-ES') : "-"}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          licitacion.estado === 'Ganada'
                            ? 'shrink-0 border-success/30 bg-success/10 text-success'
                            : licitacion.estado === 'Presentada'
                              ? 'shrink-0 border-primary/30 bg-primary/10 text-primary'
                              : licitacion.estado === 'Perdida'
                                ? 'shrink-0 border-destructive/30 bg-destructive/10 text-destructive'
                                : licitacion.estado === 'En Preparacion'
                                  ? 'shrink-0 border-warning/30 bg-warning/10 text-warning'
                                  : 'shrink-0'
                        }
                      >
                        {licitacion.estado}
                      </Badge>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Monto propuesta</p>
                        <p className="tabular mt-0.5 font-display text-lg font-bold text-foreground">
                          ${(Number(licitacion.monto) || 0).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="icon" className="h-11 w-11" onClick={() => handleEdit(licitacion)} aria-label="Editar licitación">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-11 w-11 text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => openDeleteDialog(licitacion.id)}
                          aria-label="Eliminar licitación"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Proyecto</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Monto Propuesta</TableHead>
                      <TableHead>Fecha Límite</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLicitaciones.map((licitacion) => (
                      <TableRow key={licitacion.id}>
                        <TableCell className="font-medium">{licitacion.nombre}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              licitacion.estado === 'Ganada'
                                ? 'border-success/30 bg-success/10 text-success'
                                : licitacion.estado === 'Presentada'
                                  ? 'border-primary/30 bg-primary/10 text-primary'
                                  : licitacion.estado === 'Perdida'
                                    ? 'border-destructive/30 bg-destructive/10 text-destructive'
                                    : licitacion.estado === 'En Preparacion'
                                      ? 'border-warning/30 bg-warning/10 text-warning'
                                      : ''
                            }
                          >
                            {licitacion.estado}
                          </Badge>
                        </TableCell>
                        <TableCell className="tabular whitespace-nowrap font-bold">${(Number(licitacion.monto) || 0).toLocaleString()}</TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">{licitacion.fechaLimite ? new Date(licitacion.fechaLimite).toLocaleDateString('es-ES') : '-'}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="icon" onClick={() => handleEdit(licitacion)} title="Editar licitación" aria-label="Editar licitación">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => openDeleteDialog(licitacion.id)}
                              title="Eliminar licitación"
                              aria-label="Eliminar licitación"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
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

        {/* Modal de Edición */}
        <Dialog open={isEditOpen} onOpenChange={handleEditOpenChange}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Licitación</DialogTitle>
            </DialogHeader>
            {/* 4. USAR EL COMPONENTE EXTRAÍDO */}
            <LicitacionForm
              formData={formData}
              setFormData={setFormData}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => handleEditOpenChange(false)}>Cancelar</Button>
              <Button onClick={handleUpdate}>Guardar Cambios</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal de Confirmar Borrado */}
        <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>¿Está seguro?</DialogTitle>
              <DialogDescription>
                Esta acción no se puede deshacer. Esto eliminará permanentemente
                el registro de la licitación.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancelar</Button>
              <Button variant="destructive" onClick={handleDelete}>Eliminar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </DashboardLayout>
  );
};

export default GestionLicitaciones;