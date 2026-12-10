import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminTicket } from '@/api/adminApi'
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

const Layout = styled.div`
  display: grid;
  gap: 0.4rem;
  align-items: start;
  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: 1fr 1.1fr;
  }
`

const Col = styled.div`
  display: grid;
  gap: 0.4rem;
  align-content: start;
`

const Panel = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.5rem;
  background: ${({ theme }) => theme.colors.surface};
  overflow: hidden;
  height: fit-content;
`

const PanelHead = styled.div`
  padding: 0.3rem 0.45rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.elevated};
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`

const Body = styled.div`
  padding: 0.45rem;
`

const Field = styled.label`
  display: grid;
  gap: 0.15rem;
  margin-bottom: 0.35rem;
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

const TextArea = styled.textarea`
  padding: 0.35rem 0.5rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.35rem;
  min-height: 3.8rem;
  font: inherit;
  font-size: 0.72rem;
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

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
`

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.7rem;
  th,
  td {
    text-align: left;
    padding: 0.32rem 0.45rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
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
  font-size: 0.62rem;
`

const Pill = styled.span<{ $tone?: 'ok' | 'warn' | 'muted' | 'live' }>`
  display: inline-block;
  padding: 0.06rem 0.32rem;
  border-radius: 999px;
  font-size: 0.54rem;
  font-weight: 700;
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

const Msg = styled.div<{ $staff?: boolean }>`
  padding: 0.4rem 0.5rem;
  border-radius: 0.4rem;
  margin-bottom: 0.3rem;
  background: ${({ theme, $staff }) =>
    $staff ? theme.colors.primarySoft : theme.colors.elevated};
  font-size: 0.72rem;
  strong {
    display: block;
    font-size: 0.62rem;
    margin-bottom: 0.1rem;
  }
`

function statusTone(status: string) {
  if (status === 'resolved' || status === 'closed') return 'ok' as const
  if (status === 'open') return 'live' as const
  return 'muted' as const
}

export function AdminSupportPage() {
  const { id } = useParams()
  const [items, setItems] = useState<AdminTicket[]>([])
  const [ticket, setTicket] = useState<AdminTicket | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)

  const loadList = async () => {
    setLoading(true)
    try {
      const data = await adminApi.listTickets({ page: 1, limit: 50 })
      setItems(data.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets.')
    } finally {
      setLoading(false)
    }
  }

  const loadTicket = async (ticketId: string) => {
    try {
      const data = await adminApi.getTicket(ticketId)
      setTicket(data.ticket)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ticket not found.')
    }
  }

  useEffect(() => {
    void loadList()
  }, [])

  useEffect(() => {
    if (id) void loadTicket(id)
    else setTicket(null)
  }, [id])

  const onCreate = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = await adminApi.createTicket({ userId, subject, body })
      setUserId('')
      setSubject('')
      setBody('')
      await loadList()
      setTicket(data.ticket)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed.')
    } finally {
      setBusy(false)
    }
  }

  const onReply = async (e: FormEvent) => {
    e.preventDefault()
    if (!ticket) return
    setBusy(true)
    try {
      const data = await adminApi.replyTicket(ticket.id, {
        body: reply,
        status: 'in_progress',
      })
      setReply('')
      setTicket(data.ticket)
      await loadList()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reply failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page>
      <Header>
        <Title>Support</Title>
        <Lead>Tickets and replies</Lead>
      </Header>
      {error && <ErrorText>{error}</ErrorText>}
      <Layout>
        <Col>
          <Panel>
            <PanelHead>Open ticket</PanelHead>
            <Body>
              <form onSubmit={(e) => void onCreate(e)}>
                <Field>
                  User id
                  <CompactInput
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    required
                  />
                </Field>
                <Field>
                  Subject
                  <CompactInput
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </Field>
                <Field>
                  Message
                  <TextArea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    required
                  />
                </Field>
                <ChipBtn type="submit" $primary disabled={busy}>
                  Create
                </ChipBtn>
              </form>
            </Body>
          </Panel>

          <Panel>
            <PanelHead>Inbox</PanelHead>
            {loading ? (
              <div style={{ padding: '0.45rem' }}>
                <Skeleton $h="5rem" />
              </div>
            ) : items.length === 0 ? (
              <Body>
                <Muted>No tickets yet.</Muted>
              </Body>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>User</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <RowLink to={ROUTES.adminTicket(t.id)}>
                          {t.subject}
                        </RowLink>
                      </td>
                      <td>
                        <Muted>{t.userName || t.userId}</Muted>
                      </td>
                      <td>
                        <Pill $tone={statusTone(t.status)}>{t.status}</Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>
        </Col>

        <Panel>
          <PanelHead>Conversation</PanelHead>
          <Body>
            {!ticket ? (
              <Muted>Select a ticket to view and reply.</Muted>
            ) : (
              <>
                <div style={{ marginBottom: '0.45rem' }}>
                  <strong style={{ fontSize: '0.8rem' }}>{ticket.subject}</strong>
                  <div>
                    <Muted>
                      {ticket.userName} · {ticket.userEmail} · {ticket.status}
                    </Muted>
                  </div>
                </div>
                {ticket.messages.map((m) => (
                  <Msg key={m.id || m.createdAt} $staff={m.isStaff}>
                    <strong>{m.authorName || 'User'}</strong>
                    <div>{m.body}</div>
                  </Msg>
                ))}
                <form
                  onSubmit={(e) => void onReply(e)}
                  style={{ marginTop: '0.35rem' }}
                >
                  <Field>
                    Reply
                    <TextArea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      required
                    />
                  </Field>
                  <Actions>
                    <ChipBtn type="submit" $primary disabled={busy}>
                      Send
                    </ChipBtn>
                    <ChipBtn
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void adminApi
                          .updateTicket(ticket.id, { status: 'resolved' })
                          .then((d) => setTicket(d.ticket))
                      }
                    >
                      Resolve
                    </ChipBtn>
                    <ChipBtn
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void adminApi
                          .updateTicket(ticket.id, { status: 'closed' })
                          .then((d) => setTicket(d.ticket))
                      }
                    >
                      Close
                    </ChipBtn>
                  </Actions>
                </form>
              </>
            )}
          </Body>
        </Panel>
      </Layout>
    </Page>
  )
}
