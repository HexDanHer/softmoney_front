'use client'

import { useState } from 'react'
import { AlertTriangle, ArrowLeft, BriefcaseBusiness, CalendarDays, FileText, Pencil, Save, UserRound } from 'lucide-react'
import { Button } from '@/modules/hr/components/ui/button'
import { EmployeeRecordTabs } from '@/modules/hr/components/lobby/employee-record-tabs'
import { Input } from '@/modules/hr/components/ui/input'
import type { Employee } from '@/modules/hr/lib/employees'
import type { EmployeeSkillInput } from '@/modules/hr/lib/skills'
import { formatDate, initials } from '@/modules/hr/lib/employees'
import { calculateAge, getEmployeeHistory, type EmployeeHistory } from '@/modules/hr/lib/employee-history'

const employeeStatuses = ['Activo', 'Incapacitado', 'De permiso', 'Suspendido', 'Inactivo'] as const
type EmployeeStatus = (typeof employeeStatuses)[number]
type ModalType = 'disciplinary' | 'contract' | 'otro-si' | null

function initialStatus(employee: Employee): EmployeeStatus {
  switch (employee.estado) {
    case 'Incapacidad':
      return 'Incapacitado'
    case 'Vacaciones':
      return 'De permiso'
    case 'Incapacitado':
    case 'De permiso':
    case 'Suspendido':
    case 'Inactivo':
    case 'Activo':
      return employee.estado
  }
}

