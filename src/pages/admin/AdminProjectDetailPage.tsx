import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminProjectDetail } from '@/api/adminApi'
import { Button, ErrorText, Skeleton } from '@/components/ui'
import { ROUTES } from '@/constants'

const fade = keyframes`
  from { opacity: 0; transform: translateY(0.3rem); }
  to { opacity: 1; transform: translateY(0); }
`

const Page = styled.div`
  animation: ${fade} 0.35s ease both;
`

const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`

const Eyebrow = styled.p`
  margin: 0 0 0.2rem;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.primary};
`

const Title = styled.h1`
  margin: 0;
  font-size: clamp(1.3rem, 2.4vw, 1.65rem);
  letter-spacing: -0.03em;
`

const Lead = styled.p`
  margin: 0.3rem 0 0;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.84rem;
`

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
`

const Grid = styled.div`
  display: grid;
  gap: 0.85rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: 1.4fr 0.8fr;
    align-items: start;
  }
`

const Panel = styled.section`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 1rem;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  overflow: hidden;
`

const PanelHead = styled.div`
  padding: 0.7rem 0.9rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.elevated};
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`

const Body = styled.div`
  padding: 0.85rem 0.95rem;
  display: grid;
  gap: 0.55rem;
`

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.84rem;

  span {
    color: ${({ theme }) => theme.colors.textMuted};
  }

  strong {
    text-align: right;
    color: ${({ theme }) => theme.colors.ink};
  }
`

const Err = styled.p`
  margin: 0;
  padding: 0.65rem 0.75rem;
  border-radius: 0.65rem;
  background: rgba(255, 122, 61, 0.08);
  color: ${({ theme }) => theme.colors.error};
  font-size: 0.8rem;
`

const Steps = styled.ol`
  margin: 0;
  padding: 0 0 0 1.1rem;
  display: grid;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.ink};
`

export function AdminProjectDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState<AdminProjectDetail | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    setError('')
    try {
      setData(await adminApi.getProject(id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Project not found.')
    }
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const onRetry = async () => {
    setBusy(true)
    setError('')
    try {
      await adminApi.retryProject(id)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Retry failed.')
    } finally {
      setBusy(false)
    }
  }

  const onDelete = async () => {
    if (!confirm('Delete this project permanently?')) return
    setBusy(true)
    setError('')
    try {
      await adminApi.deleteProject(id)
      navigate(ROUTES.adminProjects)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.')
      setBusy(false)
    }
  }

  if (error && !data) {
    return (
      <Page>
        <Header>
          <div>
            <Eyebrow>Project</Eyebrow>
            <Title>Project detail</Title>
          </div>
          <Button as={Link} to={ROUTES.adminProjects} $variant="secondary">
            Back
          </Button>
        </Header>
        <ErrorText>{error}</ErrorText>
      </Page>
    )
  }

  if (!data) {
    return (
      <Page>
        <Header>
          <div>
            <Eyebrow>Project</Eyebrow>
            <Skeleton $w="12rem" $h="1.4rem" />
          </div>
        </Header>
        <Grid>
          <Panel>
            <PanelHead>Details</PanelHead>
            <Body>
              <Skeleton $w="100%" $h="1rem" />
              <Skeleton $w="80%" $h="1rem" />
              <Skeleton $w="70%" $h="1rem" />
            </Body>
          </Panel>
        </Grid>
      </Page>
    )
  }

  const { project, owner, latestJob } = data
  const processing = [
    'Queued',
    'Analyzing',
    'Preparing edit',
    'Rendering',
  ].includes(project.status)

  return (
    <Page>
      <Header>
        <div>
          <Eyebrow>Project</Eyebrow>
          <Title>{project.generatedTitle || project.title}</Title>
          <Lead>
            {project.status}
            {typeof project.progressPercent === 'number'
              ? ` · ${project.progressPercent}%`
              : ''}
          </Lead>
        </div>
        <Actions>
          <Button as={Link} to={ROUTES.adminProjects} $variant="secondary">
            All projects
          </Button>
          {project.status === 'Failed' && (
            <Button type="button" disabled={busy} onClick={() => void onRetry()}>
              Retry job
            </Button>
          )}
          {!processing && (
            <Button
              type="button"
              $variant="secondary"
              disabled={busy}
              onClick={() => void onDelete()}
            >
              Delete
            </Button>
          )}
        </Actions>
      </Header>

      {error && <ErrorText>{error}</ErrorText>}

      <Grid>
        <Panel>
          <PanelHead>Details</PanelHead>
          <Body>
            <Row>
              <span>Mode</span>
              <strong>{project.mode}</strong>
            </Row>
            <Row>
              <span>Original file</span>
              <strong>{project.originalFilename}</strong>
            </Row>
            <Row>
              <span>Output name</span>
              <strong>{project.outputFilename}</strong>
            </Row>
            <Row>
              <span>Duration</span>
              <strong>{Math.round(project.durationSeconds)}s</strong>
            </Row>
            <Row>
              <span>Created</span>
              <strong>{new Date(project.createdAt).toLocaleString()}</strong>
            </Row>
            <Row>
              <span>Updated</span>
              <strong>{new Date(project.updatedAt).toLocaleString()}</strong>
            </Row>
            {project.outputUrl && (
              <Row>
                <span>Export</span>
                <strong>
                  <a href={project.outputUrl} target="_blank" rel="noreferrer">
                    Open output
                  </a>
                </strong>
              </Row>
            )}
            {project.errorMessage && <Err>{project.errorMessage}</Err>}
          </Body>
        </Panel>

        <div style={{ display: 'grid', gap: '0.85rem' }}>
          <Panel>
            <PanelHead>Owner</PanelHead>
            <Body>
              {owner ? (
                <>
                  <Row>
                    <span>Name</span>
                    <strong>
                      <Link to={ROUTES.adminUser(owner.id)}>{owner.name}</Link>
                    </strong>
                  </Row>
                  <Row>
                    <span>Email</span>
                    <strong>{owner.email}</strong>
                  </Row>
                  <Row>
                    <span>Plan</span>
                    <strong>{owner.planId}</strong>
                  </Row>
                </>
              ) : (
                <p style={{ margin: 0, fontSize: '0.84rem' }}>Unknown owner</p>
              )}
            </Body>
          </Panel>

          <Panel>
            <PanelHead>Latest job</PanelHead>
            <Body>
              {latestJob ? (
                <>
                  <Row>
                    <span>Status</span>
                    <strong>{latestJob.status}</strong>
                  </Row>
                  {latestJob.startedAt && (
                    <Row>
                      <span>Started</span>
                      <strong>
                        {new Date(latestJob.startedAt).toLocaleString()}
                      </strong>
                    </Row>
                  )}
                  {latestJob.finishedAt && (
                    <Row>
                      <span>Finished</span>
                      <strong>
                        {new Date(latestJob.finishedAt).toLocaleString()}
                      </strong>
                    </Row>
                  )}
                  {latestJob.errorMessage && <Err>{latestJob.errorMessage}</Err>}
                  {latestJob.steps.length > 0 && (
                    <Steps>
                      {latestJob.steps.map((step, i) => (
                        <li key={`${step.status}-${i}`}>
                          {step.status}
                          {step.note ? ` — ${step.note}` : ''}
                        </li>
                      ))}
                    </Steps>
                  )}
                </>
              ) : (
                <p style={{ margin: 0, fontSize: '0.84rem' }}>No job yet.</p>
              )}
            </Body>
          </Panel>
        </div>
      </Grid>
    </Page>
  )
}
