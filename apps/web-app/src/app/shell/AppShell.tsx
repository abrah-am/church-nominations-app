import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { findDestination } from '@/app/navigation'
import { defaultPath } from '@/app/paths'
import { AppNavigation } from '@/app/shell/AppNavigation'
import { SessionControls } from '@/app/shell/SessionControls'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { ChurchIndicator } from '@/features/church/ChurchIndicator'
import { LanguageSelector } from '@/i18n/LanguageSelector'
import { useMessages } from '@/i18n/locale-context'

const brandLinkClassName =
  'text-base leading-tight font-bold whitespace-nowrap text-foreground no-underline'

export function AppShell() {
  const copy = useMessages()
  const { pathname } = useLocation()
  const [navigationOpen, setNavigationOpen] = useState(false)
  const current = findDestination(pathname)

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[246px_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="fixed top-2 left-2 z-100 -translate-y-[160%] rounded-md border border-border bg-card px-3.5 py-2.5 font-semibold text-foreground no-underline focus:translate-y-0"
      >
        {copy.skipToMainContent}
      </a>

      <aside
        aria-label={copy.sidebarLabel}
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:min-h-[460px] lg:w-[246px] lg:flex-col lg:border-r lg:border-border lg:bg-card lg:px-3.5 lg:pt-5.5 lg:pb-4.5"
      >
        <div className="border-b border-border px-2.5 pb-4">
          <Link to={defaultPath} aria-label={copy.homeLinkLabel} className={brandLinkClassName}>
            {copy.appName}
          </Link>
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{copy.appTagline}</p>
        </div>
        <AppNavigation />
        <SessionControls />
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="flex min-h-15 flex-wrap items-center justify-between gap-x-2.5 gap-y-2 border-b border-border bg-card px-3 py-2 lg:flex-nowrap lg:px-8.5">
          <Link
            to={defaultPath}
            aria-label={copy.homeLinkLabel}
            className={`${brandLinkClassName} min-w-0 text-sm tracking-[-0.01em] lg:hidden`}
          >
            {copy.appName}
          </Link>
          <p className="m-0 hidden text-sm font-semibold text-foreground lg:block">
            {current ? copy[current.labelKey] : copy.appName}
          </p>

          <ChurchIndicator className="max-lg:order-last max-lg:basis-full lg:ml-auto lg:max-w-[min(420px,40%)]" />

          <div className="flex shrink-0 items-center gap-2">
            <LanguageSelector />

            <Sheet open={navigationOpen} onOpenChange={setNavigationOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 min-w-11 shrink-0 gap-[7px] rounded-[7px] bg-card px-2.5 text-[11px] font-semibold lg:hidden"
                  />
                }
              >
                <Menu aria-hidden="true" focusable="false" />
                <span>{copy.openNavigation}</span>
              </SheetTrigger>
              <SheetContent
                side="left"
                closeLabel={copy.closeNavigation}
                inert={!navigationOpen}
                className="overflow-y-auto px-3.5 pt-5 pb-5.5 data-[side=left]:w-[min(286px,calc(100vw-40px))] data-[side=left]:sm:max-w-[286px]"
              >
                <SheetHeader className="gap-1 border-b border-border px-1.5 pt-0 pr-10.5 pb-4">
                  <SheetTitle className="font-bold">{copy.appName}</SheetTitle>
                  <SheetDescription className="text-[11px]">{copy.navigationLabel}</SheetDescription>
                </SheetHeader>
                <AppNavigation onNavigate={() => setNavigationOpen(false)} />
                <SessionControls onSignOut={() => setNavigationOpen(false)} />
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          aria-label={copy.mainContentLabel}
          className="min-w-0 flex-1 px-3.5 pt-6 pb-9 lg:px-8.5 lg:pt-7.5 lg:pb-12"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
