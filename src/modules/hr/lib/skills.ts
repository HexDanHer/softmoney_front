export type SkillCategory = 'Técnica' | 'Idioma' | 'Soft Skill'
export type SkillLevel = 'Básico' | 'Intermedio' | 'Avanzado' | 'Experto'

export interface Skill {
  id: string
  name: string
  category: SkillCategory
}

export interface EmployeeSkill extends Skill {
  level: SkillLevel
  validatedByManager: boolean
  yearsExperience?: number
  lastUsedAt?: string
  evidence?: string
  relatedExperienceIds?: string[]
  certification?: {
    name: string
    issuer?: string
    issuedAt?: string
    expiresAt?: string
  }
}

export type EmployeeSkillInput = Omit<EmployeeSkill, 'id' | 'validatedByManager'> & {
  validatedByManager?: boolean
}
