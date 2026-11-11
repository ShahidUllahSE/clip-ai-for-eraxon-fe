import { API_BASE_URL, ApiError, apiFetch, getToken } from './client'
import type {
  CreateProjectInput,
  ProjectStatus,
  UploadProgress,
  VideoProject,
} from '@/types/app'

interface ProjectResponse {
  project: VideoProject
}

interface ProjectsResponse {
  projects: VideoProject[]
}

interface ProcessResponse {
  project: VideoProject
  job: { id: string; status: string }
}

interface UploadResponse {
  upload: { id: string }
}

interface UploadSessionResponse {
  upload?: { id: string }
  session: {
    id: string
    chunkSize: number
    totalChunks: number
    uploadedChunks: number[]
    totalSize: number
  }
}

const TERMINAL: ProjectStatus[] = ['Completed', 'Failed']

function chunkBytes(fileSize: number, chunkSize: number, index: number) {
  return Math.max(0, Math.min(chunkSize, fileSize - index * chunkSize))
}

function mimeFromFilename(filename: string) {
  const lower = filename.toLowerCase()
  if (lower.endsWith('.mp4')) return 'video/mp4'
  if (lower.endsWith('.mov')) return 'video/quicktime'
  if (lower.endsWith('.webm')) return 'video/webm'
  return 'application/octet-stream'
}

function chunkErrorMessage(status: number, body: string) {
  try {
    const parsed = JSON.parse(body) as { message?: string }
    if (parsed?.message) return parsed.message
  } catch {
    // Non-JSON (proxy HTML) — map common statuses.
  }
  if (status === 413) {
    return 'Upload chunk was rejected as too large by the server or proxy. Try again after the latest update (smaller chunks).'
  }
  if (status === 401 || status === 403) {
    return 'Upload was unauthorized. Sign in again and retry.'
  }
  if (status === 502 || status === 503 || status === 504) {
    return 'Upload gateway timed out or was unavailable. Retry in a moment.'
  }
  return status
    ? `Chunk upload failed (HTTP ${status}).`
    : 'Chunk upload failed.'
}

function uploadChunk(
  sessionId: string,
  index: number,
  chunk: Blob,
  onProgress: (loaded: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(
      'POST',
      `${API_BASE_URL}/uploads/sessions/${sessionId}/chunks/${index}`,
    )
    xhr.timeout = 10 * 60 * 1000
    const token = getToken()
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.min(chunk.size, event.loaded))
    }
    xhr.onerror = () => reject(new ApiError('Upload connection was interrupted.', 503))
    xhr.ontimeout = () => reject(new ApiError('Upload chunk timed out.', 504))
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(chunk.size)
        resolve()
        return
      }
      reject(
        new ApiError(
          chunkErrorMessage(xhr.status || 500, xhr.responseText || ''),
          xhr.status || 500,
        ),
      )
    }
    const form = new FormData()
    form.append('chunk', chunk, `chunk-${index}`)
    xhr.send(form)
  })
}

