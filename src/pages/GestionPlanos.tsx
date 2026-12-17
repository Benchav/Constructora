// src/pages/GestionPlanos.tsx
import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription, // Importar para el diálogo de borrado
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plano, Proyecto } from '@/data/models'; // Importar ambos modelos
import apiClient from '@/lib/api'; // Importar API Client
import { Plus, Pencil, Trash2, Search, FileText, CalendarDays } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

// Definición de tipo para el formulario
type PlanoFormData = {
  nombre: string;
  proyectoId: string;
  categoria: string;
  fecha: string;
};

const GestionPlanos = () => {
  // --- Estados de Datos (API) ---
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Estados de UI (CRUD, Búsqueda) ---
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false); // Para el modal de confirmación

  const [editingPlano, setEditingPlano] = useState<Plano | null>(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);

  const initialFormData: PlanoFormData = {
    nombre: '',
    proyectoId: '',
    categoria: '',
    fecha: new Date().toISOString().split('T')[0],
  };
  const [formData, setFormData] = useState<PlanoFormData>(initialFormData);

  // Lista de categorías (de Archivo 1)
  const categorias = ['Estructural', 'Arquitectónico', 'Electricidad', 'Hidráulico', 'Mecánico', 'Sanitario'];

  // --- Carga de Datos (API) ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [planosRes, proyectosRes] = await Promise.all([
          apiClient.get<Plano[]>('/planos'),
          apiClient.get<Proyecto[]>('/proyectos'), // Necesario para el dropdown
        ]);
        
        setPlanos(Array.isArray(planosRes.data) ? planosRes.data : []);
        setProyectos(Array.isArray(proyectosRes.data) ? proyectosRes.data : []);

      } catch (error) {
        toast.error('No se pudieron cargar los datos');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- Lógica de Búsqueda ---
  const filteredPlanos = planos.filter(p =>
    (p.nombre?.toLowerCase() ?? '').includes(searchTerm.toLowerCase()) ||
    (p.categoria?.toLowerCase() ?? '').includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingPlano(null);
  };

  // --- Lógica CRUD (API) ---

  const handleCreate = async () => {
    if (!formData.nombre || !formData.proyectoId || !formData.categoria) {
      toast.error('Por favor complete todos los campos requeridos');
      return;
    }

    const newPlanoPayload = {
      nombre: formData.nombre,
      proyectoId: parseInt(formData.proyectoId), // Convertir a número
      categoria: formData.categoria,
      fecha: formData.fecha,
    };

    try {
      const res = await apiClient.post<Plano>('/planos', newPlanoPayload);
      setPlanos([...planos, res.data]); // Añadir el nuevo plano devuelto por la API
      setIsCreateOpen(false);
      resetForm();
      toast.success('Plano registrado exitosamente');
    } catch (error) {
      toast.error('Error al registrar el plano');
      console.error(error);
    }
  };

  const handleEdit = (plano: Plano) => {
    setEditingPlano(plano);
    setFormData({
      nombre: plano.nombre,
      proyectoId: String(plano.proyectoId), // Convertir a string para el Select
      categoria: plano.categoria,
      fecha: plano.fecha ? plano.fecha.split('T')[0] : new Date().toISOString().split('T')[0],
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingPlano) return;

    if (!formData.nombre || !formData.proyectoId || !formData.categoria) {
      toast.error('Por favor complete todos los campos requeridos');
      return;
    }

    const updatedPlanoPayload = {
      nombre: formData.nombre,
      proyectoId: parseInt(formData.proyectoId),
      categoria: formData.categoria,
      fecha: formData.fecha,
    };

    try {
      const res = await apiClient.put<Plano>(`/planos/${editingPlano.id}`, updatedPlanoPayload);
      setPlanos(planos.map(p => (p.id === editingPlano.id ? res.data : p)));
      setIsEditOpen(false);
      resetForm();
      toast.success('Plano actualizado exitosamente');
    } catch (error) {
      toast.error('Error al actualizar el plano');
      console.error(error);
    }
  };

  // Abre el modal de confirmación
  const openDeleteDialog = (id: string | number) => {
    setDeletingId(id);
    setIsDeleteOpen(true);
  };

  // Ejecuta la eliminación
  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await apiClient.delete(`/planos/${deletingId}`);
      setPlanos(planos.filter(p => p.id !== deletingId));
      setIsDeleteOpen(false);
      setDeletingId(null);
      toast.success('Plano eliminado exitosamente');
    } catch (error) {
      toast.error('Error al eliminar el plano');
      setIsDeleteOpen(false);
      setDeletingId(null);
      console.error(error);
    }
  };

  // Componente de Formulario reutilizable
  const PlanoForm = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="nombre">Nombre del Archivo</Label>
        <Input
          id="nombre"
          value={formData.nombre}
          onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
          placeholder="Ej: Plano Estructural P1.pdf"
        />
      </div>
      <div>
        <Label htmlFor="proyecto">Proyecto</Label>
        <Select value={formData.proyectoId} onValueChange={(value) => setFormData({ ...formData, proyectoId: value })}>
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
        <Label htmlFor="categoria">Categoría</Label>
        <Select value={formData.categoria} onValueChange={(value) => setFormData({ ...formData, categoria: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Seleccione categoría" />
          </SelectTrigger>
          <SelectContent>
            {categorias.map(c => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="fecha">Fecha</Label>
        <Input
          id="fecha"
          type="date"
          value={formData.fecha}
          onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
        />
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          accent="indigo"
          icon={FileText}
          eyebrow="Operación de obra"
          title="Gestión de Planos"
          description="Administra la documentación técnica de los proyectos."
          actions={
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="h-10 gap-2">
                <Plus className="h-4 w-4" />
                Nuevo Plano
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Registrar Nuevo Plano</DialogTitle>
              </DialogHeader>
              <PlanoForm />
              <DialogFooter>
                <Button variant="outline" onClick={() => { setIsCreateOpen(false); resetForm(); }}>Cancelar</Button>
                <Button onClick={handleCreate}>Registrar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          }
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Biblioteca de planos</h2>
            <span className="text-[13px] text-muted-foreground">{filteredPlanos.length} documentos</span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
            <Input
              placeholder="Buscar por nombre o categoría…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              aria-label="Buscar planos"
            />
          </div>
        </div>

        {loading ? (
          <LoadingState variant="list" label="Cargando planos…" />
        ) : filteredPlanos.length === 0 ? (
          <EmptyState icon={FileText} title="Sin planos" description={searchTerm ? "No hay planos que coincidan con tu búsqueda." : "Registra el primer plano o documento técnico del proyecto."} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredPlanos.map((plano) => (
              <Card key={plano.id} className="card-hover">
                <CardContent className="flex flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <FileText className="h-5 w-5" />
                    </span>
                    <Badge variant="outline">{plano.categoria}</Badge>
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm font-semibold text-foreground" title={plano.nombre}>
                      {plano.nombre}
                    </h3>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {proyectos.find(p => p.id === plano.proyectoId)?.nombre ?? "N/A"}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {plano.fecha ? new Date(plano.fecha).toLocaleDateString('es-ES') : "N/A"}
                    </span>
                    <div className="flex gap-1.5">
                      <Button variant="outline" size="sm" className="h-9 gap-1" onClick={() => handleEdit(plano)} aria-label={`Editar ${plano.nombre}`}>
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => openDeleteDialog(plano.id)}
                        aria-label={`Eliminar ${plano.nombre}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* --- Diálogos --- */}

        {/* Diálogo de Editar */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Plano</DialogTitle>
            </DialogHeader>
            <PlanoForm />
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsEditOpen(false); resetForm(); }}>Cancelar</Button>
              <Button onClick={handleUpdate}>Guardar Cambios</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Diálogo de Confirmar Borrado */}
        <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>¿Está seguro?</DialogTitle>
              <DialogDescription>
                Esta acción no se puede deshacer. Esto eliminará permanentemente
                el registro del plano.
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

export default GestionPlanos;