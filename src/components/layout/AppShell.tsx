import {
  Captions,
  CreditCard,
  LayoutGrid,
  LifeBuoy,
  Plus,
  Settings2,
  ShieldCheck,
  Trophy,
  UserRound,
} from 'lucide-react'
import { useAppSettings } from '@/context/AppSettingsContext'
import { useAuth } from '@/context/AuthContext'
import { PLANS, ROUTES } from '@/constants'
import { PLAN_EDIT_QUOTA } from '@/types/app'
import { Notice, SideShell, UsageCard, type SideNavGroup } from './SideShell'

export function AppShell() {
  const { user, logout, isAdmin } = useAuth()
  const settings = useAppSettings()

  const planName = PLANS.find((p) => p.id === user?.planId)?.name ?? user?.planId ?? '—'
  const unlimited = user?.planId === 'unlimited'
  const quota = user ? PLAN_EDIT_QUOTA[user.planId] : 0
  const left = user?.remainingEdits ?? 0
  const used = Math.max(0, quota - left)
  const pct = unlimited ? 100 : quota ? Math.min(100, (used / quota) * 100) : 0

  const groups: SideNavGroup[] = [
    {
      items: [
        { to: ROUTES.dashboard, label: 'My videos', icon: LayoutGrid, end: true },
        { to: ROUTES.newProject, label: 'New edit', icon: Plus },
        { to: ROUTES.highlights, label: 'Highlights', icon: Trophy, badge: 'Beta' },
        { to: ROUTES.captions, label: 'Captions', icon: Captions, badge: 'New' },
        { to: ROUTES.subscription, label: 'Subscription', icon: CreditCard },
        { to: ROUTES.support, label: 'Support', icon: LifeBuoy },
        { to: ROUTES.account, label: 'Account', icon: UserRound },
      ],
    },
  ]
  if (isAdmin) {
    groups.push({
      label: 'Admin',
      items: [
        { to: ROUTES.admin, label: 'Admin console', icon: ShieldCheck, end: true },
        { to: ROUTES.adminSettings, label: 'Settings', icon: Settings2 },
      ],
    })
  }

  return (
    <SideShell
      homeTo={ROUTES.home}
      groups={groups}
      user={user}
      onSignOut={() => void logout()}
      usage={
        <UsageCard className="usage" to={ROUTES.subscription}>
          <strong>{planName} plan</strong>
          <div className="meter">
            <i style={{ width: `${pct}%` }} />
          </div>
          <small>
            {unlimited ? 'Unlimited edits (fair use)' : `${left} of ${quota} tokens left this month`}
          </small>
        </UsageCard>
      }
      notices={
        <>
          {settings.maintenanceMode && (
            <Notice $tone="cut">Maintenance mode is on — only admins can use the API right now.</Notice>
          )}
          {settings.announcementBanner ? <Notice>{settings.announcementBanner}</Notice> : null}
        </>
      }
    />
  )
}
