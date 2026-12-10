/** Domain types for the ClipAI app (ready to mirror API payloads). */

export type PlanId = 'basic' | 'standard' | 'pro' | 'unlimited'
export type BillingStatus = 'active' | 'past_due' | 'canceled' | 'none'
export type UserRole = 'user' | 'admin'

export type EditingModeId = 'talking-head' | 'rapid-cut' | 'asmr' | 'ai-combine'

export type ProjectStatus =
  | 'Uploading'
  | 'Uploaded'
  | 'Queued'
  | 'Analyzing'
  | 'Preparing edit'
  | 'Rendering'
  | 'Completed'
  | 'Failed'

export type AspectRatio = '9:16' | '1:1' | '16:9'
export type SilenceSensitivity = 'light' | 'medium' | 'aggressive'
export type PacingLevel = 'normal' | 'fast' | 'very-fast'
export type SpeedRampLevel = 'off' | 'light' | 'medium' | 'aggressive'
export type CaptionPosition = 'bottom' | 'top'
export type CaptionFontFamily =
  | 'arial'
  | 'impact'
  | 'georgia'
  | 'verdana'
  | 'comic-sans'
  | 'courier'
  | 'segoe'
export type CaptionFontSize = 18 | 22 | 28 | 36 | 48
export type CaptionColor = 'white' | 'yellow' | 'black' | 'cyan'
export type KeyframePreset =
  | 'slow-zoom-in'
  | 'slow-zoom-out'
  | 'speaker-punch-in'
  | 'product-reveal-zoom'
export type CropPreset = 'none' | 'center' | 'top' | 'bottom' | 'tight'
export type ColorGrade = 'none' | 'clean' | 'warm' | 'cool' | 'vivid'
export type ZoomEffectId =
  | 'none'
  | 'punch'
  | 'zoom-in'
  | 'zoom-out'
  | 'ken-burns'
  | 'random'
/** Effects that can be mixed by Randomize ('none' = a still cut). */
export type RandomPoolEffect =
  | 'none'
  | 'punch'
  | 'zoom-in'
  | 'zoom-out'
  | 'ken-burns'
  | 'fade'
  | 'slide-left'
  | 'slide-right'
  | 'blur'
  | 'flash'
  | 'shake'
  | 'bounce'

export interface ProjectOptions {
  captions: boolean
  captionPosition: CaptionPosition
  captionFontFamily: CaptionFontFamily
  captionFontSize: CaptionFontSize
  captionColor: CaptionColor
  aspectRatio: AspectRatio
  silenceSensitivity: SilenceSensitivity
  pacing: PacingLevel
  speedRamp: SpeedRampLevel
  keyframing: boolean
  keyframePreset: KeyframePreset
  zoomEffect: ZoomEffectId
  /** Effects Randomize mixes across cuts (at least 2) */
  randomPool: RandomPoolEffect[]
  keepAudio: boolean
  audioNormalize: boolean
  /** Drop flubs / repeated takes (opt-in — can cut heavily) */
  removeMistakes: boolean
  /** light = safe doubles; balanced = high-confidence; strong = aggressive */
  removeMistakesStrength: 'light' | 'balanced' | 'strong'
  /** ClipAI local studio tools (no API keys) */
  cropPreset: CropPreset
  colorGrade: ColorGrade
  fadeInOut: boolean
  mirrorHorizontal: boolean
  introTitleCard: boolean
  timelineJson?: any
}

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
  planId: PlanId
  remainingEdits: number
  billingStatus: BillingStatus
  emailVerified: boolean
  createdAt?: string
  updatedAt?: string
}

export interface RemovedMistake {
  start: number
  end: number
  text: string
  confidence?: 'high' | 'low'
  kind?: string
}

export interface VideoProject {
  id: string
  userId: string
  title: string
  originalFilename: string
  fileSize: number
  durationSeconds: number
  mimeType: string
  mode: EditingModeId
  options: ProjectOptions
  status: ProjectStatus
  generatedTitle: string
  outputFilename: string
  createdAt: string
  updatedAt: string
  errorMessage?: string
  progressPercent?: number
  progressNote?: string
  /** Prefer outputUrl when completed; else source */
  previewUrl?: string
  outputUrl?: string
  analysis?: {
    notes?: string[]
    removedSeconds?: number
    outputDurationSeconds?: number
    /** Stretches Remove mistakes cut out (source timeline) */
    removedMistakes?: RemovedMistake[]
    /** Low-confidence candidates not auto-cut — optional in Edit cuts */
    suggestedMistakes?: RemovedMistake[]
  }
  /** Mistake stretches put back on the last re-render */
  restoreMistakes?: Array<{ start: number; end: number }>
  /** Client's own add-back and cut-out stretches, in seconds */
  manualEdits?: {
    add: Array<{ start: number; end: number }>
    remove: Array<{ start: number; end: number }>
  }
  editPlan?: {
    cuts?: Array<{ start: number; end: number }>
    notes?: string[]
  }
}

/** Subtitles extracted automatically from an uploaded video. */
export type SubtitleStatus =
  | 'none'
  | 'queued'
  | 'processing'
  | 'ready'
  | 'empty'
  | 'skipped'
  | 'failed'

export type SubtitleFormat = 'srt' | 'vtt' | 'txt'

export interface SubtitleCue {
  start: number
  end: number
  text: string
}

export interface ProjectSubtitles {
  status: SubtitleStatus
  cues: SubtitleCue[]
  cueCount: number
  transcript: string
  provider: string
  error?: string
  finishedAt?: string
}

export interface CreateProjectInput {
  file: File
  secondaryFile?: File
  extraFiles?: File[]
  durationSeconds: number
  secondaryDurationSeconds?: number
  extraDurationSeconds?: number[]
  mode: EditingModeId
  options: ProjectOptions
  title?: string
}

export interface UploadProgress {
  uploadedBytes: number
  totalBytes: number
  percent: number
  bytesPerSecond: number
  remainingSeconds: number | null
}

export const DEFAULT_PROJECT_OPTIONS: ProjectOptions = {
  captions: true,
  captionPosition: 'bottom',
  captionFontFamily: 'arial',
  captionFontSize: 22,
  captionColor: 'white',
  aspectRatio: '9:16',
  silenceSensitivity: 'medium',
  pacing: 'fast',
  speedRamp: 'light',
  keyframing: true,
  keyframePreset: 'speaker-punch-in',
  zoomEffect: 'none',
  randomPool: ['punch', 'zoom-in', 'zoom-out', 'ken-burns'],
  keepAudio: true,
  audioNormalize: true,
  removeMistakes: false,
  removeMistakesStrength: 'balanced',
  cropPreset: 'center',
  colorGrade: 'clean',
  fadeInOut: true,
  mirrorHorizontal: false,
  introTitleCard: true,
}

export const PLAN_EDIT_QUOTA: Record<PlanId, number> = {
  basic: 80,
  standard: 200,
  pro: 400,
  unlimited: 9999,
}

export const UPLOAD_LIMITS = {
  maxBytes: 2 * 1024 * 1024 * 1024,
  maxDurationSeconds: 20 * 60,
  acceptMime: ['video/mp4', 'video/quicktime', 'video/webm'] as const,
  acceptExt: ['.mp4', '.mov', '.webm'] as const,
} as const

export const PROJECT_STATUS_FLOW: ProjectStatus[] = [
  'Queued',
  'Analyzing',
  'Preparing edit',
  'Rendering',
  'Completed',
]
