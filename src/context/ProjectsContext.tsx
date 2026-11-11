import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { projectsApi } from '@/api'
import { useAuth } from '@/context/AuthContext'
import type {
  CreateProjectInput,
  UploadProgress,
  VideoProject,
} from '@/types/app'

interface ProjectsContextValue {
  projects: VideoProject[]
  loading: boolean
  refresh: () => Promise<void>
  create: (
    input: CreateProjectInput,
    onUploadProgress?: (progress: UploadProgress) => void,
  ) => Promise<VideoProject>
  get: (id: string) => VideoProject | undefined
  fetchById: (id: string) => Promise<VideoProject | null>
  upsert: (project: VideoProject) => void
  updateTitle: (id: string, generatedTitle: string) => Promise<void>
  remove: (id: string) => Promise<void>
  process: (id: string) => Promise<void>
  retry: (id: string) => Promise<void>
  resume: (id: string) => Promise<void>
  processingIds: Set<string>
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null)

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const { user, refreshUser } = useAuth()
  const [projects, setProjects] = useState<VideoProject[]>([])
  const [loading, setLoading] = useState(true)
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set())

  const refresh = useCallback(async () => {
    if (!user) {
      setProjects([])
      setLoading(false)
      return
    }
    try {
      const list = await projectsApi.list(user.id)
      // The list leaves out heavy fields (analysis, editPlan); keep the ones
      // already loaded for a project instead of dropping them on every refresh.
      setProjects((prev) =>
        list.map((item) => {
          const loaded = prev.find((p) => p.id === item.id)
          return loaded ? { ...loaded, ...item } : item
        }),
      )
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const applyProject = useCallback((project: VideoProject) => {
    setProjects((prev) => {
      const index = prev.findIndex((p) => p.id === project.id)
      if (index < 0) return [project, ...prev]
      const next = [...prev]
      next[index] = { ...next[index], ...project }
      return next
    })
  }, [])

  const create = useCallback(
    async (
      input: CreateProjectInput,
      onUploadProgress?: (progress: UploadProgress) => void,
    ) => {
      if (!user) throw new Error('Not signed in.')
      const project = await projectsApi.create(user.id, input, onUploadProgress)
      setProjects((prev) => [project, ...prev])
      return project
    },
    [user],
  )

  const get = useCallback(
    (id: string) => projects.find((p) => p.id === id),
    [projects],
  )

  const fetchById = useCallback(
    async (id: string) => {
      if (!user || !id) return null
      const project = await projectsApi.get(id, user.id)
      if (project) applyProject(project)
      return project
    },
    [user, applyProject],
  )

  const updateTitle = useCallback(
    async (id: string, generatedTitle: string) => {
      if (!user) throw new Error('Not signed in.')
      const next = await projectsApi.update(id, user.id, { generatedTitle })
      setProjects((prev) => prev.map((p) => (p.id === id ? next : p)))
    },
    [user],
  )

  const remove = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Not signed in.')
      await projectsApi.remove(id, user.id)
      setProjects((prev) => prev.filter((p) => p.id !== id))
    },
    [user],
  )

  const clearProcessing = useCallback((id: string) => {
    setProcessingIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  const runPipeline = useCallback(
    async (id: string, kind: 'process' | 'retry') => {
      if (!user) throw new Error('Not signed in.')
      setProcessingIds((prev) => new Set(prev).add(id))
      try {
        if (kind === 'retry') {
          await projectsApi.retry(id, user.id, applyProject)
          await refreshUser()
          clearProcessing(id)
          return
        }

        // Queue immediately; poll in the background so batch submit is not blocked.
        await projectsApi.queueProcessing(id, user.id, applyProject)
        await refreshUser()
        void projectsApi
          .resumePolling(id, user.id, applyProject)
          .then(() => refreshUser())
          .catch(() => {
            /* dashboard / project page can resume */
          })
          .finally(() => clearProcessing(id))
      } catch (error) {
        clearProcessing(id)
        throw error
      }
    },
    [user, applyProject, refreshUser, clearProcessing],
  )

  const process = useCallback(
    (id: string) => runPipeline(id, 'process'),
    [runPipeline],
  )

  const retry = useCallback(
    (id: string) => runPipeline(id, 'retry'),
    [runPipeline],
  )

  /**
   * Re-attaches polling for a project that's still processing server-side
   * but has no active poll loop in this tab (e.g. after a page refresh or
   * reopening the project mid-render). No-op if already polling.
   */
  const resume = useCallback(
    async (id: string) => {
      if (!user || processingIds.has(id)) return
      setProcessingIds((prev) => new Set(prev).add(id))
      try {
        await projectsApi.resumePolling(id, user.id, applyProject)
        await refreshUser()
      } catch {
        // Best-effort resync — the UI keeps the last known status and the
        // user can retry manually if the project actually failed.
      } finally {
        setProcessingIds((prev) => {
          const next = new Set(prev)
          next.delete(id)
          return next
        })
      }
    },
    [user, processingIds, applyProject, refreshUser],
  )

  const value = useMemo(
    () => ({
      projects,
      loading,
      refresh,
      create,
      get,
      fetchById,
      upsert: applyProject,
      updateTitle,
      remove,
      process,
      retry,
      resume,
      processingIds,
    }),
    [
      projects,
      loading,
      refresh,
      create,
      get,
      fetchById,
      applyProject,
      updateTitle,
      remove,
      process,
      retry,
      resume,
      processingIds,
    ],
  )

  return (
    <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>
  )
}

export function useProjects() {
  const ctx = useContext(ProjectsContext)
  if (!ctx) throw new Error('useProjects must be used within ProjectsProvider')
  return ctx
}
