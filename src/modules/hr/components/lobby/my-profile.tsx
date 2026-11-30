'use client'

import { useState, type FormEvent } from 'react'
import {
  BriefcaseBusiness,
  Check,
  CircleHelp,
  ContactRound,
  Heart,
  RotateCcw,
  Save,
  UserRound,
} from 'lucide-react'
import { Button } from '@/modules/hr/components/ui/button'
import { Input } from '@/modules/hr/components/ui/input'

export type ProfileInformation = {
  birthDate: string
  documentType: string
  documentNumber: string
  personalEmail: string
  phone: string
  address: string
  emergencyContactName: string
  emergencyContactRelationship: string
  emergencyContactPhone: string
}

type MyProfileProps = {
  name: string
  role: string
  information: ProfileInformation
  onSave: (information: ProfileInformation) => void | Promise<void>
}

const profileFields: { key: keyof ProfileInformation; label: string }[] = [
  { key: 'birthDate', label: 'Fecha de nacimiento' },
  { key: 'documentType', label: 'Tipo de documento' },
  { key: 'documentNumber', label: 'Número de documento' },
  { key: 'personalEmail', label: 'Correo personal' },
  { key: 'phone', label: 'Teléfono de contacto' },
  { key: 'address', label: 'Dirección de residencia' },
  { key: 'emergencyContactName', label: 'Nombre del contacto' },
  { key: 'emergencyContactRelationship', label: 'Parentesco' },
  { key: 'emergencyContactPhone', label: 'Teléfono de emergencia' },
]

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function ProfileField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  maxLength,
}: {
  label: string
  name: string
  type?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxLength?: number
}) {
  return (
    <label htmlFor={name} className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
      {label}
      <Input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder ?? 'No registrado'}
        maxLength={maxLength}
      />
    </label>
  )
}

