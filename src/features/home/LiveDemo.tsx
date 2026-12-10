import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { Clock, Film, RefreshCw, Scissors, Sparkles } from 'lucide-react'
import { APP_NAME } from '@/constants'
import {
  demoCaptionGroups,
  demoKept,
  demoTokens,
  formatClock,
  people,
  sumDuration,
  type DemoToken,
} from './data'
import { DemoGrid } from './styles'

type Mode = 'raw' | 'clip'
type CaptionStyle = 'pop' | 'clean' | 'kara' | 'off'
type Format = '9:16' | '1:1' | '16:9'

function PathIcon({ d, fill }: { d: string; fill?: boolean }) {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={d} />
    </svg>
  )
}

const RAW_LENGTH = sumDuration(demoTokens)
const CLIP_LENGTH = sumDuration(demoKept)
const PAUSES = demoTokens.filter((t) => t.k === 'p').length
const FILLERS = demoTokens.filter((t) => t.k === 'f').length

/** Interactive sample edit: flip raw vs. edited, try captions, formats and zoom. */
export function LiveDemo() {
  const [mode, setMode] = useState<Mode>('clip')
  const [caption, setCaption] = useState<CaptionStyle>('pop')
  const [zoom, setZoom] = useState(true)
  const [format, setFormat] = useState<Format>('9:16')
  const [playing, setPlaying] = useState(true)
  const [cur, setCur] = useState(7)

  const isClip = mode === 'clip'
  const list = isClip ? demoKept : demoTokens
  const pos = Math.max(0, list.findIndex((t) => t.i === cur))
  const token = demoTokens[cur]
  const total = sumDuration(list)
  const elapsed = sumDuration(list.slice(0, pos))

  // Advance the playhead word by word.
  useEffect(() => {
    if (!playing) return
    const h = setTimeout(() => setCur(list[(pos + 1) % list.length].i), token.d * 1000)
    return () => clearTimeout(h)
  }, [playing, cur, mode]) // eslint-disable-line react-hooks/exhaustive-deps

  // When switching to the edit, skip off any word that gets cut.
  useEffect(() => {
    if (isClip && demoTokens[cur].cut) {
      const next = demoKept.find((t) => t.i > cur) ?? demoKept[0]
      setCur(next.i)
    }
  }, [mode]) // eslint-disable-line react-hooks/exhaustive-deps

  const talking = playing && token.k !== 'p'
  const scale = zoom && isClip && token.z ? 1.2 : 1
  const group = isClip && caption !== 'off' && !token.cut ? demoCaptionGroups[cur] : null
  const alert =
    !isClip && token.cut
      ? token.k === 'p'
        ? `Pause · ${token.d}s`
        : token.k === 'f'
          ? `Filler word “${token.w.replace(/[,]/, '')}”`
          : 'False start · retake below'
      : null
  const frameClass = format === '9:16' ? 'f916' : format === '1:1' ? 'f11' : 'f169'

  const jump = (t: DemoToken) => {
    if (isClip && t.cut) return
    setCur(t.i)
  }

  function Seg<T extends string>(
    value: T,
    set: (v: T) => void,
    v: T,
    label: ReactNode,
    extra?: string,
  ) {
    return (
      <button
        key={v}
        type="button"
        aria-pressed={value === v}
        className={extra}
        onClick={() => set(v)}
      >
        {label}
      </button>
    )
  }

  return (
    <DemoGrid>
      <div className="stage">
        <div className="view">
          <div className={`frame ${frameClass}`}>
            <div className="zoomer" style={{ transform: `scale(${scale})` }}>
              <img
                className={`scene${talking ? ' talk' : ''}`}
                src={people.wellness}
                alt="Presenter talking to camera"
              />
            </div>
            <div className={`dim${alert && token.k === 'p' ? ' on' : ''}`} />
            <span className={`tag ${isClip ? 'ai' : 'raw'}`}>
              {isClip ? `● ${APP_NAME.toUpperCase()} EDIT` : '● RAW'}
            </span>
            <span className="tag r">{format}</span>
            {format !== '9:16' && <span className="tag ft">◎ FACE TRACKED</span>}
            {alert && (
              <span className="alert">
                <Scissors size={13} strokeWidth={2.6} />
                {alert}
              </span>
            )}
            {group && (
              <div className={`cap ${caption}`}>
                {group.map((t) => (
                  <span key={t.i} className={t.i === cur ? 'on' : undefined}>
                    {t.w}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bar">
          <button
            type="button"
            className="pbtn"
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <PathIcon d="M8 5v14M16 5v14" /> : <PathIcon d="M7 4v16l13-8z" fill />}
          </button>
          <span className="tc">
            {formatClock(elapsed)} / {formatClock(total)}
          </span>
          <div className="tl">
            {demoTokens.map((t) => (
              <button
                key={t.i}
                type="button"
                aria-label={t.k === 'p' ? 'Pause' : t.w}
                tabIndex={-1}
                className={`seg ${t.k}${t.i === cur ? ' now' : ''}${isClip && t.cut ? ' gone' : ''}`}
                style={{ flexGrow: isClip && t.cut ? 0.0001 : t.d }}
                onClick={() => jump(t)}
              />
            ))}
            <span
              className="ph"
              style={{ left: `${(elapsed / total) * 100}%`, transition: pos === 0 ? 'none' : undefined }}
            />
          </div>
        </div>
        <div className="legend">
          <span>
            <i />
            Speech kept
          </span>
          <span>
            <i className="p" />
            Silence
          </span>
          <span>
            <i className="f" />
            Filler words and false starts
          </span>
        </div>
      </div>

      <div className="panel">
        <div>
          <span className="lbl">Compare</span>
          <div className="sc wide">
            {Seg(mode, setMode, 'raw', [<Film size={15} key="i" />, 'Raw recording'])}
            {Seg(mode, setMode, 'clip', [<Sparkles size={15} key="i" />, `${APP_NAME} edit`], 'hot')}
          </div>
        </div>

        <div className="stats">
          <div>
            <b>{formatClock(RAW_LENGTH)}</b>
            <small>Raw length</small>
          </div>
          <div className="hot">
            <b>{formatClock(CLIP_LENGTH)}</b>
            <small>After {APP_NAME}</small>
          </div>
          <div>
            <b>{Math.round(((RAW_LENGTH - CLIP_LENGTH) / RAW_LENGTH) * 100)}%</b>
            <small>Shorter</small>
          </div>
        </div>

        <div>
          <span className="lbl">Transcript</span>
          <div className="tx">
            {demoTokens.map((t) =>
              t.k === 'p' ? (
                <button
                  key={t.i}
                  type="button"
                  className={`pz${isClip ? ' cut' : ''}${t.i === cur ? ' now' : ''}`}
                  onClick={() => jump(t)}
                >
                  ⏸ {t.d}s
                </button>
              ) : (
                <Fragment key={t.i}>
                  <button
                    type="button"
                    className={`w${t.cut ? (isClip ? ' cut' : ' flag') : ''}${t.i === cur ? ' now' : ''}`}
                    onClick={() => jump(t)}
                  >
                    {t.w}
                  </button>{' '}
                </Fragment>
              ),
            )}
          </div>
          <p className="hint">
            {isClip
              ? 'Struck-through parts are cut. Click any word to jump to it.'
              : `Underlined parts are what ${APP_NAME} will cut. Click any word to jump to it.`}
          </p>
        </div>

        <div className="found">
          <span>
            <Clock size={13} />
            {PAUSES} pauses
          </span>
          <span>
            <Scissors size={13} />
            {FILLERS} filler words
          </span>
          <span>
            <RefreshCw size={13} />1 false start
          </span>
        </div>

        <div className="row">
          <div>
            <span className="lbl">Captions</span>
            <div className="sc">
              {Seg(caption, setCaption, 'pop', 'Pop')}
              {Seg(caption, setCaption, 'clean', 'Clean')}
              {Seg(caption, setCaption, 'kara', 'Karaoke')}
              {Seg(caption, setCaption, 'off', 'Off')}
            </div>
          </div>
          <div>
            <span className="lbl">Format</span>
            <div className="sc">
              {Seg(format, setFormat, '9:16', '9:16')}
              {Seg(format, setFormat, '1:1', '1:1')}
              {Seg(format, setFormat, '16:9', '16:9')}
            </div>
          </div>
          <div>
            <span className="lbl">Effects</span>
            <button
              type="button"
              className="tgl"
              aria-pressed={zoom}
              onClick={() => setZoom(!zoom)}
            >
              <i />
              Punch zoom on key words
            </button>
          </div>
        </div>
      </div>
    </DemoGrid>
  )
}
