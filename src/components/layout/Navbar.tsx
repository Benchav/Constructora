import { useLocation } from "react-router-dom";
import { ChevronRight, ChevronsUpDown, LogOut, Search } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { formatRole, getInitials, getPageTitle } from "./nav-items";
import { openCommandPalette } from "./CommandPalette";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const pageTitle = getPageTitle(location.pathname);
  const roleLabel = formatRole(user?.rol);
  const displayName = user?.nombre || user?.username || "";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="min-w-0 flex-1">
          <nav aria-label="Migas de pan" className="flex items-center gap-1.5 text-[13px]">
            <span className="hidden text-muted-foreground/70 sm:inline">Constructora Riki</span>
            <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/40 sm:inline" />
            <span className="truncate font-medium text-foreground">{pageTitle}</span>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={openCommandPalette}
            className="hidden h-9 w-64 items-center gap-2 rounded-lg border border-border bg-card px-3 text-[13px] text-muted-foreground shadow-[0_1px_2px_0_hsl(224_24%_10%/0.03)] transition-colors hover:border-foreground/20 hover:text-foreground md:flex"
            aria-label="Buscar o ir a…"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1 truncate text-left">Buscar o ir a…</span>
            <kbd className="kbd">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={openCommandPalette}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
            aria-label="Buscar"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <span className="mx-0.5 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-11 items-center gap-2 rounded-lg px-1.5 text-left transition-colors hover:bg-muted sm:h-9 sm:px-2"
                aria-label="Menú de usuario"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-foreground text-[10px] font-semibold text-background">
                  {getInitials(displayName)}
                </span>
                <span className="hidden min-w-0 leading-tight lg:block">
                  <span className="block max-w-[140px] truncate text-[13px] font-medium text-foreground">{displayName}</span>
                  <span className="block text-[11px] leading-tight text-muted-foreground">{roleLabel}</span>
                </span>
                <ChevronsUpDown className="hidden h-3.5 w-3.5 text-muted-foreground/60 lg:block" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60 rounded-xl p-1.5 shadow-pop">
              <DropdownMenuLabel className="px-2 py-1.5 font-normal">
                <p className="truncate text-[13px] font-medium text-foreground">{displayName}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {user?.username ? `@${user.username} · ` : ""}
                  {roleLabel}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem onClick={logout} className="cursor-pointer gap-2 rounded-lg px-2 py-2 text-[13px] focus:bg-muted">
                <LogOut className="h-4 w-4 text-muted-foreground" />
                Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};
