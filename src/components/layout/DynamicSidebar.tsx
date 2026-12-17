import { NavLink } from "react-router-dom";
import { ChevronsUpDown } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { getVisibleNavGroups } from "./nav-items";
import { BrandMark } from "./BrandMark";

interface DynamicSidebarProps {
  onNavigate?: () => void;
}

export const DynamicSidebar = ({ onNavigate }: DynamicSidebarProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <aside className="flex h-full w-full flex-col bg-sidebar-panel">
        <div className="flex h-14 items-center gap-2.5 border-b border-white/[0.07] px-3.5">
          <span className="h-8 w-8 animate-pulse rounded-lg bg-white/[0.08]" />
          <div className="space-y-1.5">
            <span className="block h-2.5 w-24 animate-pulse rounded bg-white/[0.08]" />
            <span className="block h-2 w-16 animate-pulse rounded bg-white/[0.05]" />
          </div>
        </div>
        <div className="space-y-1.5 px-3 py-4">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-8 animate-pulse rounded-lg bg-white/[0.05]" />
          ))}
        </div>
      </aside>
    );
  }

  if (!user) return null;

  const groups = getVisibleNavGroups(user.rol);

  return (
    <aside className="flex h-full w-full flex-col bg-sidebar-panel text-sidebar-foreground">
      {/* Workspace switcher */}
      <div className="flex h-14 items-center gap-2.5 border-b border-white/[0.07] px-3.5">
        <BrandMark className="h-8 w-8 rounded-lg bg-white/[0.09] text-white ring-1 ring-white/10" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px] font-medium text-white">Constructora Riki</p>
          <p className="truncate text-[11px] text-white/55">ConstructERP · Demo</p>
        </div>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-white/35" aria-hidden="true" />
      </div>

      <nav aria-label="Navegación principal" className="sidebar-scroll flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/50">{group.title}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150",
                        isActive
                          ? "bg-white/[0.075] text-white"
                          : "text-white/70 hover:bg-white/[0.05] hover:text-white",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r-full bg-cobalt" aria-hidden="true" />
                        )}
                        <item.icon
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            isActive ? "text-white" : "text-white/55 group-hover:text-white/85",
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.07] px-4 py-3">
        <div className="flex items-center gap-2 text-[11px] text-white/55">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" aria-hidden="true" />
          Entorno de demostración · v1.0
        </div>
      </div>
    </aside>
  );
};