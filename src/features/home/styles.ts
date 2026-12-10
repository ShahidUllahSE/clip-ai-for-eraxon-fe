/* Generated from the Clip AI prototype (v18) — landing page styles. */
import styled, { css, keyframes } from 'styled-components'
import { Container } from '@/components/ui'

/** Icon tile colours for the hero tool chips: [background, foreground]. */
export const chipHues = {
  teal: ['#E0F2F1', '#0A6466'],
  orange: ['#FFE9DE', '#C2501A'],
  ink: ['#10202B', '#FFFFFF'],
  yellow: ['#FFF1C2', '#8A5A00'],
  green: ['#E1F4E8', '#1F6E3F'],
} as const

export type ChipHue = keyof typeof chipHues

export const blink = keyframes`0%{opacity:1}50%{opacity:.2}`

export const marquee = keyframes`from{transform:translateX(0)}to{transform:translateX(-50%)}`

export const fillBar = keyframes`from{width:0}to{width:100%}`

export const talk = keyframes`0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-.6%) rotate(-.3deg)}70%{transform:translateY(.4%) rotate(.3deg)}`

export const spin = keyframes`to{transform:rotate(360deg)}`

export const drift = keyframes`from{transform:translate(-4%,-3%) scale(1)}to{transform:translate(4%,3%) scale(1.08)}`

export const rise = keyframes`from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}`

export const draw = keyframes`from{transform:scaleX(0)}to{transform:scaleX(1)}`

export const floatY = keyframes`0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-8px) rotate(-2deg)}`

export const barSlide = keyframes`0%{transform:translateX(-110%)}100%{transform:translateX(260%)}`

export const pulse = keyframes`0%{box-shadow:0 0 0 0 rgba(15,139,141,.45)}100%{box-shadow:0 0 0 10px rgba(15,139,141,0)}`

export const scan = keyframes`from{left:0}to{left:100%}`

export const colUp = keyframes`from { transform: translateY(0); } to { transform: translateY(-50%); }`

export const colDown = keyframes`from { transform: translateY(-50%); } to { transform: translateY(0); }`

export const punchIn = keyframes`0%, 45% { transform: scale(1); } 50%, 95% { transform: scale(1.18); } 100% { transform: scale(1); }`

export const faceTrack = keyframes`0%, 100% { transform: translate(-3px, 0); } 50% { transform: translate(5px, -2px); }`

export const flicker = keyframes`50% { opacity: .25; }`

export const livePulse = keyframes`0%, 100% { box-shadow: 0 0 0 0 rgba(15,139,141,.45); } 50% { box-shadow: 0 0 0 6px rgba(15,139,141,0); }`

export const lookPunch = keyframes`0%, 60%, 100% { transform: scale(1); } 66%, 92% { transform: scale(1.1); }`

export const reducedMotion = css`@media (prefers-reduced-motion: reduce) { animation: none; }`

export const HeaderBar = styled.header`
  position: sticky; top: 0; z-index: 20; backdrop-filter: blur(12px);
  background: rgba(243,247,247,.82); border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`

export const HeaderInner = styled(Container)`
  display: flex; align-items: center; gap: 28px; height: 68px;
  nav { display: flex; gap: 24px; margin-right: auto; font-size: 15px; font-weight: 500; color: ${({ theme }) => theme.colors.inkSoft}; }
  nav a { text-decoration: none; } nav a:hover { color: ${({ theme }) => theme.colors.primary}; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { nav { display: none; } > div { margin-left: auto; } }
`

export const FooterBar = styled.footer`
  border-top: 1px solid ${({ theme }) => theme.colors.border}; padding: 32px 0; font-size: 14px; color: ${({ theme }) => theme.colors.mist};
  > div { display: flex; flex-wrap: wrap; gap: 20px; align-items: center; justify-content: space-between; }
`

export const HeroSection = styled.section`
  h1, h2, h3, h4 { color: inherit; }
  position: relative; overflow: hidden; isolation: isolate;
  background:
    radial-gradient(46% 60% at 80% 40%, rgba(15,139,141,.17), transparent 70%),
    radial-gradient(34% 44% at 2% 100%, rgba(255,122,61,.13), transparent 70%),
    radial-gradient(30% 36% at 42% -4%, rgba(245,165,36,.10), transparent 70%);
  &::before { content: ""; position: absolute; inset: 0; z-index: -1;
    background-image: radial-gradient(rgba(16,32,43,.10) 1px, transparent 1.3px); background-size: 22px 22px;
    -webkit-mask-image: radial-gradient(60% 70% at 72% 42%, #000, transparent 75%); mask-image: radial-gradient(60% 70% at 72% 42%, #000, transparent 75%); }
  &::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: .09; mix-blend-mode: multiply; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
`

export const HeroGrid = styled(Container)`
  display: grid; grid-template-columns: 1.05fr 1fr; gap: 56px; align-items: center; padding-top: 64px; padding-bottom: 96px;
  > * { min-width: 0; }
  > div:first-child > * { animation: ${rise} .7s cubic-bezier(.2,.8,.2,1) both; }
  > div:first-child > *:nth-child(2) { animation-delay: .08s; } > div:first-child > *:nth-child(3) { animation-delay: .16s; }
  > div:first-child > *:nth-child(4) { animation-delay: .24s; } > div:first-child > *:nth-child(5) { animation-delay: .32s; }
  .hx-go { background: linear-gradient(135deg, #14A3A5, ${({ theme }) => theme.colors.primaryDeep}); box-shadow: 0 12px 30px -8px rgba(15,139,141,.6), inset 0 1px 0 rgba(255,255,255,.28); }
  .hx-go:hover { background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary}, #08494B); box-shadow: 0 16px 36px -8px rgba(15,139,141,.7), inset 0 1px 0 rgba(255,255,255,.28); }
  .hx-go .arr { transition: transform .2s; } .hx-go:hover .arr { transform: translateX(4px); }
  .hx-see { background: rgba(255,255,255,.75); backdrop-filter: blur(6px); }
  .hx-see svg { color: ${({ theme }) => theme.colors.primary}; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { grid-template-columns: minmax(0, 1fr); padding-top: 40px; gap: 36px; }
`

export const HeroTitle = styled.h1`
  font-size: clamp(44px, 6.4vw, 80px); font-weight: 800; letter-spacing: -0.045em; line-height: .98;
  .hl { background: linear-gradient(100deg, ${({ theme }) => theme.colors.primaryDeep} 0%, ${({ theme }) => theme.colors.primary} 50%, #17B0A8 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-box-decoration-break: clone; box-decoration-break: clone; padding-bottom: .06em; }
  .sil { position: relative; }
  .sil::after { content: ""; position: absolute; left: 1%; right: 8%; bottom: -.04em; height: .1em; border-radius: 99px; transform-origin: left;
    background: linear-gradient(90deg, ${({ theme }) => theme.colors.primary} 0 22%, transparent 22% 28%, ${({ theme }) => theme.colors.accent} 28% 44%, transparent 44% 50%, ${({ theme }) => theme.colors.primary} 50% 78%, transparent 78% 84%, ${({ theme }) => theme.colors.accent} 84% 100%);
    animation: ${draw} .9s .45s cubic-bezier(.2,.8,.2,1) both; }
`

export const HeroLead = styled.p`
  font-size: 19px; line-height: 1.6; color: ${({ theme }) => theme.colors.inkSoft}; max-width: 30em; margin: 24px 0 32px;
`

export const Row = styled.div` display: flex; flex-wrap: wrap; gap: 12px; align-items: center; `

export const Ticks = styled.p`
  display: flex; flex-wrap: wrap; gap: 8px 20px; font-size: 14px; font-weight: 500; color: ${({ theme }) => theme.colors.inkSoft}; margin-top: 24px;
  span { display: inline-flex; align-items: center; gap: 7px; }
  i { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; background: ${({ theme }) => theme.colors.successSoft}; color: ${({ theme }) => theme.colors.success}; }
`

export const Eyebrow = styled.p`
  display: inline-flex; align-items: center; gap: 10px; padding: 5px 14px 5px 5px; margin-bottom: 24px;
  border-radius: 999px; background: rgba(255,255,255,.85); border: 1px solid ${({ theme }) => theme.colors.border}; box-shadow: ${({ theme }) => theme.shadows.soft};
  font-size: 14px; font-weight: 600; color: ${({ theme }) => theme.colors.inkSoft}; backdrop-filter: blur(6px);
  i { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; color: #fff;
    background: linear-gradient(135deg, #14A3A5, ${({ theme }) => theme.colors.primaryDeep}); animation: ${pulse} 2.2s ease-out infinite; }
`

