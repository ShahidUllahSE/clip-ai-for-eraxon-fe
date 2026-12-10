/* Generated from the Clip AI prototype (v18) — sign-in / sign-up screen styles. */
import styled, { css, keyframes } from 'styled-components'

export const rise = keyframes`from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}`

export const blink = keyframes`0%{opacity:1}50%{opacity:.2}`

export const shine = keyframes`0%,62%{left:-60%}100%{left:130%}`

export const AuthLayout = styled.div`
  min-height: 100vh; display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1.05fr);
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { grid-template-columns: minmax(0,1fr); }
`

export const AuthFormSide = styled.div`
  position: relative; display: flex; flex-direction: column; padding: 28px clamp(24px, 6vw, 88px);
  background: radial-gradient(55% 40% at 0% 0%, rgba(20,163,165,.12), transparent 70%), radial-gradient(45% 40% at 100% 100%, rgba(255,122,61,.08), transparent 70%), ${({ theme }) => theme.colors.background};
  .bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .back { display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border: 0; border-radius: 999px; background: none; cursor: pointer; font: inherit; font-size: 14px; font-weight: 600; color: ${({ theme }) => theme.colors.inkSoft}; transition: background .2s, color .2s; }
  .back:hover { background: ${({ theme }) => theme.colors.primarySoft}; color: ${({ theme }) => theme.colors.primaryDeep}; }
  form { width: 100%; max-width: 420px; margin: auto 0; padding: 36px 0; }
  form > * { animation: ${rise} .7s cubic-bezier(.2,.8,.2,1) both; }
  form > :nth-child(2) { animation-delay: .06s; } form > :nth-child(3) { animation-delay: .12s; } form > :nth-child(4) { animation-delay: .18s; } form > :nth-child(5) { animation-delay: .22s; }
  form > :nth-child(6) { animation-delay: .26s; } form > :nth-child(7) { animation-delay: .3s; } form > :nth-child(n+8) { animation-delay: .34s; }
  form > .str, form > .err { animation: ${rise} .35s cubic-bezier(.2,.8,.2,1) both; }
  .pill { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; font-size: 12.5px; font-weight: 700; background: ${({ theme }) => theme.colors.primarySoft}; color: ${({ theme }) => theme.colors.primaryDeep}; }
  .pill i { width: 7px; height: 7px; border-radius: 50%; background: ${({ theme }) => theme.colors.accent}; box-shadow: 0 0 0 3px rgba(255,122,61,.2); }
  h1 { margin-top: 16px; font-size: clamp(34px, 4vw, 46px); font-weight: 800; letter-spacing: -0.04em; line-height: 1.05; }
  h1 .hl { background: linear-gradient(100deg, ${({ theme }) => theme.colors.primaryDeep}, ${({ theme }) => theme.colors.primary} 50%, #17B0A8); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .sub { color: ${({ theme }) => theme.colors.inkSoft}; margin: 10px 0 28px; font-size: 16.5px; }
  .gbtn { height: 52px; font-size: 15.5px; background: #fff; border-color: ${({ theme }) => theme.colors.border}; box-shadow: ${({ theme }) => theme.shadows.soft}; }
  .gbtn:hover { border-color: ${({ theme }) => theme.colors.primary}; color: ${({ theme }) => theme.colors.ink}; transform: translateY(-1px); }
  .field { margin-bottom: 16px; }
  .ctrl { position: relative; }
  .ctrl > svg { position: absolute; left: 15px; top: 50%; transform: translateY(-50%); color: ${({ theme }) => theme.colors.mist}; pointer-events: none; transition: color .2s; }
  .ctrl input { height: 52px; padding-left: 44px; border-radius: 14px; background: #fff; border: 1.5px solid ${({ theme }) => theme.colors.border}; font-size: 15.5px; transition: border-color .2s, box-shadow .2s; }
  .ctrl input:hover { border-color: #BFD7D9; }
  .ctrl input:focus { outline: none; border-color: ${({ theme }) => theme.colors.primary}; box-shadow: 0 0 0 4px rgba(15,139,141,.15); }
  .ctrl:focus-within > svg { color: ${({ theme }) => theme.colors.primary}; }
  .ctrl input.pw { padding-right: 50px; }
  .eye { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 10px; background: none; cursor: pointer; color: ${({ theme }) => theme.colors.mist}; }
  .eye:hover { background: ${({ theme }) => theme.colors.primarySoft}; color: ${({ theme }) => theme.colors.primaryDeep}; }
  .str { display: flex; align-items: center; gap: 6px; margin: -6px 0 16px; }
  .str i { flex: 1; height: 5px; border-radius: 99px; background: ${({ theme }) => theme.colors.border}; transition: background .3s; }
  .str i.on { background: linear-gradient(90deg, #14A3A5, #2E9E5B); } .str.lo i.on { background: ${({ theme }) => theme.colors.accent}; }
  .str small { min-width: 70px; text-align: right; font-size: 12.5px; font-weight: 600; color: ${({ theme }) => theme.colors.inkSoft}; }
  .err { display: flex; gap: 8px; align-items: flex-start; padding: 10px 12px; border-radius: 12px; background: #FFE9DE; color: #B4400F; font-size: 14px; margin-bottom: 14px; }
  .sbm { position: relative; overflow: hidden; height: 54px; margin-top: 4px; color: #fff; background: linear-gradient(135deg, #17B0AD, #0A6466);
    box-shadow: 0 14px 32px -10px rgba(15,139,141,.7), inset 0 1px 0 rgba(255,255,255,.25); }
  .sbm:hover { background: linear-gradient(135deg, #1CC2BE, #0B7375); transform: translateY(-1px); }
  .sbm::after { content: ""; position: absolute; top: 0; bottom: 0; left: -60%; width: 38%; pointer-events: none; background: linear-gradient(100deg, transparent, rgba(255,255,255,.45), transparent); transform: skewX(-20deg); animation: ${shine} 4s ease-in-out infinite; }
  .sbm .arr { transition: transform .2s; } .sbm:hover .arr { transform: translateX(4px); }
  .switch { margin-top: 22px; font-size: 15px; color: ${({ theme }) => theme.colors.inkSoft}; text-align: center; }
  .switch button { background: none; border: 0; color: ${({ theme }) => theme.colors.primary}; font-weight: 700; cursor: pointer; padding: 0; font: inherit; font-weight: 700; }
  .switch button:hover { text-decoration: underline; }
  .perks { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 16px; margin-top: 18px; font-size: 13px; color: ${({ theme }) => theme.colors.mist}; }
  .perks span { display: inline-flex; align-items: center; gap: 6px; } .perks svg { color: ${({ theme }) => theme.colors.success}; }
  .foot { font-size: 13px; color: ${({ theme }) => theme.colors.mist}; }
`

