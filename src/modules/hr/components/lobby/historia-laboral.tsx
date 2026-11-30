'use client'

import { useMemo, useState } from 'react'
import { Eye, Plus, Search, UserMinus, Users } from 'lucide-react'
import { EmployeeCreateDialog } from '@/modules/hr/components/lobby/employee-create-dialog'
import { Avatar, AvatarFallback } from '@/modules/hr/components/ui/avatar'
import { EmployeeHistoryDetail } from '@/modules/hr/components/lobby/employee-history-detail'
import { Button } from '@/modules/hr/components/ui/button'
import { Input } from '@/modules/hr/components/ui/input'
import { formatDate, initials, type Employee } from '@/modules/hr/lib/employees'
import type { EmployeeHistory } from '@/modules/hr/lib/employee-history'
import { cn } from '@/modules/hr/lib/utils'

const statusStyles: Record<Employee['estado'], string> = {
  Activo: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Vacaciones: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Incapacidad: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Incapacitado: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  'De permiso': 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Suspendido: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  Inactivo: 'bg-slate-100 text-slate-700 ring-slate-600/20',
}

type HistoriaLaboralProps = {
  employees: Employee[]
  employeeHistories: Record<string, EmployeeHistory>
  onAddEmployee: (employee: Omit<Employee, 'id'>) => void
  onRetireEmployee: (employee: Employee) => void
  onUpdateEmployee: (employee: Employee, history: EmployeeHistory) => void
}

export function HistoriaLaboral({
  employees,
  employeeHistories,
  onAddEmployee,
  onRetireEmployee,
  onUpdateEmployee,
}: HistoriaLaboralProps) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Employee | null>(null)
  const [employeeToRemove, setEmployeeToRemove] = useState<Employee | null>(null)
  const [isAddingEmployee, setIsAddingEmployee] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return employees
    return employees.filter((e) =>
      [e.nombre, e.cargo, e.departamento, e.id].some((v) => v.toLowerCase().includes(q)),
    )
  }, [employees, query])

  function handleRemoveEmployee() {
    if (!employeeToRemove) return

    onRetireEmployee(employeeToRemove)
    setEmployeeToRemove(null)
  }

  return (
    <section aria-labelledby="historia-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 id="historia-title" className="text-2xl font-semibold tracking-tight text-foreground">
            Personal Activo
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulta y gestiona el personal activo de la empresa.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => setIsAddingEmployee(true)}>
            <Plus aria-hidden="true" />
            Añadir personal
          </Button>
          <div className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 shadow-sm">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-primary">
              <Users className="size-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p className="text-lg font-semibold text-foreground">{employees.length}</p>
              <p className="text-xs text-muted-foreground">Colaboradores</p>
            </div>
          </div>
        </div>
      </div>

      {isAddingEmployee && (
        <EmployeeCreateDialog
          onClose={() => setIsAddingEmployee(false)}
          onAddEmployee={onAddEmployee}
        />
      )}

      {employeeToRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="retirar-personal-title"
            aria-describedby="retirar-personal-description"
            className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-xl"
          >
            <h2 id="retirar-personal-title" className="text-lg font-semibold text-foreground">
              Retirar personal
            </h2>
            <p id="retirar-personal-description" className="mt-2 text-sm text-muted-foreground">
              ¿Deseas retirar a <span className="font-medium text-foreground">{employeeToRemove.nombre}</span>?
              Pasará a la sección de personal retirado conservando su historial laboral en el sistema.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEmployeeToRemove(null)}>
                Cancelar
              </Button>
              <Button type="button" variant="destructive" onClick={handleRemoveEmployee}>
                Confirmar retiro
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border bg-white shadow-[0_4px_20px_rgb(0,0,0,0.04)]">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <label htmlFor="buscar-colaborador" className="sr-only">
              Buscar colaborador
            </label>
            <Input
              id="buscar-colaborador"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, cargo o área..."
              className="h-10 pl-9"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Mostrando {filtered.length} de {employees.length} registros
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap">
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
              {filtered.map((employee) => (
                <tr key={employee.id} className="transition-colors hover:bg-accent/40">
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
                  <td className="px-5 py-3.5 text-muted-foreground tabular-nums">{formatDate(employee.fechaIngreso)}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
                        statusStyles[employee.estado],
                      )}
                    >
                      {employee.estado}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(employee)}
                        aria-label={`Ver Detalle de ${employee.nombre}`}
                        className="border-primary/30 text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground"
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        Ver Detalle
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setEmployeeToRemove(employee)}
                      >
                        <UserMinus className="size-3.5" aria-hidden="true" />
                        Retirar
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted-foreground">
                    No se encontraron colaboradores que coincidan con la búsqueda.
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
          onClose={() => setSelected(null)}
          onSave={(employee, history) => {
            onUpdateEmployee(employee, history)
            setSelected(employee)
          }}
        />
      )}

    </section>
  )
}
