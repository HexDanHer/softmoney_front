"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowLeftRight,
  Boxes,
  BriefcaseBusiness,
  ChevronDown,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Truck,
  User,
  WalletCards,
  X,
} from "lucide-react";
import type { AccountingSection } from "@/modules/accounting/components/InventoryApp";
import {
  sections as hrSections,
  type SectionId as HrSection,
} from "@/modules/hr/components/lobby/sidebar";
import { Avatar, AvatarFallback } from "@/modules/hr/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/modules/hr/components/ui/dropdown-menu";
import type { AppModule, AuthUser } from "@/shared/auth/auth-context";

type AccountingNavItem = {
  id: AccountingSection;
  label: string;
  icon: typeof LayoutDashboard;
};

const accountingItems: AccountingNavItem[] = [
  { id: "overview", label: "Resumen", icon: LayoutDashboard },
  { id: "products", label: "Productos", icon: Package },
  { id: "categories", label: "Categorías", icon: FolderTree },
  { id: "suppliers", label: "Proveedores", icon: Truck },
  { id: "movements", label: "Movimientos", icon: ArrowLeftRight },
];

type AppShellProps = {
  user: AuthUser;
  activeModule: AppModule;
  accountingSection: AccountingSection;
  hrSection: HrSection;
  lowStockCount: number;
  onSelectAccounting: (section: AccountingSection) => void;
  onSelectHr: (section: HrSection) => void;
  onSelectModule: (module: AppModule) => void;
  onOpenProfile: () => void;
  onSignOut: () => void;
  children: ReactNode;
};

function getInitials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "SM"
  );
}

