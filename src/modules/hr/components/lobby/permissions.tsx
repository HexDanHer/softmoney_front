'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, CalendarCheck, CalendarDays, Check, Clock3, FilePlus2, Search, X } from 'lucide-react'
import { Button } from '@/modules/hr/components/ui/button'
import { Input } from '@/modules/hr/components/ui/input'
import type { Employee } from '@/modules/hr/lib/employees'
import type { LeaveRequest } from '@/modules/hr/lib/employee-record'

type PermissionStatus = LeaveRequest['status']
type PermissionCategory = NonNullable<LeaveRequest['permissionCategory']>
type StatusFilter = 'Todas' | PermissionStatus

type PermissionDraft = {
  employeeId: string
  startedAt: string
  endedAt: string
  permissionCategory: PermissionCategory | ''
  reason: string
}

type PermissionsProps = {
  employees: Employee[]
  onAddPermission: (employeeId: string, request: LeaveRequest) => void
  onUpdateStatus: (employeeId: string, requestId: string, status: PermissionStatus) => void
}

const initialDraft = (employeeId = ''): PermissionDraft => ({
  employeeId,
  startedAt: '',
  endedAt: '',
  permissionCategory: '',
  reason: '',
})

const dateFormatter = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const permissionCategories: PermissionCategory[] = [
  'Diligencia personal',
  'Cita médica',
  'Calamidad familiar',
  'Compromiso académico',
  'Otro',
]

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date)
}

function getDuration(startedAt: string, endedAt: string) {
  const start = Date.parse(`${startedAt}T00:00:00Z`)
  const end = Date.parse(`${endedAt}T00:00:00Z`)
  return Math.floor((end - start) / 86_400_000) + 1
}

function statusStyle(status: PermissionStatus) {
  switch (status) {
    case 'Pendiente':
      return 'bg-amber-50 text-amber-800 ring-amber-600/20'
    case 'Aprobada':
      return 'bg-emerald-50 text-emerald-800 ring-emerald-600/20'
    case 'Rechazada':
      return 'bg-rose-50 text-rose-800 ring-rose-600/20'
  }
}

