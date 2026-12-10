/**
 * ClipAI design tokens — matched to the "Clip AI" prototype (v18).
 *
 * Palette
 *  - Teal  #0F8B8D / deep #0A6466  → actions, links, highlights
 *  - Ink   #10202B                  → text, dark panels
 *  - Coral #FF7A3D                  → "cut" accent (silences, removed parts)
 *  - Paper #F3F7F7                  → page background, white surfaces on top
 *
 * Type: Bricolage Grotesque (display) + DM Sans (body).
 */
export const brandColors = {
  teal: '#0f8b8d',
  tealDeep: '#0a6466',
  tealBright: '#14a3a5',
  ink: '#10202b',
  coral: '#ff7a3d',
  white: '#ffffff',
} as const

export const theme = {
  colors: {
    /* Brand */
    teal: brandColors.teal,
    tealDeep: brandColors.tealDeep,
    tealBright: brandColors.tealBright,
    coral: brandColors.coral,
    white: brandColors.white,
    /** @deprecated kept for older components — now teal */
    purple: brandColors.teal,
    /** @deprecated kept for older components — now ink */
    navy: brandColors.ink,

    /* Semantic */
    primary: brandColors.teal,
    primaryHover: brandColors.tealDeep,
    primaryDeep: brandColors.tealDeep,
    primarySoft: '#e0f2f1',
    primaryMuted: '#9fd6d4',

    accent: brandColors.coral,
    accentSoft: '#ffe9de',
    accentText: '#b4400f',

    ink: brandColors.ink,
    inkSoft: '#3d5361',
    mist: '#7a8c97',
    text: brandColors.ink,
    textMuted: '#3d5361',
    textOnDark: brandColors.white,
    textOnDarkMuted: 'rgba(255, 255, 255, 0.78)',

    background: '#f3f7f7',
    surface: brandColors.white,
    elevated: '#eaf2f2',
    border: '#dce7e8',
    borderStrong: '#bfe0df',

    error: '#d2421a',
    errorSoft: '#ffe9de',
    success: '#2e9e5b',
    successSoft: '#e1f4e8',
    successText: '#1f6e3f',
    warning: '#f5a524',
    warningSoft: '#fff1d6',
    warningText: '#9a5b00',
  },
  fonts: {
    heading: "'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
    body: "'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
    mono: "ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace",
  },
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': 'clamp(2.5rem, 5.5vw, 3.75rem)',
    '6xl': 'clamp(2.75rem, 6.4vw, 5rem)',
  },
  fontWeights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },
  space: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4.5rem',
    '4xl': '6.5rem',
  },
  radii: {
    sm: '8px',
    md: '14px',
    lg: '22px',
    xl: '26px',
    full: '9999px',
  },
  shadows: {
    sm: '0 1px 2px rgba(16, 32, 43, 0.06)',
    md: '0 1px 2px rgba(16, 32, 43, 0.06), 0 8px 24px rgba(10, 100, 102, 0.08)',
    lg: '0 18px 50px rgba(10, 100, 102, 0.18)',
    soft: '0 1px 2px rgba(16, 32, 43, 0.06), 0 8px 24px rgba(10, 100, 102, 0.08)',
    lift: '0 18px 50px rgba(10, 100, 102, 0.18)',
  },
  gradients: {
    primary: 'linear-gradient(135deg, #14a3a5, #0a6466)',
    primaryHover: 'linear-gradient(135deg, #0f8b8d, #08494b)',
    text: 'linear-gradient(100deg, #0a6466 0%, #0f8b8d 50%, #17b0a8 100%)',
    warm: 'linear-gradient(100deg, #ffd27a, #ff7a3d)',
    ink: 'linear-gradient(180deg, #132835, #0e1c25)',
  },
  breakpoints: {
    phone: '600px',
    sm: '640px',
    md: '768px',
    tablet: '880px',
    lg: '1024px',
    xl: '1280px',
  },
  transitions: {
    fast: '150ms ease',
    normal: '250ms ease',
    slow: '600ms cubic-bezier(0.2, 0.8, 0.2, 1)',
  },
} as const

export type Theme = typeof theme
