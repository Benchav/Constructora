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
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl border border-border bg-card" />
        ))}
      </div>
    )}
    {variant === "table" && (
      <div className="space-y-2 rounded-xl border border-border bg-card p-4">
        <div className="h-7 w-full animate-pulse rounded-md bg-muted" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-9 w-full animate-pulse rounded-md bg-muted/60" />
        ))}
      </div>
    )}
    {variant === "list" && (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 w-full animate-pulse rounded-xl border border-border bg-card" />
        ))}
      </div>
    )}
  </div>
);
