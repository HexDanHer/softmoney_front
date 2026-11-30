"use client";

import { useCallback, useEffect, useState } from "react";
import InventoryApp, {
  type AccountingSection,
} from "@/modules/accounting/components/InventoryApp";
import { LobbyScreen } from "@/modules/hr/components/lobby/lobby-screen";
import type { SectionId as HrSection } from "@/modules/hr/components/lobby/sidebar";
import { HrProvider } from "@/modules/hr/lib/hr-context";
import { useAuth, type AppModule } from "@/shared/auth/auth-context";
import { AppShell } from "@/shared/components/app-shell";
import { LoginScreen } from "@/shared/components/login-screen";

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

  if (isLoading) {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#f7f9f8] text-sm text-[#788581]">
        Preparando SoftMoney...
      </main>
    );
  }

  if (!session) return <LoginScreen onLogin={signIn} onRegister={register} />;

  const canAccessModule = session.user.permissions.includes(activeModule);

  return (
    <HrProvider>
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
