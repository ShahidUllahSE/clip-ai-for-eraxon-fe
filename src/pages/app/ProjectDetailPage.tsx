import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import {
  AiProcessingOverlay,
  isProjectProcessing,
} from '@/components/app/AiProcessingOverlay'
import { EditResultsPanel } from '@/components/app/EditResultsPanel'
import {
  Button,
  ConfirmModal,
  ErrorText,
  HelpText,
  Input,
  Skeleton,
} from '@/components/ui'
import { projectsApi } from '@/api'
import { useProjects } from '@/context/ProjectsContext'
import { ROUTES } from '@/constants'
import type { RemovedMistake, VideoProject } from '@/types/app'
import {
  formatBytes,
  formatDuration,
  modeLabel,
  optionsSummary,
  statusTone,
} from '@/utils/video'

/** Stable key for a removed-mistake stretch (source timeline). */
const mistakeKey = (m: { start: number; end: number }) =>
  `${m.start.toFixed(2)}-${m.end.toFixed(2)}`

type Span = { start: number; end: number }
type ManualState = { add: Span[]; remove: Span[] }

const MistakesCard = styled.div`
  margin-top: 0.85rem;
  padding: 1.1rem 1.2rem;
  border-radius: 14px;
  border: 1px solid rgba(124, 58, 237, 0.14);
  background: #fbfaff;
  display: grid;
  gap: 0.9rem;

  > strong {
    font-size: 1rem;
    color: #1e1b4b;
  }
`

const SectionLabel = styled.div`
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #6b7280;
`

const MistakeList = styled.div`
  display: grid;
  gap: 0.4rem;
`

const MistakeRow = styled.div`
  display: grid;
  grid-template-columns: auto auto 1fr;
  gap: 0.7rem;
  align-items: center;
  padding: 0.45rem 0.6rem;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.2);
  font-size: 0.85rem;
  color: #1f2937;
  cursor: default;

  input[type='checkbox'] {
    width: 1rem;
    height: 1rem;
    accent-color: #7c3aed;
    cursor: pointer;
  }
`

const TimePill = styled.span`
  padding: 0.18rem 0.55rem;
  border-radius: 999px;
  background: rgba(124, 58, 237, 0.1);
  color: #5b21b6;
  font-weight: 600;
  font-size: 0.78rem;
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    background: rgba(124, 58, 237, 0.18);
  }
`

const MistakeText = styled.span`
  color: #374151;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const RangeRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
`

const Field = styled.label`
  display: grid;
  gap: 0.3rem;
  font-size: 0.75rem;
  color: #6b7280;
`

const ButtonRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;

  > * {
    width: 100%;
  }
`

const ManualList = styled.div`
  display: grid;
  gap: 0.4rem;
`

const ManualRow = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.6rem;
  align-items: center;
  padding: 0.4rem 0.6rem;
  border-radius: 10px;
  background: #ffffff;
  border: 1px dashed rgba(124, 58, 237, 0.3);
  font-size: 0.85rem;
  color: #1f2937;
`

const ActionTag = styled.span<{ $add?: boolean }>`
  padding: 0.15rem 0.5rem;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  background: ${({ $add }) => ($add ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.1)')};
  color: ${({ $add }) => ($add ? '#047857' : '#b91c1c')};
`

const fade = keyframes`
  from { opacity: 0; transform: translateY(0.35rem); }
  to { opacity: 1; transform: translateY(0); }
`

const Page = styled.div`
  animation: ${fade} 0.35s ease both;
  max-width: 72rem;
`

const TopBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  margin-bottom: 1rem;
`

const Back = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`

const HeaderBlock = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem 1.25rem;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`

const TitleWrap = styled.div`
  min-width: 0;
  flex: 1;
`

const Title = styled.h1`
  margin: 0;
  font-size: clamp(1.25rem, 2.4vw, 1.65rem);
  letter-spacing: -0.03em;
  line-height: 1.25;
  overflow-wrap: anywhere;
`

const MetaLine = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.65rem;
  margin-top: 0.45rem;
`

