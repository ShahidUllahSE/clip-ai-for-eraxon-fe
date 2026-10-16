import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { settingsApi, type PublicAppSettings } from '@/api/settingsApi'

const defaults: PublicAppSettings = {
  appName: 'ClipAI',
  supportEmail: 'support@clipai.dev',
  announcementBanner: '',
  maintenanceMode: false,
  allowSignups: true,
  maxUploadMb: 500,
  maxDurationSeconds: 1800,
  defaultPlanSlug: 'basic',
  featureFlags: {
    captions: true,
    aiCombine: true,
    retakeRemoval: true,
    randomZoom: true,
  },
}

const AppSettingsContext = createContext<PublicAppSettings>(defaults)

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<PublicAppSettings>(defaults)

  useEffect(() => {
    let mounted = true
    settingsApi
      .getPublic()
      .then((data) => {
        if (mounted) setSettings(data)
      })
      .catch(() => {
        // Keep defaults if public settings unavailable.
      })
    return () => {
      mounted = false
    }
  }, [])

  return (
    <AppSettingsContext.Provider value={settings}>
      {children}
    </AppSettingsContext.Provider>
  )
}

export function useAppSettings() {
  return useContext(AppSettingsContext)
}
