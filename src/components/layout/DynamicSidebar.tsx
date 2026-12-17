import { NavLink } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { getVisibleNavGroups } from "./nav-items";
import { BrandMark, BrandWordmark } from "./BrandMark";

interface DynamicSidebarProps {
  onNavigate?: () => void;
}

export const DynamicSidebar = ({ onNavigate }: DynamicSidebarProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <aside className="flex h-full w-full flex-col bg-sidebar-panel">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <BrandMark />
          <BrandWordmark inverted />
        </div>
        <div className="space-y-3 px-5 py-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 animate-pulse rounded-lg bg-white/[0.06]" />
          ))}
        </div>
      </aside>
    );
  }

  if (!user) return null;

  const groups = getVisibleNavGroups(user.rol);

  return (
    <aside className="flex h-full w-full flex-col bg-sidebar-panel text-sidebar-foreground">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-[14px]">
        <BrandMark />
        <BrandWordmark inverted />
      </div>

      <nav aria-label="Navegación principal" className="sidebar-scroll flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">{group.title}</p>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition-colors",
                        isActive
                          ? "bg-gradient-to-r from-white/[0.16] to-white/[0.04] text-white shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.08)]"
                          : "text-sidebar-foreground/80 hover:bg-white/[0.06] hover:text-white",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-amber-300 to-orange-500 shadow-[0_0_12px_hsl(36_96%_58%/0.8)]" />
                        )}
                        <item.icon
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            isActive ? "text-brand-accent" : "text-sidebar-foreground/65 group-hover:text-brand",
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

      <div className="border-t border-white/10 px-5 py-4">
        <div className="flex items-center gap-2 text-[11px] text-white/60">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400/70" />
          </span>
          Entorno de demostración · v1.0
        </div>
      </div>
    </aside>
  );
};
