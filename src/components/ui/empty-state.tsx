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
      "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center",
      className,
    )}
  >
    <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-card">
      <Icon className="h-4 w-4" />
    </span>
    <div>
      <p className="text-[13px] font-medium text-foreground">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-sm text-[13px] text-muted-foreground">{description}</p>}
    </div>
    {action}
  </div>
);
