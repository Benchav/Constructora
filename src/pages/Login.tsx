// src/pages/Login.tsx
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AuthShell } from "@/components/layout/AuthShell";
import { BrandMark, BrandWordmark } from "@/components/layout/BrandMark";
import { normalizeRole } from "@/components/layout/nav-items";
import { AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, Loader2, Lock, User } from "lucide-react";

const DEMO_USER = "ceo";
const DEMO_PASSWORD = "123";

const getRedirectPathFromNormalizedRole = (normRole: string): string => {
  if (!normRole) return "/dashboard";
  if (["ceo", "gerente general", "director de proyectos", "director finanzas", "director comercial", "jefe oficina tecnica"].includes(normRole))
    return "/dashboard";
  if (["jefe de obra", "maestro de obra"].includes(normRole)) return "/mi-proyecto";
  if (normRole === "bodeguero") return "/inventario";
  if (normRole === "jefe de logistica") return "/compras";
  if (normRole === "rrhh") return "/rrhh";
  if (normRole === "asistente administrativo") return "/finanzas";
  if (["albanil", "operador de maquinaria"].includes(normRole)) return "/planos";
  return "/dashboard";
};

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || null;

  useEffect(() => {
    if (!authLoading && user) {
      navigate(from || getRedirectPathFromNormalizedRole(normalizeRole(user.rol)), { replace: true });
    }
  }, [authLoading, user, from, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userData: any = await login(username, password);
      if (userData) {
        const rolRaw = userData.rol || userData.role || userData?.perfil || "";
        const path = from || getRedirectPathFromNormalizedRole(normalizeRole(rolRaw));
        navigate(path, { replace: true });
      } else {
        setError("Usuario o contraseña incorrectos");
      }
    } catch (err: any) {
      console.error("Error en login:", err);
      setError(err.message || "Usuario o contraseña incorrectos");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setUsername(DEMO_USER);
    setPassword(DEMO_PASSWORD);
    setError("");
  };

  return (
    <AuthShell>
      <div className="mb-8 flex items-center gap-3 lg:hidden">
        <BrandMark />
        <BrandWordmark />
      </div>

      <div className="mb-7">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary/80">Acceso al sistema</p>
        <h1 className="font-display text-[28px] font-bold tracking-tight text-foreground">Bienvenido de <span className="text-gradient-brand">nuevo</span></h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Ingresa con tus credenciales para continuar gestionando tus proyectos.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="space-y-2">
          <Label htmlFor="username">Usuario</Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
            <Input
              id="username"
              type="text"
              placeholder="tu.usuario"
              autoComplete="username"
              className="h-12 pl-10"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              className="h-12 pl-10 pr-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="border-destructive/30 bg-destructive/[0.06]">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="h-12 w-full text-sm" size="lg" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Ingresando…
            </>
          ) : (
            <>
              Ingresar
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-primary/25 bg-primary/[0.04] p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <KeyRound className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">Acceso de demostración</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Usuario <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground ring-1 ring-border">ceo</code>{" "}
              · Contraseña <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground ring-1 ring-border">123</code>
            </p>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Usar credenciales demo
            </button>
          </div>
        </div>
      </div>

      <div className="mt-7 flex flex-col items-center gap-2 text-sm">
        <span className="text-muted-foreground">¿No tienes una cuenta?</span>
        <Button asChild variant="outline" className="h-11 w-full">
          <Link to="/registro">Solicitar acceso</Link>
        </Button>
      </div>
    </AuthShell>
  );
};

export default Login;