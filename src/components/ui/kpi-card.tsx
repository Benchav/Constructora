import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type KpiTone = "primary" | "success" | "warning" | "destructive" | "neutral";

const TONES: Record<KpiTone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
  neutral: "bg-muted text-muted-foreground",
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
  <Card className={cn("transition-shadow duration-300 hover:shadow-card-hover", className)}>
    <div className="flex items-start justify-between gap-3 p-5">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className={cn("tabular mt-2.5 font-display text-[28px] font-bold leading-none tracking-tight text-foreground", valueClassName)}>
          {value}
        </p>
        {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
      </div>
      {Icon && (
        <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", TONES[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      )}
    </div>
  </Card>
);
