"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { AccountingSection } from "@/modules/accounting/components/InventoryApp";
import type { SectionId as HrSection } from "@/modules/hr/components/lobby/sidebar";
import { hrSectionLoaders } from "@/modules/hr/components/lobby/section-loaders";
import { prefetchEmployees } from "@/modules/hr/lib/hr-api";
import { HrProvider } from "@/modules/hr/lib/hr-context";
import { useAuth, type AppModule } from "@/shared/auth/auth-context";
import { LoginScreen } from "@/shared/components/login-screen";
import { getToken } from "@/shared/lib/http";

const loadAppShell = () => import("@/shared/components/app-shell");
const loadInventory = () => import("@/modules/accounting/components/InventoryApp");
const loadLobby = () => import("@/modules/hr/components/lobby/lobby-screen");

function ModuleLoading() {
  return (
    <p role="status" className="px-6 py-20 text-center text-sm text-[#5f6c66]">
      Cargando módulo...
    </p>
  );
}

// El login no descarga el código de los módulos: cada uno va en su propio chunk.
const AppShell = dynamic(() => loadAppShell().then((module) => module.AppShell), {
  loading: ModuleLoading,
});
const InventoryApp = dynamic(loadInventory, { loading: ModuleLoading });
const LobbyScreen = dynamic(() => loadLobby().then((module) => module.LobbyScreen), {
  loading: ModuleLoading,
});

/** Adelanta la descarga mientras la API valida la sesión. Un fallo se reintenta al renderizar. */
function preloadModule(module: AppModule, section?: string | null) {
  const loadSection = Object.entries(hrSectionLoaders).find(([id]) => id === section)?.[1];
  void Promise.all([
    loadAppShell(),
    module === "hr" ? loadLobby() : loadInventory(),
    module === "hr" ? loadSection?.() : undefined,
  ]).catch(() => undefined);
}

const VALID_ACCOUNTING_SECTIONS = new Set<AccountingSection>([
  "overview",
  "products",
  "categories",
  "suppliers",
  "movements",
]);

const VALID_HR_SECTIONS = new Set<HrSection>([
  "inicio",
  "historia-laboral",
  "evaluacion-desempeno",
  "mapa-conocimiento",
  "permisos",
  "incapacidades",
  "hoja-de-vida",
  "perfil",
]);

function syncUrlState(module: AppModule, vista: string) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.set("modulo", module);
  url.searchParams.set("vista", vista);
  window.history.replaceState(null, "", url.toString());
}

export default function Home() {
  const { session, isLoading, signIn, register, signOut } = useAuth();
  const [activeModule, setActiveModule] = useState<AppModule>("accounting");
  const [accountingSection, setAccountingSection] = useState<AccountingSection>("overview");
  const [hrSection, setHrSection] = useState<HrSection>("inicio");
  const [lowStockCount, setLowStockCount] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modulo = params.get("modulo");
    const vista = params.get("vista");

    if (getToken("access") || getToken("refresh")) {
      preloadModule(modulo === "hr" ? "hr" : "accounting", vista);
      if (modulo === "hr") prefetchEmployees();
    }

    if (modulo === "hr") {
      setActiveModule("hr");
      if (vista && VALID_HR_SECTIONS.has(vista as HrSection)) {
        setHrSection(vista as HrSection);
      }
    } else if (modulo === "accounting") {
      setActiveModule("accounting");
      if (vista && VALID_ACCOUNTING_SECTIONS.has(vista as AccountingSection)) {
        setAccountingSection(vista as AccountingSection);
      }
    }
  }, []);

  const handleSelectModule = useCallback(
    (nextModule: AppModule) => {
      setActiveModule(nextModule);
      syncUrlState(
        nextModule,
        nextModule === "accounting" ? accountingSection : hrSection,
      );
    },
    [accountingSection, hrSection],
  );

  const handleSelectAccounting = useCallback((section: AccountingSection) => {
    setActiveModule("accounting");
    setAccountingSection(section);
    syncUrlState("accounting", section);
  }, []);

  const handleSelectHr = useCallback((section: HrSection) => {
    setActiveModule("hr");
    setHrSection(section);
    syncUrlState("hr", section);
  }, []);

  const handleOpenProfile = useCallback(() => {
    setActiveModule("hr");
    setHrSection("perfil");
    syncUrlState("hr", "perfil");
  }, []);

  const handleSignIn = useCallback(
    (identifier: string, password: string) => {
      preloadModule(activeModule, hrSection);
      return signIn(identifier, password);
    },
    [activeModule, hrSection, signIn],
  );

  // El login se incluye en el HTML estático para que se pinte sin esperar a React.
  // Si hay una sesión guardada, el CSS muestra la pantalla de espera en su lugar
  // (ver el script de layout.tsx y globals.css).
  if (!session) {
    return (
      <>
        {isLoading && (
          <main className="session-splash min-h-dvh place-items-center bg-[#f7f9f8] text-sm text-[#5f6c66]">
            Preparando SoftMoney...
          </main>
        )}
        <div className={isLoading ? "session-login" : undefined}>
          <LoginScreen onLogin={handleSignIn} onRegister={register} />
        </div>
      </>
    );
  }

  const canAccessModule = session.user.permissions.includes(activeModule);

  return (
    <HrProvider enabled={activeModule === "hr"}>
      <AppShell
        user={session.user}
        activeModule={activeModule}
        accountingSection={accountingSection}
        hrSection={hrSection}
        lowStockCount={lowStockCount}
        onSelectAccounting={handleSelectAccounting}
        onSelectHr={handleSelectHr}
        onSelectModule={handleSelectModule}
        onOpenProfile={handleOpenProfile}
        onSignOut={signOut}
      >
        {canAccessModule && activeModule === "accounting" && (
          <InventoryApp
            user={session.user}
            section={accountingSection}
            onSelectSection={handleSelectAccounting}
            onLowStockCountChange={setLowStockCount}
            embedded
          />
        )}
        {canAccessModule && activeModule === "hr" && (
          <LobbyScreen
            userName={session.user.displayName}
            userRole={session.user.role}
            onLogout={signOut}
            activeSection={hrSection}
            onSelectSection={handleSelectHr}
            embedded
          />
        )}
        {!canAccessModule && (
          <section className="mx-auto max-w-xl px-6 py-20 text-center">
            <h1 className="text-xl font-semibold">Módulo no disponible</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Tu sesión no tiene permiso para acceder a esta sección.
            </p>
          </section>
        )}
      </AppShell>
    </HrProvider>
  );
}
