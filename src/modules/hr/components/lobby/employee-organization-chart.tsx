'use client'

import { Network } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/modules/hr/components/ui/avatar'
import type { Employee } from '@/modules/hr/lib/employee-record'
import { initials } from '@/modules/hr/lib/employees'

interface OrganizationNode {
  employee: Employee
  reports: OrganizationNode[]
}

export function EmployeeOrganizationChart({ employees }: { employees: Employee[] }) {
  const nodes = new Map<string, OrganizationNode>()
  employees.forEach((employee) => nodes.set(employee.id, { employee, reports: [] }))
  const roots: OrganizationNode[] = []

  for (const employee of employees) {
    const node = nodes.get(employee.id)
    if (!node) continue

    const managerId = employee.employment?.managerId
    const managerName = employee.employment?.managerName?.trim().toLocaleLowerCase('es')
    const manager = (managerId ? nodes.get(managerId) : undefined)
      ?? employees
        .filter((candidate) => candidate.id !== employee.id)
        .map((candidate) => nodes.get(candidate.id))
        .find((candidate) => candidate?.employee.nombre.trim().toLocaleLowerCase('es') === managerName)

    if (manager && manager.employee.id !== employee.id) {
      manager.reports.push(node)
    } else {
      roots.push(node)
    }
  }

  for (const node of nodes.values()) {
    node.reports.sort((a, b) =>
      a.employee.departamento.localeCompare(b.employee.departamento, 'es')
      || a.employee.cargo.localeCompare(b.employee.cargo, 'es')
      || a.employee.nombre.localeCompare(b.employee.nombre, 'es'),
    )
  }

  const reached = new Set<string>()
  function markReached(node: OrganizationNode, path = new Set<string>()) {
    if (path.has(node.employee.id)) return
    reached.add(node.employee.id)
    const nextPath = new Set(path).add(node.employee.id)
    node.reports.forEach((report) => markReached(report, nextPath))
  }
  roots.forEach((root) => markReached(root))

  const disconnectedRoots: OrganizationNode[] = []
  for (const node of nodes.values()) {
    if (reached.has(node.employee.id)) continue
    disconnectedRoots.push(node)
    markReached(node)
  }
  const hierarchyRoots = [...roots, ...disconnectedRoots]
  const totalLevels = hierarchyRoots.reduce((max, root) => Math.max(max, getDepth(root)), 0)

  return (
    <section aria-labelledby="organization-chart-title" className="rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="organization-chart-title" className="flex items-center gap-2 text-lg font-semibold">
            <Network className="size-5 text-primary" aria-hidden="true" />
            Mapa jerárquico
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Estructura de cargos desde la gerencia hacia los equipos y áreas.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          {employees.length} colaboradores · {totalLevels} {totalLevels === 1 ? 'nivel' : 'niveles'}
        </p>
      </header>

      {hierarchyRoots.length ? (
        <div className="mt-6 flex flex-col items-center gap-8">
          {hierarchyRoots.map((root) => (
            <HierarchyNodeView key={root.employee.id} node={root} depth={0} />
          ))}
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          No hay colaboradores para mostrar en el organigrama.
        </p>
      )}
      <p className="mt-5 text-xs text-muted-foreground">
        La relación entre cargos se toma del jefe asignado en cada expediente.
      </p>
    </section>
  )
}

function HierarchyNodeView({
  node,
  depth,
  path = new Set<string>(),
}: {
  node: OrganizationNode
  depth: number
  path?: Set<string>
}) {
  if (path.has(node.employee.id)) return null
  const nextPath = new Set(path).add(node.employee.id)

  return (
    <div className="flex w-full flex-col items-center">
      <article className={`w-full max-w-sm rounded-xl border p-4 ${depth === 0 ? 'border-primary/40 bg-primary/5 shadow-sm' : 'bg-white'}`}>
        <div className="flex items-center gap-3">
          <Avatar className="size-10 shrink-0">
            <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
              {initials(node.employee.nombre)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{node.employee.nombre}</p>
            <p className="truncate text-sm text-foreground">{node.employee.cargo}</p>
            <p className="truncate text-xs text-muted-foreground">{node.employee.departamento}</p>
          </div>
          <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-[11px] text-muted-foreground">
            Nivel {depth + 1}
          </span>
        </div>
      </article>

      {node.reports.length > 0 && (
        <>
          <div className="h-6 w-px bg-border" aria-hidden="true" />
          <ul className="grid w-full grid-cols-1 justify-items-center gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {node.reports.map((report) => (
              <li key={report.employee.id} className="flex w-full flex-col items-center">
                <div className="h-5 w-px bg-border" aria-hidden="true" />
                <HierarchyNodeView node={report} depth={depth + 1} path={nextPath} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function getDepth(node: OrganizationNode, path = new Set<string>()): number {
  if (path.has(node.employee.id)) return 0
  const nextPath = new Set(path).add(node.employee.id)
  return 1 + Math.max(0, ...node.reports.map((report) => getDepth(report, nextPath)))
}
