import { ArrowRight, BrainCircuit, BriefcaseBusiness, CalendarCheck, ChartNoAxesCombined, FileUser, HeartPulse } from 'lucide-react'
import type { SectionId } from '@/modules/hr/components/lobby/sidebar'

const modules: {
  id: Exclude<SectionId, 'inicio' | 'perfil'>
  label: string
  icon: typeof BriefcaseBusiness
  soon?: boolean
}[] = [
  { id: 'historia-laboral', label: 'Personal Activo', icon: BriefcaseBusiness },
  { id: 'evaluacion-desempeno', label: 'Evaluación de desempeño', icon: ChartNoAxesCombined },
  { id: 'mapa-conocimiento', label: 'Mapa de conocimiento', icon: BrainCircuit },
  { id: 'permisos', label: 'Permisos', icon: CalendarCheck },
  { id: 'incapacidades', label: 'Incapacidades', icon: HeartPulse },
  { id: 'hoja-de-vida', label: 'Personal retirado', icon: FileUser },
]

export function Inicio({ userName, onNavigate }: { userName: string; onNavigate: (id: SectionId) => void }) {
  return (
    <section aria-labelledby="inicio-title" className="flex flex-col gap-6">
      <div className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-sm shadow-primary/30 sm:p-8">
        <p className="text-sm font-medium text-primary-foreground/80">Bienvenido de nuevo</p>
        <h1 id="inicio-title" className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl text-balance">
          Hola, {userName.split(' ')[0]}
        </h1>
        <p className="mt-2 max-w-lg text-sm text-primary-foreground/90 text-pretty">
          Desde este espacio puedes consultar y gestionar la información laboral, permisos, incapacidades y talento del equipo.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map(({ id, label, icon: Icon, soon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className="group flex flex-col items-start gap-4 rounded-2xl border bg-white p-5 text-left shadow-[0_4px_20px_rgb(0,0,0,0.04)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div className="flex w-full items-center justify-between">
              <div>
                <p className="font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{soon ? 'Próximamente' : 'Disponible'}</p>
              </div>
              <ArrowRight
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