export const OrDivider = styled.div`
  display: flex; align-items: center; gap: 12px; margin: 20px 0; font-size: 13px; color: ${({ theme }) => theme.colors.mist};
  &::before, &::after { content: ''; flex: 1; border-top: 1px solid ${({ theme }) => theme.colors.border}; }
`

export const AuthArtSide = styled.div`
  position: relative; overflow: hidden; isolation: isolate; display: flex; align-items: center; justify-content: center; padding: 48px clamp(28px, 4vw, 64px); color: #fff;
  background: radial-gradient(60% 50% at 85% 8%, rgba(20,163,165,.5), transparent 70%), radial-gradient(50% 45% at 8% 96%, rgba(255,122,61,.28), transparent 70%), linear-gradient(160deg, #10313B, #0B161D 70%);
  &::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; background-image: linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px);
    background-size: 48px 48px; -webkit-mask-image: radial-gradient(70% 60% at 60% 30%, #000, transparent 80%); mask-image: radial-gradient(70% 60% at 60% 30%, #000, transparent 80%); }
  &::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: .14; mix-blend-mode: overlay; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
  .inner { width: 100%; max-width: 580px; display: flex; flex-direction: column; gap: 26px; }
  .inner > * { animation: ${rise} .8s cubic-bezier(.2,.8,.2,1) both; } .inner > :nth-child(2) { animation-delay: .1s; } .inner > :nth-child(3) { animation-delay: .2s; } .inner > :nth-child(n+4) { animation-delay: .32s; }
  .rec { align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; padding: 5px 11px; border-radius: 8px; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 12px; font-weight: 700;
    color: #FFB089; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.12); }
  .rec i { width: 8px; height: 8px; border-radius: 50%; background: #FF5A36; box-shadow: 0 0 8px #FF5A36; animation: ${blink} 1.2s steps(1) infinite; }
  h2 { color: #fff; font-size: clamp(28px, 2.8vw, 40px); font-weight: 800; letter-spacing: -.03em; line-height: 1.1; max-width: 13em; }
  h2 span { background: linear-gradient(100deg, #7FE3DE, #FFC15E); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .card { border-radius: 20px; box-shadow: 0 40px 80px -30px rgba(0,0,0,.65); }
  .fan { display: flex; justify-content: center; padding-top: 4px; }
  .th { position: relative; flex: none; width: 108px; height: 192px; margin: 0 -9px; border-radius: 16px; overflow: hidden; border: 3px solid rgba(255,255,255,.92);
    box-shadow: 0 22px 44px -14px rgba(0,0,0,.75); transition: transform .35s cubic-bezier(.2,.8,.2,1); }
  .th:nth-child(1) { transform: rotate(-8deg) translateY(10px); } .th:nth-child(2) { transform: rotate(-3deg); z-index: 1; } .th:nth-child(3) { transform: rotate(3deg); z-index: 1; } .th:nth-child(4) { transform: rotate(8deg) translateY(10px); }
  .th:hover { transform: translateY(-12px) rotate(0) scale(1.06); z-index: 3; }
  .th img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 28%; display: block; }
  .th::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 50%, rgba(0,0,0,.55)); }
  .th b { position: absolute; z-index: 1; left: 6px; right: 6px; bottom: 30px; text-align: center; font-family: ${({ theme }) => theme.fonts.heading}; font-size: 11px; font-weight: 800; text-transform: uppercase; line-height: 1.15; text-shadow: 0 1px 0 #000, 0 0 6px rgba(0,0,0,.7); }
  .th b em { font-style: normal; color: #10202B; background: #FFD43B; padding: 0 3px; border-radius: 3px; text-shadow: none; }
  .th span { position: absolute; z-index: 1; left: 7px; bottom: 7px; padding: 1px 6px; border-radius: 5px; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 10px; font-weight: 700; background: rgba(0,0,0,.6); }
  .note { margin-top: -10px; text-align: center; font-size: 12.5px; color: #7F98A3; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { display: none; }
`

