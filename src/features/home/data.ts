import type { LucideIcon } from 'lucide-react'
import {
  Bookmark,
  Captions,
  Crop,
  Download,
  FileText,
  Film,
  FlipHorizontal,
  Gauge,
  Layers,
  Palette,
  RectangleVertical,
  RefreshCw,
  ScanFace,
  Scissors,
  Shuffle,
  Sunrise,
  Timer,
  Trophy,
  Type,
  Volume2,
  WandSparkles,
  ZoomIn,
} from 'lucide-react'
import cooking from '@/assets/landing/people/cooking.jpg'
import founder from '@/assets/landing/people/founder.jpg'
import podcast from '@/assets/landing/people/podcast.jpg'
import review from '@/assets/landing/people/review.jpg'
import study from '@/assets/landing/people/study.jpg'
import wellness from '@/assets/landing/people/wellness.jpg'
import type { ChipHue } from './styles'

export const people = { wellness, podcast, cooking, review, study, founder }
export type PersonKey = keyof typeof people

/* ------------------------------------------------------------------ */
/* Hero collage                                                        */
/* ------------------------------------------------------------------ */

export type CollageItem =
  | {
      kind: 'video'
      img: string
      tag: string
      tone: 'plain' | 'cut' | 'kept'
      time: string
      caption?: [string, string]
      punch?: boolean
      track?: boolean
      look?: string
    }
  | { kind: 'tool'; icon: LucideIcon; name: string; sub: string; hue: ChipHue; live?: boolean }
  | { kind: 'timeline' }

const tool = (
  icon: LucideIcon,
  name: string,
  sub: string,
  hue: ChipHue,
  live = false,
): CollageItem => ({ kind: 'tool', icon, name, sub, hue, live })

export const collageLeft: CollageItem[] = [
  { kind: 'video', img: wellness, tag: 'Captions', tone: 'plain', time: '0:43', caption: ['3 tips for', 'better sleep'] },
  tool(Scissors, 'Cut silences', '41 s removed', 'orange', true),
  tool(Captions, 'Auto captions', 'Word by word', 'teal'),
  tool(ZoomIn, 'Punch zoom', 'On every cut', 'ink'),
  { kind: 'video', img: podcast, tag: 'Punch zoom', tone: 'plain', time: '1:12', punch: true },
  tool(RefreshCw, 'Retakes dropped', 'Better take kept', 'orange'),
  tool(Palette, 'Colour looks', 'Cinematic, Vintage', 'yellow'),
  tool(ScanFace, 'Face tracking', 'Stays centred', 'teal', true),
  { kind: 'timeline' },
  tool(Shuffle, 'Transitions', '4 speeds', 'ink'),
  tool(Volume2, 'Normalize audio', 'Even volume', 'green'),
  { kind: 'video', img: cooking, tag: 'Warm look', tone: 'plain', time: '0:58', look: 'saturate(1.25) sepia(.18)', caption: ['the secret', 'ingredient'] },
  tool(Download, 'Export 4K', 'MP4, no watermark', 'teal'),
]

export const collageRight: CollageItem[] = [
  tool(RectangleVertical, 'Reframe 9:16', 'Reels and Shorts', 'teal'),
  tool(Crop, 'Trim clips', 'Set in and out', 'ink'),
  { kind: 'video', img: review, tag: 'Pause cut', tone: 'cut', time: '1.2 s' },
  tool(Gauge, 'Speed ramp', 'Light or strong', 'yellow'),
  tool(Type, 'Title card', 'Your video title', 'ink'),
  tool(Sunrise, 'Fade in and out', 'Soft start and end', 'green'),
  { kind: 'video', img: study, tag: 'Face tracking', tone: 'plain', time: '0:36', track: true },
  tool(WandSparkles, 'Keyframing', 'Smooth motion', 'teal', true),
  tool(FlipHorizontal, 'Mirror', 'Flip the frame', 'ink'),
  tool(Bookmark, 'Saved setups', 'Last 5 styles', 'orange'),
  { kind: 'video', img: founder, tag: 'Ready', tone: 'kept', time: '2:51' },
  tool(FileText, 'Subtitle files', 'SRT, auto on upload', 'yellow'),
  tool(Trophy, 'Highlights', 'From a full match', 'green'),
  tool(Layers, 'Edit in layers', 'Captions on top', 'teal'),
  tool(Timer, 'Timeline', 'Fine-tune any cut', 'ink'),
  tool(Film, 'Any format', '9:16, 16:9, 1:1', 'orange'),
]

