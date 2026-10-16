import { Outlet } from 'react-router-dom'
import styled from 'styled-components'
import { useAppSettings } from '@/context/AppSettingsContext'
import { LandingFooter, LandingHeader } from '@/features/landing'

const Shell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`

const Main = styled.main`
  flex: 1;
`

const Banner = styled.div`
  padding: 0.55rem 1rem;
  background: linear-gradient(90deg, #5b21b6, #7c3aed);
  color: #fff;
  font-size: 0.82rem;
  font-weight: 600;
  text-align: center;
`

export function AppLayout() {
  const settings = useAppSettings()
  return (
    <Shell>
      {settings.announcementBanner ? (
        <Banner>{settings.announcementBanner}</Banner>
      ) : null}
      <LandingHeader />
      <Main>
        <Outlet />
      </Main>
      <LandingFooter />
    </Shell>
  )
}
