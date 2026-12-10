import { useEffect, useState, type FormEvent } from 'react'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminEmailTemplate } from '@/api/adminApi'
import { ErrorText, Input, Skeleton } from '@/components/ui'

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
  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: minmax(16rem, 0.95fr) 1.15fr;
  }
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

const Form = styled.form`
  display: grid;
  gap: 0.35rem;
  padding: 0.45rem;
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

const TextArea = styled.textarea`
  padding: 0.35rem 0.5rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.35rem;
  min-height: 6rem;
  font: inherit;
  font-size: 0.72rem;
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
    padding: 0.32rem 0.5rem;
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

const Muted = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.62rem;
`

export function AdminTemplatesPage() {
  const [templates, setTemplates] = useState<AdminEmailTemplate[]>([])
  const [editId, setEditId] = useState('')
  const [slug, setSlug] = useState('')
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const data = await adminApi.listTemplates()
      setTemplates(data.templates)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const reset = () => {
    setEditId('')
    setSlug('')
    setName('')
    setSubject('')
    setBody('')
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (editId) {
        await adminApi.updateTemplate(editId, { name, subject, body })
      } else {
        await adminApi.createTemplate({ slug, name, subject, body })
      }
      reset()
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page>
      <Header>
        <Title>Email templates</Title>
        <Lead>Transactional copy</Lead>
      </Header>
      {error && <ErrorText>{error}</ErrorText>}
      <Layout>
        <Panel>
          <PanelHead>{editId ? 'Edit template' : 'New template'}</PanelHead>
          <Form onSubmit={(e) => void onSubmit(e)}>
            {!editId && (
              <Field>
                Slug
                <CompactInput
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  required
                />
              </Field>
            )}
            <Field>
              Name
              <CompactInput
                value={name}
                onChange={(e) => setName(e.target.value)}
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
              Body
              <TextArea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
            </Field>
            <Actions>
              <ChipBtn type="submit" $primary disabled={busy}>
                {editId ? 'Update' : 'Create'}
              </ChipBtn>
              {editId && (
                <ChipBtn type="button" onClick={reset}>
                  Cancel
                </ChipBtn>
              )}
            </Actions>
          </Form>
        </Panel>

        <Panel>
          <PanelHead>Templates</PanelHead>
          {loading ? (
            <div style={{ padding: '0.45rem' }}>
              <Skeleton $h="6rem" />
            </div>
          ) : (
            <Table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Subject</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {templates.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong style={{ fontSize: '0.72rem' }}>{t.name}</strong>
                    </td>
                    <td>
                      <Muted>{t.slug}</Muted>
                    </td>
                    <td>
                      <Muted>{t.subject}</Muted>
                    </td>
                    <td>
                      <Actions>
                        <ChipBtn
                          type="button"
                          onClick={() => {
                            setEditId(t.id)
                            setSlug(t.slug)
                            setName(t.name)
                            setSubject(t.subject)
                            setBody(t.body)
                          }}
                        >
                          Edit
                        </ChipBtn>
                        <ChipBtn
                          type="button"
                          $danger
                          onClick={() =>
                            void adminApi
                              .deleteTemplate(t.id)
                              .then(load)
                              .catch((err: unknown) => {
                                setError(
                                  err instanceof Error
                                    ? err.message
                                    : 'Delete failed.',
                                )
                              })
                          }
                        >
                          Del
                        </ChipBtn>
                      </Actions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Panel>
      </Layout>
    </Page>
  )
}
