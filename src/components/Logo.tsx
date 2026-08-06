import { cn } from '@/lib/cn'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 select-none', className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-professor text-sm font-bold text-[#0c0d10]">
        T
      </span>
      <span className="text-lg font-bold tracking-tight text-text">
        Tatame<span className="text-professor">Connect</span>
      </span>
    </span>
  )
}
