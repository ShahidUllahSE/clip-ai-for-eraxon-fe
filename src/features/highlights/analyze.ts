/**
 * Audio analysis for highlight extraction, entirely in the browser.
 *
 * Big moments in a match (goals, chances, saves) come with a sustained surge
 * of crowd and commentary noise. We decode only the audio track, build a
 * loudness curve, compare it with the game's own background level, and keep
 * the strongest surges as highlights.
 */
import type { Sample } from 'mp4box'
import { readSamples, type OpenedVideo } from './mp4'

export const HOP_SECONDS = 0.25

export interface Envelope {
  /** RMS power per HOP_SECONDS window (linear) */
  power: Float32Array
  hop: number
}

export interface Highlight {
  id: number
  peak: number
  start: number
  end: number
  score: number
}

export interface DetectOptions {
  sensitivity: 'low' | 'medium' | 'high'
  maxClips: number
  before: number
  after: number
}

/* ------------------------------------------------------------------ */
/* Decoder configuration                                               */
/* ------------------------------------------------------------------ */

type Desc = { tag?: number; data?: Uint8Array; descs?: Desc[] }

/** AudioSpecificConfig bytes from the esds box (MPEG-4 DecSpecificInfo, tag 5). */
export function audioSpecificConfig(entry: unknown): Uint8Array | undefined {
  const boxes = ((entry as { boxes?: Array<{ type: string; esd?: Desc }> }).boxes ?? [])
  const esds = boxes.find((b) => b.type === 'esds')
  const find = (d?: Desc): Uint8Array | undefined => {
    if (!d) return undefined
    if (d.tag === 5 && d.data) return d.data
    for (const c of d.descs ?? []) {
      const hit = find(c)
      if (hit) return hit
    }
    return undefined
  }
  return find(esds?.esd)
}

/* ------------------------------------------------------------------ */
/* Energy accumulator                                                  */
/* ------------------------------------------------------------------ */

class EnergyBins {
  sum: Float64Array
  count: Uint32Array
  constructor(duration: number) {
    const n = Math.ceil(duration / HOP_SECONDS) + 2
    this.sum = new Float64Array(n)
    this.count = new Uint32Array(n)
  }
  /** Add mono samples that start at `time` seconds. */
  add(time: number, rate: number, mono: Float32Array) {
    const perBin = HOP_SECONDS * rate
    let bin = Math.floor(time / HOP_SECONDS)
    let pos = Math.round((time - bin * HOP_SECONDS) * rate)
    for (let i = 0; i < mono.length; i += 1) {
      if (pos >= perBin) {
        bin += 1
        pos = 0
      }
      if (bin >= this.sum.length) break
      const v = mono[i]
      this.sum[bin] += v * v
      this.count[bin] += 1
      pos += 1
    }
  }
  envelope(): Envelope {
    const power = new Float32Array(this.sum.length)
    for (let i = 0; i < power.length; i += 1) power[i] = this.count[i] ? this.sum[i] / this.count[i] : 0
    return { power, hop: HOP_SECONDS }
  }
}

function mixDown(planes: Float32Array[]): Float32Array {
  if (planes.length === 1) return planes[0]
  const out = new Float32Array(planes[0].length)
  for (const p of planes) for (let i = 0; i < out.length; i += 1) out[i] += p[i] / planes.length
  return out
}

/* ------------------------------------------------------------------ */
/* Decoding                                                            */
/* ------------------------------------------------------------------ */

const BATCH = 1500 // ~30 s of AAC frames per read

