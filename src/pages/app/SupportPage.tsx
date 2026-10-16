import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import styled from 'styled-components'
import { supportApi, type SupportTicket } from '@/api/supportApi'
import { Button, ErrorText, Input } from '@/components/ui'
import { ROUTES } from '@/constants'

const Page = styled.div`
  max-width: 48rem;
`
const Title = styled.h1`
  margin: 0 0 0.35rem;
  font-size: clamp(1.35rem, 2.5vw, 1.7rem);
  letter-spacing: -0.03em;
`
const Lead = styled.p`
  margin: 0 0 1rem;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.88rem;
`
const Grid = styled.div`
  display: grid;
  gap: 0.85rem;
  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
`
const Card = styled.div`
  padding: 0.9rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 1rem;
  background: ${({ theme }) => theme.colors.surface};
`
const Field = styled.label`
  display: grid;
  gap: 0.3rem;
  margin-bottom: 0.55rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};
`
const TextArea = styled.textarea`
  padding: 0.65rem 0.75rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.65rem;
  font: inherit;
  min-height: 5.5rem;
`
const Row = styled(Link)`
  display: block;
  padding: 0.65rem 0.7rem;
  border-radius: 0.65rem;
  margin-bottom: 0.35rem;
  color: ${({ theme }) => theme.colors.ink};
  &:hover {
    background: ${({ theme }) => theme.colors.elevated};
  }
`
const Msg = styled.div<{ $staff?: boolean }>`
  padding: 0.65rem 0.75rem;
  border-radius: 0.7rem;
  margin-bottom: 0.4rem;
  background: ${({ theme, $staff }) =>
    $staff ? theme.colors.primarySoft : theme.colors.elevated};
  font-size: 0.84rem;
`

export function SupportPage() {
  const { id } = useParams()
  const [items, setItems] = useState<SupportTicket[]>([])
  const [ticket, setTicket] = useState<SupportTicket | null>(null)
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [reply, setReply] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    try {
      setItems(await supportApi.list())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets.')
    }
  }

  useEffect(() => {
    void load()
  }, [])

  useEffect(() => {
    if (!id) {
      setTicket(null)
      return
    }
    supportApi
      .get(id)
      .then(setTicket)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Ticket not found.')
      })
  }, [id])

  const onCreate = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const created = await supportApi.create({ subject, body })
      setSubject('')
      setBody('')
      await load()
      setTicket(created)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create ticket.')
    } finally {
      setBusy(false)
    }
  }

  const onReply = async (e: FormEvent) => {
    e.preventDefault()
    if (!ticket) return
    setBusy(true)
    setError('')
    try {
      const next = await supportApi.reply(ticket.id, reply)
      setReply('')
      setTicket(next)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reply failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page>
      <Title>Support</Title>
      <Lead>Open a ticket and chat with the ClipAI team.</Lead>
      {error && <ErrorText>{error}</ErrorText>}
      <Grid>
        <div style={{ display: 'grid', gap: '0.85rem' }}>
          <Card>
            <h2 style={{ margin: '0 0 0.7rem', fontSize: '0.95rem' }}>
              New ticket
            </h2>
            <form onSubmit={(e) => void onCreate(e)}>
              <Field>
                Subject
                <Input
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
              <Button type="submit" disabled={busy}>
                Submit ticket
              </Button>
            </form>
          </Card>
          <Card>
            <h2 style={{ margin: '0 0 0.7rem', fontSize: '0.95rem' }}>
              Your tickets
            </h2>
            {items.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem' }}>No tickets yet.</p>
            ) : (
              items.map((t) => (
                <Row key={t.id} to={ROUTES.supportTicket(t.id)}>
                  <strong>{t.subject}</strong>
                  <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                    {t.status} · {new Date(t.updatedAt).toLocaleString()}
                  </div>
                </Row>
              ))
            )}
          </Card>
        </div>
        <Card>
          {!ticket ? (
            <p style={{ margin: 0, fontSize: '0.84rem' }}>
              Select a ticket to read replies.
            </p>
          ) : (
            <>
              <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.05rem' }}>
                {ticket.subject}
              </h2>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.78rem', opacity: 0.7 }}>
                Status: {ticket.status}
              </p>
              {ticket.messages.map((m) => (
                <Msg key={m.id || m.createdAt} $staff={m.isStaff}>
                  <strong>{m.isStaff ? 'ClipAI Support' : 'You'}</strong>
                  <div>{m.body}</div>
                </Msg>
              ))}
              {ticket.status !== 'closed' && (
                <form onSubmit={(e) => void onReply(e)} style={{ marginTop: '0.75rem' }}>
                  <Field>
                    Reply
                    <TextArea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      required
                    />
                  </Field>
                  <Button type="submit" disabled={busy}>
                    Send reply
                  </Button>
                </form>
              )}
            </>
          )}
        </Card>
      </Grid>
    </Page>
  )
}
