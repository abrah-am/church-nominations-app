import { ListChecks, Settings, type LucideIcon } from 'lucide-react'
import { paths } from '@/app/paths'
import type { Messages } from '@/i18n/messages'

export type DestinationLabelKey = Extract<keyof Messages, 'navNominations' | 'navSettings'>

export type Destination = {
  id: 'nominations' | 'settings'
  path: string
  labelKey: DestinationLabelKey
  icon: LucideIcon
}

export const destinations: readonly Destination[] = [
  { id: 'nominations', path: paths.nominations, labelKey: 'navNominations', icon: ListChecks },
  { id: 'settings', path: paths.settings, labelKey: 'navSettings', icon: Settings },
]

export function findDestination(pathname: string): Destination | undefined {
  return destinations.find(
    (destination) => pathname === destination.path || pathname.startsWith(`${destination.path}/`),
  )
}
