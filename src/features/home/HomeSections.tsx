import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  Camera,
  Captions,
  Check,
  Clock,
  CloudUpload,
  Download,
  FileText,
  Film,
  ImagePlus,
  Laptop,
  MonitorPlay,
  Palette,
  RefreshCw,
  RotateCcw,
  Scissors,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
  WandSparkles,
  X,
  ZoomIn,
  RectangleVertical,
} from 'lucide-react'
import { Badge, Button, Container } from '@/components/ui'
import { useNavigate } from 'react-router-dom'
import { APP_NAME, PLANS, PRICING_FAQS, ROUTES } from '@/constants'
import { useAuth } from '@/context/AuthContext'
import { useAuthModal } from '@/features/auth'
import { useAppSettings } from '@/context/AppSettingsContext'
import { UPLOAD_LIMITS, type PlanId } from '@/types/app'
import {
  colourLooks,
  highlightBg,
  highlightMoments,
  highlightTotalSeconds,
  people,
  platforms,
  showcaseClips,
  showcaseLooks,
  type ColourLook,
  type ShowcaseClip,
} from './data'
import { ArrowIcon, heroTicks } from './HomeHero'
import { LiveDemo } from './LiveDemo'
import {
  CtaCard,
  FaqGrid,
  FaqList,
  HighlightsGrid,
  Kicker,
  Letterbox,
  LookChip,
  LookImage,
  LookNote,
  LookPicker,
  LookTag,
  Overlay,
  Phone,
  PhoneCaption,
  PhoneScreen,
  PlanCard,
  PlanGrid,
  PolishGrid,
  PolishList,
  PricingWrap,
  ProblemGrid,
  Row,
  Section,
  SectionLead,
  SectionTitle,
  Showcase,
  StepIcon,
  StepList,
  StepTags,
  TextButton,
  UploadLabel,
} from './styles'
import { useStartEditing } from './useStartEditing'

/* ------------------------------------------------------------------ */

function Kick({ label, tc }: { label: string; tc: string }) {
  return (
    <Kicker>
      {label}
      <span className="tc">{tc}</span>
    </Kicker>
  )
}

/* Live demo ---------------------------------------------------------- */

export function DemoSection() {
  return (
    <Section $deco id="demo">
      <Container>
        <Kick label="Live demo" tc="00:00:05" />
        <SectionTitle>
          Press play on a <span className="hl">real edit</span>
        </SectionTitle>
        <SectionLead>
          A sample talking-head take with the usual problems: a false start,
          filler words and long pauses. Flip between the raw recording and the{' '}
          {APP_NAME} edit, then try captions, zooms and formats.
        </SectionLead>
        <LiveDemo />
      </Container>
    </Section>
  )
}

/* The problem ------------------------------------------------------- */

export function ProblemSection() {
  return (
    <Section $tone="white" id="features">
      <Container>
        <Kick label="The problem" tc="00:00:12" />
        <SectionTitle>
          Three things every raw recording has{' '}
          <span className="hl">too much of</span>
        </SectionTitle>
        <ProblemGrid data-stagger>
          <div data-spot="8">
            <Clock size={26} />
            <h3>Silences</h3>
            <p>Long pauses where nobody speaks. You choose how sensitive the cut is.</p>
            <div className="viz wave">
              {Array.from({ length: 44 }, (_, i) => {
                const silent = i >= 17 && i < 28
                return (
                  <i
                    key={i}
                    className={silent ? 's' : undefined}
                    style={{
                      height: silent
                        ? '8%'
                        : `${22 + Math.round(Math.abs(Math.sin(i * 1.3) * Math.cos(i * 0.4)) * 70)}%`,
                    }}
                  />
                )
              })}
              <span className="mk">
                <Scissors size={11} strokeWidth={2.6} />
                1.4s cut
              </span>
            </div>
          </div>
          <div data-spot="8">
            <Scissors size={26} />
            <h3>Gaps</h3>
            <p>Dead air between sentences, trimmed so the video keeps a natural, quicker pace.</p>
            <div className="viz gaps">
              {(
                [
                  [24, 0],
                  [9, 1],
                  [30, 0],
                  [9, 1],
                  [28, 0],
                ] as const
              ).map(([w, gap], i) => (
                <span key={i} className={gap ? 'g' : undefined} style={gap ? undefined : { flex: `1 1 ${w}%` }} />
              ))}
            </div>
          </div>
          <div data-spot="8">
            <WandSparkles size={26} />
            <h3>Repeated takes</h3>
            <p>Flubs and restarts are dropped and the later take is kept. Unsure cuts stay as suggestions.</p>
            <div className="viz takes" style={{ height: 'auto' }}>
              <span className="x">
                <X size={12} strokeWidth={3} />
                <em>Take 1 · “So today I wan—”</em>
                <small>dropped</small>
              </span>
              <span className="k">
                <Check size={12} strokeWidth={3} />
                Take 2 · “So today I want to…”
                <small>kept</small>
              </span>
            </div>
          </div>
        </ProblemGrid>
      </Container>
    </Section>
  )
}

