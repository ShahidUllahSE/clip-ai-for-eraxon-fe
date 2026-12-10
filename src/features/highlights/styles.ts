import styled, { keyframes } from 'styled-components'

const mono = `ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace`
const blink = keyframes`0%{opacity:1}50%{opacity:.25}`
const sweep = keyframes`from{transform:translateX(-100%)}to{transform:translateX(250%)}`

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
`

export const Privacy = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding: 14px 18px;
  border-radius: 16px;
  background: ${({ theme }) => theme.colors.warningSoft};
  color: ${({ theme }) => theme.colors.warningText};
  font-size: 14.5px;

  svg {
    flex: none;
  }
`

export const Card = styled.section`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 22px;
`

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
`

export const Setup = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: 18px;
  align-items: start;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr);
  }

  video {
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 14px;
    background: #0b161d;
    object-fit: contain;
  }

  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 12px;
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

  .name {
    font-weight: 700;
    margin-top: 14px;
    overflow-wrap: anywhere;
  }
`

export const Label = styled.span`
  display: block;
  margin: 18px 0 8px;
  font-size: 13px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.inkSoft};

  &:first-child {
    margin-top: 0;
  }

  small {
    font-weight: 500;
    color: ${({ theme }) => theme.colors.mist};
  }
`

export const Seg = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.border};

  button {
    border: 0;
    cursor: pointer;
    padding: 7px 14px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    background: transparent;
    color: ${({ theme }) => theme.colors.inkSoft};
  }

  button[aria-pressed='true'] {
    background: #fff;
    color: ${({ theme }) => theme.colors.primaryDeep};
    box-shadow: 0 1px 4px rgba(16, 32, 43, 0.12);
  }
`

/* ---------- dark editor panel ---------- */

export const Panel = styled.section`
  position: relative;
  padding: 16px;
  border-radius: 24px;
  color: #cfe0e3;
  background:
    radial-gradient(60% 50% at 85% 0%, rgba(20, 163, 165, 0.28), transparent 70%),
    radial-gradient(50% 40% at 0% 100%, rgba(255, 122, 61, 0.14), transparent 70%),
    linear-gradient(160deg, #132835, #0b161d 75%);
  box-shadow: 0 40px 90px -40px rgba(10, 100, 102, 0.6);

  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
    margin-bottom: 12px;
    font-size: 12.5px;
    font-weight: 600;
  }

  .file {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    color: #fff;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .file svg {
    color: #ffc15e;
    flex: none;
  }

  .len {
    font-family: ${mono};
    padding: 3px 8px;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.07);
  }

  .stat {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 5px 11px;
    border-radius: 999px;
    background: rgba(95, 212, 207, 0.13);
    color: #7fe3de;
  }

  .stat.done {
    background: rgba(255, 193, 94, 0.15);
    color: #ffc15e;
  }

  .stat i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
    animation: ${blink} 1.2s steps(1) infinite;
  }

  .stat.done i {
    animation: none;
  }
`

export const Monitor = styled.div`
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: 14px;
  overflow: hidden;
  background: #0b161d;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);

  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #000;
  }

  .chip {
    position: absolute;
    z-index: 2;
    padding: 4px 9px;
    border-radius: 7px;
    font-family: ${mono};
    font-size: 11px;
    font-weight: 700;
    color: #fff;
    background: rgba(10, 20, 26, 0.65);
    pointer-events: none;
  }

  .c-tl {
    top: 14px;
    left: 14px;
  }

  .c-tr {
    top: 14px;
    right: 14px;
  }

  .nopreview {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 24px;
    text-align: center;
    font-size: 14px;
    color: #9db4bf;
  }
`

export const Scan = styled.div`
  margin-top: 14px;
  padding: 18px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.04);

  .bar {
    position: relative;
    height: 10px;
    border-radius: 99px;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.08);
  }

  .bar i {
    position: absolute;
    inset: 0 auto 0 0;
    border-radius: inherit;
    background: linear-gradient(90deg, #14a3a5, #5fd4cf 60%, #ffc15e);
    transition: width 0.3s;
  }

  .bar b {
    position: absolute;
    inset: 0;
    width: 30%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25), transparent);
    animation: ${sweep} 1.6s linear infinite;
  }

  p {
    margin-top: 10px;
    font-size: 13.5px;
    color: #9db4bf;
  }

  p strong {
    color: #fff;
  }
