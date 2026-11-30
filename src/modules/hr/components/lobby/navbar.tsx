'use client'

import { ChevronDown, LogOut, Menu, User } from 'lucide-react'
import { BrandLogo } from '@/modules/hr/components/brand-logo'
import { Avatar, AvatarFallback } from '@/modules/hr/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/modules/hr/components/ui/dropdown-menu'

type NavbarProps = {
  userName: string
  userRole: string
  onLogout: () => void
  onOpenProfile: () => void
  onToggleSidebar: () => void
}

export function Navbar({ userName, userRole, onLogout, onOpenProfile, onToggleSidebar }: NavbarProps) {
  return (
    <header className="sticky top-16 z-30 flex h-16 items-center justify-between border-b bg-white/90 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground lg:hidden"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="size-5" />
        </button>
        <BrandLogo size={36} />
        <div className="leading-tight">
          <p className="text-sm font-semibold text-foreground sm:text-base">SoftMoney</p>
          <p className="hidden text-xs text-muted-foreground sm:block">Gestión de Personal</p>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex items-center gap-3 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-popup-open:bg-muted"
          aria-label="Menú de usuario"
        >
          <Avatar className="size-9 ring-2 ring-primary/20">
            <AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">
              {userName
                .split(' ')
                .slice(0, 2)
                .map((n) => n[0])
                .join('')}
            </AvatarFallback>
          </Avatar>
          <span className="hidden text-left leading-tight md:block">
            <span className="block text-sm font-medium text-foreground">{userName}</span>
            <span className="block text-xs text-muted-foreground">{userRole}</span>
          </span>
          <ChevronDown className="hidden size-4 text-muted-foreground md:block" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="py-2">
              <span className="block text-sm font-medium text-foreground">{userName}</span>
              <span className="block text-xs font-normal text-muted-foreground">{userRole}</span>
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
            <DropdownMenuItem variant="destructive" onClick={onLogout} className="py-2 font-medium">
              <LogOut />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
