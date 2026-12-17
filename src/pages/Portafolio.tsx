import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { mockPortafolioData } from "@/data/mockPortafolio";
import { Box, Calendar, MapPin, Trophy } from "lucide-react";

const Portafolio = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          accent="amber"
          icon={Trophy}
          eyebrow="Dirección"
          title="Portafolio de Proyectos"
          description="Obras finalizadas con su recorrido 3D interactivo."
        />

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[...mockPortafolioData]
            .sort((a, b) => new Date(b.fechaCompletado).getTime() - new Date(a.fechaCompletado).getTime())
            .map((proyecto) => (
            <Card key={proyecto.id} className="card-hover group flex flex-col overflow-hidden">
              <div className="relative h-52 overflow-hidden">
                <img
                  src={proyecto.imageUrl}
                  alt={proyecto.nombre}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />
                {proyecto.modelo3dUrl && (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur">
                    <Box className="h-3.5 w-3.5 text-primary" />
                    Modelo 3D
                  </span>
                )}
                <div className="absolute inset-x-4 bottom-3">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-white/80">
                    <MapPin className="h-3.5 w-3.5" />
                    {proyecto.ubicacion}
                  </p>
                  <h2 className="mt-0.5 font-display text-xl font-bold tracking-tight text-white">{proyecto.nombre}</h2>
                </div>
              </div>

              <CardContent className="flex flex-1 flex-col gap-4 p-5">
                <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{proyecto.descripcion}</p>

                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  Completado en{" "}
                  {new Date(proyecto.fechaCompletado).toLocaleDateString("es-ES", { year: "numeric", month: "long" })}
                </div>

                {proyecto.modelo3dUrl && (
                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Recorrido 3D interactivo
                    </p>
                    <div className="aspect-video w-full overflow-hidden rounded-xl border border-border/70 bg-muted">
                      <iframe
                        title={`Modelo 3D de ${proyecto.nombre}`}
                        src={proyecto.modelo3dUrl}
                        className="h-full w-full"
                        allow="autoplay; fullscreen; vr"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Portafolio;