import { useEffect, useState, type FormEvent } from 'react'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminActivityRow } from '@/api/adminApi'
import { ErrorText, Input, Skeleton } from '@/components/ui'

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
`

const Lead = styled.p`
  margin: 0.1rem 0 0;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.68rem;
`

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
`

const ChipBtn = styled.button<{ $primary?: boolean }>`
  appearance: none;
  border: 1px solid
    ${({ theme, $primary }) =>
      $primary ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $primary }) =>
    $primary ? theme.colors.primary : theme.colors.surface};
  color: ${({ theme, $primary }) => ($primary ? '#fff' : theme.colors.ink)};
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
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 0.45rem;
`

const CompactInput = styled(Input)`
  padding: 0.35rem 0.5rem;
  border-radius: 0.35rem;
  font-size: 0.72rem;
  min-width: 14rem;
  flex: 1;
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
    vertical-align: top;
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

const Muted = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.62rem;
`

const Pager = styled.div`
  display: flex;
  gap: 0.35rem;
  align-items: center;
  margin-top: 0.45rem;
  font-size: 0.68rem;
  color: ${({ theme }) => theme.colors.textMuted};
`

export function AdminReportsPage() {
  const [items, setItems] = useState<AdminActivityRow[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [q, setQ] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async (nextPage = page) => {
    setLoading(true)
    setError('')
    try {
      const data = await adminApi.listActivity({
        page: nextPage,
        limit: 40,
        q: q || undefined,
      })
      setItems(data.items)
      setPage(data.pagination.page)
      setPages(data.pagination.pages)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load activity.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Page>
      <Header>
        <div>
          <Title>Reports</Title>
          <Lead>Activity log & CSV exports</Lead>
        </div>
        <Actions>
          <ChipBtn type="button" onClick={() => void adminApi.exportUsersCsv()}>
            Users
          </ChipBtn>
          <ChipBtn type="button" onClick={() => void adminApi.exportUsageCsv()}>
            Usage
          </ChipBtn>
          <ChipBtn
            type="button"
            onClick={() => void adminApi.exportRevenueCsv()}
          >
            Revenue
          </ChipBtn>
          <ChipBtn
            type="button"
            onClick={() => void adminApi.exportActivityCsv()}
          >
            Activity
          </ChipBtn>
        </Actions>
      </Header>
      {error && <ErrorText>{error}</ErrorText>}
      <Filters
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          void load(1)
        }}
      >
        <CompactInput
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search action, email, summary"
        />
        <ChipBtn type="submit" $primary disabled={loading}>
          Search
        </ChipBtn>
      </Filters>
      <TableWrap>
        <Table>
          <thead>
            <tr>
              <th>When</th>
              <th>Admin</th>
              <th>Action</th>
              <th>Summary</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 10 }, (_, i) => (
                  <tr key={i}>
                    <td colSpan={4}>
                      <Skeleton $h="0.8rem" />
                    </td>
                  </tr>
                ))
              : items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <Muted>{new Date(row.createdAt).toLocaleString()}</Muted>
                    </td>
                    <td>{row.actorEmail || row.actorId}</td>
                    <td>{row.action}</td>
                    <td>
                      {row.summary}
                      {row.targetType ? (
                        <div>
                          <Muted>
                            {row.targetType}:{row.targetId}
                          </Muted>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={4}>No activity yet.</td>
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