const Badge = styled.span<{ $tone: 'neutral' | 'active' | 'ok' | 'bad' }>`
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  background: ${({ theme, $tone }) => {
    if ($tone === 'ok') return 'rgba(46, 158, 91, 0.12)'
    if ($tone === 'bad') return 'rgba(255, 122, 61, 0.1)'
    if ($tone === 'active') return theme.colors.primarySoft
    return theme.colors.elevated
  }};
  color: ${({ theme, $tone }) => {
    if ($tone === 'ok') return theme.colors.success
    if ($tone === 'bad') return theme.colors.error
    if ($tone === 'active') return theme.colors.primary
    return theme.colors.textMuted
  }};
`

const Chip = styled.span`
  display: inline-flex;
  padding: 0.18rem 0.5rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textMuted};
  background: ${({ theme }) => theme.colors.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
`

const HeaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

const ProcessBanner = styled.div`
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: 0.85rem;
  padding: 0.65rem 0.85rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.primaryMuted};
  background: ${({ theme }) => theme.colors.primarySoft};
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.8125rem;
  font-weight: 650;
`

const PulseDot = styled.span`
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.primary};
  animation: processPulse 1.4s ease-out infinite;

  @keyframes processPulse {
    0% {
      box-shadow: 0 0 0 0 rgba(109, 40, 217, 0.45);
    }
    70% {
      box-shadow: 0 0 0 0.45rem rgba(109, 40, 217, 0);
    }
    100% {
      box-shadow: 0 0 0 0 rgba(109, 40, 217, 0);
    }
  }
`

const Studio = styled.div`
  display: grid;
  gap: 0.85rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: minmax(0, 1.05fr) minmax(17rem, 0.95fr);
    align-items: start;
  }
`

const Panel = styled.section`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 1rem;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  overflow: hidden;
`

const PanelHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.7rem 0.9rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.elevated};
`

const PanelTitle = styled.h2`
  margin: 0;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`

const PanelBody = styled.div`
  padding: 0.85rem;
`

const PreviewStage = styled.div`
  display: grid;
  place-items: center;
  padding: 0.75rem;
  background:
    radial-gradient(ellipse 70% 55% at 50% 40%, rgba(15, 139, 141, 0.12), transparent 65%),
    #0f0f14;
`

const VideoBox = styled.div`
  position: relative;
  width: min(100%, 18.5rem);
  overflow: hidden;
  border-radius: 0.85rem;
  background: #000;
  aspect-ratio: 9 / 16;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);

  video {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }

  video[data-dimmed='true'] {
    filter: blur(1.5px) brightness(0.55) saturate(0.85);
    transform: scale(1.02);
  }
`

const MediaLoading = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  gap: 0.55rem;
  background: rgba(12, 12, 16, 0.55);
  color: #f8fafc;
  font-size: 0.78rem;
  font-weight: 650;
  letter-spacing: 0.02em;
  pointer-events: none;

  &::before {
    content: '';
    width: 1.45rem;
    height: 1.45rem;
    border-radius: 50%;
    border: 2px solid rgba(248, 250, 252, 0.25);
    border-top-color: #c4b5fd;
    animation: mediaSpin 0.75s linear infinite;
  }

  @keyframes mediaSpin {
    to {
      transform: rotate(360deg);
    }
  }
`

const PreviewFoot = styled.p`
  margin: 0.65rem 0 0;
  text-align: center;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.textMuted};
`

const SideStack = styled.div`
  display: grid;
  gap: 0.85rem;
`

