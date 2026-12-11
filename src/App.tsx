import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminProtectedRoute } from '@/components/layout/AdminProtectedRoute'
import { AdminShell } from '@/components/layout/AdminShell'
import { AppLayout } from '@/components/layout/AppLayout'
import { AppShell } from '@/components/layout/AppShell'
import { PlanGate } from '@/components/layout/PlanGate'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { AuthProvider } from '@/context/AuthContext'
import { AuthModalProvider } from '@/features/auth'
import {
  AboutPage,
  FeaturesPage,
  ForgotPasswordPage,
  HomePage,
  HowItWorksPage,
  ModesPage,
  OpenAuthPage,
  PricingPage,
  ResetPasswordPage,
  ServicesPage,
  VerifyEmailPage,
} from '@/pages'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminPlansPage } from '@/pages/admin/AdminPlansPage'
import { AdminProjectDetailPage } from '@/pages/admin/AdminProjectDetailPage'
import { AdminProjectsPage } from '@/pages/admin/AdminProjectsPage'
import { AdminReportsPage } from '@/pages/admin/AdminReportsPage'
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage'
import { AdminSubscriptionsPage } from '@/pages/admin/AdminSubscriptionsPage'
import { AdminSupportPage } from '@/pages/admin/AdminSupportPage'
import { AdminTemplatesPage } from '@/pages/admin/AdminTemplatesPage'
import { AdminUsagePage } from '@/pages/admin/AdminUsagePage'
import { AdminUserDetailPage } from '@/pages/admin/AdminUserDetailPage'
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage'
import { AccountPage } from '@/pages/app/AccountPage'
import { CaptionsPage } from '@/pages/app/CaptionsPage'
import { DashboardPage } from '@/pages/app/DashboardPage'
import { HighlightsPage } from '@/pages/app/HighlightsPage'
import { NewProjectPage } from '@/pages/app/NewProjectPage'
import { ProjectDetailPage } from '@/pages/app/ProjectDetailPage'
import { SubscriptionPage } from '@/pages/app/SubscriptionPage'
import { SupportPage } from '@/pages/app/SupportPage'
import { ROUTES } from '@/constants'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AuthModalProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<HomePage />} />
              <Route path="features" element={<FeaturesPage />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="modes" element={<ModesPage />} />
              <Route path="how" element={<HowItWorksPage />} />
              <Route path="pricing" element={<PricingPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="forgot-password" element={<ForgotPasswordPage />} />
              <Route path="reset-password" element={<ResetPasswordPage />} />
              <Route path="verify-email" element={<VerifyEmailPage />} />
              <Route path="login" element={<OpenAuthPage mode="login" />} />
              <Route path="register" element={<OpenAuthPage mode="register" />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="app" element={<AppShell />}>
                <Route element={<PlanGate />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="projects/new" element={<NewProjectPage />} />
                  <Route path="projects/:id" element={<ProjectDetailPage />} />
                  <Route path="highlights" element={<HighlightsPage />} />
                  <Route path="captions" element={<CaptionsPage />} />
                  <Route path="account" element={<AccountPage />} />
                  <Route path="subscription" element={<SubscriptionPage />} />
                  <Route path="support" element={<SupportPage />} />
                  <Route path="support/:id" element={<SupportPage />} />
                </Route>
              </Route>
            </Route>

            <Route element={<AdminProtectedRoute />}>
              <Route path="admin" element={<AdminShell />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="users/:id" element={<AdminUserDetailPage />} />
                <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="projects/:id" element={<AdminProjectDetailPage />} />
                <Route path="usage" element={<AdminUsagePage />} />
                <Route path="plans" element={<AdminPlansPage />} />
                <Route path="support" element={<AdminSupportPage />} />
                <Route path="support/:id" element={<AdminSupportPage />} />
                <Route path="templates" element={<AdminTemplatesPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
          </Routes>
        </AuthModalProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
