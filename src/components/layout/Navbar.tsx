import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { ChevronRight, LogOut, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DynamicSidebar } from "./DynamicSidebar";
import { formatRole, getInitials, getPageTitle } from "./nav-items";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageTitle = getPageTitle(location.pathname);
  const roleLabel = formatRole(user?.rol);
  const displayName = user?.nombre || user?.username || "";

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-white/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="h-11 w-11 lg:hidden" aria-label="Abrir navegación">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px] border-0 bg-sidebar-panel p-0 text-white">
            <DynamicSidebar onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="min-w-0 flex-1">
          <nav aria-label="Migas de pan" className="flex items-center gap-2 text-sm">
            <span className="hidden text-muted-foreground sm:inline">ConstructERP</span>
            <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/50 sm:inline" />
            <span className="truncate font-display font-semibold text-foreground">{pageTitle}</span>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-3 rounded-xl bg-muted/50 py-1.5 pl-1.5 pr-3 md:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              {getInitials(displayName)}
            </span>
            <div className="leading-tight">
              <p className="max-w-[160px] truncate text-sm font-semibold text-foreground">{displayName}</p>
              <p className="text-[11px] font-medium text-muted-foreground">{roleLabel}</p>
            </div>
          </div>

          <Button variant="ghost" onClick={logout} className="h-11 min-w-11 gap-2 px-3 text-muted-foreground hover:bg-muted hover:text-foreground sm:px-4" aria-label="Cerrar sesión">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Cerrar sesión</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
