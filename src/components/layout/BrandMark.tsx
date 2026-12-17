import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  iconClassName?: string;
}

export const BrandMark = ({ className, iconClassName }: BrandMarkProps) => (
  <span
    className={cn(
      "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#0e1015] shadow-sm",
      className,
    )}
    aria-hidden="true"
  >
    <Building2 className={cn("h-4 w-4", iconClassName)} />
  </span>
);

export const BrandWordmark = ({ className, inverted = false }: { className?: string; inverted?: boolean }) => (
  <div className={cn("leading-tight", className)}>
    <p className={cn("font-display text-[14px] font-semibold tracking-[-0.01em]", inverted ? "text-white" : "text-foreground")}>
      Construct<span className={inverted ? "text-white/50" : "text-muted-foreground"}>ERP</span>
    </p>
    <p className={cn("text-[10px] font-medium uppercase tracking-[0.12em]", inverted ? "text-white/55" : "text-muted-foreground")}>
      Gestión de obra
    </p>
  </div>
);