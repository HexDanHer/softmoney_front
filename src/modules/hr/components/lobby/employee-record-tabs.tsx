'use client'

import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  Clock3,
  FileText,
  GraduationCap,
  Laptop,
  Languages,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { Button } from '@/modules/hr/components/ui/button'
import { EmployeeSkills } from '@/modules/hr/components/lobby/employee-skills'
import { formatDate } from '@/modules/hr/lib/employees'
import type { Employee, EmployeeTimelineEvent } from '@/modules/hr/lib/employee-record'
import type { EmployeeHistory } from '@/modules/hr/lib/employee-history'
import type { EmployeeSkillInput } from '@/modules/hr/lib/skills'

const tabs = [
  { id: 'overview', label: 'Resumen', icon: FileText },
  { id: 'work', label: 'Laboral', icon: BriefcaseBusiness },
  { id: 'compensation', label: 'Compensación', icon: Wallet },
  { id: 'education', label: 'Formación', icon: GraduationCap },
  { id: 'experience', label: 'Experiencia', icon: Building2 },
  { id: 'performance', label: 'Desempeño', icon: ChartNoAxesCombined },
  { id: 'skills', label: 'Habilidades', icon: Sparkles },
  { id: 'time', label: 'Tiempo y ausencias', icon: CalendarDays },
  { id: 'documents', label: 'Documentos', icon: FileText },
  { id: 'assets', label: 'Activos', icon: Laptop },
  { id: 'timeline', label: 'Cronología 360°', icon: Clock3 },
] as const

type TabId = (typeof tabs)[number]['id']

