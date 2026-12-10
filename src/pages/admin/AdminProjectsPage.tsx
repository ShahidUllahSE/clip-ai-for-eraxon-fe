import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminProjectRow } from '@/api/adminApi'
import { ErrorText, Input, Skeleton } from '@/components/ui'
import { EDITING_MODES, ROUTES } from '@/constants'
import type { EditingModeId, ProjectStatus } from '@/types/app'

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

const TitleBlock = styled.div`
  min-width: 0;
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

const ChipBtn = styled.button<{ $primary?: boolean; $danger?: boolean }>`
  appearance: none;
  border: 1px solid
    ${({ theme, $primary, $danger }) =>
      $danger
        ? 'rgba(255, 122, 61, 0.35)'
        : $primary
          ? theme.colors.primary
          : theme.colors.border};
  background: ${({ theme, $primary, $danger }) =>
    $danger
      ? 'rgba(255, 122, 61, 0.06)'
      : $primary
        ? theme.colors.primary
        : theme.colors.surface};
  color: ${({ theme, $primary, $danger }) =>
    $danger ? theme.colors.error : $primary ? '#fff' : theme.colors.ink};
  border-radius: 0.35rem;
  padding: 0.22rem 0.5rem;
  font: inherit;
  font-size: 0.66rem;
  font-weight: 650;
  cursor: pointer;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`

const Filters = styled.form`
  display: grid;
  gap: 0.35rem;
  margin-bottom: 0.45rem;
  padding: 0.4rem 0.45rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.5rem;
  background: ${({ theme }) => theme.colors.surface};

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 2fr 1fr 1fr auto;
    align-items: end;
  }
`

const Field = styled.label`
  display: grid;
  gap: 0.15rem;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`

const CompactInput = styled(Input)`
  padding: 0.35rem 0.5rem;
  border-radius: 0.35rem;
  font-size: 0.72rem;
`

const Select = styled.select`
  padding: 0.35rem 0.5rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.35rem;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 0.72rem;
`

const TableWrap = styled.div`
  overflow-x: auto;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.5rem;
  background: ${({ theme }) => theme.colors.surface};
`

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.7rem;

  th,
  td {
    text-align: left;
    padding: 0.32rem 0.5rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    vertical-align: middle;
    white-space: nowrap;
  }

  th {
    font-size: 0.56rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.textMuted};
    background: ${({ theme }) => theme.colors.elevated};
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  tbody tr:hover td {
    background: ${({ theme }) => theme.colors.elevated};
  }
`

const NameCell = styled.div`
  min-width: 0;
  max-width: 16rem;

  strong {
    display: block;
    font-size: 0.72rem;
    font-weight: 650;
    color: ${({ theme }) => theme.colors.ink};
    overflow: hidden;
    text-overflow: ellipsis;
  }
`

const Sub = styled.div`
  margin-top: 0.05rem;
  font-size: 0.62rem;
  color: ${({ theme }) => theme.colors.textMuted};
  overflow: hidden;
  text-overflow: ellipsis;
`

const Muted = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
`

const Pill = styled.span<{ $tone?: 'ok' | 'warn' | 'muted' | 'live' }>`
  display: inline-block;
  padding: 0.06rem 0.32rem;
  border-radius: 999px;
  font-size: 0.54rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  background: ${({ theme, $tone }) =>
    $tone === 'ok'
      ? theme.colors.primarySoft
      : $tone === 'warn'
        ? 'rgba(255, 122, 61, 0.1)'
        : $tone === 'live'
          ? 'rgba(245, 165, 36, 0.16)'
          : theme.colors.elevated};
  color: ${({ theme, $tone }) =>
    $tone === 'ok'
      ? theme.colors.primary
      : $tone === 'warn'
        ? theme.colors.error
        : $tone === 'live'
          ? '#a16207'
          : theme.colors.textMuted};
`

const RowActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  justify-content: flex-end;
`

const RowLink = styled(Link)`
  font-size: 0.64rem;
  font-weight: 650;
  color: ${({ theme }) => theme.colors.primary};

  &:hover {
    text-decoration: underline;
  }
`

const Pager = styled.div`
  display: flex;
  gap: 0.35rem;
  align-items: center;
  margin-top: 0.45rem;
  font-size: 0.68rem;
  color: ${({ theme }) => theme.colors.textMuted};
`

const ErrorWrap = styled.div`
  margin-bottom: 0.4rem;
`

const STATUSES: ProjectStatus[] = [
  'Uploaded',
  'Queued',
  'Analyzing',
  'Preparing edit',
  'Rendering',
  'Completed',
  'Failed',
]