/* How it works ------------------------------------------------------ */

const steps = [
  {
    icon: CloudUpload,
    hue: 'teal',
    title: 'Upload',
    text: 'Drop in a raw talking-head video from your phone or camera.',
    tags: [
      [Smartphone, 'Phone'],
      [Camera, 'Camera'],
    ],
  },
  {
    icon: Palette,
    hue: 'teal',
    title: 'Pick a style',
    text: 'Choose zooms, captions and a look, or reload one of your saved setups.',
    tags: [
      [Captions, 'Captions'],
      [ZoomIn, 'Zooms'],
    ],
  },
  {
    icon: Scissors,
    hue: 'orange',
    title: 'Let it cut',
    text: `${APP_NAME} removes silences, gaps and mistakes, then adds your polish.`,
    tags: [
      [Clock, 'Silences'],
      [RefreshCw, 'Retakes'],
    ],
  },
  {
    icon: Download,
    hue: 'teal',
    title: 'Download',
    text: 'Fine-tune any clip on the timeline if you like, then download.',
    tags: [
      [RectangleVertical, '9:16'],
      [MonitorPlay, '16:9'],
    ],
  },
] as const

export function HowItWorksSection() {
  return (
    <Section id="how" $deco>
      <Container>
        <Kick label="How it works" tc="00:00:36" />
        <SectionTitle>
          From raw file to <span className="hl">finished video</span>
        </SectionTitle>
        <StepList data-stagger>
          {steps.map((s) => (
            <li key={s.title} data-spot="8">
              <StepIcon $hue={s.hue}>
                <s.icon size={26} />
              </StepIcon>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <StepTags>
                {s.tags.map(([Icon, label]) => (
                  <span key={label}>
                    <Icon size={14} />
                    {label}
                  </span>
                ))}
              </StepTags>
            </li>
          ))}
        </StepList>
      </Container>
    </Section>
  )
}

/* Showcase ---------------------------------------------------------- */

function ShowcaseCard({ clip }: { clip: ShowcaseClip }) {
  const [on, setOn] = useState(false)
  return (
    <div
      className={`card${on ? ' on' : ''}${clip.look === 'cine' ? ' bars' : ''}`}
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
    >
      <img className="sc" src={people[clip.img]} alt="" style={{ filter: showcaseLooks[clip.look] }} />
      <div className="shade" />
      <div className="top">
        <span>{clip.category}</span>
        <span className="look">{clip.lookName}</span>
      </div>
      <span className="play">
        <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <div className={`cap ${clip.caption}`}>
        {clip.words.map((w, i) => (
          <span key={i} className={i === clip.highlight ? 'hi' : undefined}>
            {w}
          </span>
        ))}
      </div>
      <div className="foot">
        <div className="meta">
          <span className="cut">
            <Scissors size={11} strokeWidth={2.8} />
            <s>{clip.raw}</s>→ {clip.out}
          </span>
          <span className="dur">{clip.out}</span>
        </div>
        <div className="prog">
          <i />
        </div>
      </div>
    </div>
  )
}

export function ShowcaseSection() {
  return (
    <Section $deco id="showcase">
      <Showcase>
        <Container>
          <Kick label="Showcase" tc="00:00:52" />
          <SectionTitle>
            Made for <span className="hl">every feed</span>
          </SectionTitle>
          <SectionLead>
            Example edits across niches, looks and caption styles. Hover a clip to play it.
          </SectionLead>
          <div className="plats">
            {platforms.map(([name, ratio, w, h]) => (
              <span key={name}>
                <i style={{ width: w, height: h }} />
                {name}
                <em>{ratio}</em>
              </span>
            ))}
          </div>
        </Container>
        <div className="rail">
          <div className="track">
            {[...showcaseClips, ...showcaseClips].map((clip, i) => (
              <ShowcaseCard key={i} clip={clip} />
            ))}
          </div>
        </div>
        <p className="hint">Sample edits for illustration. Lengths show raw recording → finished clip.</p>
      </Showcase>
    </Section>
  )
}