export const HeroArt = styled.div`
  position: relative; isolation: isolate; justify-self: center; width: 100%; max-width: 430px; display: grid; place-items: center; padding: 20px 0;
  &::before { content: ""; position: absolute; inset: 2% 4%; z-index: -1; border-radius: 40px; transform: rotate(-3deg);
    background: linear-gradient(160deg, rgba(255,255,255,.95), rgba(224,242,241,.75)); border: 1px solid rgba(255,255,255,.9);
    box-shadow: 0 40px 90px -30px rgba(10,100,102,.45), 0 0 0 1px rgba(15,139,141,.06); }
  &::after { content: ""; position: absolute; width: 180px; height: 180px; right: -20px; top: -10px; z-index: -2; border-radius: 50%;
    background: radial-gradient(circle, rgba(255,122,61,.35), transparent 70%); filter: blur(10px); }
  .chip { position: absolute; left: -10px; bottom: 64px; z-index: 2; display: flex; align-items: center; gap: 10px;
    padding: 10px 16px 10px 10px; background: #fff; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: 16px;
    box-shadow: ${({ theme }) => theme.shadows.lift}; animation: ${floatY} 5s ease-in-out infinite; }
  .chip i { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; background: ${({ theme }) => theme.colors.accentSoft}; color: ${({ theme }) => theme.colors.accent}; }
  .chip b { display: block; font-size: 13px; line-height: 1.2; }
  .chip em { display: block; width: 124px; height: 5px; margin-top: 6px; border-radius: 99px; background: ${({ theme }) => theme.colors.border}; overflow: hidden; }
  .chip u { display: block; width: 40%; height: 100%; border-radius: inherit; background: linear-gradient(90deg, ${({ theme }) => theme.colors.accent}, ${({ theme }) => theme.colors.warning}); animation: ${barSlide} 2.2s ease-in-out infinite; }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { .chip { left: 4px; bottom: 28px; } }
  .rec { position: absolute; top: 2px; right: 0px; z-index: 2; display: flex; align-items: center; gap: 8px; padding: 7px 12px; border-radius: 10px;
    background: rgba(16,32,43,.92); color: #fff; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 12px; font-weight: 600; box-shadow: ${({ theme }) => theme.shadows.lift}; }
  .rec b { display: inline-flex; align-items: center; gap: 6px; color: #FF8A5B; }
  .rec b::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #FF5A36; box-shadow: 0 0 8px #FF5A36; animation: ${blink} 1.2s steps(1) infinite; }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { .rec { right: 4px; top: 14px; } }
`

export const Collage = styled.div`
  --g: 8px; position: relative; width: 100%; max-width: 320px; justify-self: center; height: 500px;
  display: grid; grid-template-columns: 1fr 1fr; gap: var(--g); overflow: hidden; align-items: start;
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent);
          mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent);
  &:hover > div { animation-play-state: paused; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { height: 380px; justify-self: center; }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { height: 340px; max-width: 300px; }
`

export const CollageCol = styled.div<{ $down?: any; $dur?: any }>`
  display: flex; flex-direction: column; gap: var(--g); padding-bottom: var(--g); /* keeps the -50% loop seamless */
  animation: ${(e) => e.$down?colDown:colUp} ${(e) => e.$dur}s linear infinite; ${reducedMotion}
`

export const CollageCard = styled.div<{ $cut?: any; $ratio?: any }>`
  position: relative; flex: none; border-radius: 12px; overflow: hidden; background: #fff;
  ${(e) => e.$ratio&&css`aspect-ratio: ${e.$ratio};`}
  box-shadow: 0 1px 2px rgba(16,32,43,.06), 0 6px 16px rgba(10,100,102,.08);
  > .frame { position: absolute; inset: 0; transform-origin: 50% 45%; }
  > .frame svg { width: 100%; height: 100%; display: block; }
  ${(e) => e.$cut&&css`
    > .frame { filter: grayscale(.6); }
    &::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 2px solid #FF7A3D;
      background: repeating-linear-gradient(-45deg, rgba(255,122,61,.3) 0 8px, rgba(255,122,61,.08) 8px 16px); }
  `}
`

export const PunchFrame = styled.div` animation: ${punchIn} 2.4s ease-in-out infinite; ${reducedMotion} `

export const CardTag = styled.span<{ $tone?: any }>`
  position: absolute; z-index: 2; top: 6px; left: 6px; display: inline-flex; align-items: center; gap: 4px;
  padding: 2px 7px; border-radius: 999px; font-size: 10.5px; font-weight: 700; white-space: nowrap;
  ${(e) => e.$tone==="cut"?css`background: #FF7A3D; color: #fff;`:e.$tone==="kept"?css`background: #2E9E5B; color: #fff;`:css`background: rgba(255,255,255,.94); color: #0A6466;`}
`

export const CardTime = styled.span`
  position: absolute; z-index: 2; bottom: 6px; right: 6px; padding: 1px 5px; border-radius: 5px;
  font-size: 10px; font-weight: 700; background: rgba(16,32,43,.75); color: #fff;
