import { Fragment, useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type DragEvent, type FormEvent } from 'react';
import styled from 'styled-components';
import { Check, Copy, Download, Film, Languages, Loader2, RotateCcw, Trash2, Upload, Clapperboard } from 'lucide-react';
import {
  CAPTION_LANGUAGE_OPTIONS,
  captionsApi,
  type CaptionCue,
  type CaptionLanguage,
  type CaptionLook,
  type SavedCaptionStyle,
} from '@/api/captionsApi';
import { Badge, Button } from '@/components/ui';
import { activeCueIndex, clock, inkOn, toSrt, toTxt, toVtt } from '@/features/captions/format';
import {
  CAPTION_FONTS_URL,
  CAPTION_POSITIONS,
  CAPTION_PRESETS,
  CAPTION_SIZES,
  CaptionText,
  Card,
  Chip,
  ChipRow,
  ColourRow,
  CueList,
  CueRow,
  Drop,
  Empty,
  Exports,
  FileRow,
  Label,
  ListHead,
  Notice,
  Overlay,
  PageHead,
  PresetButton,
  Presets,
  Problem,
  SaveStyle,
  SavedRow,
  Setup,
  Stage,
  Toggle,
  TranslateBar,
  Word,
  Working,
  type CaptionPosition,
  type CaptionPresetId,
  type CaptionSize,
} from '@/features/captions/styles';
import { formatBytes, validateVideoFile } from '@/utils';

/**
 * Captions: upload a video, extract its speech as timed captions, edit and
 * translate the lines, style them (saving brand looks), then export as text
 * files or as an MP4 with the captions burned in.
 */

const ACCEPT = '.mp4,.mov,.webm,video/mp4,video/quicktime,video/webm';

type Phase = 'pick' | 'ready' | 'working' | 'done';

const DEFAULT_LOOK: CaptionLook = {
  preset: 'bold',
  position: 'bottom',
  size: 'md',
  accent: '#ffd23f',
  highlight: '#ff7a3d',
};

const Stack = styled.div`
  display: grid;
  gap: 18px;
  align-content: start;
  min-width: 0;
`;

function lookWithPreset(base: CaptionLook, preset: CaptionPresetId): CaptionLook {
  const colours = CAPTION_PRESETS.find((p) => p.id === preset);
  return {
    ...base,
    preset,
    accent: colours?.accent ?? base.accent,
    highlight: colours?.highlight ?? base.highlight,
  };
}

function baseName(file: File) {
  return file.name.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'captions';
}