/* ------------------------------------------------------------------ */
/* Filmstrip marquee                                                   */
/* ------------------------------------------------------------------ */

export const filmstrip: Array<[LucideIcon, string]> = [
  [Scissors, 'Silence removal'],
  [Captions, 'Auto captions'],
  [ZoomIn, 'Punch zoom'],
  [Palette, 'Colour looks'],
  [ScanFace, 'Face tracking'],
  [Shuffle, 'Transitions'],
  [RectangleVertical, 'Reframe 9:16'],
  [Type, 'Title cards'],
  [Crop, 'Crop'],
  [Gauge, 'Speed ramp'],
  [RefreshCw, 'Retakes dropped'],
  [Layers, 'Edit in layers'],
]

/* ------------------------------------------------------------------ */
/* Showcase rail                                                       */
/* ------------------------------------------------------------------ */

export const showcaseLooks = {
  none: 'none',
  warm: 'sepia(.28) saturate(1.25) brightness(1.04)',
  cine: 'contrast(1.15) saturate(.8) sepia(.22) brightness(.97)',
  dream: 'brightness(1.1) saturate(.9) contrast(.9)',
  cool: 'hue-rotate(12deg) saturate(1.1) brightness(1.03)',
  vivid: 'saturate(1.45) contrast(1.08)',
} as const

export interface ShowcaseClip {
  img: PersonKey
  category: string
  look: keyof typeof showcaseLooks
  lookName: string
  caption: 'pop' | 'kara' | 'clean'
  words: string[]
  highlight: number
  raw: string
  out: string
}

export const showcaseClips: ShowcaseClip[] = [
  { img: 'wellness', category: 'Wellness', look: 'none', lookName: 'Original', caption: 'pop', words: ['3', 'tips', 'for', 'better', 'sleep'], highlight: 3, raw: '2:51', out: '0:43' },
  { img: 'podcast', category: 'Podcast clip', look: 'cine', lookName: 'Cinematic', caption: 'kara', words: ['the', 'real', 'reason', 'we', 'quit'], highlight: 2, raw: '18:40', out: '0:58' },
  { img: 'cooking', category: 'Cooking', look: 'warm', lookName: 'Warm', caption: 'clean', words: ['the', 'secret', 'ingredient'], highlight: 1, raw: '4:12', out: '0:41' },
  { img: 'review', category: 'Product review', look: 'vivid', lookName: 'Vivid', caption: 'pop', words: ['is', 'it', 'worth', 'it?'], highlight: 2, raw: '7:05', out: '1:02' },
  { img: 'study', category: 'Study tips', look: 'dream', lookName: 'Dreamy', caption: 'kara', words: ['study', 'less,', 'remember', 'more'], highlight: 2, raw: '3:20', out: '0:39' },
  { img: 'founder', category: 'Founder update', look: 'cool', lookName: 'Cool', caption: 'clean', words: ['we', 'just', 'shipped', 'it'], highlight: 2, raw: '9:51', out: '1:28' },
]

export const platforms: Array<[string, string, number, number]> = [
  ['Instagram Reels', '9:16', 10, 17],
  ['YouTube Shorts', '9:16', 10, 17],
  ['TikTok', '9:16', 10, 17],
  ['YouTube', '16:9', 18, 11],
  ['LinkedIn', '1:1', 14, 14],
]

/* ------------------------------------------------------------------ */
/* Colour looks (polish section)                                       */
/* ------------------------------------------------------------------ */

export interface ColourLook {
  name: string
  filter: string
  bars?: boolean
  vignette?: number
  tint?: string
  blend?: string
  glow?: boolean
}

