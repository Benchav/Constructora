import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DynamicSidebar } from "./DynamicSidebar";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { getVisibleNavGroups } from "./nav-items";

const PREFERRED = [
  "/dashboard",
  "/proyectos",
  "/mi-proyecto",
  "/finanzas",
  "/compras",
  "/inventario-total",
  "/inventario",
  "/reportes",
  "/planos",
  "/solicitudes",
  "/calidad",
  "/seguridad",
  "/licitaciones",
  "/rrhh",
  "/usuarios",
];

const SHORT_LABELS: Record<string, string> = {
  "/dashboard": "Inicio",
  "/proyectos": "Proyectos",
  "/mi-proyecto": "Mi Obra",
  "/finanzas": "Finanzas",
  "/compras": "Compras",
  "/inventario-total": "Inventario",
  "/inventario": "Mi Inv.",
  "/reportes": "Reportes",
  "/planos": "Planos",
  "/calidad": "Calidad",
  "/seguridad": "Seguridad",
  "/licitaciones": "Licit.",
  "/solicitudes": "Solicitudes",
  "/rrhh": "Personal",
  "/usuarios": "Usuarios",
  "/portafolio": "Portafolio",
};

export const MobileBottomNav = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const items = getVisibleNavGroups(user.rol).flatMap((group) => group.items);
  const rank = (path: string) => {
    const index = PREFERRED.indexOf(path);
    return index === -1 ? 999 : index;
  };
  const ordered = [...items].sort((a, b) => rank(a.path) - rank(b.path));
  const quick = ordered.slice(0, 4);

  return (
    <nav
      aria-label="Navegación móvil"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-white/95 shadow-[0_-10px_30px_-14px_rgba(15,23,41,0.35)] backdrop-blur-md lg:hidden"
    >
      <div
        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-600 via-cyan-400 to-amber-400 opacity-70"
        aria-hidden="true"
      />
      <div className="mx-auto flex max-w-lg items-stretch justify-around gap-1 px-2 pt-1.5">
        {quick.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "group flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-xl transition-all",
                    isActive
                      ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30"
                      : "bg-muted/70 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary",
                  )}
                >
                  <item.icon className="h-[18px] w-[18px]" />
                </span>
                <span className="max-w-full truncate">{SHORT_LABELS[item.path] ?? item.label.split(" ")[0]}</span>
              </>
            )}
          </NavLink>
        ))}

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Abrir menú completo"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted/70">
                <Menu className="h-[18px] w-[18px]" />
              </span>
              <span>Menú</span>
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[284px] border-0 bg-sidebar-panel p-0 text-white">
            <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
            <DynamicSidebar onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
};