export function Permissions({ employees, onAddPermission, onUpdateStatus }: PermissionsProps) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Todas')
  const [isRegistering, setIsRegistering] = useState(false)
  const [draft, setDraft] = useState<PermissionDraft>(() => initialDraft(employees[0]?.id))
  const [formError, setFormError] = useState('')
  const currentYear = new Date().getFullYear()

  const records = useMemo(
    () =>
      employees.flatMap((employee) =>
        (employee.leaveRequests ?? [])
          .filter((request) => request.type === 'Permiso')
          .map((request) => ({ employee, request })),
      ),
    [employees],
  )

  const yearRecords = records.filter(({ request }) => request.startedAt.slice(0, 4) === String(currentYear))
  const pendingCount = records.filter(({ request }) => request.status === 'Pendiente').length
  const approvedThisYearCount = yearRecords.filter(({ request }) => request.status === 'Aprobada').length
  const daysThisYear = yearRecords.reduce((total, { request }) => total + request.days, 0)

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('es-CO')
    return records
      .filter(({ request }) => statusFilter === 'Todas' || request.status === statusFilter)
      .filter(({ employee, request }) => {
        if (!normalizedQuery) return true
        return [
          employee.nombre,
          employee.id,
          employee.cargo,
          request.permissionCategory ?? '',
          request.reason ?? '',
        ].some((value) => value.toLocaleLowerCase('es-CO').includes(normalizedQuery))
      })
      .sort((first, second) => second.request.startedAt.localeCompare(first.request.startedAt))
  }, [records, query, statusFilter])

  function updateDraft<K extends keyof PermissionDraft>(key: K, value: PermissionDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
    setFormError('')
  }

  function closeForm() {
    setIsRegistering(false)
    setDraft(initialDraft(employees[0]?.id))
    setFormError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const employee = employees.find((candidate) => candidate.id === draft.employeeId)
    const days = getDuration(draft.startedAt, draft.endedAt)

    if (!employee) {
      setFormError('Selecciona un colaborador para registrar el permiso.')
      return
    }

    if (!draft.startedAt || !draft.endedAt || days < 1) {
      setFormError('La fecha de finalización debe ser igual o posterior a la fecha de inicio.')
      return
    }

    if (!draft.permissionCategory) {
      setFormError('Selecciona el motivo del permiso.')
      return
    }

    if (!draft.reason.trim()) {
      setFormError('Describe brevemente el motivo para que pueda revisarse la solicitud.')
      return
    }

    const request: LeaveRequest = {
      id: `permission-${employee.id}-${Date.now()}`,
      type: 'Permiso',
      startedAt: draft.startedAt,
      endedAt: draft.endedAt,
      days,
      status: 'Pendiente',
      permissionCategory: draft.permissionCategory,
      reason: draft.reason.trim(),
    }

    onAddPermission(employee.id, request)
    closeForm()
  }

  return (
    <section aria-labelledby="permissions-title" className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Gestión humana</p>
          <h1 id="permissions-title" className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Permisos laborales
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Registra solicitudes de permiso y da seguimiento a su revisión y aprobación.
          </p>
        </div>
        <Button type="button" onClick={() => setIsRegistering(true)}>
          <FilePlus2 aria-hidden="true" />
          Registrar permiso
        </Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={CalendarCheck} label="Solicitudes registradas" value={records.length} tone="blue" />
        <SummaryCard icon={Clock3} label="Pendientes de revisión" value={pendingCount} tone="amber" />
        <SummaryCard icon={Check} label={`Aprobadas en ${currentYear}`} value={approvedThisYearCount} tone="emerald" />
        <SummaryCard icon={CalendarDays} label={`Días solicitados en ${currentYear}`} value={daysThisYear} tone="violet" />
      </div>

      <section aria-labelledby="permission-list-title" className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 id="permission-list-title" className="font-semibold text-foreground">Registro de permisos</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {filteredRecords.length} {filteredRecords.length === 1 ? 'solicitud' : 'solicitudes'}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block sm:w-64">
              <span className="sr-only">Buscar por colaborador o motivo</span>
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar solicitudes..."
                className="pl-9"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="sr-only">Filtrar por estado</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                className="h-8 min-w-36 rounded-lg border border-input bg-white px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="Todas">Todos los estados</option>
                <option value="Pendiente">Pendiente</option>
                <option value="Aprobada">Aprobada</option>
                <option value="Rechazada">Rechazada</option>
              </select>
            </label>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
              {records.length === 0 ? <CalendarCheck className="size-6" aria-hidden="true" /> : <Search className="size-6" aria-hidden="true" />}
            </span>
            <h3 className="mt-4 font-medium text-foreground">
              {records.length === 0 ? 'Aún no hay permisos registrados' : 'No se encontraron resultados'}
            </h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {records.length === 0
                ? 'Las nuevas solicitudes de permiso aparecerán aquí para su seguimiento.'
                : 'Prueba con otro nombre, código de colaborador, motivo o estado.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Colaborador</th>
                  <th scope="col" className="px-4 py-3 font-medium">Periodo</th>
                  <th scope="col" className="px-4 py-3 font-medium">Duración</th>
                  <th scope="col" className="px-4 py-3 font-medium">Motivo</th>
                  <th scope="col" className="px-4 py-3 font-medium">Estado</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredRecords.map(({ employee, request }) => (
                  <tr key={`${employee.id}-${request.id}`} className="align-middle">
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">{employee.nombre}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{employee.cargo} · {employee.id}</p>
                    </td>
                    <td className="px-4 py-4 text-foreground">
                      <span>{formatDate(request.startedAt)}</span>
                      <span className="mx-1.5 text-muted-foreground">–</span>
                      <span>{formatDate(request.endedAt)}</span>
                    </td>
                    <td className="px-4 py-4 text-foreground">{request.days} {request.days === 1 ? 'día' : 'días'}</td>
                    <td className="max-w-64 px-4 py-4">
                      <p className="font-medium text-foreground">{request.permissionCategory ?? 'Otro'}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground" title={request.reason}>
                        {request.reason || 'Sin detalle adicional'}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyle(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {request.status === 'Pendiente' ? (
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            aria-label={`Aprobar permiso de ${employee.nombre}`}
                            onClick={() => onUpdateStatus(employee.id, request.id, 'Aprobada')}
                          >
                            <Check aria-hidden="true" />
                            Aprobar
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            aria-label={`Rechazar permiso de ${employee.nombre}`}
                            onClick={() => onUpdateStatus(employee.id, request.id, 'Rechazada')}
                          >
                            <X aria-hidden="true" />
                            Rechazar
                          </Button>
                        </div>
                      ) : (
                        <span className="block text-right text-xs text-muted-foreground">Sin acciones pendientes</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <aside className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sky-950">
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p className="text-xs leading-relaxed">
          <span className="font-semibold">Datos de demostración:</span> el permiso queda pendiente hasta que sea revisado. Los registros se conservan solo mientras la aplicación esté abierta.
        </p>
      </aside>

      {isRegistering && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-permission-title"
            className="max-h-[min(90dvh,760px)] w-full max-w-2xl overflow-y-auto rounded-2xl border bg-white p-5 shadow-2xl sm:p-7"
          >
            <header className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 id="new-permission-title" className="text-xl font-semibold text-foreground">Registrar permiso</h2>
                <p className="mt-1 text-sm text-muted-foreground">Indica quién solicita el permiso, cuándo y por qué.</p>
              </div>
              <Button type="button" variant="ghost" size="icon" aria-label="Cerrar formulario" onClick={closeForm}>
                <X aria-hidden="true" />
              </Button>
            </header>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label htmlFor="permission-employee" className="flex flex-col gap-1.5 text-sm font-medium text-foreground sm:col-span-2">
                  Colaborador
                  <select
                    id="permission-employee"
                    required
                    value={draft.employeeId}
                    onChange={(event) => updateDraft('employeeId', event.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {employees.length === 0 && <option value="">No hay personal activo disponible</option>}
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>{employee.nombre} · {employee.id}</option>
                    ))}
                  </select>
                </label>

                <FormField
                  id="permission-start"
                  label="Fecha de inicio"
                  type="date"
                  value={draft.startedAt}
                  onChange={(value) => updateDraft('startedAt', value)}
                  required
                />
                <FormField
                  id="permission-end"
                  label="Fecha de finalización"
                  type="date"
                  value={draft.endedAt}
                  onChange={(value) => updateDraft('endedAt', value)}
                  min={draft.startedAt || undefined}
                  required
                />

                <label htmlFor="permission-category" className="flex flex-col gap-1.5 text-sm font-medium text-foreground sm:col-span-2">
                  Tipo de permiso
                  <select
                    id="permission-category"
                    required
                    value={draft.permissionCategory}
                    onChange={(event) => updateDraft('permissionCategory', event.target.value as PermissionCategory | '')}
                    className="h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <option value="">Selecciona el tipo de permiso</option>
                    {permissionCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </label>

                <label htmlFor="permission-reason" className="flex flex-col gap-1.5 text-sm font-medium text-foreground sm:col-span-2">
                  Motivo de la solicitud
                  <textarea
                    id="permission-reason"
                    required
                    value={draft.reason}
                    onChange={(event) => updateDraft('reason', event.target.value)}
                    placeholder="Describe brevemente el motivo del permiso."
                    maxLength={500}
                    rows={4}
                    className="w-full resize-y rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </label>
              </div>

              {draft.startedAt && draft.endedAt && getDuration(draft.startedAt, draft.endedAt) > 0 && (
                <p className="text-sm text-muted-foreground">
                  Duración calculada: <span className="font-medium text-foreground">{getDuration(draft.startedAt, draft.endedAt)} días calendario</span>
                </p>
              )}
              {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}

              <footer className="flex flex-col-reverse justify-end gap-2 border-t pt-4 sm:flex-row">
                <Button type="button" variant="outline" onClick={closeForm}>Cancelar</Button>
                <Button type="submit" disabled={employees.length === 0}>
                  <FilePlus2 aria-hidden="true" />
                  Enviar a revisión
                </Button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  )
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof CalendarCheck
  label: string
  value: number
  tone: 'blue' | 'amber' | 'emerald' | 'violet'
}) {
  const tones = {
    blue: 'bg-sky-50 text-sky-700',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    violet: 'bg-violet-50 text-violet-700',
  }

  return (
    <article className="rounded-2xl border bg-white p-5 shadow-sm">
      <span className={`flex size-10 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="mt-4 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </article>
  )
}

function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  required = false,
  min,
}: {
  id: string
  label: string
  type?: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  min?: string
}) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
      {label}
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        min={min}
      />
    </label>
  )
}
