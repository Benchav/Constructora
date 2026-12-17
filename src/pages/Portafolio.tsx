import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { mockPortafolioData, type PortafolioItem } from "@/data/mockPortafolio";
import { Box, Calendar, ExternalLink, Loader2, MapPin, Maximize2, Orbit, Sparkles, Trophy } from "lucide-react";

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

  const conModelo3d = proyectos.filter((p) => p.modelo3dUrl).length;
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

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700">
            <Trophy className="h-3.5 w-3.5" />
            {proyectos.length} obras entregadas
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-700">
            <Orbit className="h-3.5 w-3.5" />
            {conModelo3d} recorridos 3D
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-700">
            <Sparkles className="h-3.5 w-3.5" />
            Carga optimizada
          </span>
        </div>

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
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />
                {proyecto.modelo3dUrl && (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur">
                    <Box className="h-3.5 w-3.5 text-brand-accent" />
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
                    className="group/3d relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-500/[0.12] via-fuchsia-500/[0.06] to-transparent p-3 text-left transition-all hover:border-violet-500/45 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    aria-label={`Ver recorrido 3D de ${proyecto.nombre}`}
                  >
                    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-lg shadow-violet-500/30">
                      <Box className="h-5 w-5" />
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-accent text-[8px] font-extrabold text-slate-900">
                        3D
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-sm font-semibold text-foreground">
                        Recorrido 3D interactivo
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        Explora la obra desde cualquier ángulo
                      </span>
                    </span>
                    <span className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 text-xs font-bold text-white shadow-md shadow-violet-500/25 transition-transform group-hover/3d:translate-x-0.5">
                      <Maximize2 className="h-3.5 w-3.5" />
                      Ver en 3D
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
        <DialogContent className="flex h-full max-h-none w-full max-w-none flex-col gap-0 overflow-hidden rounded-none border-0 p-0 max-sm:inset-0 max-sm:bottom-0 max-sm:top-0 max-sm:left-0 max-sm:h-full max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:border-0 max-sm:p-0 sm:h-auto sm:max-h-[92vh] sm:w-[min(1100px,94vw)] sm:max-w-[1100px] sm:rounded-3xl sm:border sm:border-border/70">
          <DialogTitle className="sr-only">
            {active ? `Recorrido 3D de ${active.nombre}` : "Recorrido 3D"}
          </DialogTitle>

          {active && (
            <>
              <div className="flex items-center gap-3 border-b border-border/70 bg-card px-4 py-3 pr-14 sm:px-5 sm:pr-14">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-md shadow-violet-500/30">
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
                    className="hidden h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/[0.04] sm:inline-flex"
                  >
                    Abrir en Sketchfab
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="relative min-h-0 flex-1 bg-slate-950 sm:aspect-video sm:flex-none">
                {!frameLoaded && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 to-slate-950 p-6 text-center text-white">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                      <Loader2 className="h-7 w-7 animate-spin text-brand-accent" />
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
