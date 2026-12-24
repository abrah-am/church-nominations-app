import { Church as ChurchIcon } from 'lucide-react'
import { useCurrentChurch } from '@/features/church/current-church'
import { useMessages } from '@/i18n/locale-context'
import { cn } from '@/lib/utils'

type ChurchIndicatorProps = {
  className?: string
}

export function ChurchIndicator({ className }: ChurchIndicatorProps) {
  const church = useCurrentChurch()
  const copy = useMessages()

  return (
    <p className={cn('m-0 flex min-w-0 items-start gap-1.5 text-[11px] leading-snug', className)}>
      <ChurchIcon aria-hidden="true" focusable="false" className="mt-px size-3.5 shrink-0 text-muted-foreground" />
      <span className="min-w-0">
        <span className="block text-muted-foreground">{copy.churchLabel}</span>
        {church ? (
          <span className="block text-[13px] font-semibold [overflow-wrap:anywhere] text-foreground">
            {church.name}
          </span>
        ) : (
          <span className="block text-[13px] font-semibold text-muted-foreground">{copy.noChurchLabel}</span>
        )}
      </span>
    </p>
  )
}
