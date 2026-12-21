import { Outlet } from 'react-router-dom'
import { useCurrentChurch } from '@/features/church/current-church'
import { useMessages } from '@/i18n/locale-context'

// Renders nothing from church-dependent routes for an account without a church.
export function RequireChurch() {
  const church = useCurrentChurch()
  const copy = useMessages()

  if (!church) {
    return (
      <section>
        <h1 className="m-0 mb-2.5 text-[23px] leading-tight font-bold tracking-[-0.025em] text-foreground lg:text-[25px]">
          {copy.noChurchTitle}
        </h1>
        <p className="m-0 max-w-[620px] text-[13px] leading-relaxed text-muted-foreground">
          {copy.noChurchDescription}
        </p>
      </section>
    )
  }

  return <Outlet />
}