function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function CaptionsPage() {
  const [phase, setPhase] = useState<Phase>('pick');
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  /** Lines as transcribed; kept so a translation can be undone. */
  const [original, setOriginal] = useState<CaptionCue[]>([]);
  const [transcript, setTranscript] = useState('');
  /** Working lines: edited and possibly translated. */
  const [cues, setCues] = useState<CaptionCue[]>([]);
  const [language, setLanguage] = useState<CaptionLanguage>('Spanish');
  const [translatedTo, setTranslatedTo] = useState<CaptionLanguage | null>(null);
  const [look, setLook] = useState<CaptionLook>(DEFAULT_LOOK);
  const [karaoke, setKaraoke] = useState(true);
  const [saved, setSaved] = useState<SavedCaptionStyle[]>([]);
  const [styleName, setStyleName] = useState('');
  const [problem, setProblem] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState<'' | 'translating' | 'saving' | 'rendering'>('');
  const [over, setOver] = useState(false);
  const [time, setTime] = useState(0);
  const [copied, setCopied] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const activeRow = useRef<HTMLLIElement>(null);

  const hasWords = useMemo(() => cues.some((cue) => cue.words?.length), [cues]);
  const karaokeOn = karaoke && hasWords;
  const active = phase === 'done' ? activeCueIndex(cues, time) : -1;
  const onScreen = active >= 0 ? cues[active] : null;

  // Caption fonts are loaded only on this page.
  useEffect(() => {
    const id = 'captions-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = CAPTION_FONTS_URL;
    document.head.appendChild(link);
  }, []);

  // Saved brand styles belong to the signed-in user; failing silently keeps the page usable.
  useEffect(() => {
    captionsApi
      .listStyles()
      .then(setSaved)
      .catch(() => setSaved([]));
  }, []);

  // Free the preview object URL when it changes or the page unmounts.
  useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src);
    };
  }, [src]);

  useEffect(() => {
    if (copied) {
      const timer = window.setTimeout(() => setCopied(false), 1600);
      return () => window.clearTimeout(timer);
    }
  }, [copied]);

  useEffect(() => {
    activeRow.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [active]);

  const reset = () => {
    setFile(null);
    setSrc(null);
    setOriginal([]);
    setCues([]);
    setTranscript('');
    setTranslatedTo(null);
    setProblem('');
    setNotice('');
    setTime(0);
    setPhase('pick');
  };

  const pickFile = async (next: File) => {
    setProblem('');
    setNotice('');
    const check = await validateVideoFile(next);
    if (!check.ok) {
      setProblem(check.error);
      return;
    }
    setFile(next);
    setSrc(URL.createObjectURL(next));
    setOriginal([]);
    setCues([]);
    setTime(0);
    setPhase('ready');
  };

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0];
    e.target.value = '';
    if (next) void pickFile(next);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const next = e.dataTransfer.files?.[0];
    if (next) void pickFile(next);
  };

  const extract = async () => {
    if (!file) return;
    setPhase('working');
    setProblem('');
    setNotice('');
    try {
      const data = await captionsApi.transcribe(file);
      setOriginal(data.cues);
      setCues(data.cues);
      setTranscript(data.transcript);
      setTranslatedTo(null);
      setPhase('done');
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Caption extraction failed. Try again.');
      setPhase('ready');
    }
  };

  const seek = (start: number) => {
    if (!player.current) return;
    player.current.currentTime = start;
    void player.current.play().catch(() => undefined);
  };

  const editLine = (index: number, text: string) => {
    // Editing a line drops its word timings, so karaoke only follows the words actually spoken.
    setCues((prev) => prev.map((cue, i) => (i === index ? { ...cue, text, words: undefined } : cue)));
  };

  const translate = async () => {
    if (!cues.length) return;
    setBusy('translating');
    setProblem('');
    setNotice('');
    try {
      const translated = await captionsApi.translate(cues, language);
      setCues(translated);
      setTranslatedTo(language);
      setNotice(`Translated to ${language}. Timings are unchanged. Karaoke is off for translated lines.`);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Translation failed. Try again.');
    } finally {
      setBusy('');
    }
  };

  const restoreOriginal = () => {
    setCues(original);
    setTranslatedTo(null);
    setNotice('');
  };

  const exportAs = (kind: 'srt' | 'vtt' | 'txt') => {
    if (!file) return;
    const name = `${baseName(file)}-captions`;
    if (kind === 'srt') download(`${name}.srt`, toSrt(cues), 'application/x-subrip');
    if (kind === 'vtt') download(`${name}.vtt`, toVtt(cues), 'text/vtt');
    if (kind === 'txt') download(`${name}.txt`, toTxt(cues), 'text/plain');
  };

  const renderVideo = async () => {
    if (!file) return;
    setBusy('rendering');
    setProblem('');
    setNotice('');
    try {
      await captionsApi.render(file, { cues, look, karaoke: karaokeOn }, baseName(file));
      setNotice('Captioned video downloaded.');
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Could not render the captioned video.');
    } finally {
      setBusy('');
    }
  };

  const copyTranscript = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
    } catch {
      setProblem('Could not copy to the clipboard. Use the TXT export instead.');
    }
  };

  const saveStyle = async (event: FormEvent) => {
    event.preventDefault();
    const name = styleName.trim();
    if (!name) return;
    setBusy('saving');
    setProblem('');
    try {
      const style = await captionsApi.saveStyle(name, look);
      setSaved((prev) => [style, ...prev]);
      setStyleName('');
      setNotice(`Saved "${style.name}" as a brand style.`);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Could not save this style.');
    } finally {
      setBusy('');
    }
  };

  const removeStyle = async (style: SavedCaptionStyle) => {
    setProblem('');
    try {
      await captionsApi.deleteStyle(style.id);
      setSaved((prev) => prev.filter((item) => item.id !== style.id));
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Could not delete this style.');
    }
  };

  const applyStyle = (style: SavedCaptionStyle) => {
    setLook(style.look);
    setNotice(`Applied "${style.name}".`);
  };

  const sizeScale = CAPTION_SIZES.find((s) => s.id === look.size)?.scale ?? 1;
  const overlayVars = {
    '--cap-scale': sizeScale,
    '--cap-accent': look.accent,
    '--cap-highlight': look.highlight,
    '--cap-ink': inkOn(look.accent),
  } as CSSProperties;

  return (
    <div>
      <PageHead>
        <div>
          <h1>Captions</h1>
          <p>Upload a video and get its speech as timed captions. Edit, translate, style and export them.</p>
        </div>
        <Badge $tone="teal">New</Badge>
      </PageHead>

      {phase === 'pick' && (
        <Card>
          <Drop
            $over={over}
            onDragOver={(e: DragEvent) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={onDrop}
          >
            <input type="file" accept={ACCEPT} onChange={onInput} />
            <span className="ic">
              <Upload size={24} />
            </span>
            <b>Drop a video here</b>
            <small>MP4, MOV or WebM · up to 20 minutes · or click to browse</small>
          </Drop>
          {problem && <Problem role="alert">{problem}</Problem>}
        </Card>
      )}

      {(phase === 'ready' || phase === 'working') && file && src && (
        <Card>
          <FileRow>
            <div className="meta">
              <div className="name">{file.name}</div>
              <div className="facts">
                <span>{formatBytes(file.size)}</span>
              </div>
            </div>
            <div className="actions">
              <Button $variant="secondary" $size="sm" onClick={reset} disabled={phase === 'working'}>
                <RotateCcw size={15} /> Choose another
              </Button>
              <Button $variant="primary" $size="sm" onClick={() => void extract()} disabled={phase === 'working'}>
                {phase === 'working' ? (
                  <>
                    <Loader2 size={15} className="spin" /> Extracting…
                  </>
                ) : (
                  <>
                    <Film size={15} /> Extract captions
                  </>
                )}
              </Button>
            </div>
          </FileRow>

          <Stage style={{ marginTop: 18 }}>
            <video src={src} controls preload="metadata" />
          </Stage>

          {phase === 'working' && (
            <Working>
              <Loader2 size={18} className="spin" />
              Listening to the speech and timing each word. This can take a minute for longer videos.
            </Working>
          )}
          {problem && <Problem role="alert">{problem}</Problem>}
        </Card>
      )}

      {phase === 'done' && file && src && (
        <Setup>
          <Stack>
            <Card>
              <Label style={{ marginTop: 0 }}>Live preview</Label>
              <Stage>
                <video
                  ref={player}
                  src={src}
                  controls
                  preload="metadata"
                  onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                />
                <Overlay $position={look.position} style={overlayVars}>
                  {onScreen && (
                    <CaptionText key={active} $preset={look.preset}>
                      {karaokeOn && onScreen.words?.length
                        ? onScreen.words.map((w, i, all) => (
                            <Fragment key={`${w.start}-${i}`}>
                              <Word $sung={time >= w.start}>{w.word}</Word>
                              {i < all.length - 1 ? ' ' : null}
                            </Fragment>
                          ))
                        : onScreen.text}
                    </CaptionText>
                  )}
                </Overlay>
              </Stage>
            </Card>

            <Card>
              <Label style={{ marginTop: 0 }}>Caption style</Label>
              <Presets>
                {CAPTION_PRESETS.map((p) => (
                  <PresetButton
                    key={p.id}
                    type="button"
                    $active={p.id === look.preset}
                    onClick={() => setLook((prev) => lookWithPreset(prev, p.id))}
                  >
                    <span className="sample" style={{ fontFamily: p.family }}>
                      Aa Sample
                    </span>
                    <b>{p.name}</b>
                    <small>{p.hint}</small>
                  </PresetButton>
                ))}
              </Presets>

              <Label>Position</Label>
              <ChipRow>
                {CAPTION_POSITIONS.map((p) => (
                  <Chip
                    key={p.id}
                    type="button"
                    $active={p.id === look.position}
                    onClick={() => setLook((prev) => ({ ...prev, position: p.id as CaptionPosition }))}
                  >
                    {p.label}
                  </Chip>
                ))}
              </ChipRow>

              <Label>Size</Label>
              <ChipRow>
                {CAPTION_SIZES.map((s) => (
                  <Chip
                    key={s.id}
                    type="button"
                    $active={s.id === look.size}
                    onClick={() => setLook((prev) => ({ ...prev, size: s.id as CaptionSize }))}
                  >
                    {s.label}
                  </Chip>
                ))}
              </ChipRow>

              <Label>Colours</Label>
              <ChipRow>
                <ColourRow>
                  <input
                    type="color"
                    value={look.accent}
                    onChange={(e) => setLook((prev) => ({ ...prev, accent: e.target.value }))}
                  />
                  Main colour
                </ColourRow>
                <ColourRow>
                  <input
                    type="color"
                    value={look.highlight}
                    onChange={(e) => setLook((prev) => ({ ...prev, highlight: e.target.value }))}
                  />
                  Highlight colour
                </ColourRow>
              </ChipRow>

              <Label>Karaoke</Label>
              <Toggle aria-disabled={!hasWords}>
                <input
                  type="checkbox"
                  checked={karaokeOn}
                  disabled={!hasWords}
                  onChange={(e) => setKaraoke(e.target.checked)}
                />
                Highlight each word as it is spoken
              </Toggle>
              {!hasWords && (
                <small style={{ display: 'block', marginTop: 6, color: '#7a8c97' }}>
                  Karaoke needs word timings. It is off for translated lines and for lines you have edited.
                </small>
              )}

              <Label>Brand styles</Label>
              {saved.length ? (
                <SavedRow>
                  {saved.map((style) => (
                    <span key={style.id} className="saved">
                      <button type="button" onClick={() => applyStyle(style)} style={{ padding: 0, color: 'inherit', fontSize: 'inherit' }}>
                        {style.name}
                      </button>
                      <button type="button" aria-label={`Delete ${style.name}`} onClick={() => void removeStyle(style)}>
                        ×
                      </button>
                    </span>
                  ))}
                </SavedRow>
              ) : (
                <small style={{ color: '#7a8c97' }}>No saved styles yet. Save the look you like below.</small>
              )}
              <SaveStyle onSubmit={(e) => void saveStyle(e)}>
                <input
                  value={styleName}
                  onChange={(e) => setStyleName(e.target.value)}
                  placeholder="Name this look, e.g. Brand A"
                  maxLength={60}
                  aria-label="Style name"
                />
                <Button $variant="soft" $size="sm" type="submit" disabled={!styleName.trim() || busy === 'saving'}>
                  {busy === 'saving' ? <Loader2 size={15} className="spin" /> : null} Save style
                </Button>
              </SaveStyle>
            </Card>

            <Card>
              <ListHead>
                <b>Export</b>
              </ListHead>
              <Exports style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
                <Button $variant="primary" $size="sm" onClick={() => void renderVideo()} disabled={!cues.length || busy === 'rendering'}>
                  {busy === 'rendering' ? (
                    <>
                      <Loader2 size={15} className="spin" /> Rendering…
                    </>
                  ) : (
                    <>
                      <Clapperboard size={15} /> Download MP4 with captions
                    </>
                  )}
                </Button>
                <Button $variant="secondary" $size="sm" onClick={() => exportAs('srt')} disabled={!cues.length}>
                  <Download size={15} /> SRT
                </Button>
                <Button $variant="secondary" $size="sm" onClick={() => exportAs('vtt')} disabled={!cues.length}>
                  <Download size={15} /> VTT
                </Button>
                <Button $variant="secondary" $size="sm" onClick={() => exportAs('txt')} disabled={!cues.length}>
                  <Download size={15} /> TXT
                </Button>
                <Button $variant="soft" $size="sm" onClick={() => void copyTranscript()} disabled={!transcript}>
                  {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy transcript'}
                </Button>
                <Button $variant="ghost" $size="sm" onClick={reset}>
                  <RotateCcw size={15} /> New video
                </Button>
              </Exports>
              {busy === 'rendering' && (
                <Working>
                  <Loader2 size={18} className="spin" />
                  Burning the captions into your video. Longer videos take a few minutes.
                </Working>
              )}
              {notice && <Notice role="status">{notice}</Notice>}
              {problem && <Problem role="alert">{problem}</Problem>}
            </Card>
          </Stack>

          <Card>
            <ListHead>
              <b>Timed lines</b>
              <small>
                {cues.length} line{cues.length === 1 ? '' : 's'}
                {translatedTo ? ` · ${translatedTo}` : ''}
              </small>
            </ListHead>

            <TranslateBar>
              <Languages size={16} />
              <label htmlFor="caption-language">Translate to</label>
              <select
                id="caption-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as CaptionLanguage)}
              >
                {CAPTION_LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <Button $variant="primary" $size="sm" onClick={() => void translate()} disabled={!cues.length || busy === 'translating'}>
                {busy === 'translating' ? <Loader2 size={15} className="spin" /> : null} Translate
              </Button>
              {translatedTo && (
                <Button $variant="ghost" $size="sm" onClick={restoreOriginal}>
                  <Trash2 size={14} /> Back to original
                </Button>
              )}
            </TranslateBar>

            {cues.length ? (
              <CueList>
                {cues.map((cue, i) => (
                  <CueRow
                    key={`${cue.start}-${i}`}
                    ref={i === active ? activeRow : undefined}
                    $active={i === active}
                  >
                    <span className="time" onClick={() => seek(cue.start)} role="button" tabIndex={0}>
                      {clock(cue.start)}
                    </span>
                    <textarea
                      value={cue.text}
                      onChange={(e) => editLine(i, e.target.value)}
                      aria-label={`Caption line ${i + 1}`}
                      rows={1}
                    />
                  </CueRow>
                ))}
              </CueList>
            ) : (
              <Empty>No speech was detected in this video, so there are no captions to show.</Empty>
            )}
          </Card>
        </Setup>
      )}
    </div>
  );
}
