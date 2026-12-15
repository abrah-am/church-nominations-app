import { useId } from 'react'
import { NavLink } from 'react-router-dom'
import { destinations } from '@/app/navigation'
import { useMessages } from '@/i18n/locale-context'
import { cn } from '@/lib/utils'

type AppNavigationProps = {
  onNavigate?: () => void
}

export function AppNavigation({ onNavigate }: AppNavigationProps) {
  const copy = useMessages()
  const headingId = useId()

  return (
    <nav aria-label={copy.navigationLabel} className="flex flex-col gap-5 py-5">
      <section aria-labelledby={headingId} className="min-w-0">
        <h2
          id={headingId}
          className="mx-2.5 mb-2 text-[10px] leading-snug font-bold tracking-[0.1em] text-muted-foreground uppercase"
        >
          {copy.navigationGroupLabel}
        </h2>
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
          {destinations.map((destination) => {
            const Icon = destination.icon
            return (
              <li key={destination.id}>
                <NavLink
                  to={destination.path}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'relative flex min-h-11 items-center gap-[11px] rounded-[7px] px-2.5 py-2 text-sm leading-[1.35] text-foreground no-underline hover:bg-muted',
                      isActive &&
                        'bg-accent font-semibold text-accent-foreground before:absolute before:top-[9px] before:bottom-[9px] before:left-0 before:w-[3px] before:rounded-r-[3px] before:bg-ring/60',
                    )
                  }
                >
                  <Icon
                    aria-hidden="true"
                    focusable="false"
                    strokeWidth={1.7}
                    className="size-[17px] shrink-0 text-muted-foreground"
                  />
                  <span>{copy[destination.labelKey]}</span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </section>
    </nav>
  )
}
