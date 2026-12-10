import { API_BASE_URL, ApiError, apiFetch, getToken } from './client'
import type { ProjectSubtitles, SubtitleFormat } from '@/types/app'

interface SubtitlesResponse {
  subtitles: ProjectSubtitles
}

/**
 * Subtitles extracted automatically from a project's uploaded video.
 *  GET  /projects/:id/subtitles                 → status + timed lines
 *  POST /projects/:id/subtitles/extract         → start / retry extraction
 *  GET  /projects/:id/subtitles/file?format=srt → file download (srt | vtt | txt)
 */
export const subtitlesApi = {
  async get(projectId: string): Promise<ProjectSubtitles> {
    const data = await apiFetch<SubtitlesResponse>(`/projects/${projectId}/subtitles`)
    return data.subtitles
  },

  async extract(projectId: string): Promise<ProjectSubtitles> {
    const data = await apiFetch<SubtitlesResponse>(`/projects/${projectId}/subtitles/extract`, {
      method: 'POST',
    })
    return data.subtitles
  },

  async download(projectId: string, format: SubtitleFormat, baseName: string): Promise<void> {
    const token = getToken()
    const headers = new Headers()
    if (token) headers.set('Authorization', `Bearer ${token}`)

    let response: Response
    try {
      response = await fetch(
        `${API_BASE_URL}/projects/${projectId}/subtitles/file?format=${format}`,
        { headers },
      )
    } catch {
      throw new ApiError('Cannot reach the API to download subtitles.', 503)
    }
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { message?: string }
      throw new ApiError(data.message || 'Subtitle download failed.', response.status)
    }

    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = `${baseName}.${format}`
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(objectUrl)
  },
}
