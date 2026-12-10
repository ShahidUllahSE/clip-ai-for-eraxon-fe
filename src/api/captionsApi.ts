import { API_BASE_URL, ApiError, apiFetch, getToken } from './client'
import type { CaptionPresetId, CaptionPosition, CaptionSize } from '@/features/captions/styles'

export type CaptionWord = {
  word: string
  start: number
  end: number
}

export type CaptionCue = {
  start: number
  end: number
  text: string
  /** Word timings inside the line; present for karaoke. Dropped when the line is edited or translated. */
  words?: CaptionWord[]
}

export interface CaptionLook {
  preset: CaptionPresetId
  position: CaptionPosition
  size: CaptionSize
  accent: string
  highlight: string
}

export interface SavedCaptionStyle {
  id: string
  name: string
  look: CaptionLook
  createdAt?: string
}

export const CAPTION_LANGUAGE_OPTIONS = [
  'Spanish',
  'French',
  'German',
  'Portuguese',
  'Italian',
  'Dutch',
  'Russian',
  'Turkish',
  'Indonesian',
  'Arabic',
  'Hindi',
  'Urdu',
  'Japanese',
  'Korean',
  'Chinese (Simplified)',
] as const

export type CaptionLanguage = (typeof CAPTION_LANGUAGE_OPTIONS)[number]

interface StylesResponse {
  styles: SavedCaptionStyle[]
}

interface StyleResponse {
  style: SavedCaptionStyle
}

/** Strip word timings and keep only what the API needs for a line. */
function plainCues(cues: CaptionCue[]) {
  return cues.map(({ start, end, text }) => ({ start, end, text }))
}

export const captionsApi = {
  async transcribe(file: File): Promise<{ transcript: string; cues: CaptionCue[] }> {
    const form = new FormData()
    form.append('file', file)
    return apiFetch('/captions/transcribe', {
      method: 'POST',
      body: form,
    })
  },

  async translate(cues: CaptionCue[], language: CaptionLanguage): Promise<CaptionCue[]> {
    const data = await apiFetch<{ cues: CaptionCue[] }>('/captions/translate', {
      method: 'POST',
      body: JSON.stringify({ cues: plainCues(cues), language }),
    })
    return data.cues
  },

  /** Renders the video with the captions burned in and downloads the MP4. */
  async render(
    file: File,
    payload: { cues: CaptionCue[]; look: CaptionLook; karaoke: boolean },
    baseName: string,
  ): Promise<void> {
    const form = new FormData()
    form.append('file', file)
    form.append(
      'payload',
      JSON.stringify({
        cues: payload.cues.map((cue) => ({
          start: cue.start,
          end: cue.end,
          text: cue.text,
          words: payload.karaoke ? cue.words : undefined,
        })),
        look: payload.look,
        karaoke: payload.karaoke,
      }),
    )

    const token = getToken()
    const headers = new Headers()
    if (token) headers.set('Authorization', `Bearer ${token}`)

    let response: Response
    try {
      response = await fetch(`${API_BASE_URL}/captions/render`, {
        method: 'POST',
        headers,
        body: form,
      })
    } catch {
      throw new ApiError('Cannot reach the API to render the video.', 503)
    }
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { message?: string }
      throw new ApiError(data.message || 'Could not render the captioned video.', response.status)
    }

    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = `${baseName}-captioned.mp4`
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(objectUrl)
  },

  async listStyles(): Promise<SavedCaptionStyle[]> {
    const data = await apiFetch<StylesResponse>('/captions/styles')
    return data.styles
  },

  async saveStyle(name: string, look: CaptionLook): Promise<SavedCaptionStyle> {
    const data = await apiFetch<StyleResponse>('/captions/styles', {
      method: 'POST',
      body: JSON.stringify({ name, look }),
    })
    return data.style
  },

  async deleteStyle(id: string): Promise<void> {
    await apiFetch(`/captions/styles/${id}`, { method: 'DELETE' })
  },
}
