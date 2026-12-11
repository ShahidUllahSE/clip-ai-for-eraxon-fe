import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants'

/** Pages a user without an active plan may still open. */
const OPEN_PATHS: string[] = [ROUTES.subscription, ROUTES.account, ROUTES.support]

/**
 * New sign-ups and cancelled accounts land on the subscription page until a
 * Stripe plan is active. Admins are never gated.
 */
export function PlanGate() {
  const { user, isAdmin } = useAuth()
  const { pathname } = useLocation()

  const open = OPEN_PATHS.some((path) => pathname.startsWith(path))
  if (!user || isAdmin || open || user.billingStatus === 'active') {
    return <Outlet />
  }

  return <Navigate to={ROUTES.subscription} replace />
}
