import styled, { css } from 'styled-components'

export type BadgeTone = 'teal' | 'kept' | 'cut' | 'amber' | 'mist'

/** Small status pill (Ready / Processing / Failed / Soon …). */
export const Badge = styled.span<{ $tone?: BadgeTone }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;

  ${({ theme, $tone = 'teal' }) => {
    const c = theme.colors
    const tones: Record<BadgeTone, [string, string]> = {
      teal: [c.primarySoft, c.primaryDeep],
      kept: [c.successSoft, c.successText],
      cut: [c.accentSoft, c.accentText],
      amber: [c.warningSoft, c.warningText],
      mist: ['#e9f0f1', c.inkSoft],
    }
    const [bg, fg] = tones[$tone]
    return css`
      background: ${bg};
      color: ${fg};
    `
  }}
`

/** White rounded card used across the app (prototype "Card"). */
export const Card = styled.section`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 22px;
`
