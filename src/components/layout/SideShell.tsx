import type { ReactNode } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import styled from 'styled-components'
import type { LucideIcon } from 'lucide-react'
import { LogOut } from 'lucide-react'
import { Logo } from '@/components/ui'

/**
 * Sidebar layout shared by the user workspace and the admin console
 * (matches the prototype's app shell).
 */

export interface SideNavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  badge?: string
}

export interface SideNavGroup {
  label?: string
  items: SideNavItem[]
}

const Shell = styled.div`
  display: grid;
  grid-template-columns: 248px minmax(0, 1fr);
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.background};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
  }
`

const Aside = styled.aside`
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 22px 16px;
  overflow-y: auto;
  background: ${({ theme }) => theme.colors.white};
  border-right: 1px solid ${({ theme }) => theme.colors.border};

  .logo {
    display: block;
    padding: 0 8px 22px;
  }

  .group {
    font-size: 12px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.mist};
    padding: 18px 12px 6px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    position: sticky;
    z-index: 40;
    height: auto;
    flex-direction: row;
    flex-wrap: nowrap;
    align-items: center;
    overflow-x: auto;
    padding: 10px 12px;
    border-right: 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};

    .logo {
      padding: 0 10px 0 4px;
    }

    .group,
    .usage,
    .me {
      display: none;
    }
  }
`

const Item = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.inkSoft};
  transition:
    background 0.15s,
    color 0.15s;

  svg {
    flex: none;
  }

  .grow {
    flex: 1;
  }

  &:hover {
    background: ${({ theme }) => theme.colors.primarySoft};
  }

  &.active {
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primaryDeep};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    width: auto;
    padding: 8px 12px;
    font-size: 14px;
  }
`

const Pill = styled.span`
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: ${({ theme }) => theme.colors.warningSoft};
  color: ${({ theme }) => theme.colors.warningText};
`

export const UsageCard = styled(Link)`
  display: block;
  margin-top: auto;
  padding: 16px;
  border-radius: 16px;
  background: ${({ theme }) => theme.colors.background};
  font-size: 14px;
  transition: box-shadow 0.2s;

  strong {
    color: ${({ theme }) => theme.colors.ink};
  }

  .meter {
    height: 8px;
    border-radius: 99px;
    background: ${({ theme }) => theme.colors.border};
    margin: 10px 0 8px;
    overflow: hidden;
  }

  .meter i {
    display: block;
    height: 100%;
    background: ${({ theme }) => theme.colors.primary};
    border-radius: 99px;
  }

  small {
    color: ${({ theme }) => theme.colors.mist};
  }

  &:hover {
    box-shadow: ${({ theme }) => theme.shadows.soft};
  }
`

const Me = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 8px 0;
  font-size: 14px;

  .av {
    width: 34px;
    height: 34px;
    flex: none;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.accent};
    color: #fff;
    display: grid;
    place-items: center;
    font-weight: 700;
  }

  .who {
    flex: 1;
    min-width: 0;
    line-height: 1.3;
    color: ${({ theme }) => theme.colors.ink};
  }

  .who small {
    display: block;
    color: ${({ theme }) => theme.colors.mist};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  button {
    background: none;
    border: 0;
    cursor: pointer;
    color: ${({ theme }) => theme.colors.mist};
    padding: 6px;
    border-radius: 8px;

    &:hover {
      color: ${({ theme }) => theme.colors.accentText};
      background: ${({ theme }) => theme.colors.accentSoft};
    }
  }
`

const Main = styled.main`
  min-width: 0;
  padding: 28px clamp(16px, 3vw, 40px) 56px;
`

export const Notice = styled.div<{ $tone?: 'teal' | 'cut' }>`
  margin-bottom: 18px;
  padding: 12px 16px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
  background: ${({ theme, $tone }) => ($tone === 'cut' ? theme.colors.accentSoft : theme.colors.primarySoft)};
  color: ${({ theme, $tone }) => ($tone === 'cut' ? theme.colors.accentText : theme.colors.primaryDeep)};
`

export function SideShell({
  homeTo,
  groups,
  usage,
  user,
  onSignOut,
  notices,
}: {
  homeTo: string
  groups: SideNavGroup[]
  usage?: ReactNode
  user?: { name?: string; email?: string } | null
  onSignOut: () => void
  notices?: ReactNode
}) {
  const initial = (user?.name?.trim()?.[0] ?? 'U').toUpperCase()

  return (
    <Shell>
      <Aside>
        <Link className="logo" to={homeTo} aria-label="Home">
          <Logo />
        </Link>
        {groups.map((group, gi) => (
          <nav key={gi} aria-label={group.label ?? 'Main'} style={{ display: 'contents' }}>
            {group.label && <div className="group">{group.label}</div>}
            {group.items.map((item) => (
              <Item key={item.to} to={item.to} end={item.end}>
                <item.icon size={18} />
                <span className="grow">{item.label}</span>
                {item.badge && <Pill>{item.badge}</Pill>}
              </Item>
            ))}
          </nav>
        ))}
        {usage}
        <Me className="me">
          <span className="av" aria-hidden>
            {initial}
          </span>
          <span className="who">
            {user?.name}
            <small>{user?.email}</small>
          </span>
          <button type="button" aria-label="Sign out" title="Sign out" onClick={onSignOut}>
            <LogOut size={18} />
          </button>
        </Me>
      </Aside>
      <Main>
        {notices}
        <Outlet />
      </Main>
    </Shell>
  )
}
