import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { Container, Logo } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useAuthModal } from '@/features/auth'
import { APP_NAME, NAV_LINKS, ROUTES } from '@/constants'

const FooterRoot = styled.footer`
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding: 32px 0;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.mist};
`

const Inner = styled(Container)`
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
  justify-content: space-between;
`

const Links = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;

  a,
  button {
    border: 0;
    background: none;
    padding: 0;
    font: inherit;
    color: inherit;
    cursor: pointer;
    text-decoration: underline;
    text-underline-offset: 3px;
    transition: color 0.15s;
  }

  a:hover,
  button:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`

export function LandingFooter() {
  const year = new Date().getFullYear()
  const { openAuth } = useAuthModal()
  const { user, isAdmin } = useAuth()

  return (
    <FooterRoot>
      <Inner>
        <Link to={ROUTES.home} aria-label="Home">
          <Logo />
        </Link>
        <span>
          &copy; {year} {APP_NAME}
        </span>
        <Links aria-label="Footer">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to}>
              {link.label}
            </Link>
          ))}
          {user ? (
            <Link to={isAdmin ? ROUTES.admin : ROUTES.dashboard}>
              {isAdmin ? 'Admin' : 'Dashboard'}
            </Link>
          ) : (
            <button type="button" onClick={() => openAuth('login')}>
              Log in
            </button>
          )}
        </Links>
      </Inner>
    </FooterRoot>
  )
}
