import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { ChevronRight, LogOut } from "lucide-react";
import { formatRole, getInitials, getPageTitle } from "./nav-items";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const pageTitle = getPageTitle(location.pathname);
  const roleLabel = formatRole(user?.rol);
  const displayName = user?.nombre || user?.username || "";

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-white/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="min-w-0 flex-1">
          <nav aria-label="Migas de pan" className="flex items-center gap-2 text-sm">
            <span className="hidden text-muted-foreground sm:inline">ConstructERP</span>
            <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/50 sm:inline" />
            <span className="truncate font-display font-semibold text-foreground">{pageTitle}</span>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white shadow-md shadow-blue-500/25 md:hidden"
            aria-hidden="true"
          >
            {getInitials(displayName)}
          </span>

          <div className="hidden items-center gap-3 rounded-xl border border-border/70 bg-muted/40 py-1.5 pl-1.5 pr-3 md:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white shadow-sm">
              {getInitials(displayName)}
            </span>
            <div className="leading-tight">
              <p className="max-w-[160px] truncate text-sm font-semibold text-foreground">{displayName}</p>
              <p className="text-[11px] font-medium text-muted-foreground">{roleLabel}</p>
            </div>
          </div>

          <Button
            variant="ghost"
            onClick={logout}
            className="h-11 min-w-11 gap-2 px-3 text-muted-foreground hover:bg-muted hover:text-foreground sm:px-4"
            aria-label="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Cerrar sesión</span>
          </Button>
        </div>
      </div>
      <div
        className="h-[2px] w-full bg-gradient-to-r from-blue-600 via-cyan-400 to-amber-400 opacity-80"
        aria-hidden="true"
      />
    </header>
  );
};
