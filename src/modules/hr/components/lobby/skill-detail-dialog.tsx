'use client'

import { ArrowUpRight, BadgeCheck, BriefcaseBusiness, CalendarClock, X } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/modules/hr/components/ui/avatar'
import { Button } from '@/modules/hr/components/ui/button'
import { SkillCard } from '@/modules/hr/components/lobby/employee-skills'
import type { Employee } from '@/modules/hr/lib/employee-record'
import { formatDate, initials } from '@/modules/hr/lib/employees'
import type { EmployeeSkill } from '@/modules/hr/lib/skills'

export function SkillDetailDialog({
  employee,
  skill,
  onClose,
}: {
  employee: Employee
  skill: EmployeeSkill
  onClose: () => void
}) {
  const relatedExperience = employee.previousExperience?.filter((experience) =>
    skill.relatedExperienceIds?.includes(experience.id),
  ) ?? []

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-2 sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-detail-title"
        className="flex max-h-[min(90dvh,820px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b p-4 sm:p-6">
          <div>
            <p className="text-sm text-muted-foreground">Detalle de competencia</p>
            <h2 id="skill-detail-title" className="mt-1 text-xl font-semibold">{skill.name}</h2>
          </div>
          <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} aria-label="Cerrar detalle">
            <X aria-hidden="true" />
          </Button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          <div className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center">
            <Avatar className="size-12">
              <AvatarFallback className="bg-accent font-semibold text-accent-foreground">{initials(employee.nombre)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">{employee.nombre}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{employee.cargo} · {employee.departamento}</p>
              {employee.employment?.area && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Área: {employee.employment.area} · Centro: {employee.employment.workplace}
                </p>
              )}
            </div>
            <p className="shrink-0 rounded-full bg-muted px-3 py-1.5 text-xs font-medium">
              Antigüedad: desde {formatDate(employee.fechaIngreso)}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <SkillCard skill={skill} />
            <section className="rounded-xl border p-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <BriefcaseBusiness className="size-4 text-primary" aria-hidden="true" />
                Aplicación en el cargo
              </h3>
              <p className="mt-3 text-sm text-muted-foreground">
                {skill.evidence ?? `Competencia relacionada con las funciones de ${employee.cargo} en ${employee.departamento}.`}
              </p>
              {skill.yearsExperience !== undefined && (
                <p className="mt-3 flex items-center gap-2 text-sm">
                  <CalendarClock className="size-4 text-primary" aria-hidden="true" />
                  {skill.yearsExperience} {skill.yearsExperience === 1 ? 'año' : 'años'} de experiencia declarada
                </p>
              )}
              {skill.lastUsedAt && (
                <p className="mt-2 text-xs text-muted-foreground">Último uso: {formatDate(skill.lastUsedAt)}</p>
              )}
              {skill.validatedByManager && (
                <p className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-700">
                  <BadgeCheck className="size-4" aria-hidden="true" />
                  Validada por un líder
                </p>
              )}
            </section>
          </div>

          <section className="rounded-xl border p-4 sm:p-5">
            <h3 className="flex items-center gap-2 font-semibold">
              <ArrowUpRight className="size-4 text-primary" aria-hidden="true" />
              Experiencia relacionada
            </h3>
            {relatedExperience.length ? (
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {relatedExperience.map((experience) => (
                  <li key={experience.id} className="rounded-lg bg-muted/40 p-3">
                    <h4 className="text-sm font-medium">{experience.role} · {experience.company}</h4>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(experience.startedAt)} – {experience.endedAt ? formatDate(experience.endedAt) : 'Actualidad'}
                    </p>
                    {experience.summary && <p className="mt-2 text-sm text-muted-foreground">{experience.summary}</p>}
                    {experience.achievements?.length ? (
                      <ul className="mt-2 list-inside list-disc text-xs text-muted-foreground">
                        {experience.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 rounded-lg bg-muted/40 p-3">
                <p className="text-sm font-medium">{employee.cargo} · {employee.departamento}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {employee.previousExperience?.length
                    ? 'La habilidad no tiene experiencias previas vinculadas. Revisa la trayectoria del expediente:'
                    : 'No hay experiencias previas vinculadas a esta competencia.'}
                </p>
                {employee.previousExperience?.map((experience) => (
                  <p key={experience.id} className="mt-2 text-sm">
                    {experience.role} · {experience.company}
                  </p>
                ))}
              </div>
            )}
          </section>

          {skill.certification && (
            <section className="rounded-xl border p-4">
              <h3 className="font-semibold">Certificación asociada</h3>
              <p className="mt-2 text-sm">{skill.certification.name}</p>
              {skill.certification.issuer && <p className="mt-1 text-sm text-muted-foreground">{skill.certification.issuer}</p>}
              <div className="mt-1 flex flex-wrap gap-x-4 text-xs text-muted-foreground">
                {skill.certification.issuedAt && <span>Emitida: {formatDate(skill.certification.issuedAt)}</span>}
                {skill.certification.expiresAt && <span>Vence: {formatDate(skill.certification.expiresAt)}</span>}
              </div>
            </section>
          )}

        </div>
      </section>
    </div>
  )
}
