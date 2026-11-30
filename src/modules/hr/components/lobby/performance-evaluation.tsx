'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { CalendarDays, Clock3, Eye, HeartPulse, Plane, UserRoundX } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/modules/hr/components/ui/avatar'
import { Button } from '@/modules/hr/components/ui/button'
import type { AttendanceMonth, Employee } from '@/modules/hr/lib/employee-record'
import { initials } from '@/modules/hr/lib/employees'

type AttendanceTotals = {
  workedDays: number
  absentDays: number
  missedDays: number
  sickDays: number
  vacationDays: number
  otherLeaveDays: number
}

type ChartMonth = AttendanceMonth & { label: string; absentDays: number }

const series = [
  { key: 'workedDays', label: 'Días trabajados', color: '#16a34a' },
  { key: 'absentDays', label: 'Ausencias totales', color: '#64748b' },
  { key: 'missedDays', label: 'Días faltadores', color: '#dc2626' },
  { key: 'sickDays', label: 'Incapacidades', color: '#d97706' },
  { key: 'vacationDays', label: 'Vacaciones', color: '#2563eb' },
] as const

const monthFormatter = new Intl.DateTimeFormat('es-CO', { month: 'short', timeZone: 'UTC' })

function monthLabel(month: number) {
  return monthFormatter.format(new Date(Date.UTC(2025, month - 1, 1)))
}

function getMonths(employee: Employee, year: number): ChartMonth[] {
  const attendanceYear = employee.attendanceHistory?.find((record) => record.year === year)
  if (!attendanceYear) return []

  return [...attendanceYear.months]
    .sort((a, b) => a.month - b.month)
    .map((month) => ({
      ...month,
      label: monthLabel(month.month),
      absentDays: month.missedDays + month.sickDays + month.vacationDays + month.otherLeaveDays,
    }))
}

function getTotals(months: ChartMonth[]): AttendanceTotals {
  return months.reduce<AttendanceTotals>(
    (totals, month) => ({
      workedDays: totals.workedDays + month.workedDays,
      absentDays: totals.absentDays + month.absentDays,
      missedDays: totals.missedDays + month.missedDays,
      sickDays: totals.sickDays + month.sickDays,
      vacationDays: totals.vacationDays + month.vacationDays,
      otherLeaveDays: totals.otherLeaveDays + month.otherLeaveDays,
    }),
    { workedDays: 0, absentDays: 0, missedDays: 0, sickDays: 0, vacationDays: 0, otherLeaveDays: 0 },
  )
}

export function PerformanceEvaluation({ employees }: { employees: Employee[] }) {
  const years = useMemo(
    () => [...new Set(employees.flatMap((employee) => employee.attendanceHistory?.map((record) => record.year) ?? []))]
      .sort((a, b) => b - a),
    [employees],
  )
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const year = selectedYear ?? years[0]
  const companyMonths = useMemo(
    () => aggregateCompanyMonths(employees, year),
    [employees, year],
  )
  const companyTotals = getTotals(companyMonths)

  if (!years.length) {
    return (
      <section aria-labelledby="evaluation-title" className="flex flex-col gap-6">
        <header>
          <h1 id="evaluation-title" className="text-2xl font-semibold tracking-tight">Evaluación de desempeño</h1>
          <p className="mt-1 text-sm text-muted-foreground">Asistencia y desempeño anual de la empresa.</p>
        </header>
        <EmptyState>No hay datos de asistencia disponibles para generar el panel.</EmptyState>
      </section>
    )
  }

  return (
    <section aria-labelledby="evaluation-title" className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 id="evaluation-title" className="text-2xl font-semibold tracking-tight">Evaluación de desempeño</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Resumen anual de asistencia y novedades de todo el personal activo.
          </p>
        </div>
        <YearSelect id="company-attendance-year" years={years} value={year} onChange={setSelectedYear} />
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard icon={Clock3} label="Días trabajados" value={companyTotals.workedDays} tone="green" />
        <MetricCard icon={CalendarDays} label="Ausencias totales" value={companyTotals.absentDays} tone="slate" />
        <MetricCard icon={UserRoundX} label="Días faltadores" value={companyTotals.missedDays} tone="red" />
        <MetricCard icon={HeartPulse} label="Incapacidades" value={companyTotals.sickDays} tone="amber" />
        <MetricCard icon={Plane} label="Vacaciones" value={companyTotals.vacationDays} tone="blue" />
      </div>

      <section className="rounded-2xl border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="company-chart-title">
        <div className="flex flex-col gap-1">
          <h2 id="company-chart-title" className="text-lg font-semibold">Asistencia general · {year}</h2>
          <p className="text-sm text-muted-foreground">Totales mensuales agregados de {employees.length} empleados activos.</p>
        </div>
        {companyMonths.length ? (
          <AttendanceChart data={companyMonths} />
        ) : (
          <EmptyState>No hay registros para este año.</EmptyState>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm" aria-labelledby="employee-list-title">
        <div className="flex flex-col gap-1 border-b p-4 sm:p-5">
          <h2 id="employee-list-title" className="text-lg font-semibold">Detalle por empleado</h2>
          <p className="text-sm text-muted-foreground">Selecciona un expediente para consultar su historia anual.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead>
              <tr className="bg-muted/50 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-5 py-3">Empleado</th>
                <th scope="col" className="px-5 py-3">Cargo</th>
                <th scope="col" className="px-5 py-3">Departamento</th>
                <th scope="col" className="px-5 py-3">Días trabajados</th>
                <th scope="col" className="px-5 py-3 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {employees.map((employee) => {
                const totals = getTotals(getMonths(employee, year))
                return (
                  <tr key={employee.id} className="hover:bg-accent/30">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">{initials(employee.nombre)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{employee.nombre}</p>
                          <p className="text-xs text-muted-foreground">{employee.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">{employee.cargo}</td>
                    <td className="px-5 py-3 text-muted-foreground">{employee.departamento}</td>
                    <td className="px-5 py-3 tabular-nums">{totals.workedDays || '—'}</td>
                    <td className="px-5 py-3 text-right">
                      <Button type="button" variant="outline" size="sm" onClick={() => setSelectedEmployee(employee)}>
                        <Eye aria-hidden="true" />
                        Ver detalle
                      </Button>
                    </td>
                  </tr>
                )
              })}
              {employees.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">No hay empleados activos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedEmployee && (
        <IndividualAttendanceDialog
          employee={selectedEmployee}
          years={years}
          initialYear={year}
          onClose={() => setSelectedEmployee(null)}
        />
      )}
    </section>
  )
}

