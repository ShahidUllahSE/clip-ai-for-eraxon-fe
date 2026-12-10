import styled, { css } from 'styled-components'

/**
 * Pill button from the Clip AI design.
 *  - primary   teal fill with a soft glow (main actions)
 *  - secondary white, outlined; turns teal on hover
 *  - soft      teal tint (secondary actions inside cards)
 *  - light     alias of soft (kept for existing call sites)
 *  - ghost     text-only
 *  - danger    coral tint for destructive actions
 *  - dark      ink fill (for light surfaces that need contrast)
 */
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'soft'
  | 'light'
  | 'ghost'
  | 'danger'
  | 'dark'

export const Button = styled.button<{
  $variant?: ButtonVariant
  $size?: 'sm' | 'md' | 'lg'
  $block?: boolean
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: ${({ $block }) => ($block ? '100%' : 'auto')};
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.full};
  font-family: ${({ theme }) => theme.fonts.body};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  text-decoration: none;
  transition:
    background 0.15s,
    color 0.15s,
    border-color 0.15s,
    box-shadow 0.2s,
    transform 0.15s;

  ${({ $size = 'md' }) =>
    ({
      sm: css`
        padding: 7px 14px;
        font-size: 14px;
      `,
      md: css`
        padding: 11px 20px;
        font-size: 15px;
      `,
      lg: css`
        padding: 15px 28px;
        font-size: 17px;
      `,
    })[$size]}

  ${({ theme, $variant = 'primary' }) => {
    const c = theme.colors
    switch ($variant) {
      case 'secondary':
        return css`
          background: ${c.white};
          color: ${c.ink};
          border-color: ${c.border};

          &:hover {
            border-color: ${c.primary};
            color: ${c.primary};
          }
        `
      case 'soft':
      case 'light':
        return css`
          background: ${c.primarySoft};
          color: ${c.primaryDeep};

          &:hover {
            background: #cdebe9;
          }
        `
      case 'ghost':
        return css`
          background: transparent;
          color: ${c.inkSoft};

          &:hover {
            color: ${c.primary};
          }
        `
      case 'danger':
        return css`
          background: ${c.accentSoft};
          color: ${c.accentText};

          &:hover {
            background: #ffd9c6;
          }
        `
      case 'dark':
        return css`
          background: ${c.ink};
          color: ${c.white};

          &:hover {
            background: #1c3442;
          }
        `
      default:
        return css`
          background: ${theme.gradients.primary};
          color: ${c.white};
          box-shadow:
            0 8px 20px -8px rgba(15, 139, 141, 0.6),
            inset 0 1px 0 rgba(255, 255, 255, 0.24);

          &:hover {
            background: ${theme.gradients.primaryHover};
            transform: translateY(-1px);
            box-shadow:
              0 12px 26px -8px rgba(15, 139, 141, 0.7),
              inset 0 1px 0 rgba(255, 255, 255, 0.24);
          }
        `
    }
  }}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`
