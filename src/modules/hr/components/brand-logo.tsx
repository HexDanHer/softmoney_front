import Image from 'next/image'
import { cn } from '@/modules/hr/lib/utils'

export function BrandLogo({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center',
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src="/images/logo-aguas-de-malambo-oficial.png"
        alt="Logo de Aguas de Malambo"
        width={size}
        height={size}
        className="h-full w-full object-contain"
        priority
      />
    </div>
  )
}
