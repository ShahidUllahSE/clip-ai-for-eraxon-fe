import { useEffect, useState, type FormEvent } from 'react'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminPlan } from '@/api/adminApi'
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
    grid-template-columns: minmax(16rem, 0.9fr) 1.2fr;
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
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.ink};
  font: inherit;
  font-size: 0.72rem;
  min-height: 3.5rem;
`

const Select = styled.select`
  padding: 0.35rem 0.5rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.35rem;
  background: ${({ theme }) => theme.colors.background};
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

const Pill = styled.span<{ $tone?: 'ok' | 'warn' | 'muted' }>`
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
        : theme.colors.elevated};
  color: ${({ theme, $tone }) =>
    $tone === 'ok'
      ? theme.colors.primary
      : $tone === 'warn'
        ? theme.colors.error
        : theme.colors.textMuted};
`

const Muted = styled.span`
  color: ${({ theme }) => theme.colors.textMuted};
`

export function AdminPlansPage() {
  const [plans, setPlans] = useState<AdminPlan[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [editId, setEditId] = useState('')
  const [slug, setSlug] = useState('')
  const [name, setName] = useState('')
  const [price, setPrice] = useState(20)
  const [editQuota, setEditQuota] = useState(80)
  const [description, setDescription] = useState('')
  const [features, setFeatures] = useState('')
  const [isActive, setIsActive] = useState(true)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await adminApi.listPlans()
      setPlans(data.plans)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load plans.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const resetForm = () => {
    setEditId('')
    setSlug('')
    setName('')
    setPrice(20)
    setEditQuota(80)
    setDescription('')
    setFeatures('')
    setIsActive(true)
  }

  const startEdit = (plan: AdminPlan) => {
    setEditId(plan.id)
    setSlug(plan.slug)
    setName(plan.name)
    setPrice(plan.price)
    setEditQuota(plan.editQuota)
    setDescription(plan.description)
    setFeatures(plan.features.join('\n'))
    setIsActive(plan.isActive)
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const featureList = features
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean)
    try {
      if (editId) {
        await adminApi.updatePlan(editId, {
          name,
          price,
          editQuota,
          description,
          features: featureList,
          isActive,
        })
      } else {
        await adminApi.createPlan({
          slug,
          name,
          price,
          editQuota,
          description,
          features: featureList,
          isActive,
        })
      }
      resetForm()
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.')
    } finally {
      setBusy(false)
    }
  }

  const onDelete = async (id: string) => {
    if (!confirm('Delete this plan?')) return
    setBusy(true)
    try {
      await adminApi.deletePlan(id)
      if (editId === id) resetForm()
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page>
      <Header>
        <Title>Plans & pricing</Title>
        <Lead>Quotas, prices, and features</Lead>
      </Header>
      {error && <ErrorText>{error}</ErrorText>}
      <Layout>
        <Panel>
          <PanelHead>{editId ? 'Edit plan' : 'Create plan'}</PanelHead>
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
              Price / mo
              <CompactInput
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                required
              />
            </Field>
            <Field>
              Token quota
              <CompactInput
                type="number"
                min={0}
                value={editQuota}
                onChange={(e) => setEditQuota(Number(e.target.value))}
                required
              />
            </Field>
            <Field>
              Description
              <CompactInput
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <Field>
              Features (one per line)
              <TextArea
                value={features}
                onChange={(e) => setFeatures(e.target.value)}
              />
            </Field>
            <Field>
              Active
              <Select
                value={isActive ? 'true' : 'false'}
                onChange={(e) => setIsActive(e.target.value === 'true')}
              >
                <option value="true">yes</option>
                <option value="false">no</option>
              </Select>
            </Field>
            <Actions>
              <ChipBtn type="submit" $primary disabled={busy}>
                {busy ? '…' : editId ? 'Update' : 'Create'}
              </ChipBtn>
              {editId && (
                <ChipBtn type="button" onClick={resetForm}>
                  Cancel
                </ChipBtn>
              )}
            </Actions>
          </Form>
        </Panel>

        <Panel>
          <PanelHead>All plans</PanelHead>
          {loading ? (
            <div style={{ padding: '0.45rem' }}>
              <Skeleton $h="6rem" />
            </div>
          ) : (
            <Table>
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Price</th>
                  <th>Tokens</th>
                  <th>Users</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => (
                  <tr key={plan.id}>
                    <td>
                      <strong>{plan.name}</strong>
                      <div>
                        <Muted>{plan.slug}</Muted>
                      </div>
                    </td>
                    <td>${plan.price}</td>
                    <td>
                      <Muted>{plan.editQuota}</Muted>
                    </td>
                    <td>
                      <Muted>{plan.users ?? 0}</Muted>
                    </td>
                    <td>
                      <Pill $tone={plan.isActive ? 'ok' : 'warn'}>
                        {plan.isActive ? 'active' : 'off'}
                      </Pill>
                    </td>
                    <td>
                      <Actions>
                        <ChipBtn type="button" onClick={() => startEdit(plan)}>
                          Edit
                        </ChipBtn>
                        <ChipBtn
                          type="button"
                          $danger
                          disabled={busy}
                          onClick={() => void onDelete(plan.id)}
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
