// src/pages/GestionCalidad.tsx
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
import { Textarea } from '@/components/ui/textarea';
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
import { InspeccionCalidad, Proyecto } from '@/data/models'; // Importar ambos modelos
import apiClient from '@/lib/api'; // Importar API Client
import { Plus, Pencil, Trash2, Search, CheckCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

// Definición de tipo para el formulario
type InspeccionFormData = {
  proyectoId: string;
  fecha: string;
  fase: string;
  resultado: string;
  observaciones: string;
};

// --- Mover estado inicial fuera ---
const initialFormData: InspeccionFormData = {
  proyectoId: '',
  fecha: new Date().toISOString().split('T')[0],
  fase: '',
  resultado: 'Aprobado',
  observaciones: '',
};

// ====================================================================
// 1. EXTRAER EL FORMULARIO A SU PROPIO COMPONENTE
// ====================================================================
interface InspeccionFormProps {
  formData: InspeccionFormData;
  setFormData: React.Dispatch<React.SetStateAction<InspeccionFormData>>;
  proyectos: Proyecto[];
}

const InspeccionForm = React.memo(({ formData, setFormData, proyectos }: InspeccionFormProps) => {

  // 2. CREAR MANEJADORES DE CAMBIO ESTABLES
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (field: keyof InspeccionFormData) => (value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  return (
     <div className="space-y-4">
        <div>
          <Label htmlFor="proyecto">Proyecto</Label>
          <Select 
            value={formData.proyectoId} 
            onValueChange={handleSelectChange('proyectoId')}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccione proyecto" />
            </SelectTrigger>
            <SelectContent>
              {proyectos.map(p => (
                <SelectItem key={p.id} value={p.id.toString()}>{p.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="fase">Fase de Inspección</Label>
          <Input
            id="fase"
            value={formData.fase}
            onChange={handleInputChange}
            placeholder="Ej: Fundición de Losa Nivel 2"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fecha">Fecha</Label>
              <Input
                id="fecha"
                type="date"
                value={formData.fecha}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label htmlFor="resultado">Resultado</Label>
              <Select 
                value={formData.resultado} 
                onValueChange={handleSelectChange('resultado')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aprobado">Aprobado</SelectItem>
                  <SelectItem value="Con Observaciones">Con Observaciones</SelectItem>
                  <SelectItem value="Rechazado">Rechazado</SelectItem>
                </SelectContent>
              </Select>
            </div>
        </div>
        <div>
          <Label htmlFor="observaciones">Observaciones / Detalles</Label>
          <Textarea
            id="observaciones"
            value={formData.observaciones}
            onChange={handleInputChange}
            placeholder="Describa los hallazgos y el cumplimiento de especificaciones."
            rows={4}
          />
        </div>
      </div>
  );
});

// ====================================================================
// 3. COMPONENTE PRINCIPAL (Ahora más limpio)
// ====================================================================
const GestionCalidad = () => {
  // --- Estados de Datos (API) ---
  const [inspecciones, setInspecciones] = useState<InspeccionCalidad[]>([]);
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Estados de UI (CRUD, Búsqueda) ---
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingInspeccion, setEditingInspeccion] = useState<InspeccionCalidad | null>(null);

  // --- Estados para Diálogos ---
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);

  const [formData, setFormData] = useState<InspeccionFormData>(initialFormData);

  // --- Carga de Datos (API) ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [inspeccionesRes, proyectosRes] = await Promise.all([
          apiClient.get<InspeccionCalidad[]>('/inspeccionesCalidad'),
          apiClient.get<Proyecto[]>('/proyectos'), // Para el dropdown
        ]);
        
        setInspecciones(Array.isArray(inspeccionesRes.data) ? inspeccionesRes.data : []);
        setProyectos(Array.isArray(proyectosRes.data) ? proyectosRes.data : []);

      } catch (error) {
        toast.error('No se pudieron cargar los datos');
        console.error("Error al cargar datos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- Helper (movido adentro para acceder al estado 'proyectos') ---
  const getProjectName = (proyectoId: number) => {
    if (!proyectos || proyectos.length === 0) return 'N/A';
    return proyectos.find(p => p.id === proyectoId)?.nombre || 'N/A';
  }

  // --- Lógica de UI (Filtros, KPIs) ---
  const filteredInspecciones = inspecciones.filter(i =>
    (i.fase?.toLowerCase() ?? '').includes(searchTerm.toLowerCase()) ||
    (i.observaciones?.toLowerCase() ?? '').includes(searchTerm.toLowerCase()) ||
    (getProjectName(i.proyectoId)?.toLowerCase() ?? '').includes(searchTerm.toLowerCase())
  );

  const resultadosCriticos = inspecciones.filter(i => i.resultado !== 'Aprobado').length;
  const totalAprobadas = inspecciones.filter(i => i.resultado === 'Aprobado').length;

  const renderResultadoBadge = (resultado: InspeccionCalidad['resultado']) => {
    let variant: 'default' | 'destructive' | 'outline' = 'outline';
    let className = '';

    switch (resultado) {
      case 'Aprobado':
        variant = 'default';
        className = 'bg-success text-success-foreground hover:bg-success/80';
        break;
      case 'Con Observaciones':
        variant = 'default';
        className = 'bg-warning text-warning-foreground hover:bg-warning/80';
        break;
      case 'Rechazado':
        variant = 'destructive';
        break;
    }
    return <Badge variant={variant} className={className}>{resultado}</Badge>;
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingInspeccion(null);
  };

  const handleCreateOpenChange = (open: boolean) => {
    if (open) resetForm();
    setIsCreateOpen(open);
  };

  const handleEditOpenChange = (open: boolean) => {
    if (!open) { setEditingInspeccion(null); resetForm(); }
    setIsEditOpen(open);
  };

  // --- Lógica CRUD (API) ---

  const handleCreate = async () => {
    if (!formData.proyectoId || !formData.fase || !formData.observaciones) {
      toast.error('Por favor complete todos los campos requeridos');
      return;
    }

    const newInspeccionPayload = {
      proyectoId: parseInt(formData.proyectoId),
      fecha: formData.fecha,
      fase: formData.fase,
      resultado: formData.resultado as InspeccionCalidad["resultado"],
      observaciones: formData.observaciones,
    };

    try {
      const res = await apiClient.post<InspeccionCalidad>('/inspeccionesCalidad', newInspeccionPayload);
      setInspecciones([...inspecciones, res.data]);
      handleCreateOpenChange(false);
      toast.success('Inspección de Calidad registrada exitosamente');
    } catch (error) {
      toast.error('Error al registrar la inspección');
      console.error(error);
    }
  };

  const handleEdit = (inspeccion: InspeccionCalidad) => {
    setEditingInspeccion(inspeccion);
    setFormData({
      proyectoId: String(inspeccion.proyectoId),
      fecha: inspeccion.fecha ? inspeccion.fecha.split('T')[0] : new Date().toISOString().split('T')[0],
      fase: inspeccion.fase,
      resultado: inspeccion.resultado,
      observaciones: inspeccion.observaciones,
    });
    handleEditOpenChange(true);
  };

  const handleUpdate = async () => {
    if (!editingInspeccion || !formData.proyectoId || !formData.fase || !formData.observaciones) {
      toast.error('Por favor complete todos los campos requeridos');
      return;
    }

    const updatedInspeccionPayload = {
      proyectoId: parseInt(formData.proyectoId),
      fecha: formData.fecha,
      fase: formData.fase,
      resultado: formData.resultado as InspeccionCalidad["resultado"],
      observaciones: formData.observaciones,
    };

    try {
      const res = await apiClient.put<InspeccionCalidad>(`/inspeccionesCalidad/${editingInspeccion.id}`, updatedInspeccionPayload);
      setInspecciones(inspecciones.map(i => (i.id === editingInspeccion.id ? res.data : i)));
      handleEditOpenChange(false);
      toast.success('Inspección de Calidad actualizada exitosamente');
    } catch (error) {
      toast.error('Error al actualizar la inspección');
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
      await apiClient.delete(`/inspeccionesCalidad/${deletingId}`);
      setInspecciones(inspecciones.filter(i => i.id !== deletingId));
      toast.success('Inspección de Calidad eliminada exitosamente');
    } catch (error) {
      toast.error('Error al eliminar la inspección');
    } finally {
      setIsDeleteOpen(false);
      setDeletingId(null);
    }
  };
  

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          accent="emerald"
          icon={CheckCircle}
          eyebrow="Operación de obra"
          title="Control de Calidad en Obra"
          description="Registro y seguimiento de inspecciones de fases constructivas."
          actions={
          <Dialog open={isCreateOpen} onOpenChange={handleCreateOpenChange}>
            <DialogTrigger asChild>
              <Button className="h-11 gap-2">
                <Plus className="h-4 w-4" />
                Nueva Inspección
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Registrar Nueva Inspección</DialogTitle>
              </DialogHeader>
              {/* 4. USAR EL COMPONENTE EXTRAÍDO */}
              <InspeccionForm
                formData={formData}
                setFormData={setFormData}
                proyectos={proyectos}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => handleCreateOpenChange(false)}>Cancelar</Button>
                <Button onClick={handleCreate}>Registrar Inspección</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          }
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <KpiCard label="Total aprobadas" value={totalAprobadas} hint="Inspecciones sin observaciones" icon={CheckCircle} tone="success" valueClassName="text-success" />
          <KpiCard label="Observaciones / rechazos" value={resultadosCriticos} hint="Requieren corrección" icon={AlertTriangle} tone="destructive" valueClassName="text-destructive" />
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Historial de inspecciones</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">{filteredInspecciones.length} inspecciones registradas</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                placeholder="Buscar por fase o proyecto…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                aria-label="Buscar inspecciones"
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <LoadingState variant="table" label="Cargando inspecciones…" />
            ) : filteredInspecciones.length === 0 ? (
              <EmptyState icon={CheckCircle} title="Sin inspecciones" description={searchTerm ? "No hay inspecciones que coincidan con tu búsqueda." : "Registra la primera inspección de calidad de la obra."} />
            ) : (
              <>
              <div className="space-y-3 md:hidden">
                {filteredInspecciones.map((i) => (
                  <div key={i.id} className="rounded-2xl border border-border/70 bg-card p-4 shadow-card">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{i.fase}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {getProjectName(i.proyectoId)} · {i.fecha ? new Date(i.fecha).toLocaleDateString('es-ES') : "N/A"}
                        </p>
                      </div>
                      {renderResultadoBadge(i.resultado)}
                    </div>
                    {i.observaciones && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{i.observaciones}</p>}
                    <div className="mt-3 flex justify-end gap-2 border-t border-border/60 pt-3">
                      <Button variant="outline" size="icon" className="h-11 w-11" onClick={() => handleEdit(i)} aria-label="Editar inspección">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-11 w-11 text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => openDeleteDialog(i.id)}
                        aria-label="Eliminar inspección"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Proyecto</TableHead>
                      <TableHead>Fase</TableHead>
                      <TableHead>Resultado</TableHead>
                      <TableHead className='w-1/3'>Observaciones</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInspecciones.map((i) => (
                      <TableRow key={i.id}>
                        <TableCell className="whitespace-nowrap text-muted-foreground">{i.fecha ? new Date(i.fecha).toLocaleDateString('es-ES') : "N/A"}</TableCell>
                        <TableCell>{getProjectName(i.proyectoId)}</TableCell>
                        <TableCell className="font-medium">{i.fase}</TableCell>
                        <TableCell>{renderResultadoBadge(i.resultado)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-xs truncate" title={i.observaciones}>{i.observaciones}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="icon" onClick={() => handleEdit(i)} title="Editar inspección" aria-label="Editar inspección">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => openDeleteDialog(i.id)}
                              title="Eliminar inspección"
                              aria-label="Eliminar inspección"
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
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Editar Inspección</DialogTitle>
            </DialogHeader>
            {/* 4. USAR EL COMPONENTE EXTRAÍDO */}
            <InspeccionForm
              formData={formData}
              setFormData={setFormData}
              proyectos={proyectos}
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
                el registro de la inspección.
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

export default GestionCalidad;