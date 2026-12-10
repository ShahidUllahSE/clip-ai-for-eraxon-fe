/**
 * Local MP4/MOV access for highlight extraction — nothing is uploaded.
 *
 * - openMp4():   reads only the file's index (moov). The video data (mdat)
 *                is skipped, so opening a multi-GB match takes a moment.
 * - readSamples(): reads the bytes of selected samples straight from disk
 *                (used to pull just the audio track for analysis).
 * - exportClip(): cuts a time range into a new MP4 by copying the original
 *                encoded frames (no re-encode, original quality).
 */
import { createFile, DataStream, Endianness, MP4BoxBuffer } from 'mp4box'
import type { ISOFile, Movie, Sample } from 'mp4box'

type AnyBox = {
  type: string
  boxes?: AnyBox[]
  write?: (stream: DataStream) => void
  [key: string]: unknown
}

export interface TrackData {
  id: number
  timescale: number
  samples: Sample[]
  codec: string
  entry: AnyBox
}

export interface OpenedVideo {
  file: File
  info: Movie
  duration: number
  video?: TrackData & { width: number; height: number }
  audio?: TrackData & { sampleRate: number; channels: number }
}

export class Mp4Error extends Error {}

const HEADER_CHUNK = 2 * 1024 * 1024

/** Parse the MP4 index without reading the media data. */
export async function openMp4(file: File, signal?: AbortSignal): Promise<OpenedVideo> {
  const iso: ISOFile = createFile()
  let info: Movie | null = null
  let parseError = ''
  iso.onReady = (i) => {
    info = i
  }
  iso.onError = (_module: string, message: string) => {
    parseError = message
  }

  let pos = 0
  let guard = 0
  while (!info && pos < file.size) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    const end = Math.min(file.size, pos + HEADER_CHUNK)
    const buf = MP4BoxBuffer.fromArrayBuffer(await file.slice(pos, end).arrayBuffer(), pos)
    const next = iso.appendBuffer(buf, end >= file.size)
    if (parseError) break
    pos = next > pos ? next : end
    if (++guard > 20000) break
  }
  iso.flush()

  if (!info) {
    throw new Mp4Error(
      parseError
        ? `This file could not be read (${parseError}).`
        : 'This file has no readable MP4 index. Use an MP4 or MOV file.',
    )
  }
  const movie: Movie = info
  if (movie.isFragmented) {
    throw new Mp4Error('Fragmented MP4 files are not supported yet. Re-save the file as a regular MP4.')
  }

  const track = (id: number) => {
    const trak = iso.getTrackById(id) as unknown as {
      samples: Sample[]
      mdia: { mdhd: { timescale: number }; minf: { stbl: { stsd: { entries: AnyBox[] } } } }
    }
    return {
      samples: trak.samples ?? [],
      timescale: trak.mdia.mdhd.timescale,
      entry: trak.mdia.minf.stbl.stsd.entries[0],
    }
  }

  const v = movie.videoTracks[0]
  const a = movie.audioTracks[0]
  return {
    file,
    info: movie,
    duration: movie.duration / movie.timescale,
    video: v
      ? {
          id: v.id,
          codec: v.codec,
          width: v.video?.width ?? v.track_width,
          height: v.video?.height ?? v.track_height,
          ...track(v.id),
        }
      : undefined,
    audio: a
      ? {
          id: a.id,
          codec: a.codec,
          sampleRate: a.audio?.sample_rate ?? 48000,
          channels: a.audio?.channel_count ?? 2,
          ...track(a.id),
        }
      : undefined,
  }
}

/**
 * Read the bytes of the given samples from the file. Neighbouring samples are
 * read in one slice, so an interleaved audio track costs a few thousand reads.
 */
export async function readSamples(
  file: File,
  samples: Sample[],
  signal?: AbortSignal,
): Promise<Uint8Array[]> {
  const out: Uint8Array[] = new Array(samples.length)
  const order = samples.map((_, i) => i).sort((x, y) => samples[x].offset - samples[y].offset)
  const MAX_RUN = 4 * 1024 * 1024

  let i = 0
  while (i < order.length) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    const first = samples[order[i]]
    let end = first.offset + first.size
    let j = i + 1
    while (j < order.length) {
      const s = samples[order[j]]
      if (s.offset !== end || end - first.offset + s.size > MAX_RUN) break
      end += s.size
      j += 1
    }
    const bytes = new Uint8Array(await file.slice(first.offset, end).arrayBuffer())
    for (let k = i; k < j; k += 1) {
      const s = samples[order[k]]
      out[order[k]] = bytes.subarray(s.offset - first.offset, s.offset - first.offset + s.size)
    }
    i = j
  }
  return out
}