async function uploadFileResumable(
  file: File,
  durationSeconds: number,
  onProgress?: (progress: UploadProgress) => void,
): Promise<UploadResponse> {
  const mimeType = file.type || mimeFromFilename(file.name)
  const fingerprint = [
    file.name,
    file.size,
    file.lastModified,
    mimeType,
  ].join(':')
  const initialized = await apiFetch<UploadSessionResponse>(
    '/uploads/sessions',
    {
      method: 'POST',
      body: JSON.stringify({
        fingerprint,
        filename: file.name,
        mimeType,
        totalSize: file.size,
        durationSeconds,
      }),
    },
  )
  if (initialized.upload) {
    onProgress?.({
      uploadedBytes: file.size,
      totalBytes: file.size,
      percent: 100,
      bytesPerSecond: 0,
      remainingSeconds: 0,
    })
    return { upload: initialized.upload }
  }
  const { session } = initialized

  const uploaded = new Set(session.uploadedChunks)
  let completedBytes = [...uploaded].reduce(
    (sum, index) => sum + chunkBytes(file.size, session.chunkSize, index),
    0,
  )
  const startedAt = performance.now()
  const startingBytes = completedBytes

  const emit = (uploadedBytes: number) => {
    const elapsedSeconds = Math.max(0.001, (performance.now() - startedAt) / 1000)
    const transferred = Math.max(0, uploadedBytes - startingBytes)
    const bytesPerSecond = transferred / elapsedSeconds
    const remainingBytes = Math.max(0, file.size - uploadedBytes)
    onProgress?.({
      uploadedBytes,
      totalBytes: file.size,
      percent: Math.min(100, (uploadedBytes / file.size) * 100),
      bytesPerSecond,
      remainingSeconds:
        bytesPerSecond > 0 ? remainingBytes / bytesPerSecond : null,
    })
  }

  emit(completedBytes)
  for (let index = 0; index < session.totalChunks; index++) {
    if (uploaded.has(index)) continue
    const start = index * session.chunkSize
    const chunk = file.slice(start, Math.min(file.size, start + session.chunkSize))
    let lastError: unknown
    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        await uploadChunk(session.id, index, chunk, (loaded) => {
          emit(completedBytes + loaded)
        })
        lastError = null
        break
      } catch (error) {
        lastError = error
        const status = error instanceof ApiError ? error.status : 0
        // Don't spin on permanent client/proxy rejections.
        if (status === 401 || status === 403 || status === 413) break
        if (attempt < 5) {
          await new Promise((resolve) =>
            setTimeout(resolve, Math.min(8000, attempt * 1200)),
          )
        }
      }
    }
    if (lastError) throw lastError
    uploaded.add(index)
    completedBytes += chunk.size
    emit(completedBytes)
  }

  const result = await apiFetch<UploadResponse>(
    `/uploads/sessions/${session.id}/complete`,
    { method: 'POST' },
  )
  emit(file.size)
  return result
}

async function pollProject(
  id: string,
  onUpdate: (project: VideoProject) => void,
): Promise<VideoProject> {
  for (let i = 0; i < 180; i++) {
    await new Promise((r) => setTimeout(r, 2500))
    const { project } = await apiFetch<ProjectResponse>(`/projects/${id}`)
    onUpdate(project)
    if (TERMINAL.includes(project.status)) return project
  }
  throw new Error('Processing timed out. Refresh and check project status.')
}

