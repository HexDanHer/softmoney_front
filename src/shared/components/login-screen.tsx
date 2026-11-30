"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  WalletCards,
} from "lucide-react";

type LoginScreenProps = {
  onLogin: (identifier: string, password: string) => Promise<void>;
  onRegister: (username: string, email: string, password: string) => Promise<void>;
};

export function LoginScreen({ onLogin, onRegister }: LoginScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      if (mode === "login") {
        await onLogin(identifier, password);
      } else {
        await onRegister(username, email, password);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "No se pudo autenticar en SoftMoney.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function enterDemo() {
    setMode("login");
    setIdentifier("demo@softmoney.local");
    setPassword("presentacion");
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      await onLogin("demo@softmoney.local", "presentacion");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión con la cuenta demo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-4 py-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border bg-card shadow-xl lg:min-h-[600px] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#15352b] p-10 text-white lg:flex">
          <div className="absolute -right-20 top-20 size-80 rounded-full border border-white/10" />
          <div className="absolute -right-4 top-36 size-48 rounded-full border border-white/10" />
          <div className="relative flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
              <WalletCards className="size-6" aria-hidden="true" />
            </span>
            <span className="text-xl font-semibold tracking-tight">SoftMoney</span>
          </div>
          <div className="relative max-w-md">
            <p className="text-xs font-semibold tracking-[0.18em] text-emerald-200">
              GESTIÓN INTEGRAL
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight">
              Finanzas y talento, trabajando juntos.
            </h1>
            <p className="mt-4 text-sm leading-6 text-white/70">
              Un espacio unificado conectado con Django REST y JWT para organizar el inventario, acompañar a las personas y tomar mejores decisiones.
            </p>
            <div className="mt-9 grid gap-3 text-sm text-white/80 sm:grid-cols-2">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
                <WalletCards className="size-4 text-emerald-200" aria-hidden="true" />
                Contabilidad e inventario
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
                <BriefcaseBusiness className="size-4 text-emerald-200" aria-hidden="true" />
                Gestión de personal
              </div>
            </div>
          </div>
          <p className="relative text-xs text-white/45">
            SoftMoney · Plataforma de gestión empresarial
          </p>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
                <WalletCards className="size-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold">SoftMoney</span>
            </div>

            <p className="text-xs font-semibold tracking-[0.16em] text-primary">
              {mode === "login" ? "BIENVENIDO" : "NUEVA CUENTA"}
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {mode === "login"
                ? "Ingresa tus credenciales para acceder a tus módulos."
                : "Registra un usuario en el backend de SoftMoney."}
            </p>

            <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
              {mode === "login" ? (
                <label className="grid gap-2 text-sm font-medium" htmlFor="softmoney-identifier">
                  Usuario o correo electrónico
                  <span className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <input
                      id="softmoney-identifier"
                      name="identifier"
                      autoComplete="username"
                      required
                      value={identifier}
                      onChange={(event) => setIdentifier(event.target.value)}
                      className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                      placeholder="demo o demo@softmoney.local"
                    />
                  </span>
                </label>
              ) : (
                <>
                  <label className="grid gap-2 text-sm font-medium" htmlFor="softmoney-username">
                    Usuario
                    <span className="relative">
                      <UserRound
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <input
                        id="softmoney-username"
                        name="username"
                        autoComplete="username"
                        required
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                        placeholder="ej. ana.gomez"
                      />
                    </span>
                  </label>

                  <label className="grid gap-2 text-sm font-medium" htmlFor="softmoney-email">
                    Correo electrónico
                    <span className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <input
                        id="softmoney-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                        placeholder="nombre@empresa.com"
                      />
                    </span>
                  </label>
                </>
              )}

              <label className="grid gap-2 text-sm font-medium" htmlFor="softmoney-password">
                Contraseña
                <span className="relative">
                  <LockKeyhole
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="softmoney-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-11 w-full rounded-lg border bg-background pl-10 pr-11 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                    placeholder="Ingresa tu contraseña"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted"
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </span>
              </label>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? "Procesando..."
                  : mode === "login"
                    ? "Entrar a SoftMoney"
                    : "Registrar y entrar"}
                {!isSubmitting && <ArrowRight className="size-4" aria-hidden="true" />}
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              {mode === "login" ? "¿Aún no tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setMode((current) => (current === "login" ? "register" : "login"));
                  setErrorMessage("");
                }}
                className="font-semibold text-primary hover:underline"
              >
                {mode === "login" ? "Crear una cuenta" : "Iniciar sesión"}
              </button>
            </p>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              o
              <span className="h-px flex-1 bg-border" />
            </div>
            <button
              type="button"
              onClick={enterDemo}
              disabled={isSubmitting}
              className="h-10 w-full rounded-lg border bg-background px-4 text-sm font-medium transition hover:border-primary hover:text-primary disabled:opacity-60"
            >
              Entrar con cuenta de prueba (demo)
            </button>
            <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
              Autenticación JWT conectada al backend Django en{" "}
              <span className="font-mono">rest-core</span>.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
