import styled, { css } from 'styled-components'

export const Field = styled.label`
  display: grid;
  gap: 6px;
  margin-bottom: ${({ theme }) => theme.space.md};
  font-size: 13px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.inkSoft};
`

const fieldBase = css`
  width: 100%;
  padding: 11px 13px;
  border: 1.5px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink};
  font: inherit;
  font-size: 15px;
  font-weight: ${({ theme }) => theme.fontWeights.regular};
  transition:
    border-color 0.15s,
    box-shadow 0.15s;

  &::placeholder {
    color: ${({ theme }) => theme.colors.mist};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 4px rgba(15, 139, 141, 0.12);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    background: ${({ theme }) => theme.colors.background};
  }
`

export const Input = styled.input`
  ${fieldBase}
`

export const Select = styled.select`
  ${fieldBase}
  appearance: none;
  cursor: pointer;
  padding-right: 36px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none'%3E%3Cpath d='M1 1.5l5 5 5-5' stroke='%230F8B8D' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
`

export const TextArea = styled.textarea`
  ${fieldBase}
  min-height: 5rem;
  resize: vertical;
`

export const ErrorText = styled.p`
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.accentSoft};
  color: ${({ theme }) => theme.colors.accentText};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  margin-bottom: ${({ theme }) => theme.space.md};
`

export const HelpText = styled.p`
  color: ${({ theme }) => theme.colors.mist};
  font-size: 13px;
`
