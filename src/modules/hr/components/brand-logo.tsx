import { cn } from '@/modules/hr/lib/utils'

export function BrandLogo({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-xl bg-primary text-lg font-extrabold text-primary-foreground',
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      S
    </span>
  )
}
