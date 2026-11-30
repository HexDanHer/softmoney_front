import type { Employee } from '@/modules/hr/lib/employee-record'

export type { Employee } from '@/modules/hr/lib/employee-record'

const baseEmployees: Employee[] = [
  { id: 'AM-001', nombre: 'María Fernanda Rodríguez', cargo: 'Gerente General', departamento: 'Dirección', fechaIngreso: '2014-03-10', estado: 'Activo' },
  { id: 'AM-002', nombre: 'Carlos Andrés Pérez', cargo: 'Ingeniero Hidráulico', departamento: 'Operaciones', fechaIngreso: '2016-07-22', estado: 'Activo' },
  { id: 'AM-003', nombre: 'Luisa Fernanda Gómez', cargo: 'Analista de Talento Humano', departamento: 'Talento Humano', fechaIngreso: '2018-01-15', estado: 'Vacaciones' },
  { id: 'AM-004', nombre: 'Jorge Eliécer Martínez', cargo: 'Técnico de Redes', departamento: 'Mantenimiento', fechaIngreso: '2019-05-03', estado: 'Activo' },
  { id: 'AM-005', nombre: 'Ana Milena Castro', cargo: 'Contadora', departamento: 'Financiera', fechaIngreso: '2017-11-28', estado: 'Activo' },
]

const seedPersonal = [
  { fechaNacimiento: '1981-05-14', tipoDocumento: 'Cédula de ciudadanía', numeroDocumento: '1045200001', correoPersonal: 'maria.rodriguez@example.invalid', telefono: '3005550101', direccion: 'Calle 00 # 00-01, Malambo', eps: 'EPS Sura', fondoPensionCesantias: 'Protección S.A.', contactoEmergencia: { nombre: 'Elena Rodríguez', parentesco: 'Hermana', telefono: '3005551101' } },
  { fechaNacimiento: '1984-09-22', tipoDocumento: 'Cédula de ciudadanía', numeroDocumento: '1045337922', correoPersonal: 'carlos.perez@example.invalid', telefono: '3005550102', direccion: 'Carrera 00 # 00-02, Malambo', eps: 'Nueva EPS', fondoPensionCesantias: 'Porvenir S.A.', contactoEmergencia: { nombre: 'Julián Pérez', parentesco: 'Hermano', telefono: '3005551102' } },
  { fechaNacimiento: '1988-02-11', tipoDocumento: 'Cédula de ciudadanía', numeroDocumento: '1045475843', correoPersonal: 'luisa.gomez@example.invalid', telefono: '3005550103', direccion: 'Calle 00 # 00-03, Malambo', eps: 'EPS Sanitas', fondoPensionCesantias: 'Colfondos S.A.', contactoEmergencia: { nombre: 'Diana Gómez', parentesco: 'Madre', telefono: '3005551103' } },
  { fechaNacimiento: '1983-07-30', tipoDocumento: 'Cédula de ciudadanía', numeroDocumento: '1045613764', correoPersonal: 'jorge.martinez@example.invalid', telefono: '3005550104', direccion: 'Carrera 00 # 00-04, Malambo', eps: 'Salud Total EPS', fondoPensionCesantias: 'Skandia Pensiones y Cesantías', contactoEmergencia: { nombre: 'Marta Martínez', parentesco: 'Madre', telefono: '3005551104' } },
  { fechaNacimiento: '1986-12-03', tipoDocumento: 'Cédula de ciudadanía', numeroDocumento: '1045751685', correoPersonal: 'ana.castro@example.invalid', telefono: '3005550105', direccion: 'Calle 00 # 00-05, Malambo', eps: 'Famisanar EPS', fondoPensionCesantias: 'Protección S.A.', contactoEmergencia: { nombre: 'Sofía Castro', parentesco: 'Hermana', telefono: '3005551105' } },
]

const seedSalaries = [8_500_000, 6_200_000, 4_100_000, 3_600_000, 4_800_000]
const seedLanguageLevels = ['B2', 'B1', 'B2', 'A2', 'B1'] as const
const seedEducation = [
  ['Universidad del Atlántico', 'Administración de Empresas', 'Pregrado'],
  ['Universidad del Norte', 'Ingeniería Civil', 'Pregrado'],
  ['Universidad Autónoma del Caribe', 'Psicología', 'Pregrado'],
  ['SENA', 'Tecnología en Redes', 'Tecnólogo'],
  ['Universidad Libre', 'Contaduría Pública', 'Pregrado'],
] as const

