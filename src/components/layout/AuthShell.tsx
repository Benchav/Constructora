import { ReactNode } from "react";
import { BrandMark, BrandWordmark } from "./BrandMark";

const PRINCIPLES = [
  { n: "01", title: "16 módulos, un solo lugar", desc: "Proyectos, presupuesto, inventario, planos, calidad y personal." },
  { n: "02", title: "Permisos por rol", desc: "Cada colaborador ve exactamente lo que le corresponde." },
  { n: "03", title: "Datos al día", desc: "Avance de obra, flujo de caja y solicitudes en tiempo real." },
];

interface AuthShellProps {
  children: ReactNode;
}

export const AuthShell = ({ children }: AuthShellProps) => (
  <div className="grid min-h-screen w-full bg-background lg:grid-cols-[1.08fr_1fr]">
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-sidebar-panel lg:flex">
      <div className="bg-blueprint pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative flex items-center gap-3 px-10 py-8 xl:px-16">
        <BrandMark className="h-9 w-9 rounded-lg bg-white/[0.09] text-white ring-1 ring-white/10" iconClassName="h-[18px] w-[18px]" />
        <BrandWordmark inverted />
      </div>

      <div className="relative max-w-[540px] px-10 pb-4 xl:px-16">
        <p className="mb-5 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white/55">
          <span className="h-1.5 w-1.5 rounded-full bg-cobalt" aria-hidden="true" />
          ERP para constructoras
        </p>
        <h2 className="text-balance font-display text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-white xl:text-[44px]">
          Cada obra bajo control.
          <span className="block text-white/55">De la planificación a la entrega.</span>
        </h2>
        <p className="mt-5 max-w-md text-[14px] leading-relaxed text-white/65">
          Proyectos, presupuesto, inventario, personal y calidad en una sola plataforma pensada para el ritmo real de la
          construcción.
        </p>

        <div className="mt-10 divide-y divide-white/[0.08] border-t border-white/[0.08]">
          {PRINCIPLES.map((principle) => (
            <div key={principle.n} className="grid grid-cols-[34px_1fr] gap-4 py-4">
              <span className="font-mono text-[11px] leading-6 text-white/45">{principle.n}</span>
              <div>
                <p className="text-[13px] font-medium text-white/90">{principle.title}</p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-white/60">{principle.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="relative px-10 py-8 text-[11px] text-white/45 xl:px-16">
        © {new Date().getFullYear()} ConstructERP · Demo de portafolio
      </p>
    </aside>

    <main className="relative flex min-h-screen flex-col items-center justify-center border-border px-4 py-10 sm:px-8 lg:border-l">
      <div className="w-full max-w-[380px] animate-fade-up">{children}</div>
      <p className="mt-8 text-center text-[11px] text-muted-foreground lg:hidden">ConstructERP · Demo de portafolio</p>
    </main>
  </div>
);