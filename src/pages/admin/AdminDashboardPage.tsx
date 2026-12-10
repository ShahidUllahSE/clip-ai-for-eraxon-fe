import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminStats } from '@/api/adminApi'
import { ErrorText, Skeleton } from '@/components/ui'
import { PLANS, ROUTES } from '@/constants'

const fade = keyframes`
  from { opacity: 0; transform: translateY(0.15rem); }
  to { opacity: 1; transform: translateY(0); }
`

const Page = styled.div`
  animation: ${fade} 0.28s ease both;
`

const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem 0.65rem;
  margin-bottom: 0.55rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`

const Title = styled.h1`
  margin: 0;
  font-size: 1.05rem;
  font-weight: 750;
  letter-spacing: -0.03em;
  line-height: 1.15;
`

const Lead = styled.p`
  margin: 0.1rem 0 0;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.68rem;
`

const Quick = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
`

const ChipLink = styled(Link)<{ $primary?: boolean }>`
  padding: 0.22rem 0.48rem;
  border-radius: 0.35rem;
  border: 1px solid
    ${({ theme, $primary }) =>
      $primary ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $primary }) =>
    $primary ? theme.colors.primary : theme.colors.surface};
  color: ${({ theme, $primary }) => ($primary ? '#fff' : theme.colors.ink)};
  font-size: 0.66rem;
  font-weight: 650;
`

const KpiStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.3rem;
  margin-bottom: 0.5rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }
`

const Kpi = styled.article`
  padding: 0.38rem 0.45rem;
  border-radius: 0.45rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`

const KpiLabel = styled.p`
  margin: 0;
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const KpiValue = styled.p`
  margin: 0.12rem 0 0;
  font-size: 0.95rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: ${({ theme }) => theme.colors.ink};
`

const KpiHint = styled.p`
  margin: 0.1rem 0 0;
  font-size: 0.58rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const Layout = styled.div`
  display: grid;
  gap: 0.4rem;
  align-items: start;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: minmax(0, 1.55fr) minmax(16rem, 0.9fr);
  }
`

const Col = styled.div`
  display: grid;
  gap: 0.4rem;
  align-content: start;
`

const Panel = styled.section`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.5rem;
  background: ${({ theme }) => theme.colors.surface};
  overflow: hidden;
  height: fit-content;
`

const PanelHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
  padding: 0.3rem 0.45rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.elevated};
`

const PanelTitle = styled.h2`
  margin: 0;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`

const QuietLink = styled(Link)`
  font-size: 0.62rem;
  font-weight: 650;
  color: ${({ theme }) => theme.colors.primary};

  &:hover {
    text-decoration: underline;
  }
`

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.68rem;

  th,
  td {
    text-align: left;
    padding: 0.28rem 0.45rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    vertical-align: middle;
  }

  th {
    font-size: 0.55rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.textMuted};
    background: ${({ theme }) => theme.colors.background};
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  tbody tr:hover td {
    background: ${({ theme }) => theme.colors.elevated};
  }
`

const TitleCell = styled.div`
  min-width: 0;
  max-width: 18rem;
  font-weight: 650;
  color: ${({ theme }) => theme.colors.ink};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  a {
    color: inherit;
  }
`

const Muted = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
`

const Pill = styled.span<{ $tone?: 'ok' | 'warn' | 'muted' }>`
  display: inline-block;
  padding: 0.06rem 0.3rem;
  border-radius: 999px;
  font-size: 0.54rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  background: ${({ theme, $tone }) =>
    $tone === 'ok'
      ? theme.colors.primarySoft
      : $tone === 'warn'
        ? 'rgba(255, 122, 61, 0.1)'
        : theme.colors.elevated};
  color: ${({ theme, $tone }) =>
    $tone === 'ok'
      ? theme.colors.primary
      : $tone === 'warn'
        ? theme.colors.error
        : theme.colors.textMuted};
`

const EmptyNote = styled.p`
  margin: 0;
  padding: 0.5rem 0.45rem;
  font-size: 0.68rem;
  color: ${({ theme }) => theme.colors.textMuted};
`

const MeterList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0.35rem 0.45rem;
  display: grid;
  gap: 0.28rem;
`

const MeterRow = styled.li`
  display: grid;
  gap: 0.12rem;
`

const MeterTop = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 0.35rem;
  font-size: 0.64rem;

  strong {
    font-weight: 650;
    color: ${({ theme }) => theme.colors.ink};
  }

  span {
    color: ${({ theme }) => theme.colors.textMuted};
    font-variant-numeric: tabular-nums;
  }
`

const MeterTrack = styled.div`
  height: 0.22rem;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.elevated};
  overflow: hidden;
`

const MeterFill = styled.div<{ $pct: number }>`
  height: 100%;
  width: ${({ $pct }) => `${Math.max(0, Math.min(100, $pct))}%`};
  border-radius: inherit;
  background: linear-gradient(90deg, #14a3a5, #0f8b8d);
`

