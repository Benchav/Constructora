import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState = ({ icon: Icon = Inbox, title, description, action, className }: EmptyStateProps) => (
  <div
    className={cn(
      "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center",
      className,
    )}
  >
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-muted-foreground shadow-sm ring-1 ring-border/70">
      <Icon className="h-5 w-5" />
    </span>
    <div>
      <p className="font-display text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
    </div>
    {action}
  </div>
);
