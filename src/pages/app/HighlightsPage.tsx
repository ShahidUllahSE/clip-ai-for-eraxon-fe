import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Download, Film, Laptop, RotateCcw, Sparkles, Trophy, Upload, X } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import {
  analyseAudio,
  autoClipCount,
  detectHighlights,
  excitement,
  type DetectOptions,
  type Envelope,
  type Highlight,
} from '@/features/highlights/analyze'
import { exportClip, Mp4Error, openMp4, type OpenedVideo } from '@/features/highlights/mp4'
import {
  Bin,
  Card,
  Detail,
  Drop,
  Label,
  Monitor,
  PageHead,
  Panel,
  Privacy,
  Problem,
  Scan,
  Seg,
  Setup,
  Timeline,
} from '@/features/highlights/styles'
import { saveBlob, zipFiles } from '@/features/highlights/zip'

/**
 * Highlights: find the big moments in a long recording (e.g. a full match)
 * and cut them into clips — all on the user's device, nothing is uploaded.
 */

type Phase = 'pick' | 'opening' | 'ready' | 'scanning' | 'done'

const ACCEPT = '.mp4,.mov,.m4v,video/mp4,video/quicktime'

function clock(sec: number) {
  const s = Math.max(0, Math.round(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`
}

function bytes(n: number) {
  if (n > 1e9) return `${(n / 1e9).toFixed(2)} GB`
  return `${Math.max(1, Math.round(n / 1e6))} MB`
}

function baseName(file: File) {
  return file.name.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'match'
}

function clipName(file: File, h: Highlight, index: number) {
  const t = clock(h.peak).replace(/:/g, '-')
  return `${baseName(file)}-highlight-${String(index + 1).padStart(2, '0')}-${t}.mp4`
}

/** Capture a small JPEG frame from a local video at the given time. */
function useThumbnails(src: string | null, clips: Highlight[]) {
  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  useEffect(() => {
    if (!src || !clips.length) return
    let cancelled = false
    const video = document.createElement('video')
    video.muted = true
    video.preload = 'auto'
    video.src = src
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 180
    const ctx = canvas.getContext('2d')

    const grab = (time: number) =>
      new Promise<string | null>((resolve) => {
        const done = () => {
          video.removeEventListener('seeked', done)
          try {
            ctx?.drawImage(video, 0, 0, canvas.width, canvas.height)
            resolve(canvas.toDataURL('image/jpeg', 0.7))
          } catch {
            resolve(null)
          }
        }
        video.addEventListener('seeked', done)
        video.currentTime = time
        setTimeout(() => resolve(null), 4000)
      })

    const run = async () => {
      await new Promise((r) => {
        video.addEventListener('loadeddata', r, { once: true })
        video.addEventListener('error', r, { once: true })
        setTimeout(r, 5000)
      })
      for (const c of clips) {
        if (cancelled) return
        const key = `${Math.round(c.peak)}`
        const img = await grab(Math.max(0, c.peak - 1))
        if (img && !cancelled) setThumbs((t) => ({ ...t, [key]: img }))
      }
    }
    void run()
    return () => {
      cancelled = true
      video.removeAttribute('src')
      video.load()
    }
  }, [src, clips])
  return thumbs
}

export function HighlightsPage() {
  const [phase, setPhase] = useState<Phase>('pick')
  const [video, setVideo] = useState<OpenedVideo | null>(null)
  const [src, setSrc] = useState<string | null>(null)
  const [canPreview, setCanPreview] = useState(true)
  const [over, setOver] = useState(false)
  const [problem, setProblem] = useState('')
  const [progress, setProgress] = useState(0)
  const [envelope, setEnvelope] = useState<Envelope | null>(null)
  const [opts, setOpts] = useState<DetectOptions>({ sensitivity: 'medium', maxClips: 10, before: 10, after: 6 })
  const [countMode, setCountMode] = useState<'auto' | number>('auto')
  const [clips, setClips] = useState<Highlight[]>([])
  const [sel, setSel] = useState(0)
  const [busy, setBusy] = useState('')
  const abort = useRef<AbortController | null>(null)
  const player = useRef<HTMLVideoElement>(null)
  const stopAt = useRef<number | null>(null)

  useEffect(() => () => abort.current?.abort(), [])
  useEffect(
    () => () => {
      if (src) URL.revokeObjectURL(src)
    },
    [src],
  )

  const maxClips = countMode === 'auto' ? autoClipCount(video?.duration ?? 0) : countMode
  const detectOpts = useMemo(() => ({ ...opts, maxClips }), [opts, maxClips])

  // Re-run detection instantly when settings change (no need to decode again).
  useEffect(() => {
    if (!envelope || !video) return
    setClips(detectHighlights(envelope, video.duration, detectOpts))
    setSel(0)
  }, [envelope, video, detectOpts])

  const curve = useMemo(() => {
    if (!envelope) return null
    const ex = excitement(envelope)
    const points = 600
    const step = Math.max(1, Math.floor(ex.length / points))
    const vals: number[] = []
    for (let i = 0; i < ex.length; i += step) {
      let m = 0
      for (let k = i; k < Math.min(ex.length, i + step); k += 1) m = Math.max(m, ex[k])
      vals.push(m)
    }
    const top = Math.max(12, ...vals)
    const d = vals.map((v, i) => `${i ? 'L' : 'M'}${((i / (vals.length - 1)) * 1000).toFixed(1)} ${(64 - (v / top) * 58).toFixed(1)}`).join(' ')
    return d
  }, [envelope])

  const thumbs = useThumbnails(canPreview ? src : null, clips)

  const reset = () => {
    abort.current?.abort()
    setPhase('pick')
    setVideo(null)
    setSrc(null)
    setEnvelope(null)
    setClips([])
    setProblem('')
    setProgress(0)
    setCanPreview(true)
  }

  const onFile = useCallback(async (file: File | null | undefined) => {
    if (!file) return
    setProblem('')
    if (!/\.(mp4|mov|m4v)$/i.test(file.name) && !/^video\/(mp4|quicktime)$/.test(file.type)) {
      setProblem('Use an MP4 or MOV file. WebM and other formats are not supported yet.')
      return
    }
    abort.current?.abort()
    const ctrl = new AbortController()
    abort.current = ctrl
    setPhase('opening')
    try {
      const opened = await openMp4(file, ctrl.signal)
      if (!opened.video) throw new Mp4Error('This file has no video track.')
      if (!opened.audio) throw new Mp4Error('This file has no audio track. Highlights are found from crowd and commentary sound.')
      setVideo(opened)
      setSrc(URL.createObjectURL(file))
      setEnvelope(null)
      setClips([])
      setPhase('ready')
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setProblem(err instanceof Error ? err.message : 'This file could not be opened.')
      setPhase('pick')
    }
  }, [])

  const scan = async () => {
    if (!video) return
    if (envelope) {
      // already analysed: settings changes re-detect instantly
      setPhase('done')
      return
    }
    abort.current?.abort()
    const ctrl = new AbortController()
    abort.current = ctrl
    setProblem('')
    setProgress(0)
    setPhase('scanning')
    try {
      const env = await analyseAudio(video, setProgress, ctrl.signal)
      setEnvelope(env)
      setPhase('done')
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setProblem(err instanceof Error ? err.message : 'The audio could not be analysed.')
      setPhase('ready')
    }
  }

  const play = (index: number) => {
    setSel(index)
    const c = clips[index]
    const v = player.current
    if (!c || !v) return
    stopAt.current = c.end
    v.currentTime = c.start
    void v.play().catch(() => undefined)
  }

  const nudge = (edge: 'start' | 'end', delta: number) => {
    setClips((list) =>
      list.map((c, i) => {
        if (i !== sel || !video) return c
        if (edge === 'start') return { ...c, start: Math.min(c.end - 2, Math.max(0, c.start + delta)) }
        return { ...c, end: Math.max(c.start + 2, Math.min(video.duration, c.end + delta)) }
      }),
    )
  }

  const remove = (index: number) => {
    setClips((list) => list.filter((_, i) => i !== index))
    setSel((s) => Math.max(0, s >= index ? s - 1 : s))
  }

  const downloadOne = async (index: number) => {
    if (!video) return
    setBusy(`one-${index}`)
    try {
      const c = clips[index]
      const { blob } = await exportClip(video, c.start, c.end)
      saveBlob(blob, clipName(video.file, c, index))
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'The clip could not be exported.')
    } finally {
      setBusy('')
    }
  }

  const downloadAll = async () => {
    if (!video || !clips.length) return
    setBusy('all')
    try {
      const files = []
      for (let i = 0; i < clips.length; i += 1) {
        const { blob } = await exportClip(video, clips[i].start, clips[i].end)
        files.push({ name: clipName(video.file, clips[i], i), blob })
      }
      saveBlob(await zipFiles(files), `${baseName(video.file)}-highlights.zip`)
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'The clips could not be exported.')
    } finally {
      setBusy('')
    }
  }

  const current = clips[sel]
  const duration = video?.duration ?? 0
  const pct = (t: number) => `${(t / Math.max(1, duration)) * 100}%`

  return (
    <div>
      <PageHead>
        <div>
          <h1>Highlights</h1>
          <p>Turn a long recording, like a full match, into highlight clips.</p>
        </div>
        <Badge $tone="amber">
          <Trophy size={14} /> Beta
        </Badge>
      </PageHead>

      <Privacy>
        <Laptop size={18} />
        Your video is analysed on this device and never uploaded. Only the audio is read to find the big moments, and
        clips are cut from your file in their original quality.
      </Privacy>

      {(phase === 'pick' || phase === 'opening') && (
        <Card>
          <Drop
            $over={over}
            onDragOver={(e: DragEvent) => {
              e.preventDefault()
              setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e: DragEvent) => {
              e.preventDefault()
              setOver(false)
              void onFile(e.dataTransfer.files?.[0])
            }}
          >
            <span className="ic">
              <Upload size={24} />
            </span>
            <b>{phase === 'opening' ? 'Opening your video…' : 'Choose a full match or long recording'}</b>
            <small>MP4 or MOV, any length. Big files are fine — only the audio is read.</small>
            <input
              type="file"
              accept={ACCEPT}
              disabled={phase === 'opening'}
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                void onFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </Drop>
          {problem && <Problem role="alert">{problem}</Problem>}
        </Card>
      )}

      {video && (phase === 'ready' || phase === 'scanning') && (
        <Card>
          <Setup>
            <div>
              {canPreview && src ? (
                <video src={src} controls preload="metadata" onError={() => setCanPreview(false)} />
              ) : (
                <Monitor>
                  <div className="nopreview">This browser can’t preview this video, but highlights still work.</div>
                </Monitor>
              )}
              <div className="name">{video.file.name}</div>
              <div className="facts">
                <span>{clock(duration)}</span>
                <span>{bytes(video.file.size)}</span>
                {video.video && (
                  <span>
                    {video.video.width}×{video.video.height}
                  </span>
                )}
                {video.video && <span>{video.video.codec.split('.')[0].toUpperCase()}</span>}
              </div>
            </div>

            <div>
              <Label>Number of clips</Label>
              <Seg role="radiogroup" aria-label="Number of clips">
                {(['auto', 5, 10, 15, 20] as const).map((n) => (
                  <button key={n} type="button" aria-pressed={countMode === n} onClick={() => setCountMode(n)}>
                    {n === 'auto' ? `Auto (${autoClipCount(duration)})` : n}
                  </button>
                ))}
              </Seg>

              <Label>
                Sensitivity <small>· how loud a moment must be</small>
              </Label>
              <Seg role="radiogroup" aria-label="Sensitivity">
                {(['low', 'medium', 'high'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={opts.sensitivity === s}
                    onClick={() => setOpts((o) => ({ ...o, sensitivity: s }))}
                  >
                    {s[0].toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </Seg>

              <Label>
                Clip length <small>· seconds before and after the moment</small>
              </Label>
              <Seg role="radiogroup" aria-label="Clip length">
                {(
                  [
                    [8, 4, 'Short'],
                    [10, 6, 'Standard'],
                    [15, 8, 'Long'],
                  ] as const
                ).map(([b, a, label]) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={opts.before === b}
                    onClick={() => setOpts((o) => ({ ...o, before: b, after: a }))}
                  >
                    {label} · {b}s + {a}s
                  </button>
                ))}
              </Seg>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
                <Button type="button" $size="lg" disabled={phase === 'scanning'} onClick={() => void scan()}>
                  <Sparkles size={18} />
                  {phase === 'scanning' ? 'Scanning…' : envelope ? 'Show highlights' : 'Find highlights on this device'}
                </Button>
                <Button type="button" $variant="secondary" $size="lg" onClick={reset}>
                  Choose another file
                </Button>
              </div>
            </div>
          </Setup>

          {phase === 'scanning' && (
            <Panel style={{ marginTop: 18 }}>
              <div className="top">
                <span className="file">
                  <Film size={15} />
                  {video.file.name}
                </span>
                <span className="len">{clock(duration)}</span>
                <span className="stat">
                  <i />
                  Scanning on device · {Math.round(progress * 100)}%
                </span>
              </div>
              <Scan>
                <div className="bar" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <i style={{ width: `${progress * 100}%` }} />
                  <b />
                </div>
                <p>
                  Listening for crowd and commentary surges… reached <strong>{clock(progress * duration)}</strong> of{' '}
                  {clock(duration)}.
                </p>
              </Scan>
            </Panel>
          )}
          {problem && <Problem role="alert">{problem}</Problem>}
        </Card>
      )}

      {video && phase === 'done' && (
        <Panel aria-label="Highlight results">
          <div className="top">
            <span className="file">
              <Film size={15} />
              {video.file.name}
            </span>
            <span className="len">{clock(duration)}</span>
            <span className="stat done">
              <i />
              {clips.length} moment{clips.length === 1 ? '' : 's'} found
            </span>
          </div>

          <Monitor>
            {canPreview && src ? (
              <video
                ref={player}
                src={src}
                controls
                playsInline
                onError={() => setCanPreview(false)}
                onTimeUpdate={(e) => {
                  const v = e.currentTarget
                  if (stopAt.current !== null && v.currentTime >= stopAt.current) {
                    v.pause()
                    stopAt.current = null
                  }
                }}
              />
            ) : (
              <div className="nopreview">This browser can’t play this video. Download the clips to watch them.</div>
            )}
            {current && <span className="chip c-tl">CLIP {sel + 1} / {clips.length}</span>}
            {video.video && (
              <span className="chip c-tr">
                {video.video.height}p · original quality
              </span>
            )}
          </Monitor>

          <Timeline>
            <div className="curve">
              <svg viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden>
                <defs>
                  <linearGradient id="hlfill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#5FD4CF" stopOpacity=".55" />
                    <stop offset="1" stopColor="#5FD4CF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {curve && <path d={`${curve} L1000 64 L0 64Z`} fill="url(#hlfill)" />}
                {curve && <path d={curve} fill="none" stroke="#5FD4CF" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />}
              </svg>
              {clips.map((c, i) => (
                <span
                  key={`r${c.id}`}
                  className={`reg${i === sel ? ' on' : ''}`}
                  style={{ left: pct(c.start), width: pct(c.end - c.start) }}
                />
              ))}
              {clips.map((c, i) => (
                <button
                  key={`m${c.id}`}
                  type="button"
                  className={`mk${i === sel ? ' on' : ''}`}
                  style={{ left: pct(c.peak) }}
                  aria-label={`Highlight ${i + 1} at ${clock(c.peak)}`}
                  onClick={() => play(i)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="ruler">
              <span>0:00</span>
              <span>{clock(duration / 4)}</span>
              <span>{clock(duration / 2)}</span>
              <span>{clock((duration * 3) / 4)}</span>
              <span>{clock(duration)}</span>
            </div>
          </Timeline>

          {current ? (
            <Detail>
              <div className="what">
                <b>Highlight {sel + 1}</b>
                <span>
                  {clock(current.start)} – {clock(current.end)} · {Math.round(current.end - current.start)}s · strength{' '}
                  {current.score}%
                </span>
              </div>
              <span className="trim" aria-label="Adjust start">
                Start
                <button type="button" aria-label="Start 2 seconds earlier" onClick={() => nudge('start', -2)}>
                  −2
                </button>
                <button type="button" aria-label="Start 2 seconds later" onClick={() => nudge('start', 2)}>
                  +2
                </button>
              </span>
              <span className="trim" aria-label="Adjust end">
                End
                <button type="button" aria-label="End 2 seconds earlier" onClick={() => nudge('end', -2)}>
                  −2
                </button>
                <button type="button" aria-label="End 2 seconds later" onClick={() => nudge('end', 2)}>
                  +2
                </button>
              </span>
              <Button type="button" $size="sm" $variant="soft" onClick={() => play(sel)}>
                Play
              </Button>
              <Button type="button" $size="sm" disabled={!!busy} onClick={() => void downloadOne(sel)}>
                <Download size={15} />
                {busy === `one-${sel}` ? 'Cutting…' : 'Download clip'}
              </Button>
            </Detail>
          ) : (
            <Detail>
              <div className="what">
                <b>No big moments found</b>
                <span>Try High sensitivity or more clips.</span>
              </div>
            </Detail>
          )}

          <Bin>
            <div className="bh">
              <b>Highlight clips</b>
              <span>{clips.length} found · change settings above to re-detect instantly</span>
              <span className="sp">
                <button type="button" className="exp ghost" onClick={() => setPhase('ready')}>
                  <RotateCcw size={13} /> Settings
                </button>
                <button type="button" className="exp" disabled={!clips.length || !!busy} onClick={() => void downloadAll()}>
                  <Download size={13} strokeWidth={2.6} />
                  {busy === 'all' ? 'Preparing zip…' : 'Download all (.zip)'}
                </button>
              </span>
            </div>
            <div className="clips">
              {clips.map((c, i) => {
                const thumb = thumbs[`${Math.round(c.peak)}`]
                return (
                  <div
                    key={c.id}
                    role="button"
                    tabIndex={0}
                    className={`clip${i === sel ? ' on' : ''}`}
                    style={{
                      backgroundImage: thumb
                        ? `url(${thumb})`
                        : 'radial-gradient(55% 75% at 28% 35%, #FFC15E66, transparent 62%), linear-gradient(135deg, #0E1C25, #17303D)',
                    }}
                    onClick={() => play(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') play(i)
                    }}
                    aria-label={`Play highlight ${i + 1} at ${clock(c.peak)}`}
                  >
                    <span className="n">{i + 1}</span>
                    <span className="tc">{clock(c.peak)}</span>
                    <button
                      type="button"
                      className="x"
                      aria-label={`Remove highlight ${i + 1}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        remove(i)
                      }}
                    >
                      <X size={14} />
                    </button>
                    <span className="lb">
                      <span>
                        {clock(c.start)}
                        <span className="score">
                          <i style={{ width: `${c.score}%` }} />
                        </span>
                      </span>
                      <small>{Math.round(c.end - c.start)}s</small>
                    </span>
                  </div>
                )
              })}
            </div>
          </Bin>
          {problem && <Problem role="alert">{problem}</Problem>}
        </Panel>
      )}
    </div>
  )
}