export function EmployeeRecordTabs({
  employee,
  history,
  actions,
  isEditing,
  onAddSkill,
  children,
}: {
  employee: Employee
  history: EmployeeHistory
  actions: ReactNode
  isEditing: boolean
  onAddSkill?: (skill: EmployeeSkillInput) => void
  children: ReactNode
}) {
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % tabs.length
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = tabs.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    setActiveTab(tabs[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <section aria-label="Secciones del expediente digital" className="flex flex-col gap-5">
      <div role="tablist" aria-label="Expediente del empleado" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {tabs.map(({ id, label, icon: Icon }, index) => (
          <Button
            key={id}
            id={`employee-tab-${id}`}
            ref={(element) => { tabRefs.current[index] = element }}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls="employee-tab-panel"
            tabIndex={activeTab === id ? 0 : -1}
            variant={activeTab === id ? 'default' : 'outline'}
            className="justify-start"
            onKeyDown={(event) => handleTabKeyDown(event, index)}
            onClick={() => setActiveTab(id)}
          >
            <Icon aria-hidden="true" />
            <span className="truncate">{label}</span>
          </Button>
        ))}
      </div>

      {actions && (activeTab === 'overview' || isEditing) && <div className="flex justify-end gap-2">{actions}</div>}

      <div
        id="employee-tab-panel"
        role="tabpanel"
        aria-labelledby={`employee-tab-${activeTab}`}
        className="min-w-0"
      >
        {activeTab === 'overview'
          ? children
          : activeTab === 'skills'
            ? <EmployeeSkills skills={employee.skills ?? []} onAddSkill={onAddSkill} readOnly={!onAddSkill} />
            : renderTab(activeTab, employee, history)}
      </div>
    </section>
  )
}

function renderTab(tab: Exclude<TabId, 'overview' | 'skills'>, employee: Employee, history: EmployeeHistory) {
  switch (tab) {
    case 'work':
      return (
        <ModulePanel title="Información contractual y laboral" description="Asignación, jornada y contratos registrados.">
          {employee.employment ? (
            <FieldGrid
              fields={[
                ['Modalidad', employee.employment.modality],
                ['Centro de trabajo', employee.employment.workplace],
                ['Área', employee.employment.area],
                ['Departamento', employee.employment.department],
                ['Jefatura', employee.employment.managerName],
                ['Jerarquía', employee.employment.hierarchyPath?.join(' / ')],
                ['Jornada', employee.employment.schedule.description],
                ['Horas semanales', String(employee.employment.schedule.hoursPerWeek)],
              ]}
            />
          ) : (
            <FieldGrid fields={[['Cargo', employee.cargo], ['Departamento', employee.departamento]]} />
          )}
          {employee.contracts && employee.contracts.length > 0 ? (
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {employee.contracts.map((contract) => (
                <article key={contract.id} className="rounded-xl border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-medium">{contract.number}</h3>
                    <StatusLabel>{contract.status}</StatusLabel>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{contract.type}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Desde {formatDate(contract.startDate)}
                    {contract.endDate ? ` · Hasta ${formatDate(contract.endDate)}` : ''}
                  </p>
                  {contract.endDate && <ExpirationNotice date={contract.endDate} />}
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
              Contrato {history.contrato.numero} · {history.contrato.tipo} · Firmado el {formatDate(history.contrato.fechaFirma)}
            </p>
          )}
        </ModulePanel>
      )
    case 'compensation':
      return (
        <ModulePanel title="Salario y compensaciones" description="Historial salarial, beneficios y datos para nómina.">
          {employee.salaryHistory?.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {[...employee.salaryHistory]
                .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))
                .map((salary) => (
                  <article key={salary.id} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-lg font-semibold">{formatMoney(salary.baseSalary, salary.currency)}</p>
                      <StatusLabel>{salary.reason}</StatusLabel>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">Vigente desde {formatDate(salary.effectiveDate)}</p>
                    {[...(salary.benefits ?? []), ...(salary.bonus ?? [])].map((benefit) => (
                      <p key={benefit.id} className="mt-2 text-sm">
                        {benefit.name}: {benefit.amount === undefined ? 'Incluido' : formatMoney(benefit.amount, benefit.currency)}
                      </p>
                    ))}
                  </article>
                ))}
            </div>
          ) : (
            <EmptyState>No hay registros salariales disponibles.</EmptyState>
          )}
          {employee.payrollAccount && (
            <div className="mt-5 rounded-xl border p-4">
              <h3 className="font-medium">Cuenta para nómina</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {employee.payrollAccount.bankName} · {employee.payrollAccount.accountType} · {employee.payrollAccount.accountNumberMasked}
              </p>
            </div>
          )}
        </ModulePanel>
      )
    case 'education':
      return (
        <ModulePanel title="Formación académica y certificaciones" description="Estudios, credenciales e idiomas del colaborador.">
          <RecordList
            items={employee.education ?? []}
            getKey={(item) => item.id}
            render={(item) => (
              <>
                <h3 className="font-medium">{item.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.institution} · {item.level} · {item.status}</p>
                {item.completedAt && <p className="mt-1 text-xs text-muted-foreground">Finalizado: {formatDate(item.completedAt)}</p>}
              </>
            )}
            empty="No hay estudios registrados."
          />
          {employee.certifications?.length ? (
            <div className="mt-5">
              <h3 className="mb-3 font-semibold">Certificaciones</h3>
              <div className="grid gap-3 md:grid-cols-2">
                {employee.certifications.map((certification) => (
                  <article key={certification.id} className="rounded-xl border p-4">
                    <h4 className="font-medium">{certification.name}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">{certification.issuer}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Emitida {formatDate(certification.issuedAt)}
                      {certification.expiresAt ? ` · Vence ${formatDate(certification.expiresAt)}` : ' · Sin vencimiento'}
                    </p>
                    {certification.expiresAt && <ExpirationNotice date={certification.expiresAt} />}
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No hay certificaciones registradas.</p>
          )}
          {employee.languages?.length ? (
            <div className="mt-5">
              <h3 className="mb-3 flex items-center gap-2 font-semibold"><Languages className="size-4" aria-hidden="true" /> Idiomas</h3>
              <div className="flex flex-wrap gap-2">
                {employee.languages.map((language) => (
                  <StatusLabel key={language.language}>{language.language} · {language.level}</StatusLabel>
                ))}
              </div>
            </div>
          ) : null}
        </ModulePanel>
      )
    case 'experience':
      return (
        <ModulePanel title="Experiencia laboral previa" description="Trayectoria profesional antes del ingreso a la organización.">
          <RecordList
            items={employee.previousExperience ?? []}
            getKey={(item) => item.id}
            render={(item) => (
              <>
                <h3 className="font-medium">{item.role} · {item.company}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatDate(item.startedAt)} – {item.endedAt ? formatDate(item.endedAt) : 'Actualidad'}
                </p>
                {item.summary && <p className="mt-2 text-sm">{item.summary}</p>}
                {item.achievements?.length ? (
                  <ul className="mt-2 list-inside list-disc text-sm text-muted-foreground">
                    {item.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}
                  </ul>
                ) : null}
              </>
            )}
            empty="No hay experiencias previas registradas."
          />
        </ModulePanel>
      )
    case 'performance':
      return (
        <ModulePanel title="Desempeño y desarrollo" description="Evaluaciones, KPIs y planes individuales de desarrollo.">
          <RecordList
            items={employee.performanceReviews ?? []}
            getKey={(item) => item.id}
            render={(review) => (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-medium">Evaluación {review.period}</h3>
                  <StatusLabel>{review.rating}/{review.scale}</StatusLabel>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatDate(review.reviewedAt)} · Evaluó: {review.reviewer}
                </p>
                <p className="mt-2 text-sm">{review.summary}</p>
                {review.kpis?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {review.kpis.map((kpi) => (
                      <StatusLabel key={kpi.name}>
                        {kpi.name}: {kpi.result}{kpi.unit ?? ''} / {kpi.target}{kpi.unit ?? ''}
                      </StatusLabel>
                    ))}
                  </div>
                ) : null}
              </>
            )}
            empty="No hay evaluaciones de desempeño registradas."
          />
          {employee.developmentPlans?.length ? (
            <div className="mt-5">
              <h3 className="mb-3 font-semibold">Planes de desarrollo (PDI)</h3>
              <div className="grid gap-3 md:grid-cols-2">
                {employee.developmentPlans.map((plan) => (
                  <article key={plan.id} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-medium">{plan.title}</h4>
                      <StatusLabel>{plan.status}</StatusLabel>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{plan.objective}</p>
                    <p className="mt-2 text-xs text-muted-foreground">Responsable: {plan.owner} · Fecha objetivo: {formatDate(plan.dueDate)}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </ModulePanel>
      )
    case 'time':
      return (
        <ModulePanel title="Control de tiempo y ausencias" description="Saldo de vacaciones, permisos, incapacidades y licencias.">
          {employee.timeOff ? (
            <FieldGrid
              fields={[
                ['Vacaciones disponibles', `${employee.timeOff.vacationDaysAvailable} días`],
                ['Vacaciones acumuladas', `${employee.timeOff.vacationDaysAccrued} días`],
                ['Saldo actualizado al', formatDate(employee.timeOff.asOf)],
              ]}
            />
          ) : (
            <EmptyState>No hay saldos de tiempo libre disponibles.</EmptyState>
          )}
          <div className="mt-5">
            <h3 className="mb-3 font-semibold">Solicitudes y novedades</h3>
            <RecordList
              items={employee.leaveRequests ?? []}
              getKey={(item) => item.id}
              render={(item) => (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-medium">{item.type} · {item.days} días</h4>
                    <StatusLabel>{item.status}</StatusLabel>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatDate(item.startedAt)} – {formatDate(item.endedAt)}
                  </p>
                </>
              )}
              empty="No hay permisos, licencias o incapacidades registrados."
            />
          </div>
        </ModulePanel>
      )
    case 'documents':
      return (
        <ModulePanel title="Repositorio documental" description="Documentos del expediente con seguimiento de vencimientos.">
          <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Los archivos aún no están adjuntos ni almacenados en un repositorio.
          </p>
          <RecordList
            items={employee.documents ?? []}
            getKey={(item) => item.id}
            render={(item) => (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-medium">{item.name}</h3>
                  <StatusLabel>{item.type}</StatusLabel>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Cargado {formatDate(item.uploadedAt)}
                  {item.expiresAt ? ` · Vence ${formatDate(item.expiresAt)}` : ' · Sin vencimiento'}
                  {item.confidential ? ' · Confidencial' : ''}
                </p>
                {item.expiresAt && <ExpirationNotice date={item.expiresAt} />}
              </>
            )}
            empty="No hay documentos adjuntos. La carga segura se habilitará al conectar el repositorio de archivos."
          />
        </ModulePanel>
      )
    case 'assets':
      return (
        <ModulePanel title="Inventario de activos" description="Equipos asignados y control de devolución para offboarding.">
          <RecordList
            items={employee.assets ?? []}
            getKey={(item) => item.id}
            render={(item) => (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-medium">{item.name}</h3>
                  <StatusLabel>{item.returnedAt ? 'Devuelto' : 'Asignado'}</StatusLabel>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{item.type} · Serie: {item.serialNumber}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Asignado {formatDate(item.assignedAt)}
                  {item.returnedAt ? ` · Devuelto ${formatDate(item.returnedAt)}` : ''}
                </p>
              </>
            )}
            empty="No hay activos asignados a este colaborador."
          />
          <div className="mt-5">
            <h3 className="mb-3 font-semibold">Checklist de offboarding</h3>
            <RecordList
              items={employee.offboardingChecklist ?? []}
              getKey={(item) => item.id}
              render={(item) => (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-medium">{item.task}</h4>
                    {item.owner && <p className="mt-1 text-xs text-muted-foreground">Responsable: {item.owner}</p>}
                  </div>
                  <StatusLabel>{item.status}</StatusLabel>
                </div>
              )}
              empty="No hay checklist de offboarding registrado."
            />
          </div>
        </ModulePanel>
      )
    case 'timeline':
      return (
        <ModulePanel title="Vista 360°" description="Cronología de hitos importantes en la vida laboral del colaborador.">
          <EmployeeTimeline employee={employee} history={history} />
        </ModulePanel>
      )
  }
}

function EmployeeTimeline({ employee, history }: { employee: Employee; history: EmployeeHistory }) {
  const events: EmployeeTimelineEvent[] = [
    { id: 'employment-start', date: employee.fechaIngreso, type: 'Ingreso', title: 'Ingreso a la organización', description: `${employee.cargo} · ${employee.departamento}` },
    { id: 'contract-signed', date: history.contrato.fechaFirma, type: 'Contrato', title: 'Firma de contrato', description: `${history.contrato.numero} · ${history.contrato.tipo}` },
  ]

  if (history.procesoDisciplinario.existe && history.procesoDisciplinario.fecha) {
    events.push({
      id: 'disciplinary-process',
      date: history.procesoDisciplinario.fecha,
      type: 'Proceso disciplinario',
      title: 'Proceso disciplinario',
      description: history.procesoDisciplinario.estado,
    })
  }

  employee.salaryHistory?.forEach((salary) => {
    events.push({
      id: salary.id,
      date: salary.effectiveDate,
      type: salary.reason === 'Aumento' ? 'Aumento' : 'Otro',
      title: salary.reason === 'Aumento' ? 'Aumento salarial' : 'Actualización de compensación',
      description: formatMoney(salary.baseSalary, salary.currency),
    })
  })

  employee.performanceReviews?.forEach((review) => {
    events.push({
      id: review.id,
      date: review.reviewedAt,
      type: 'Evaluación',
      title: `Evaluación ${review.period}`,
      description: `Calificación: ${review.rating}/${review.scale}`,
    })
  })

  employee.education?.forEach((education) => {
    if (!education.completedAt) return
    events.push({
        id: education.id,
        date: education.completedAt,
        type: 'Formación',
        title: `Formación completada: ${education.title}`,
        description: education.institution,
    })
  })

  employee.leaveRequests?.forEach((leave) => {
    events.push({
      id: leave.id,
      date: leave.startedAt,
      type: 'Ausencia',
      title: leave.type,
      description: `${leave.days} días · ${leave.status}`,
    })
  })

  employee.assets?.forEach((asset) => {
    events.push({
      id: asset.id,
      date: asset.assignedAt,
      type: 'Activo',
      title: `Activo asignado: ${asset.name}`,
      description: asset.serialNumber,
    })
  })

  employee.documents?.forEach((document) => {
    events.push({
      id: document.id,
      date: document.uploadedAt,
      type: 'Documento',
      title: `Documento cargado: ${document.name}`,
    })
  })

  employee.disciplinaryProcesses?.forEach((process) => {
    events.push({
      id: process.id,
      date: process.openedAt,
      type: 'Proceso disciplinario',
      title: 'Proceso disciplinario',
      description: process.status,
    })
  })
  events.push(...(employee.timeline ?? []))

  const sortedEvents = events
    .filter((event) => !Number.isNaN(Date.parse(event.date)))
    .sort((a, b) => b.date.localeCompare(a.date))

  return sortedEvents.length ? (
    <ol className="relative ml-2 border-l">
      {sortedEvents.map((event) => (
        <li key={`${event.type}-${event.id}`} className="relative pb-6 pl-6 last:pb-0">
          <span className="absolute top-1 left-[-5px] size-2.5 rounded-full bg-primary ring-4 ring-white" aria-hidden="true" />
          <p className="text-xs font-medium text-muted-foreground">{formatDate(event.date)} · {event.type}</p>
          <h3 className="mt-1 font-medium">{event.title}</h3>
          {event.description && <p className="mt-1 text-sm text-muted-foreground">{event.description}</p>}
        </li>
      ))}
    </ol>
  ) : (
    <EmptyState>No hay hitos disponibles para construir la cronología.</EmptyState>
  )
}

function ModulePanel({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function FieldGrid({ fields }: { fields: Array<[string, string | undefined]> }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {fields.filter(([, value]) => value).map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
          <dd className="mt-1 break-words text-sm font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function RecordList<T>({
  items,
  getKey,
  render,
  empty,
}: {
  items: T[]
  getKey: (item: T) => string
  render: (item: T) => ReactNode
  empty: string
}) {
  return items.length ? (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((item) => <article key={getKey(item)} className="rounded-xl border p-4">{render(item)}</article>)}
    </div>
  ) : (
    <EmptyState>{empty}</EmptyState>
  )
}

function EmptyState({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`rounded-xl border border-dashed bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground ${className}`}>
      {children}
    </p>
  )
}

function StatusLabel({ children }: { children: ReactNode }) {
  return <span className="inline-flex rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">{children}</span>
}

function ExpirationNotice({ date }: { date: string }) {
  const daysUntilExpiry = Math.ceil(
    (new Date(`${date}T00:00:00Z`).getTime() - Date.now()) / 86_400_000,
  )

  if (!Number.isFinite(daysUntilExpiry)) return null

  const label = daysUntilExpiry < 0
    ? 'Vencido'
    : daysUntilExpiry <= 30
      ? `Vence en ${daysUntilExpiry} días`
      : 'Vigente'
  const style = daysUntilExpiry < 0
    ? 'bg-red-50 text-red-700'
    : daysUntilExpiry <= 30
      ? 'bg-amber-50 text-amber-800'
      : 'bg-emerald-50 text-emerald-700'

  return <p className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${style}`} role="status">{label}</p>
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency }).format(amount)
}