export const BrandButton = styled.button`
  align-self: flex-start; background: none; border: 0; cursor: pointer; padding: 0;
`

export const WaveCard = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadows.lift};
  padding: 20px 20px 18px;
`

export const WaveHeader = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px;
  font-size: 14px; color: ${({ theme }) => theme.colors.inkSoft};
  strong { color: ${({ theme }) => theme.colors.ink}; }
`

export const WaveTrack = styled.div`
  display: flex; align-items: center; height: 120px; padding: 0 4px;
  background: ${({ theme }) => theme.colors.background}; border-radius: ${({ theme }) => theme.radii.md}; overflow: hidden;
`

export const WaveSegment = styled.div<{ $cut?: any; $kind?: any; $w?: any }>`
  display: flex; align-items: center; gap: 2px; height: 100%; padding: 0 1px;
  overflow: hidden; flex: none;
  max-width: ${(e) => e.$w}px;
  transition: max-width .7s cubic-bezier(.7,0,.2,1), opacity .5s, padding .7s;
  ${(e) => e.$kind!=="speech"&&css`
    background: ${e.theme.colors.accentSoft};
    ${e.$cut&&css`max-width: 0; opacity: 0; padding: 0;`}
  `}
  span {
    width: 4px; flex: none; border-radius: 3px;
    background: ${(e) => e.$kind==="speech"?e.theme.colors.primary:e.theme.colors.accent};
  }
`

export const WaveLegend = styled.div`
  display: flex; flex-wrap: wrap; gap: 16px; margin-top: 14px; font-size: 13px; color: ${({ theme }) => theme.colors.inkSoft};
  i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
`

export const WaveReplay = styled.button`
  border: 0; background: ${({ theme }) => theme.colors.primarySoft}; color: ${({ theme }) => theme.colors.primaryDeep};
  display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px;
  font-size: 13px; font-weight: 600; cursor: pointer;
`

export const WaveClock = styled.span<{ $cut?: any }>`
  font-family: ${({ theme }) => theme.fonts.heading}; font-weight: 700; font-size: 22px;
  color: ${(e) => e.$cut?e.theme.colors.success:e.theme.colors.ink}; transition: color .4s;
`
