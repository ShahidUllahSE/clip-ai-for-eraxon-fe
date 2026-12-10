import styled, { css, keyframes, type RuleSet } from 'styled-components';

/**
 * Captions page styles. Caption looks are presets: each one owns a font,
 * a colour treatment and its own sizing. Colours come from CSS variables
 * (--cap-accent, --cap-highlight, --cap-ink) so the saved brand colours show
 * in the preview exactly as they do in the burned-in export.
 * Sizes use container units so the on-video caption scales with the player.
 */

export type CaptionPresetId =
  | 'bold'
  | 'editorial'
  | 'clean'
  | 'neon'
  | 'typewriter'
  | 'comic'
  | 'outline'
  | 'sunset';

export type CaptionPosition = 'top' | 'middle' | 'bottom';
export type CaptionSize = 'sm' | 'md' | 'lg';

/** accent: box colour for box looks, text colour for the rest. highlight: karaoke sweep colour. */
export const CAPTION_PRESETS: {
  id: CaptionPresetId;
  name: string;
  hint: string;
  /** Font used for the sample in the picker. */
  family: string;
  accent: string;
  highlight: string;
}[] = [
  { id: 'bold', name: 'Bold pop', hint: 'Yellow highlight, all caps', family: "'Bebas Neue', Impact, sans-serif", accent: '#ffd23f', highlight: '#ff7a3d' },
  { id: 'editorial', name: 'Editorial', hint: 'Serif italic on cream', family: "'Fraunces', Georgia, serif", accent: '#fff8ec', highlight: '#b4400f' },
  { id: 'clean', name: 'Clean', hint: 'Soft dark pill', family: "'DM Sans', system-ui, sans-serif", accent: '#10202b', highlight: '#ffd23f' },
  { id: 'neon', name: 'Neon', hint: 'Glowing teal letters', family: "'Space Grotesk', system-ui, sans-serif", accent: '#9ff5ee', highlight: '#ffffff' },
  { id: 'typewriter', name: 'Typewriter', hint: 'Mono on a solid block', family: "'Space Mono', monospace", accent: '#10202b', highlight: '#ffd23f' },
  { id: 'comic', name: 'Comic', hint: 'Handwritten with a bold outline', family: "'Caveat', cursive", accent: '#ffffff', highlight: '#ffd23f' },
  { id: 'outline', name: 'Poster', hint: 'Tall condensed, outlined', family: "'Anton', Impact, sans-serif", accent: '#ffffff', highlight: '#ffd23f' },
  { id: 'sunset', name: 'Sunset', hint: 'Warm glowing lettering', family: "'Montserrat', system-ui, sans-serif", accent: '#ff7a3d', highlight: '#ffd27a' },
];

export const CAPTION_POSITIONS: { id: CaptionPosition; label: string }[] = [
  { id: 'top', label: 'Top' },
  { id: 'middle', label: 'Middle' },
  { id: 'bottom', label: 'Bottom' },
];

export const CAPTION_SIZES: { id: CaptionSize; label: string; scale: number }[] = [
  { id: 'sm', label: 'Small', scale: 0.8 },
  { id: 'md', label: 'Medium', scale: 1 },
  { id: 'lg', label: 'Large', scale: 1.25 },
];

/** Loaded only while the Captions page is mounted; the rest of the app is unaffected. */
export const CAPTION_FONTS_URL =
  'https://fonts.googleapis.com/css2?' +
  [
    'family=Bebas+Neue',
    'family=Fraunces:ital,wght@0,600;0,800;1,600;1,800',
    'family=Space+Grotesk:wght@500;700',
    'family=Space+Mono:wght@400;700',
    'family=Caveat:wght@700',
    'family=Anton',
    'family=Montserrat:ital,wght@1,800;1,900',
  ].join('&') +
  '&display=swap';