function aggregateCompanyMonths(employees: Employee[], year: number): ChartMonth[] {
  const monthMap = new Map<number, AttendanceTotals & { workingDays: number }>()

  for (const employee of employees) {
    for (const month of getMonths(employee, year)) {
      const current = monthMap.get(month.month) ?? {
        workingDays: 0,
        workedDays: 0,
        absentDays: 0,
        missedDays: 0,
        sickDays: 0,
        vacationDays: 0,
        otherLeaveDays: 0,
      }
      current.workingDays += month.workingDays
      current.workedDays += month.workedDays
      current.absentDays += month.absentDays
      current.missedDays += month.missedDays
      current.sickDays += month.sickDays
      current.vacationDays += month.vacationDays
      current.otherLeaveDays += month.otherLeaveDays
      monthMap.set(month.month, current)
    }
  }

  return [...monthMap.entries()]
    .sort(([a], [b]) => a - b)
    .map(([month, totals]) => ({ month, label: monthLabel(month), ...totals }))
}

function IndividualAttendanceDialog({
  employee,
  years,
  initialYear,
  onClose,
}: {
  employee: Employee
  years: number[]
  initialYear: number
  onClose: () => void
}) {
  const [year, setYear] = useState(initialYear)
  const months = getMonths(employee, year)
  const totals = getTotals(months)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="individual-attendance-title"
        className="flex h-[min(90dvh,900px)] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border bg-white p-4 shadow-2xl sm:p-6"
      >
        <header className="flex shrink-0 flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Historia anual de asistencia</p>
            <h2 id="individual-attendance-title" className="text-xl font-semibold">{employee.nombre}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{employee.cargo} · {employee.departamento}</p>
          </div>
          <div className="flex items-center gap-3">
            <YearSelect id={`employee-attendance-year-${employee.id}`} years={years} value={year} onChange={setYear} />
            <Button type="button" variant="outline" onClick={onClose}>Cerrar</Button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto py-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <MetricCard icon={Clock3} label="Días trabajados" value={totals.workedDays} tone="green" />
            <MetricCard icon={CalendarDays} label="Ausencias totales" value={totals.absentDays} tone="slate" />
            <MetricCard icon={UserRoundX} label="Días faltadores" value={totals.missedDays} tone="red" />
            <MetricCard icon={HeartPulse} label="Incapacidades" value={totals.sickDays} tone="amber" />
            <MetricCard icon={Plane} label="Vacaciones" value={totals.vacationDays} tone="blue" />
          </div>
          <div className="mt-5 rounded-2xl border p-4 sm:p-6">
            <h3 className="font-semibold">Resumen mensual · {year}</h3>
            {months.length ? <AttendanceChart data={months} /> : <EmptyState>Este empleado no tiene registros para {year}.</EmptyState>}
            <p className="mt-3 text-sm text-muted-foreground">
              Otros permisos y licencias: {totals.otherLeaveDays} días.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

function AttendanceChart({ data }: { data: ChartMonth[] }) {
  const chartWidth = Math.max(920, data.length * 76 + 90)
  const chartHeight = 350
  const chartLeft = 54
  const chartTop = 20
  const chartBottom = 286
  const chartAreaHeight = chartBottom - chartTop
  const chartAreaWidth = chartWidth - chartLeft - 20
  const maximum = Math.max(
    5,
    ...data.flatMap((month) => series.map(({ key }) => month[key])),
  )
  const yMax = Math.ceil(maximum / 5) * 5
  const groupWidth = chartAreaWidth / data.length
  const barWidth = Math.min(12, Math.max(5, (groupWidth - 14) / series.length))
  const barGap = 2
  const allBarsWidth = series.length * barWidth + (series.length - 1) * barGap

  return (
    <div className="mt-4 overflow-x-auto" role="img" aria-label="Gráfica mensual de asistencia: días trabajados, ausencias totales, faltas, incapacidades y vacaciones">
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-[320px] min-w-[920px] w-full" aria-hidden="true">
        <title>Resumen mensual de asistencia</title>
        <desc>Comparación mensual de días trabajados, ausencias totales, faltas, incapacidades y vacaciones.</desc>
        {Array.from({ length: 5 }, (_, index) => {
          const value = yMax - (yMax / 4) * index
          const y = chartTop + (chartAreaHeight / 4) * index
          return (
            <g key={index}>
              <line x1={chartLeft} x2={chartWidth - 16} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />
              <text x={chartLeft - 8} y={y + 4} textAnchor="end" fill="#64748b" fontSize="11">{Math.round(value)}</text>
            </g>
          )
        })}
        {data.map((month, monthIndex) => {
          const startX = chartLeft + monthIndex * groupWidth + (groupWidth - allBarsWidth) / 2
          return (
            <g key={month.month}>
              {series.map(({ key, color, label }, seriesIndex) => {
                const value = month[key]
                const height = (value / yMax) * chartAreaHeight
                const x = startX + seriesIndex * (barWidth + barGap)
                const y = chartBottom - height
                return (
                  <g key={key}>
                    <rect x={x} y={y} width={barWidth} height={height} rx="2" fill={color}>
                      <title>{month.label}: {label} {value} días</title>
                    </rect>
                  </g>
                )
              })}
              <text
                x={chartLeft + monthIndex * groupWidth + groupWidth / 2}
                y={chartBottom + 20}
                textAnchor="middle"
                fill="#64748b"
                fontSize="11"
                style={{ textTransform: 'capitalize' }}
              >
                {month.label}
              </text>
            </g>
          )
        })}
        <line x1={chartLeft} x2={chartWidth - 16} y1={chartBottom} y2={chartBottom} stroke="#94a3b8" />
      </svg>
      <div className="flex flex-wrap gap-x-5 gap-y-2 px-2 pt-2">
        {series.map(({ key, color, label }) => (
          <span key={key} className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-sm" style={{ backgroundColor: color }} aria-hidden="true" />
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}

function YearSelect({
  id,
  years,
  value,
  onChange,
}: {
  id: string
  years: number[]
  value: number
  onChange: (year: number) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-sm font-medium">Año</label>
      <select
        id={id}
        value={String(value)}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-10 rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {years.map((year) => <option key={year} value={year}>{year}</option>)}
      </select>
    </div>
  )
}

function MetricCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Clock3
  label: string
  value: number
  tone: 'green' | 'slate' | 'red' | 'amber' | 'blue'
}) {
  const tones: Record<typeof tone, string> = {
    green: 'bg-emerald-50 text-emerald-700',
    slate: 'bg-slate-100 text-slate-700',
    red: 'bg-red-50 text-red-700',
    amber: 'bg-amber-50 text-amber-800',
    blue: 'bg-blue-50 text-blue-700',
  }

  return (
    <article className="rounded-2xl border bg-white p-4 shadow-sm">
      <span className={`flex size-9 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="mt-3 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label} · año seleccionado</p>
    </article>
  )
}

function EmptyState({ children }: { children: ReactNode }) {
  return <p className="mt-4 rounded-xl border border-dashed bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">{children}</p>
}
