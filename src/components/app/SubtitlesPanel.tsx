import { useCallback, useEffect, useMemo, useState } from 'react'
import styled, { keyframes } from 'styled-components'
import { Captions, Check, Copy, Download, RotateCcw, Search } from 'lucide-react'
import { subtitlesApi } from '@/api'
import { Badge, Button, type BadgeTone } from '@/components/ui'
import type { ProjectSubtitles, SubtitleFormat, SubtitleStatus } from '@/types/app'

/**
 * Subtitles extracted automatically when the video was uploaded.
 * Shows progress, the timed lines, and SRT / VTT / TXT downloads.
 */

const POLL_MS = 4000

const STATUS: Record<SubtitleStatus, { label: string; tone: BadgeTone }> = {
  none: { label: 'Not extracted', tone: 'mist' },
  queued: { label: 'Queued', tone: 'teal' },
  processing: { label: 'Extracting…', tone: 'teal' },
  ready: { label: 'Ready', tone: 'kept' },
  empty: { label: 'No speech', tone: 'amber' },
  skipped: { label: 'Skipped', tone: 'amber' },
  failed: { label: 'Failed', tone: 'cut' },
}

const shimmer = keyframes`
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
`

const Card = styled.section`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 20px 22px 22px;
`

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 12px;

  .ic {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primaryDeep};
    flex: none;
  }

  h3 {
    font-size: 18px;
  }

  p {
    font-size: 13px;
    color: ${({ theme }) => theme.colors.mist};
  }

  .grow {
    flex: 1;
    min-width: 160px;
  }
`

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 16px;

  .search {
    position: relative;
    flex: 1 1 180px;
  }

  .search svg {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: ${({ theme }) => theme.colors.mist};
    pointer-events: none;
  }

  .search input {
    width: 100%;
    padding: 8px 12px 8px 34px;
    border-radius: 999px;
    border: 1.5px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.background};
    font-size: 14px;

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.colors.primary};
      background: ${({ theme }) => theme.colors.white};
    }
  }
`

const Lines = styled.ol`
  margin-top: 14px;
  max-height: 340px;
  overflow-y: auto;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.background};

  li {
    display: grid;
    grid-template-columns: 92px minmax(0, 1fr);
    gap: 12px;
    padding: 9px 14px;
    font-size: 14.5px;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }

  li:first-child {
    border-top: 0;
  }

  time {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 12px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.primaryDeep};
    padding-top: 2px;
    white-space: nowrap;
  }

  mark {
    background: #ffe69a;
    border-radius: 3px;
    padding: 0 1px;
  }
`

const Foot = styled.p`
  margin-top: 10px;
  font-size: 12.5px;
  color: ${({ theme }) => theme.colors.mist};
`

const Working = styled.div`
  margin-top: 16px;
  display: grid;
  gap: 8px;

  span {
    height: 12px;
    border-radius: 6px;
    background: linear-gradient(90deg, #e3eeee 0%, #f3f8f8 40%, #e3eeee 80%);
    background-size: 200% 100%;
    animation: ${shimmer} 1.4s linear infinite;
  }

  p {
    font-size: 14px;
    color: ${({ theme }) => theme.colors.inkSoft};
    margin-top: 4px;
  }
`

const Message = styled.div<{ $tone?: 'cut' | 'amber' | 'mist' }>`
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 14px;
  background: ${({ theme, $tone }) =>
    $tone === 'cut' ? theme.colors.accentSoft : $tone === 'amber' ? theme.colors.warningSoft : theme.colors.background};
  color: ${({ theme, $tone }) =>
    $tone === 'cut' ? theme.colors.accentText : $tone === 'amber' ? theme.colors.warningText : theme.colors.inkSoft};

  span {
    flex: 1;
    min-width: 200px;
  }
`

function clock(seconds: number) {
  const s = Math.max(0, seconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  const tenth = Math.floor((s % 1) * 10)
  const mm = String(m).padStart(h ? 2 : 1, '0')
  return `${h ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}.${tenth}`
}

function highlight(text: string, query: string) {
  if (!query) return text
  const i = text.toLowerCase().indexOf(query.toLowerCase())
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  )
}

