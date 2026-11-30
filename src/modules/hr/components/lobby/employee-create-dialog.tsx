'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '@/modules/hr/components/ui/button'
import { Input } from '@/modules/hr/components/ui/input'
import type { CompensationBenefit, Employee, EmployeeStatus } from '@/modules/hr/lib/employee-record'

type EmployeeDraft = {
  nombre: string
  cargo: string
  departamento: string
  fechaIngreso: string
  estado: EmployeeStatus
  fechaNacimiento: string
  tipoDocumento: string
  numeroDocumento: string
  correoPersonal: string
  telefono: string
  direccion: string
  eps: string
  fondoPensionCesantias: string
  contactoEmergenciaNombre: string
  contactoEmergenciaParentesco: string
  contactoEmergenciaTelefono: string
  modalidad: 'Presencial' | 'Híbrida' | 'Remota'
  centroTrabajo: string
  area: string
  jefe: string
  jerarquia: string
  jornada: string
  horasSemanales: string
  diasLaborales: string
  tipoContrato: 'Término indefinido' | 'Término fijo' | 'Obra o labor' | 'Aprendizaje' | 'Temporal'
  numeroContrato: string
  inicioContrato: string
  finContrato: string
  salarioAnterior: string
  fechaSalarioAnterior: string
  salarioBase: string
  moneda: string
  fechaSalario: string
  motivoSalario: 'Ingreso' | 'Aumento' | 'Ajuste' | 'Promoción' | 'Otro'
  beneficios: string
  bonos: string
  banco: string
  tipoCuenta: 'Ahorros' | 'Corriente'
  numeroCuenta: string
  titularCuenta: string
  institucion: string
  titulo: string
  nivelEducativo: 'Bachillerato' | 'Técnico' | 'Tecnólogo' | 'Pregrado' | 'Especialización' | 'Maestría' | 'Doctorado' | 'Otro'
  inicioEstudio: string
  finEstudio: string
  estadoEstudio: 'En curso' | 'Completado' | 'Incompleto'
  certificacion: string
  entidadCertificadora: string
  fechaCertificacion: string
  vencimientoCertificacion: string
  idioma: string
  nivelIdioma: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'Nativo'
  empresaAnterior: string
  cargoAnterior: string
  inicioExperiencia: string
  finExperiencia: string
  logros: string
  periodoEvaluacion: string
  evaluador: string
  calificacion: string
  escalaCalificacion: string
  resumenEvaluacion: string
  kpiNombre: string
  kpiResultado: string
  kpiMeta: string
  planDesarrollo: string
  objetivoDesarrollo: string
  accionesDesarrollo: string
  responsableDesarrollo: string
  vencimientoDesarrollo: string
  diasVacaciones: string
  vacacionesAcumuladas: string
  fechaSaldo: string
  tipoAusencia: 'Vacaciones' | 'Incapacidad' | 'Permiso' | 'Licencia'
  inicioAusencia: string
  finAusencia: string
  diasAusencia: string
  documentoNombre: string
  tipoDocumentoAdjunto: 'Contrato' | 'Certificación' | 'Identificación' | 'Estudio' | 'Evaluación' | 'Otro'
  vencimientoDocumento: string
  activoNombre: string
  tipoActivo: 'Portátil' | 'Teléfono' | 'Tableta' | 'Accesorio' | 'Otro'
  serialActivo: string
  fechaAsignacionActivo: string
  checklistOffboarding: string
  procesoDisciplinario: string
  estadoProceso: 'Abierto' | 'Cerrado' | 'Archivado'
  fechaProceso: string
}

