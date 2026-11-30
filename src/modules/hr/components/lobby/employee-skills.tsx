'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { BadgeCheck, Plus, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/modules/hr/components/ui/button'
import { Input } from '@/modules/hr/components/ui/input'
import type { EmployeeSkill, EmployeeSkillInput, SkillCategory, SkillLevel } from '@/modules/hr/lib/skills'

const categories: SkillCategory[] = ['Técnica', 'Idioma', 'Soft Skill']
const levels: SkillLevel[] = ['Básico', 'Intermedio', 'Avanzado', 'Experto']
const levelValues: Record<SkillLevel, number> = {
  Básico: 1,
  Intermedio: 2,
  Avanzado: 3,
  Experto: 4,
}

export function EmployeeSkills({
  skills,
  onAddSkill,
  readOnly = false,
}: {
  skills: EmployeeSkill[]
  onAddSkill?: (skill: EmployeeSkillInput) => void
  readOnly?: boolean
}) {
  const [isAdding, setIsAdding] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState<SkillCategory>('Técnica')
  const [level, setLevel] = useState<SkillLevel>('Intermedio')
  const [yearsExperience, setYearsExperience] = useState('')
  const [evidence, setEvidence] = useState('')
  const [certificationName, setCertificationName] = useState('')
  const [certificationIssuer, setCertificationIssuer] = useState('')
  const [certificationExpiry, setCertificationExpiry] = useState('')

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !onAddSkill) return

    onAddSkill({
      name: name.trim(),
      category,
      level,
      validatedByManager: false,
      ...(yearsExperience && { yearsExperience: Number(yearsExperience) }),
      ...(evidence.trim() && { evidence: evidence.trim() }),
      ...(certificationName.trim() && {
        certification: {
          name: certificationName.trim(),
          ...(certificationIssuer.trim() && { issuer: certificationIssuer.trim() }),
          ...(certificationExpiry && { expiresAt: certificationExpiry }),
        },
      }),
    })
    setName('')
    setCategory('Técnica')
    setLevel('Intermedio')
    setYearsExperience('')
    setEvidence('')
    setCertificationName('')
    setCertificationIssuer('')
    setCertificationExpiry('')
    setIsAdding(false)
  }

  return (
    <section aria-labelledby="employee-skills-title" className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="employee-skills-title" className="flex items-center gap-2 text-lg font-semibold">
            <Sparkles className="size-5 text-primary" aria-hidden="true" />
            Habilidades y competencias
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Conocimientos técnicos, idiomas y competencias interpersonales.
          </p>
        </div>
        {!readOnly && onAddSkill && (
          <Button type="button" onClick={() => setIsAdding(true)}>
            <Plus aria-hidden="true" />
            Añadir habilidad
          </Button>
        )}
      </header>

      {skills.length ? (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {skills.map((skill) => (
            <li key={skill.id}>
              <SkillCard skill={skill} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 rounded-xl border border-dashed bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
          Aún no hay habilidades registradas en este expediente.
        </p>
      )}

      {isAdding && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-skill-title"
            className="w-full max-w-xl rounded-2xl border bg-white p-5 shadow-2xl sm:p-6"
          >
            <h3 id="add-skill-title" className="text-lg font-semibold">Añadir habilidad</h3>
            <p className="mt-1 text-sm text-muted-foreground">La nueva habilidad quedará pendiente de validación del líder.</p>
            <form onSubmit={handleAdd} className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Nombre de la habilidad">
                <Input value={name} onChange={(event) => setName(event.target.value)} required autoFocus />
              </Field>
              <SelectField label="Categoría" value={category} options={categories} onChange={(value) => setCategory(value as SkillCategory)} />
              <SelectField label="Nivel" value={level} options={levels} onChange={(value) => setLevel(value as SkillLevel)} />
              <Field label="Años de experiencia (opcional)">
                <Input type="number" min="0" max="60" value={yearsExperience} onChange={(event) => setYearsExperience(event.target.value)} />
              </Field>
              <Field label="Evidencia o contexto de aplicación (opcional)">
                <textarea
                  value={evidence}
                  onChange={(event) => setEvidence(event.target.value)}
                  rows={2}
                  className="min-h-16 rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </Field>
              <Field label="Certificación asociada (opcional)">
                <Input value={certificationName} onChange={(event) => setCertificationName(event.target.value)} />
              </Field>
              {certificationName.trim() && (
                <>
                  <Field label="Entidad certificadora">
                    <Input value={certificationIssuer} onChange={(event) => setCertificationIssuer(event.target.value)} />
                  </Field>
                  <Field label="Vencimiento de certificación">
                    <Input type="date" value={certificationExpiry} onChange={(event) => setCertificationExpiry(event.target.value)} />
                  </Field>
                </>
              )}
              <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>Cancelar</Button>
                <Button type="submit">Guardar habilidad</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export function SkillCard({ skill }: { skill: EmployeeSkill }) {
  const level = levelValues[skill.level]

  return (
    <article className="h-full rounded-xl border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="break-words font-semibold">{skill.name}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{skill.category}</p>
        </div>
        {skill.validatedByManager ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
            <BadgeCheck className="size-3.5" aria-hidden="true" />
            Validada
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Pendiente
          </span>
        )}
      </div>
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Nivel</span>
          <span className="font-medium">{skill.level}</span>
        </div>
        <div className="mt-2 flex gap-1.5" aria-label={`Nivel ${skill.level}`}>
          {levels.map((item, index) => (
            <span
              key={item}
              className={`h-1.5 flex-1 rounded-full ${index < level ? 'bg-primary' : 'bg-muted'}`}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
      {skill.certification && (
        <div className="mt-4 border-t pt-3">
          <p className="text-xs font-medium">Certificación: {skill.certification.name}</p>
          {skill.certification.issuer && <p className="mt-1 text-xs text-muted-foreground">{skill.certification.issuer}</p>}
          {skill.certification.expiresAt && <p className="mt-1 text-xs text-muted-foreground">Vence: {skill.certification.expiresAt}</p>}
        </div>
      )}
    </article>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  )
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  return (
    <Field label={label}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </Field>
  )
}
