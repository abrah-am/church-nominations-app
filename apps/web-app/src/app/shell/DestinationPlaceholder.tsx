import type { DestinationLabelKey } from '@/app/navigation'
import { useMessages } from '@/i18n/locale-context'

type DestinationPlaceholderProps = {
  titleKey: DestinationLabelKey
}

export function DestinationPlaceholder({ titleKey }: DestinationPlaceholderProps) {
  const copy = useMessages()

  return (
    <section>
      <h1 className="m-0 mb-2.5 text-[23px] leading-tight font-bold tracking-[-0.025em] text-foreground lg:text-[25px]">
        {copy[titleKey]}
      </h1>
      <p className="m-0 max-w-[620px] text-[13px] leading-relaxed text-muted-foreground">
        {copy.placeholderDescription}
      </p>
    </section>
  )
}