function createSeedAttendanceYear(year: number, employeeIndex: number, monthCount: number) {
  return {
    year,
    months: Array.from({ length: monthCount }, (_, index) => {
      const month = index + 1
      const workingDays = 20 + ((month + employeeIndex) % 3)
      const missedDays = (month + employeeIndex) % 7 === 0 ? 1 : 0
      const sickDays = (month * 2 + employeeIndex) % 11 === 0 ? 2 : 0
      const vacationDays = (month + employeeIndex * 3) % 5 === 0 ? 2 : 0
      const otherLeaveDays = (month + employeeIndex) % 9 === 0 ? 1 : 0

      return {
        month,
        workingDays,
        missedDays,
        sickDays,
        vacationDays,
        otherLeaveDays,
        workedDays: Math.max(
          0,
          workingDays - missedDays - sickDays - vacationDays - otherLeaveDays,
        ),
      }
    }),
  }
}

export const employees: Employee[] = baseEmployees.map((employee, index): Employee => {
  const [institution, title, level] = seedEducation[index]
  const salary = seedSalaries[index]
  const raise = Math.round(salary * 1.12)
  const contact = seedPersonal[index]
  const departmentArea = employee.departamento
  const certificationNames = [
    'Liderazgo y gestión estratégica',
    'Seguridad industrial y trabajo seguro',
    'Gestión del talento humano',
    'Seguridad en redes y cableado estructurado',
    'NIIF para PYMES',
  ]

  return {
    ...employee,
    personal: contact,
    employment: {
      modality: index === 1 ? 'Híbrida' : 'Presencial',
      workplace: 'Sede administrativa Malambo',
      area: departmentArea,
      department: employee.departamento,
      ...(index > 0 && { managerId: 'AM-001' }),
      managerName: index === 0 ? 'Junta Directiva' : 'María Fernanda Rodríguez',
      hierarchyPath: ['Gerencia General', employee.departamento, employee.cargo],
      schedule: {
        description: 'Lunes a viernes, jornada diurna',
        hoursPerWeek: 44,
        workDays: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'],
        shift: 'Diurno',
      },
    },
    contracts: [{
      id: `contract-${employee.id}`,
      number: `CT-${employee.id}-2024`,
      type: 'Término indefinido',
      status: 'Vigente',
      startDate: employee.fechaIngreso,
      signedAt: employee.fechaIngreso,
    }],
    salaryHistory: [
      {
        id: `salary-${employee.id}-initial`,
        effectiveDate: employee.fechaIngreso,
        baseSalary: salary,
        currency: 'COP',
        reason: 'Ingreso',
        benefits: [
          { id: `benefit-${employee.id}-transport`, name: 'Auxilio de transporte', amount: 200_000, currency: 'COP', frequency: 'Mensual' },
        ],
        bonus: [],
      },
      {
        id: `salary-${employee.id}-raise`,
        effectiveDate: '2024-01-15',
        baseSalary: raise,
        currency: 'COP',
        reason: 'Aumento',
        approvedBy: 'Gestión Humana',
        benefits: [],
        bonus: [
          { id: `bonus-${employee.id}-performance`, name: 'Bono de desempeño', amount: 300_000, currency: 'COP', frequency: 'Anual' },
        ],
      },
    ],
    payrollAccount: {
      bankName: ['Bancolombia', 'Banco de Bogotá', 'Davivienda', 'BBVA Colombia', 'Banco de Occidente'][index],
      accountType: index % 2 === 0 ? 'Ahorros' : 'Corriente',
      accountNumberMasked: `••••${String(1021 + index).slice(-4)}`,
      accountHolder: employee.nombre,
      verifiedAt: '2024-01-15',
    },
    education: [{
      id: `education-${employee.id}`,
      institution,
      title,
      level,
      fieldOfStudy: employee.departamento,
      startedAt: `${Number(employee.fechaIngreso.slice(0, 4)) - 5}-02-01`,
      completedAt: `${Number(employee.fechaIngreso.slice(0, 4)) - 1}-11-30`,
      status: 'Completado',
    }],
    certifications: [{
      id: `certification-${employee.id}`,
      name: certificationNames[index],
      issuer: 'Centro de Formación Empresarial',
      issuedAt: '2024-03-15',
      expiresAt: '2027-03-15',
      credentialId: `CERT-${employee.id}`,
    }],
    languages: [
      { language: 'Español', level: 'Nativo' },
      { language: 'Inglés', level: seedLanguageLevels[index] },
    ],
    previousExperience: [{
      id: `experience-${employee.id}`,
      company: `Organización ${index + 1}`,
      role: ['Coordinadora administrativa', 'Ingeniero auxiliar', 'Analista de selección', 'Técnico de soporte', 'Auxiliar contable'][index],
      startedAt: `${Number(employee.fechaIngreso.slice(0, 4)) - 4}-01-01`,
      endedAt: `${Number(employee.fechaIngreso.slice(0, 4)) - 1}-12-31`,
      summary: 'Experiencia en proyectos de mejora de procesos y cumplimiento de objetivos del área.',
      achievements: ['Participó en proyectos de mejora de procesos', 'Cumplió los objetivos del área'],
    }],
    performanceReviews: [{
      id: `review-${employee.id}-2025`,
      period: '2025',
      reviewedAt: '2025-12-15',
      reviewer: 'Gestión Humana',
      rating: [4.6, 4.2, 4.5, 4.0, 4.4][index],
      scale: 5,
      summary: 'Evaluación anual de cumplimiento de objetivos y competencias del cargo.',
      kpis: [{
        name: ['Cumplimiento de metas', 'Ejecución de proyectos', 'Cobertura de vacantes', 'Disponibilidad de red', 'Cierre contable oportuno'][index],
        result: [95, 92, 90, 96, 94][index],
        target: 90,
        unit: '%',
      }],
    }],
    developmentPlans: [{
      id: `pdi-${employee.id}-2026`,
      title: 'Plan de desarrollo 2026',
      objective: 'Fortalecer competencias del cargo y liderazgo.',
      actions: ['Completar formación técnica', 'Revisar avances con la jefatura'],
      owner: employee.nombre,
      dueDate: '2026-12-15',
      status: 'En progreso',
    }],
    timeOff: {
      vacationDaysAvailable: 12 + index,
      vacationDaysAccrued: 18 + index,
      asOf: '2026-01-01',
    },
    leaveRequests: [{
      id: `leave-${employee.id}-2025`,
      type: index === 2 ? 'Incapacidad' : 'Vacaciones',
      startedAt: '2025-07-14',
      endedAt: '2025-07-16',
      days: 3,
      status: 'Aprobada',
      reason: 'Solicitud aprobada',
    }],
    documents: [
      {
        id: `document-${employee.id}-contract`,
        name: `Contrato ${employee.id}`,
        type: 'Contrato',
        uploadedAt: employee.fechaIngreso,
        storageKey: `employees/${employee.id}/contract`,
        contentType: 'application/pdf',
        sizeBytes: 0,
        confidential: true,
      },
      {
        id: `document-${employee.id}-certification`,
        name: 'Certificación profesional',
        type: 'Certificación',
        uploadedAt: '2024-03-15',
        expiresAt: '2027-03-15',
        storageKey: `employees/${employee.id}/certification`,
        contentType: 'application/pdf',
        sizeBytes: 0,
        confidential: false,
      },
    ],
    assets: [
      {
        id: `asset-${employee.id}-laptop`,
        type: 'Portátil',
        name: `Portátil corporativo ${index + 1}`,
        serialNumber: `LAP-${String(index + 1).padStart(3, '0')}`,
        assignedAt: '2024-01-15',
        conditionOnAssignment: 'Bueno',
      },
      {
        id: `asset-${employee.id}-phone`,
        type: 'Teléfono',
        name: `Teléfono corporativo ${index + 1}`,
        serialNumber: `MOV-${String(index + 1).padStart(3, '0')}`,
        assignedAt: '2024-01-15',
        conditionOnAssignment: 'Bueno',
      },
    ],
    offboardingChecklist: [
      { id: `offboarding-${employee.id}-equipment`, task: 'Devolución de equipos (no aplica mientras esté activo)', status: 'No aplica' },
      { id: `offboarding-${employee.id}-access`, task: 'Revocación de accesos (no aplica mientras esté activo)', status: 'No aplica' },
    ],
    attendanceHistory: [
      createSeedAttendanceYear(2025, index, 12),
      createSeedAttendanceYear(2026, index, 10),
    ],
    skills: [
      ...(index === 0 ? [
        { id: 'skill-AM-001-leadership', name: 'Liderazgo estratégico', category: 'Soft Skill' as const, level: 'Experto' as const, validatedByManager: true },
        { id: 'skill-AM-001-projects', name: 'Gestión de proyectos', category: 'Técnica' as const, level: 'Avanzado' as const, validatedByManager: true, certification: { name: 'Project Management Foundations', issuer: 'Centro de Formación Empresarial', expiresAt: '2027-06-30' } },
        { id: 'skill-AM-001-english', name: 'Inglés', category: 'Idioma' as const, level: 'Intermedio' as const, validatedByManager: false },
      ] : []),
      ...(index === 1 ? [
        { id: 'skill-AM-002-hydraulics', name: 'Diseño hidráulico', category: 'Técnica' as const, level: 'Experto' as const, validatedByManager: true },
        { id: 'skill-AM-002-projects', name: 'Gestión de proyectos', category: 'Técnica' as const, level: 'Avanzado' as const, validatedByManager: true },
        { id: 'skill-AM-002-teamwork', name: 'Trabajo en equipo', category: 'Soft Skill' as const, level: 'Avanzado' as const, validatedByManager: true },
      ] : []),
      ...(index === 2 ? [
        { id: 'skill-AM-003-recruitment', name: 'Selección de personal', category: 'Técnica' as const, level: 'Avanzado' as const, validatedByManager: true, certification: { name: 'Entrevista por competencias', issuer: 'Centro de Formación Empresarial' } },
        { id: 'skill-AM-003-communication', name: 'Comunicación efectiva', category: 'Soft Skill' as const, level: 'Experto' as const, validatedByManager: true },
        { id: 'skill-AM-003-english', name: 'Inglés', category: 'Idioma' as const, level: 'Intermedio' as const, validatedByManager: false },
      ] : []),
      ...(index === 3 ? [
        { id: 'skill-AM-004-networks', name: 'Administración de redes', category: 'Técnica' as const, level: 'Avanzado' as const, validatedByManager: true, certification: { name: 'Redes y conectividad', issuer: 'SENA', expiresAt: '2027-09-30' } },
        { id: 'skill-AM-004-security', name: 'Ciberseguridad', category: 'Técnica' as const, level: 'Intermedio' as const, validatedByManager: false },
        { id: 'skill-AM-004-service', name: 'Orientación al servicio', category: 'Soft Skill' as const, level: 'Avanzado' as const, validatedByManager: true },
      ] : []),
      ...(index === 4 ? [
        { id: 'skill-AM-005-accounting', name: 'Contabilidad financiera', category: 'Técnica' as const, level: 'Experto' as const, validatedByManager: true, certification: { name: 'NIIF para PYMES', issuer: 'Centro de Formación Empresarial' } },
        { id: 'skill-AM-005-excel', name: 'Microsoft Excel', category: 'Técnica' as const, level: 'Avanzado' as const, validatedByManager: true },
        { id: 'skill-AM-005-detail', name: 'Atención al detalle', category: 'Soft Skill' as const, level: 'Avanzado' as const, validatedByManager: true },
      ] : []),
    ].map((skill) => ({
      ...skill,
      yearsExperience: Math.max(1, 2026 - Number(employee.fechaIngreso.slice(0, 4)) - 1),
      lastUsedAt: '2026-01-15',
      evidence: {
        'Liderazgo estratégico': 'Define prioridades, acompaña a los responsables de área y da seguimiento a objetivos organizacionales.',
        'Gestión de proyectos': 'Coordina alcance, recursos y seguimiento de proyectos de mejora y operación.',
        'Inglés': 'Utiliza el idioma en lectura de documentación y comunicación profesional.',
        'Diseño hidráulico': 'Participa en análisis y diseño de soluciones hidráulicas para la operación.',
        'Trabajo en equipo': 'Colabora con equipos interdisciplinarios para resolver necesidades operativas.',
        'Selección de personal': 'Gestiona procesos de selección y entrevistas por competencias para las áreas.',
        'Comunicación efectiva': 'Facilita la comunicación con candidatos, colaboradores y líderes de área.',
        'Administración de redes': 'Administra conectividad, infraestructura de red y atención de incidentes.',
        'Ciberseguridad': 'Apoya controles básicos de seguridad y buenas prácticas de acceso a sistemas.',
        'Orientación al servicio': 'Atiende requerimientos de soporte priorizando continuidad y experiencia del usuario.',
        'Contabilidad financiera': 'Prepara y revisa registros e información financiera para los cierres contables.',
        'Microsoft Excel': 'Usa hojas de cálculo para consolidar, validar y analizar información financiera.',
        'Atención al detalle': 'Verifica documentos y registros para reducir inconsistencias en los procesos.',
      }[skill.name] ?? `${skill.name} aplicada en las responsabilidades de ${employee.cargo}.`,
      relatedExperienceIds: [`experience-${employee.id}`],
    })),
    ...(employee.id === 'AM-003' && {
      disciplinaryProcesses: [{
        id: 'disciplinary-AM-003',
        openedAt: '2022-06-14',
        status: 'Cerrado',
        description: 'Proceso cerrado tras la revisión de antecedentes y descargos.',
        resolution: 'Llamado de atención escrito.',
        closedAt: '2022-07-01',
      }],
    }),
  }
})

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso))
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}