const pop = keyframes`
  from { opacity: 0; transform: translateY(8px) scale(0.94); }
  to { opacity: 1; transform: none; }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

/*
 * Every preset is an inline run (not a block), so a long caption wraps
 * naturally and a highlight box is drawn per line via box-decoration-break.
 * Sizes are in container units times the --cap-scale variable (set by size).
 */
const presetCss: Record<CaptionPresetId, RuleSet> = {
  bold: css`
    font-family: 'Bebas Neue', Impact, sans-serif;
    font-size: calc(var(--cap-scale, 1) * 7cqw);
    line-height: 1.22;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    color: var(--cap-ink);
    background: var(--cap-accent);
    padding: 0.04em 0.3em 0;
    border-radius: 0.12em;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  `,
  editorial: css`
    font-family: 'Fraunces', Georgia, serif;
    font-style: italic;
    font-weight: 600;
    font-size: calc(var(--cap-scale, 1) * 4.8cqw);
    line-height: 1.5;
    color: var(--cap-ink);
    background: var(--cap-accent);
    padding: 0.12em 0.5em;
    border-radius: 0.35em;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  `,
  clean: css`
    font-family: 'DM Sans', system-ui, sans-serif;
    font-weight: 700;
    font-size: calc(var(--cap-scale, 1) * 4.2cqw);
    line-height: 1.7;
    color: var(--cap-ink);
    background: color-mix(in srgb, var(--cap-accent) 74%, transparent);
    padding: 0.14em 0.6em;
    border-radius: 0.5em;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  `,
  neon: css`
    font-family: 'Space Grotesk', system-ui, sans-serif;
    font-weight: 700;
    font-size: calc(var(--cap-scale, 1) * 5cqw);
    line-height: 1.5;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--cap-accent);
    text-shadow:
      0 0 6px currentColor,
      0 0 18px color-mix(in srgb, currentColor 70%, transparent),
      0 0 36px color-mix(in srgb, currentColor 45%, transparent);
  `,
  typewriter: css`
    font-family: 'Space Mono', ui-monospace, monospace;
    font-weight: 700;
    font-size: calc(var(--cap-scale, 1) * 4cqw);
    line-height: 1.7;
    color: var(--cap-ink);
    background: var(--cap-accent);
    padding: 0.08em 0.45em;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  `,
  comic: css`
    font-family: 'Caveat', cursive;
    font-weight: 700;
    font-size: calc(var(--cap-scale, 1) * 6.4cqw);
    line-height: 1.25;
    color: var(--cap-accent);
    -webkit-text-stroke: 0.07em #10202b;
    paint-order: stroke fill;
    text-shadow: 0 0.09em 0 #10202b;
  `,
  outline: css`
    font-family: 'Anton', Impact, sans-serif;
    font-size: calc(var(--cap-scale, 1) * 7.4cqw);
    line-height: 1.15;
    letter-spacing: 0.01em;
    text-transform: uppercase;
    color: var(--cap-accent);
    -webkit-text-stroke: 0.035em #10202b;
    paint-order: stroke fill;
    text-shadow: 0 0.1em 0.25em rgba(0, 0, 0, 0.55);
  `,
  sunset: css`
    font-family: 'Montserrat', system-ui, sans-serif;
    font-style: italic;
    font-weight: 900;
    font-size: calc(var(--cap-scale, 1) * 5.6cqw);
    line-height: 1.3;
    text-transform: uppercase;
    color: var(--cap-accent);
    -webkit-text-stroke: 0.05em var(--cap-highlight);
    paint-order: stroke fill;
    text-shadow: 0 0.12em 0.3em rgba(0, 0, 0, 0.5);
  `,
};

export const PageHead = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;

  h1 {
    font-size: clamp(28px, 3.4vw, 40px);
    letter-spacing: -0.035em;
  }

  p {
    color: ${({ theme }) => theme.colors.inkSoft};
    margin-top: 6px;
    max-width: 44em;
  }
`;

export const Card = styled.section`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 22px;
`;

export const Drop = styled.label<{ $over: boolean }>`
  display: grid;
  place-items: center;
  gap: 10px;
  min-height: 260px;
  padding: 32px;
  text-align: center;
  cursor: pointer;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 2px dashed ${({ theme, $over }) => ($over ? theme.colors.primary : theme.colors.borderStrong)};
  background: ${({ theme, $over }) => ($over ? theme.colors.primarySoft : theme.colors.white)};
  transition:
    border-color 0.15s,
    background 0.15s;

  .ic {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 16px;
    background: linear-gradient(135deg, #ffc15e, #ff7a3d);
    color: #10202b;
    box-shadow: 0 12px 26px -10px rgba(255, 122, 61, 0.7);
  }

  b {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 22px;
    letter-spacing: -0.02em;
  }

  small {
    color: ${({ theme }) => theme.colors.mist};
    font-size: 13.5px;
  }

  input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &:focus-within {
    outline: 3px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`;

export const Problem = styled.p`
  margin-top: 14px;
  padding: 12px 16px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.errorSoft};
  color: ${({ theme }) => theme.colors.error};
  font-size: 14px;
  font-weight: 600;
`;

export const Notice = styled.p`
  margin-top: 14px;
  padding: 12px 16px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.successSoft};
  color: ${({ theme }) => theme.colors.successText};
  font-size: 14px;
  font-weight: 600;
`;

export const FileRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;

  .meta {
    min-width: 0;
  }

  .name {
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 8px;
  }

  .facts span {
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    background: ${({ theme }) => theme.colors.background};
    border: 1px solid ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.inkSoft};
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
`;

export const Working = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.primarySoft};
  color: ${({ theme }) => theme.colors.primaryDeep};
  font-weight: 600;
  font-size: 14.5px;

  .spin {
    animation: ${spin} 1s linear infinite;
  }
`;

export const Setup = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 18px;
  align-items: start;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Stage = styled.div`
  position: relative;
  container-type: inline-size;
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  background: #0b161d;
  box-shadow: ${({ theme }) => theme.shadows.md};

  video {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: contain;
  }
`;

