import { ReactNode } from "react";
import { BarChart3, Layers, ShieldCheck } from "lucide-react";
import { BrandMark, BrandWordmark } from "./BrandMark";

const FEATURES = [
  { icon: Layers, title: "16 módulos integrados", desc: "Proyectos, finanzas, inventario, planos, calidad y más." },
  { icon: ShieldCheck, title: "Acceso por roles", desc: "Cada colaborador ve exactamente lo que le corresponde." },
  { icon: BarChart3, title: "Control en tiempo real", desc: "Avance de obra, presupuesto y flujo de caja al día." },
];

interface AuthShellProps {
  children: ReactNode;
}

export const AuthShell = ({ children }: AuthShellProps) => (
  <div className="grid min-h-screen w-full bg-background lg:grid-cols-[1.05fr_1fr]">
    <aside className="relative hidden overflow-hidden bg-sidebar-panel px-10 py-10 lg:flex lg:flex-col lg:justify-between xl:px-16">
      <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-[hsl(219_76%_42%)]/30 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-20 right-0 h-72 w-72 rounded-full bg-brand-accent/10 blur-3xl" aria-hidden="true" />

      <div className="relative flex items-center gap-3">
        <BrandMark className="h-11 w-11" />
        <BrandWordmark inverted />
      </div>

      <div className="relative max-w-lg">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          ERP para constructoras
        </p>
        <h2 className="text-balance font-display text-[34px] font-extrabold leading-[1.15] tracking-tight text-white xl:text-[40px]">
          Cada obra bajo control,{" "}
          <span className="text-brand-accent">de la planificación a la entrega.</span>
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-white/60">
          Proyectos, presupuesto, inventario, personal y calidad en una sola plataforma pensada para el ritmo real de la
          construcción.
        </p>

        <ul className="mt-8 space-y-4">
          {FEATURES.map((feature) => (
            <li key={feature.title} className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-brand">
                <feature.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white/90">{feature.title}</p>
                <p className="text-[13px] text-white/60">{feature.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-white/55">© {new Date().getFullYear()} ConstructERP · Demo de portafolio</p>
    </aside>

    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-primary/[0.06] to-transparent" aria-hidden="true" />
      <div className="relative w-full max-w-[420px] animate-fade-up">{children}</div>
      <p className="relative mt-8 text-center text-xs text-muted-foreground lg:hidden">
        ConstructERP · Demo de portafolio
      </p>
    </main>
  </div>
);
