"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { AuthUser } from "@/shared/auth/auth-context";
import {
  UserMenuTriggerContent,
  userMenuTriggerClass,
} from "@/shared/components/user-menu-trigger";

export type UserMenuProps = {
  user: AuthUser;
  onOpenProfile: () => void;
  onSignOut: () => void;
};

const loadDropdown = () => import("@/shared/components/user-menu-dropdown");

/** Adelanta la descarga del menú; si falla, se reintenta al abrirlo. */
function preloadDropdown() {
  loadDropdown().catch(() => undefined);
}

/**
 * El menú desplegable (Base UI) pesa más que el resto del encabezado, así que se
 * descarga al acercar el cursor o enfocar el botón, no en la carga inicial.
 */
export function UserMenu(props: UserMenuProps) {
  const [opened, setOpened] = useState(false);

  const trigger = (
    <button
      type="button"
      className={userMenuTriggerClass}
      aria-haspopup="menu"
      aria-expanded={false}
      onPointerEnter={preloadDropdown}
      onFocus={preloadDropdown}
      onClick={() => setOpened(true)}
    >
      <UserMenuTriggerContent user={props.user} />
    </button>
  );

  if (!opened) return trigger;
  return <UserMenuDropdown {...props} />;
}

const UserMenuDropdown = dynamic(loadDropdown, {
  loading: () => <span role="status" className="px-3 text-xs text-[#5f6c66]">Abriendo...</span>,
});
