import { API_BASE_URL, ApiError, getToken } from './client'
import type {
  BillingStatus,
  EditingModeId,
  PlanId,
  ProjectStatus,
  User,
  UserRole,
  VideoProject,
} from '@/types/app'

export interface AdminRecentProject {
  id: string
  title: string
  status: ProjectStatus
  mode: EditingModeId
  progressPercent: number
  errorMessage?: string
  createdAt: string
  userId: string
  userName: string
  userEmail: string
}

export interface AdminPlanSummary {
  id: string
  editQuota: number
  users: number
}

export interface AdminStats {
  totals: {
    users: number
    activeUsers: number
    disabledUsers: number
    admins: number
    verifiedUsers: number
    signupsToday: number
    signupsWeek: number
    projects: number
    completedProjects: number
    failedProjects: number
    processingProjects: number
    tokensRemaining: number
    tokensUsed: number
    videosEdited: number
  }
  revenue: {
    estimatedMrr: number
    activeSubscriptions: number
    note: string
  }
  byPlan: Record<string, number>
  byBilling: Record<string, number>
  byProjectStatus: Record<string, number>
  recentUsers: User[]
  recentProjects: AdminRecentProject[]
  plans: AdminPlanSummary[]
}

export interface AdminUsersResponse {
  items: User[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface AdminUserFilters {
  page?: number
  limit?: number
  q?: string
  planId?: PlanId | string
  billingStatus?: BillingStatus
  role?: UserRole
  isActive?: boolean
}

export interface AdminUserUpdate {
  name?: string
  email?: string
  planId?: string
  remainingEdits?: number
  billingStatus?: BillingStatus
  role?: UserRole
  isActive?: boolean
  emailVerified?: boolean
}

export interface AdminCreateUser {
  name: string
  email: string
  password: string
  planId?: string
  remainingEdits?: number
  billingStatus?: BillingStatus
  role?: UserRole
  isActive?: boolean
  emailVerified?: boolean
}

export interface AdminProjectRow extends VideoProject {
  userName: string
  userEmail: string
}

export interface AdminProjectsResponse {
  items: AdminProjectRow[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface AdminProjectFilters {
  page?: number
  limit?: number
  q?: string
  status?: ProjectStatus
  mode?: EditingModeId
  userId?: string
}

export interface AdminJobRow {
  id: string
  projectId: string
  projectTitle: string
  projectMode: string
  projectStatus: ProjectStatus
  userId: string
  userName: string
  userEmail: string
  status: ProjectStatus
  errorMessage?: string
  startedAt: string
  finishedAt?: string
  createdAt: string
  stepCount: number
}

export interface AdminJobsResponse {
  items: AdminJobRow[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface AdminJobFilters {
  page?: number
  limit?: number
  status?: ProjectStatus
  activeOnly?: boolean
}

export interface AdminUserDetail {
  user: User
  projectCounts: {
    total: number
    completed: number
    failed: number
    processing: number
  }
  recentProjects: VideoProject[]
}

export interface AdminProjectDetail {
  project: VideoProject
  owner: {
    id: string
    name: string
    email: string
    planId: PlanId
  } | null
  latestJob: {
    id: string
    status: ProjectStatus
    errorMessage?: string
    startedAt?: string
    finishedAt?: string
    steps: Array<{ status?: string; at?: string; note?: string }>
  } | null
}

export interface AdminPlan {
  id: string
  slug: string
  name: string
  price: number
  editQuota: number
  description: string
  features: string[]
  isActive: boolean
  sortOrder: number
  users?: number
  createdAt: string
  updatedAt: string
}

export interface AdminSubscriptionRow {
  id: string
  name: string
  email: string
  planId: string
  billingStatus: BillingStatus
  remainingEdits: number
  monthlyPrice: number
  isActive: boolean
  projectsTotal: number
  projectsCompleted: number
  createdAt: string
  updatedAt: string
}

export interface AdminUsageRow {
  id: string
  userId: string
  userName: string
  userEmail: string
  actorId: string | null
  delta: number
  balanceAfter: number
  reason: string
  note: string
  projectId: string | null
  createdAt: string
}

export interface AdminTicket {
  id: string
  userId: string
  userName?: string
  userEmail?: string
  subject: string
  status: string
  priority: string
  assignedTo: string | null
  messages: Array<{
    id: string
    authorId: string
    authorName: string
    body: string
    isStaff: boolean
    createdAt: string
  }>
  createdAt: string
  updatedAt: string
}

export interface AdminEmailTemplate {
  id: string
  slug: string
  name: string
  subject: string
  body: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface AdminActivityRow {
  id: string
  actorId: string
  actorEmail: string
  action: string
  targetType: string
  targetId: string
  summary: string
  meta: Record<string, unknown> | null
  createdAt: string
}

export interface AdminSettings {
  appName: string
  supportEmail: string
  announcementBanner: string
  maintenanceMode: boolean
  allowSignups: boolean
  maxUploadMb: number
  maxDurationSeconds: number
  defaultPlanSlug: string
  featureFlags: {
    captions: boolean
    aiCombine: boolean
    retakeRemoval: boolean
    randomZoom: boolean
  }
  updatedAt: string
}

function toQuery(filters: Record<string, string | number | boolean | undefined>) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === '') continue
    params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken()
  const headers = new Headers(init?.headers)
  if (!headers.has('Content-Type') && init?.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError('Cannot reach the API.', 503)
  }

  const data = (await response.json().catch(() => ({}))) as {
    message?: string
  } & T

  if (!response.ok) {
    throw new ApiError(data.message || 'Request failed.', response.status)
  }
  return data
}

async function downloadCsv(path: string, filename: string) {
  const token = getToken()
  const headers = new Headers()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${API_BASE_URL}${path}`, { headers })
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as {
      message?: string
    }
    throw new ApiError(data.message || 'Export failed.', response.status)
  }
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export const adminApi = {
  async getStats(): Promise<AdminStats> {
    return apiFetch<AdminStats>('/admin/stats')
  },

  async listUsers(filters: AdminUserFilters = {}): Promise<AdminUsersResponse> {
    return apiFetch<AdminUsersResponse>(
      `/admin/users${toQuery({
        page: filters.page,
        limit: filters.limit,
        q: filters.q,
        planId: filters.planId,
        billingStatus: filters.billingStatus,
        role: filters.role,
        isActive: filters.isActive,
      })}`,
    )
  },

  async createUser(input: AdminCreateUser): Promise<User> {
    const data = await apiFetch<{ user: User }>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return data.user
  },

  async getUserDetail(id: string): Promise<AdminUserDetail> {
    return apiFetch<AdminUserDetail>(`/admin/users/${id}`)
  },

  async getUser(id: string): Promise<User> {
    const data = await this.getUserDetail(id)
    return data.user
  },

  async updateUser(id: string, input: AdminUserUpdate): Promise<User> {
    const data = await apiFetch<{ user: User }>(`/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    })
    return data.user
  },

  async adjustTokens(
    id: string,
    input: {
      mode: 'add' | 'deduct' | 'set' | 'reset'
      amount?: number
      note?: string
    },
  ): Promise<User> {
    const data = await apiFetch<{ user: User }>(`/admin/users/${id}/tokens`, {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return data.user
  },

  async deleteUser(id: string): Promise<void> {
    await apiFetch(`/admin/users/${id}`, { method: 'DELETE' })
  },

  async verifyUserEmail(id: string): Promise<User> {
    const data = await apiFetch<{ user: User }>(
      `/admin/users/${id}/verify-email`,
      { method: 'POST' },
    )
    return data.user
  },

  async listProjects(
    filters: AdminProjectFilters = {},
  ): Promise<AdminProjectsResponse> {
    return apiFetch<AdminProjectsResponse>(
      `/admin/projects${toQuery({
        page: filters.page,
        limit: filters.limit,
        q: filters.q,
        status: filters.status,
        mode: filters.mode,
        userId: filters.userId,
      })}`,
    )
  },

  async getProject(id: string): Promise<AdminProjectDetail> {
    return apiFetch<AdminProjectDetail>(`/admin/projects/${id}`)
  },

  async deleteProject(id: string): Promise<void> {
    await apiFetch(`/admin/projects/${id}`, { method: 'DELETE' })
  },

  async retryProject(id: string): Promise<void> {
    await apiFetch(`/admin/projects/${id}/retry`, { method: 'POST' })
  },

  async listJobs(filters: AdminJobFilters = {}): Promise<AdminJobsResponse> {
    return apiFetch<AdminJobsResponse>(
      `/admin/jobs${toQuery({
        page: filters.page,
        limit: filters.limit,
        status: filters.status,
        activeOnly: filters.activeOnly,
      })}`,
    )
  },

  async listPlans(): Promise<{ plans: AdminPlan[] }> {
    return apiFetch('/admin/plans')
  },

  async createPlan(input: {
    slug: string
    name: string
    price: number
    editQuota: number
    description?: string
    features?: string[]
    isActive?: boolean
  }): Promise<AdminPlan> {
    const data = await apiFetch<{ plan: AdminPlan }>('/admin/plans', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return data.plan
  },

  async updatePlan(
    id: string,
    input: Partial<{
      name: string
      price: number
      editQuota: number
      description: string
      features: string[]
      isActive: boolean
      sortOrder: number
    }>,
  ): Promise<AdminPlan> {
    const data = await apiFetch<{ plan: AdminPlan }>(`/admin/plans/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    })
    return data.plan
  },

  async deletePlan(id: string): Promise<void> {
    await apiFetch(`/admin/plans/${id}`, { method: 'DELETE' })
  },

  async listSubscriptions(filters: {
    page?: number
    limit?: number
    billingStatus?: BillingStatus
    planId?: string
    q?: string
  } = {}) {
    return apiFetch<{
      items: AdminSubscriptionRow[]
      pagination: AdminUsersResponse['pagination']
    }>(
      `/admin/subscriptions${toQuery({
        page: filters.page,
        limit: filters.limit,
        billingStatus: filters.billingStatus,
        planId: filters.planId,
        q: filters.q,
      })}`,
    )
  },

  async listUsage(filters: {
    page?: number
    limit?: number
    userId?: string
    reason?: string
  } = {}) {
    return apiFetch<{
      items: AdminUsageRow[]
      pagination: AdminUsersResponse['pagination']
      totals: { tokensUsed: number; tokensAdded: number }
    }>(
      `/admin/usage${toQuery({
        page: filters.page,
        limit: filters.limit,
        userId: filters.userId,
        reason: filters.reason,
      })}`,
    )
  },

  async listTickets(filters: {
    page?: number
    limit?: number
    status?: string
    priority?: string
    q?: string
  } = {}) {
    return apiFetch<{
      items: AdminTicket[]
      pagination: AdminUsersResponse['pagination']
    }>(
      `/admin/tickets${toQuery({
        page: filters.page,
        limit: filters.limit,
        status: filters.status,
        priority: filters.priority,
        q: filters.q,
      })}`,
    )
  },

  async getTicket(id: string) {
    return apiFetch<{ ticket: AdminTicket }>(`/admin/tickets/${id}`)
  },

  async createTicket(input: {
    userId: string
    subject: string
    body: string
    priority?: string
  }) {
    return apiFetch<{ ticket: AdminTicket }>('/admin/tickets', {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },

  async replyTicket(
    id: string,
    input: { body: string; status?: string },
  ) {
    return apiFetch<{ ticket: AdminTicket }>(`/admin/tickets/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },

  async updateTicket(
    id: string,
    input: { status?: string; priority?: string },
  ) {
    return apiFetch<{ ticket: AdminTicket }>(`/admin/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    })
  },

  async listTemplates() {
    return apiFetch<{ templates: AdminEmailTemplate[] }>('/admin/templates')
  },

  async createTemplate(input: {
    slug: string
    name: string
    subject: string
    body: string
    isActive?: boolean
  }) {
    return apiFetch<{ template: AdminEmailTemplate }>('/admin/templates', {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },

  async updateTemplate(
    id: string,
    input: Partial<{
      name: string
      subject: string
      body: string
      isActive: boolean
    }>,
  ) {
    return apiFetch<{ template: AdminEmailTemplate }>(
      `/admin/templates/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      },
    )
  },

  async deleteTemplate(id: string) {
    await apiFetch(`/admin/templates/${id}`, { method: 'DELETE' })
  },

  async listActivity(filters: { page?: number; limit?: number; q?: string } = {}) {
    return apiFetch<{
      items: AdminActivityRow[]
      pagination: AdminUsersResponse['pagination']
    }>(
      `/admin/activity${toQuery({
        page: filters.page,
        limit: filters.limit,
        q: filters.q,
      })}`,
    )
  },

  async getSettings() {
    return apiFetch<{ settings: AdminSettings }>('/admin/settings')
  },

  async updateSettings(input: Partial<AdminSettings>) {
    return apiFetch<{ settings: AdminSettings }>('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(input),
    })
  },

  exportUsersCsv() {
    return downloadCsv('/admin/exports/users', 'clipai-users.csv')
  },
  exportUsageCsv() {
    return downloadCsv('/admin/exports/usage', 'clipai-usage.csv')
  },
  exportRevenueCsv() {
    return downloadCsv('/admin/exports/revenue', 'clipai-revenue.csv')
  },
  exportActivityCsv() {
    return downloadCsv('/admin/exports/activity', 'clipai-activity.csv')
  },
}
