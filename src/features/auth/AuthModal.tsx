import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import { Button } from '@/components/ui'
import { useAppSettings } from '@/context/AppSettingsContext'
import { useAuth } from '@/context/AuthContext'
import { APP_NAME, PLANS, ROUTES } from '@/constants'
import { PLAN_EDIT_QUOTA, type PlanId } from '@/types/app'
import { useAuthModal } from './AuthModalContext'

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`

const riseIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(0.75rem) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.space.lg};
  background: rgba(30, 27, 75, 0.55);
  backdrop-filter: blur(6px);
  animation: ${fadeIn} 0.2s ease both;
`

const Dialog = styled.div`
  position: relative;
  width: min(100%, 26rem);
  max-height: min(90svh, 40rem);
  overflow: auto;
  padding: ${({ theme }) => theme.space['2xl']};
  border-radius: ${({ theme }) => theme.radii.xl};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  animation: ${riseIn} 0.28s ${({ theme }) => theme.transitions.slow} both;
`

const Close = styled.button`
  position: absolute;
  top: ${({ theme }) => theme.space.md};
  right: ${({ theme }) => theme.space.md};
  width: 2.25rem;
  height: 2.25rem;
  display: grid;
  place-items: center;
  border: none;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.elevated};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primary};
  }
`

const Title = styled.h2`
  font-size: ${({ theme }) => theme.fontSizes['2xl']};
  margin-bottom: ${({ theme }) => theme.space.sm};
  padding-right: 2rem;
`

const Lead = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  margin-bottom: ${({ theme }) => theme.space.xl};
`

const Form = styled.form`
  display: grid;
`

const Field = styled.label`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  margin-bottom: ${({ theme }) => theme.space.md};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`

const Input = styled.input`
  width: 100%;
  padding: 0.85rem 1rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.ink};

  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.primaryMuted};
    border-color: ${({ theme }) => theme.colors.primary};
  }
`

const PasswordWrap = styled.div`
  position: relative;
`

const PasswordInput = styled(Input)`
  padding-right: 3rem;
`

const TogglePassword = styled.button`
  position: absolute;
  top: 50%;
  right: 0.35rem;
  transform: translateY(-50%);
  width: 2.4rem;
  height: 2.15rem;
  display: grid;
  place-items: center;
  border: none;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  cursor: pointer;

  svg {
    display: block;
  }

  &:hover {
    color: ${({ theme }) => theme.colors.ink};
    background: ${({ theme }) => theme.colors.elevated};
  }
`

const Submit = styled(Button)`
  width: 100%;
  margin-top: ${({ theme }) => theme.space.sm};
`

const Footer = styled.div`
  margin-top: ${({ theme }) => theme.space.lg};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.textMuted};
  text-align: center;
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
`

const Forgot = styled(Link)`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`

const ErrorMsg = styled.p`
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  margin-bottom: ${({ theme }) => theme.space.md};
`

const Switch = styled.button`
  border: none;
  background: none;
  padding: 0;
  color: ${({ theme }) => theme.colors.primary};
  font: inherit;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`

const PlanGrid = styled.div`
  display: grid;
  gap: 0.35rem;
  margin-bottom: ${({ theme }) => theme.space.md};
`

const PlanOption = styled.label<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.5rem 0.65rem;
  border-radius: 0.65rem;
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primarySoft : theme.colors.elevated};
  cursor: pointer;
  font-size: 0.78rem;

  strong {
    font-size: 0.82rem;
  }

  span {
    color: ${({ theme }) => theme.colors.textMuted};
    font-size: 0.72rem;
  }
`

