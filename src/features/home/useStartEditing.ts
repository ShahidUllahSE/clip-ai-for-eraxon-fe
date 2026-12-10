import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useAuthModal } from '@/features/auth'
import { ROUTES } from '@/constants'
import type { PlanId } from '@/types/app'

/**
 * Main call to action on the landing page:
 * signed-in users go straight to a new edit, everyone else gets the sign-up modal.
 */
export function useStartEditing() {
  const { user } = useAuth()
  const { openAuth } = useAuthModal()
  const navigate = useNavigate()

  return useCallback(
    (planId?: PlanId) => {
      if (user) navigate(ROUTES.newProject)
      else openAuth('register', planId)
    },
    [user, openAuth, navigate],
  )
}

/** Smooth-scrolls to a section on the current page. */
export function scrollToSection(id: string) {
  return (event?: { preventDefault: () => void }) => {
    event?.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
}