const initialDraft: EmployeeDraft = {
  nombre: '',
  cargo: '',
  departamento: '',
  fechaIngreso: '',
  estado: 'Activo',
  fechaNacimiento: '',
  tipoDocumento: 'Cédula de ciudadanía',
  numeroDocumento: '',
  correoPersonal: '',
  telefono: '',
  direccion: '',
  eps: '',
  fondoPensionCesantias: '',
  contactoEmergenciaNombre: '',
  contactoEmergenciaParentesco: '',
  contactoEmergenciaTelefono: '',
  modalidad: 'Presencial',
  centroTrabajo: '',
  area: '',
  jefe: '',
  jerarquia: '',
  jornada: 'Lunes a viernes',
  horasSemanales: '44',
  diasLaborales: 'Lunes, Martes, Miércoles, Jueves, Viernes',
  tipoContrato: 'Término indefinido',
  numeroContrato: '',
  inicioContrato: '',
  finContrato: '',
  salarioAnterior: '',
  fechaSalarioAnterior: '',
  salarioBase: '',
  moneda: 'COP',
  fechaSalario: '',
  motivoSalario: 'Ingreso',
  beneficios: '',
  bonos: '',
  banco: '',
  tipoCuenta: 'Ahorros',
  numeroCuenta: '',
  titularCuenta: '',
  institucion: '',
  titulo: '',
  nivelEducativo: 'Pregrado',
  inicioEstudio: '',
  finEstudio: '',
  estadoEstudio: 'Completado',
  certificacion: '',
  entidadCertificadora: '',
  fechaCertificacion: '',
  vencimientoCertificacion: '',
  idioma: '',
  nivelIdioma: 'B1',
  empresaAnterior: '',
  cargoAnterior: '',
  inicioExperiencia: '',
  finExperiencia: '',
  logros: '',
  periodoEvaluacion: '',
  evaluador: '',
  calificacion: '',
  escalaCalificacion: '5',
  resumenEvaluacion: '',
  kpiNombre: '',
  kpiResultado: '',
  kpiMeta: '',
  planDesarrollo: '',
  objetivoDesarrollo: '',
  accionesDesarrollo: '',
  responsableDesarrollo: '',
  vencimientoDesarrollo: '',
  diasVacaciones: '',
  vacacionesAcumuladas: '',
  fechaSaldo: '',
  tipoAusencia: 'Vacaciones',
  inicioAusencia: '',
  finAusencia: '',
  diasAusencia: '',
  documentoNombre: '',
  tipoDocumentoAdjunto: 'Otro',
  vencimientoDocumento: '',
  activoNombre: '',
  tipoActivo: 'Portátil',
  serialActivo: '',
  fechaAsignacionActivo: '',
  checklistOffboarding: '',
  procesoDisciplinario: '',
  estadoProceso: 'Abierto',
  fechaProceso: '',
}

const sectionTitles = [
  'Personal y laboral',
  'Contrato y compensación',
  'Formación y experiencia',
  'Desempeño y desarrollo',
  'Tiempo y ausencias',
  'Documentos y activos',
] as const

function splitLines(value: string) {
  return value.split('\n').map((item) => item.trim()).filter(Boolean)
}

