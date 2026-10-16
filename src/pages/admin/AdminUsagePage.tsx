import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminUsageRow } from '@/api/adminApi'
import { ErrorText, Input, Skeleton } from '@/components/ui'
import { ROUTES } from '@/constants'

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

const Kpis = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.3rem;
  margin-bottom: 0.45rem;
`

const Kpi = styled.div`
  padding: 0.38rem 0.45rem;
  border-radius: 0.45rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  span {
    display: block;
    font-size: 0.55rem;
    font-weight: 700;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.textMuted};
  }
  strong {
    display: block;
    margin-top: 0.12rem;
    font-size: 0.95rem;
    font-weight: 800;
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
    grid-template-columns: 1fr 1fr auto;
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

const RowLink = styled(Link)`
  font-size: 0.68rem;
  font-weight: 650;
  color: ${({ theme }) => theme.colors.primary};
`

const Muted = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
`

const Pager = styled.div`
  display: flex;
  gap: 0.35rem;
  align-items: center;
  margin-top: 0.45rem;
  font-size: 0.68rem;
  color: ${({ theme }) => theme.colors.textMuted};
`

export function AdminUsagePage() {
  const [items, setItems] = useState<AdminUsageRow[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [userId, setUserId] = useState('')
  const [reason, setReason] = useState('')
  const [tokensUsed, setTokensUsed] = useState(0)
  const [tokensAdded, setTokensAdded] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async (nextPage = page) => {
    setLoading(true)
    setError('')
    try {
      const data = await adminApi.listUsage({
        page: nextPage,
        limit: 40,
        userId: userId || undefined,
        reason: reason || undefined,
      })
      setItems(data.items)
      setPage(data.pagination.page)
      setPages(data.pagination.pages)
      setTokensUsed(data.totals.tokensUsed)
      setTokensAdded(data.totals.tokensAdded)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load usage.')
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
          <Title>AI usage</Title>
          <Lead>Token ledger</Lead>
        </div>
        <ChipBtn type="button" onClick={() => void adminApi.exportUsageCsv()}>
          Export CSV
        </ChipBtn>
      </Header>
      {error && <ErrorText>{error}</ErrorText>}
      <Kpis>
        <Kpi>
          <span>Tokens used</span>
          <strong>{tokensUsed.toLocaleString()}</strong>
        </Kpi>
        <Kpi>
          <span>Added / reset</span>
          <strong>{tokensAdded.toLocaleString()}</strong>
        </Kpi>
      </Kpis>
      <Filters
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          void load(1)
        }}
      >
        <Field>
          User id
          <CompactInput
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Optional"
          />
        </Field>
        <Field>
          Reason
          <Select value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="">All</option>
            <option value="consume">consume</option>
            <option value="admin_add">admin_add</option>
            <option value="admin_deduct">admin_deduct</option>
            <option value="admin_reset">admin_reset</option>
            <option value="plan_change">plan_change</option>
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
              <th>When</th>
              <th>User</th>
              <th>Reason</th>
              <th>Delta</th>
              <th>Balance</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 10 }, (_, i) => (
                  <tr key={i}>
                    <td colSpan={6}>
                      <Skeleton $h="0.8rem" />
                    </td>
                  </tr>
                ))
              : items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <Muted>{new Date(row.createdAt).toLocaleString()}</Muted>
                    </td>
                    <td>
                      <RowLink to={ROUTES.adminUser(row.userId)}>
                        {row.userName}
                      </RowLink>
                    </td>
                    <td>{row.reason}</td>
                    <td>{row.delta > 0 ? `+${row.delta}` : row.delta}</td>
                    <td>
                      <Muted>{row.balanceAfter}</Muted>
                    </td>
                    <td>
                      <Muted>{row.note || '—'}</Muted>
                    </td>
                  </tr>
                ))}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={6}>No usage events yet.</td>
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
