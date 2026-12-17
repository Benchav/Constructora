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
      <div className="bg-blueprint pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative w-full max-w-[400px] rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <BrandMark className="bg-white/[0.09] text-white ring-1 ring-white/10" />
          <span className="font-display text-[14px] font-semibold text-white">
            Construct<span className="text-white/50">ERP</span>
          </span>
        </div>
        <span className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-white/70">
          <Compass className="h-4 w-4" />
        </span>
        <p className="font-display text-[44px] font-semibold leading-none tracking-[-0.04em] text-white">404</p>
        <h1 className="mt-3 font-display text-[15px] font-medium text-white/90">Esta ruta no existe</h1>
        <p className="mx-auto mt-1.5 max-w-xs text-[13px] leading-relaxed text-white/45">
          No encontramos la página que buscas o no tienes permisos para verla.
        </p>
        <Button
          asChild
          variant="outline"
          className="mt-6 h-10 w-full gap-2 border-white/15 bg-white/[0.06] text-white hover:border-white/25 hover:bg-white/[0.1]"
        >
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
