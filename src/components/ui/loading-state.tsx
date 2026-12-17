import { cn } from "@/lib/utils";

interface LoadingStateProps {
  label?: string;
  variant?: "cards" | "table" | "list";
  className?: string;
}

export const LoadingState = ({ label = "Cargando información…", variant = "cards", className }: LoadingStateProps) => (
  <div className={cn("space-y-4", className)} role="status" aria-live="polite">
    <span className="sr-only">{label}</span>
    {variant === "cards" && (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-border/60 bg-card" />
        ))}
      </div>
    )}
    {variant === "table" && (
      <div className="space-y-2.5 rounded-2xl border border-border/60 bg-card p-5">
        <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-11 w-full animate-pulse rounded-lg bg-muted/70" />
        ))}
      </div>
    )}
    {variant === "list" && (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 w-full animate-pulse rounded-2xl border border-border/60 bg-card" />
        ))}
      </div>
    )}
  </div>
);
