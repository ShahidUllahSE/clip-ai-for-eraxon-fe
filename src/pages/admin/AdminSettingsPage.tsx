import { useEffect, useState, type FormEvent } from 'react'
import styled, { keyframes } from 'styled-components'
import { adminApi, type AdminSettings } from '@/api/adminApi'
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

const Card = styled.form`
  max-width: 36rem;
  display: grid;
  gap: 0.4rem;
  padding: 0.55rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.5rem;
  background: ${({ theme }) => theme.colors.surface};
`

const Grid = styled.div`
  display: grid;
  gap: 0.4rem;
  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: 1fr 1fr;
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

const CheckGrid = styled.div`
  display: grid;
  gap: 0.28rem;
  padding-top: 0.15rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`

const Check = styled.label`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
`

const ChipBtn = styled.button`
  appearance: none;
  justify-self: start;
  border: 1px solid ${({ theme }) => theme.colors.primary};
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
  border-radius: 0.35rem;
  padding: 0.28rem 0.65rem;
  font: inherit;
  font-size: 0.68rem;
  font-weight: 650;
  cursor: pointer;
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`

const Ok = styled.p`
  margin: 0 0 0.4rem;
  color: ${({ theme }) => theme.colors.success};
  font-size: 0.72rem;
  font-weight: 600;
`

const ErrorWrap = styled.div`
  margin-bottom: 0.4rem;
`

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettings | null>(null)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    adminApi
      .getSettings()
      .then((data) => setSettings(data.settings))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load settings.')
      })
  }, [])

  const onSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!settings) return
    setBusy(true)
    setError('')
    setMsg('')
    try {
      const data = await adminApi.updateSettings(settings)
      setSettings(data.settings)
      setMsg('Settings saved.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.')
    } finally {
      setBusy(false)
    }
  }

  if (!settings && !error) {
    return (
      <Page>
        <Header>
          <Title>Settings</Title>
        </Header>
        <Skeleton $h="12rem" $r="0.5rem" />
      </Page>
    )
  }

  if (!settings) {
    return (
      <Page>
        <Header>
          <Title>Settings</Title>
        </Header>
        <ErrorText>{error}</ErrorText>
      </Page>
    )
  }

  return (
    <Page>
      <Header>
        <Title>Settings</Title>
        <Lead>App preferences & feature flags</Lead>
      </Header>
      {error && (
        <ErrorWrap>
          <ErrorText>{error}</ErrorText>
        </ErrorWrap>
      )}
      {msg && <Ok>{msg}</Ok>}
      <Card onSubmit={(e) => void onSave(e)}>
        <Grid>
          <Field>
            App name
            <CompactInput
              value={settings.appName}
              onChange={(e) =>
                setSettings({ ...settings, appName: e.target.value })
              }
            />
          </Field>
          <Field>
            Support email
            <CompactInput
              type="email"
              value={settings.supportEmail}
              onChange={(e) =>
                setSettings({ ...settings, supportEmail: e.target.value })
              }
            />
          </Field>
          <Field style={{ gridColumn: '1 / -1' }}>
            Announcement banner
            <CompactInput
              value={settings.announcementBanner}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  announcementBanner: e.target.value,
                })
              }
              placeholder="Optional site-wide banner"
            />
          </Field>
          <Field>
            Default plan slug
            <CompactInput
              value={settings.defaultPlanSlug}
              onChange={(e) =>
                setSettings({ ...settings, defaultPlanSlug: e.target.value })
              }
            />
          </Field>
          <Field>
            Max upload (MB)
            <CompactInput
              type="number"
              min={1}
              value={settings.maxUploadMb}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  maxUploadMb: Number(e.target.value),
                })
              }
            />
          </Field>
          <Field>
            Max duration (sec)
            <CompactInput
              type="number"
              min={30}
              value={settings.maxDurationSeconds}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  maxDurationSeconds: Number(e.target.value),
                })
              }
            />
          </Field>
        </Grid>

        <CheckGrid>
          <Check>
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) =>
                setSettings({ ...settings, maintenanceMode: e.target.checked })
              }
            />
            Maintenance mode
          </Check>
          <Check>
            <input
              type="checkbox"
              checked={settings.allowSignups}
              onChange={(e) =>
                setSettings({ ...settings, allowSignups: e.target.checked })
              }
            />
            Allow new signups
          </Check>
          <Check>
            <input
              type="checkbox"
              checked={settings.featureFlags.captions}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  featureFlags: {
                    ...settings.featureFlags,
                    captions: e.target.checked,
                  },
                })
              }
            />
            Captions
          </Check>
          <Check>
            <input
              type="checkbox"
              checked={settings.featureFlags.aiCombine}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  featureFlags: {
                    ...settings.featureFlags,
                    aiCombine: e.target.checked,
                  },
                })
              }
            />
            AI Combine
          </Check>
          <Check>
            <input
              type="checkbox"
              checked={settings.featureFlags.retakeRemoval}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  featureFlags: {
                    ...settings.featureFlags,
                    retakeRemoval: e.target.checked,
                  },
                })
              }
            />
            Retake removal
          </Check>
          <Check>
            <input
              type="checkbox"
              checked={settings.featureFlags.randomZoom}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  featureFlags: {
                    ...settings.featureFlags,
                    randomZoom: e.target.checked,
                  },
                })
              }
            />
            Random zoom
          </Check>
        </CheckGrid>

        <ChipBtn type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save settings'}
        </ChipBtn>
      </Card>
    </Page>
  )
}