export function AppShell({
  user,
  activeModule,
  accountingSection,
  hrSection,
  lowStockCount,
  onSelectAccounting,
  onSelectHr,
  onSelectModule,
  onOpenProfile,
  onSignOut,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const canAccessAccounting = user.permissions.includes("accounting");
  const canAccessHr = user.permissions.includes("hr");

  const activeModuleLabel =
    activeModule === "accounting"
      ? "Contabilidad"
      : hrSection === "perfil"
        ? "Cuenta"
        : "Recursos Humanos";

  const activeSectionLabel =
    activeModule === "accounting"
      ? (accountingItems.find((item) => item.id === accountingSection)?.label ?? "Resumen")
      : hrSection === "perfil"
        ? "Mi Perfil"
        : (hrSections.find((item) => item.id === hrSection)?.label ?? "Inicio");

  function handlePickAccounting(section: AccountingSection) {
    onSelectAccounting(section);
    setMobileOpen(false);
  }

  function handlePickHr(section: HrSection) {
    onSelectHr(section);
    setMobileOpen(false);
  }

  return (
    <div className="min-h-dvh bg-[#f7f9f8] text-[#172521]">
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-[#12231f]/50 backdrop-blur-[1px] transition-opacity lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Unified SoftMoney Sidebar */}
      <aside
        aria-label="Navegación principal"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#12231f] px-4 py-5 text-[#eaf3ef] transition-transform duration-200 lg:z-40 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() =>
              activeModule === "accounting"
                ? handlePickAccounting("overview")
                : handlePickHr("inicio")
            }
            className="flex items-center gap-2.5 text-left"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-[#23845f] text-lg font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
              S
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight text-white">
                SoftMoney
              </span>
              <span className="block text-[10px] font-medium tracking-wide text-[#8ea49c]">
                Gestión integral
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="grid size-8 place-items-center rounded-lg text-[#9eb4ab] hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Workspace / Module selector */}
        <div className="mt-6">
          <p className="px-2 text-[10px] font-bold tracking-[0.12em] text-[#7f9990] uppercase">
            Espacio de trabajo
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-white/5 p-1">
            {canAccessAccounting && (
              <button
                type="button"
                onClick={() => {
                  onSelectModule("accounting");
                  setMobileOpen(false);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
                  activeModule === "accounting"
                    ? "bg-[#23845f] text-white shadow-sm"
                    : "text-[#aabbb5] hover:bg-white/5 hover:text-white"
                }`}
              >
                <WalletCards className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Finanzas</span>
              </button>
            )}
            {canAccessHr && (
              <button
                type="button"
                onClick={() => {
                  onSelectModule("hr");
                  setMobileOpen(false);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
                  activeModule === "hr"
                    ? "bg-[#23845f] text-white shadow-sm"
                    : "text-[#aabbb5] hover:bg-white/5 hover:text-white"
                }`}
              >
                <BriefcaseBusiness className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Personal</span>
              </button>
            )}
          </div>
        </div>

        {/* Unified Multi-Domain Navigation */}
        <nav className="mt-5 flex-1 space-y-5 overflow-y-auto pr-1" aria-label="Módulos de SoftMoney">
          {canAccessAccounting && (
            <div>
              <p className="px-2 text-[10px] font-bold tracking-[0.12em] text-[#7f9990] uppercase">
                Contabilidad e Inventario
              </p>
              <ul className="mt-2 space-y-1">
                {accountingItems.map(({ id, label, icon: Icon }) => {
                  const isActive = activeModule === "accounting" && accountingSection === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => handlePickAccounting(id)}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition ${
                          isActive
                            ? "bg-[#23845f]/25 text-[#f7fffb] shadow-[inset_2px_0_0_#45bd88]"
                            : "text-[#aabbb5] hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`size-4 shrink-0 ${isActive ? "text-[#68d5a2]" : "text-[#8eb6a4]"}`}
                          aria-hidden="true"
                        />
                        <span className="flex-1 truncate">{label}</span>
                        {id === "products" && lowStockCount > 0 && (
                          <span className="rounded-full bg-[#d88441]/20 px-2 py-0.5 text-[10px] font-semibold text-[#eab783]">
                            {lowStockCount}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {canAccessHr && (
            <div>
              <p className="px-2 text-[10px] font-bold tracking-[0.12em] text-[#7f9990] uppercase">
                Recursos Humanos
              </p>
              <ul className="mt-2 space-y-1">
                {hrSections.map(({ id, label, icon: Icon }) => {
                  const isActive = activeModule === "hr" && hrSection === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => handlePickHr(id)}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition ${
                          isActive
                            ? "bg-[#23845f]/25 text-[#f7fffb] shadow-[inset_2px_0_0_#45bd88]"
                            : "text-[#aabbb5] hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`size-4 shrink-0 ${isActive ? "text-[#68d5a2]" : "text-[#8eb6a4]"}`}
                          aria-hidden="true"
                        />
                        <span className="flex-1 truncate">{label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </nav>

        {/* Footer */}
        <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
            <span className="grid size-6 shrink-0 place-items-center rounded-full border border-[#648078] text-[11px] font-semibold text-[#c1d5cd]">
              <Boxes className="size-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-white">Suite SoftMoney</p>
              <p className="truncate text-[10px] text-[#8ea49c]">
                Finanzas y talento humano
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-1">
            <button
              type="button"
              onClick={() => {
                onOpenProfile();
                setMobileOpen(false);
              }}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 text-left transition hover:bg-white/5"
              title="Abrir mi perfil"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 bg-[#407767] text-xs font-bold text-white">
                {getInitials(user.displayName)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-white">
                  {user.displayName}
                </span>
                <span className="block truncate text-[10px] text-[#8da49b]">
                  {user.email}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-[#9eb4ab] transition hover:bg-white/10 hover:text-white"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-dvh flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#e9eeeb] bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#e9eeeb] text-[#50615b] transition hover:bg-[#e9f5ef] hover:text-[#187a58] lg:hidden"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="size-5" />
            </button>

            <nav aria-label="Ruta actual" className="flex min-w-0 items-center gap-2 text-xs text-[#788581]">
              <span className="hidden font-medium text-[#187a58] sm:inline">SoftMoney</span>
              <span className="hidden text-[#c1cac6] sm:inline">/</span>
              <span className="truncate">{activeModuleLabel}</span>
              <span className="text-[#c1cac6]">/</span>
              <strong className="truncate font-semibold text-[#172521]">
                {activeSectionLabel}
              </strong>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {/* Quick module pills */}
            <div className="hidden items-center gap-1 rounded-xl border border-[#e9eeeb] bg-[#f7f9f8] p-1 md:flex">
              {canAccessAccounting && (
                <button
                  type="button"
                  onClick={() => onSelectModule("accounting")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    activeModule === "accounting"
                      ? "bg-white text-[#187a58] shadow-xs"
                      : "text-[#697771] hover:text-[#172521]"
                  }`}
                >
                  <WalletCards className="size-3.5" aria-hidden="true" />
                  Contabilidad
                </button>
              )}
              {canAccessHr && (
                <button
                  type="button"
                  onClick={() => onSelectModule("hr")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    activeModule === "hr"
                      ? "bg-white text-[#187a58] shadow-xs"
                      : "text-[#697771] hover:text-[#172521]"
                  }`}
                >
                  <BriefcaseBusiness className="size-3.5" aria-hidden="true" />
                  Recursos Humanos
                </button>
              )}
            </div>

            <span className="hidden items-center gap-2 rounded-full border border-[#e9eeeb] bg-[#f7f9f8] px-3 py-1.5 text-[11px] font-medium text-[#50615b] xl:inline-flex">
              <span className="size-2 rounded-full bg-[#35a878] ring-4 ring-[#35a878]/15" />
              Conectado · Django API
            </span>

            <DropdownMenu>
              <DropdownMenuTrigger
                className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-[#f7f9f8] focus-visible:ring-2 focus-visible:ring-[#187a58] focus-visible:outline-none"
                aria-label="Menú de usuario"
              >
                <Avatar className="size-8 ring-2 ring-[#187a58]/20">
                  <AvatarFallback className="bg-[#187a58] text-xs font-semibold text-white">
                    {getInitials(user.displayName)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block max-w-36 truncate text-xs font-semibold text-[#172521]">
                    {user.displayName}
                  </span>
                  <span className="block text-[11px] text-[#788581]">{user.role}</span>
                </span>
                <ChevronDown className="hidden size-3.5 text-[#788581] sm:block" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="py-2">
                    <span className="block text-sm font-medium text-foreground">
                      {user.displayName}
                    </span>
                    <span className="block text-xs font-normal text-muted-foreground">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={onOpenProfile} className="py-2">
                    <User />
                    Mi Perfil
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={onSignOut}
                    className="py-2 font-medium"
                  >
                    <LogOut />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
