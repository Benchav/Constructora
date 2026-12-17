import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type KpiTone = "primary" | "success" | "warning" | "destructive" | "violet" | "cyan" | "rose" | "neutral";

const TONES: Record<KpiTone, { tile: string; bar: string; glow: string }> = {
  primary: {
    tile: "from-blue-500 to-indigo-600 shadow-blue-500/30",
    bar: "from-blue-500 to-indigo-600",
    glow: "bg-blue-500/20",
  },
  success: {
    tile: "from-emerald-500 to-teal-600 shadow-emerald-500/30",
    bar: "from-emerald-500 to-teal-600",
    glow: "bg-emerald-500/20",
  },
  warning: {
    tile: "from-amber-400 to-orange-500 shadow-amber-500/30",
    bar: "from-amber-400 to-orange-500",
    glow: "bg-amber-500/20",
  },
  destructive: {
    tile: "from-rose-500 to-red-600 shadow-rose-500/30",
    bar: "from-rose-500 to-red-600",
    glow: "bg-rose-500/20",
  },
  violet: {
    tile: "from-violet-500 to-fuchsia-600 shadow-violet-500/30",
    bar: "from-violet-500 to-fuchsia-600",
    glow: "bg-violet-500/20",
  },
  cyan: {
    tile: "from-cyan-400 to-sky-600 shadow-cyan-500/30",
    bar: "from-cyan-400 to-sky-600",
    glow: "bg-cyan-500/20",
  },
  rose: {
    tile: "from-pink-500 to-rose-600 shadow-pink-500/30",
    bar: "from-pink-500 to-rose-600",
    glow: "bg-pink-500/20",
  },
  neutral: {
    tile: "from-slate-400 to-slate-600 shadow-slate-500/25",
    bar: "from-slate-400 to-slate-600",
    glow: "bg-slate-400/20",
  },
};

interface KpiCardProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
  tone?: KpiTone;
  valueClassName?: string;
  className?: string;
}

export const KpiCard = ({ label, value, hint, icon: Icon, tone = "primary", valueClassName, className }: KpiCardProps) => {
  const palette = TONES[tone];
  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover",
        className,
      )}
    >
      <span
        className={cn("pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full blur-2xl", palette.glow)}
        aria-hidden="true"
      />
      <span
        className={cn("absolute inset-y-4 left-0 w-1 rounded-r-full bg-gradient-to-b", palette.bar)}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-1.5 p-4 pl-4 sm:gap-2 sm:p-5 sm:pl-6">
        <div className="min-w-0">
          <p className="text-[9.5px] font-bold uppercase leading-tight tracking-wide text-muted-foreground sm:text-[11px] sm:tracking-wider">
            {label}
          </p>
          <p
            className={cn(
              "tabular mt-2 font-display text-[22px] font-bold leading-none tracking-tight text-foreground sm:text-[30px]",
              valueClassName,
            )}
          >
            {value}
          </p>
          {hint && <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground sm:mt-2 sm:text-xs">{hint}</p>}
        </div>
        {Icon && (
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-md sm:h-11 sm:w-11 sm:rounded-xl",
              palette.tile,
            )}
          >
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
        )}
      </div>
    </Card>
  );
};