function statusTone(status: ProjectStatus) {
  if (status === 'Completed') return 'ok' as const
  if (status === 'Failed') return 'warn' as const
  if (['Queued', 'Analyzing', 'Preparing edit', 'Rendering'].includes(status)) {
    return 'live' as const
  }
  return 'muted' as const
}

function canDelete(status: ProjectStatus) {
  return !['Queued', 'Analyzing', 'Preparing edit', 'Rendering'].includes(
    status,
  )
}

export function AdminProjectsPage() {
  const [searchParams] = useSearchParams()
  const userIdFilter = searchParams.get('userId') || ''
  const [items, setItems] = useState<AdminProjectRow[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<ProjectStatus | ''>('')
  const [mode, setMode] = useState<EditingModeId | ''>('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState('')

  const load = async (nextPage = page) => {
    setLoading(true)
    setError('')
    try {
      const data = await adminApi.listProjects({
        page: nextPage,
        limit: 40,
        q: q || undefined,
        status: status || undefined,
        mode: mode || undefined,
        userId: userIdFilter || undefined,
      })
      setItems(data.items)
      setPage(data.pagination.page)
      setPages(data.pagination.pages)
      setTotal(data.pagination.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userIdFilter])

  const onRetry = async (id: string) => {
    setBusyId(id)
    setError('')
    try {
      await adminApi.retryProject(id)
      await load(page)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Retry failed.')
    } finally {
      setBusyId('')
    }
  }

  const onDelete = async (id: string) => {
    if (!confirm('Delete this project permanently?')) return
    setBusyId(id)
    setError('')
    try {
      await adminApi.deleteProject(id)
      await load(page)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.')
    } finally {
      setBusyId('')
    }
  }

  return (
    <Page>
      <Header>
        <TitleBlock>
          <Title>Projects</Title>
          <Lead>
            {total} projects
            {userIdFilter ? ' · filtered by user' : ''}
          </Lead>
        </TitleBlock>
      </Header>

      {error && (
        <ErrorWrap>
          <ErrorText>{error}</ErrorText>
        </ErrorWrap>
      )}

      <Filters
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          void load(1)
        }}
      >
        <Field>
          Search
          <CompactInput
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Title or filename"
          />
        </Field>
        <Field>
          Status
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus | '')}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field>
          Mode
          <Select
            value={mode}
            onChange={(e) => setMode(e.target.value as EditingModeId | '')}
          >
            <option value="">All modes</option>
            {EDITING_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        </Field>
        <ChipBtn type="submit" $primary disabled={loading}>
          {loading ? '…' : 'Filter'}
        </ChipBtn>
      </Filters>

      <TableWrap>
        <Table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Owner</th>
              <th>Mode</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 12 }, (_, i) => (
                  <tr key={`sk-${i}`}>
                    <td colSpan={6}>
                      <Skeleton $h="0.85rem" />
                    </td>
                  </tr>
                ))
              : items.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <NameCell>
                        <strong>
                          {project.generatedTitle || project.title}
                        </strong>
                        <Sub>{project.originalFilename}</Sub>
                      </NameCell>
                    </td>
                    <td>
                      <RowLink to={ROUTES.adminUser(project.userId)}>
                        {project.userName}
                      </RowLink>
                      <Sub>{project.userEmail}</Sub>
                    </td>
                    <td>
                      <Muted>{project.mode}</Muted>
                    </td>
                    <td>
                      <Pill $tone={statusTone(project.status)}>
                        {project.status}
                      </Pill>
                    </td>
                    <td>
                      <Muted>
                        {new Date(project.createdAt).toLocaleDateString()}
                      </Muted>
                    </td>
                    <td>
                      <RowActions>
                        <RowLink to={ROUTES.adminProject(project.id)}>
                          Open
                        </RowLink>
                        {project.status === 'Failed' && (
                          <ChipBtn
                            type="button"
                            disabled={busyId === project.id}
                            onClick={() => void onRetry(project.id)}
                          >
                            Retry
                          </ChipBtn>
                        )}
                        {canDelete(project.status) && (
                          <ChipBtn
                            type="button"
                            $danger
                            disabled={busyId === project.id}
                            onClick={() => void onDelete(project.id)}
                          >
                            Delete
                          </ChipBtn>
                        )}
                      </RowActions>
                    </td>
                  </tr>
                ))}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={6}>No projects found.</td>
              </tr>
            )}
          </tbody>
        </Table>
      </TableWrap>

      <Pager>
        <ChipBtn
          type="button"
          disabled={page <= 1 || loading}
          onClick={() => void load(page - 1)}
        >
          Prev
        </ChipBtn>
        <span>
          {page} / {pages}
        </span>
        <ChipBtn
          type="button"
          disabled={page >= pages || loading}
          onClick={() => void load(page + 1)}
        >
          Next
        </ChipBtn>
      </Pager>
    </Page>
  )
}
