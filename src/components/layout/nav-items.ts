import {
  LayoutDashboard,
  Building2,
  Trophy,
  HardHat,
  DollarSign,
  Truck,
  Package,
  ShoppingCart,
  ClipboardList,
  FileText,
  CheckCircle,
  Shield,
  Briefcase,
  FileStack,
  Users,
  UserCog,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: string[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Dirección",
    items: [
      {
        label: "Panel General",
        path: "/dashboard",
        icon: LayoutDashboard,
        roles: ["CEO", "Gerente General", "Director de Proyectos", "Director Finanzas", "Director Comercial", "Jefe Oficina Tecnica"],
      },
      { label: "Todos los Proyectos", path: "/proyectos", icon: Building2, roles: ["CEO", "Gerente General", "Director de Proyectos"] },
      { label: "Mi Proyecto", path: "/mi-proyecto", icon: HardHat, roles: ["Jefe de Obra", "Maestro de Obra"] },
      { label: "Portafolio", path: "/portafolio", icon: Trophy, roles: ["CEO", "Gerente General"] },
    ],
  },
  {
    title: "Finanzas y recursos",
    items: [
      { label: "Finanzas", path: "/finanzas", icon: DollarSign, roles: ["CEO", "Gerente General", "Director Finanzas", "Asistente Administrativo"] },
      { label: "Órdenes de Compra", path: "/compras", icon: Truck, roles: ["CEO", "Gerente General", "Jefe de Logística"] },
      { label: "Inventario Total", path: "/inventario-total", icon: Package, roles: ["CEO", "Gerente General", "Director de Proyectos", "Jefe de Logística"] },
      { label: "Inventario Mi Obra", path: "/inventario", icon: ShoppingCart, roles: ["Jefe de Obra", "Bodeguero"] },
    ],
  },
  {
    title: "Operación de obra",
    items: [
      { label: "Reportes Diarios", path: "/reportes", icon: ClipboardList, roles: ["Jefe de Obra", "Maestro de Obra"] },
      {
        label: "Planos y Docs",
        path: "/planos",
        icon: FileText,
        roles: ["CEO", "Gerente General", "Director de Proyectos", "Jefe Oficina Tecnica", "Jefe de Obra", "Maestro de Obra", "Albañil", "Operador de Maquinaria"],
      },
      { label: "Control de Calidad", path: "/calidad", icon: CheckCircle, roles: ["Director de Proyectos", "Jefe Oficina Tecnica", "Jefe de Obra"] },
      { label: "Seguridad y EPP", path: "/seguridad", icon: Shield, roles: ["Director de Proyectos", "Jefe de Obra", "Maestro de Obra"] },
    ],
  },
  {
    title: "Comercial",
    items: [
      { label: "Licitaciones", path: "/licitaciones", icon: Briefcase, roles: ["CEO", "Gerente General", "Director Comercial"] },
      { label: "Solicitudes", path: "/solicitudes", icon: FileStack, roles: ["CEO", "Gerente General", "Director de Proyectos", "Director Finanzas", "Jefe de Obra"] },
    ],
  },
  {
    title: "Administración",
    items: [
      { label: "Gestión de Personal", path: "/rrhh", icon: Users, roles: ["CEO", "Gerente General", "RRHH"] },
      { label: "Gestión de Usuarios", path: "/usuarios", icon: UserCog, roles: ["CEO", "Gerente General"] },
    ],
  },
];

export const normalizeRole = (text?: string) =>
  (text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const getVisibleNavGroups = (rol?: string): NavGroup[] => {
  const userRolNorm = normalizeRole(rol);
  if (userRolNorm === "ceo" || userRolNorm === "gerente general") return NAV_GROUPS;

  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.roles.some((r) => normalizeRole(r) === userRolNorm)),
  })).filter((group) => group.items.length > 0);
};

const ROLE_LABELS: Record<string, string> = {
  ceo: "CEO",
  "gerente general": "Gerente General",
  "director de proyectos": "Director de Proyectos",
  "director finanzas": "Director de Finanzas",
  "director comercial": "Director Comercial",
  "jefe oficina tecnica": "Jefe de Oficina Técnica",
  "jefe de logistica": "Jefe de Logística",
  "jefe de obra": "Jefe de Obra",
  "maestro de obra": "Maestro de Obra",
  bodeguero: "Bodeguero",
  rrhh: "Recursos Humanos",
  "asistente administrativo": "Asistente Administrativo",
  "operador de maquinaria": "Operador de Maquinaria",
  albanil: "Albañil",
};

export const formatRole = (rol?: string) => {
  const norm = normalizeRole(rol);
  if (!norm) return "";
  if (ROLE_LABELS[norm]) return ROLE_LABELS[norm];
  return norm
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

export const getInitials = (name?: string) => {
  const parts = (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const getPageTitle = (pathname: string): string => {
  if (pathname.startsWith("/proyecto/")) return "Detalle de proyecto";
  for (const group of NAV_GROUPS) {
    const match = group.items.find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`));
    if (match) return match.label;
  }
  if (pathname === "/registro") return "Solicitar acceso";
  return "ConstructERP";
};