export function EmployeeHistoryDetail({
  employee,
  history: historyOverride,
  onClose,
  onSave,
  readOnly = false,
}: {
  employee: Employee
  history?: EmployeeHistory
  onClose: () => void
  onSave?: (employee: Employee, history: EmployeeHistory) => void
  readOnly?: boolean
}) {
  const history = getEmployeeHistory(employee, historyOverride)
  const [employeeDraft, setEmployeeDraft] = useState(employee)
  const [historyDraft, setHistoryDraft] = useState(history)
  const [status, setStatus] = useState<EmployeeStatus>(() => initialStatus(employee))
  const [isEditing, setIsEditing] = useState(false)
  const [modal, setModal] = useState<ModalType>(null)

  const canSave =
    employeeDraft.nombre.trim().length > 0 &&
    employeeDraft.cargo.trim().length > 0 &&
    employeeDraft.departamento.trim().length > 0 &&
    employeeDraft.fechaIngreso.length > 0 &&
    historyDraft.fechaNacimiento.length > 0 &&
    historyDraft.tipoDocumento.trim().length > 0 &&
    historyDraft.numeroDocumento.trim().length > 0 &&
    historyDraft.eps.trim().length > 0 &&
    historyDraft.fondoPensionCesantias.trim().length > 0

  function handleSave() {
    const updatedEmployee = { ...employeeDraft, estado: status }
    const updatedHistory = {
      ...historyDraft,
      fechaRetiro: historyDraft.fechaRetiro || null,
      fechaReingreso: historyDraft.fechaReingreso || null,
    }
    onSave?.(updatedEmployee, updatedHistory)
    setEmployeeDraft(updatedEmployee)
    setHistoryDraft(updatedHistory)
    setIsEditing(false)
  }

  function handleCancelEdit() {
    setEmployeeDraft(employee)
    setHistoryDraft(history)
    setStatus(initialStatus(employee))
    setIsEditing(false)
  }

  function handleAddSkill(skill: EmployeeSkillInput) {
    const employeeWithSkill: Employee = {
      ...employeeDraft,
      skills: [
        ...(employeeDraft.skills ?? []),
        { ...skill, id: `skill-${employeeDraft.id}-${Date.now()}`, validatedByManager: false },
      ],
    }
    setEmployeeDraft(employeeWithSkill)
    onSave?.(employeeWithSkill, historyDraft)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-history-title"
        className="flex h-[min(90dvh,900px)] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border bg-white p-3 shadow-2xl sm:p-6"
      >
        <section className="mx-auto flex min-h-0 w-full max-w-none flex-1 flex-col gap-6 overflow-y-auto">
          <Button
            type="button"
            variant="ghost"
            className="w-fit"
            onClick={onClose}
          >
            <ArrowLeft aria-hidden="true" />
            {readOnly ? 'Cerrar expediente' : 'Volver a Personal Activo'}
          </Button>

          <header className="flex flex-col gap-5 rounded-2xl bg-primary p-6 text-primary-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-center gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white/15 text-lg font-semibold">
                {initials(employee.nombre)}
              </span>
              <div>
                <p className="text-sm font-medium text-primary-foreground/80">Historia Laboral</p>
                <h1 id="employee-history-title" className="mt-1 text-2xl font-semibold tracking-tight">
                  {employeeDraft.nombre}
                </h1>
                <p className="mt-1 text-sm text-primary-foreground/85">
                  {employeeDraft.cargo} · {employeeDraft.departamento} · {employee.id}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-1.5 sm:min-w-48">
              {readOnly ? (
                <>
                  <span className="text-sm font-medium">Estado del empleado</span>
                  <p className="rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-sm">Retirado</p>
                </>
              ) : (
                <>
                  <label htmlFor="estado-empleado" className="text-sm font-medium">Estado del empleado</label>
                  <select
                    id="estado-empleado"
                    value={status}
                    disabled={!isEditing}
                    onChange={(event) => setStatus(event.target.value as EmployeeStatus)}
                    className="h-10 rounded-lg border border-white/30 bg-white px-3 text-sm text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-80 focus-visible:ring-3 focus-visible:ring-white/50"
                  >
                    {employeeStatuses.map((employeeStatus) => (
                      <option key={employeeStatus} value={employeeStatus}>{employeeStatus}</option>
                    ))}
                  </select>
                </>
              )}
            </div>
          </header>

          <EmployeeRecordTabs
            employee={employeeDraft}
            history={historyDraft}
            isEditing={isEditing && !readOnly}
            onAddSkill={!readOnly ? handleAddSkill : undefined}
            actions={readOnly ? null : isEditing ? (
              <>
                <Button type="button" variant="outline" onClick={handleCancelEdit}>
                  Cancelar
                </Button>
                <Button type="button" onClick={handleSave} disabled={!canSave}>
                  <Save aria-hidden="true" />
                  Guardar y actualizar
                </Button>
              </>
            ) : (
              <Button type="button" onClick={() => setIsEditing(true)}>
                <Pencil aria-hidden="true" />
                Editar datos
              </Button>
            )}
          >
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <section aria-labelledby="datos-personales-title" className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
              <h2 id="datos-personales-title" className="flex items-center gap-2 text-lg font-semibold">
                <UserRound className="size-5 text-primary" aria-hidden="true" />
                Información personal y laboral
              </h2>
              <div className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                <EditableField
                  label="Nombre completo"
                  value={employeeDraft.nombre}
                  editing={isEditing}
                  onChange={(value) => setEmployeeDraft({ ...employeeDraft, nombre: value })}
                />
                <DetailField label="Edad" value={`${calculateAge(historyDraft.fechaNacimiento)} años`} />
                <EditableField
                  label="Fecha de nacimiento"
                  value={historyDraft.fechaNacimiento}
                  type="date"
                  editing={isEditing}
                  onChange={(value) => setHistoryDraft({ ...historyDraft, fechaNacimiento: value })}
                />
                <EditableField
                  label="Fecha de ingreso"
                  value={employeeDraft.fechaIngreso}
                  type="date"
                  editing={isEditing}
                  onChange={(value) => setEmployeeDraft({ ...employeeDraft, fechaIngreso: value })}
                />
                <EditableField
                  label="Fecha de retiro"
                  value={historyDraft.fechaRetiro ?? ''}
                  type="date"
                  editing={isEditing}
                  onChange={(value) => setHistoryDraft({ ...historyDraft, fechaRetiro: value || null })}
                  displayValue={historyDraft.fechaRetiro ? formatDate(historyDraft.fechaRetiro) : 'N/A'}
                />
                <EditableField
                  label="Fecha de reingreso"
                  value={historyDraft.fechaReingreso ?? ''}
                  type="date"
                  editing={isEditing}
                  onChange={(value) => setHistoryDraft({ ...historyDraft, fechaReingreso: value || null })}
                  displayValue={historyDraft.fechaReingreso ? formatDate(historyDraft.fechaReingreso) : 'N/A'}
                />
                <EditableField
                  label="Tipo de documento"
                  value={historyDraft.tipoDocumento}
                  editing={isEditing}
                  onChange={(value) => setHistoryDraft({ ...historyDraft, tipoDocumento: value })}
                />
                <EditableField
                  label="Número de CC"
                  value={historyDraft.numeroDocumento}
                  editing={isEditing}
                  onChange={(value) => setHistoryDraft({ ...historyDraft, numeroDocumento: value })}
                />
                <EditableField
                  label="Nombre de EPS"
                  value={historyDraft.eps}
                  editing={isEditing}
                  onChange={(value) => setHistoryDraft({ ...historyDraft, eps: value })}
                />
                <EditableField
                  label="Fondo de Pensión y Cesantías"
                  value={historyDraft.fondoPensionCesantias}
                  editing={isEditing}
                  onChange={(value) => setHistoryDraft({ ...historyDraft, fondoPensionCesantias: value })}
                />
                <DetailField label="Correo personal" value={employeeDraft.personal?.correoPersonal ?? 'No registrado'} />
                <DetailField label="Teléfono" value={employeeDraft.personal?.telefono ?? 'No registrado'} />
                <DetailField label="Dirección" value={employeeDraft.personal?.direccion ?? 'No registrada'} />
                <DetailField
                  label="Contacto de emergencia"
                  value={employeeDraft.personal?.contactoEmergencia
                    ? `${employeeDraft.personal.contactoEmergencia.nombre} · ${employeeDraft.personal.contactoEmergencia.parentesco} · ${employeeDraft.personal.contactoEmergencia.telefono}`
                    : 'No registrado'}
                />
                <EditableField
                  label="Cargo"
                  value={employeeDraft.cargo}
                  editing={isEditing}
                  onChange={(value) => setEmployeeDraft({ ...employeeDraft, cargo: value })}
                />
                <EditableField
                  label="Departamento"
                  value={employeeDraft.departamento}
                  editing={isEditing}
                  onChange={(value) => setEmployeeDraft({ ...employeeDraft, departamento: value })}
                />
              </div>
            </section>

            <div className="flex flex-col gap-6">
              <section aria-labelledby="disciplinario-title" className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
                <h2 id="disciplinario-title" className="flex items-center gap-2 text-lg font-semibold">
                  <AlertTriangle className="size-5 text-primary" aria-hidden="true" />
                  Proceso Disciplinario
                </h2>
                <div className="mt-4 flex flex-col gap-3">
                  {history.procesoDisciplinario.existe ? (
                    <>
                      <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800" role="status">
                        Tiene registro de proceso disciplinario
                      </p>
                      <Button type="button" variant="outline" onClick={() => setModal('disciplinary')}>
                        Ver detalles del proceso
                      </Button>
                    </>
                  ) : (
                    <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800" role="status">
                      No registra procesos disciplinarios
                    </p>
                  )}
                </div>
              </section>

              <section aria-labelledby="contrato-title" className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
                <h2 id="contrato-title" className="flex items-center gap-2 text-lg font-semibold">
                  <BriefcaseBusiness className="size-5 text-primary" aria-hidden="true" />
                  Contrato Laboral
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {history.contrato.numero} · {history.contrato.tipo}
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Button type="button" variant="outline" onClick={() => setModal('contract')}>
                    <FileText aria-hidden="true" />
                    Ver contrato laboral
                  </Button>
                  {history.contrato.tieneOtroSi && (
                    <Button type="button" variant="outline" onClick={() => setModal('otro-si')}>
                      <FileText aria-hidden="true" />
                      Ver Otro Sí
                    </Button>
                  )}
                </div>
              </section>
            </div>
            </div>
          </EmployeeRecordTabs>

        </section>
      </div>

      {modal && (
        <DetailModal
          type={modal}
          employeeName={employee.nombre}
          history={history}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-foreground">{value}</dd>
    </div>
  )
}

function EditableField({
  label,
  value,
  editing,
  onChange,
  type = 'text',
  displayValue = value,
}: {
  label: string
  value: string
  editing: boolean
  onChange: (value: string) => void
  type?: 'text' | 'date'
  displayValue?: string
}) {
  const inputId = `employee-field-${label.toLowerCase().replace(/\s+/g, '-')}`

  return (
    <div className="min-w-0">
      <label htmlFor={inputId} className="text-xs font-medium text-muted-foreground">{label}</label>
      {editing ? (
        <Input
          id={inputId}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1 h-9"
        />
      ) : (
        <p className="mt-1 break-words text-sm font-medium text-foreground">{displayValue}</p>
      )}
    </div>
  )
}

function DetailModal({
  type,
  employeeName,
  history,
  onClose,
}: {
  type: Exclude<ModalType, null>
  employeeName: string
  history: ReturnType<typeof getEmployeeHistory>
  onClose: () => void
}) {
  const isDisciplinary = type === 'disciplinary'
  const isOtherSi = type === 'otro-si'
  const title = isDisciplinary
    ? 'Detalle del proceso disciplinario'
    : isOtherSi
      ? 'Otro Sí del contrato laboral'
      : 'Contrato laboral'

  return (
    <div     className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalle-modal-title"
        className="my-auto w-full max-w-lg rounded-2xl border bg-white p-6 shadow-xl"
      >
        <h2 id="detalle-modal-title" className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{employeeName}</p>
        <div className="mt-5 rounded-xl bg-muted/50 p-4 text-sm">
          {isDisciplinary ? (
            <dl className="grid gap-3">
              <DetailField label="Fecha de apertura" value={formatDate(history.procesoDisciplinario.fecha ?? '')} />
              <DetailField label="Estado" value={history.procesoDisciplinario.estado ?? 'Sin información'} />
              <DetailField label="Resumen" value={history.procesoDisciplinario.descripcion ?? 'Sin información'} />
            </dl>
          ) : isOtherSi ? (
            <dl className="grid gap-3">
              <DetailField label="Fecha" value={formatDate(history.contrato.fechaOtroSi ?? '')} />
              <DetailField label="Descripción" value={history.contrato.detalleOtroSi ?? 'Sin información'} />
            </dl>
          ) : (
            <dl className="grid gap-3">
              <DetailField label="Número de contrato" value={history.contrato.numero} />
              <DetailField label="Tipo" value={history.contrato.tipo} />
              <DetailField label="Fecha de firma" value={formatDate(history.contrato.fechaFirma)} />
              <p className="flex items-start gap-2 text-xs text-muted-foreground">
                <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                El archivo contractual no está adjunto a este registro.
              </p>
            </dl>
          )}
        </div>
        <div className="mt-6 flex justify-end">
          <Button type="button" onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </div>
  )
}
