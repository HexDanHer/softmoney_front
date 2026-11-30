import type { Employee } from '@/modules/hr/lib/employees'

export type EmployeeHistory = {
  fechaNacimiento: string
  fechaRetiro: string | null
  fechaReingreso: string | null
  tipoDocumento: string
  numeroDocumento: string
  eps: string
  fondoPensionCesantias: string
  procesoDisciplinario: {
    existe: boolean
    fecha?: string
    estado?: string
    descripcion?: string
  }
  contrato: {
    numero: string
    tipo: string
    fechaFirma: string
    tieneOtroSi: boolean
    fechaOtroSi?: string
    detalleOtroSi?: string
  }
}

const birthDates = [
  '1981-05-14',
  '1984-09-22',
  '1988-02-11',
  '1983-07-30',
  '1986-12-03',
  '1990-04-19',
  '1992-08-25',
  '1979-01-08',
  '1989-11-16',
  '1985-06-27',
]

const epsProviders = ['EPS Sura', 'Nueva EPS', 'EPS Sanitas', 'Salud Total EPS', 'Famisanar EPS']
const pensionFunds = [
  'Protección S.A.',
  'Porvenir S.A.',
  'Colfondos S.A.',
  'Skandia Pensiones y Cesantías',
]

const reentryDates: Record<string, string> = {
  'AM-001': '2019-02-11',
  'AM-008': '2020-03-16',
}

const disciplinaryCases: Record<string, NonNullable<EmployeeHistory['procesoDisciplinario']>> = {
  'AM-003': {
    existe: true,
    fecha: '2022-06-14',
    estado: 'Cerrado',
    descripcion: 'Actuación concluida con llamado de atención escrito y cierre del expediente.',
  },
  'AM-009': {
    existe: true,
    fecha: '2023-10-02',
    estado: 'Archivado',
    descripcion: 'Caso archivado después de la revisión de los antecedentes y descargos.',
  },
}

const employeesWithOtherSi = new Set(['AM-001', 'AM-005', 'AM-010'])

export function getEmployeeHistory(employee: Employee, overrides?: EmployeeHistory): EmployeeHistory {
  const index = Math.max(0, Number(employee.id.match(/\d+$/)?.[0] ?? 1) - 1)
  const documentNumber = String(1_045_200_000 + index * 137_921)
  const hasOtherSi = employeesWithOtherSi.has(employee.id)
  const currentContract = employee.contracts?.at(-1)

  const history: EmployeeHistory = {
    fechaNacimiento: employee.personal?.fechaNacimiento ?? birthDates[index % birthDates.length],
    fechaRetiro: null,
    fechaReingreso: reentryDates[employee.id] ?? null,
    tipoDocumento: employee.personal?.tipoDocumento ?? 'Cédula de ciudadanía',
    numeroDocumento: employee.personal?.numeroDocumento ?? documentNumber,
    eps: employee.personal?.eps ?? epsProviders[index % epsProviders.length],
    fondoPensionCesantias: employee.personal?.fondoPensionCesantias ?? pensionFunds[index % pensionFunds.length],
    procesoDisciplinario: employee.disciplinaryProcesses?.[0]
      ? {
          existe: true,
          fecha: employee.disciplinaryProcesses[0].openedAt,
          estado: employee.disciplinaryProcesses[0].status,
          descripcion: employee.disciplinaryProcesses[0].description,
        }
      : disciplinaryCases[employee.id] ?? { existe: false },
    contrato: {
      numero: currentContract?.number ?? `CT-${employee.id}-2024`,
      tipo: currentContract?.type ?? 'Término indefinido',
      fechaFirma: currentContract?.signedAt ?? currentContract?.startDate ?? employee.fechaIngreso,
      tieneOtroSi: hasOtherSi,
      ...(hasOtherSi && {
        fechaOtroSi: '2024-01-15',
        detalleOtroSi: 'Actualización de funciones y asignación salarial según acuerdo de las partes.',
      }),
    },
  }
  return overrides ? { ...history, ...overrides, procesoDisciplinario: overrides.procesoDisciplinario, contrato: overrides.contrato } : history
}

export function calculateAge(birthDate: string, today = new Date()) {
  const birth = new Date(`${birthDate}T00:00:00`)
  let age = today.getFullYear() - birth.getFullYear()
  const birthdayHasPassed =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate())
  if (!birthdayHasPassed) age -= 1
  return age
}
