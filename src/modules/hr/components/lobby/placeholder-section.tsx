import { Construction } from 'lucide-react'

export function PlaceholderSection({ title, description }: { title: string; description: string }) {
  return (
    <section aria-labelledby="placeholder-title" className="flex flex-col gap-6">
      <div>
        <h1 id="placeholder-title" className="text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-white px-6 py-20 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
          <Construction className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-4 font-medium text-foreground">Módulo en desarrollo</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Esta sección estará disponible en una próxima fase del portal.
        </p>
      </div>
    </section>
  )
}
