import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { RotateCcw, Scissors } from 'lucide-react'
import { Button, Input, Logo } from '@/components/ui'
import { useAppSettings } from '@/context/AppSettingsContext'
import { useAuth } from '@/context/AuthContext'
import { APP_NAME, PLANS, ROUTES } from '@/constants'
import { PLAN_EDIT_QUOTA, type PlanId } from '@/types/app'
import cooking from '@/assets/landing/people/cooking.jpg'
import podcast from '@/assets/landing/people/podcast.jpg'
import review from '@/assets/landing/people/review.jpg'
import wellness from '@/assets/landing/people/wellness.jpg'
import { useAuthModal } from './AuthModalContext'
import {
  AuthArtSide,
  AuthFormSide,
  AuthLayout,
  BrandButton,
  OrDivider,
  WaveCard,
  WaveClock,
  WaveHeader,
  WaveLegend,
  WaveReplay,
  WaveSegment,
  WaveTrack,
} from './authStyles'

/* Full-screen overlay that hosts the split sign-in layout. */
const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  overflow-y: auto;
  background: ${({ theme }) => theme.colors.background};
`

const PlanGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
`

const PlanOption = styled.label<{ $active: boolean }>`
  position: relative;
  display: block;
  cursor: pointer;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $active, theme }) => ($active ? theme.colors.primarySoft : theme.colors.white)};
  border: 1.5px solid ${({ $active, theme }) => ($active ? theme.colors.primary : theme.colors.border)};
  transition:
    border-color 0.15s,
    background 0.15s;

  strong {
    display: block;
    font-size: 14.5px;
    color: ${({ theme }) => theme.colors.ink};
  }

  small {
    font-size: 12.5px;
    color: ${({ theme }) => theme.colors.mist};
  }

  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &:focus-within {
    outline: 3px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`

const FieldLabel = styled.span`
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkSoft};
  margin-bottom: 6px;
`

const LabelRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;

  a {
    font-size: 13px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.primary};
    margin-bottom: 6px;

    &:hover {
      text-decoration: underline;
    }
  }