export const colourLooks: ColourLook[] = [
  { name: 'Original', filter: 'none' },
  { name: 'Cinematic', filter: 'contrast(1.15) saturate(.8) sepia(.22) brightness(.97)', bars: true, vignette: 0.45, tint: 'linear-gradient(180deg, rgba(0,90,110,.18), rgba(255,140,60,.14))', blend: 'soft-light' },
  { name: 'Vintage', filter: 'sepia(.55) contrast(.9) brightness(1.08) saturate(.85)', vignette: 0.3, tint: 'rgba(255,200,120,.18)', blend: 'multiply' },
  { name: 'Neon', filter: 'saturate(1.8) contrast(1.15) hue-rotate(-20deg)', tint: 'linear-gradient(160deg, rgba(60,90,255,.35), rgba(230,60,200,.35))', blend: 'screen' },
  { name: 'Dreamy', filter: 'brightness(1.12) saturate(.85) contrast(.88)', glow: true, tint: 'rgba(255,190,240,.22)', blend: 'screen' },
  { name: 'Dramatic', filter: 'contrast(1.55) brightness(.78) saturate(.5)', vignette: 0.7 },
  { name: 'Cool', filter: 'hue-rotate(12deg) saturate(1.1) brightness(1.03)', tint: 'rgba(70,140,255,.22)', blend: 'soft-light' },
]

/* ------------------------------------------------------------------ */
/* Live demo transcript                                                */
/* ------------------------------------------------------------------ */

/** k: k = kept speech, r = false start, f = filler word, p = pause */
export interface DemoToken {
  i: number
  w: string
  k: 'k' | 'r' | 'f' | 'p'
  z: boolean
  cut: boolean
  d: number
}

const rawTokens: Array<[string, string?, number?]> = [
  ['So', 'r'], ['today', 'r'], ['I', 'r'], ['want', 'r'], ['to—', 'r'], ['um', 'f'], ['', 'p', 1.6],
  ['So'], ['today'], ['I'], ['want'], ['to'], ['show'], ['you'], ['three', 'z'], ['quick'], ['tips'], ['for'], ['better'], ['sleep.'],
  ['', 'p', 1.2], ['uh,', 'f'], ['First,'], ['put'], ['your'], ['phone', 'z'], ['away'], ['an'], ['hour'], ['before'], ['bed.'],
  ['', 'p', 2.1], ['Second,'], ['keep'], ['your'], ['room'], ['cool', 'z'], ['and'], ['dark.'], ['', 'p', 0.9],
]

export const demoTokens: DemoToken[] = rawTokens.map(([w, k, d], i) => ({
  i,
  w,
  k: (k === 'z' || !k ? 'k' : k) as DemoToken['k'],
  z: k === 'z',
  cut: k === 'r' || k === 'f' || k === 'p',
  d: d ?? (k === 'f' ? 0.55 : 0.38),
}))

export const demoKept = demoTokens.filter((t) => !t.cut)

/** Groups kept words into caption lines of up to 4 words / sentence ends. */
export const demoCaptionGroups: Record<number, DemoToken[]> = (() => {
  const groups: Record<number, DemoToken[]> = {}
  let cur: DemoToken[] = []
  demoKept.forEach((t, n) => {
    cur.push(t)
    if (cur.length === 4 || /[.,]$/.test(t.w) || n === demoKept.length - 1) {
      cur.forEach((x) => {
        groups[x.i] = cur
      })
      cur = []
    }
  })
  return groups
})()

export const sumDuration = (list: DemoToken[]) => list.reduce((s, t) => s + t.d, 0)
export const formatClock = (s: number) =>
  `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`

/* ------------------------------------------------------------------ */
/* Highlights preview                                                  */
/* ------------------------------------------------------------------ */

export const highlightMoments = [
  { t: '12:40', e: '12:56', s: 760, k: 'Big chance', d: '0:16', ds: 16, c: '#5FD4CF' },
  { t: '38:05', e: '38:27', s: 2285, k: 'Goal', d: '0:22', ds: 22, c: '#FFC15E' },
  { t: '53:51', e: '54:05', s: 3231, k: 'Big save', d: '0:14', ds: 14, c: '#FF7A3D' },
  { t: '1:13:30', e: '1:13:49', s: 4410, k: 'Header', d: '0:19', ds: 19, c: '#B48CFF' },
]
export const highlightTotalSeconds = 5652
export const highlightBg = (c: string) =>
  `radial-gradient(55% 75% at 28% 35%, ${c}99, transparent 62%), radial-gradient(50% 70% at 80% 75%, #14A3A588, transparent 60%), linear-gradient(135deg, #0E1C25, #17303D)`

