import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'styled-components'
import { AppSettingsProvider } from '@/context/AppSettingsContext'
import { theme, GlobalStyles } from '@/styles'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <AppSettingsProvider>
        <App />
      </AppSettingsProvider>
    </ThemeProvider>
  </StrictMode>,
)
