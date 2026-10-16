import { apiFetch } from './client'

export interface PublicAppSettings {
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
}

export const settingsApi = {
  async getPublic(): Promise<PublicAppSettings> {
    const data = await apiFetch<{ settings: PublicAppSettings }>(
      '/public/settings',
    )
    return data.settings
  },
}