const CompactList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`

const CompactRow = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 0.26rem 0.45rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.68rem;
  line-height: 1.25;

  &:last-child {
    border-bottom: none;
  }

  a {
    font-weight: 650;
    color: ${({ theme }) => theme.colors.ink};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`

const Twin = styled.div`
  display: grid;
  gap: 0.4rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: 1fr 1fr;
  }
`

function statusTone(status: string) {
  if (status === 'Completed') return 'ok' as const
  if (status === 'Failed') return 'warn' as const
  return 'muted' as const
}

function pct(part: number, total: number) {
  if (!total) return 0
  return Math.round((part / total) * 100)
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    adminApi
      .getStats()
      .then((data) => {
        if (mounted) setStats(data)
      })
      .catch((err: unknown) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load stats.')
        }
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  if (error) {
    return (
      <Page>
        <Header>
          <div>
            <Title>Dashboard</Title>
          </div>
        </Header>
        <ErrorText>{error}</ErrorText>
      </Page>
    )
  }

  const totalUsers = stats?.totals.users ?? 0
  const totalProjects = stats?.totals.projects ?? 0

  return (
    <Page>
      <Header>
        <div>
          <Title>Dashboard</Title>
          <Lead>Platform pulse</Lead>
        </div>
        <Quick>
          <ChipLink to={ROUTES.adminUsers}>Users</ChipLink>
          <ChipLink to={ROUTES.adminProjects}>Projects</ChipLink>
          <ChipLink to={ROUTES.adminSubscriptions}>Subs</ChipLink>
          <ChipLink to={ROUTES.adminReports} $primary>
            Reports
          </ChipLink>
        </Quick>
      </Header>

      {loading || !stats ? (
        <KpiStrip aria-busy="true">
          {Array.from({ length: 7 }, (_, i) => (
            <Kpi key={i}>
              <Skeleton $w="2.8rem" $h="0.45rem" />
              <Skeleton $w="2rem" $h="0.9rem" $mt="0.25rem" />
            </Kpi>
          ))}
        </KpiStrip>
      ) : (
        <>
          <KpiStrip>
            <Kpi>
              <KpiLabel>Users</KpiLabel>
              <KpiValue>{stats.totals.users}</KpiValue>
              <KpiHint>
                +{stats.totals.signupsToday}d · +{stats.totals.signupsWeek}w
              </KpiHint>
            </Kpi>
            <Kpi>
              <KpiLabel>Active</KpiLabel>
              <KpiValue>{stats.totals.activeUsers}</KpiValue>
              <KpiHint>{stats.totals.disabledUsers} disabled</KpiHint>
            </Kpi>
            <Kpi>
              <KpiLabel>Projects</KpiLabel>
              <KpiValue>{stats.totals.projects}</KpiValue>
              <KpiHint>
                {stats.totals.completedProjects} ok ·{' '}
                {stats.totals.failedProjects} fail
              </KpiHint>
            </Kpi>
            <Kpi>
              <KpiLabel>AI edits</KpiLabel>
              <KpiValue>
                {(
                  stats.totals.videosEdited ?? stats.totals.completedProjects
                ).toLocaleString()}
              </KpiValue>
              <KpiHint>Charged renders</KpiHint>
            </Kpi>
            <Kpi>
              <KpiLabel>Tokens used</KpiLabel>
              <KpiValue>
                {(stats.totals.tokensUsed ?? 0).toLocaleString()}
              </KpiValue>
              <KpiHint>
                {(stats.totals.tokensRemaining ?? 0).toLocaleString()} left
              </KpiHint>
            </Kpi>
            <Kpi>
              <KpiLabel>Est. MRR</KpiLabel>
              <KpiValue>
                ${(stats.revenue?.estimatedMrr ?? 0).toLocaleString()}
              </KpiValue>
              <KpiHint>
                {stats.revenue?.activeSubscriptions ?? 0} active
              </KpiHint>
            </Kpi>
            <Kpi>
              <KpiLabel>Verified</KpiLabel>
              <KpiValue>{stats.totals.verifiedUsers}</KpiValue>
              <KpiHint>{stats.totals.admins} admins</KpiHint>
            </Kpi>
          </KpiStrip>

          <Layout>
            <Col>
              <Panel>
                <PanelHead>
                  <PanelTitle>Recent projects</PanelTitle>
                  <QuietLink to={ROUTES.adminProjects}>All</QuietLink>
                </PanelHead>
                {stats.recentProjects.length === 0 ? (
                  <EmptyNote>No projects yet.</EmptyNote>
                ) : (
                  <Table>
                    <thead>
                      <tr>
                        <th>Project</th>
                        <th>Owner</th>
                        <th>Status</th>
                        <th>Mode</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentProjects.map((project) => (
                        <tr key={project.id}>
                          <td>
                            <TitleCell title={project.title}>
                              <Link to={ROUTES.adminProject(project.id)}>
                                {project.title}
                              </Link>
                            </TitleCell>
                          </td>
                          <td>
                            <Muted>{project.userName}</Muted>
                          </td>
                          <td>
                            <Pill $tone={statusTone(project.status)}>
                              {project.status}
                            </Pill>
                          </td>
                          <td>
                            <Muted>{project.mode}</Muted>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Panel>

              <Twin>
                <Panel>
                  <PanelHead>
                    <PanelTitle>Project status</PanelTitle>
                    <QuietLink to={ROUTES.adminProjects}>Projects</QuietLink>
                  </PanelHead>
                  {Object.keys(stats.byProjectStatus).length === 0 ? (
                    <EmptyNote>No status data.</EmptyNote>
                  ) : (
                    <MeterList>
                      {Object.entries(stats.byProjectStatus)
                        .sort((a, b) => b[1] - a[1])
                        .map(([status, count]) => (
                          <MeterRow key={status}>
                            <MeterTop>
                              <strong>{status}</strong>
                              <span>
                                {count} · {pct(count, totalProjects)}%
                              </span>
                            </MeterTop>
                            <MeterTrack>
                              <MeterFill $pct={pct(count, totalProjects)} />
                            </MeterTrack>
                          </MeterRow>
                        ))}
                    </MeterList>
                  )}
                </Panel>

                <Panel>
                  <PanelHead>
                    <PanelTitle>Billing status</PanelTitle>
                    <QuietLink to={ROUTES.adminSubscriptions}>Subs</QuietLink>
                  </PanelHead>
                  {Object.keys(stats.byBilling).length === 0 ? (
                    <EmptyNote>No billing data.</EmptyNote>
                  ) : (
                    <MeterList>
                      {Object.entries(stats.byBilling)
                        .sort((a, b) => b[1] - a[1])
                        .map(([status, count]) => (
                          <MeterRow key={status}>
                            <MeterTop>
                              <strong>{status}</strong>
                              <span>
                                {count} · {pct(count, totalUsers)}%
                              </span>
                            </MeterTop>
                            <MeterTrack>
                              <MeterFill $pct={pct(count, totalUsers)} />
                            </MeterTrack>
                          </MeterRow>
                        ))}
                    </MeterList>
                  )}
                </Panel>
              </Twin>
            </Col>

            <Col>
              <Panel>
                <PanelHead>
                  <PanelTitle>Recent users</PanelTitle>
                  <QuietLink to={ROUTES.adminUsers}>All</QuietLink>
                </PanelHead>
                {stats.recentUsers.length === 0 ? (
                  <EmptyNote>No signups yet.</EmptyNote>
                ) : (
                  <CompactList>
                    {stats.recentUsers.map((user) => (
                      <CompactRow key={user.id}>
                        <div style={{ minWidth: 0 }}>
                          <Link to={ROUTES.adminUser(user.id)}>{user.name}</Link>
                          <div>
                            <Muted>{user.email}</Muted>
                          </div>
                        </div>
                        <Pill $tone={user.isActive ? 'ok' : 'warn'}>
                          {user.planId}
                        </Pill>
                      </CompactRow>
                    ))}
                  </CompactList>
                )}
              </Panel>

              <Panel>
                <PanelHead>
                  <PanelTitle>Plan mix</PanelTitle>
                  <QuietLink to={ROUTES.adminPlans}>Manage</QuietLink>
                </PanelHead>
                {stats.plans.length === 0 ? (
                  <EmptyNote>No plan data.</EmptyNote>
                ) : (
                  <MeterList>
                    {stats.plans.map((plan) => (
                      <MeterRow key={plan.id}>
                        <MeterTop>
                          <strong>
                            {PLANS.find((p) => p.id === plan.id)?.name ??
                              plan.id}
                          </strong>
                          <span>
                            {plan.users} · {pct(plan.users, totalUsers)}%
                          </span>
                        </MeterTop>
                        <MeterTrack>
                          <MeterFill $pct={pct(plan.users, totalUsers)} />
                        </MeterTrack>
                      </MeterRow>
                    ))}
                  </MeterList>
                )}
              </Panel>

              <Panel>
                <PanelHead>
                  <PanelTitle>Quick links</PanelTitle>
                </PanelHead>
                <CompactList>
                  <CompactRow>
                    <Link to={ROUTES.adminUsage}>AI usage ledger</Link>
                    <Muted>tokens</Muted>
                  </CompactRow>
                  <CompactRow>
                    <Link to={ROUTES.adminSupport}>Support inbox</Link>
                    <Muted>tickets</Muted>
                  </CompactRow>
                  <CompactRow>
                    <Link to={ROUTES.adminTemplates}>Email templates</Link>
                    <Muted>copy</Muted>
                  </CompactRow>
                  <CompactRow>
                    <Link to={ROUTES.adminSettings}>System settings</Link>
                    <Muted>flags</Muted>
                  </CompactRow>
                  <CompactRow>
                    <Link to={ROUTES.adminReports}>Exports & logs</Link>
                    <Muted>csv</Muted>
                  </CompactRow>
                </CompactList>
              </Panel>
            </Col>
          </Layout>
        </>
      )}
    </Page>
  )
}
