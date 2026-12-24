import { Navigate, Route, Routes } from 'react-router-dom'
import { defaultPath, paths } from '@/app/paths'
import { AppShell } from '@/app/shell/AppShell'
import { DestinationPlaceholder } from '@/app/shell/DestinationPlaceholder'
import { LoginPage } from '@/features/auth/LoginPage'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { RequireChurch } from '@/features/church/RequireChurch'

export function AppRoutes() {
  return (
    <Routes>
      {/* Login renders outside the shell; every route below requires authentication. */}
      <Route path={paths.login} element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to={defaultPath} replace />} />
          {/* Church-dependent routes go here; accounts without a church see an empty state instead. */}
          <Route element={<RequireChurch />}>
            <Route path={paths.nominations} element={<DestinationPlaceholder titleKey="navNominations" />} />
          </Route>
          <Route path={paths.settings} element={<DestinationPlaceholder titleKey="navSettings" />} />
          <Route path="*" element={<Navigate to={defaultPath} replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