export function MyProfile({ name, role, information, onSave }: MyProfileProps) {
  const [draft, setDraft] = useState(information)
  const [saved, setSaved] = useState(false)
  const completedFields = profileFields.filter(({ key }) => draft[key].trim()).length
  const completion = Math.round((completedFields / profileFields.length) * 100)

  function update<K extends keyof ProfileInformation>(key: K, value: ProfileInformation[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onSave(draft)
    setSaved(true)
  }

  function handleCancel() {
    setDraft(information)
    setSaved(false)
  }

  return (
    <section aria-labelledby="profile-title" className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-medium text-primary">Tu cuenta</p>
        <h1 id="profile-title" className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Mi perfil
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Consulta tu información laboral y mantén actualizados tus datos personales y de contacto.
        </p>
      </header>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-white/15 text-xl font-semibold ring-2 ring-white/30">
              {initials(name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-primary-foreground/75">Perfil de colaborador</p>
              <h2 className="mt-0.5 truncate text-xl font-semibold">{name}</h2>
              <p className="mt-1 text-sm text-primary-foreground/85">{role}</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
              <span className="size-2 rounded-full bg-emerald-300" aria-hidden="true" />
              Cuenta activa
            </span>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <section aria-labelledby="personal-info-title" className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <UserRound className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="personal-info-title" className="font-semibold text-foreground">Información personal</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Datos básicos de identificación y contacto.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <ProfileField
                  label="Fecha de nacimiento"
                  name="birthDate"
                  type="date"
                  value={draft.birthDate}
                  onChange={(value) => update('birthDate', value)}
                />
                <label htmlFor="documentType" className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
                  Tipo de documento
                  <select
                    id="documentType"
                    name="documentType"
                    value={draft.documentType}
                    onChange={(event) => update('documentType', event.target.value)}
                    className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <option value="">Selecciona un tipo</option>
                    <option value="Cédula de ciudadanía">Cédula de ciudadanía</option>
                    <option value="Cédula de extranjería">Cédula de extranjería</option>
                    <option value="Pasaporte">Pasaporte</option>
                    <option value="Permiso por protección temporal">Permiso por protección temporal</option>
                  </select>
                </label>
                <ProfileField
                  label="Número de documento"
                  name="documentNumber"
                  value={draft.documentNumber}
                  onChange={(value) => update('documentNumber', value)}
                  maxLength={30}
                />
                <ProfileField
                  label="Correo personal"
                  name="personalEmail"
                  type="email"
                  value={draft.personalEmail}
                  onChange={(value) => update('personalEmail', value)}
                  maxLength={254}
                />
                <ProfileField
                  label="Teléfono de contacto"
                  name="phone"
                  type="tel"
                  value={draft.phone}
                  onChange={(value) => update('phone', value)}
                  maxLength={30}
                />
                <ProfileField
                  label="Dirección de residencia"
                  name="address"
                  value={draft.address}
                  onChange={(value) => update('address', value)}
                  maxLength={200}
                />
              </div>
            </section>

            <section aria-labelledby="emergency-info-title" className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <Heart className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="emergency-info-title" className="font-semibold text-foreground">Contacto de emergencia</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Persona a quien contactar en caso de emergencia.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <ProfileField
                  label="Nombre del contacto"
                  name="emergencyContactName"
                  value={draft.emergencyContactName}
                  onChange={(value) => update('emergencyContactName', value)}
                  maxLength={120}
                />
                <ProfileField
                  label="Parentesco"
                  name="emergencyContactRelationship"
                  value={draft.emergencyContactRelationship}
                  onChange={(value) => update('emergencyContactRelationship', value)}
                  maxLength={60}
                />
                <ProfileField
                  label="Teléfono de emergencia"
                  name="emergencyContactPhone"
                  type="tel"
                  value={draft.emergencyContactPhone}
                  onChange={(value) => update('emergencyContactPhone', value)}
                  maxLength={30}
                />
              </div>
            </section>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={handleCancel}>
                <RotateCcw aria-hidden="true" />
                Descartar cambios
              </Button>
              <Button type="submit">
                {saved ? <Check aria-hidden="true" /> : <Save aria-hidden="true" />}
                {saved ? 'Cambios guardados' : 'Guardar cambios'}
              </Button>
            </div>
            {saved && (
              <p role="status" className="-mt-3 text-right text-sm text-emerald-700">
                Tus datos se actualizaron en esta sesión de prueba.
              </p>
            )}
          </form>
        </div>

        <aside className="flex w-full shrink-0 flex-col gap-4 xl:sticky xl:top-24 xl:w-72">
          <section aria-labelledby="work-info-title" className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <BriefcaseBusiness className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="work-info-title" className="font-semibold text-foreground">Información laboral</h2>
                <p className="mt-1 text-xs text-muted-foreground">Datos de consulta</p>
              </div>
            </div>
            <dl className="mt-5 flex flex-col gap-4">
              <div className="flex gap-3">
                <BriefcaseBusiness className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-muted-foreground">Cargo</dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">{role}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <ContactRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-muted-foreground">Área</dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">Talento Humano</dd>
                </div>
              </div>
            </dl>
            <p className="mt-5 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
              ¿Necesitas actualizar tu cargo o área? Solicita el cambio al equipo de Talento Humano.
            </p>
          </section>

          <section aria-labelledby="completion-title" className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 id="completion-title" className="text-sm font-semibold text-foreground">Datos del perfil</h2>
              <span className="text-sm font-semibold text-primary">{completion}%</span>
            </div>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Completitud de los datos del perfil"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion}
            >
              <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${completion}%` }} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {completedFields} de {profileFields.length} datos personales registrados.
            </p>
          </section>

          <section aria-labelledby="privacy-title" className="rounded-2xl border border-primary/20 bg-accent/70 p-5">
            <div className="flex items-start gap-3">
              <CircleHelp className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h2 id="privacy-title" className="text-sm font-semibold text-foreground">Sobre tus datos</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Tus cambios se guardan directamente en tu perfil dentro del backend de SoftMoney.
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </section>
  )
}
