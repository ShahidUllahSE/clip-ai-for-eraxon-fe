import type { CaptionCue } from '@/api/captionsApi';

/**
 * Caption helpers: export formats and playback lookups.
 * Everything runs in the browser; the transcript never leaves the page except
 * for the single transcribe request.
 */

function pad(value: number, size = 2) {
  return String(value).padStart(size, '0');
}

function stamp(seconds: number, separator: ',' | '.') {
  const ms = Math.round(Math.max(0, seconds) * 1000);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}${separator}${pad(ms % 1000, 3)}`;
}

export function clock(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${pad(total % 60)}`;
}

export function toSrt(cues: CaptionCue[]) {
  return cues
    .map((cue, i) => `${i + 1}\n${stamp(cue.start, ',')} --> ${stamp(cue.end, ',')}\n${cue.text}\n`)
    .join('\n');
}

export function toVtt(cues: CaptionCue[]) {
  const body = cues
    .map((cue) => `${stamp(cue.start, '.')} --> ${stamp(cue.end, '.')}\n${cue.text}\n`)
    .join('\n');
  return `WEBVTT\n\n${body}`;
}

export function toTxt(cues: CaptionCue[]) {
  return cues.map((cue) => cue.text).join('\n');
}

/** Dark ink on light colours, white on dark ones (same rule as the export). */
export function inkOn(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#10202b' : '#ffffff';
}

/** Index of the cue on screen at `time`, or -1 between cues. */
export function activeCueIndex(cues: CaptionCue[], time: number) {
  return cues.findIndex((cue) => time >= cue.start && time < cue.end);
}
