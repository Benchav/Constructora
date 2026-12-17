// src/pages/Register.tsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AuthShell } from "@/components/layout/AuthShell";
import { BrandMark, BrandWordmark } from "@/components/layout/BrandMark";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
  User,
  UserCog,
} from "lucide-react";

const SOLICITUDES_KEY = "constructerp:solicitudes-acceso";

const ROLES = [
  "Gerente General",
  "Director de Proyectos",
  "Director Finanzas",
  "Director Comercial",
  "Jefe Oficina Tecnica",
  "Jefe de Logística",
  "Jefe de Obra",
  "Maestro de Obra",
  "Bodeguero",
  "RRHH",
  "Asistente Administrativo",
  "Operador de Maquinaria",
  "Albañil",
];

interface FormState {
  nombre: string;
  username: string;
  email: string;
  rol: string;
  password: string;
  confirmPassword: string;
}

const INITIAL_FORM: FormState = {
  nombre: "",
  username: "",
  email: "",
  rol: "",
  password: "",
  confirmPassword: "",
};

const Register = () => {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [generalError, setGeneralError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setGeneralError("");
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.nombre.trim().length < 3) next.nombre = "Ingresa tu nombre completo (mínimo 3 caracteres).";
    if (!/^[a-zA-Z0-9._-]{3,20}$/.test(form.username.trim()))
      next.username = "Usuario de 3 a 20 caracteres, sin espacios (letras, números, punto, guion).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Ingresa un correo electrónico válido.";
    if (!form.rol) next.rol = "Selecciona el rol que necesitas.";
    if (form.password.length < 6) next.password = "La contraseña debe tener al menos 6 caracteres.";
    if (form.password !== form.confirmPassword) next.confirmPassword = "Las contraseñas no coinciden.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    if (!validate()) {
      setGeneralError("Revisa los campos marcados antes de continuar.");
      return;
    }

    setSubmitting(true);
    try {
      const solicitud = {
        nombre: form.nombre.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        rol: form.rol,
        fecha: new Date().toISOString(),
      };
      const prev = JSON.parse(localStorage.getItem(SOLICITUDES_KEY) || "[]");
      localStorage.setItem(SOLICITUDES_KEY, JSON.stringify([...(Array.isArray(prev) ? prev : []), solicitud]));
      setSaved(true);
    } catch (err) {
      console.error("No se pudo guardar la solicitud local:", err);
      setGeneralError("No se pudo guardar la solicitud en este navegador. Inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  if (saved) {
    return (
      <AuthShell>
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          <BrandMark />
          <BrandWordmark />
        </div>

        <div className="animate-scale-in rounded-2xl border border-border/70 bg-card p-7 shadow-card">
          <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-success/10 text-success">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-success">Solicitud registrada</p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-foreground">¡Listo, {form.nombre.split(" ")[0]}!</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Guardamos tu solicitud en este dispositivo. En un entorno real, un administrador la revisa y crea la cuenta
            desde <span className="font-medium text-foreground">Gestión de Usuarios</span>.
          </p>

          <dl className="mt-5 space-y-2 rounded-xl bg-muted/50 p-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Usuario</dt>
              <dd className="truncate font-medium text-foreground">{form.username}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Correo</dt>
              <dd className="truncate font-medium text-foreground">{form.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Rol solicitado</dt>
              <dd className="text-right font-medium text-foreground">{form.rol}</dd>
            </div>
          </dl>

          <Alert className="mt-5 border-primary/20 bg-primary/[0.05]">
            <Info className="h-4 w-4 text-primary" />
            <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
              Modo demo: esta solicitud no se envía a un servidor ni crea una cuenta. Para explorar el sistema usa el
              acceso de demostración (<span className="font-medium text-foreground">ceo / 123</span>).
            </AlertDescription>
          </Alert>

          <Button asChild className="mt-6 h-11 w-full">
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
              Volver al inicio de sesión
            </Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="mb-8 flex items-center gap-3 lg:hidden">
        <BrandMark />
        <BrandWordmark />
      </div>

      <div className="mb-6">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary/80">Registro de usuario</p>
        <h1 className="font-display text-[28px] font-bold tracking-tight text-foreground">Solicitar <span className="text-gradient-brand">acceso</span></h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Completa tus datos y un administrador habilitará tu cuenta con el rol correspondiente.
        </p>
      </div>

      <Alert className="mb-5 border-primary/20 bg-primary/[0.05]">
        <Info className="h-4 w-4 text-primary" />
        <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
          Modo demo: la solicitud se guarda solo en este navegador. ¿Solo quieres ver el sistema?{" "}
          <Link to="/" className="font-semibold text-primary underline-offset-2 hover:underline">
            Entra con ceo / 123
          </Link>
          .
        </AlertDescription>
      </Alert>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre completo</Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
            <Input
              id="nombre"
              placeholder="Ej. Ana Martínez"
              className="h-11 pl-10"
              value={form.nombre}
              onChange={(e) => update("nombre", e.target.value)}
              disabled={submitting}
              aria-invalid={!!errors.nombre}
              autoComplete="name"
            />
          </div>
          {errors.nombre && <p className="text-xs text-destructive">{errors.nombre}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="reg-username">Usuario</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                id="reg-username"
                placeholder="ana.martinez"
                className="h-11 pl-10"
                value={form.username}
                onChange={(e) => update("username", e.target.value)}
                disabled={submitting}
                aria-invalid={!!errors.username}
                autoComplete="username"
              />
            </div>
            {errors.username && <p className="text-xs text-destructive">{errors.username}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reg-email">Correo</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                id="reg-email"
                type="email"
                placeholder="ana@empresa.com"
                className="h-11 pl-10"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                disabled={submitting}
                aria-invalid={!!errors.email}
                autoComplete="email"
              />
            </div>
            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reg-rol">Rol solicitado</Label>
          <Select value={form.rol} onValueChange={(value) => update("rol", value)} disabled={submitting}>
            <SelectTrigger id="reg-rol" className="h-11" aria-invalid={!!errors.rol}>
              <span className={form.rol ? "flex items-center gap-2" : "flex items-center gap-2 text-muted-foreground"}>
                <UserCog className="h-4 w-4 shrink-0 opacity-70" />
                <SelectValue placeholder="Selecciona tu rol" />
              </span>
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((rol) => (
                <SelectItem key={rol} value={rol}>
                  {rol}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.rol && <p className="text-xs text-destructive">{errors.rol}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="reg-password">Contraseña</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                placeholder="Mínimo 6"
                className="h-11 pl-10 pr-11"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                disabled={submitting}
                aria-invalid={!!errors.password}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reg-confirm">Confirmar contraseña</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                id="reg-confirm"
                type={showPassword ? "text" : "password"}
                placeholder="Repite la clave"
                className="h-11 pl-10"
                value={form.confirmPassword}
                onChange={(e) => update("confirmPassword", e.target.value)}
                disabled={submitting}
                aria-invalid={!!errors.confirmPassword}
                autoComplete="new-password"
              />
            </div>
            {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
          </div>
        </div>

        {generalError && (
          <Alert variant="destructive" className="border-destructive/30 bg-destructive/[0.06]">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{generalError}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="h-12 w-full" size="lg" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Enviando…
            </>
          ) : (
            <>
              Enviar solicitud
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link to="/" className="font-semibold text-primary underline-offset-4 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </AuthShell>
  );
};

export default Register;