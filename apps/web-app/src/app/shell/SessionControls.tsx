import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { paths } from '@/app/paths'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/auth-context'
import { useMessages } from '@/i18n/locale-context'

type SessionControlsProps = {
  onSignOut?: () => void
}

export function SessionControls({ onSignOut }: SessionControlsProps) {
  const copy = useMessages()
  const { account, signOut } = useAuth()
  const navigate = useNavigate()

  function handleSignOut() {
    onSignOut?.()
    signOut()
    void navigate(paths.login, { replace: true, state: null })
  }

  return (
    <div className="mt-auto grid gap-2 border-t border-border px-1 pt-4">
      {account && (
        <p className="m-0 min-w-0 text-[11px] leading-snug text-muted-foreground">
          <span className="block">{copy.accountLabel}</span>
          <span className="block font-semibold break-all text-foreground">{account.email}</span>
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        onClick={handleSignOut}
        className="min-h-11 w-full justify-start gap-2 rounded-[7px] bg-card px-2.5 text-sm font-semibold"
      >
        <LogOut aria-hidden="true" focusable="false" />
        <span>{copy.signOut}</span>
      </Button>
    </div>
  )
}