export function SubtitlesPanel({ projectId, fileBase }: { projectId: string; fileBase: string }) {
  const [subs, setSubs] = useState<ProjectSubtitles | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string>('')
  const [copied, setCopied] = useState(false)
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    try {
      setSubs(await subtitlesApi.get(projectId))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load subtitles.')
    }
  }, [projectId])

  useEffect(() => {
    void load()
  }, [load])

  // Poll while extraction is running.
  const active = subs?.status === 'queued' || subs?.status === 'processing'
  useEffect(() => {
    if (!active) return
    const t = setInterval(() => void load(), POLL_MS)
    return () => clearInterval(t)
  }, [active, load])

  const filtered = useMemo(() => {
    const cues = subs?.cues ?? []
    const q = query.trim().toLowerCase()
    return q ? cues.filter((c) => c.text.toLowerCase().includes(q)) : cues
  }, [subs, query])

  const extract = async () => {
    setBusy('extract')
    try {
      setSubs(await subtitlesApi.extract(projectId))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start extraction.')
    } finally {
      setBusy('')
    }
  }

  const download = async (format: SubtitleFormat) => {
    setBusy(format)
    try {
      await subtitlesApi.download(projectId, format, fileBase)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed.')
    } finally {
      setBusy('')
    }
  }

  const copy = async () => {
    const text = subs?.cues.map((c) => c.text).join(' ') || subs?.transcript || ''
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Copy is blocked by the browser. Download the TXT file instead.')
    }
  }

  const status = subs?.status ?? 'queued'
  const meta = STATUS[status]
  const lastEnd = subs?.cues.length ? subs.cues[subs.cues.length - 1].end : 0

  return (
    <Card aria-labelledby="subs-title">
      <Head>
        <span className="ic" aria-hidden>
          <Captions size={19} />
        </span>
        <div className="grow">
          <h3 id="subs-title">Subtitles</h3>
          <p>Extracted automatically from your uploaded video.</p>
        </div>
        {subs && <Badge $tone={meta.tone}>{meta.label}</Badge>}
      </Head>

      {!subs && !error && (
        <Working aria-busy="true">
          <span style={{ width: '80%' }} />
          <span style={{ width: '62%' }} />
        </Working>
      )}

      {active && (
        <Working aria-live="polite">
          <span style={{ width: '86%' }} />
          <span style={{ width: '70%' }} />
          <span style={{ width: '78%' }} />
          <p>Listening to your upload and writing timed subtitle lines. This usually takes under a minute.</p>
        </Working>
      )}

      {status === 'ready' && subs && (
        <>
          <Toolbar>
            {(['srt', 'vtt', 'txt'] as const).map((f) => (
              <Button
                key={f}
                type="button"
                $size="sm"
                $variant={f === 'srt' ? 'primary' : 'secondary'}
                disabled={!!busy}
                onClick={() => void download(f)}
              >
                <Download size={15} />
                {busy === f ? 'Preparing…' : f.toUpperCase()}
              </Button>
            ))}
            <Button type="button" $size="sm" $variant="soft" onClick={() => void copy()}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied' : 'Copy text'}
            </Button>
            <label className="search">
              <Search size={15} />
              <input
                type="search"
                value={query}
                placeholder="Search the transcript"
                aria-label="Search the transcript"
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </Toolbar>
          <Lines aria-label="Subtitle lines">
            {filtered.map((c, i) => (
              <li key={`${c.start}-${i}`}>
                <time>{clock(c.start)}</time>
                <span>{highlight(c.text, query.trim())}</span>
              </li>
            ))}
            {!filtered.length && (
              <li>
                <time>—</time>
                <span>No lines match “{query}”.</span>
              </li>
            )}
          </Lines>
          <Foot>
            {subs.cueCount} lines · {clock(lastEnd)} of speech · timed to your original upload. SRT and VTT
            work in YouTube, TikTok, Premiere, CapCut and most players.
          </Foot>
        </>
      )}

      {status === 'none' && (
        <Message $tone="mist">
          <span>This video was uploaded before automatic subtitles were turned on.</span>
          <Button type="button" $size="sm" disabled={!!busy} onClick={() => void extract()}>
            <Captions size={15} />
            {busy === 'extract' ? 'Starting…' : 'Extract subtitles'}
          </Button>
        </Message>
      )}

      {(status === 'failed' || status === 'empty' || status === 'skipped') && (
        <Message $tone={status === 'failed' ? 'cut' : 'amber'}>
          <span>{subs?.error || 'Subtitles could not be extracted for this video.'}</span>
          <Button type="button" $size="sm" $variant="secondary" disabled={!!busy} onClick={() => void extract()}>
            <RotateCcw size={15} />
            {busy === 'extract' ? 'Starting…' : 'Try again'}
          </Button>
        </Message>
      )}

      {error && (
        <Message $tone="cut">
          <span>{error}</span>
        </Message>
      )}
    </Card>
  )
}