async function decodeWithWebCodecs(
  video: OpenedVideo,
  bins: EnergyBins,
  onProgress: (p: number) => void,
  signal?: AbortSignal,
) {
  const a = video.audio!
  const config: AudioDecoderConfig = {
    codec: a.codec,
    sampleRate: a.sampleRate,
    numberOfChannels: a.channels,
    description: audioSpecificConfig(a.entry),
  }
  const support = await AudioDecoder.isConfigSupported(config)
  if (!support.supported) throw new Error('unsupported')

  let failure: unknown = null
  const decoder = new AudioDecoder({
    output: (data) => {
      try {
        const planes: Float32Array[] = []
        const channels = Math.min(2, data.numberOfChannels)
        for (let c = 0; c < channels; c += 1) {
          const plane = new Float32Array(data.numberOfFrames)
          data.copyTo(plane, { planeIndex: c, format: 'f32-planar' })
          planes.push(plane)
        }
        bins.add(data.timestamp / 1e6, data.sampleRate, mixDown(planes))
      } finally {
        data.close()
      }
    },
    error: (e) => {
      failure = e
    },
  })
  decoder.configure(config)

  const samples = a.samples
  for (let i = 0; i < samples.length; i += BATCH) {
    if (signal?.aborted) {
      decoder.close()
      throw new DOMException('Aborted', 'AbortError')
    }
    if (failure) throw failure
    const batch = samples.slice(i, i + BATCH)
    const bytes = await readSamples(video.file, batch, signal)
    batch.forEach((s, k) => {
      decoder.decode(
        new EncodedAudioChunk({
          type: 'key',
          timestamp: Math.round((s.cts / s.timescale) * 1e6),
          duration: Math.round((s.duration / s.timescale) * 1e6),
          data: bytes[k],
        }),
      )
    })
    while (decoder.decodeQueueSize > 400) await new Promise((r) => setTimeout(r, 5))
    onProgress(Math.min(0.99, (i + batch.length) / samples.length))
  }
  await decoder.flush()
  decoder.close()
  if (failure) throw failure
}

/** Fallback: wrap AAC frames in ADTS headers and let the browser decode batches. */
async function decodeWithAdts(
  video: OpenedVideo,
  bins: EnergyBins,
  onProgress: (p: number) => void,
  signal?: AbortSignal,
) {
  const a = video.audio!
  const asc = audioSpecificConfig(a.entry)
  if (!asc || !a.codec.startsWith('mp4a')) throw new Error('This audio format cannot be analysed in this browser.')
  const profile = (asc[0] >> 3) & 0x1f
  const freqIndex = ((asc[0] & 0x07) << 1) | (asc[1] >> 7)
  const chanCfg = (asc[1] >> 3) & 0x0f

  const header = (len: number) => {
    const full = len + 7
    return new Uint8Array([
      0xff,
      0xf1,
      (((profile - 1) & 0x03) << 6) | ((freqIndex & 0x0f) << 2) | ((chanCfg >> 2) & 0x01),
      ((chanCfg & 0x03) << 6) | ((full >> 11) & 0x03),
      (full >> 3) & 0xff,
      ((full & 0x07) << 5) | 0x1f,
      0xfc,
    ])
  }

  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ctx = new AC()
  try {
    const samples: Sample[] = a.samples
    for (let i = 0; i < samples.length; i += BATCH) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
      const batch = samples.slice(i, i + BATCH)
      const bytes = await readSamples(video.file, batch, signal)
      const total = bytes.reduce((n, b) => n + b.length + 7, 0)
      const adts = new Uint8Array(total)
      let off = 0
      bytes.forEach((b) => {
        adts.set(header(b.length), off)
        adts.set(b, off + 7)
        off += b.length + 7
      })
      const audio = await ctx.decodeAudioData(adts.buffer)
      const planes = []
      for (let c = 0; c < Math.min(2, audio.numberOfChannels); c += 1) planes.push(audio.getChannelData(c))
      bins.add(batch[0].cts / batch[0].timescale, audio.sampleRate, mixDown(planes))
      onProgress(Math.min(0.99, (i + batch.length) / samples.length))
    }
  } finally {
    void ctx.close()
  }
}

/** Decode the audio track and return its loudness envelope. */
export async function analyseAudio(
  video: OpenedVideo,
  onProgress: (p: number) => void,
  signal?: AbortSignal,
): Promise<Envelope> {
  if (!video.audio || !video.audio.samples.length) {
    throw new Error('This video has no audio track, so highlights cannot be detected.')
  }
  if (typeof AudioDecoder !== 'undefined') {
    try {
      const bins = new EnergyBins(video.duration)
      await decodeWithWebCodecs(video, bins, onProgress, signal)
      onProgress(1)
      return bins.envelope()
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error
      // fall through to the ADTS path
    }
  }
  const bins = new EnergyBins(video.duration)
  await decodeWithAdts(video, bins, onProgress, signal)
  onProgress(1)
  return bins.envelope()
}

/* ------------------------------------------------------------------ */
/* Detection                                                           */
/* ------------------------------------------------------------------ */

const toDb = (p: number) => 10 * Math.log10(p + 1e-10)

