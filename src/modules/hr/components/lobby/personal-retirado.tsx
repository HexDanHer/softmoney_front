'use client'

import { useMemo, useState } from 'react'
import { Eye, Search, UserRoundCheck, Users } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/modules/hr/components/ui/avatar'
import { Button } from '@/modules/hr/components/ui/button'
import { EmployeeHistoryDetail } from '@/modules/hr/components/lobby/employee-history-detail'
import { EmployeeReentryDialog, type ReentryDetails } from '@/modules/hr/components/lobby/employee-reentry-dialog'
import { Input } from '@/modules/hr/components/ui/input'
import { formatDate, initials, type Employee } from '@/modules/hr/lib/employees'
import type { EmployeeHistory } from '@/modules/hr/lib/employee-history'

export function PersonalRetirado({
  employees,
  employeeHistories,
  onReentry,
}: {
  employees: Employee[]
  employeeHistories: Record<string, EmployeeHistory>
  onReentry: (employee: Employee, details: ReentryDetails) => void
}) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Employee | null>(null)
  const [reentryEmployee, setReentryEmployee] = useState<Employee | null>(null)

  const filteredEmployees = useMemo(() => {
    const search = query.trim().toLowerCase()
    if (!search) return employees
    return employees.filter((employee) =>
      [employee.nombre, employee.cargo, employee.departamento, employee.id].some((value) =>
        value.toLowerCase().includes(search),
      ),
    )
  }, [employees, query])

  return (
    <section aria-labelledby="personal-retirado-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 id="personal-retirado-title" className="text-2xl font-semibold tracking-tight text-foreground">
            Personal retirado
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulta el personal trasladado desde Personal Activo.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 shadow-sm">
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-primary">
            <Users className="size-4" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="text-lg font-semibold text-foreground">{employees.length}</p>
            <p className="text-xs text-muted-foreground">Personal retirado</p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-[0_4px_20px_rgb(0,0,0,0.04)]">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <label htmlFor="buscar-personal-retirado" className="sr-only">
              Buscar personal retirado
            </label>
            <Input
              id="buscar-personal-retirado"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nombre, cargo o área..."
              className="h-10 pl-9"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Mostrando {filteredEmployees.length} de {employees.length} registros
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap">
            <thead>
              <tr className="bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-5 py-3">Nombre</th>
                <th scope="col" className="px-5 py-3">Cargo</th>
                <th scope="col" className="px-5 py-3">Departamento</th>
                <th scope="col" className="px-5 py-3">Fecha de ingreso</th>
                <th scope="col" className="px-5 py-3">Estado</th>
                <th scope="col" className="px-5 py-3 text-right">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredEmployees.map((employee) => (
                <tr key={employee.id}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                          {initials(employee.nombre)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="leading-tight">
                        <p className="font-medium text-foreground">{employee.nombre}</p>
                        <p className="text-xs text-muted-foreground">{employee.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-foreground">{employee.cargo}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{employee.departamento}</td>
                  <td className="px-5 py-3.5 text-muted-foreground tabular-nums">
                    {formatDate(employee.fechaIngreso)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-600/20">
                      Retirado
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(employee)}
                        aria-label={`Ver expediente de ${employee.nombre}`}
                        className="border-primary/30 text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground"
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        Ver detalles
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setReentryEmployee(employee)}
                        aria-label={`Iniciar reingreso de ${employee.nombre}`}
                      >
                        <UserRoundCheck className="size-3.5" aria-hidden="true" />
                        Reingreso
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted-foreground">
                    {employees.length === 0
                      ? 'Aún no hay personal retirado.'
                      : 'No se encontró personal que coincida con la búsqueda.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <EmployeeHistoryDetail
          key={selected.id}
          employee={selected}
          history={employeeHistories[selected.id]}
          readOnly
          onClose={() => setSelected(null)}
        />
      )}

      {reentryEmployee && (
        <EmployeeReentryDialog
          key={reentryEmployee.id}
          employee={reentryEmployee}
          onClose={() => setReentryEmployee(null)}
          onConfirm={(details) => {
            onReentry(reentryEmployee, details)
            setReentryEmployee(null)
          }}
        />
      )}
    </section>
  )
}