`

export const Timeline = styled.div`
  position: relative;
  margin-top: 14px;
  padding: 26px 10px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);

  .curve {
    position: relative;
    height: 64px;
  }

  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .reg {
    position: absolute;
    top: 0;
    bottom: 0;
    border-radius: 4px;
    pointer-events: none;
    background: rgba(255, 193, 94, 0.18);
    box-shadow: inset 0 0 0 1.5px rgba(255, 193, 94, 0.8);
  }

  .reg.on {
    background: rgba(255, 255, 255, 0.22);
    box-shadow: inset 0 0 0 2px #fff;
  }

  .mk {
    position: absolute;
    top: -22px;
    width: 22px;
    height: 20px;
    margin-left: -11px;
    padding: 0;
    border: 0;
    border-radius: 6px 6px 6px 1px;
    cursor: pointer;
    display: grid;
    place-items: center;
    color: #10202b;
    background: #ffc15e;
    font-size: 10.5px;
    font-weight: 800;
    box-shadow: 0 0 14px rgba(255, 193, 94, 0.55);
    transition: transform 0.15s;
  }

  .mk.on {
    transform: scale(1.2);
    background: #fff;
  }

  .ruler {
    display: flex;
    justify-content: space-between;
    margin-top: 6px;
    font-family: ${mono};
    font-size: 10.5px;
    color: #7f98a3;
  }
`

export const Detail = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  font-size: 13.5px;

  .what {
    flex: 1;
    min-width: 200px;
  }

  .what b {
    display: block;
    color: #fff;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 19px;
    letter-spacing: -0.02em;
  }

  .what span {
    font-family: ${mono};
    font-size: 12px;
    color: #9db4bf;
  }

  .trim {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-family: ${mono};
    font-size: 12px;
    color: #cfe0e3;
  }

  .trim button {
    min-width: 34px;
    height: 30px;
    border: 0;
    border-radius: 8px;
    cursor: pointer;
    font: inherit;
    font-weight: 700;
    color: #fff;
    background: rgba(255, 255, 255, 0.1);
  }

  .trim button:hover {
    background: rgba(255, 255, 255, 0.18);
  }

  .trim em {
    font-style: normal;
    color: #7f98a3;
    margin: 0 4px;
  }
`

export const Bin = styled.div`
  margin-top: 14px;

  .bh {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
    font-size: 13px;
    color: #9db4bf;
  }

  .bh b {
    color: #fff;
    font-size: 14px;
  }

  .bh .sp {
    margin-left: auto;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .exp {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 13px;
    border: 0;
    border-radius: 999px;
    cursor: pointer;
    font: inherit;
    font-size: 12.5px;
    font-weight: 700;
    color: #10202b;
    background: linear-gradient(135deg, #ffc15e, #ff7a3d);
  }

  .exp.ghost {
    color: #cfe0e3;
    background: rgba(255, 255, 255, 0.1);
  }

  .exp:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .clips {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: 10px;
  }

  .clip {
    position: relative;
    aspect-ratio: 16 / 10;
    border-radius: 12px;
    overflow: hidden;
    cursor: pointer;
    color: #fff;
    background-size: cover;
    background-position: center;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);
    transition:
      transform 0.2s,
      box-shadow 0.2s;
  }

  .clip:hover {
    transform: translateY(-3px);
  }

  .clip.on {
    box-shadow:
      0 0 0 2px #ffc15e,
      0 12px 24px -10px rgba(255, 193, 94, 0.75);
  }

  .clip::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(transparent 35%, rgba(0, 0, 0, 0.7));
    pointer-events: none;
  }

  .clip .n {
    position: absolute;
    z-index: 1;
    top: 7px;
    left: 7px;
    display: grid;
    place-items: center;
    width: 22px;
    height: 20px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 800;
    color: #10202b;
    background: #ffc15e;
  }

  .clip .tc {
    position: absolute;
    z-index: 1;
    top: 8px;
    right: 8px;
    font-family: ${mono};
    font-size: 10.5px;
    font-weight: 600;
    padding: 1px 5px;
    border-radius: 5px;
    background: rgba(0, 0, 0, 0.5);
  }

  .clip .lb {
    position: absolute;
    z-index: 1;
    left: 8px;
    right: 8px;
    bottom: 7px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 6px;
    font-size: 11.5px;
    font-weight: 700;
  }

  .clip .lb small {
    font-family: ${mono};
    font-weight: 600;
  }

  .clip .score {
    display: block;
    height: 3px;
    margin-top: 4px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.25);
    overflow: hidden;
  }

  .clip .score i {
    display: block;
    height: 100%;
    background: #ffc15e;
  }

  .clip .x {
    position: absolute;
    z-index: 2;
    top: 6px;
    right: 6px;
    display: none;
    place-items: center;
    width: 24px;
    height: 24px;
    border: 0;
    border-radius: 7px;
    cursor: pointer;
    color: #fff;
    background: rgba(0, 0, 0, 0.6);
  }

  .clip:hover .x,
  .clip:focus-within .x {
    display: grid;
  }

  .clip:hover .tc,
  .clip:focus-within .tc {
    display: none;
  }
`

export const Problem = styled.div`
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: 12px;
  font-size: 14px;
  background: ${({ theme }) => theme.colors.accentSoft};
  color: ${({ theme }) => theme.colors.accentText};
`
