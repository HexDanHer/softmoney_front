import type { EmployeeSkill } from '@/modules/hr/lib/skills'

export type EmployeeStatus =
  | 'Activo'
  | 'Vacaciones'
  | 'Incapacidad'
  | 'Incapacitado'
  | 'De permiso'
  | 'Suspendido'
  | 'Inactivo'

export interface Employee {
  id: string
  nombre: string
  cargo: string
  departamento: string
  fechaIngreso: string
  estado: EmployeeStatus
  personal?: PersonalInformation
  employment?: EmploymentDetails
  contracts?: Contract[]
  salaryHistory?: SalaryRecord[]
  payrollAccount?: PayrollBankAccount
  education?: EducationRecord[]
  certifications?: Certification[]
  languages?: LanguageSkill[]
  previousExperience?: PriorExperience[]
  performanceReviews?: PerformanceReview[]
  developmentPlans?: DevelopmentPlan[]
  timeOff?: TimeOffBalance
  leaveRequests?: LeaveRequest[]
  documents?: EmployeeDocument[]
  assets?: AssetAssignment[]
  offboardingChecklist?: OffboardingChecklistItem[]
  disciplinaryProcesses?: DisciplinaryProcess[]
  timeline?: EmployeeTimelineEvent[]
  attendanceHistory?: AttendanceYear[]
  skills?: EmployeeSkill[]
}

export interface AttendanceMonth {
  month: number
  workingDays: number
  workedDays: number
  missedDays: number
  sickDays: number
  vacationDays: number
  otherLeaveDays: number
}

export interface AttendanceYear {
  year: number
  months: AttendanceMonth[]
}

export interface PersonalInformation {
  fechaNacimiento?: string
  tipoDocumento?: string
  numeroDocumento?: string
  correoPersonal?: string
  telefono?: string
  direccion?: string
  eps?: string
  fondoPensionCesantias?: string
  contactoEmergencia?: {
    nombre: string
    parentesco: string
    telefono: string
  }
}

export type ContractModality = 'Presencial' | 'Híbrida' | 'Remota'
export type ContractType =
  | 'Término indefinido'
  | 'Término fijo'
  | 'Obra o labor'
  | 'Aprendizaje'
  | 'Temporal'

export interface WorkSchedule {
  description: string
  hoursPerWeek: number
  workDays: string[]
  shift?: string
}

export interface EmploymentDetails {
  modality: ContractModality
  workplace: string
  area: string
  department: string
  managerId?: string
  managerName?: string
  hierarchyPath?: string[]
  schedule: WorkSchedule
}

export interface Contract {
  id: string
  number: string
  type: ContractType
  status: 'Borrador' | 'Vigente' | 'Vencido' | 'Terminado'
  startDate: string
  endDate?: string
  signedAt?: string
  documentId?: string
  notes?: string
}

export type CompensationBenefit = {
  id: string
  name: string
  amount?: number
  currency: string
  frequency: 'Mensual' | 'Anual' | 'Único'
}

export interface SalaryRecord {
  id: string
  effectiveDate: string
  baseSalary: number
  currency: string
  reason: 'Ingreso' | 'Aumento' | 'Ajuste' | 'Promoción' | 'Otro'
  approvedBy?: string
  benefits?: CompensationBenefit[]
  bonus?: CompensationBenefit[]
}

export interface PayrollBankAccount {
  bankName: string
  accountType: 'Ahorros' | 'Corriente'
  accountNumberMasked: string
  accountHolder: string
  verifiedAt?: string
}

export interface EducationRecord {
  id: string
  institution: string
  title: string
  fieldOfStudy?: string
  level: 'Bachillerato' | 'Técnico' | 'Tecnólogo' | 'Pregrado' | 'Especialización' | 'Maestría' | 'Doctorado' | 'Otro'
  startedAt?: string
  completedAt?: string
  status: 'En curso' | 'Completado' | 'Incompleto'
}

export interface Certification {
  id: string
  name: string
  issuer: string
  issuedAt: string
  expiresAt?: string
  credentialId?: string
  documentId?: string
}

export interface LanguageSkill {
  language: string
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'Nativo'
}

export interface PriorExperience {
  id: string
  company: string
  role: string
  startedAt: string
  endedAt?: string
  summary?: string
  achievements?: string[]
}

export interface PerformanceReview {
  id: string
  period: string
  reviewedAt: string
  reviewer: string
  rating: number
  scale: number
  summary: string
  kpis?: Array<{
    name: string
    result: number
    target: number
    unit?: string
  }>
}

export interface DevelopmentPlan {
  id: string
  title: string
  objective: string
  actions: string[]
  owner: string
  dueDate: string
  status: 'Pendiente' | 'En progreso' | 'Completado' | 'Cancelado'
}

export interface TimeOffBalance {
  vacationDaysAvailable: number
  vacationDaysAccrued: number
  asOf: string
}

export interface LeaveRequest {
  id: string
  type: 'Vacaciones' | 'Incapacidad' | 'Permiso' | 'Licencia'
  startedAt: string
  endedAt: string
  days: number
  status: 'Pendiente' | 'Aprobada' | 'Rechazada'
  reason?: string
  origin?: 'Común' | 'Laboral'
  certificateNumber?: string
  issuer?: string
  permissionCategory?: 'Diligencia personal' | 'Cita médica' | 'Calamidad familiar' | 'Compromiso académico' | 'Otro'
}

export type EmployeeDocumentType =
  | 'Contrato'
  | 'Certificación'
  | 'Identificación'
  | 'Estudio'
  | 'Evaluación'
  | 'Otro'

export interface EmployeeDocument {
  id: string
  name: string
  type: EmployeeDocumentType
  uploadedAt: string
  expiresAt?: string
  storageKey: string
  contentType: string
  sizeBytes: number
  confidential: boolean
}

export type AssetType = 'Portátil' | 'Teléfono' | 'Tableta' | 'Accesorio' | 'Otro'

export interface AssetAssignment {
  id: string
  type: AssetType
  name: string
  serialNumber: string
  assignedAt: string
  returnedAt?: string
  conditionOnAssignment?: string
  conditionOnReturn?: string
}

export interface OffboardingChecklistItem {
  id: string
  task: string
  owner?: string
  completedAt?: string
  status: 'Pendiente' | 'Completado' | 'No aplica'
}

export interface DisciplinaryProcess {
  id: string
  openedAt: string
  status: 'Abierto' | 'Cerrado' | 'Archivado'
  description: string
  resolution?: string
  closedAt?: string
}

export type EmployeeTimelineEventType =
  | 'Ingreso'
  | 'Retiro'
  | 'Reingreso'
  | 'Contrato'
  | 'Aumento'
  | 'Formación'
  | 'Evaluación'
  | 'Ausencia'
  | 'Documento'
  | 'Activo'
  | 'Proceso disciplinario'
  | 'Otro'

export interface EmployeeTimelineEvent {
  id: string
  date: string
  type: EmployeeTimelineEventType
  title: string
  description?: string
}
