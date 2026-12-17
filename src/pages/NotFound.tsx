import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/layout/BrandMark";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-sidebar-panel px-4">
      <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center backdrop-blur-sm">
        <div className="mb-6 flex items-center justify-center gap-3">
          <BrandMark />
          <span className="font-display text-base font-bold text-white">
            Construct<span className="text-brand-accent">ERP</span>
          </span>
        </div>
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.06] text-brand">
          <Compass className="h-5 w-5" />
        </span>
        <p className="font-display text-5xl font-extrabold tracking-tight text-white">404</p>
        <h1 className="mt-2 font-display text-lg font-semibold text-white/90">Esta ruta no existe</h1>
        <p className="mx-auto mt-2 max-w-xs text-sm text-white/50">
          No encontramos la página que buscas o no tienes permisos para verla.
        </p>
        <Button asChild className="mt-6 h-11 w-full gap-2">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
