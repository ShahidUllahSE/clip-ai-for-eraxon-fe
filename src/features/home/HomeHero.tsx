import { Check, MonitorPlay, Scissors, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui'
import { APP_NAME } from '@/constants'
import { collageLeft, collageRight, filmstrip, people, type CollageItem } from './data'
import {
  CardCaption,
  CardProgress,
  CardTag,
  CardTime,
  Collage,
  CollageCard,
  CollageCol,
  Eyebrow,
  FaceBox,
  Filmstrip,
  HeroArt,
  HeroGrid,
  HeroLead,
  HeroSection,
  HeroTitle,
  PunchFrame,
  Row,
  Ticks,
  TimelineCard,
  TimelineStrip,
  ToolChip,
} from './styles'
import { scrollToSection, useStartEditing } from './useStartEditing'

export const heroTicks = ['No card needed', 'Auto captions included', 'Cancel anytime']

export function ArrowIcon() {
  return (
    <svg
      className="arr"
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

const coverImg = (src: string) => (
  <img
    src={src}
    alt=""
    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block' }}
  />
)

function CollageTile({ item }: { item: CollageItem }) {
  if (item.kind === 'tool') {
    const Icon = item.icon
    return (
      <ToolChip $hue={item.hue} $live={item.live}>
        <i>
          <Icon size={15} strokeWidth={2.4} />
        </i>
        <span>
          <b>{item.name}</b>
          <small>{item.sub}</small>
        </span>
      </ToolChip>
    )
  }

  if (item.kind === 'timeline') {
    const thumb = (src: string, key: number) => (
      <span key={key}>
        <img
          src={src}
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%', display: 'block' }}
        />
      </span>
    )
    return (
      <CollageCard>
        <TimelineCard>
          <b>Cutting the pauses</b>
          <TimelineStrip>
            {[people.wellness, people.podcast].map(thumb)}
            <em />
            {[people.review, people.study].map((src, i) => thumb(src, i + 2))}
          </TimelineStrip>
        </TimelineCard>
      </CollageCard>
    )
  }

  const picture = coverImg(item.img)
  return (
    <CollageCard $ratio="16 / 10" $cut={item.tone === 'cut'}>
      {item.punch ? (
        <PunchFrame className="frame">{picture}</PunchFrame>
      ) : (
        <div className="frame" style={{ filter: item.look }}>
          {picture}
        </div>
      )}
      <CardTag $tone={item.tone}>
        {item.tone === 'cut' && <Scissors size={10} strokeWidth={3} />}
        {item.tone === 'kept' && <Check size={10} strokeWidth={3} />}
        {item.tag}
      </CardTag>
      {item.track && <FaceBox />}
      {item.caption && (
        <CardCaption>
          <span>{item.caption[0]}</span>
          <br />
          <span className="hot">{item.caption[1]}</span>
        </CardCaption>
      )}
      <CardTime>{item.time}</CardTime>
      {item.tone !== 'cut' && (
        <CardProgress>
          <i />
        </CardProgress>
      )}
    </CollageCard>
  )
}

function HeroCollage() {
  return (
    <Collage aria-hidden>
      <CollageCol $dur={46}>
        {[...collageLeft, ...collageLeft].map((item, i) => (
          <CollageTile key={i} item={item} />
        ))}
      </CollageCol>
      <CollageCol $dur={52} $down>
        {[...collageRight, ...collageRight].map((item, i) => (
          <CollageTile key={i} item={item} />
        ))}
      </CollageCol>
    </Collage>
  )
}

export function HomeHero() {
  const startEditing = useStartEditing()

  return (
    <>
      <HeroSection>
        <HeroGrid>
          <div>
            <Eyebrow>
              <i>
                <Sparkles size={14} strokeWidth={2.4} />
              </i>
              AI editing for talking-head videos
            </Eyebrow>
            <HeroTitle>
              You talk.
              <br />
              {APP_NAME}{' '}
              <span className="hl">
                cuts the <span className="sil">silence.</span>
              </span>
            </HeroTitle>
            <HeroLead>
              Upload a talking-head recording and get back a tight, captioned,
              ready-to-post video. Pauses, dead air and repeated takes are
              removed for you.
            </HeroLead>
            <Row>
              <Button $size="lg" className="hx-go" onClick={() => startEditing()}>
                Edit my first video
                <ArrowIcon />
              </Button>
              <Button
                $size="lg"
                $variant="secondary"
                className="hx-see"
                onClick={scrollToSection('demo')}
              >
                <MonitorPlay size={18} />
                See the editor
              </Button>
            </Row>
            <Ticks>
              {heroTicks.map((t) => (
                <span key={t}>
                  <i>
                    <Check size={11} strokeWidth={3.2} />
                  </i>
                  {t}
                </span>
              ))}
            </Ticks>
          </div>

          <HeroArt>
            <HeroCollage />
            <div className="rec" aria-hidden>
              <b>REC</b>00:02:51
            </div>
            <div className="chip" aria-hidden>
              <i>
                <Scissors size={16} strokeWidth={2.4} />
              </i>
              <span>
                <b>Removing dead air</b>
                <em>
                  <u />
                </em>
              </span>
            </div>
          </HeroArt>
        </HeroGrid>
      </HeroSection>

      <Filmstrip aria-hidden>
        <div className="track">
          {[...filmstrip, ...filmstrip].map(([Icon, label], i) => (
            <div className="frame" key={i}>
              <Icon size={18} />
              {label}
            </div>
          ))}
        </div>
      </Filmstrip>
    </>
  )
}