/** Serialise a parsed box (e.g. avcC / esds) back to bytes, without its 8-byte header. */
export function boxPayload(box: AnyBox): Uint8Array | undefined {
  if (!box.write) return undefined
  const stream = new DataStream(undefined, 0, Endianness.BIG_ENDIAN)
  box.write(stream)
  return new Uint8Array(stream.buffer as ArrayBuffer, 8)
}

const t = (s: Sample) => s.cts / s.timescale

/**
 * Cut [start, end] seconds into a standalone MP4 (stream copy).
 * The cut snaps back to the keyframe at or before `start` and forward to the
 * next keyframe after `end` (within a few seconds), so every frame decodes.
 */
export async function exportClip(
  video: OpenedVideo,
  start: number,
  end: number,
): Promise<{ blob: Blob; start: number; end: number }> {
  const v = video.video
  if (!v || !v.samples.length) throw new Mp4Error('This file has no video track to cut.')
  const vs = v.samples

  // first keyframe at or before start (decode order)
  let s0 = 0
  for (let i = 0; i < vs.length; i += 1) {
    if (vs[i].is_sync && t(vs[i]) <= start + 1e-3) s0 = i
    if (t(vs[i]) > start + 10) break
  }
  // end: next keyframe at/after `end`, or a hard stop a few seconds later
  let s1 = vs.length
  for (let i = s0 + 1; i < vs.length; i += 1) {
    if (vs[i].is_sync && t(vs[i]) >= end - 1e-3) {
      s1 = i
      break
    }
    if (vs[i].dts / v.timescale > end + 6) {
      s1 = i
      break
    }
  }
  const vSel = vs.slice(s0, s1)
  const baseDts = vSel[0].dts
  const baseSec = baseDts / v.timescale
  const lastSec = Math.max(...vSel.map((s) => (s.cts + s.duration) / v.timescale))

  const a = video.audio
  const aSel = a ? a.samples.filter((s) => s.dts / s.timescale >= baseSec - 1e-3 && s.dts / s.timescale < lastSec) : []

  const [vData, aData] = await Promise.all([
    readSamples(video.file, vSel),
    a ? readSamples(video.file, aSel) : Promise.resolve([] as Uint8Array[]),
  ])

  const out = createFile()
  const vDuration = vSel.reduce((sum, s) => sum + s.duration, 0)
  const vId = out.addTrack({
    type: v.entry.type as never,
    timescale: v.timescale,
    width: v.width,
    height: v.height,
    media_duration: vDuration,
    hdlr: 'vide',
    name: 'Video',
    description_boxes: (v.entry.boxes ?? []) as never,
  })
  vSel.forEach((s, i) => {
    out.addSample(vId, vData[i] as Uint8Array<ArrayBuffer>, {
      duration: s.duration,
      dts: s.dts - baseDts,
      cts: s.cts - baseDts,
      is_sync: s.is_sync,
    })
  })

  if (a && aSel.length) {
    const aBase = Math.round(baseSec * a.timescale)
    const aId = out.addTrack({
      type: a.entry.type as never,
      timescale: a.timescale,
      media_duration: aSel.reduce((sum, s) => sum + s.duration, 0),
      hdlr: 'soun',
      name: 'Audio',
      samplerate: a.sampleRate,
      channel_count: a.channels,
      samplesize: 16,
      description_boxes: (a.entry.boxes ?? []) as never,
    })
    aSel.forEach((s, i) => {
      out.addSample(aId, aData[i] as Uint8Array<ArrayBuffer>, {
        duration: s.duration,
        dts: Math.max(0, s.dts - aBase),
        cts: Math.max(0, s.cts - aBase),
        is_sync: true,
      })
    })
  }

  const stream = out.getBuffer()
  const blob = new Blob([stream.buffer as ArrayBuffer], { type: 'video/mp4' })
  return { blob, start: t(vSel[0]), end: lastSec }
}