/* Built-in polish --------------------------------------------------- */

function LookOverlays({ look }: { look: ColourLook }) {
  return (
    <>
      <Overlay $on={!!look.tint} style={{ background: look.tint, mixBlendMode: (look.blend ?? 'normal') as never }} />
      <Overlay
        $on={!!look.glow}
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,.35), transparent 60%)',
          backdropFilter: 'blur(1px)',
        }}
      />
      <Overlay
        $on={!!look.vignette}
        style={{
          background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${look.vignette ?? 0}))`,
        }}
      />
    </>
  )
}

const polishPoints = [
  [Captions, 'Auto captions.', 'Set the font, size, colour and position.'],
  [WandSparkles, 'Zoom effects.', 'Punch, zoom in, zoom out, Ken Burns, or a randomized mix.'],
  [Scissors, 'Transitions.', 'Apply one to every clip or shuffle them, at four speeds.'],
  [Check, 'Studio tools.', 'Crop, colour grade, fades, title card and mirror.'],
  [Clock, 'Saved setups.', 'Your last five edit styles, one click to reload.'],
  [Laptop, 'Any format.', '9:16 for Reels and Shorts, 16:9 for YouTube, 1:1 for feeds.'],
  [FileText, 'Subtitle files.', 'SRT, VTT and a text transcript, extracted as soon as you upload.'],
  [Captions, 'Searchable transcript.', 'Find any line, copy the text, and reuse it for posts.'],
] as const

function LookSwitcher() {
  const [look, setLook] = useState(colourLooks[1])
  const [photo, setPhoto] = useState<string | null>(null)

  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo)
    },
    [photo],
  )

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith('image/')) setPhoto(URL.createObjectURL(file))
    event.target.value = ''
  }

  const picture = <img src={photo || people.review} alt="" />

  return (
    <>
      <Phone aria-label={`Preview with the ${look.name} look`}>
        <PhoneScreen>
          <LookImage $filter={look.filter}>{picture}</LookImage>
          <LookOverlays look={look} />
          <Letterbox $on={!!look.bars} />
          <LookTag>{look.name}</LookTag>
          <PhoneCaption>
            this deal is <em>insane</em>
          </PhoneCaption>
        </PhoneScreen>
      </Phone>
      <div>
        <LookPicker role="radiogroup" aria-label="Look">
          {colourLooks.map((l) => (
            <LookChip
              key={l.name}
              type="button"
              role="radio"
              aria-checked={l.name === look.name}
              $on={l.name === look.name}
              onClick={() => setLook(l)}
            >
              <span aria-hidden>
                <div style={{ filter: l.filter }}>{picture}</div>
              </span>
              {l.name}
            </LookChip>
          ))}
        </LookPicker>
        <LookNote>
          <UploadLabel>
            <ImagePlus size={16} />
            Try it on your own photo
            <input type="file" accept="image/*" onChange={onFile} />
          </UploadLabel>
          {photo && (
            <TextButton type="button" onClick={() => setPhoto(null)}>
              <RotateCcw size={14} />
              Back to the sample
            </TextButton>
          )}
          <span>Your photo stays in your browser and is never uploaded.</span>
        </LookNote>
        <PolishList data-stagger>
          {polishPoints.map(([Icon, title, text]) => (
            <li key={title} data-spot="0">
              <Icon size={18} />
              <span>
                <strong>{title}</strong> {text}
              </span>
            </li>
          ))}
        </PolishList>
      </div>
    </>
  )
}

export function PolishSection() {
  return (
    <Section $tone="white">
      <Container>
        <Kick label="Built-in polish" tc="00:01:04" />
        <SectionTitle>
          Polished <span className="hl">without opening an editor</span>
        </SectionTitle>
        <SectionLead>
          Captions, punch-in zooms, transitions and colour looks are applied to
          every cut. Try a look on the preview, or on a photo of your own.
        </SectionLead>
        <PolishGrid>
          <LookSwitcher />
        </PolishGrid>
      </Container>
    </Section>
  )
}

/* Highlights (in development) -------------------------------------- */

function HighlightsPanel() {
  const { user } = useAuth()
  const { openAuth } = useAuthModal()
  const navigate = useNavigate()
  const openHighlights = () => (user ? navigate(ROUTES.highlights) : openAuth('register'))
  const ref = useRef<HTMLDivElement>(null)
  const [go, setGo] = useState(false)
  const [p, setP] = useState(0)
  const [sel, setSel] = useState(1)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) {
      setGo(true)
      return
    }
    const io = new IntersectionObserver((es) => es[0].isIntersecting && setGo(true), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!go || p >= 100) return
    const h = setTimeout(() => setP((v) => Math.min(100, v + 1)), 55)
    return () => clearTimeout(h)
  }, [go, p])

  useEffect(() => {
    if (!auto) return
    const h = setInterval(() => setSel((v) => (v + 1) % 4), 3800)
    return () => clearInterval(h)
  }, [auto])

  const done = p >= 100
  const pos = (x: { s: number }) => (x.s / highlightTotalSeconds) * 100
  const found = highlightMoments.filter((x) => pos(x) <= p).length
  const m = highlightMoments[sel]
  const pick = (i: number) => {
    setSel(i)
    setAuto(false)
  }

  const pts = Array.from({ length: 151 }, (_, i) => {
    const x = i * 2
    const xp = x / 3
    let h = 7 + 6 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) + 4 * Math.abs(Math.sin(i * 1.9))
    highlightMoments.forEach((q) => {
      const dd = xp - pos(q)
      h += 40 * Math.exp((-dd * dd) / 6)
    })
    return [x, Math.max(4, 66 - h)] as const
  })
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y.toFixed(1)}`).join(' ')
  const play = (
    <svg width={13} height={13} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  )

  return (
    <HighlightsGrid ref={ref}>
      <div>
        <Badge $tone="amber">
          <Trophy size={14} /> New · Beta
        </Badge>
        <SectionTitle style={{ marginTop: 16, color: '#fff' }}>
          A full match in. <span className="hl-warm">The highlights out.</span>
        </SectionTitle>
        <p className="lead">
          Highlight extraction finds the big moments in long recordings, like a
          full match, and gives you the clips. It runs on your device, so you
          never upload the whole video.
        </p>
        <ul className="pts" data-stagger>
          <li data-spot="0" data-tone="a">
            <i>
              <Trophy size={17} />
            </i>
            <span>
              <b>Finds the big moments</b>Scans a long recording and marks the moments worth sharing.
            </span>
          </li>
          <li data-spot="0" data-tone="a">
            <i>
              <Laptop size={17} />
            </i>
            <span>
              <b>Runs on your device</b>The full video never leaves your computer.
            </span>
          </li>
          <li data-spot="0" data-tone="a">
            <i>
              <Scissors size={17} />
            </i>
            <span>
              <b>Gives you the clips</b>Each moment comes out as its own short clip.
            </span>
          </li>
        </ul>
        <div className="cta">
          <Button $size="lg" className="hl-btn" onClick={openHighlights}>
            Find highlights in a match
            <ArrowIcon />
          </Button>
          <small>Runs in your browser. The full video is never uploaded.</small>
        </div>
      </div>

      <div className="panel" aria-label="Sample highlight extraction">
        <div className="top">
          <span className="file">
            <Film size={15} />
            sunday_league_full_match.mp4
          </span>
          <span className="len">1:34:12</span>
          <span className={`stat${done ? ' done' : ''}`}>
            <i />
            {done ? (
              <>
                {found} moments found
                <button type="button" onClick={() => setP(0)}>
                  Scan again
                </button>
              </>
            ) : (
              `Scanning on device · ${p}%`
            )}
          </span>
        </div>

        <div className="mon">
          <div className="glow" style={{ background: highlightBg(m.c) }} />
          <span className="chip c-tl">PREVIEW · CLIP {sel + 1} / 4</span>
          <span className="chip c-tr">1080p · 30fps</span>
          <span className="big">
            <svg width={24} height={24} viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <div className="lt">
            <small>Highlight {sel + 1}</small>
            <b>{m.k}</b>
            <span>
              {m.t} – {m.e} in the full recording
            </span>
          </div>
          <div className="ctl">
            {play}
            <div className="pbar">
              <i key={m.k} style={{ animationDuration: `${m.ds}s` }} />
            </div>
            <span>{m.d}</span>
          </div>
        </div>

        <div className="tl">
          <div className="lbls">
            <span className="h-r" />
            <span className="h-v">V1</span>
            <span className="h-a">A1</span>
          </div>
          <div className="lanes">
            <div className="ruler h-r">
              {(
                [
                  ['0:00', 0],
                  ['30:00', 31.85],
                  ['1:00:00', 63.7],
                  ['1:34:12', 100],
                ] as const
              ).map(([a, b]) => (
                <span key={a} style={{ left: `${b}%` }}>
                  {a}
                </span>
              ))}
            </div>
            <div className="v h-v" />
            <div className="a h-a">
              <svg viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden>
                <defs>
                  <linearGradient id="hlw" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#5FD4CF" stopOpacity=".6" />
                    <stop offset="1" stopColor="#5FD4CF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={`${line} L300 70 L0 70Z`} fill="url(#hlw)" />
                <path d={line} fill="none" stroke="#5FD4CF" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                <rect x={p * 3} y="0" width={300 - p * 3} height="70" fill="rgba(14,28,37,.7)" />
              </svg>
            </div>
            {highlightMoments.map(
              (q, i) =>
                pos(q) <= p && (
                  <span key={`r${i}`} className={`reg${i === sel ? ' on' : ''}`} style={{ left: `${pos(q)}%` }} />
                ),
            )}
            {!done && <span className="scan" style={{ left: `${p}%` }} />}
            {highlightMoments.map(
              (q, i) =>
                pos(q) <= p && (
                  <button
                    key={q.t}
                    type="button"
                    className={`mk${i === sel ? ' on' : ''}`}
                    style={{ left: `${pos(q)}%` }}
                    aria-label={`${q.k} at ${q.t}`}
                    onClick={() => pick(i)}
                  >
                    {i + 1}
                  </button>
                ),
            )}
          </div>
        </div>

        <div className="bin">
          <div className="bh">
            <b>Highlight clips</b>
            <span>{found} of 4</span>
            <button type="button" className="exp" disabled={!done}>
              <Download size={13} strokeWidth={2.6} />
              Export all
            </button>
          </div>
          <div className="clips">
            {highlightMoments.map((q, i) => (
              <button
                key={q.t}
                type="button"
                className={`clip${i === sel ? ' on' : ''}${pos(q) > p ? ' wait' : ''}`}
                style={{ background: highlightBg(q.c) }}
                onClick={() => pick(i)}
                aria-label={`Play ${q.k}`}
              >
                <span className="tc2">{q.t}</span>
                <span className="pl">
                  <svg width={10} height={10} viewBox="0 0 24 24" fill="#fff">
                    <path d="M7 4v16l13-8z" />
                  </svg>
                </span>
                <span className="lb">
                  <span>{q.k}</span>
                  <small>{q.d}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </HighlightsGrid>
  )
}

export function HighlightsSection() {
  return (
    <Section $tone="ink" $deco="ink" id="highlights">
      <HighlightsPanel />
    </Section>
  )
}

/* Pricing ----------------------------------------------------------- */

const planIcons = { basic: Scissors, standard: Sparkles, pro: Film, unlimited: Users } as const

export function PricingSection() {
  const startEditing = useStartEditing()
  const settings = useAppSettings()
  const maxMinutes = Math.round(
    (settings.maxDurationSeconds || UPLOAD_LIMITS.maxDurationSeconds) / 60,
  )

  return (
    <Section id="pricing" $deco>
      <PricingWrap>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <Kick label="Pricing" tc="00:01:48" />
            <SectionTitle>
              Simple <span className="hl">plans</span>
            </SectionTitle>
            <SectionLead>
              Monthly edit packs. Credits are only used for successful renders.
            </SectionLead>
          </div>
        </Row>
        <PlanGrid data-stagger>
          {PLANS.map((plan) => {
            const hot = 'featured' in plan && Boolean(plan.featured)
            const Icon = planIcons[plan.id]
            const tokens = plan.id === 'unlimited' ? 'Unlimited' : plan.edits.split(' ')[0]
            return (
              <PlanCard key={plan.id} $hot={hot} data-spot="0" data-tone={hot ? 'w' : undefined}>
                <div className="hd">
                  <span className="ic">
                    <Icon size={21} />
                  </span>
                  <h3>{plan.name}</h3>
                  {hot && <span className="pop">★ Most popular</span>}
                </div>
                <p className="blurb">{plan.description}</p>
                <div className="pr">
                  <span className="price">${plan.price}</span>
                  <span className="per">/ month</span>
                </div>
                <div className="bill">Billed monthly. Cancel anytime.</div>
                <div className="stats">
                  <div>
                    <b>{tokens}</b>
                    <small>{plan.id === 'unlimited' ? 'tokens, fair use' : 'tokens a month'}</small>
                  </div>
                  <div>
                    <b>{maxMinutes} min</b>
                    <small>per video</small>
                  </div>
                </div>
                <ul>
                  {plan.perks.map((perk) => (
                    <li key={perk}>
                      <Check size={14} strokeWidth={3} />
                      {perk}
                    </li>
                  ))}
                </ul>
                <Button
                  $block
                  $size="lg"
                  $variant={hot ? 'soft' : 'primary'}
                  onClick={() => startEditing(plan.id as PlanId)}
                >
                  Choose {plan.name}
                </Button>
              </PlanCard>
            )
          })}
        </PlanGrid>
        <div className="hx-assure" data-stagger>
          <div data-spot="6">
            <i>
              <RotateCcw size={18} />
            </i>
            <span>
              <b>Cancel anytime</b>Paid plans keep access until the end of the billing period.
            </span>
          </div>
          <div data-spot="6">
            <i>
              <Users size={18} />
            </i>
            <span>
              <b>Private by default</b>Every account has its own workspace. Only you see your videos.
            </span>
          </div>
          <div data-spot="6">
            <i>
              <Sparkles size={18} />
            </i>
            <span>
              <b>Fair credits</b>Failed jobs never use a credit from your balance.
            </span>
          </div>
        </div>
      </PricingWrap>
    </Section>
  )
}

/* FAQ --------------------------------------------------------------- */

const faqs = [
  {
    q: 'What kind of videos work best?',
    a: 'Videos where one person talks to the camera: updates, tutorials, reviews, podcast clips and short-form content.',
  },
  {
    q: 'Will it cut something I wanted to keep?',
    a: 'Choose Light, Medium or Aggressive silence cutting. Mistake removal is opt-in, and you can adjust every clip on the timeline before downloading.',
  },
  { q: 'Who can see my videos?', a: 'Only you. Every account has its own private workspace.' },
  {
    q: 'How do match highlights work without uploading?',
    a: 'Highlights runs in your browser. It reads only the audio of your file to find crowd and commentary surges, then cuts those moments from your file in their original quality. The full video never leaves your computer.',
  },
  ...PRICING_FAQS.map((f) => ({ q: f.q, a: f.a })),
]

export function FaqSection() {
  return (
    <Section $tone="white" id="faq">
      <FaqGrid>
        <div>
          <Kick label="FAQ" tc="00:02:15" />
          <SectionTitle>
            Questions, <span className="hl">answered</span>
          </SectionTitle>
          <SectionLead>The short answers to what people ask before their first upload.</SectionLead>
        </div>
        <FaqList>
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </FaqList>
      </FaqGrid>
    </Section>
  )
}

/* Final CTA --------------------------------------------------------- */

export function FinalCtaSection() {
  const startEditing = useStartEditing()
  return (
    <Section>
      <Container>
        <CtaCard>
          <div className="vf" aria-hidden />
          <div className="hud" aria-hidden>
            <span className="rec">REC</span>
            <span>00:00:59:24</span>
            <span>1080p · 30fps</span>
          </div>
          <SectionTitle>
            Your next video, minus the <span className="cutline">dead air</span>
          </SectionTitle>
          <p className="sub">
            Upload a talking-head recording and get back a tight, captioned cut, ready to post.
          </p>
          <Row style={{ justifyContent: 'center', marginTop: 30 }}>
            <Button $size="lg" className="hx-cta-btn" onClick={() => startEditing()}>
              Edit my first video
              <ArrowIcon />
            </Button>
          </Row>
          <div className="ticks">
            {heroTicks.map((t) => (
              <span key={t}>
                <i>
                  <Check size={11} strokeWidth={3.2} />
                </i>
                {t}
              </span>
            ))}
          </div>
        </CtaCard>
      </Container>
    </Section>
  )
}
