import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type HeaderAccent = "blue" | "emerald" | "amber" | "violet" | "rose" | "cyan" | "indigo";

const ACCENTS: Record<HeaderAccent, { tile: string; eyebrow: string }> = {
  blue: { tile: "from-blue-500 to-indigo-600 shadow-blue-500/30", eyebrow: "text-blue-600" },
  emerald: { tile: "from-emerald-500 to-teal-600 shadow-emerald-500/30", eyebrow: "text-emerald-600" },
  amber: { tile: "from-amber-400 to-orange-500 shadow-amber-500/30", eyebrow: "text-amber-600" },
  violet: { tile: "from-violet-500 to-fuchsia-600 shadow-violet-500/30", eyebrow: "text-violet-600" },
  rose: { tile: "from-rose-500 to-pink-600 shadow-rose-500/30", eyebrow: "text-rose-600" },
  cyan: { tile: "from-cyan-400 to-sky-600 shadow-cyan-500/30", eyebrow: "text-cyan-700" },
  indigo: { tile: "from-indigo-500 to-blue-600 shadow-indigo-500/30", eyebrow: "text-indigo-600" },
};

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
  accent?: HeaderAccent;
}

export const PageHeader = ({ title, description, eyebrow, icon: Icon, actions, accent = "blue" }: PageHeaderProps) => {
  const palette = ACCENTS[accent];
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
              palette.tile,
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <p className={cn("mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em]", palette.eyebrow)}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {eyebrow}
            </p>
          )}
          <h1 className="text-balance font-display text-[22px] font-bold tracking-tight text-foreground sm:text-[28px]">
            {title}
          </h1>
          {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {actions && (
        <div className="flex w-full shrink-0 flex-col gap-2 [&>*]:w-full sm:w-auto sm:flex-row sm:items-center sm:[&>*]:w-auto">
          {actions}
        </div>
      )}
    </div>
  );
};
