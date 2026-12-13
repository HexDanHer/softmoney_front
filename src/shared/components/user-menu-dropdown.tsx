"use client";

import { LogOut, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/modules/hr/components/ui/dropdown-menu";
import type { UserMenuProps } from "@/shared/components/user-menu";
import {
  UserMenuTriggerContent,
  userMenuTriggerClass,
} from "@/shared/components/user-menu-trigger";

export default function UserMenuDropdown({ user, onOpenProfile, onSignOut }: UserMenuProps) {
  return (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger className={userMenuTriggerClass}>
        <UserMenuTriggerContent user={user} />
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
  );
}
