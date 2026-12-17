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
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, User } from "lucide-react";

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
      <div className="mb-9 flex items-center gap-3 lg:hidden">
        <BrandMark />
        <BrandWordmark />
      </div>

      <div className="mb-7">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Acceso</p>
        <h1 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-foreground">Inicia sesión</h1>
        <p className="mt-1.5 text-[13px] text-muted-foreground">
          Ingresa con tus credenciales para continuar gestionando tus proyectos.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="username">Usuario</Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
            <Input
              id="username"
              type="text"
              placeholder="tu.usuario"
              autoComplete="username"
              className="h-10 pl-9"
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
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              className="h-10 pl-9 pr-11"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-0.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <span className="text-[11.5px] text-muted-foreground">¿Olvidaste tu contraseña? Contacta al administrador.</span>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="h-10 w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Ingresando…
            </>
          ) : (
            <>
              Entrar
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 rounded-lg border border-border bg-muted/40 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Acceso de demostración</p>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="text-[12px] font-medium text-foreground underline decoration-border underline-offset-2 transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            Rellenar
          </button>
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
          <span>
            Usuario <code className="ml-1 rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">ceo</code>
          </span>
          <span>
            Contraseña <code className="ml-1 rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">123</code>
          </span>
        </p>
      </div>

      <p className="mt-6 text-center text-[13px] text-muted-foreground">
        ¿No tienes cuenta?{" "}
        <Link to="/registro" className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground">
          Solicitar acceso
        </Link>
      </p>
    </AuthShell>
  );
};

export default Login;