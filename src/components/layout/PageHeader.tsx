import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type HeaderAccent = "blue" | "emerald" | "amber" | "violet" | "rose" | "cyan" | "indigo";

const DOTS: Record<HeaderAccent, string> = {
  blue: "bg-cobalt",
  emerald: "bg-success",
  amber: "bg-warning",
  violet: "bg-cobalt",
  rose: "bg-destructive",
  cyan: "bg-[hsl(var(--chart-3))]",
  indigo: "bg-cobalt",
};

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
  accent?: HeaderAccent;
}

export const PageHeader = ({ title, description, eyebrow, icon: Icon, actions, accent = "blue" }: PageHeaderProps) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div className="min-w-0">
      {eyebrow && (
        <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.09em] text-muted-foreground">
          <span className={cn("h-1.5 w-1.5 rounded-full", DOTS[accent])} />
          {eyebrow}
        </p>
      )}
      <div className="flex items-center gap-2.5">
        {Icon && <Icon className="hidden h-[18px] w-[18px] shrink-0 text-muted-foreground/70 sm:block" />}
        <h1 className="text-balance font-display text-[22px] font-semibold tracking-[-0.02em] text-foreground sm:text-[25px]">
          {title}
        </h1>
      </div>
      {description && <p className="mt-1 max-w-2xl text-[13px] text-muted-foreground">{description}</p>}
    </div>
    {actions && (
      <div className="flex w-full shrink-0 flex-col gap-2 [&>*]:w-full sm:w-auto sm:flex-row sm:items-center sm:[&>*]:w-auto">
        {actions}
      </div>
    )}
  </div>
);