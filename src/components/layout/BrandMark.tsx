import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  iconClassName?: string;
}

export const BrandMark = ({ className, iconClassName }: BrandMarkProps) => (
  <span
    className={cn(
      "relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary via-primary to-[hsl(219_76%_22%)] text-primary-foreground shadow-sm ring-1 ring-white/20",
      className,
    )}
    aria-hidden="true"
  >
    <Building2 className={cn("h-5 w-5", iconClassName)} />
    <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-brand-accent/90 blur-[6px]" />
  </span>
);

export const BrandWordmark = ({ className, inverted = false }: { className?: string; inverted?: boolean }) => (
  <div className={cn("leading-tight", className)}>
    <p className={cn("font-display text-[15px] font-extrabold tracking-tight", inverted ? "text-white" : "text-foreground")}>
      Construct<span className={inverted ? "text-brand-accent" : "text-primary"}>ERP</span>
    </p>
    <p className={cn("text-[10px] font-semibold uppercase tracking-[0.18em]", inverted ? "text-white/45" : "text-muted-foreground")}>
      Gestión de obra
    </p>
  </div>
);