export function AuthModal() {
  const { mode, isOpen, closeAuth, switchMode, intendedPlanId } = useAuthModal()
  const { login, register } = useAuth()
  const settings = useAppSettings()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [planId, setPlanId] = useState<PlanId>('basic')

  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAuth()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    setError('')
    setShowPassword(false)
    setPlanId(intendedPlanId ?? (settings.defaultPlanSlug as PlanId) ?? 'basic')

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, closeAuth, intendedPlanId, settings.defaultPlanSlug])

  if (!isOpen || !mode) return null

  const isLogin = mode === 'login'
  const signupsClosed = !isLogin && !settings.allowSignups

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (signupsClosed) {
      setError('New signups are temporarily closed.')
      return
    }
    setBusy(true)
    setError('')
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') ?? '')
    const password = String(data.get('password') ?? '')
    const name = String(data.get('name') ?? '')
    try {
      if (isLogin) {
        const next = await login(email, password)
        closeAuth()
        navigate(next.role === 'admin' ? ROUTES.admin : ROUTES.dashboard)
      } else {
        await register(name, email, password, planId)
        closeAuth()
        navigate(`${ROUTES.subscription}?plan=${planId}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Overlay
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeAuth()
      }}
    >
      <Dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <Close type="button" aria-label="Close" onClick={closeAuth}>
          ×
        </Close>
        <Title id="auth-modal-title">
          {isLogin ? `Sign in to ${APP_NAME}` : 'Create your account'}
        </Title>
        <Lead>
          {isLogin
            ? 'Access your projects, remaining edits, and exports.'
            : signupsClosed
              ? 'New signups are temporarily closed.'
              : 'Pick a plan, then pay securely with Stripe on the next screen.'}
        </Lead>
        {error && <ErrorMsg>{error}</ErrorMsg>}
        {signupsClosed ? (
          <Submit type="button" onClick={() => switchMode('login')}>
            Sign in instead
          </Submit>
        ) : (
          <Form onSubmit={(e) => void onSubmit(e)}>
            {!isLogin && (
              <Field>
                Name
                <Input type="text" name="name" placeholder="Your name" required />
              </Field>
            )}
            {!isLogin && (
              <Field>
                Plan
                <PlanGrid>
                  {PLANS.map((plan) => (
                    <PlanOption key={plan.id} $active={planId === plan.id}>
                      <div>
                        <strong>{plan.name}</strong>
                        <span>
                          {' '}
                          {plan.id === 'unlimited'
                            ? 'Unlimited tokens'
                            : `${PLAN_EDIT_QUOTA[plan.id]} tokens / mo`}
                        </span>
                      </div>
                      <input
                        type="radio"
                        name="planId"
                        checked={planId === plan.id}
                        onChange={() => setPlanId(plan.id)}
                      />
                    </PlanOption>
                  ))}
                </PlanGrid>
              </Field>
            )}
            <Field>
              Email
              <Input
                type="email"
                name="email"
                placeholder="you@email.com"
                required
                autoComplete="email"
              />
            </Field>
            <Field>
              Password
              <PasswordWrap>
                <PasswordInput
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="••••••••"
                  required
                  minLength={6}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                />
                <TogglePassword
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((open) => !open)}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M3 3l18 18M10.6 10.7a2.5 2.5 0 003.5 3.5M9.9 5.6A10.8 10.8 0 0112 5.4c5.2 0 9.2 3.4 10.6 6.6a11.7 11.7 0 01-4.2 5.1M6.6 6.7A11.6 11.6 0 001.4 12C2.8 15.2 6.8 18.6 12 18.6c1.4 0 2.7-.2 3.9-.7"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M2 12s3.6-6.6 10-6.6S22 12 22 12s-3.6 6.6-10 6.6S2 12 2 12z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                  )}
                </TogglePassword>
              </PasswordWrap>
            </Field>
            <Submit type="submit" disabled={busy}>
              {busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}
            </Submit>
          </Form>
        )}
        <Footer>
          {isLogin ? (
            <>
              <div>
                New here?{' '}
                {settings.allowSignups ? (
                  <Switch type="button" onClick={() => switchMode('register')}>
                    Create an account
                  </Switch>
                ) : (
                  <span>Signups are closed right now.</span>
                )}
              </div>
              <Forgot to={ROUTES.forgotPassword} onClick={closeAuth}>
                Forgot password?
              </Forgot>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <Switch type="button" onClick={() => switchMode('login')}>
                Sign in
              </Switch>
            </>
          )}
        </Footer>
      </Dialog>
    </Overlay>
  )
}
