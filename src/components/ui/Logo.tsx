import styled from 'styled-components'
import { APP_NAME } from '@/constants'

const Wordmark = styled.span<{ $light?: boolean; $size?: number }>`
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 800;
  font-size: ${({ $size = 21 }) => $size}px;
  letter-spacing: -0.03em;
  line-height: 1;
  color: ${({ theme, $light }) => ($light ? theme.colors.white : theme.colors.ink)};
`

const Mark = styled.span`
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 9px;
  background: ${({ theme }) => theme.colors.primary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;

  b {
    width: 3px;
    border-radius: 2px;
    background: #fff;
  }

  b:nth-child(2) {
    background: ${({ theme }) => theme.colors.accent};
  }
`

/** Clip AI wordmark: teal tile with waveform bars + name. */
export function Logo({ light, size }: { light?: boolean; size?: number }) {
  return (
    <Wordmark $light={light} $size={size}>
      <Mark aria-hidden>
        <b style={{ height: 8 }} />
        <b style={{ height: 14 }} />
        <b style={{ height: 11 }} />
        <b style={{ height: 16 }} />
      </Mark>
      {APP_NAME}
    </Wordmark>
  )
}