const Facts = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
`

const Fact = styled.div`
  padding: 0.55rem 0.65rem;
  border-radius: 0.65rem;
  background: ${({ theme }) => theme.colors.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  min-width: 0;
`

const FactLabel = styled.p`
  margin: 0;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`

const FactValue = styled.p`
  margin: 0.2rem 0 0;
  font-size: 0.8125rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const TitleField = styled.label`
  display: grid;
  gap: 0.35rem;
  margin-top: 0.75rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};

  input {
    font-size: 0.9rem;
    font-weight: 500;
    text-transform: none;
    letter-spacing: 0;
  }
`

const ActionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: 0.75rem;
`

const OptionChips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
`

const OptionChip = styled.span`
  display: inline-flex;
  padding: 0.28rem 0.55rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
  background: ${({ theme }) => theme.colors.primarySoft};
  border: 1px solid ${({ theme }) => theme.colors.primaryMuted};
`

function seededProject(
  id: string,
  state: unknown,
): VideoProject | undefined {
  if (!state || typeof state !== 'object' || !('project' in state)) return
  const project = (state as { project?: VideoProject }).project
  return project?.id === id ? project : undefined
}

function ProjectDetailSkeleton() {
  return (
    <Page aria-busy="true" aria-label="Loading project">
      <TopBar>
        <Back to={ROUTES.dashboard}>← Dashboard</Back>
      </TopBar>
      <HeaderBlock>
        <TitleWrap>
          <Skeleton $w="16rem" $h="1.6rem" />
          <MetaLine>
            <Skeleton $w="4.5rem" $h="1.2rem" $r="999px" />
            <Skeleton $w="5.5rem" $h="1.2rem" $r="999px" />
            <Skeleton $w="3.5rem" $h="1.2rem" $r="999px" />
          </MetaLine>
        </TitleWrap>
      </HeaderBlock>
      <Studio>
        <Panel>
          <PanelHead>
            <Skeleton $w="7rem" $h="0.7rem" />
          </PanelHead>
          <PreviewStage>
            <VideoBox>
              <Skeleton $h="100%" $r="0" $tone="dark" />
            </VideoBox>
          </PreviewStage>
        </Panel>
        <SideStack>
          <Panel>
            <PanelHead>
              <Skeleton $w="4.5rem" $h="0.7rem" />
            </PanelHead>
            <PanelBody>
              <Facts>
                {Array.from({ length: 6 }, (_, i) => (
                  <Fact key={i}>
                    <Skeleton $w="3.2rem" $h="0.55rem" />
                    <Skeleton $w="70%" $h="0.85rem" $mt="0.35rem" />
                  </Fact>
                ))}
              </Facts>
            </PanelBody>
          </Panel>
        </SideStack>
      </Studio>
    </Page>
  )
}

export function ProjectDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const {
    get,
    fetchById,
    upsert,
    updateTitle,
    remove,
    process,
    retry,
    resume,
    processingIds,
    loading: listLoading,
  } = useProjects()
  const fromSubmit = seededProject(id, location.state)
  const project = get(id) ?? fromSubmit
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [lookupDone, setLookupDone] = useState(Boolean(project))
  const [mediaReady, setMediaReady] = useState(false)
  // null = use what the last render already has; set once the client ticks boxes
  const [putBackKeys, setPutBackKeys] = useState<string[] | null>(null)
  // Suggested (not auto-cut) mistakes the client wants cut on re-render
  const [cutSuggestKeys, setCutSuggestKeys] = useState<string[]>([])
  // Manual add-back / cut-out ranges; null = use what the last render has
  const [manualDraft, setManualDraft] = useState<ManualState | null>(null)
  const [rangeStart, setRangeStart] = useState('')
  const [rangeEnd, setRangeEnd] = useState('')
  const [rerendering, setRerendering] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  // Status wins over processingIds — otherwise Completed still shows the AI
  // spinner while the poll loop finishes clearing the id.
  const processing = isProjectProcessing(project?.status ?? '')
  const awaitingPoll =
    !processing &&
    processingIds.has(id) &&
    project?.status !== 'Completed' &&
    project?.status !== 'Failed'

  useEffect(() => {
    if (fromSubmit) upsert(fromSubmit)
  }, [fromSubmit, upsert])

  useEffect(() => {
    let cancelled = false
    void fetchById(id).then((found) => {
      if (cancelled) return
      setLookupDone(true)
      if (!found && fromSubmit) upsert(fromSubmit)
      // The project may already be mid-render server-side with no active
      // poll loop in this tab (fresh page load / refresh) — reattach one
      // instead of leaving the UI stuck on a stale status forever.
      if (found && isProjectProcessing(found.status)) void resume(id)
    })
    return () => {
      cancelled = true
    }
  }, [id, fetchById, fromSubmit, upsert, resume])

  useEffect(() => {
    if (project) setTitle(project.generatedTitle || project.title)
  }, [project])

  const mediaUrl =
    project?.status === 'Completed' && project.outputUrl
      ? project.outputUrl
      : project?.previewUrl || project?.outputUrl

  // Hooks must run in the same order every render, so they sit above the
  // early returns below (the project can arrive after the first render).
  useEffect(() => {
    setMediaReady(false)
  }, [mediaUrl])

  useEffect(() => {
    if (!mediaUrl || processing || project?.status !== 'Completed') return
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'video'
    link.href = mediaUrl
    document.head.appendChild(link)
    return () => {
      link.remove()
    }
  }, [mediaUrl, processing, project?.status])

  if (!project) {
    if (listLoading || !lookupDone) {
      return <ProjectDetailSkeleton />
    }
    return (
      <Page>
        <TopBar>
          <Back to={ROUTES.dashboard}>← Dashboard</Back>
        </TopBar>
        <Title>Project not found</Title>
      </Page>
    )
  }

  const tone = statusTone(project.status)

  const onMediaReady = () => {
    setMediaReady(true)
    const el = videoRef.current
    if (!el || processing) return
    // Start playback as soon as enough data is buffered for smooth start.
    void el.play().catch(() => {
      /* autoplay may be blocked — controls still work */
    })
  }

  const removedSeconds =
    typeof project.analysis?.removedSeconds === 'number'
      ? project.analysis.removedSeconds
      : undefined
  const outputDuration =
    typeof project.analysis?.outputDurationSeconds === 'number'
      ? project.analysis.outputDurationSeconds
      : undefined
  const editNotes = Array.isArray(project.analysis?.notes)
    ? project.analysis.notes
    : Array.isArray(project.editPlan?.notes)
      ? project.editPlan.notes
      : []
  const optionLines = optionsSummary(project.options ?? {})

  const removedMistakes: RemovedMistake[] = project.analysis?.removedMistakes ?? []
  const suggestedMistakes: RemovedMistake[] =
    project.analysis?.suggestedMistakes ?? []
  const savedPutBack = (project.restoreMistakes ?? []).map(mistakeKey)
  const putBack = putBackKeys ?? savedPutBack
  const putBackChanged =
    [...putBack].sort().join('|') !== [...savedPutBack].sort().join('|')
  const suggestChanged = cutSuggestKeys.length > 0

  const savedManual: ManualState = project.manualEdits ?? { add: [], remove: [] }
  const manual: ManualState = manualDraft ?? savedManual
  const manualChanged = JSON.stringify(manual) !== JSON.stringify(savedManual)
  const canEditCuts =
    project.status === 'Completed' &&
    (project.mode === 'talking-head' || project.mode === 'rapid-cut')

  const addManualRange = (kind: keyof ManualState) => {
    const start = Number(rangeStart)
    const end = Number(rangeEnd)
    const length = project.durationSeconds || 0
    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end > length ||
      end - start < 0.2
    ) {
      setError(
        `Enter a start and end inside the clip (0–${length.toFixed(1)}s), at least 0.2s apart.`,
      )
      return
    }
    setError('')
    setManualDraft({ ...manual, [kind]: [...manual[kind], { start, end }] })
    setRangeStart('')
    setRangeEnd('')
  }

  const removeManualRange = (kind: keyof ManualState, index: number) => {
    setManualDraft({
      ...manual,
      [kind]: manual[kind].filter((_, i) => i !== index),
    })
  }

  const onRerender = async () => {
    setError('')
    setRerendering(true)
    try {
      const restore = removedMistakes
        .filter((m) => putBack.includes(mistakeKey(m)))
        .map((m) => ({ start: m.start, end: m.end }))
      const extraRemove = suggestedMistakes
        .filter((m) => cutSuggestKeys.includes(mistakeKey(m)))
        .map((m) => ({ start: m.start, end: m.end }))
      const mergedManual: ManualState = {
        add: manual.add,
        remove: [...manual.remove, ...extraRemove],
      }
      await projectsApi.rerender(
        project.id,
        { restoreMistakes: restore, manualEdits: mergedManual },
        upsert,
      )
      setPutBackKeys(null)
      setCutSuggestKeys([])
      setManualDraft(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not re-render.')
    } finally {
      setRerendering(false)
    }
  }

  const onSaveTitle = async () => {
    setError('')
    setSaved(false)
    try {
      await updateTitle(project.id, title.trim() || project.generatedTitle)
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save title.')
    }
  }

  const onDownload = async () => {
    if (downloading) return
    setError('')
    setDownloading(true)
    try {
      await projectsApi.download(
        project.id,
        project.generatedTitle || project.outputFilename || 'export.mp4',
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download.')
    } finally {
      setDownloading(false)
    }
  }

  const onDelete = async () => {
    const id = project.id
    setDeleting(true)
    setDeleteOpen(false)
    navigate(ROUTES.dashboard, { replace: true })
    try {
      await remove(id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete.')
      setDeleting(false)
    }
  }

  return (
    <Page>
      <TopBar>
        <Back to={ROUTES.dashboard}>← Dashboard</Back>
      </TopBar>

      <HeaderBlock>
        <TitleWrap>
          <Title>{project.generatedTitle || project.title}</Title>
          <MetaLine>
            <Badge $tone={tone}>{project.status}</Badge>
            <Chip>{modeLabel(project.mode)}</Chip>
            <Chip>{formatDuration(project.durationSeconds)}</Chip>
            <Chip>{formatBytes(project.fileSize)}</Chip>
            {typeof removedSeconds === 'number' && removedSeconds > 0.4 && (
              <Chip>−{removedSeconds.toFixed(1)}s cut</Chip>
            )}
          </MetaLine>
        </TitleWrap>
        <HeaderActions>
          {project.status === 'Completed' && (
            <Button
              type="button"
              disabled={downloading}
              onClick={() => void onDownload()}
            >
              {downloading ? 'Downloading…' : 'Download MP4'}
            </Button>
          )}
          {(project.status === 'Uploaded' || project.status === 'Failed') &&
            !processing && (
              <Button
                type="button"
                onClick={() =>
                  void (project.status === 'Failed'
                    ? retry(project.id)
                    : process(project.id))
                }
              >
                {project.status === 'Failed' ? 'Retry' : 'Start processing'}
              </Button>
            )}
        </HeaderActions>
      </HeaderBlock>

      {processing && (
        <ProcessBanner>
          <PulseDot aria-hidden />
          AI is processing your video — live status updates
        </ProcessBanner>
      )}

      {error && <ErrorText>{error}</ErrorText>}
      {project.errorMessage && project.status === 'Failed' && (
        <ErrorText>{project.errorMessage}</ErrorText>
      )}

      <Studio>
        <div>
          <Panel>
            <PanelHead>
              <PanelTitle>
                {processing ? 'Processing preview' : 'Export preview'}
              </PanelTitle>
              {project.status === 'Completed' && <Chip>Edited MP4</Chip>}
            </PanelHead>
            <PreviewStage>
              {mediaUrl ? (
                <VideoBox>
                  <video
                    key={mediaUrl}
                    ref={videoRef}
                    src={mediaUrl}
                    controls={!processing}
                    playsInline
                    preload="auto"
                    muted={processing}
                    data-dimmed={processing ? 'true' : 'false'}
                    onLoadedData={onMediaReady}
                    onCanPlay={onMediaReady}
                    onError={() => setMediaReady(true)}
                  />
                  {processing || awaitingPoll ? (
                    <AiProcessingOverlay
                      status={project.status}
                      progress={project.progressPercent}
                    />
                  ) : (
                    project.status === 'Completed' &&
                    !mediaReady && (
                      <MediaLoading>Loading export…</MediaLoading>
                    )
                  )}
                </VideoBox>
              ) : processing || awaitingPoll ? (
                <VideoBox>
                  <AiProcessingOverlay
                    status={project.status}
                    progress={project.progressPercent}
                  />
                </VideoBox>
              ) : (
                <HelpText>No preview file available yet.</HelpText>
              )}
            </PreviewStage>
            {project.status === 'Completed' && (
              <PanelBody>
                <PreviewFoot>
                  {project.outputUrl
                    ? 'This is your finished social export — ready to download.'
                    : 'Edited file missing — re-run processing.'}
                </PreviewFoot>
              </PanelBody>
            )}
          </Panel>

          {editNotes.length > 0 && project.status === 'Completed' && (
            <div style={{ marginTop: '0.85rem' }}>
              <EditResultsPanel
                notes={editNotes}
                removedSeconds={removedSeconds}
                outputDuration={outputDuration}
              />
            </div>
          )}

        </div>

        <SideStack>
          {canEditCuts && (
            <MistakesCard>
              <strong>Edit cuts</strong>
              {removedMistakes.length > 0 && (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <SectionLabel>Removed mistakes</SectionLabel>
                  <HelpText style={{ margin: 0, fontSize: '0.75rem' }}>
                    Check a stretch to put it back on re-render.
                  </HelpText>
                  <MistakeList>
                    {removedMistakes.map((m) => {
                      const key = mistakeKey(m)
                      return (
                        <MistakeRow key={key}>
                          <input
                            type="checkbox"
                            aria-label="Put this stretch back"
                            checked={putBack.includes(key)}
                            onChange={(e) =>
                              setPutBackKeys(
                                e.target.checked
                                  ? [...putBack, key]
                                  : putBack.filter((k) => k !== key),
                              )
                            }
                          />
                          <TimePill
                            role="button"
                            title="Fill the time boxes with this stretch"
                            onClick={() => {
                              setRangeStart(m.start.toFixed(2))
                              setRangeEnd(m.end.toFixed(2))
                            }}
                          >
                            {m.start.toFixed(1)}s–{m.end.toFixed(1)}s
                          </TimePill>
                          <MistakeText>{m.text || '(no words)'}</MistakeText>
                        </MistakeRow>
                      )
                    })}
                  </MistakeList>
                </div>
              )}

              {suggestedMistakes.length > 0 && (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <SectionLabel>Suggested cuts</SectionLabel>
                  <HelpText style={{ margin: 0, fontSize: '0.75rem' }}>
                    Possible mistakes left in on purpose. Check to cut them out
                    on re-render.
                  </HelpText>
                  <MistakeList>
                    {suggestedMistakes.map((m) => {
                      const key = mistakeKey(m)
                      return (
                        <MistakeRow key={`suggest-${key}`}>
                          <input
                            type="checkbox"
                            aria-label="Cut this suggested stretch"
                            checked={cutSuggestKeys.includes(key)}
                            onChange={(e) =>
                              setCutSuggestKeys(
                                e.target.checked
                                  ? [...cutSuggestKeys, key]
                                  : cutSuggestKeys.filter((k) => k !== key),
                              )
                            }
                          />
                          <TimePill
                            role="button"
                            title="Fill the time boxes with this stretch"
                            onClick={() => {
                              setRangeStart(m.start.toFixed(2))
                              setRangeEnd(m.end.toFixed(2))
                            }}
                          >
                            {m.start.toFixed(1)}s–{m.end.toFixed(1)}s
                          </TimePill>
                          <MistakeText>{m.text || '(no words)'}</MistakeText>
                        </MistakeRow>
                      )
                    })}
                  </MistakeList>
                </div>
              )}

              <div style={{ display: 'grid', gap: '0.5rem' }}>
                <SectionLabel>Add or cut by time</SectionLabel>
                <HelpText style={{ margin: 0, fontSize: '0.75rem' }}>
                  Click a removed stretch to fill the times, or type your own.
                  Clip length: {(project.durationSeconds || 0).toFixed(1)}s.
                </HelpText>
                <RangeRow>
                  <Field>
                    Start (s)
                    <Input
                      type="number"
                      min={0}
                      step={0.1}
                      placeholder="e.g. 12.9"
                      value={rangeStart}
                      onChange={(e) => setRangeStart(e.target.value)}
                    />
                  </Field>
                  <Field>
                    End (s)
                    <Input
                      type="number"
                      min={0}
                      step={0.1}
                      placeholder="e.g. 14.3"
                      value={rangeEnd}
                      onChange={(e) => setRangeEnd(e.target.value)}
                    />
                  </Field>
                </RangeRow>
                <ButtonRow>
                  <Button
                    $variant="secondary"
                    onClick={() => addManualRange('add')}
                  >
                    Add back
                  </Button>
                  <Button
                    $variant="secondary"
                    onClick={() => addManualRange('remove')}
                  >
                    Cut out
                  </Button>
                </ButtonRow>
              </div>

              {(manual.add.length > 0 || manual.remove.length > 0) && (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <SectionLabel>Pending edits</SectionLabel>
                  <ManualList>
                    {(['add', 'remove'] as const).flatMap((kind) =>
                      manual[kind].map((r, i) => (
                        <ManualRow key={`${kind}-${r.start}-${r.end}-${i}`}>
                          <ActionTag $add={kind === 'add'}>
                            {kind === 'add' ? 'Add back' : 'Cut out'}
                          </ActionTag>
                          <span>
                            {r.start.toFixed(1)}s–{r.end.toFixed(1)}s
                          </span>
                          <Button
                            $variant="ghost"
                            onClick={() => removeManualRange(kind, i)}
                          >
                            Remove
                          </Button>
                        </ManualRow>
                      )),
                    )}
                  </ManualList>
                </div>
              )}

              <Button
                $variant="primary"
                disabled={
                  (!putBackChanged && !manualChanged && !suggestChanged) ||
                  rerendering
                }
                onClick={onRerender}
                style={{ width: '100%' }}
              >
                {rerendering ? 'Re-rendering…' : 'Re-render with changes'}
              </Button>
            </MistakesCard>
          )}
          <Panel>
            <PanelHead>
              <PanelTitle>Project</PanelTitle>
            </PanelHead>
            <PanelBody>
              <Facts>
                <Fact>
                  <FactLabel>Mode</FactLabel>
                  <FactValue title={modeLabel(project.mode)}>
                    {modeLabel(project.mode)}
                  </FactValue>
                </Fact>
                <Fact>
                  <FactLabel>Aspect</FactLabel>
                  <FactValue>
                    {project.options?.aspectRatio || '9:16'}
                  </FactValue>
                </Fact>
                <Fact>
                  <FactLabel>Source</FactLabel>
                  <FactValue title={project.originalFilename}>
                    {project.originalFilename}
                  </FactValue>
                </Fact>
                <Fact>
                  <FactLabel>Created</FactLabel>
                  <FactValue>
                    {new Date(project.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </FactValue>
                </Fact>
                <Fact>
                  <FactLabel>Output</FactLabel>
                  <FactValue title={project.outputFilename}>
                    {project.outputFilename || '—'}
                  </FactValue>
                </Fact>
                <Fact>
                  <FactLabel>Length</FactLabel>
                  <FactValue>
                    {typeof outputDuration === 'number'
                      ? formatDuration(outputDuration)
                      : formatDuration(project.durationSeconds)}
                  </FactValue>
                </Fact>
              </Facts>

              <TitleField>
                AI title
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={
                    project.status !== 'Completed' &&
                    project.status !== 'Failed' &&
                    project.status !== 'Uploaded'
                  }
                />
              </TitleField>
              {saved && (
                <HelpText style={{ marginTop: '0.35rem' }}>Title saved.</HelpText>
              )}

              <ActionRow>
                <Button
                  type="button"
                  $variant="secondary"
                  onClick={() => void onSaveTitle()}
                >
                  Save title
                </Button>
                {project.status === 'Completed' && (
                  <Button
                    type="button"
                    disabled={downloading}
                    onClick={() => void onDownload()}
                  >
                    {downloading ? 'Downloading…' : 'Download'}
                  </Button>
                )}
                <Button
                  type="button"
                  $variant="ghost"
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete
                </Button>
              </ActionRow>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead>
              <PanelTitle>Applied options</PanelTitle>
            </PanelHead>
            <PanelBody>
              <OptionChips>
                {optionLines.map((line) => (
                  <OptionChip key={line}>{line}</OptionChip>
                ))}
              </OptionChips>
            </PanelBody>
          </Panel>
        </SideStack>
      </Studio>

      <ConfirmModal
        open={deleteOpen}
        danger
        busy={deleting}
        title="Delete this video?"
        description="The project, source file, and export will be removed. This cannot be undone."
        detail={project.generatedTitle || project.title}
        confirmLabel="Delete video"
        cancelLabel="Keep video"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => void onDelete()}
      />
    </Page>
  )
}
