'use client'

import {
  BrainCircuit,
  BriefcaseBusiness,
  CalendarCheck,
  ChartNoAxesCombined,
  FileUser,
  HeartPulse,
  LayoutDashboard,
  X,
} from 'lucide-react'
import { cn } from '@/modules/hr/lib/utils'

export type SectionId = 'inicio' | 'historia-laboral' | 'evaluacion-desempeno' | 'mapa-conocimiento' | 'permisos' | 'incapacidades' | 'hoja-de-vida' | 'perfil'

export const sections: { id: Exclude<SectionId, 'perfil'>; label: string; icon: typeof LayoutDashboard; soon?: boolean }[] = [
  { id: 'inicio', label: 'Inicio', icon: LayoutDashboard },
  { id: 'historia-laboral', label: 'Personal activo', icon: BriefcaseBusiness },
  { id: 'evaluacion-desempeno', label: 'Evaluación de desempeño', icon: ChartNoAxesCombined },
  { id: 'mapa-conocimiento', label: 'Mapa de conocimiento', icon: BrainCircuit },
  { id: 'permisos', label: 'Permisos', icon: CalendarCheck },
  { id: 'incapacidades', label: 'Incapacidades', icon: HeartPulse },
  { id: 'hoja-de-vida', label: 'Personal retirado', icon: FileUser },
]

type SidebarProps = {
  active: SectionId
  onSelect: (id: SectionId) => void
  open: boolean
  onClose: () => void
}

export function Sidebar({ active, onSelect, open, onClose }: SidebarProps) {
  return (
    <>
      <div
        className={cn(
          'fixed inset-x-0 top-16 bottom-0 z-40 bg-foreground/20 backdrop-blur-[1px] transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={cn(
          'fixed top-16 bottom-0 left-0 z-50 flex w-56 flex-col border-r bg-sidebar transition-transform duration-200 lg:z-20 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Navegación principal"
      >
        <div className="flex h-16 items-center justify-between border-b px-4 lg:hidden">
          <span className="text-sm font-semibold">Menú</span>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            aria-label="Cerrar menú"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          <p className="px-3 pt-2 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Gestión humana
          </p>
          <ul className="flex flex-col gap-1">
            {sections.map(({ id, label, icon: Icon, soon }) => {
              const isActive = active === id
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(id)
                      onClose()
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {isActive && (
                      <span className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r-full bg-primary" aria-hidden="true" />
                    )}
                    <Icon className={cn('size-4.5', isActive ? 'text-primary' : '')} aria-hidden="true" />
                    <span className="flex-1 text-left">{label}</span>
                    {soon && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        Pronto
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t p-4">
          <div className="rounded-xl bg-accent p-3">
            <p className="text-xs font-semibold text-accent-foreground">¿Necesitas ayuda?</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Contacta al área de Talento Humano.</p>
          </div>
        </div>
      </aside>
    </>
  )
}