`

/* ------------------------------------------------------------------ */

function Icon({ d, size = 18 }: { d: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={d} />
    </svg>
  )
}

const ICONS = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1.5-4 5-5 8-5s6.5 1 8 5',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 3l18 18',
  back: 'M19 12H5M11 18l-6-6 6-6',
  alert: 'M12 8v5M12 16.5v.5M12 3l10 18H2z',
  check: 'M5 12l5 5L19 7',
  arrow: 'M5 12h14M13 6l6 6-6 6',
}

/* Animated "dead air removed" waveform from the prototype. */
function seeded(seed: number) {
  let t = seed
  return () => (t = (t * 9301 + 49297) % 233280) / 233280
}

function DeadAirWave() {
  const segments = useMemo(() => {
    const rand = seeded(7)
    const kinds = ['speech', 'silence', 'speech', 'mistake', 'speech', 'silence', 'speech', 'silence', 'speech']
    const counts = [16, 6, 12, 7, 18, 5, 10, 7, 14]
    return kinds.map((kind, i) => ({
      kind,
      bars: Array.from({ length: counts[i] }, () => (kind === 'silence' ? 6 + rand() * 6 : 22 + rand() * 70)),
    }))
  }, [])
  const [cut, setCut] = useState(false)

  useEffect(() => {
    if (cut) return
    const t = setTimeout(() => setCut(true), 1400)
    return () => clearTimeout(t)
  }, [cut])

  return (
    <WaveCard aria-label="Animated example: silences and a repeated take are cut from a recording">
      <WaveHeader>
        <span>
          <strong>founder-update-raw.mp4</strong>
        </span>
        <WaveClock $cut={cut} aria-live="polite">
          {cut ? '2:51' : '3:42'}
        </WaveClock>
      </WaveHeader>
      <WaveTrack>
        {segments.map((seg, i) => (
          <WaveSegment key={i} $kind={seg.kind} $cut={cut} $w={seg.bars.length * 6 + 2}>
            {seg.bars.map((h, j) => (
              <span key={j} style={{ height: `${h}%` }} />
            ))}
          </WaveSegment>
        ))}
      </WaveTrack>
      <WaveLegend>
        <span>
          <i style={{ background: '#0F8B8D' }} />
          Speech kept
        </span>
        <span>
          <i style={{ background: '#FF7A3D' }} />
          Silences and repeated takes removed
        </span>
        <span style={{ marginLeft: 'auto' }}>
          <WaveReplay type="button" onClick={() => setCut(false)}>
            {cut ? (
              <>
                <RotateCcw size={14} /> Replay
              </>
            ) : (
              <>
                <Scissors size={14} /> Cutting…
              </>
            )}
          </WaveReplay>
        </span>
      </WaveLegend>
    </WaveCard>
  )
}

const fanClips: Array<[string, string, string, string]> = [
  [podcast, '0:58', 'the real ', 'reason'],
  [cooking, '0:41', 'the secret ', 'ingredient'],
  [wellness, '0:43', '3 tips for ', 'better sleep'],
  [review, '1:02', 'is it ', 'worth it?'],
]

/* ------------------------------------------------------------------ */

export function AuthModal() {
  const { mode, isOpen, closeAuth, switchMode, intendedPlanId } = useAuthModal()
  const { login, register } = useAuth()
  const settings = useAppSettings()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState('')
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
    setPassword('')
    setPlanId(intendedPlanId ?? (settings.defaultPlanSlug as PlanId) ?? 'basic')

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, closeAuth, intendedPlanId, settings.defaultPlanSlug])

  if (!isOpen || !mode) return null

  const isLogin = mode === 'login'
  const signupsClosed = !isLogin && !settings.allowSignups

  const strength =
    password.length < 6
      ? 0
      : [true, /[A-Z]/.test(password) && /[a-z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(
          Boolean,
        ).length
  const strengthLabel = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'][strength]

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
    <Overlay role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
      <AuthLayout>
        <AuthFormSide>
          <div className="bar">
            <BrandButton type="button" onClick={closeAuth} aria-label="Back to home">
              <Logo />
            </BrandButton>
            <button type="button" className="back" onClick={closeAuth}>
              <Icon d={ICONS.back} size={16} />
              Back
            </button>
          </div>

          <form onSubmit={(e) => void onSubmit(e)}>
            <span className="pill">
              <i />
              {isLogin ? 'Your edits are waiting' : 'Pick a plan · No card needed yet'}
            </span>
            <h1 id="auth-modal-title">
              {isLogin ? (
                <>
                  Welcome <span className="hl">back</span>
                </>
              ) : (
                <>
                  Create your <span className="hl">account</span>
                </>
              )}
            </h1>
            <p className="sub">
              {isLogin
                ? `Log in to ${APP_NAME} to see your videos and edits.`
                : signupsClosed
                  ? 'New signups are temporarily closed.'
                  : 'Pick a plan, then confirm it on the next screen.'}
            </p>

            {signupsClosed ? (
              <Button type="button" $block $size="lg" className="sbm" onClick={() => switchMode('login')}>
                Sign in instead
              </Button>
            ) : (
              <>
                {!isLogin && (
                  <div className="field">
                    <FieldLabel>Plan</FieldLabel>
                    <PlanGrid role="radiogroup" aria-label="Plan">
                      {PLANS.map((plan) => (
                        <PlanOption key={plan.id} $active={planId === plan.id}>
                          <strong>
                            {plan.name} · ${plan.price}
                          </strong>
                          <small>
                            {plan.id === 'unlimited'
                              ? 'Unlimited tokens'
                              : `${PLAN_EDIT_QUOTA[plan.id]} tokens / mo`}
                          </small>
                          <input
                            type="radio"
                            name="planId"
                            checked={planId === plan.id}
                            onChange={() => setPlanId(plan.id)}
                          />
                        </PlanOption>
                      ))}
                    </PlanGrid>
                  </div>
                )}

                {!isLogin && <OrDivider>your details</OrDivider>}

                {!isLogin && (
                  <div className="field">
                    <FieldLabel as="label" htmlFor="auth-name">
                      Name
                    </FieldLabel>
                    <div className="ctrl">
                      <Icon d={ICONS.user} />
                      <Input id="auth-name" name="name" autoComplete="name" placeholder="Your name" required />
                    </div>
                  </div>
                )}

                <div className="field">
                  <FieldLabel as="label" htmlFor="auth-email">
                    Email
                  </FieldLabel>
                  <div className="ctrl">
                    <Icon d={ICONS.mail} />
                    <Input
                      id="auth-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="field">
                  <LabelRow>
                    <FieldLabel as="label" htmlFor="auth-password">
                      Password
                    </FieldLabel>
                    {isLogin && (
                      <Link to={ROUTES.forgotPassword} onClick={closeAuth}>
                        Forgot password?
                      </Link>
                    )}
                  </LabelRow>
                  <div className="ctrl">
                    <Icon d={ICONS.lock} />
                    <Input
                      id="auth-password"
                      className="pw"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                      placeholder="At least 6 characters"
                      minLength={6}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="eye"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      <Icon d={showPassword ? ICONS.eyeOff : ICONS.eye} />
                    </button>
                  </div>
                </div>

                {!isLogin && password && (
                  <div className={`str${strength < 2 ? ' lo' : ''}`} aria-live="polite">
                    {[1, 2, 3, 4].map((k) => (
                      <i key={k} className={k <= strength ? 'on' : undefined} />
                    ))}
                    <small>{strengthLabel}</small>
                  </div>
                )}

                {error && (
                  <p className="err" role="alert">
                    <Icon d={ICONS.alert} size={16} />
                    {error}
                  </p>
                )}

                <Button type="submit" $block $size="lg" className="sbm" disabled={busy}>
                  {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
                  {!busy && (
                    <svg className="arr" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d={ICONS.arrow} />
                    </svg>
                  )}
                </Button>
              </>
            )}

            <p className="switch">
              {isLogin ? (
                settings.allowSignups ? (
                  <>
                    New to {APP_NAME}?{' '}
                    <button type="button" onClick={() => switchMode('register')}>
                      Create an account
                    </button>
                  </>
                ) : (
                  'Signups are closed right now.'
                )
              ) : (
                <>
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchMode('login')}>
                    Log in
                  </button>
                </>
              )}
            </p>

            {!isLogin && (
              <div className="perks">
                {['No card needed yet', 'Change plans anytime', 'Cancel anytime'].map((p) => (
                  <span key={p}>
                    <Icon d={ICONS.check} size={14} />
                    {p}
                  </span>
                ))}
              </div>
            )}
          </form>

          <p className="foot">
            &copy; {new Date().getFullYear()} {APP_NAME}
          </p>
        </AuthFormSide>

        <AuthArtSide>
          <div className="inner">
            <span className="rec">
              <i />
              REC · 00:02:51
            </span>
            <h2>
              Minutes of dead air, <span>gone</span> before you finish your tea.
            </h2>
            <div className="card" style={{ color: '#10202B' }}>
              <DeadAirWave />
            </div>
            <div className="fan" aria-hidden>
              {fanClips.map(([src, dur, a, b]) => (
                <div className="th" key={src}>
                  <img src={src} alt="" />
                  <b>
                    {a}
                    <em>{b}</em>
                  </b>
                  <span>{dur}</span>
                </div>
              ))}
            </div>
            <p className="note">Example edits made from raw talking-head takes</p>
          </div>
        </AuthArtSide>
      </AuthLayout>
    </Overlay>
  )
}
