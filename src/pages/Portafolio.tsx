import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { mockPortafolioData, type PortafolioItem } from "@/data/mockPortafolio";
import { Box, Calendar, ExternalLink, Loader2, MapPin, Maximize2, Orbit, Trophy } from "lucide-react";

const SLOW_LOAD_MS = 9000;

const Portafolio = () => {
  const [active, setActive] = useState<PortafolioItem | null>(null);
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [slowLoad, setSlowLoad] = useState(false);

  // Preconecta con Sketchfab solo cuando el usuario entra al portafolio.
  useEffect(() => {
    const hints = [
      { rel: "preconnect", href: "https://sketchfab.com", crossOrigin: true as const },
      { rel: "dns-prefetch", href: "https://static.sketchfab.com" },
      { rel: "dns-prefetch", href: "https://media.sketchfab.com" },
    ];
    const links = hints.map(({ rel, href, crossOrigin }) => {
      const link = document.createElement("link");
      link.rel = rel;
      link.href = href;
      if (crossOrigin) link.crossOrigin = "anonymous";
      link.dataset.erp3d = "true";
      document.head.appendChild(link);
      return link;
    });
    return () => links.forEach((link) => link.remove());
  }, []);

  // Estado de carga del visor: aviso de espera si el embed tarda.
  useEffect(() => {
    if (!active) return;
    setFrameLoaded(false);
    setSlowLoad(false);
    const timer = window.setTimeout(() => setSlowLoad(true), SLOW_LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  const proyectos = useMemo(
    () => [...mockPortafolioData].sort((a, b) => new Date(b.fechaCompletado).getTime() - new Date(a.fechaCompletado).getTime()),
    [],
  );

  const externalUrl = active?.modelo3dUrl?.replace(/\/embed\/?$/, "") ?? "";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          accent="amber"
          icon={Trophy}
          eyebrow="Dirección"
          title="Portafolio de Proyectos"
          description="Obras finalizadas con su recorrido 3D interactivo bajo demanda."
        />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {proyectos.map((proyecto) => (
            <Card key={proyecto.id} className="card-hover group flex flex-col overflow-hidden">
              <div className="relative h-52 overflow-hidden">
                <img
                  src={proyecto.imageUrl}
                  alt={proyecto.nombre}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                {proyecto.modelo3dUrl && (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-950/80 px-2 py-1 text-[11px] font-medium text-white ring-1 ring-white/10 backdrop-blur">
                    <Box className="h-3 w-3" />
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
                  <button
                    type="button"
                    onClick={() => setActive(proyecto)}
                    className="group/3d flex w-full items-center gap-3 rounded-lg border border-border bg-muted/30 p-3 text-left transition-colors hover:border-foreground/25 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    aria-label={`Ver recorrido 3D de ${proyecto.nombre}`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
                      <Box className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium text-foreground">Recorrido 3D interactivo</span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">Se carga bajo demanda</span>
                    </span>
                    <span className="flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-semibold text-foreground shadow-[0_1px_2px_0_hsl(224_24%_10%/0.05)] transition-colors group-hover/3d:border-foreground/30">
                      Ver en 3D
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Dialog
        open={!!active}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
      >
        <DialogContent className="flex h-full max-h-none w-full max-w-none flex-col gap-0 overflow-hidden rounded-none border-0 p-0 max-sm:inset-0 max-sm:bottom-0 max-sm:top-0 max-sm:left-0 max-sm:h-full max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:border-0 max-sm:p-0 sm:h-auto sm:max-h-[92vh] sm:w-[min(1100px,94vw)] sm:max-w-[1100px] sm:rounded-2xl sm:border sm:border-border">
          <DialogTitle className="sr-only">
            {active ? `Recorrido 3D de ${active.nombre}` : "Recorrido 3D"}
          </DialogTitle>

          {active && (
            <>
              <div className="flex items-center gap-3 border-b border-border/70 bg-card px-4 py-3 pr-14 sm:px-5 sm:pr-14">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-foreground text-background">
                  <Orbit className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold text-foreground sm:text-base">{active.nombre}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    Recorrido 3D interactivo · {active.ubicacion}
                  </p>
                </div>
                {externalUrl && (
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 sm:inline-flex"
                  >
                    Abrir en Sketchfab
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="relative min-h-0 flex-1 bg-slate-950 sm:aspect-video sm:flex-none">
                {!frameLoaded && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 to-slate-950 p-6 text-center text-white">
                    <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-white/10">
                      <Loader2 className="h-7 w-7 animate-spin text-white/80" />
                    </span>
                    <div>
                      <p className="font-display text-sm font-semibold">Cargando recorrido 3D…</p>
                      <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-white/60">
                        El visor se está preparando. La primera vez puede tardar unos segundos.
                      </p>
                    </div>
                    {slowLoad && externalUrl && (
                      <a
                        href={externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/25"
                      >
                        ¿Tarda demasiado? Abrir en Sketchfab
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}

                <iframe
                  key={active.id}
                  title={`Recorrido 3D de ${active.nombre}`}
                  src={`${active.modelo3dUrl}?autospin=0.15&autostart=1&ui_infos=0`}
                  className="h-full min-h-[320px] w-full sm:min-h-0"
                  allow="autoplay; fullscreen; vr; xr-spatial-tracking"
                  allowFullScreen
                  loading="lazy"
                  onLoad={() => setFrameLoaded(true)}
                />
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-card px-4 py-2.5 text-[11px] text-muted-foreground sm:hidden">
                <span>Arrastra para girar · pinza para acercar</span>
                {externalUrl && (
                  <a href={externalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary">
                    Sketchfab <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Portafolio;