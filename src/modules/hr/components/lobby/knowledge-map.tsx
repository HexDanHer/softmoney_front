'use client'

import { useMemo, useState } from 'react'
import { Search, Users } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/modules/hr/components/ui/avatar'
import { Button } from '@/modules/hr/components/ui/button'
import { Input } from '@/modules/hr/components/ui/input'
import { EmployeeOrganizationChart } from '@/modules/hr/components/lobby/employee-organization-chart'
import { SkillCard } from '@/modules/hr/components/lobby/employee-skills'
import { SkillDetailDialog } from '@/modules/hr/components/lobby/skill-detail-dialog'
import type { Employee } from '@/modules/hr/lib/employee-record'
import { initials } from '@/modules/hr/lib/employees'
import type { EmployeeSkill, SkillCategory, SkillLevel } from '@/modules/hr/lib/skills'

const categories: Array<'Todas' | SkillCategory> = ['Todas', 'Técnica', 'Idioma', 'Soft Skill']
const levels: Array<'Todos' | SkillLevel> = ['Todos', 'Básico', 'Intermedio', 'Avanzado', 'Experto']

type TalentMatch = {
  employee: Employee
  skill: EmployeeSkill
}

export function KnowledgeMap({ employees }: { employees: Employee[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<(typeof categories)[number]>('Todas')
  const [level, setLevel] = useState<(typeof levels)[number]>('Todos')
  const [selectedMatch, setSelectedMatch] = useState<TalentMatch | null>(null)

  const matches = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('es')
    return employees.flatMap<TalentMatch>((employee) =>
      (employee.skills ?? [])
        .filter((skill) => {
          const matchesQuery = !search || [
            skill.name,
            skill.category,
            employee.nombre,
            employee.cargo,
            employee.departamento,
          ].some((value) => value.toLocaleLowerCase('es').includes(search))
          const matchesCategory = category === 'Todas' || skill.category === category
          const matchesLevel = level === 'Todos' || skill.level === level
          return matchesQuery && matchesCategory && matchesLevel
        })
        .map((skill) => ({ employee, skill })),
    ).sort((a, b) => a.skill.name.localeCompare(b.skill.name, 'es') || a.employee.nombre.localeCompare(b.employee.nombre, 'es'))
  }, [employees, query, category, level])

  return (
    <section aria-labelledby="knowledge-map-title" className="flex flex-col gap-6">
      <header>
        <h1 id="knowledge-map-title" className="text-2xl font-semibold tracking-tight">Mapa de conocimiento</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Encuentra expertos y competencias disponibles entre el personal activo.
        </p>
      </header>

      <EmployeeOrganizationChart employees={employees} />

      <div className="rounded-2xl border bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="knowledge-search" className="sr-only">Buscar habilidad o empleado</label>
            <Input
              id="knowledge-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar habilidad, empleado o departamento..."
              className="h-10 pl-9"
            />
          </div>
          <FilterSelect
            id="knowledge-category"
            label="Categoría"
            value={category}
            values={categories}
            onChange={(value) => setCategory(value as (typeof categories)[number])}
          />
          <FilterSelect
            id="knowledge-level"
            label="Nivel"
            value={level}
            values={levels}
            onChange={(value) => setLevel(value as (typeof levels)[number])}
          />
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          <Users className="size-4" aria-hidden="true" />
          {matches.length} coincidencias · {new Set(matches.map(({ employee }) => employee.id)).size} empleados
        </p>
      </div>

      {matches.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {matches.map(({ employee, skill }) => (
            <li key={`${employee.id}-${skill.id}`} className="flex flex-col gap-3 rounded-2xl border bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <Avatar className="size-10">
                  <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">{initials(employee.nombre)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <h2 className="truncate font-semibold">{employee.nombre}</h2>
                  <p className="truncate text-xs text-muted-foreground">{employee.cargo} · {employee.departamento}</p>
                </div>
              </div>
              <SkillCard skill={skill} />
              <Button type="button" variant="outline" className="w-full" onClick={() => setSelectedMatch({ employee, skill })}>
                Ver detalle
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed bg-white px-4 py-12 text-center text-sm text-muted-foreground">
          No se encontraron habilidades con esos criterios.
        </p>
      )}
      <p className="text-xs text-muted-foreground">La validación indica revisión del líder.</p>
      {selectedMatch && (
        <SkillDetailDialog
          employee={selectedMatch.employee}
          skill={selectedMatch.skill}
          onClose={() => setSelectedMatch(null)}
        />
      )}
    </section>
  )
}

function FilterSelect<T extends string>({
  id,
  label,
  value,
  values,
  onChange,
}: {
  id: string
  label: string
  value: T
  values: readonly T[]
  onChange: (value: string) => void
}) {
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="shrink-0 text-sm font-medium">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {values.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  )
}
