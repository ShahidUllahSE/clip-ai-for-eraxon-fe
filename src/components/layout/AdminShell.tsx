import {
  BarChart3,
  Clapperboard,
  CreditCard,
  FileText,
  Gauge,
  LayoutDashboard,
  LayoutGrid,
  LifeBuoy,
  Mail,
  Settings2,
  Tags,
  Users,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/constants'
import { SideShell, UsageCard, type SideNavGroup } from './SideShell'

const groups: SideNavGroup[] = [
  {
    items: [
      { to: ROUTES.admin, label: 'Overview', icon: LayoutDashboard, end: true },
      { to: ROUTES.adminUsers, label: 'Users', icon: Users },
      { to: ROUTES.adminProjects, label: 'Videos & jobs', icon: Clapperboard },
      { to: ROUTES.adminSubscriptions, label: 'Subscriptions', icon: CreditCard },
      { to: ROUTES.adminUsage, label: 'AI usage', icon: Gauge },
    ],
  },
  {
    label: 'Manage',
    items: [
      { to: ROUTES.adminPlans, label: 'Plans', icon: Tags },
      { to: ROUTES.adminSupport, label: 'Support', icon: LifeBuoy },
      { to: ROUTES.adminTemplates, label: 'Email templates', icon: Mail },
      { to: ROUTES.adminReports, label: 'Reports', icon: BarChart3 },
      { to: ROUTES.adminSettings, label: 'Settings', icon: Settings2 },
    ],
  },
  {
    label: 'Workspace',
    items: [{ to: ROUTES.dashboard, label: 'User app', icon: LayoutGrid, end: true }],
  },
]

export function AdminShell() {
  const { user, logout } = useAuth()

  return (
    <SideShell
      homeTo={ROUTES.admin}
      groups={groups}
      user={user}
      onSignOut={() => void logout()}
      usage={
        <UsageCard className="usage" to={ROUTES.adminReports}>
          <strong>Admin console</strong>
          <div className="meter">
            <i style={{ width: '100%' }} />
          </div>
          <small>
            <FileText size={12} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 4 }} />
            Reports, plans and platform settings
          </small>
        </UsageCard>
      }
    />
  )
}
