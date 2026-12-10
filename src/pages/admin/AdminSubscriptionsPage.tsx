import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminSubscriptionRow } from '@/api/adminApi'
import { ErrorText, Input, Skeleton } from '@/components/ui'
import { ROUTES } from '@/constants'
import type { BillingStatus } from '@/types/app'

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
  display: grid;
  gap: 0.35rem;
  margin-bottom: 0.45rem;
  padding: 0.4rem 0.45rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.5rem;
  background: ${({ theme }) => theme.colors.surface};

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 2fr 1fr auto;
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
  max-width: 14rem;

  strong {
    display: block;
    font-size: 0.72rem;
    font-weight: 650;
    color: ${({ theme }) => theme.colors.ink};
    overflow: hidden;
    text-overflow: ellipsis;
  }
`

const Email = styled.div`
  margin-top: 0.05rem;
  font-size: 0.62rem;
  color: ${({ theme }) => theme.colors.textMuted};
  overflow: hidden;
  text-overflow: ellipsis;
`

const Muted = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-variant-numeric: tabular-nums;
`

const Pill = styled.span<{ $tone?: 'ok' | 'warn' | 'muted' }>`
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
        : theme.colors.elevated};
  color: ${({ theme, $tone }) =>
    $tone === 'ok'
      ? theme.colors.primary
      : $tone === 'warn'
        ? theme.colors.error
        : theme.colors.textMuted};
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

export function AdminSubscriptionsPage() {
  const [items, setItems] = useState<AdminSubscriptionRow[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [q, setQ] = useState('')
  const [billingStatus, setBillingStatus] = useState<BillingStatus | ''>('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async (nextPage = page) => {
    setLoading(true)
    setError('')
    try {
      const data = await adminApi.listSubscriptions({
        page: nextPage,
        limit: 40,
        q: q || undefined,
        billingStatus: billingStatus || undefined,
      })
      setItems(data.items)
      setPage(data.pagination.page)
      setPages(data.pagination.pages)
      setTotal(data.pagination.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load.')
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
        <TitleBlock>
          <Title>Subscriptions</Title>
          <Lead>{total} accounts</Lead>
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
            placeholder="Name or email"
          />
        </Field>
        <Field>
          Status
          <Select
            value={billingStatus}
            onChange={(e) =>
              setBillingStatus(e.target.value as BillingStatus | '')
            }
          >
            <option value="">All</option>
            <option value="active">active</option>
            <option value="past_due">past_due</option>
            <option value="canceled">canceled</option>
            <option value="none">none</option>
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
              <th>User</th>
              <th>Plan</th>
              <th>Billing</th>
              <th>Price</th>
              <th>Tokens</th>
              <th>Usage</th>
              <th>Account</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 12 }, (_, i) => (
                  <tr key={i}>
                    <td colSpan={8}>
                      <Skeleton $h="0.85rem" />
                    </td>
                  </tr>
                ))
              : items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <NameCell>
                        <strong>{row.name}</strong>
                        <Email>{row.email}</Email>
                      </NameCell>
                    </td>
                    <td>{row.planId}</td>
                    <td>
                      <Pill
                        $tone={
                          row.billingStatus === 'active'
                            ? 'ok'
                            : row.billingStatus === 'past_due'
                              ? 'warn'
                              : 'muted'
                        }
                      >
                        {row.billingStatus}
                      </Pill>
                    </td>
                    <td>
                      <Muted>${row.monthlyPrice}</Muted>
                    </td>
                    <td>
                      <Muted>{row.remainingEdits}</Muted>
                    </td>
                    <td>
                      <Muted>
                        {row.projectsCompleted}/{row.projectsTotal}
                      </Muted>
                    </td>
                    <td>
                      <Pill $tone={row.isActive ? 'ok' : 'warn'}>
                        {row.isActive ? 'active' : 'off'}
                      </Pill>
                    </td>
                    <td>
                      <RowLink to={ROUTES.adminUser(row.id)}>Open</RowLink>
                    </td>
                  </tr>
                ))}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={8}>No subscriptions found.</td>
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