function optionalNumber(value: string) {
  if (!value.trim()) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function maskAccountNumber(value: string) {
  const digits = value.replace(/\D/g, '')
  return digits ? `••••${digits.slice(-4)}` : ''
}

function parseCompensationItems(value: string, currency: string) {
  return splitLines(value).map((line, index) => {
    const [name, rawAmount, rawFrequency] = line.split('|').map((part) => part.trim())
    const amount = optionalNumber(rawAmount ?? '')
    const frequency: CompensationBenefit['frequency'] =
      rawFrequency === 'Anual' || rawFrequency === 'Único' ? rawFrequency : 'Mensual'
    return {
      id: `compensation-${index}`,
      name,
      ...(amount !== undefined && { amount }),
      currency,
      frequency,
    }
  })
}

export function EmployeeCreateDialog({
  onClose,
  onAddEmployee,
}: {
  onClose: () => void
  onAddEmployee: (employee: Omit<Employee, 'id'>) => void
}) {
  const [draft, setDraft] = useState(initialDraft)
  const [activeSection, setActiveSection] = useState<(typeof sectionTitles)[number]>(sectionTitles[0])

  function update<K extends keyof EmployeeDraft>(key: K, value: EmployeeDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const salary = optionalNumber(draft.salarioBase)
    const previousSalary = optionalNumber(draft.salarioAnterior)
    const rating = optionalNumber(draft.calificacion)
    const now = new Date().toISOString().slice(0, 10)
    const dateOfHire = draft.fechaIngreso
    const employee: Omit<Employee, 'id'> = {
      nombre: draft.nombre.trim(),
      cargo: draft.cargo.trim(),
      departamento: draft.departamento.trim(),
      fechaIngreso: dateOfHire,
      estado: draft.estado,
      personal: {
        fechaNacimiento: draft.fechaNacimiento || undefined,
        tipoDocumento: draft.tipoDocumento || undefined,
        numeroDocumento: draft.numeroDocumento || undefined,
        correoPersonal: draft.correoPersonal || undefined,
        telefono: draft.telefono || undefined,
        direccion: draft.direccion || undefined,
        eps: draft.eps || undefined,
        fondoPensionCesantias: draft.fondoPensionCesantias || undefined,
        ...(draft.contactoEmergenciaNombre && {
          contactoEmergencia: {
            nombre: draft.contactoEmergenciaNombre,
            parentesco: draft.contactoEmergenciaParentesco,
            telefono: draft.contactoEmergenciaTelefono,
          },
        }),
      },
      employment: {
        modality: draft.modalidad,
        workplace: draft.centroTrabajo,
        area: draft.area || draft.departamento,
        department: draft.departamento,
        managerName: draft.jefe || undefined,
        hierarchyPath: splitLines(draft.jerarquia),
        schedule: {
          description: draft.jornada,
          hoursPerWeek: optionalNumber(draft.horasSemanales) ?? 44,
          workDays: draft.diasLaborales.split(',').map((day) => day.trim()).filter(Boolean),
        },
      },
      contracts: [{
        id: `contract-${Date.now()}`,
        number: draft.numeroContrato || `CT-${Date.now()}`,
        type: draft.tipoContrato,
        status: draft.finContrato && draft.finContrato < now ? 'Vencido' : 'Vigente',
        startDate: draft.inicioContrato || dateOfHire,
        ...(draft.finContrato && { endDate: draft.finContrato }),
        signedAt: draft.inicioContrato || dateOfHire,
      }],
      ...((salary !== undefined || previousSalary !== undefined) && {
        salaryHistory: [
          ...(previousSalary !== undefined ? [{
            id: `salary-${Date.now()}-previous`,
            effectiveDate: draft.fechaSalarioAnterior || dateOfHire,
            baseSalary: previousSalary,
            currency: draft.moneda || 'COP',
            reason: 'Ingreso' as const,
          }] : []),
          ...(salary !== undefined ? [{
            id: `salary-${Date.now()}-current`,
            effectiveDate: draft.fechaSalario || dateOfHire,
            baseSalary: salary,
            currency: draft.moneda || 'COP',
            reason: draft.motivoSalario,
            benefits: parseCompensationItems(draft.beneficios, draft.moneda || 'COP'),
            bonus: parseCompensationItems(draft.bonos, draft.moneda || 'COP'),
          }] : []),
        ],
      }),
      ...(draft.banco && draft.numeroCuenta && {
        payrollAccount: {
          bankName: draft.banco,
          accountType: draft.tipoCuenta,
          accountNumberMasked: maskAccountNumber(draft.numeroCuenta),
          accountHolder: draft.titularCuenta || draft.nombre,
        },
      }),
      ...(draft.titulo && {
        education: [{
          id: `education-${Date.now()}`,
          institution: draft.institucion || 'Institución no especificada',
          title: draft.titulo,
          level: draft.nivelEducativo,
          startedAt: draft.inicioEstudio || undefined,
          completedAt: draft.finEstudio || undefined,
          status: draft.estadoEstudio,
        }],
      }),
      ...(draft.certificacion && {
        certifications: [{
          id: `certification-${Date.now()}`,
          name: draft.certificacion,
          issuer: draft.entidadCertificadora || 'Entidad no especificada',
          issuedAt: draft.fechaCertificacion || dateOfHire,
          expiresAt: draft.vencimientoCertificacion || undefined,
        }],
      }),
      ...(draft.idioma && { languages: [{ language: draft.idioma, level: draft.nivelIdioma }] }),
      ...(draft.empresaAnterior && {
        previousExperience: [{
          id: `experience-${Date.now()}`,
          company: draft.empresaAnterior,
          role: draft.cargoAnterior || 'Cargo no especificado',
          startedAt: draft.inicioExperiencia || dateOfHire,
          endedAt: draft.finExperiencia || undefined,
          achievements: splitLines(draft.logros),
        }],
      }),
      ...((draft.resumenEvaluacion || draft.kpiNombre) ? {
        performanceReviews: [{
          id: `review-${Date.now()}`,
          period: draft.periodoEvaluacion || 'Evaluación inicial',
          reviewedAt: now,
          reviewer: draft.evaluador || 'No especificado',
          rating: rating ?? 0,
          scale: optionalNumber(draft.escalaCalificacion) ?? 5,
          summary: draft.resumenEvaluacion || 'Indicadores registrados sin observaciones.',
          ...(draft.kpiNombre ? {
            kpis: [{
              name: draft.kpiNombre,
              result: optionalNumber(draft.kpiResultado) ?? 0,
              target: optionalNumber(draft.kpiMeta) ?? 0,
            }],
          } : {}),
        }],
      } : {}),
      ...(draft.planDesarrollo && {
        developmentPlans: [{
          id: `development-${Date.now()}`,
          title: draft.planDesarrollo,
          objective: draft.objetivoDesarrollo || 'Objetivo pendiente de definir',
          actions: splitLines(draft.accionesDesarrollo),
          owner: draft.responsableDesarrollo || 'No asignado',
          dueDate: draft.vencimientoDesarrollo || dateOfHire,
          status: 'Pendiente',
        }],
      }),
      ...(draft.diasVacaciones && {
        timeOff: {
          vacationDaysAvailable: optionalNumber(draft.diasVacaciones) ?? 0,
          vacationDaysAccrued: optionalNumber(draft.vacacionesAcumuladas) ?? 0,
          asOf: draft.fechaSaldo || now,
        },
      }),
      ...(draft.inicioAusencia && {
        leaveRequests: [{
          id: `leave-${Date.now()}`,
          type: draft.tipoAusencia,
          startedAt: draft.inicioAusencia,
          endedAt: draft.finAusencia || draft.inicioAusencia,
          days: optionalNumber(draft.diasAusencia) ?? 1,
          status: 'Pendiente',
        }],
      }),
      ...(draft.documentoNombre && {
        documents: [{
          id: `document-${Date.now()}`,
          name: draft.documentoNombre,
          type: draft.tipoDocumentoAdjunto,
          uploadedAt: now,
          expiresAt: draft.vencimientoDocumento || undefined,
          storageKey: `employees/${draft.documentoNombre}`,
          contentType: 'application/octet-stream',
          sizeBytes: 0,
          confidential: true,
        }],
      }),
      ...(draft.activoNombre && {
        assets: [{
          id: `asset-${Date.now()}`,
          type: draft.tipoActivo,
          name: draft.activoNombre,
          serialNumber: draft.serialActivo || 'No registrado',
          assignedAt: draft.fechaAsignacionActivo || dateOfHire,
        }],
      }),
      ...(splitLines(draft.checklistOffboarding).length > 0 && {
        offboardingChecklist: splitLines(draft.checklistOffboarding).map((task, index) => ({
          id: `offboarding-${index}`,
          task,
          status: 'Pendiente' as const,
        })),
      }),
      ...(draft.procesoDisciplinario && {
        disciplinaryProcesses: [{
          id: `disciplinary-${Date.now()}`,
          openedAt: draft.fechaProceso || dateOfHire,
          status: draft.estadoProceso,
          description: draft.procesoDisciplinario,
        }],
      }),
    }

    onAddEmployee(employee)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="nuevo-personal-title"
        className="flex h-[min(90dvh,900px)] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border bg-white p-3 shadow-2xl sm:p-6"
      >
        <header className="shrink-0 border-b pb-4">
          <h2 id="nuevo-personal-title" className="text-xl font-semibold text-foreground sm:text-2xl">
            Añadir nuevo expediente
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Completa la información disponible. Los campos opcionales pueden añadirse después.
          </p>
        </header>

        <nav aria-label="Secciones del formulario" className="mt-4 flex shrink-0 gap-2 overflow-x-auto pb-2">
          {sectionTitles.map((title) => (
            <Button
              key={title}
              type="button"
              size="sm"
              variant={activeSection === title ? 'default' : 'outline'}
              aria-current={activeSection === title ? 'step' : undefined}
              onClick={() => setActiveSection(title)}
            >
              {title}
            </Button>
          ))}
        </nav>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto py-4 pr-1">
            {activeSection === 'Personal y laboral' && (
              <FormSection title="Información personal y laboral">
                <Field label="Nombre completo" value={draft.nombre} onChange={(value) => update('nombre', value)} required />
                <Field label="Cargo" value={draft.cargo} onChange={(value) => update('cargo', value)} required />
                <Field label="Departamento" value={draft.departamento} onChange={(value) => update('departamento', value)} required />
                <Field label="Fecha de ingreso" type="date" value={draft.fechaIngreso} onChange={(value) => update('fechaIngreso', value)} required />
                <SelectField label="Estado" value={draft.estado} onChange={(value) => update('estado', value as EmployeeStatus)} options={['Activo', 'Vacaciones', 'Incapacidad', 'Incapacitado', 'De permiso', 'Suspendido', 'Inactivo']} />
                <Field label="Fecha de nacimiento" type="date" value={draft.fechaNacimiento} onChange={(value) => update('fechaNacimiento', value)} required />
                <Field label="Tipo de documento" value={draft.tipoDocumento} onChange={(value) => update('tipoDocumento', value)} />
                <Field label="Número de documento" value={draft.numeroDocumento} onChange={(value) => update('numeroDocumento', value)} required />
                <Field label="Correo personal" type="email" value={draft.correoPersonal} onChange={(value) => update('correoPersonal', value)} />
                <Field label="Teléfono" value={draft.telefono} onChange={(value) => update('telefono', value)} />
                <Field label="Dirección" value={draft.direccion} onChange={(value) => update('direccion', value)} />
                <Field label="EPS" value={draft.eps} onChange={(value) => update('eps', value)} required />
                <Field label="Fondo de pensión y cesantías" value={draft.fondoPensionCesantias} onChange={(value) => update('fondoPensionCesantias', value)} required />
                <Field label="Contacto de emergencia" value={draft.contactoEmergenciaNombre} onChange={(value) => update('contactoEmergenciaNombre', value)} />
                <Field label="Parentesco del contacto" value={draft.contactoEmergenciaParentesco} onChange={(value) => update('contactoEmergenciaParentesco', value)} />
                <Field label="Teléfono de emergencia" value={draft.contactoEmergenciaTelefono} onChange={(value) => update('contactoEmergenciaTelefono', value)} />
                <SelectField label="Modalidad" value={draft.modalidad} onChange={(value) => update('modalidad', value as EmployeeDraft['modalidad'])} options={['Presencial', 'Híbrida', 'Remota']} />
                <Field label="Centro de trabajo" value={draft.centroTrabajo} onChange={(value) => update('centroTrabajo', value)} />
                <Field label="Área" value={draft.area} onChange={(value) => update('area', value)} />
                <Field label="Jefe directo" value={draft.jefe} onChange={(value) => update('jefe', value)} />
                <Field label="Jerarquía (una posición por línea)" value={draft.jerarquia} onChange={(value) => update('jerarquia', value)} multiline />
                <Field label="Jornada" value={draft.jornada} onChange={(value) => update('jornada', value)} />
                <Field label="Horas semanales" type="number" value={draft.horasSemanales} onChange={(value) => update('horasSemanales', value)} />
                <Field label="Días laborales (separados por coma)" value={draft.diasLaborales} onChange={(value) => update('diasLaborales', value)} />
              </FormSection>
            )}

            {activeSection === 'Contrato y compensación' && (
              <FormSection title="Contrato, salario y datos para nómina">
                <SelectField label="Tipo de contrato" value={draft.tipoContrato} onChange={(value) => update('tipoContrato', value as EmployeeDraft['tipoContrato'])} options={['Término indefinido', 'Término fijo', 'Obra o labor', 'Aprendizaje', 'Temporal']} />
                <Field label="Número de contrato" value={draft.numeroContrato} onChange={(value) => update('numeroContrato', value)} />
                <Field label="Inicio de contrato" type="date" value={draft.inicioContrato} onChange={(value) => update('inicioContrato', value)} />
                <Field label="Fin de contrato" type="date" value={draft.finContrato} onChange={(value) => update('finContrato', value)} />
                <Field label="Salario base actual" type="number" value={draft.salarioBase} onChange={(value) => update('salarioBase', value)} required={Boolean(draft.beneficios.trim() || draft.bonos.trim())} />
                <Field label="Salario anterior (opcional)" type="number" value={draft.salarioAnterior} onChange={(value) => update('salarioAnterior', value)} />
                <Field label="Vigencia del salario anterior" type="date" value={draft.fechaSalarioAnterior} onChange={(value) => update('fechaSalarioAnterior', value)} />
                <Field label="Moneda (ISO)" value={draft.moneda} onChange={(value) => update('moneda', value)} />
                <Field label="Vigente desde" type="date" value={draft.fechaSalario} onChange={(value) => update('fechaSalario', value)} />
                <SelectField label="Motivo salarial" value={draft.motivoSalario} onChange={(value) => update('motivoSalario', value as EmployeeDraft['motivoSalario'])} options={['Ingreso', 'Aumento', 'Ajuste', 'Promoción', 'Otro']} />
                <Field label="Beneficios (Nombre | monto | frecuencia)" value={draft.beneficios} onChange={(value) => update('beneficios', value)} multiline />
                <Field label="Bonos (Nombre | monto | frecuencia)" value={draft.bonos} onChange={(value) => update('bonos', value)} multiline />
                <Field label="Banco" value={draft.banco} onChange={(value) => update('banco', value)} required={Boolean(draft.numeroCuenta)} />
                <SelectField label="Tipo de cuenta" value={draft.tipoCuenta} onChange={(value) => update('tipoCuenta', value as EmployeeDraft['tipoCuenta'])} options={['Ahorros', 'Corriente']} />
                <Field label="Número de cuenta" value={draft.numeroCuenta} onChange={(value) => update('numeroCuenta', value)} required={Boolean(draft.banco)} />
                <Field label="Titular de cuenta" value={draft.titularCuenta} onChange={(value) => update('titularCuenta', value)} />
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  Frecuencia permitida: Mensual, Anual o Único. El número de cuenta se enmascara al guardarse; la información aún no se integra automáticamente con nómina.
                </p>
              </FormSection>
            )}

            {activeSection === 'Formación y experiencia' && (
              <FormSection title="Formación, certificaciones, idiomas y experiencia">
                <Field label="Institución educativa" value={draft.institucion} onChange={(value) => update('institucion', value)} />
                <Field label="Título" value={draft.titulo} onChange={(value) => update('titulo', value)} required={Boolean(draft.institucion)} />
                <SelectField label="Nivel educativo" value={draft.nivelEducativo} onChange={(value) => update('nivelEducativo', value as EmployeeDraft['nivelEducativo'])} options={['Bachillerato', 'Técnico', 'Tecnólogo', 'Pregrado', 'Especialización', 'Maestría', 'Doctorado', 'Otro']} />
                <Field label="Inicio de estudios" type="date" value={draft.inicioEstudio} onChange={(value) => update('inicioEstudio', value)} />
                <Field label="Fin de estudios" type="date" value={draft.finEstudio} onChange={(value) => update('finEstudio', value)} />
                <SelectField label="Estado de estudios" value={draft.estadoEstudio} onChange={(value) => update('estadoEstudio', value as EmployeeDraft['estadoEstudio'])} options={['En curso', 'Completado', 'Incompleto']} />
                <Field label="Certificación" value={draft.certificacion} onChange={(value) => update('certificacion', value)} />
                <Field label="Entidad certificadora" value={draft.entidadCertificadora} onChange={(value) => update('entidadCertificadora', value)} />
                <Field label="Fecha de emisión" type="date" value={draft.fechaCertificacion} onChange={(value) => update('fechaCertificacion', value)} />
                <Field label="Vencimiento de certificación" type="date" value={draft.vencimientoCertificacion} onChange={(value) => update('vencimientoCertificacion', value)} />
                <Field label="Idioma" value={draft.idioma} onChange={(value) => update('idioma', value)} />
                <SelectField label="Nivel de idioma" value={draft.nivelIdioma} onChange={(value) => update('nivelIdioma', value as EmployeeDraft['nivelIdioma'])} options={['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Nativo']} />
                <Field label="Empresa anterior" value={draft.empresaAnterior} onChange={(value) => update('empresaAnterior', value)} />
                <Field label="Cargo anterior" value={draft.cargoAnterior} onChange={(value) => update('cargoAnterior', value)} />
                <Field label="Inicio de experiencia" type="date" value={draft.inicioExperiencia} onChange={(value) => update('inicioExperiencia', value)} />
                <Field label="Fin de experiencia" type="date" value={draft.finExperiencia} onChange={(value) => update('finExperiencia', value)} />
                <Field label="Logros (uno por línea)" value={draft.logros} onChange={(value) => update('logros', value)} multiline />
              </FormSection>
            )}

            {activeSection === 'Desempeño y desarrollo' && (
              <FormSection title="Evaluaciones, KPIs y plan de desarrollo">
                <Field label="Periodo de evaluación" value={draft.periodoEvaluacion} onChange={(value) => update('periodoEvaluacion', value)} />
                <Field label="Evaluador" value={draft.evaluador} onChange={(value) => update('evaluador', value)} />
                <Field label="Calificación" type="number" value={draft.calificacion} onChange={(value) => update('calificacion', value)} />
                <Field label="Escala" type="number" value={draft.escalaCalificacion} onChange={(value) => update('escalaCalificacion', value)} />
                <Field label="Resumen de evaluación" value={draft.resumenEvaluacion} onChange={(value) => update('resumenEvaluacion', value)} />
                <Field label="KPI" value={draft.kpiNombre} onChange={(value) => update('kpiNombre', value)} />
                <Field label="Resultado KPI" type="number" value={draft.kpiResultado} onChange={(value) => update('kpiResultado', value)} />
                <Field label="Meta KPI" type="number" value={draft.kpiMeta} onChange={(value) => update('kpiMeta', value)} />
                <Field label="Plan de desarrollo (PDI)" value={draft.planDesarrollo} onChange={(value) => update('planDesarrollo', value)} />
                <Field label="Objetivo del PDI" value={draft.objetivoDesarrollo} onChange={(value) => update('objetivoDesarrollo', value)} />
                <Field label="Acciones (una por línea)" value={draft.accionesDesarrollo} onChange={(value) => update('accionesDesarrollo', value)} multiline />
                <Field label="Responsable del PDI" value={draft.responsableDesarrollo} onChange={(value) => update('responsableDesarrollo', value)} />
                <Field label="Fecha objetivo del PDI" type="date" value={draft.vencimientoDesarrollo} onChange={(value) => update('vencimientoDesarrollo', value)} />
              </FormSection>
            )}

            {activeSection === 'Tiempo y ausencias' && (
              <FormSection title="Saldo de vacaciones y ausencias">
                <Field label="Vacaciones disponibles (días)" type="number" value={draft.diasVacaciones} onChange={(value) => update('diasVacaciones', value)} />
                <Field label="Vacaciones acumuladas (días)" type="number" value={draft.vacacionesAcumuladas} onChange={(value) => update('vacacionesAcumuladas', value)} />
                <Field label="Saldo actualizado al" type="date" value={draft.fechaSaldo} onChange={(value) => update('fechaSaldo', value)} />
                <SelectField label="Tipo de ausencia" value={draft.tipoAusencia} onChange={(value) => update('tipoAusencia', value as EmployeeDraft['tipoAusencia'])} options={['Vacaciones', 'Incapacidad', 'Permiso', 'Licencia']} />
                <Field label="Inicio de ausencia" type="date" value={draft.inicioAusencia} onChange={(value) => update('inicioAusencia', value)} />
                <Field label="Fin de ausencia" type="date" value={draft.finAusencia} onChange={(value) => update('finAusencia', value)} />
                <Field label="Duración (días)" type="number" value={draft.diasAusencia} onChange={(value) => update('diasAusencia', value)} />
              </FormSection>
            )}

            {activeSection === 'Documentos y activos' && (
              <FormSection title="Documentos, activos y salida">
                <Field label="Nombre del documento" value={draft.documentoNombre} onChange={(value) => update('documentoNombre', value)} />
                <SelectField label="Tipo de documento" value={draft.tipoDocumentoAdjunto} onChange={(value) => update('tipoDocumentoAdjunto', value as EmployeeDraft['tipoDocumentoAdjunto'])} options={['Contrato', 'Certificación', 'Identificación', 'Estudio', 'Evaluación', 'Otro']} />
                <Field label="Vencimiento del documento" type="date" value={draft.vencimientoDocumento} onChange={(value) => update('vencimientoDocumento', value)} />
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  Actualmente solo se registran el nombre y los metadatos; el archivo no se carga.
                </p>
                <Field label="Equipo asignado" value={draft.activoNombre} onChange={(value) => update('activoNombre', value)} />
                <SelectField label="Tipo de activo" value={draft.tipoActivo} onChange={(value) => update('tipoActivo', value as EmployeeDraft['tipoActivo'])} options={['Portátil', 'Teléfono', 'Tableta', 'Accesorio', 'Otro']} />
                <Field label="Número de serie" value={draft.serialActivo} onChange={(value) => update('serialActivo', value)} />
                <Field label="Fecha de asignación" type="date" value={draft.fechaAsignacionActivo} onChange={(value) => update('fechaAsignacionActivo', value)} />
                <Field label="Checklist de offboarding (una tarea por línea)" value={draft.checklistOffboarding} onChange={(value) => update('checklistOffboarding', value)} multiline />
                <Field label="Proceso disciplinario" value={draft.procesoDisciplinario} onChange={(value) => update('procesoDisciplinario', value)} />
                <SelectField label="Estado del proceso" value={draft.estadoProceso} onChange={(value) => update('estadoProceso', value as EmployeeDraft['estadoProceso'])} options={['Abierto', 'Cerrado', 'Archivado']} />
                <Field label="Fecha del proceso" type="date" value={draft.fechaProceso} onChange={(value) => update('fechaProceso', value)} />
              </FormSection>
            )}
          </div>

          <footer className="flex shrink-0 justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">Guardar expediente</Button>
          </footer>
        </form>
      </div>
    </div>
  )
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-2xl border p-4 sm:p-6">
      <h3 className="mb-5 text-lg font-semibold">{title}</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  multiline = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'date' | 'email' | 'number'
  required?: boolean
  multiline?: boolean
}) {
  const id = `employee-create-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          rows={3}
          className="min-h-20 rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      ) : (
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          min={type === 'number' ? '0' : undefined}
        />
      )}
    </div>
  )
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly string[]
}) {
  const id = `employee-create-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  )
}