export const projectsApi = {
  async list(_userId: string): Promise<VideoProject[]> {
    const data = await apiFetch<ProjectsResponse>('/projects')
    return data.projects
  },

  async get(id: string, _userId: string): Promise<VideoProject | null> {
    try {
      const data = await apiFetch<ProjectResponse>(`/projects/${id}`)
      return data.project
    } catch {
      return null
    }
  },

  async create(
    _userId: string,
    input: CreateProjectInput,
    onUploadProgress?: (progress: UploadProgress) => void,
  ): Promise<VideoProject> {
    const extraFiles = input.extraFiles ?? []
    const totalBytes =
      input.file.size +
      (input.secondaryFile?.size ?? 0) +
      extraFiles.reduce((sum, file) => sum + file.size, 0)
    const reportFileProgress = (baseBytes: number) => (progress: UploadProgress) => {
      const uploadedBytes = Math.min(totalBytes, baseBytes + progress.uploadedBytes)
      onUploadProgress?.({
        ...progress,
        uploadedBytes,
        totalBytes,
        percent: totalBytes > 0 ? (uploadedBytes / totalBytes) * 100 : 100,
        remainingSeconds:
          progress.bytesPerSecond > 0
            ? (totalBytes - uploadedBytes) / progress.bytesPerSecond
            : null,
      })
    }

    const uploadData = await uploadFileResumable(
      input.file,
      input.durationSeconds,
      reportFileProgress(0),
    )

    let secondaryUploadId: string | undefined
    let uploadedBytes = input.file.size
    if (input.secondaryFile) {
      const uploadB = await uploadFileResumable(
        input.secondaryFile,
        input.secondaryDurationSeconds ?? 0,
        reportFileProgress(uploadedBytes),
      )
      secondaryUploadId = uploadB.upload.id
      uploadedBytes += input.secondaryFile.size
    }

    const extraUploadIds: string[] = []
    for (let i = 0; i < extraFiles.length; i++) {
      const extra = extraFiles[i]
      const uploadExtra = await uploadFileResumable(
        extra,
        input.extraDurationSeconds?.[i] ?? 0,
        reportFileProgress(uploadedBytes),
      )
      extraUploadIds.push(uploadExtra.upload.id)
      uploadedBytes += extra.size
    }

    const data = await apiFetch<ProjectResponse>('/projects', {
      method: 'POST',
      body: JSON.stringify({
        uploadId: uploadData.upload.id,
        secondaryUploadId,
        extraUploadIds: extraUploadIds.length ? extraUploadIds : undefined,
        mode: input.mode,
        options: input.options,
        title: input.title,
        durationSeconds:
          input.durationSeconds +
          (input.secondaryDurationSeconds ?? 0) +
          (input.extraDurationSeconds?.reduce((sum, n) => sum + n, 0) ?? 0),
      }),
    })
    return data.project
  },

  async update(
    id: string,
    _userId: string,
    patch: Partial<
      Pick<
        VideoProject,
        'title' | 'generatedTitle' | 'outputFilename' | 'status' | 'errorMessage'
      >
    >,
  ): Promise<VideoProject> {
    const data = await apiFetch<ProjectResponse>(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        title: patch.title,
        generatedTitle: patch.generatedTitle,
        outputFilename: patch.outputFilename,
      }),
    })
    return data.project
  },

  async remove(id: string, _userId: string): Promise<void> {
    await apiFetch(`/projects/${id}`, { method: 'DELETE' })
  },

  /** Queue render only — does not wait for completion (needed for batch). */
  async queueProcessing(
    id: string,
    _userId: string,
    onUpdate?: (project: VideoProject) => void,
  ): Promise<VideoProject> {
    const started = await apiFetch<ProcessResponse>(`/projects/${id}/process`, {
      method: 'POST',
    })
    onUpdate?.(started.project)
    return started.project
  },

  async startProcessing(
    id: string,
    userId: string,
    onUpdate: (project: VideoProject) => void,
  ): Promise<VideoProject> {
    await this.queueProcessing(id, userId, onUpdate)
    return pollProject(id, onUpdate)
  },

  async retry(
    id: string,
    _userId: string,
    onUpdate: (project: VideoProject) => void,
  ): Promise<VideoProject> {
    const started = await apiFetch<ProcessResponse>(`/projects/${id}/retry`, {
      method: 'POST',
    })
    onUpdate(started.project)
    return pollProject(id, onUpdate)
  },

  /** Re-render with the chosen mistake stretches put back and manual edits. */
  async rerender(
    id: string,
    body: {
      restoreMistakes: Array<{ start: number; end: number }>
      manualEdits: {
        add: Array<{ start: number; end: number }>
        remove: Array<{ start: number; end: number }>
      }
    },
    onUpdate: (project: VideoProject) => void,
  ): Promise<VideoProject> {
    const started = await apiFetch<ProcessResponse>(`/projects/${id}/rerender`, {
      method: 'POST',
      body: JSON.stringify(body),
    })
    onUpdate(started.project)
    return pollProject(id, onUpdate)
  },

  /**
   * Re-attach polling to a job that's already running server-side (e.g. the
   * page was refreshed or reopened mid-render). Does not re-trigger /process.
   */
  async resumePolling(
    id: string,
    _userId: string,
    onUpdate: (project: VideoProject) => void,
  ): Promise<VideoProject> {
    return pollProject(id, onUpdate)
  },

  async download(id: string, filename: string): Promise<void> {
    const token = getToken()
    const headers = new Headers()
    if (token) headers.set('Authorization', `Bearer ${token}`)

    let response: Response
    try {
      response = await fetch(`${API_BASE_URL}/projects/${id}/download`, {
        headers,
      })
    } catch {
      throw new ApiError('Cannot reach the API to download this video.', 503)
    }

    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as {
        message?: string
      }
      throw new ApiError(data.message || 'Download failed.', response.status)
    }

    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = filename.endsWith('.mp4') ? filename : `${filename}.mp4`
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(objectUrl)
  },

  async downloadBulk(ids: string[]): Promise<void> {
    const selected = [...new Set(ids.filter(Boolean))].slice(0, 100)
    if (!selected.length) {
      throw new ApiError('Select at least one finished video to download.', 400)
    }

    const token = getToken()
    const headers = new Headers({ 'Content-Type': 'application/json' })
    if (token) headers.set('Authorization', `Bearer ${token}`)

    let response: Response
    try {
      response = await fetch(`${API_BASE_URL}/projects/download-bulk`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ ids: selected }),
      })
    } catch {
      throw new ApiError('Cannot reach the API to download these videos.', 503)
    }

    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as {
        message?: string
      }
      throw new ApiError(data.message || 'Bulk download failed.', response.status)
    }

    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = `clipai-exports-${new Date().toISOString().slice(0, 10)}.zip`
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(objectUrl)
  },
}