export const Overlay = styled.div<{ $position: CaptionPosition }>`
  position: absolute;
  left: 0;
  right: 0;
  padding: 0 7%;
  pointer-events: none;
  text-align: center;

  ${({ $position }) =>
    $position === 'top'
      ? css`
          top: 7%;
        `
      : $position === 'middle'
        ? css`
            top: 50%;
            transform: translateY(-50%);
          `
        : css`
            bottom: 9%;
          `}
`;

export const CaptionText = styled.span<{ $preset: CaptionPresetId }>`
  display: inline;
  animation: ${pop} 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
  ${({ $preset }) => presetCss[$preset]}
`;

/** One word of a karaoke line: turns the highlight colour once it has been spoken. */
export const Word = styled.span<{ $sung: boolean }>`
  transition: color 0.12s;
  ${({ $sung }) => ($sung ? css`color: var(--cap-highlight);` : '')}
`;

export const Label = styled.span`
  display: block;
  margin: 18px 0 10px;
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.inkSoft};
`;

export const Presets = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const PresetButton = styled.button<{ $active: boolean }>`
  display: grid;
  gap: 4px;
  padding: 12px 14px;
  text-align: left;
  cursor: pointer;
  border-radius: 14px;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
  background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : theme.colors.white)};
  transition:
    border-color 0.15s,
    background 0.15s;

  .sample {
    font-size: 20px;
    line-height: 1.2;
    color: ${({ theme }) => theme.colors.ink};
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  b {
    font-size: 13.5px;
    color: ${({ theme }) => theme.colors.ink};
  }

  small {
    color: ${({ theme }) => theme.colors.mist};
    font-size: 12.5px;
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const Chip = styled.button<{ $active: boolean }>`
  padding: 7px 14px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
  background: ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.white)};
  color: ${({ theme, $active }) => ($active ? theme.colors.white : theme.colors.inkSoft)};
  transition:
    background 0.15s,
    color 0.15s,
    border-color 0.15s;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

export const ColourRow = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px 6px 6px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.white};
  font-size: 13.5px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkSoft};
  cursor: pointer;

  input {
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    cursor: pointer;
  }
`;

export const Toggle = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkSoft};

  input {
    width: 16px;
    height: 16px;
    accent-color: ${({ theme }) => theme.colors.primary};
  }

  &[aria-disabled='true'] {
    opacity: 0.5;
  }
`;

export const SavedRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 4px;

  .saved {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 4px 4px 12px;
    border-radius: 999px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.background};
    font-size: 13.5px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.ink};
  }

  .saved button {
    border: 0;
    background: none;
    padding: 4px 6px;
    border-radius: 999px;
    cursor: pointer;
    color: ${({ theme }) => theme.colors.mist};
    font-size: 15px;
    line-height: 1;
  }

  .saved button:hover {
    color: ${({ theme }) => theme.colors.error};
  }
`;

export const SaveStyle = styled.form`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;

  input {
    flex: 1 1 180px;
    min-width: 0;
    padding: 9px 14px;
    border-radius: 999px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    font: inherit;
    font-size: 14px;
    background: ${({ theme }) => theme.colors.white};
    color: ${({ theme }) => theme.colors.ink};
  }

  input:focus {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 1px;
  }
`;

export const CueList = styled.ol`
  display: grid;
  gap: 6px;
  max-height: 520px;
  overflow-y: auto;
  padding-right: 4px;
  list-style: none;
`;

export const CueRow = styled.li<{ $active: boolean }>`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  padding: 8px 10px;
  border-radius: 12px;
  background: ${({ theme, $active }) => ($active ? theme.colors.primarySoft : 'transparent')};
  transition: background 0.15s;

  &:hover {
    background: ${({ theme }) => theme.colors.background};
  }

  .time {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 12.5px;
    font-weight: 700;
    color: ${({ theme, $active }) => ($active ? theme.colors.primaryDeep : theme.colors.mist)};
    padding-top: 10px;
    white-space: nowrap;
    cursor: pointer;
  }

  textarea {
    width: 100%;
    min-height: 40px;
    padding: 9px 12px;
    border-radius: 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.white};
    color: ${({ theme }) => theme.colors.ink};
    font: inherit;
    font-size: 15px;
    line-height: 1.45;
    resize: vertical;
  }

  textarea:focus {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 1px;
  }
`;

export const TranslateBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  padding: 12px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.background};

  label {
    font-size: 13.5px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.inkSoft};
  }

  select {
    flex: 1 1 180px;
    min-width: 0;
    padding: 9px 12px;
    border-radius: 999px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.white};
    color: ${({ theme }) => theme.colors.ink};
    font: inherit;
    font-size: 14px;
  }
`;

export const Exports = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

export const ListHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;

  b {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 18px;
  }

  small {
    color: ${({ theme }) => theme.colors.mist};
  }
`;

export const Empty = styled.p`
  padding: 28px 12px;
  text-align: center;
  color: ${({ theme }) => theme.colors.mist};
`;