/** Loudness (dB) smoothed over ~1 s, one value per hop. */
export function smoothedDb(env: Envelope): Float32Array {
  const w = Math.max(1, Math.round(1 / env.hop))
  const out = new Float32Array(env.power.length)
  let acc = 0
  for (let i = 0; i < env.power.length; i += 1) {
    acc += env.power[i]
    if (i >= w) acc -= env.power[i - w]
    out[i] = toDb(acc / Math.min(i + 1, w))
  }
  return out
}

/** Rolling background level: median loudness over ±45 s, at 1 s resolution. */
function baseline(db: Float32Array, hop: number): Float32Array {
  const per = Math.round(1 / hop)
  const secs = Math.ceil(db.length / per)
  const perSec = new Float32Array(secs)
  for (let s = 0; s < secs; s += 1) {
    let m = 0
    let n = 0
    for (let i = s * per; i < Math.min(db.length, (s + 1) * per); i += 1) {
      m += db[i]
      n += 1
    }
    perSec[s] = n ? m / n : -100
  }
  const half = 45
  const med = new Float32Array(secs)
  for (let s = 0; s < secs; s += 1) {
    const win = Array.from(perSec.subarray(Math.max(0, s - half), Math.min(secs, s + half + 1))).sort((x, y) => x - y)
    med[s] = win[Math.floor(win.length / 2)]
  }
  const out = new Float32Array(db.length)
  for (let i = 0; i < db.length; i += 1) out[i] = med[Math.min(secs - 1, Math.floor(i / per))]
  return out
}

const THRESHOLD = { low: 7, medium: 5, high: 3.5 } as const

/** "Excitement" curve: loudness above the background level, in dB. */
export function excitement(env: Envelope): Float32Array {
  const db = smoothedDb(env)
  const base = baseline(db, env.hop)
  const out = new Float32Array(db.length)
  for (let i = 0; i < db.length; i += 1) out[i] = Math.max(0, db[i] - base[i])
  return out
}

export function detectHighlights(env: Envelope, duration: number, opts: DetectOptions): Highlight[] {
  const ex = excitement(env)
  const hop = env.hop
  const thr = THRESHOLD[opts.sensitivity]
  const regions: Array<{ s: number; e: number; peak: number; max: number; area: number }> = []

  let i = 0
  while (i < ex.length) {
    if (ex[i] < thr) {
      i += 1
      continue
    }
    // extend the region while it stays reasonably loud
    let s = i
    while (s > 0 && ex[s - 1] > thr - 3) s -= 1
    let e = i
    let peak = i
    while (e + 1 < ex.length && ex[e + 1] > thr - 3) {
      e += 1
      if (ex[e] > ex[peak]) peak = e
    }
    // area above the background (dB·s), capped at 25 s so long stoppages don't dominate
    let area = 0
    for (let k = s; k <= Math.min(e, s + Math.round(25 / hop)); k += 1) area += ex[k] * hop
    regions.push({ s, e, peak, max: ex[peak], area })
    i = e + 1
  }

  // a big moment is both loud and sustained: celebrations outlast a passing swell
  const scored = regions
    .map((r) => ({ ...r, len: (r.e - r.s + 1) * hop }))
    .filter((r) => r.len >= 2)
    .map((r) => ({ ...r, score: r.area * (0.6 + r.max / 20) }))
    .sort((x, y) => y.score - x.score)

  const picked: typeof scored = []
  const minGap = Math.max(20, opts.before + opts.after)
  for (const r of scored) {
    const t = r.peak * hop
    if (picked.every((p) => Math.abs(p.peak * hop - t) >= minGap)) picked.push(r)
    if (picked.length >= opts.maxClips) break
  }

  const top = picked.length ? picked[0].score : 1
  return picked
    .sort((x, y) => x.peak - y.peak)
    .map((r, k) => {
      const onset = r.s * hop
      const peak = r.peak * hop
      const start = Math.max(0, onset - opts.before)
      const end = Math.min(duration, Math.max(peak, onset + 2) + opts.after)
      return { id: k + 1, peak, start, end, score: Math.round((r.score / top) * 100) }
    })
}

/** Default clip count for a recording of this length. */
export function autoClipCount(duration: number) {
  return Math.min(20, Math.max(5, Math.round(duration / 60 / 6)))
}
