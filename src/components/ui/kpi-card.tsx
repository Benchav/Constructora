import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type KpiTone = "primary" | "success" | "warning" | "destructive" | "violet" | "cyan" | "rose" | "neutral";

const DOTS: Record<KpiTone, string> = {
  primary: "bg-cobalt",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  violet: "bg-cobalt",
  cyan: "bg-[hsl(var(--chart-3))]",
  rose: "bg-destructive",
  neutral: "bg-muted-foreground/50",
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

export const KpiCard = ({ label, value, hint, icon: Icon, tone = "primary", valueClassName, className }: KpiCardProps) => (
  <Card className={cn("p-4 sm:p-5", className)}>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="flex items-start gap-1.5 text-[11px] font-medium uppercase leading-tight tracking-[0.07em] text-muted-foreground">
          <span className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", DOTS[tone])} />
          <span className="min-w-0">{label}</span>
        </p>
        <p
          className={cn(
            "tabular mt-2 font-display text-[26px] font-semibold leading-none tracking-[-0.02em] text-foreground sm:text-[28px]",
            valueClassName,
          )}
        >
          {value}
        </p>
        {hint && <p className="mt-2 text-xs leading-snug text-muted-foreground">{hint}</p>}
      </div>
      {Icon && (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
          <Icon className="h-4 w-4" />
        </span>
      )}
    </div>
  </Card>
);