`

export const CardCaption = styled.div`
  position: absolute; z-index: 2; left: 4px; right: 4px; bottom: 10px; text-align: center; line-height: 1.2;
  font-family: ${({ theme }) => theme.fonts.heading}; font-weight: 800; font-size: 10.5px;
  span { display: inline-block; padding: 1px 5px; border-radius: 4px; background: rgba(16,32,43,.85); color: #fff; margin: 1px; }
  span.hot { background: #FFD84D; color: #10202B; }
`

export const CardProgress = styled.span`
  position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; height: 3px; background: rgba(255,255,255,.4);
  i { display: block; height: 100%; width: 60%; background: #0F8B8D; }
`

export const FaceBox = styled.span`
  position: absolute; z-index: 2; left: 31%; top: 22%; width: 38%; height: 40%; --c: #FFD84D;
  background:
    linear-gradient(var(--c), var(--c)) top left / 10px 2px, linear-gradient(var(--c), var(--c)) top left / 2px 10px,
    linear-gradient(var(--c), var(--c)) top right / 10px 2px, linear-gradient(var(--c), var(--c)) top right / 2px 10px,
    linear-gradient(var(--c), var(--c)) bottom left / 10px 2px, linear-gradient(var(--c), var(--c)) bottom left / 2px 10px,
    linear-gradient(var(--c), var(--c)) bottom right / 10px 2px, linear-gradient(var(--c), var(--c)) bottom right / 2px 10px;
  background-repeat: no-repeat; animation: ${faceTrack} 3s ease-in-out infinite; ${reducedMotion}
`

export const TimelineCard = styled.div`
  padding: 10px; font-size: 11px; color: ${({ theme }) => theme.colors.inkSoft};
  b { display: block; color: ${({ theme }) => theme.colors.ink}; font-size: 11.5px; margin-bottom: 7px; }
`

export const TimelineStrip = styled.div`
  display: flex; align-items: center; gap: 2px; height: 30px;
  > span { flex: 1; height: 100%; border-radius: 3px; overflow: hidden; }
  > span svg { width: 100%; height: 100%; display: block; }
  > em { position: relative; flex: none; width: 14px; height: 100%; border-radius: 2px;
    background: repeating-linear-gradient(-45deg, #FF7A3D 0 4px, #FFB08A 4px 8px); animation: ${flicker} 1.4s ease-in-out infinite; ${reducedMotion} }
`

export const ToolChip = styled.div<{ $hue: ChipHue; $live?: boolean }>`
  display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-radius: 10px; background: #fff;
  box-shadow: 0 1px 2px rgba(16,32,43,.06), 0 4px 12px rgba(10,100,102,.07);
  i { flex: none; width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center;
    background: ${(e) => chipHues[e.$hue][0]}; color: ${(e) => chipHues[e.$hue][1]};
    ${(e) => e.$live&&css`animation: ${livePulse} 2s ease-in-out infinite; ${reducedMotion}`} }
  span { min-width: 0; line-height: 1.2; }
  b { display: block; font-size: 11.5px; color: #10202B; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  small { display: block; font-size: 10px; color: #7A8C97; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
`

export const Filmstrip = styled.div`
  position: relative; overflow: hidden; padding: 28px 0; background: ${({ theme }) => theme.colors.ink}; color: #fff;
  &::before, &::after { content: ""; position: absolute; left: 0; right: 0; height: 10px; z-index: 1;
    background: radial-gradient(7px 4px at 50% 50%, rgba(243,247,247,.85) 96%, transparent) 0 0 / 26px 10px repeat-x; }
  &::before { top: 8px; } &::after { bottom: 8px; }
  .track { display: flex; gap: 8px; width: max-content; animation: ${marquee} 45s linear infinite; }
  &:hover .track { animation-play-state: paused; }
  .frame { display: inline-flex; align-items: center; gap: 10px; padding: 14px 24px; border-radius: 8px; white-space: nowrap; font-weight: 600; font-size: 15px;
    background: linear-gradient(135deg, #17303D, #1E3D4A); border: 1px solid rgba(255,255,255,.08); }
  .frame svg { color: #5FD4CF; } .frame:nth-child(3n+2) svg { color: #FF9A62; } .frame:nth-child(3n) svg { color: #FFC15E; }
`

export const Section = styled.section<{ $deco?: any; $tone?: any }>`
  h1, h2, h3, h4 { color: inherit; }
  position: relative; isolation: isolate; overflow: hidden; padding: 104px 0;
  background: ${(e) => e.$tone==="white"?e.theme.colors.white:e.$tone==="ink"?e.theme.colors.ink:"transparent"};
  color: ${(e) => e.$tone==="ink"?"#fff":"inherit"};
  ${(e) => e.$deco==="ink"?css`background-image: radial-gradient(40% 60% at 88% 20%, rgba(15,139,141,.38), transparent 70%), radial-gradient(32% 50% at 0% 100%, rgba(255,122,61,.18), transparent 70%);`:e.$deco?css`background-image: radial-gradient(40% 50% at 100% 0%, rgba(15,139,141,.11), transparent 70%), radial-gradient(34% 44% at 0% 100%, rgba(255,122,61,.08), transparent 70%);`:""}
  &::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: ${(e) => e.$deco==="ink"?.12:0}; mix-blend-mode: overlay; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { padding: 72px 0; }
`

export const SectionTitle = styled.h2`
  font-size: clamp(32px, 4.2vw, 50px); font-weight: 800; max-width: 16em; letter-spacing: -0.03em;
  .hl { background: linear-gradient(100deg, ${({ theme }) => theme.colors.primaryDeep} 0%, ${({ theme }) => theme.colors.primary} 50%, #17B0A8 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  .hl-warm { background: linear-gradient(100deg, #FFD27A, ${({ theme }) => theme.colors.accent}); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  .cutline { position: relative; white-space: nowrap; }
  .cutline::after { content: ""; position: absolute; left: 0; right: 4%; bottom: -.1em; height: .11em; border-radius: 99px;
    background: linear-gradient(90deg, ${({ theme }) => theme.colors.primary} 0 22%, transparent 22% 28%, ${({ theme }) => theme.colors.accent} 28% 44%, transparent 44% 50%, ${({ theme }) => theme.colors.primary} 50% 78%, transparent 78% 84%, ${({ theme }) => theme.colors.accent} 84% 100%); }
`

export const SectionLead = styled.p` font-size: 18px; color: ${({ theme }) => theme.colors.inkSoft}; max-width: 38em; margin-top: 14px; `

export const Kicker = styled.p`
  display: inline-flex; align-items: center; gap: 8px; margin-bottom: 16px; padding: 5px 12px; border-radius: 999px;
  background: ${({ theme }) => theme.colors.primarySoft}; color: ${({ theme }) => theme.colors.primaryDeep}; font-size: 12.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
  &::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: ${({ theme }) => theme.colors.accent}; box-shadow: 0 0 0 3px rgba(255,122,61,.18); animation: ${blink} 1.6s steps(1) infinite; }
  .tc { font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-weight: 600; letter-spacing: .02em; padding-left: 9px; margin-left: 1px; border-left: 1px solid rgba(10,100,102,.25); opacity: .75; }
`

export const DemoGrid = styled.div`
  display: grid; grid-template-columns: minmax(0,1.05fr) minmax(0,1fr); gap: 24px; margin-top: 44px; align-items: stretch;
  .stage { position: relative; display: flex; flex-direction: column; gap: 16px; padding: 20px; border-radius: 26px; color: #CFE0E3;
    background: radial-gradient(60% 50% at 50% 35%, rgba(20,163,165,.28), transparent 70%), linear-gradient(180deg, #132835, #0E1C25);
    box-shadow: 0 40px 90px -30px rgba(10,100,102,.55), inset 0 1px 0 rgba(255,255,255,.07); }
  .view { position: relative; flex: 1; min-height: 460px; display: grid; place-items: center; border-radius: 16px;
    background-image: radial-gradient(rgba(255,255,255,.07) 1px, transparent 1.3px); background-size: 18px 18px; }
  .frame { position: relative; overflow: hidden; border-radius: 16px; background: #000;
    box-shadow: 0 24px 60px -12px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.12); transition: width .55s cubic-bezier(.2,.8,.2,1), height .55s cubic-bezier(.2,.8,.2,1); }
  .f916 { width: 248px; height: 441px; } .f11 { width: 380px; height: 380px; } .f169 { width: 520px; height: 292px; }
  .zoomer { position: absolute; inset: 0; transform-origin: 50% 36%; transition: transform .35s cubic-bezier(.2,.8,.2,1); }
  .scene { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover; object-position: 50% 30%; }
  .scene.talk { animation: ${talk} 2.4s ease-in-out infinite; }
  .dim { position: absolute; inset: 0; background: rgba(8,16,22,.45); opacity: 0; transition: opacity .25s; pointer-events: none; } .dim.on { opacity: 1; }
  .tag { position: absolute; top: 10px; left: 10px; z-index: 2; padding: 4px 9px; border-radius: 7px; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: .04em;
    background: rgba(16,32,43,.8); color: #fff; backdrop-filter: blur(4px); }
  .tag.raw { color: #FFB089; } .tag.ai { color: #7FE3DE; }
  .tag.r { left: auto; right: 10px; color: #CFE0E3; }
  .tag.ft { top: auto; bottom: 10px; left: 10px; color: #7FE3DE; }
  .alert { position: absolute; z-index: 3; top: 44px; left: 50%; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;
    padding: 6px 11px; border-radius: 999px; background: #FF7A3D; color: #fff; font-size: 12px; font-weight: 700; box-shadow: 0 10px 24px -8px rgba(255,122,61,.9); }
  .cap { position: absolute; z-index: 2; left: 7%; right: 7%; bottom: 11%; display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 6px; text-align: center; }
  .cap span { display: inline-block; transition: transform .15s, color .15s, background .15s; }
  .pop span { font-family: ${({ theme }) => theme.fonts.heading}; font-weight: 800; font-size: 21px; text-transform: uppercase; letter-spacing: -.01em; color: #fff;
    text-shadow: 0 2px 0 #000, 0 0 2px #000, 0 0 10px rgba(0,0,0,.6); }
  .pop span.on { color: #10202B; background: #FFD43B; padding: 0 6px; border-radius: 6px; text-shadow: none; transform: scale(1.1) rotate(-2deg); }
  .clean { left: 50%; right: auto; transform: translateX(-50%); width: max-content; max-width: 88%; padding: 6px 12px; border-radius: 10px; background: rgba(16,32,43,.82); }
  .clean span { font-size: 15px; font-weight: 600; color: #fff; } .clean span.on { color: #5FD4CF; }
  .kara span { font-family: ${({ theme }) => theme.fonts.heading}; font-weight: 800; font-size: 19px; color: rgba(255,255,255,.6); text-shadow: 0 2px 8px rgba(0,0,0,.7); }
  .kara span.on { color: #FF9A62; transform: scale(1.15); }
  .f169 .cap span { font-size: 15px; } .f169 .cap { bottom: 8%; }
  .bar { display: flex; align-items: center; gap: 12px; }
  .pbtn { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; border: 0; cursor: pointer; color: #fff;
    background: ${({ theme }) => theme.colors.primary}; box-shadow: 0 8px 20px -6px rgba(15,139,141,.9); }
  .pbtn:hover { background: #14A3A5; }
  .tc { flex: none; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 12.5px; font-weight: 600; color: #fff; }
  .tl { position: relative; flex: 1; height: 30px; display: flex; gap: 2px; }
  .seg { flex-basis: 0; min-width: 0; border-radius: 4px; border: 0; padding: 0; cursor: pointer; background: #14A3A5; opacity: .7;
    transition: flex-grow .6s cubic-bezier(.2,.8,.2,1), opacity .2s, margin .6s; }
  .seg.p { background: repeating-linear-gradient(135deg, rgba(255,122,61,.75) 0 4px, rgba(255,122,61,.25) 4px 8px); }
  .seg.f, .seg.r { background: #FF7A3D; }
  .seg.gone { margin-right: -2px; } .seg:hover { opacity: 1; } .seg.now { opacity: 1; box-shadow: inset 0 0 0 2px #fff; }
  .ph { position: absolute; top: -5px; bottom: -5px; width: 2px; margin-left: -1px; background: #fff; box-shadow: 0 0 10px rgba(255,255,255,.8); pointer-events: none; transition: left .38s linear; }
  .ph::before { content: ""; position: absolute; top: -4px; left: -5px; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid #FF7A3D; }
  .legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12px; color: #9DB4BF; }
  .legend span { display: inline-flex; align-items: center; gap: 6px; } .legend i { width: 14px; height: 8px; border-radius: 3px; background: #14A3A5; }
  .legend i.p { background: repeating-linear-gradient(135deg, rgba(255,122,61,.8) 0 3px, rgba(255,122,61,.25) 3px 6px); } .legend i.f { background: #FF7A3D; }
  .panel { display: flex; flex-direction: column; gap: 18px; padding: 24px; border-radius: 26px; background: #fff; border: 1px solid ${({ theme }) => theme.colors.border}; box-shadow: ${({ theme }) => theme.shadows.soft}; }
  .lbl { display: block; margin-bottom: 8px; font-size: 12px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; color: ${({ theme }) => theme.colors.mist}; }
  .sc { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 4px; border-radius: 999px; background: ${({ theme }) => theme.colors.background}; border: 1px solid ${({ theme }) => theme.colors.border}; }
  .sc.wide { display: flex; } .sc.wide button { flex: 1; }
  .sc button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; background: none; cursor: pointer; padding: 8px 14px; border-radius: 999px;
    font-size: 14px; font-weight: 600; color: ${({ theme }) => theme.colors.inkSoft}; transition: background .15s, color .15s, box-shadow .15s; }
  .sc button:hover { color: ${({ theme }) => theme.colors.primaryDeep}; }
  .sc button[aria-pressed="true"] { background: #fff; color: ${({ theme }) => theme.colors.primaryDeep}; box-shadow: 0 1px 2px rgba(16,32,43,.08), 0 4px 12px rgba(10,100,102,.14); }
  .sc.wide button[aria-pressed="true"].hot { background: linear-gradient(135deg, #14A3A5, ${({ theme }) => theme.colors.primaryDeep}); color: #fff; }
  .row { display: flex; flex-wrap: wrap; gap: 18px 24px; }
  .tgl { display: inline-flex; align-items: center; gap: 10px; border: 0; background: none; padding: 6px 0; cursor: pointer; font-size: 14px; font-weight: 600; color: ${({ theme }) => theme.colors.ink}; }
  .tgl i { position: relative; width: 40px; height: 24px; border-radius: 999px; background: ${({ theme }) => theme.colors.border}; transition: background .2s; }
  .tgl i::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.2); transition: transform .2s; }
  .tgl[aria-pressed="true"] i { background: ${({ theme }) => theme.colors.primary}; } .tgl[aria-pressed="true"] i::after { transform: translateX(16px); }
  .tx { padding: 14px 16px; border-radius: 16px; background: ${({ theme }) => theme.colors.background}; border: 1px solid ${({ theme }) => theme.colors.border}; font-size: 15.5px; line-height: 2.05; color: ${({ theme }) => theme.colors.ink}; }
  .tx .w, .tx .pz { border: 0; font: inherit; cursor: pointer; transition: background .2s, color .2s, opacity .3s; }
  .tx .w { background: none; padding: 1px 3px; border-radius: 5px; color: inherit; }
  .tx .w:hover { background: ${({ theme }) => theme.colors.primarySoft}; }
  .tx .w.flag { text-decoration: underline wavy #FF7A3D; text-decoration-thickness: 1.5px; text-underline-offset: 5px; }
  .tx .w.cut { color: #C2501A; text-decoration: line-through; opacity: .5; }
  .tx .pz { display: inline-flex; align-items: center; gap: 4px; margin: 0 3px; padding: 0 8px; border-radius: 999px; font-size: 12px; font-weight: 700; line-height: 22px; vertical-align: 1px;
    background: ${({ theme }) => theme.colors.accentSoft}; color: #B4400F; }
  .tx .pz.cut { opacity: .45; text-decoration: line-through; }
  .tx .now { background: ${({ theme }) => theme.colors.primary} !important; color: #fff !important; opacity: 1 !important; text-decoration: none !important; }
  .hint { margin-top: 8px; font-size: 12.5px; color: ${({ theme }) => theme.colors.mist}; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .stats div { padding: 12px 14px; border-radius: 16px; background: ${({ theme }) => theme.colors.background}; border: 1px solid ${({ theme }) => theme.colors.border}; }
  .stats b { display: block; font-family: ${({ theme }) => theme.fonts.heading}; font-size: 26px; font-weight: 800; letter-spacing: -.03em; line-height: 1.1; }
  .stats small { font-size: 12.5px; font-weight: 600; color: ${({ theme }) => theme.colors.mist}; }
  .stats .hot { background: linear-gradient(135deg, #14A3A5, ${({ theme }) => theme.colors.primaryDeep}); border-color: transparent; color: #fff; } .stats .hot small { color: rgba(255,255,255,.82); }
  .found { display: flex; flex-wrap: wrap; gap: 6px; font-size: 13px; font-weight: 600; }
  .found span { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; background: ${({ theme }) => theme.colors.accentSoft}; color: #B4400F; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { grid-template-columns: minmax(0,1fr); }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { .stage { padding: 14px; } .view { min-height: 380px; } .f916 { width: 204px; height: 363px; } .f11 { width: 290px; height: 290px; } .f169 { width: 300px; height: 169px; }
    .panel { padding: 18px; } .stats { gap: 8px; } .stats div { padding: 10px; } .stats b { font-size: 20px; } .stats small { display: block; font-size: 11px; line-height: 1.3; } .pop span { font-size: 17px; } .sc.wide button { white-space: nowrap; padding: 8px; font-size: 13.5px; } }
`

export const ProblemGrid = styled.div`
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 48px; counter-reset: feat;
  > div { counter-increment: feat; display: flex; flex-direction: column; position: relative; overflow: hidden; padding: 30px 28px 32px; border-radius: 22px;
    background: linear-gradient(180deg, #fff, #F5FAFA); border: 1px solid ${({ theme }) => theme.colors.border}; box-shadow: ${({ theme }) => theme.shadows.soft};
    transition: transform .25s, box-shadow .25s, border-color .25s; }
  > div::before { content: "0" counter(feat); position: absolute; top: 20px; right: 24px; font-family: ${({ theme }) => theme.fonts.heading}; font-weight: 800;
    font-size: 56px; line-height: 1; letter-spacing: -.04em; color: rgba(15,139,141,.09); }
  > div::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: linear-gradient(90deg, ${({ theme }) => theme.colors.primary}, ${({ theme }) => theme.colors.accent});
    transform: scaleX(0); transform-origin: left; transition: transform .35s; }
  > div:hover { transform: translateY(-4px); box-shadow: ${({ theme }) => theme.shadows.lift}; border-color: #BFE0DF; }
  > div:hover::after { transform: scaleX(1); }
  > div > svg { box-sizing: content-box; padding: 13px; border-radius: 16px; color: ${({ theme }) => theme.colors.accent};
    background: linear-gradient(135deg, #FFF2EA, #FFDCC9); box-shadow: 0 8px 18px -8px rgba(255,122,61,.55); }
  h3 { font-size: 24px; margin: 20px 0 8px; }
  p { color: ${({ theme }) => theme.colors.inkSoft}; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { grid-template-columns: 1fr; }
  .viz { position: relative; margin-top: auto; height: 64px; border-radius: 12px; background: ${({ theme }) => theme.colors.background}; border: 1px solid ${({ theme }) => theme.colors.border}; padding: 10px; }
  p { margin-bottom: 22px; }
  .wave { display: flex; align-items: center; gap: 2px; }
  .wave i { flex: 1; border-radius: 2px; background: ${({ theme }) => theme.colors.primary}; opacity: .75; } .wave i.s { background: ${({ theme }) => theme.colors.accent}; opacity: .5; }
  .wave .mk { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 999px;
    background: ${({ theme }) => theme.colors.accent}; color: #fff; font-size: 11px; font-weight: 700; box-shadow: 0 6px 14px -6px rgba(255,122,61,.8); }
  .wave .mk svg { box-sizing: border-box; padding: 0; background: none; box-shadow: none; color: #fff; border-radius: 0; }
  .gaps { display: flex; gap: 4px; }
  .gaps span { border-radius: 7px; background: linear-gradient(135deg, #14A3A5, #0A6466); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .gaps span.g { flex: 0 0 9%; background: repeating-linear-gradient(135deg, rgba(255,122,61,.5) 0 4px, rgba(255,122,61,.15) 4px 8px); box-shadow: inset 0 0 0 1px rgba(255,122,61,.6); }
  .takes { display: grid; gap: 6px; padding: 8px 10px; }
  .takes span { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; padding: 3px 8px; border-radius: 6px; }
  .takes .x { background: ${({ theme }) => theme.colors.accentSoft}; color: #B4400F; } .takes .x em { text-decoration: line-through; font-style: normal; }
  .takes .k { background: ${({ theme }) => theme.colors.successSoft}; color: #1F6E3F; }
  .takes svg, .gaps svg { box-sizing: border-box; padding: 0; background: none; box-shadow: none; border-radius: 0; }
  .takes small { margin-left: auto; font-weight: 600; opacity: .8; }
`

export const StepIcon = styled.div<{ $hue?: any }>`
  width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; margin-bottom: 14px;
  background: ${(e) => e.$hue==="orange"?e.theme.colors.accentSoft:e.theme.colors.primarySoft};
  color: ${(e) => e.$hue==="orange"?"#C2501A":e.theme.colors.primaryDeep};
`

export const StepTags = styled.div`
  display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px;
  span { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px; font-size: 12.5px; font-weight: 600;
    background: ${({ theme }) => theme.colors.white}; border: 1px solid ${({ theme }) => theme.colors.border}; color: ${({ theme }) => theme.colors.inkSoft}; }
  svg { color: ${({ theme }) => theme.colors.primary}; }
`

export const StepList = styled.ol`
  list-style: none; padding: 0; margin: 48px 0 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px; counter-reset: step;
  li { counter-increment: step; position: relative; padding: 26px 24px 24px; border-radius: 22px; background: #fff;
    border: 1px solid ${({ theme }) => theme.colors.border}; box-shadow: ${({ theme }) => theme.shadows.soft}; transition: transform .25s, box-shadow .25s; }
  li:hover { transform: translateY(-4px); box-shadow: ${({ theme }) => theme.shadows.lift}; }
  li::before { content: "0" counter(step); position: absolute; top: 22px; right: 22px; font-family: ${({ theme }) => theme.fonts.heading}; font-weight: 800;
    font-size: 40px; line-height: 1; letter-spacing: -.04em; background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary}, ${({ theme }) => theme.colors.accent}); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-box-decoration-break: clone; box-decoration-break: clone; opacity: .4; }
  li:not(:last-child)::after { content: ""; position: absolute; top: 46px; right: -18px; width: 10px; height: 10px; z-index: 1;
    border-top: 2.5px solid #8FCBC9; border-right: 2.5px solid #8FCBC9; transform: rotate(45deg); }
  li > div:first-child { box-shadow: inset 0 0 0 1px rgba(255,255,255,.7), 0 8px 18px -8px rgba(15,139,141,.45); }
  h3 { font-size: 20px; margin-bottom: 6px; }
  p { color: ${({ theme }) => theme.colors.inkSoft}; font-size: 15.5px; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { grid-template-columns: 1fr 1fr; li::after { display: none; } }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { grid-template-columns: 1fr; }
`

export const Showcase = styled.div`
  .plats { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 24px; }
  .plats span { display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px 7px 8px; border-radius: 999px; background: #fff; border: 1px solid ${({ theme }) => theme.colors.border};
    font-size: 14px; font-weight: 600; box-shadow: ${({ theme }) => theme.shadows.soft}; }
  .plats i { display: inline-block; border-radius: 3px; border: 2px solid ${({ theme }) => theme.colors.primary}; }
  .plats em { font-style: normal; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 11.5px; color: ${({ theme }) => theme.colors.mist}; }
  .rail { position: relative; margin-top: 40px; overflow: hidden; padding: 24px 0 36px;
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent); mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent); }
  .track { display: flex; gap: 20px; width: max-content; padding: 0 10px; animation: ${marquee} 70s linear infinite; }
  .rail:hover .track { animation-play-state: paused; }
  .card { position: relative; flex: none; width: 216px; height: 384px; border-radius: 24px; overflow: hidden; cursor: pointer; background: #000;
    box-shadow: 0 24px 50px -22px rgba(16,32,43,.55), 0 0 0 1px rgba(16,32,43,.06); transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s; }
  .card:nth-child(even) { transform: translateY(18px); }
  .card:hover { transform: translateY(-8px) scale(1.04); box-shadow: 0 36px 70px -24px rgba(10,100,102,.7), 0 0 0 2px ${({ theme }) => theme.colors.primary}; z-index: 2; }
  .card .sc { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover; object-position: 50% 30%; transform-origin: 50% 35%; transition: transform 3s ease-out; }
  .card.on .sc { transform: scale(1.12); }
  .shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.35), transparent 26%, transparent 60%, rgba(0,0,0,.55)); pointer-events: none; }
  .bars::before, .bars::after { content: ""; position: absolute; left: 0; right: 0; height: 9%; background: #000; z-index: 1; } .bars::before { top: 0; } .bars::after { bottom: 0; }
  .top { position: absolute; z-index: 2; top: 12px; left: 12px; right: 12px; display: flex; justify-content: space-between; gap: 6px; }
  .top span { padding: 4px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 700; color: #fff; background: rgba(16,32,43,.55); backdrop-filter: blur(6px); }
  .top .look { background: rgba(255,255,255,.22); }
  .play { position: absolute; z-index: 2; top: 54%; left: 50%; width: 56px; height: 56px; margin: -28px 0 0 -28px; display: grid; place-items: center; border-radius: 50%;
    color: #fff; background: rgba(255,255,255,.22); border: 1px solid rgba(255,255,255,.45); backdrop-filter: blur(8px); transition: opacity .25s, transform .25s; }
  .card.on .play { opacity: 0; transform: scale(.7); }
  .cap { position: absolute; z-index: 2; left: 10px; right: 10px; bottom: 74px; display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 5px; text-align: center; }
  .cap span { display: inline-block; transition: all .2s; }
  .pop span { font-family: ${({ theme }) => theme.fonts.heading}; font-weight: 800; font-size: 19px; text-transform: uppercase; color: #fff; text-shadow: 0 2px 0 #000, 0 0 2px #000, 0 0 10px rgba(0,0,0,.5); }
  .pop span.hi { color: #10202B; background: #FFD43B; padding: 0 5px; border-radius: 5px; text-shadow: none; transform: rotate(-3deg); }
  .clean { left: 50%; right: auto; transform: translateX(-50%); width: max-content; max-width: 86%; padding: 5px 11px; border-radius: 9px; background: rgba(16,32,43,.8); }
  .clean span { font-size: 14px; font-weight: 600; color: #fff; } .clean span.hi { color: #5FD4CF; }
  .kara span { font-family: ${({ theme }) => theme.fonts.heading}; font-weight: 800; font-size: 18px; color: #fff; text-shadow: 0 2px 8px rgba(0,0,0,.8); } .kara span.hi { color: #FF9A62; }
  .foot { position: absolute; z-index: 2; left: 12px; right: 12px; bottom: 12px; color: #fff; }
  .meta { display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; font-weight: 600; margin-bottom: 8px; }
  .meta .cut { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 999px; background: rgba(255,122,61,.92); }
  .meta .cut s { opacity: .8; }
  .meta .dur { font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; padding: 3px 7px; border-radius: 6px; background: rgba(0,0,0,.5); }
  .prog { height: 4px; border-radius: 99px; background: rgba(255,255,255,.3); overflow: hidden; }
  .prog i { display: block; height: 100%; width: 0; border-radius: inherit; background: linear-gradient(90deg, #5FD4CF, #FF9A62); }
  .card.on .prog i { animation: ${fillBar} 6s linear forwards; }
  .hint { margin-top: 4px; text-align: center; font-size: 13.5px; color: ${({ theme }) => theme.colors.mist}; }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { .card { width: 180px; height: 320px; } .pop span { font-size: 16px; } .cap { bottom: 66px; } }
`

export const PolishGrid = styled.div`
  position: relative; isolation: isolate; display: grid; grid-template-columns: 340px 1fr; gap: 64px; align-items: center; margin-top: 48px;
  &::before { content: ""; position: absolute; z-index: -1; left: -90px; top: 50%; width: 520px; height: 520px; transform: translateY(-50%); border-radius: 50%;
    background: radial-gradient(circle at 40% 40%, rgba(15,139,141,.22), transparent 60%), radial-gradient(circle at 70% 70%, rgba(255,122,61,.18), transparent 60%); filter: blur(10px); }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { grid-template-columns: 1fr; justify-items: center; &::before { left: 50%; top: 0; transform: translateX(-50%); } }
`

export const PolishList = styled.ul`
  list-style: none; padding: 0; margin: 28px 0 0; display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
  li { display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; border-radius: 16px; font-size: 15px;
    background: ${({ theme }) => theme.colors.background}; border: 1px solid ${({ theme }) => theme.colors.border}; color: ${({ theme }) => theme.colors.inkSoft}; transition: border-color .2s, background .2s, transform .2s, box-shadow .2s; }
  li:hover { border-color: #BFE0DF; background: #fff; transform: translateY(-2px); box-shadow: ${({ theme }) => theme.shadows.soft}; }
  li svg { flex: none; box-sizing: content-box; padding: 7px; border-radius: 10px; background: ${({ theme }) => theme.colors.primarySoft}; color: ${({ theme }) => theme.colors.primaryDeep}; }
  strong { display: block; color: ${({ theme }) => theme.colors.ink}; margin-bottom: 1px; }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { grid-template-columns: 1fr; }
`

export const Phone = styled.div`
  width: 300px; aspect-ratio: 9 / 16; border-radius: 34px; padding: 10px; background: ${({ theme }) => theme.colors.ink};
  box-shadow: ${({ theme }) => theme.shadows.lift};
`

export const PhoneScreen = styled.div`
  position: relative; height: 100%; border-radius: 26px; overflow: hidden; background: #000;
`

export const LookImage = styled.div<{ $filter?: any }>`
  position: absolute; inset: 0; transform-origin: 50% 45%; filter: ${(e) => e.$filter}; transition: filter .45s;
  animation: ${lookPunch} 2.6s ease-in-out infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`

export const Overlay = styled.div<{ $on?: any }>`
  position: absolute; inset: 0; pointer-events: none; opacity: ${(e) => e.$on?1:0}; transition: opacity .45s;
`

export const Letterbox = styled(Overlay)`
  &::before, &::after { content: ''; position: absolute; left: 0; right: 0; height: 9%; background: #000; }
  &::before { top: 0; } &::after { bottom: 0; }
`

export const PhoneCaption = styled.div`
  position: absolute; left: 50%; bottom: 40px; transform: translateX(-50%); white-space: nowrap; z-index: 2;
  background: ${({ theme }) => theme.colors.ink}; color: #fff; font-weight: 700; font-size: 17px;
  padding: 6px 12px; border-radius: 10px;
  em { font-style: normal; color: #FFD84D; }
`

export const LookTag = styled.span`
  position: absolute; top: 14px; left: 14px; z-index: 2; padding: 3px 10px; border-radius: 999px;
  background: rgba(16,32,43,.7); color: #fff; font-size: 12.5px; font-weight: 700;
`

export const LookPicker = styled.div` display: flex; flex-wrap: wrap; gap: 10px; margin: 22px 0 8px; `

export const LookChip = styled.button<{ $on?: any }>`
  display: flex; align-items: center; gap: 8px; cursor: pointer; padding: 5px 14px 5px 5px; border-radius: 999px; min-height: 44px;
  border: 1.5px solid ${(e) => e.$on?e.theme.colors.primary:e.theme.colors.border};
  background: ${(e) => e.$on?e.theme.colors.primarySoft:"#fff"}; font-weight: 600; font-size: 14px;
  > span { position: relative; width: 32px; height: 32px; border-radius: 50%; overflow: hidden; flex: none; }
  > span > div { position: absolute; inset: 0; }
  > span img, > span svg { width: 100%; height: 100%; object-fit: cover; display: block; }
`

export const LookNote = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 6px; font-size: 13.5px; color: ${({ theme }) => theme.colors.mist};
`

export const UploadLabel = styled.label`
  display: inline-flex; align-items: center; gap: 8px; cursor: pointer; min-height: 40px; padding: 8px 14px; border-radius: 999px;
  background: ${({ theme }) => theme.colors.primarySoft}; color: ${({ theme }) => theme.colors.primaryDeep}; font-weight: 600; font-size: 14px;
  input { position: absolute; width: 1px; height: 1px; opacity: 0; }
  &:focus-within { outline: 3px solid ${({ theme }) => theme.colors.primary}; outline-offset: 2px; }
`

export const TextButton = styled.button`
  display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; cursor: pointer; color: ${({ theme }) => theme.colors.inkSoft}; font-weight: 600;
`

export const HighlightsGrid = styled(Container)`
  display: grid; grid-template-columns: minmax(0,.9fr) minmax(0,1.1fr); gap: 56px; align-items: center;
  .lead { color: #B7CCCF; font-size: 18px; margin-top: 16px; max-width: 32em; }
  .pts { list-style: none; padding: 0; margin: 26px 0 0; display: grid; gap: 10px; }
  .pts li { display: flex; gap: 12px; align-items: flex-start; padding: 12px 14px; border-radius: 14px; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08); color: #A9C0C7; font-size: 14.5px; }
  .pts i { flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; background: rgba(255,193,94,.14); color: #FFC15E; }
  .pts b { display: block; color: #fff; font-size: 15.5px; margin-bottom: 1px; }
  .cta { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; margin-top: 28px; }
  .hl-btn { background: linear-gradient(135deg, #FFC15E, #FF7A3D); color: #10202B; box-shadow: 0 12px 30px -8px rgba(255,122,61,.65); }
  .hl-btn:hover { background: linear-gradient(135deg, #FFD27A, #FF8A4D); color: #10202B; transform: translateY(-2px); }
  .hl-btn .arr { transition: transform .2s; } .hl-btn:hover .arr { transform: translateX(4px); }
  .cta small { color: #8FA8B2; font-size: 13.5px; }
  .panel { position: relative; padding: 16px; border-radius: 24px; backdrop-filter: blur(10px);
    background: linear-gradient(160deg, rgba(255,255,255,.09), rgba(255,255,255,.02)); border: 1px solid rgba(255,255,255,.12);
    box-shadow: 0 40px 90px -30px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,255,255,.08); }
  .top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin-bottom: 12px; font-size: 12.5px; font-weight: 600; color: #CFE0E3; }
  .file { display: inline-flex; align-items: center; gap: 7px; color: #fff; } .file svg { color: #FFC15E; }
  .len { font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; padding: 3px 8px; border-radius: 6px; background: rgba(255,255,255,.07); }
  .stat { margin-left: auto; display: inline-flex; align-items: center; gap: 7px; padding: 5px 11px; border-radius: 999px; background: rgba(95,212,207,.13); color: #7FE3DE; }
  .stat.done { background: rgba(255,193,94,.15); color: #FFC15E; }
  .stat i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; animation: ${blink} 1.2s steps(1) infinite; } .stat.done i { animation: none; }
  .stat button { border: 0; background: none; color: inherit; font: inherit; text-decoration: underline; cursor: pointer; padding: 0; margin-left: 4px; }
  .mon { position: relative; aspect-ratio: 16 / 9; border-radius: 14px; overflow: hidden; background: #0B161D; box-shadow: inset 0 0 0 1px rgba(255,255,255,.1); }
  .glow { position: absolute; inset: -20%; animation: ${drift} 9s ease-in-out infinite alternate; transition: background .6s; }
  .mon::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: .5; background: repeating-linear-gradient(0deg, rgba(255,255,255,.03) 0 1px, transparent 1px 3px); }
  .mon::after { content: ""; position: absolute; inset: 12px; z-index: 1; pointer-events: none; opacity: .45; background:
    linear-gradient(#fff,#fff) top left/18px 1.5px no-repeat, linear-gradient(#fff,#fff) top left/1.5px 18px no-repeat, linear-gradient(#fff,#fff) top right/18px 1.5px no-repeat, linear-gradient(#fff,#fff) top right/1.5px 18px no-repeat,
    linear-gradient(#fff,#fff) bottom left/18px 1.5px no-repeat, linear-gradient(#fff,#fff) bottom left/1.5px 18px no-repeat, linear-gradient(#fff,#fff) bottom right/18px 1.5px no-repeat, linear-gradient(#fff,#fff) bottom right/1.5px 18px no-repeat; }
  .chip { position: absolute; z-index: 2; padding: 4px 9px; border-radius: 7px; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 11px; font-weight: 700; color: #fff; background: rgba(10,20,26,.6); backdrop-filter: blur(4px); }
  .c-tl { top: 20px; left: 22px; } .c-tr { top: 20px; right: 22px; }
  .big { position: absolute; z-index: 2; top: 50%; left: 50%; width: 64px; height: 64px; margin: -40px 0 0 -32px; display: grid; place-items: center; border-radius: 50%;
    color: #fff; background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.35); backdrop-filter: blur(8px); }
  .lt { position: absolute; z-index: 2; left: 22px; bottom: 54px; display: grid; gap: 2px; color: #fff; }
  .lt small { font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: rgba(255,255,255,.7); }
  .lt b { font-family: ${({ theme }) => theme.fonts.heading}; font-size: 30px; font-weight: 800; letter-spacing: -.03em; line-height: 1.05; }
  .lt span { font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 12px; color: rgba(255,255,255,.8); }
  .ctl { position: absolute; z-index: 2; left: 18px; right: 18px; bottom: 16px; display: flex; align-items: center; gap: 10px; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 11.5px; color: #fff; }
  .pbar { flex: 1; height: 4px; border-radius: 99px; background: rgba(255,255,255,.25); overflow: hidden; }
  .pbar i { display: block; height: 100%; width: 0; border-radius: inherit; background: #fff; animation: ${fillBar} linear infinite; }
  .tl { display: grid; grid-template-columns: 26px 1fr; gap: 0 8px; margin-top: 14px; padding: 10px 10px 12px; border-radius: 12px; background: rgba(255,255,255,.04); }
  .lbls, .lanes { display: flex; flex-direction: column; gap: 6px; }
  .lbls span { display: flex; align-items: center; font-size: 10.5px; font-weight: 700; color: #7F98A3; }
  .h-r { height: 32px; } .h-v { height: 34px; } .h-a { height: 40px; }
  .lanes { position: relative; }
  .ruler { position: relative; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 10px; color: #7F98A3; background: repeating-linear-gradient(90deg, rgba(255,255,255,.2) 0 1px, transparent 1px 2.5%) bottom / 100% 4px no-repeat; }
  .ruler span { position: absolute; top: 15px; transform: translateX(-50%); } .ruler span:first-child { transform: none; } .ruler span:last-child { transform: translateX(-100%); }
  .v { position: relative; border-radius: 6px; overflow: hidden; background: repeating-linear-gradient(90deg, rgba(255,255,255,.1) 0 30px, rgba(0,0,0,.25) 30px 32px), linear-gradient(90deg, #0F5F61, #17708A 50%, #0F5F61); }
  .a { position: relative; border-radius: 6px; overflow: hidden; background: rgba(255,255,255,.03); }
  .a svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .reg { position: absolute; top: 38px; bottom: 0; width: 18px; margin-left: -9px; border-radius: 4px; pointer-events: none;
    background: rgba(255,193,94,.22); box-shadow: inset 0 0 0 1.5px #FFC15E; transition: background .2s; }
  .reg.on { background: rgba(255,255,255,.28); box-shadow: inset 0 0 0 2px #fff; }
  .scan { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: #fff; box-shadow: 0 0 12px rgba(255,255,255,.8); }
  .scan::before { content: ""; position: absolute; top: -3px; left: -5px; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid #FF7A3D; }
  .mk { position: absolute; z-index: 2; top: -2px; width: 20px; height: 20px; margin-left: -10px; padding: 0; border: 0; border-radius: 6px 6px 6px 1px; cursor: pointer; display: grid; place-items: center;
    color: #10202B; background: #FFC15E; font-size: 10.5px; font-weight: 800; box-shadow: 0 0 14px rgba(255,193,94,.6); transition: transform .2s, background .2s; }
  .mk.on { transform: scale(1.2); background: #fff; }
  .bin { margin-top: 14px; }
  .bh { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: 13px; color: #9DB4BF; }
  .bh b { color: #fff; font-size: 14px; }
  .exp { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border: 0; border-radius: 999px; cursor: pointer; font: inherit; font-size: 12.5px; font-weight: 700;
    color: #10202B; background: linear-gradient(135deg, #FFC15E, #FF7A3D); transition: opacity .3s; }
  .exp:disabled { opacity: .35; cursor: default; }
  .clips { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .clip { position: relative; aspect-ratio: 16 / 10; padding: 0; border: 0; border-radius: 12px; overflow: hidden; cursor: pointer; color: #fff; text-align: left;
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); transition: transform .2s, box-shadow .2s, opacity .4s; }
  .clip:hover { transform: translateY(-3px); }
  .clip.on { box-shadow: 0 0 0 2px #FFC15E, 0 12px 24px -10px rgba(255,193,94,.75); }
  .clip.wait { opacity: .25; pointer-events: none; }
  .clip::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 60%; background: linear-gradient(transparent, rgba(0,0,0,.6)); pointer-events: none; }
  .clip .pl { position: absolute; z-index: 1; top: 50%; left: 50%; width: 26px; height: 26px; margin: -18px 0 0 -13px; display: grid; place-items: center; border-radius: 50%; background: rgba(255,255,255,.25); backdrop-filter: blur(4px); }
  .clip .tc2 { position: absolute; z-index: 1; top: 6px; left: 7px; font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 10px; font-weight: 600; opacity: .85; }
  .clip .lb { position: absolute; z-index: 1; left: 8px; right: 8px; bottom: 6px; display: flex; justify-content: space-between; align-items: flex-end; gap: 4px; font-size: 11.5px; font-weight: 700; }
  .clip .lb small { font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-weight: 600; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { grid-template-columns: minmax(0,1fr); gap: 36px; }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { .clips { grid-template-columns: 1fr 1fr; } .stat { margin-left: 0; } .lt b { font-size: 22px; } .lt { bottom: 46px; } .big { display: none; } .ruler span:nth-child(2), .ruler span:nth-child(3) { display: none; } }
`

export const PricingWrap = styled(Container)`
  .hx-bill { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .save { padding: 7px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; background: ${({ theme }) => theme.colors.successSoft}; color: #1F6E3F; transition: transform .25s, background .25s, color .25s; }
  .save.on { background: linear-gradient(135deg, #2E9E5B, #1F7A45); color: #fff; transform: scale(1.06); box-shadow: 0 8px 18px -8px rgba(46,158,91,.8); }
  .hx-assure { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 40px; }
  .hx-assure div { display: flex; gap: 12px; align-items: flex-start; padding: 16px 18px; border-radius: 18px; background: rgba(255,255,255,.75); border: 1px solid ${({ theme }) => theme.colors.border}; font-size: 14.5px; color: ${({ theme }) => theme.colors.inkSoft}; }
  .hx-assure i { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; background: ${({ theme }) => theme.colors.primarySoft}; color: ${({ theme }) => theme.colors.primaryDeep}; }
  .hx-assure b { display: block; color: ${({ theme }) => theme.colors.ink}; font-size: 15px; margin-bottom: 1px; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { .hx-assure { grid-template-columns: 1fr; } }
`

export const PlanGrid = styled.div`
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
  @media (max-width: 1100px) { grid-template-columns: repeat(2, minmax(0, 1fr)); } gap: 20px; margin-top: 44px; padding-top: 12px; align-items: stretch;
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { grid-template-columns: 1fr; }
`

export const PlanCard = styled.div<{ $hot?: any }>`
  position: relative; overflow: hidden; isolation: isolate; display: flex; flex-direction: column; padding: 26px; border-radius: 26px;
  background: ${(e) => e.$hot?"#0A6466":"#fff"}; color: ${(e) => e.$hot?"#fff":"inherit"};
  border: 1px solid ${(e) => e.$hot?"transparent":e.theme.colors.border};
  box-shadow: ${(e) => e.$hot?"0 40px 80px -24px rgba(10,100,102,.65)":e.theme.shadows.soft};
  transform: ${(e) => e.$hot?"translateY(-12px)":"none"}; transition: transform .3s cubic-bezier(.2,.8,.2,1), box-shadow .3s;
  &::before { content: ""; position: absolute; z-index: -1;
    inset: ${(e) => e.$hot?"3px":"auto"}; width: ${(e) => e.$hot?"auto":"280px"}; height: ${(e) => e.$hot?"auto":"280px"}; right: ${(e) => e.$hot?"3px":"-90px"}; top: ${(e) => e.$hot?"3px":"-90px"};
    border-radius: ${(e) => e.$hot?"23px":"50%"};
    background: ${(e) => e.$hot?"radial-gradient(70% 50% at 100% 0%, rgba(255,255,255,.22), transparent 60%), radial-gradient(60% 50% at 0% 100%, rgba(255,193,94,.2), transparent 60%), linear-gradient(160deg, #16A7A9, #0A5C5E)":"radial-gradient(circle, rgba(15,139,141,.09), transparent 70%)"}; }
  &::after { content: ""; position: absolute; z-index: -2; inset: -60%; display: ${(e) => e.$hot?"block":"none"};
    background: conic-gradient(from 0deg, #FFD27A, #FF7A3D, #14A3A5, #5FD4CF, #FFD27A); animation: ${spin} 6s linear infinite; }
  &:hover { transform: ${(e) => e.$hot?"translateY(-16px)":"translateY(-6px)"}; box-shadow: ${(e) => e.$hot?"0 46px 90px -24px rgba(10,100,102,.75)":e.theme.shadows.lift}; }
  .hd { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px; }
  .ic { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px;
    background: ${(e) => e.$hot?"rgba(255,255,255,.16)":e.theme.colors.primarySoft}; color: ${(e) => e.$hot?"#fff":e.theme.colors.primaryDeep}; }
  h3 { font-size: 22px; }
  .pop { margin-left: auto; padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 800; white-space: nowrap;
    background: linear-gradient(135deg, #FFD27A, #FF9A62); color: #10202B; box-shadow: 0 6px 16px -6px rgba(255,122,61,.8); }
  .blurb { opacity: .8; margin-top: 14px; font-size: 15px; }
  .pr { display: flex; align-items: baseline; gap: 8px; margin: 18px 0 0; }
  .price { font-family: ${({ theme }) => theme.fonts.heading}; font-size: 54px; font-weight: 800; letter-spacing: -.045em; line-height: 1; }
  .pr s { font-size: 20px; font-weight: 700; opacity: .5; }
  .per { font-size: 15px; font-weight: 600; opacity: .75; }
  .bill { font-size: 13.5px; opacity: .72; margin-top: 8px; }
  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 20px; }
  .stats div { padding: 12px 13px; border-radius: 14px; background: ${(e) => e.$hot?"rgba(255,255,255,.1)":e.theme.colors.background}; border: 1px solid ${(e) => e.$hot?"rgba(255,255,255,.16)":e.theme.colors.border}; }
  .stats b { display: block; font-family: ${({ theme }) => theme.fonts.heading}; font-size: 21px; font-weight: 800; letter-spacing: -.02em; line-height: 1.15; }
  .stats small { font-size: 12.5px; opacity: .75; }
  ul { list-style: none; padding: 20px 0 0; margin: 20px 0 26px; border-top: 1px solid ${(e) => e.$hot?"rgba(255,255,255,.2)":e.theme.colors.border}; display: grid; gap: 11px; flex: 1; align-content: start; }
  li { display: flex; gap: 10px; font-size: 15px; }
  li svg { flex: none; margin-top: 2px; box-sizing: content-box; padding: 3px; border-radius: 50%;
    background: ${(e) => e.$hot?"rgba(255,255,255,.2)":e.theme.colors.successSoft}; color: ${(e) => e.$hot?"#fff":e.theme.colors.success}; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { transform: none; &:hover { transform: translateY(-4px); } }
`

export const FaqGrid = styled(Container)`
  display: grid; grid-template-columns: .8fr 1.4fr; gap: 56px; align-items: start;
  > div:first-child { position: sticky; top: 100px; }
  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) { grid-template-columns: minmax(0,1fr); gap: 32px; > div:first-child { position: static; } }
`

export const FaqList = styled.div`
  display: grid; gap: 12px;
  details { border-radius: 18px; background: ${({ theme }) => theme.colors.background}; border: 1px solid ${({ theme }) => theme.colors.border}; transition: background .2s, border-color .2s, box-shadow .2s; }
  details:hover { border-color: #BFE0DF; }
  details[open] { background: #fff; border-color: #BFE0DF; box-shadow: ${({ theme }) => theme.shadows.soft}; }
  summary { cursor: pointer; padding: 20px 22px 20px 24px; font-weight: 700; font-size: 18px; list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
  summary::-webkit-details-marker { display: none; }
  summary::after { content: "+"; flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%;
    background: ${({ theme }) => theme.colors.primarySoft}; color: ${({ theme }) => theme.colors.primaryDeep}; font-size: 20px; font-weight: 600; line-height: 1; transition: transform .25s, background .2s, color .2s; }
  details[open] summary::after { transform: rotate(45deg); background: ${({ theme }) => theme.colors.primary}; color: #fff; }
  p { color: ${({ theme }) => theme.colors.inkSoft}; padding: 0 24px 22px; margin: 0; max-width: 46em; }
`

export const CtaCard = styled.div`
  position: relative; overflow: hidden; isolation: isolate; text-align: center; padding: 96px 32px 84px; border-radius: 32px; color: #fff;
  background: radial-gradient(50% 80% at 100% 0%, rgba(255,122,61,.45), transparent 60%), radial-gradient(50% 80% at 0% 100%, rgba(20,163,165,.6), transparent 60%), linear-gradient(135deg, #0A6466, #10202B);
  box-shadow: 0 40px 90px -30px rgba(10,100,102,.6);
  &::before { content: ""; position: absolute; inset: 0; z-index: -1; background-image: radial-gradient(rgba(255,255,255,.14) 1px, transparent 1.3px); background-size: 22px 22px;
    -webkit-mask-image: radial-gradient(60% 70% at 50% 40%, #000, transparent 80%); mask-image: radial-gradient(60% 70% at 50% 40%, #000, transparent 80%); }
  h2 { margin: 0 auto; }
  .cutline::after { background: linear-gradient(90deg, #fff 0 22%, transparent 22% 28%, #FF9A62 28% 44%, transparent 44% 50%, #fff 50% 78%, transparent 78% 84%, #FF9A62 84% 100%); }
  .sub { color: rgba(255,255,255,.82); font-size: 18px; max-width: 32em; margin: 22px auto 0; }
  .hx-cta-btn { background: #fff; color: ${({ theme }) => theme.colors.primaryDeep}; box-shadow: 0 14px 34px -10px rgba(0,0,0,.45); }
  .hx-cta-btn:hover { background: #EFFAF9; color: ${({ theme }) => theme.colors.primaryDeep}; transform: translateY(-2px); }
  .hx-cta-btn .arr { transition: transform .2s; } .hx-cta-btn:hover .arr { transform: translateX(4px); }
  .ticks { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px 20px; margin-top: 24px; font-size: 14px; font-weight: 500; color: rgba(255,255,255,.85); }
  .ticks span { display: inline-flex; align-items: center; gap: 7px; }
  .ticks i { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; background: rgba(255,255,255,.18); }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { padding: 56px 20px; border-radius: 24px; }
  .vf { position: absolute; inset: 18px; pointer-events: none; opacity: .6; background:
    linear-gradient(#fff,#fff) top left/26px 2px no-repeat,
    linear-gradient(#fff,#fff) top left/2px 26px no-repeat,
    linear-gradient(#fff,#fff) top right/26px 2px no-repeat,
    linear-gradient(#fff,#fff) top right/2px 26px no-repeat,
    linear-gradient(#fff,#fff) bottom left/26px 2px no-repeat,
    linear-gradient(#fff,#fff) bottom left/2px 26px no-repeat,
    linear-gradient(#fff,#fff) bottom right/26px 2px no-repeat,
    linear-gradient(#fff,#fff) bottom right/2px 26px no-repeat; }
  .hud { position: absolute; top: 34px; left: 48px; right: 48px; display: flex; justify-content: space-between; gap: 12px;
    font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; font-size: 12px; font-weight: 600; color: rgba(255,255,255,.75); }
  .hud .rec { display: inline-flex; align-items: center; gap: 7px; color: #FF9A7A; }
  .hud .rec::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #FF5A36; box-shadow: 0 0 8px #FF5A36; animation: ${blink} 1.2s steps(1) infinite; }
  @media (max-width: ${({ theme }) => theme.breakpoints.phone}) { .hud { left: 34px; right: 34px; top: 28px; font-size: 11px; } .hud span:nth-child(3) { display: none; } }
`
