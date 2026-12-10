import { Link, NavLink as RouterNavLink, useLocation } from 'react-router-dom'
import { useEffect, useId, useState } from 'react'
import styled from 'styled-components'
import { Button, Container, Logo } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useAuthModal } from '@/features/auth'
import { NAV_LINKS, ROUTES } from '@/constants'

const HeaderRoot = styled.header`
  position: sticky;
  top: 0;
  z-index: 50;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  background: rgba(243, 247, 247, 0.82);
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`

const Inner = styled(Container)`
  display: flex;
  align-items: center;
  gap: 28px;
  height: 68px;
`

const Brand = styled(Link)`
  flex-shrink: 0;
`

const Nav = styled.nav`
  display: none;
  align-items: center;
  gap: 24px;
  margin-right: auto;
  font-size: 15px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.inkSoft};

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: flex;
  }
`

const NavLink = styled(RouterNavLink)`
  white-space: nowrap;
  transition: color 0.15s;

  &:hover,
  &.active {
    color: ${({ theme }) => theme.colors.primary};
  }
`

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  flex-shrink: 0;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    margin-left: 0;
  }
`

const HideOnPhone = styled.span`
  display: none;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    display: inline-flex;
  }
`

const MenuToggle = styled.button<{ $open: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink};
  cursor: pointer;
  padding: 0;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: none;
  }

  span {
    display: block;
    width: 1rem;
    height: 1.5px;
    border-radius: 1px;
    background: currentColor;
    position: relative;
    transition:
      transform 160ms ease,
      opacity 160ms ease;
    ${({ $open }) => ($open ? 'background: transparent;' : '')}

    &::before,
    &::after {
      content: '';
      position: absolute;
      left: 0;
      width: 100%;
      height: 1.5px;
      border-radius: 1px;
      background: ${({ theme }) => theme.colors.ink};
      transition: transform 160ms ease;
    }

    &::before {
      top: -5px;
      ${({ $open }) => ($open ? 'transform: translateY(5px) rotate(45deg);' : '')}
    }

    &::after {
      top: 5px;
      ${({ $open }) => ($open ? 'transform: translateY(-5px) rotate(-45deg);' : '')}
    }
  }
`

const MobilePanel = styled.div<{ $open: boolean }>`
  display: ${({ $open }) => ($open ? 'grid' : 'none')};
  gap: 4px;
  padding: 10px 16px 18px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: none;
  }
`

const MobileLink = styled(Link)`
  padding: 10px 12px;
  border-radius: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkSoft};

  &:hover {
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primaryDeep};
  }
`

const MobileActions = styled.div`
  display: flex;
  gap: 8px;
  padding-top: 10px;

  > * {
    flex: 1;
  }
`

export function LandingHeader() {
  const { pathname } = useLocation()
  const { openAuth } = useAuthModal()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <HeaderRoot>
      <Inner>
        <Brand to={ROUTES.home} aria-label="Home">
          <Logo />
        </Brand>
        <Nav aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </Nav>
        <Actions>
          {user ? (
            <>
              <HideOnPhone>
                <Button as={Link} to={ROUTES.dashboard} $variant="secondary" $size="sm">
                  Dashboard
                </Button>
              </HideOnPhone>
              <Button as={Link} to={ROUTES.newProject} $size="sm">
                New edit
              </Button>
              <HideOnPhone>
                <Button type="button" $variant="ghost" $size="sm" onClick={() => void logout()}>
                  Sign out
                </Button>
              </HideOnPhone>
            </>
          ) : (
            <>
              <HideOnPhone>
                <Button
                  type="button"
                  $variant="secondary"
                  $size="sm"
                  onClick={() => openAuth('login')}
                >
                  Log in
                </Button>
              </HideOnPhone>
              <Button type="button" $size="sm" onClick={() => openAuth('register')}>
                Start now
              </Button>
            </>
          )}
          <MenuToggle
            type="button"
            $open={menuOpen}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
          </MenuToggle>
        </Actions>
      </Inner>

      <MobilePanel id={menuId} $open={menuOpen}>
        {NAV_LINKS.map((link) => (
          <MobileLink key={link.to} to={link.to}>
            {link.label}
          </MobileLink>
        ))}
        <MobileActions>
          {user ? (
            <>
              <Button as={Link} to={ROUTES.dashboard} $variant="secondary" $size="sm">
                Dashboard
              </Button>
              <Button type="button" $variant="secondary" $size="sm" onClick={() => void logout()}>
                Sign out
              </Button>
            </>
          ) : (
            <Button
              type="button"
              $variant="secondary"
              $size="sm"
              onClick={() => {
                setMenuOpen(false)
                openAuth('login')
              }}
            >
              Log in
            </Button>
          )}
        </MobileActions>
      </MobilePanel>
    </HeaderRoot>
  )
}
