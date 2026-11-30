'use client'

import { useState } from 'react'
import { House } from 'lucide-react'
import { HistoriaLaboral } from '@/modules/hr/components/lobby/historia-laboral'
import { Inicio } from '@/modules/hr/components/lobby/inicio'
import { Navbar } from '@/modules/hr/components/lobby/navbar'
import { PersonalRetirado } from '@/modules/hr/components/lobby/personal-retirado'
import { PerformanceEvaluation } from '@/modules/hr/components/lobby/performance-evaluation'
import { KnowledgeMap } from '@/modules/hr/components/lobby/knowledge-map'
import { Incapacities } from '@/modules/hr/components/lobby/incapacities'
import { Permissions } from '@/modules/hr/components/lobby/permissions'
import { Sidebar, type SectionId } from '@/modules/hr/components/lobby/sidebar'
import { MyProfile } from '@/modules/hr/components/lobby/my-profile'
import { Button } from '@/modules/hr/components/ui/button'
import { useHr } from '@/modules/hr/lib/hr-context'

type LobbyScreenProps = {
  userName: string
  userRole: string
  onLogout: () => void
  activeSection?: SectionId
  onSelectSection?: (section: SectionId) => void
  embedded?: boolean
}

export function LobbyScreen({
  userName,
  userRole,
  onLogout,
  activeSection,
  onSelectSection,
  embedded = false,
}: LobbyScreenProps) {
  const [internalActive, setInternalActive] = useState<SectionId>('inicio')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const active = activeSection ?? internalActive
  const setActive = onSelectSection ?? setInternalActive

  const {
    activeEmployees,
    retiredEmployees,
    employeeHistories,
    profileInformation,
    isLoading,
    error,
    reloadHr,
    setProfileInformation,
    addEmployee,
    retireEmployee,
    reenterEmployee,
    updateEmployee,
    addIncapacity,
    updateIncapacityStatus,
    addPermission,
    updatePermissionStatus,
  } = useHr()

  const isWideView =
    active === 'historia-laboral' ||
    active === 'evaluacion-desempeno' ||
    active === 'mapa-conocimiento'

  const content = (
    <div className={`mx-auto ${isWideView ? 'max-w-none' : 'max-w-6xl'}`}>
      {error && (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
        >
          <span>{error}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void reloadHr()}>
            Reintentar
          </Button>
        </div>
      )}
      {isLoading && activeEmployees.length === 0 ? (
        <div className="rounded-2xl border bg-white p-8 text-center text-sm text-muted-foreground">
          Cargando información de Recursos Humanos desde Django...
        </div>
      ) : (
        <>
          {active !== 'inicio' && (
        <Button
          type="button"
          variant="outline"
          className="mb-5"
          onClick={() => setActive('inicio')}
        >
          <House aria-hidden="true" />
          Inicio RRHH
        </Button>
      )}
      {active === 'inicio' && <Inicio userName={userName} onNavigate={setActive} />}
      {active === 'historia-laboral' && (
        <HistoriaLaboral
          employees={activeEmployees}
          employeeHistories={employeeHistories}
          onAddEmployee={addEmployee}
          onRetireEmployee={retireEmployee}
          onUpdateEmployee={updateEmployee}
        />
      )}
      {active === 'hoja-de-vida' && (
        <PersonalRetirado
          employees={retiredEmployees}
          employeeHistories={employeeHistories}
          onReentry={reenterEmployee}
        />
      )}
      {active === 'evaluacion-desempeno' && <PerformanceEvaluation employees={activeEmployees} />}
      {active === 'mapa-conocimiento' && <KnowledgeMap employees={activeEmployees} />}
      {active === 'incapacidades' && (
        <Incapacities
          employees={activeEmployees}
          onAddIncapacity={addIncapacity}
          onUpdateStatus={updateIncapacityStatus}
        />
      )}
      {active === 'permisos' && (
        <Permissions
          employees={activeEmployees}
          onAddPermission={addPermission}
          onUpdateStatus={updatePermissionStatus}
        />
      )}
      {active === 'perfil' && (
        <MyProfile
          name={userName}
          role={userRole}
          information={profileInformation}
          onSave={setProfileInformation}
        />
      )}
        </>
      )}
    </div>
  )

  if (embedded) {
    return <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{content}</div>
  }

  return (
    <div className="min-h-dvh bg-muted/30">
      <Navbar
        userName={userName}
        userRole={userRole}
        onLogout={onLogout}
        onOpenProfile={() => setActive('perfil')}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />
      <Sidebar active={active} onSelect={setActive} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="px-4 py-6 sm:px-6 lg:ml-56 lg:px-8 lg:py-8">{content}</main>
    </div>
  )
}
