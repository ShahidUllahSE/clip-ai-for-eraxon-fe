import {
  useCallback,
  useEffect,
  useState,
  useRef,
  type DragEvent,
  type FormEvent,
} from "react";
import { useNavigate, Link } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import { Button, ErrorText, HelpText } from "@/components/ui";
import { useAppSettings } from "@/context/AppSettingsContext";
import { useAuth } from "@/context/AuthContext";
import { useProjects } from "@/context/ProjectsContext";
import { ROUTES } from "@/constants";
import {
  DEFAULT_PROJECT_OPTIONS,
  type EditingModeId,
  type ProjectOptions,
  type RandomPoolEffect,
  type UploadProgress,
} from "@/types/app";
import { formatBytes, formatDuration, validateVideoFile } from "@/utils/video";
import { ShotstackEditor } from "@/components/VideoEditor/ShotstackEditor";

const fade = keyframes`
  from { opacity: 0; transform: translateY(0.3rem); }
  to { opacity: 1; transform: translateY(0); }
`;

const Page = styled.div`
  animation: ${fade} 0.35s ease both;
  max-width: 70rem;
  width: 100%;
  min-width: 0;
  overflow-x: hidden;
`;

const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 0.65rem 1rem;
  margin-bottom: 0.9rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const TitleBlock = styled.div`
  min-width: 0;
`;

const Eyebrow = styled.p`
  margin: 0 0 0.2rem;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.primary};
`;

const Title = styled.h1`
  margin: 0;
  font-size: clamp(1.25rem, 2.4vw, 1.6rem);
  letter-spacing: -0.03em;
  line-height: 1.2;
`;

const Lead = styled.p`
  margin: 0.3rem 0 0;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.8125rem;
  max-width: 34rem;
  line-height: 1.4;
`;

const Layout = styled.form`
  display: grid;
  gap: 0.85rem;
  width: 100%;
  min-width: 0;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: minmax(0, 1.15fr) minmax(17rem, 0.85fr);
    align-items: start;
  }

  > * {
    min-width: 0;
  }
`;

const Panel = styled.section`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 1rem;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  overflow: hidden;
  min-width: 0;
  max-width: 100%;
`;

const PanelHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.65rem 0.85rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.elevated};
`;

const PanelTitle = styled.h2`
  margin: 0;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Step = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.35rem;
  height: 1.35rem;
  padding: 0 0.35rem;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.primarySoft};
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.68rem;
  font-weight: 750;
`;

const PanelBody = styled.div`
  padding: 0.85rem;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
`;

const Stack = styled.div`
  display: grid;
  gap: 0.85rem;
  min-width: 0;
  max-width: 100%;
`;

const EditorShell = styled.div`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
`;

const Dropzone = styled.div<{ $active: boolean; $hasFile: boolean }>`
  display: grid;
  place-items: center;
  min-height: 7.5rem;
  padding: 1rem;
  border-radius: 0.85rem;
  border: 1.5px dashed
    ${({ theme, $active, $hasFile }) =>
      $active || $hasFile ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active, $hasFile }) =>
    $active || $hasFile
      ? theme.colors.primarySoft
      : `linear-gradient(180deg, ${theme.colors.elevated}, ${theme.colors.surface})`};
  text-align: center;
  cursor: pointer;
  transition:
    border-color 150ms ease,
    background 150ms ease,
    transform 150ms ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primaryMuted};
    transform: translateY(-1px);
  }
`;

const DropIcon = styled.div`
  width: 2.35rem;
  height: 2.35rem;
  margin: 0 auto 0.55rem;
  border-radius: 0.7rem;
  display: grid;
  place-items: center;
  background: linear-gradient(145deg, #5fd4cf, #0f8b8d);
  color: #fff;
  font-size: 1.1rem;
  font-weight: 700;
  box-shadow: 0 8px 18px rgba(15, 139, 141, 0.28);
`;

const DropTitle = styled.p`
  margin: 0;
  font-size: 0.9rem;
  font-weight: 650;
  color: ${({ theme }) => theme.colors.ink};
`;

const DropMeta = styled.p`
  margin: 0.25rem 0 0;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.35;
`;

const ClipList = styled.ul`
  list-style: none;
  margin: 0.65rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.35rem;
`;

const ClipRow = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.45rem 0.55rem;
  border-radius: 0.6rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.elevated};
  font-size: 0.75rem;
`;

const ClipName = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
`;

const ClipMeta = styled.span`
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const RemoveClip = styled.button`
  flex-shrink: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  cursor: pointer;
  font-size: 0.72rem;
  font-weight: 700;

  &:hover {
    color: ${({ theme }) => theme.colors.ink};
  }
`;

const SubtitleNote = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.inkSoft};

  span {
    flex: none;
    padding: 1px 6px;
    border-radius: 5px;
    font-size: 11px;
    font-weight: 700;
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primaryDeep};
  }
`

const HiddenInput = styled.input`
  display: none;
`;

const ModeGrid = styled.div`
  display: grid;
  gap: 0.45rem;
`;

const ModeOption = styled.label<{ $active: boolean }>`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.55rem 0.7rem;
  align-items: start;
  padding: 0.65rem 0.7rem;
  border-radius: 0.75rem;
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primarySoft : theme.colors.surface};
  cursor: pointer;
  transition:
    border-color 150ms ease,
    background 150ms ease;

  input {
    margin-top: 0.15rem;
    accent-color: ${({ theme }) => theme.colors.primary};
  }

  strong {
    display: block;
    font-size: 0.84rem;
  }
`;

const ModeText = styled.span`
  grid-column: 2;
  font-size: 0.72rem;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.35;
`;

const Field = styled.label`
  display: grid;
  gap: 0.28rem;
  margin-bottom: 0.55rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Control = styled.input`
  padding: 0.55rem 0.7rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.6rem;
  background: ${({ theme }) => theme.colors.elevated};
  color: ${({ theme }) => theme.colors.ink};
  font: inherit;
  font-size: 0.84rem;
  font-weight: 500;
  text-transform: none;
  letter-spacing: 0;

  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.primaryMuted};
    border-color: ${({ theme }) => theme.colors.primary};
    background: #fff;
  }
`;

const Select = styled.select`
  padding: 0.55rem 0.7rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.6rem;
  background: ${({ theme }) => theme.colors.elevated};
  color: ${({ theme }) => theme.colors.ink};
  font: inherit;
  font-size: 0.84rem;
  font-weight: 500;
  text-transform: none;
  letter-spacing: 0;

  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.primaryMuted};
    border-color: ${({ theme }) => theme.colors.primary};
    background: #fff;
  }

  &:disabled {
    opacity: 0.55;
  }
`;

const FieldGrid = styled.div`
  display: grid;
  gap: 0.15rem 0.55rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: 1fr 1fr;
  }
`;

const SectionLabel = styled.p`
  margin: 0.65rem 0 0.4rem;
  padding-top: 0.55rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.65rem;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.primary};
`;

const SetupList = styled.div`
  display: grid;
  gap: 0.4rem;
  margin: 0 0 0.85rem;
`;

const SetupChip = styled.button<{ $active?: boolean }>`
  display: grid;
  gap: 0.15rem;
  width: 100%;
  text-align: left;
  padding: 0.55rem 0.7rem;
  border-radius: 0.65rem;
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primarySoft : theme.colors.elevated};
  cursor: pointer;
  color: ${({ theme }) => theme.colors.ink};

  strong {
    font-size: 0.8rem;
    font-weight: 700;
  }

  span {
    font-size: 0.72rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.primaryMuted};
  }
`;

const ToggleGrid = styled.div`
  display: grid;
  gap: 0.35rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Toggle = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.5rem 0.6rem;
  border-radius: 0.65rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.elevated};
  font-size: 0.75rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
  cursor: pointer;

  input {
    accent-color: ${({ theme }) => theme.colors.primary};
  }
`;

const ZoomGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.4rem;
`;

const ZoomChip = styled.button<{ $active: boolean }>`
  display: grid;
  gap: 0.1rem;
  padding: 0.5rem 0.55rem;
  border-radius: 0.65rem;
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primarySoft : theme.colors.elevated};
  color: ${({ theme }) => theme.colors.ink};
  text-align: left;
  cursor: pointer;
  font: inherit;

  strong {
    font-size: 0.78rem;
  }

  span {
    font-size: 0.68rem;
    color: ${({ theme }) => theme.colors.textMuted};
    line-height: 1.3;
  }
`;

const Footer = styled.div`
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: grid;
  gap: 0.55rem;
`;

const Progress = styled.div`
  height: 0.35rem;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.elevated};
  overflow: hidden;
`;

const ProgressBar = styled.div<{ $value: number }>`
  height: 100%;
  width: ${({ $value }) => `${$value}%`};
  background: linear-gradient(90deg, #5fd4cf, #0f8b8d);
  transition: width 0.2s ease;
`;

const UploadStats = styled.p`
  margin: 0.35rem 0 0;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.7rem;
  line-height: 1.35;
`;

function formatRemaining(seconds: number | null) {
  if (seconds == null || !Number.isFinite(seconds)) return "calculating…";
  if (seconds < 60) return `${Math.max(1, Math.ceil(seconds))}s`;
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.ceil(seconds % 60);
  return `${minutes}m ${remainder}s`;
}

const MODES: {
  id: EditingModeId;
  name: string;
  text: string;
  live: boolean;
}[] = [
  {
    id: "talking-head",
    name: "Talking-head",
    text: "Silence removal + jump cuts for speech.",
    live: true,
  },
  {
    id: "rapid-cut",
    name: "Rapid-cut",
    text: "Faster pacing — keep energy peaks, drop slow bits.",
    live: true,
  },
  {
    id: "asmr",
    name: "ASMR & unboxing",
    text: "Keep product sounds, trim empty waits.",
    live: true,
  },
  {
    id: "ai-combine",
    name: "AI Combine",
    text: "Gemini finds beautiful moments in both clips and blends them.",
    live: true,
  },
];

const BATCH_MAX = 10;

const ZOOM_EFFECTS: {
  id: ProjectOptions["zoomEffect"];
  name: string;
  text: string;
}[] = [
  { id: "none", name: "None", text: "No extra zoom" },
  { id: "zoom-in", name: "Zoom in", text: "Push in on each moment" },
  { id: "zoom-out", name: "Zoom out", text: "Pull back on each moment" },
  { id: "punch", name: "Punch zoom", text: "Snap zoom on every cut" },
  { id: "ken-burns", name: "Ken Burns", text: "Slow drift zoom" },
  {
    id: "random",
    name: "Randomize",
    text: "Mix punch, zoom in/out, Ken Burns",
  },
];

/** Effects the client can tick for the Randomize mix. */
const RANDOM_POOL_CHOICES: { id: RandomPoolEffect; name: string }[] = [
  { id: "none", name: "No effect" },
  { id: "punch", name: "Punch zoom" },
  { id: "zoom-in", name: "Zoom in" },
  { id: "zoom-out", name: "Zoom out" },
  { id: "ken-burns", name: "Ken Burns" },
  { id: "fade", name: "Fade" },
  { id: "slide-left", name: "Slide ←" },
  { id: "slide-right", name: "Slide →" },
  { id: "blur", name: "Blur" },
  { id: "flash", name: "Flash" },
  { id: "shake", name: "Shake" },
  { id: "bounce", name: "Bounce zoom" },
];

type QueuedClip = { file: File; durationSeconds: number };

type SavedStudioPrefs = {
  mode?: EditingModeId;
  joinIntoOne?: boolean;
  options?: Partial<ProjectOptions>;
};

type EditSetup = {
  id: string;
  savedAt: string;
  label: string;
  mode: EditingModeId;
  joinIntoOne: boolean;
  options: ProjectOptions;
};

const STUDIO_PREFS_KEY = "clipai_studio_prefs_v1";
const EDIT_SETUPS_KEY = "clipai_edit_setups_v1";
const MAX_EDIT_SETUPS = 5;

function prefsStorageKey(userId?: string) {
  return `${STUDIO_PREFS_KEY}:${userId || "guest"}`;
}

function setupsStorageKey(userId?: string) {
  return `${EDIT_SETUPS_KEY}:${userId || "guest"}`;
}

function loadStudioPrefs(userId?: string): SavedStudioPrefs {
  try {
    const raw = localStorage.getItem(prefsStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SavedStudioPrefs;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveStudioPrefs(userId: string | undefined, prefs: SavedStudioPrefs) {
  try {
    const { timelineJson: _ignored, ...options } = prefs.options ?? {};
    localStorage.setItem(
      prefsStorageKey(userId),
      JSON.stringify({
        mode: prefs.mode,
        joinIntoOne: prefs.joinIntoOne,
        options,
      }),
    );
  } catch {
    /* ignore quota / private mode */
  }
}

function stripTimeline(options: ProjectOptions | Partial<ProjectOptions>) {
  const { timelineJson: _ignored, ...rest } = options;
  return rest;
}

/** Editor "Randomize on all" lives on timelineJson — batch strips that JSON. */
function timelineWantsRandomize(timelineJson: unknown): boolean {
  if (!timelineJson || typeof timelineJson !== "object") return false;
  const json = timelineJson as {
    timeline?: { randomizeClipEffects?: boolean; clipEffects?: unknown };
    output?: { randomizeClipEffects?: boolean; clipEffects?: unknown };
  };
  if (json.timeline?.randomizeClipEffects || json.output?.randomizeClipEffects) {
    return true;
  }
  const listed = json.timeline?.clipEffects ?? json.output?.clipEffects;
  if (!Array.isArray(listed) || listed.length < 2) return false;
  const unique = new Set(listed.filter((item) => typeof item === "string"));
  return unique.size > 1;
}

/** Editor counter that bumps on every user transition pick (0 = none yet). */
function timelinePick(timelineJson: unknown): number {
  if (!timelineJson || typeof timelineJson !== "object") return 0;
  const pick = (timelineJson as { timeline?: { transitionPick?: unknown } })
    .timeline?.transitionPick;
  return typeof pick === "number" ? pick : 0;
}

/**
 * Zoom the editor's transition pick asks for: "random" for Randomize/mixed,
 * the per-clip or single transition otherwise. Non-zoom transitions (fade,
 * slide, blur, flash) map to "none" so the export uses the editor's effect.
 */
function timelineZoomChoice(
  timelineJson: unknown,
): ProjectOptions["zoomEffect"] | null {
  if (!timelineJson || typeof timelineJson !== "object") return null;
  if (timelineWantsRandomize(timelineJson)) return "random";
  const json = timelineJson as {
    timeline?: {
      applyClipEffects?: boolean;
      clipEffects?: unknown;
      transition?: { type?: unknown } | null;
    };
  };
  const listed = json.timeline?.clipEffects;
  const picked =
    json.timeline?.applyClipEffects && Array.isArray(listed)
      ? listed[0]
      : json.timeline?.transition?.type;
  const match = ZOOM_EFFECTS.find((item) => item.id === picked);
  return match ? match.id : "none";
}

function mergeSavedOptions(saved?: Partial<ProjectOptions>): ProjectOptions {
  if (!saved) return { ...DEFAULT_PROJECT_OPTIONS };
  return {
    ...DEFAULT_PROJECT_OPTIONS,
    ...stripTimeline(saved),
    timelineJson: undefined,
  };
}

function setupSignature(
  mode: EditingModeId,
  joinIntoOne: boolean,
  options: ProjectOptions,
) {
  return JSON.stringify({
    mode,
    joinIntoOne,
    options: stripTimeline(options),
  });
}

function setupLabel(mode: EditingModeId, options: ProjectOptions) {
  const modeName = MODES.find((item) => item.id === mode)?.name ?? mode;
  const zoom =
    ZOOM_EFFECTS.find((item) => item.id === options.zoomEffect)?.name ?? "None";
  const bits = [
    modeName,
    options.aspectRatio,
    zoom,
    options.captions ? "Captions" : null,
    options.keyframing ? "Keyframing" : null,
  ].filter(Boolean);
  return bits.join(" · ");
}

function loadEditSetups(userId?: string): EditSetup[] {
  try {
    const raw = localStorage.getItem(setupsStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as EditSetup[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          item.options,
      )
      .slice(0, MAX_EDIT_SETUPS)
      .map((item) => ({
        ...item,
        options: mergeSavedOptions(item.options),
        joinIntoOne: Boolean(item.joinIntoOne),
        mode:
          item.mode === "talking-head" ||
          item.mode === "rapid-cut" ||
          item.mode === "asmr" ||
          item.mode === "ai-combine"
            ? item.mode
            : "talking-head",
      }));
  } catch {
    return [];
  }
}

function pushEditSetup(
  userId: string | undefined,
  input: {
    mode: EditingModeId;
    joinIntoOne: boolean;
    options: ProjectOptions;
  },
): EditSetup[] {
  const nextSetup: EditSetup = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    savedAt: new Date().toISOString(),
    label: setupLabel(input.mode, input.options),
    mode: input.mode,
    joinIntoOne: input.joinIntoOne,
    options: mergeSavedOptions(input.options),
  };
  const sig = setupSignature(
    nextSetup.mode,
    nextSetup.joinIntoOne,
    nextSetup.options,
  );
  const previous = loadEditSetups(userId).filter(
    (item) =>
      setupSignature(item.mode, item.joinIntoOne, item.options) !== sig,
  );
  const next = [nextSetup, ...previous].slice(0, MAX_EDIT_SETUPS);
  try {
    localStorage.setItem(setupsStorageKey(userId), JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

function clipKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

export function NewProjectPage() {
  const settings = useAppSettings();
  const availableModes = MODES.filter(
    (item) => item.id !== "ai-combine" || settings.featureFlags.aiCombine,
  );
  const availableZoomEffects = ZOOM_EFFECTS.filter(
    (item) => item.id !== "random" || settings.featureFlags.randomZoom,
  );
  const navigate = useNavigate();
  const { user } = useAuth();
  const { create, process } = useProjects();
  const savedPrefs = loadStudioPrefs(user?.id);
  const [clips, setClips] = useState<QueuedClip[]>([]);
  const [fileB, setFileB] = useState<File | null>(null);
  const [durationB, setDurationB] = useState(0);
  const [drag, setDrag] = useState(false);
  const [dragB, setDragB] = useState(false);
  const [mode, setMode] = useState<EditingModeId>(
    savedPrefs.mode === "talking-head" ||
      savedPrefs.mode === "rapid-cut" ||
      savedPrefs.mode === "asmr" ||
      savedPrefs.mode === "ai-combine"
      ? savedPrefs.mode
      : "talking-head",
  );
  const [options, setOptions] = useState<ProjectOptions>(() =>
    mergeSavedOptions(savedPrefs.options),
  );
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStats, setUploadStats] = useState<UploadProgress | null>(null);
  const [batchIndex, setBatchIndex] = useState(0);
  // Always default off — sticky "join" made batch look broken (one export instead of N).
  const [joinIntoOne, setJoinIntoOne] = useState(false);
  const [editSetups, setEditSetups] = useState<EditSetup[]>(() =>
    loadEditSetups(user?.id),
  );
  const [activeSetupId, setActiveSetupId] = useState<string | null>(null);
  const editorRef = useRef<any>(null);
  const file = clips[0]?.file ?? null;
  const duration = clips[0]?.durationSeconds ?? 0;
  const isCombine = mode === "ai-combine";
  const canJoin = !isCombine && clips.length > 1;
  const joinClips = canJoin && joinIntoOne;
  const isBatch = canJoin && !joinIntoOne;

  useEffect(() => {
    saveStudioPrefs(user?.id, { mode, joinIntoOne, options });
  }, [user?.id, mode, joinIntoOne, options]);

  useEffect(() => {
    setEditSetups(loadEditSetups(user?.id));
  }, [user?.id]);

  const patchOptions = useCallback(
    <K extends keyof ProjectOptions>(key: K, value: ProjectOptions[K]) => {
      setActiveSetupId(null);
      setOptions((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const applyEditSetup = useCallback((setup: EditSetup) => {
    setMode(setup.mode);
    setJoinIntoOne(Boolean(setup.joinIntoOne));
    setOptions(mergeSavedOptions(setup.options));
    setActiveSetupId(setup.id);
    setError("");
  }, []);

  const applySavedCut = useCallback(async () => {
    try {
      const savedFile = await editorRef.current?.saveTrimmedClip();
      if (!savedFile) {
        setError("Could not cut and save the selected clip.");
        return;
      }

      setClips([
        {
          file: savedFile,
          durationSeconds: Math.max(1, Math.ceil((savedFile as any).duration || 5)),
        },
      ]);
      setError("");
      setTitle((prev) => prev || savedFile.name.replace(/\.[^.]+$/, ""));
      patchOptions("timelineJson", {
        source: "cut-saved",
        fileName: savedFile.name,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save cut video.",
      );
    }
  }, [patchOptions]);

  const addClips = useCallback(
    async (incoming: File[], replace = false) => {
      setError("");
      setUploadProgress(0);
      setUploadStats(null);
      if (!incoming.length) {
        if (replace) setClips([]);
        return;
      }

      const existingKeys = replace
        ? new Set<string>()
        : new Set(clips.map((c) => clipKey(c.file)));
      const next: QueuedClip[] = replace ? [] : [...clips];
      const errors: string[] = [];

      for (const candidate of incoming) {
        if (next.length >= BATCH_MAX) {
          errors.push(`You can load up to ${BATCH_MAX} videos in one batch.`);
          break;
        }
        const key = clipKey(candidate);
        if (existingKeys.has(key)) continue;
        const result = await validateVideoFile(candidate);
        if (!result.ok) {
          errors.push(`${candidate.name}: ${result.error}`);
          continue;
        }
        existingKeys.add(key);
        next.push({ file: candidate, durationSeconds: result.durationSeconds });
      }

      setClips(next);
      if (!title && next[0]) {
        setTitle(next[0].file.name.replace(/\.[^.]+$/, ""));
      }
      if (errors.length) setError(errors[0]);
    },
    [clips, title],
  );

  const onFile = useCallback(
    async (next: File | null) => {
      if (!next) {
        setClips([]);
        return;
      }
      await addClips([next], true);
    },
    [addClips],
  );

  const onFileB = useCallback(async (next: File | null) => {
    setError("");
    setUploadProgress(0);
    setUploadStats(null);
    setFileB(null);
    setDurationB(0);
    if (!next) return;
    const result = await validateVideoFile(next);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setFileB(next);
    setDurationB(result.durationSeconds);
  }, []);

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDrag(false);
    const incoming = Array.from(event.dataTransfer.files ?? []).filter(Boolean);
    if (isCombine) {
      if (incoming[0]) void onFile(incoming[0]);
      return;
    }
    if (incoming.length) void addClips(incoming);
  };

  const onDropB = (event: DragEvent) => {
    event.preventDefault();
    setDragB(false);
    const next = event.dataTransfer.files?.[0];
    if (next) void onFileB(next);
  };

  // Last editor transition pick seen. zoomEffect follows the editor only on a
  // new pick, so a later Options chip click still wins (latest pick).
  const editorPickRef = useRef(0);
  /** Returns a pure updater for zoomEffect; records the editor pick in the ref. */
  const takeEditorZoom = (json: unknown) => {
    const pick = timelinePick(json);
    const isNewPick = pick > 0 && pick !== editorPickRef.current;
    editorPickRef.current = pick;
    const choice = isNewPick ? timelineZoomChoice(json) : null;
    return (current: ProjectOptions["zoomEffect"]): ProjectOptions["zoomEffect"] =>
      choice ?? current;
  };

  const toggleRandomPool = (effect: RandomPoolEffect) => {
    const current = options.randomPool;
    const next = current.includes(effect)
      ? current.filter((item) => item !== effect)
      : RANDOM_POOL_CHOICES.map((item) => item.id).filter(
          (id) => id === effect || current.includes(id),
        );
    // Randomize needs at least 2 effects to mix.
    if (next.length < 2) return;
    patchOptions("randomPool", next);
  };

  const handleTimelineChange = useCallback(
    (json: unknown) => {
      // Keep Options chip in sync — batch strips timelineJson and only zoomEffect survives.
      setActiveSetupId(null);
      const nextZoom = takeEditorZoom(json);
      setOptions((prev) => ({
        ...prev,
        timelineJson: json as ProjectOptions["timelineJson"],
        zoomEffect: nextZoom(prev.zoomEffect),
      }));
    },
    [],
  );

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) {
      setError("Choose a video file to upload.");
      return;
    }
    if (isCombine && !fileB) {
      setError("AI Combine needs a second video.");
      return;
    }

    const queue = isCombine ? clips.slice(0, 1) : clips;
    if (user?.billingStatus !== "active") {
      setError(
        "Confirm a plan on the subscription page first. No payment is required yet.",
      );
      return;
    }
    const remaining = user?.remainingEdits ?? 0;
    const creditsNeeded = joinClips ? 1 : queue.length;
    if (user?.planId !== "unlimited" && creditsNeeded > remaining) {
      setError(
        `This job needs ${creditsNeeded} edit credit${creditsNeeded === 1 ? "" : "s"}. You have ${remaining} remaining.`,
      );
      return;
    }

    setBusy(true);
    setError("");
    setUploadProgress(0);
    setUploadStats(null);
    setBatchIndex(0);
    try {
      // Peek editor timeline even for batch — Randomize-on-all is stored there,
      // and batch clears timelineJson so we must promote it to zoomEffect.
      const editorTimeline =
        (await editorRef.current?.getTimelineJson()) ?? options.timelineJson;
      const timelineJson = isBatch ? undefined : editorTimeline;
      // Latest pick wins: editor Apply/Randomize or the Options zoom chip.
      const zoomEffect = takeEditorZoom(editorTimeline)(options.zoomEffect);
      const sharedOptions: ProjectOptions = {
        ...options,
        zoomEffect,
        timelineJson: timelineJson as ProjectOptions["timelineJson"],
      };
      const createdIds: string[] = [];
      const failures: string[] = [];

      if (joinClips) {
        const first = queue[0];
        const rest = queue.slice(1);
        const project = await create(
          {
            file: first.file,
            extraFiles: rest.map((clip) => clip.file),
            extraDurationSeconds: rest.map((clip) => clip.durationSeconds),
            durationSeconds: first.durationSeconds,
            mode,
            options: sharedOptions,
            title: title.trim() || undefined,
          },
          (progress) => {
            setUploadStats(progress);
            setUploadProgress(progress.percent);
          },
        );
        createdIds.push(project.id);
        await process(project.id);
      } else {
        for (let i = 0; i < queue.length; i++) {
          setBatchIndex(i + 1);
          const clip = queue[i];
          const clipLabel = clip.file.name.replace(/\.[^.]+$/, "");
          const clipTitle =
            queue.length === 1
              ? title.trim() || undefined
              : title.trim()
                ? `${title.trim()} · ${clipLabel}`
                : clipLabel;
          try {
            const project = await create(
              {
                file: clip.file,
                secondaryFile: isCombine ? (fileB ?? undefined) : undefined,
                durationSeconds: clip.durationSeconds,
                secondaryDurationSeconds: isCombine ? durationB : undefined,
                mode,
                options: sharedOptions,
                title: clipTitle,
              },
              (progress) => {
                const overall =
                  ((i + progress.percent / 100) / queue.length) * 100;
                setUploadStats(progress);
                setUploadProgress(overall);
              },
            );
            createdIds.push(project.id);
            // Await queue only — render continues in background for each clip.
            await process(project.id);
          } catch (err) {
            failures.push(
              `${clip.file.name}: ${
                err instanceof Error ? err.message : "failed"
              }`,
            );
          }
        }
      }

      if (!createdIds.length) {
        throw new Error(
          failures[0] || "Batch upload failed. No videos were queued.",
        );
      }

      const nextSetups = pushEditSetup(user?.id, {
        mode,
        joinIntoOne,
        options: sharedOptions,
      });
      setEditSetups(nextSetups);
      setActiveSetupId(nextSetups[0]?.id ?? null);

      setUploadProgress(100);
      if (failures.length) {
        setError(
          `Queued ${createdIds.length} of ${queue.length}. ${failures[0]}`,
        );
      }
      if (createdIds.length === 1) {
        navigate(ROUTES.project(createdIds[0]));
      } else {
        navigate(ROUTES.dashboard);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page>
      <Header>
        <TitleBlock>
          <Eyebrow>Studio</Eyebrow>
          <Title>New video project</Title>
          <Lead>
            Pick a mode, upload one clip or a batch (up to {BATCH_MAX}), tune
            options once, and submit. Batch makes one output per file. For
            talking-head, rapid-cut, and ASMR you can also join clips into one
            video. Use <strong>AI Combine</strong> for two videos.
          </Lead>
        </TitleBlock>
        <Button
          type="button"
          disabled={
            busy ||
            !file ||
            (isCombine && !fileB) ||
            user?.billingStatus !== "active"
          }
          onClick={() => {
            const form = document.getElementById(
              "new-project-form",
            ) as HTMLFormElement | null;
            form?.requestSubmit();
          }}
        >
          {busy
            ? isBatch
              ? `Uploading ${batchIndex || 1} of ${clips.length}…`
              : "Uploading…"
            : joinClips
              ? `Submit ${clips.length} clips as 1 video`
              : isBatch
                ? `Submit ${clips.length} edits`
                : "Submit edit"}
        </Button>
      </Header>

      <Layout id="new-project-form" onSubmit={(e) => void onSubmit(e)}>
        <Stack>
          <Panel>
            <PanelHead>
              <PanelTitle>Editing mode</PanelTitle>
              <Step>1</Step>
            </PanelHead>
            <PanelBody>
              <ModeGrid>
                {availableModes.map((item) => (
                  <ModeOption key={item.id} $active={mode === item.id}>
                    <input
                      type="radio"
                      name="mode"
                      checked={mode === item.id}
                      onChange={() => {
                        setActiveSetupId(null);
                        setMode(item.id);
                        if (item.id === "ai-combine") {
                          setClips((prev) => prev.slice(0, 1));
                          setJoinIntoOne(false);
                        }
                      }}
                    />
                    <div>
                      <strong>
                        {item.name}
                        {item.live ? " · live" : " · preview"}
                      </strong>
                      <ModeText>{item.text}</ModeText>
                    </div>
                  </ModeOption>
                ))}
              </ModeGrid>
              {mode === "ai-combine" && (
                <HelpText style={{ marginBottom: 0 }}>
                  AI Combine samples frames from both videos, lets Gemini pick
                  the most beautiful / important moments, then FFmpeg cuts and
                  blends them with cinematic transitions.
                </HelpText>
              )}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead>
              <PanelTitle>
                {mode === "ai-combine" ? "Video A" : "Source upload"}
              </PanelTitle>
              <Step>2</Step>
            </PanelHead>
            <PanelBody>
              <Dropzone
                $active={drag}
                $hasFile={Boolean(file)}
                onDragEnter={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragOver={(e) => e.preventDefault()}
                onDragLeave={() => setDrag(false)}
                onDrop={onDrop}
                onClick={() => document.getElementById("video-file")?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    document.getElementById("video-file")?.click();
                  }
                }}
              >
                <div>
                  <DropIcon aria-hidden>{file ? "✓" : "↑"}</DropIcon>
                  <DropTitle>
                    {isCombine
                      ? file
                        ? file.name
                        : "Drop video or browse"
                      : clips.length
                        ? `${clips.length} video${clips.length === 1 ? "" : "s"} selected`
                        : "Drop videos or browse"}
                  </DropTitle>
                  <DropMeta>
                    {isCombine
                      ? file
                        ? `${formatBytes(file.size)} · ${formatDuration(duration)}`
                        : "MP4 / MOV / WebM · max 2 GB · 20 min"
                      : clips.length
                        ? "Same settings will apply to every clip"
                        : `MP4 / MOV / WebM · max 2 GB · 20 min · up to ${BATCH_MAX} files`}
                  </DropMeta>
                </div>
              </Dropzone>
              <HiddenInput
                id="video-file"
                type="file"
                multiple={!isCombine}
                accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
                onChange={(e) => {
                  const selected = Array.from(e.target.files ?? []);
                  e.target.value = "";
                  if (!selected.length) return;
                  if (isCombine) void onFile(selected[0] ?? null);
                  else void addClips(selected);
                }}
              />
              <SubtitleNote>
                <span aria-hidden>CC</span>
                Subtitles (SRT, VTT and text) are extracted automatically when
                your upload finishes — find them on the project page.
              </SubtitleNote>
              {!isCombine && clips.length > 0 && (
                <ClipList>
                  {clips.map((clip) => (
                    <ClipRow key={clipKey(clip.file)}>
                      <ClipName title={clip.file.name}>{clip.file.name}</ClipName>
                      <ClipMeta>
                        {formatBytes(clip.file.size)} ·{" "}
                        {formatDuration(clip.durationSeconds)}
                      </ClipMeta>
                      <RemoveClip
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          setClips((prev) =>
                            prev.filter((c) => clipKey(c.file) !== clipKey(clip.file)),
                          )
                        }
                      >
                        Remove
                      </RemoveClip>
                    </ClipRow>
                  ))}
                </ClipList>
              )}
              {canJoin && (
                <>
                  <HelpText style={{ margin: "0.65rem 0 0", fontSize: "0.75rem" }}>
                    {joinClips
                      ? "Join is on — one stitched export (1 token)."
                      : `Batch mode — ${clips.length} separate exports with the same settings (${clips.length} tokens).`}
                  </HelpText>
                  <Toggle style={{ marginTop: "0.45rem" }}>
                    Join these clips into 1 video
                    <input
                      type="checkbox"
                      checked={joinIntoOne}
                      disabled={busy}
                      onChange={(e) => {
                        setActiveSetupId(null);
                        setJoinIntoOne(e.target.checked);
                      }}
                    />
                  </Toggle>
                </>
              )}
              {joinClips && (
                <HelpText style={{ margin: "0.35rem 0 0", fontSize: "0.75rem" }}>
                  Clips are stitched in list order, then edited as one file. This
                  uses 1 token. Leave this off to get a separate export for
                  each clip.
                </HelpText>
              )}
              {busy && (
                <>
                  <Progress style={{ marginTop: "0.65rem" }}>
                    <ProgressBar $value={uploadProgress} />
                  </Progress>
                  {uploadStats && (
                    <UploadStats>
                      {formatBytes(uploadStats.uploadedBytes)} /{" "}
                      {formatBytes(uploadStats.totalBytes)} ·{" "}
                      {uploadStats.percent.toFixed(1)}% ·{" "}
                      {uploadStats.bytesPerSecond > 0
                        ? `${formatBytes(uploadStats.bytesPerSecond)}/s`
                        : "measuring speed…"}{" "}
                      · {formatRemaining(uploadStats.remainingSeconds)}{" "}
                      remaining
                    </UploadStats>
                  )}
                </>
              )}
              {error && (
                <ErrorText style={{ marginTop: "0.65rem", marginBottom: 0 }}>
                  {error}
                </ErrorText>
              )}
            </PanelBody>
          </Panel>

          {mode === "ai-combine" && (
            <Panel>
              <PanelHead>
                <PanelTitle>Video B</PanelTitle>
                <Step>2b</Step>
              </PanelHead>
              <PanelBody>
                <Dropzone
                  $active={dragB}
                  $hasFile={Boolean(fileB)}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setDragB(true);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDragLeave={() => setDragB(false)}
                  onDrop={onDropB}
                  onClick={() =>
                    document.getElementById("video-file-b")?.click()
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      document.getElementById("video-file-b")?.click();
                    }
                  }}
                >
                  <div>
                    <DropIcon aria-hidden>{fileB ? "✓" : "↑"}</DropIcon>
                    <DropTitle>
                      {fileB ? fileB.name : "Drop second video or browse"}
                    </DropTitle>
                    <DropMeta>
                      {fileB
                        ? `${formatBytes(fileB.size)} · ${formatDuration(durationB)}`
                        : "Required for AI Combine"}
                    </DropMeta>
                  </div>
                </Dropzone>
                <HiddenInput
                  id="video-file-b"
                  type="file"
                  accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
                  onChange={(e) => void onFileB(e.target.files?.[0] ?? null)}
                />
              </PanelBody>
            </Panel>
          )}

          {file && !isCombine && !isBatch && (
            <Panel>
              <PanelHead>
                <PanelTitle>Edit video</PanelTitle>
                <Step>T</Step>
              </PanelHead>
              <PanelBody>
                <EditorShell>
                  <ShotstackEditor
                    ref={editorRef}
                    file={file}
                    durationSeconds={duration}
                    onTimelineChange={handleTimelineChange}
                    randomPool={options.randomPool}
                    onCaptionsChange={({
                      enabled,
                      position,
                      fontFamily,
                      fontSize,
                      color,
                    }) => {
                      patchOptions("captions", enabled);
                      patchOptions("captionPosition", position);
                      patchOptions("captionFontFamily", fontFamily);
                      patchOptions("captionFontSize", fontSize);
                      patchOptions("captionColor", color);
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      gap: "0.5rem",
                      flexWrap: "wrap",
                      marginTop: "0.85rem",
                      paddingTop: "0.85rem",
                      borderTop: "1px solid #dce7e8",
                    }}
                  >
                    <Button
                      type="button"
                      $variant="secondary"
                      onClick={async () => {
                        try {
                          const json =
                            await editorRef.current?.getTimelineJson();
                          if (json) {
                            patchOptions("timelineJson", json);
                          } else {
                            alert(
                              "Could not extract timeline JSON from the editor.",
                            );
                          }
                        } catch (e) {
                          console.error(e);
                          alert("Failed to save timeline.");
                        }
                      }}
                    >
                      Save timeline edits
                    </Button>
                    <Button type="button" onClick={() => void applySavedCut()}>
                      Cut & save clip
                    </Button>
                  </div>
                </EditorShell>
              </PanelBody>
            </Panel>
          )}
        </Stack>

        <Panel>
          <PanelHead>
            <PanelTitle>Options & polish</PanelTitle>
            <Step>3</Step>
          </PanelHead>
          <PanelBody>
            <HelpText style={{ margin: "0 0 0.75rem", fontSize: "0.75rem" }}>
              Your last settings stay loaded. After each submit we also save
              that setup — pick any of your last 5 below.
            </HelpText>
            {editSetups.length > 0 && (
              <>
                <SectionLabel style={{ marginTop: 0, paddingTop: 0, borderTop: "none" }}>
                  Your last {editSetups.length} edit setup
                  {editSetups.length === 1 ? "" : "s"}
                </SectionLabel>
                <SetupList>
                  {editSetups.map((setup, index) => (
                    <SetupChip
                      key={setup.id}
                      type="button"
                      $active={activeSetupId === setup.id}
                      disabled={busy}
                      onClick={() => applyEditSetup(setup)}
                    >
                      <strong>
                        {index === 0 ? "Latest" : `#${index + 1}`} · {setup.label}
                      </strong>
                      <span>
                        {new Date(setup.savedAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                        {" · "}
                        click to load
                      </span>
                    </SetupChip>
                  ))}
                </SetupList>
              </>
            )}
            <Field>
              Project title
              <Control
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Optional — AI can name it"
              />
            </Field>

            <SectionLabel>Zoom effects</SectionLabel>
            <HelpText style={{ margin: "0 0 0.45rem", fontSize: "0.75rem" }}>
              {isBatch
                ? "Pick one zoom for this batch. Randomize mixes the effects you tick below on each cut inside every video."
                : "Pick a zoom for the finished video. Randomize mixes the effects you tick below on each cut."}
            </HelpText>
            <ZoomGrid>
              {availableZoomEffects.map((item) => (
                <ZoomChip
                  key={item.id}
                  type="button"
                  $active={options.zoomEffect === item.id}
                  onClick={() => patchOptions("zoomEffect", item.id)}
                >
                  <strong>{item.name}</strong>
                  <span>{item.text}</span>
                </ZoomChip>
              ))}
            </ZoomGrid>
            {options.zoomEffect === "random" && (
              <>
                <SectionLabel>Randomize mix</SectionLabel>
                <SetupList>
                  {RANDOM_POOL_CHOICES.map((item) => {
                    const on = options.randomPool.includes(item.id);
                    return (
                      <SetupChip
                        key={item.id}
                        type="button"
                        $active={on}
                        aria-pressed={on}
                        onClick={() => toggleRandomPool(item.id)}
                      >
                        {on ? "✓ " : ""}
                        {item.name}
                      </SetupChip>
                    );
                  })}
                </SetupList>
                <HelpText style={{ margin: "0.35rem 0 0", fontSize: "0.75rem" }}>
                  Tick at least 2. Each cut gets one of these, shuffled so all
                  of them show up evenly.
                </HelpText>
              </>
            )}

            <SectionLabel>Edit settings</SectionLabel>
            <FieldGrid>
              <Field>
                Aspect ratio
                <Select
                  value={options.aspectRatio}
                  onChange={(e) =>
                    patchOptions(
                      "aspectRatio",
                      e.target.value as ProjectOptions["aspectRatio"],
                    )
                  }
                >
                  <option value="9:16">9:16 vertical</option>
                  <option value="1:1">1:1 square</option>
                  <option value="16:9">16:9 landscape</option>
                </Select>
              </Field>

              {(mode === "talking-head" ||
                mode === "asmr" ||
                mode === "rapid-cut") && (
                <Field>
                  Silence sensitivity
                  <Select
                    value={options.silenceSensitivity}
                    onChange={(e) =>
                      patchOptions(
                        "silenceSensitivity",
                        e.target.value as ProjectOptions["silenceSensitivity"],
                      )
                    }
                  >
                    <option value="light">Light</option>
                    <option value="medium">Medium</option>
                    <option value="aggressive">Aggressive</option>
                  </Select>
                </Field>
              )}

              {(mode === "rapid-cut" || mode === "asmr") && (
                <Field>
                  Pacing
                  <Select
                    value={options.pacing}
                    onChange={(e) =>
                      patchOptions(
                        "pacing",
                        e.target.value as ProjectOptions["pacing"],
                      )
                    }
                  >
                    <option value="normal">Normal</option>
                    <option value="fast">Fast</option>
                    <option value="very-fast">Very fast</option>
                  </Select>
                </Field>
              )}

              <Field>
                Speed ramp
                <Select
                  value={options.speedRamp}
                  onChange={(e) =>
                    patchOptions(
                      "speedRamp",
                      e.target.value as ProjectOptions["speedRamp"],
                    )
                  }
                >
                  <option value="off">Off</option>
                  <option value="light">Light</option>
                  <option value="medium">Medium</option>
                  <option value="aggressive">Aggressive</option>
                </Select>
              </Field>

              <Field>
                Zoom preset
                <Select
                  value={options.keyframePreset}
                  onChange={(e) =>
                    patchOptions(
                      "keyframePreset",
                      e.target.value as ProjectOptions["keyframePreset"],
                    )
                  }
                  disabled={!options.keyframing}
                >
                  <option value="slow-zoom-in">Slow zoom in</option>
                  <option value="slow-zoom-out">Slow zoom out</option>
                  <option value="speaker-punch-in">Speaker punch-in</option>
                  <option value="product-reveal-zoom">Product reveal</option>
                </Select>
              </Field>

              {options.captions && (
                <>
                  <Field>
                    Caption position
                    <Select
                      value={options.captionPosition}
                      onChange={(e) =>
                        patchOptions(
                          "captionPosition",
                          e.target.value as ProjectOptions["captionPosition"],
                        )
                      }
                    >
                      <option value="bottom">Bottom</option>
                      <option value="top">Top</option>
                    </Select>
                  </Field>
                  <Field>
                    Caption font
                    <Select
                      value={options.captionFontFamily}
                      onChange={(e) =>
                        patchOptions(
                          "captionFontFamily",
                          e.target.value as ProjectOptions["captionFontFamily"],
                        )
                      }
                    >
                      <option value="arial">Arial</option>
                      <option value="impact">Impact</option>
                      <option value="georgia">Georgia</option>
                      <option value="verdana">Verdana</option>
                      <option value="comic-sans">Comic Sans</option>
                      <option value="courier">Courier</option>
                      <option value="segoe">Segoe</option>
                    </Select>
                  </Field>
                  <Field>
                    Caption size
                    <Select
                      value={options.captionFontSize}
                      onChange={(e) =>
                        patchOptions(
                          "captionFontSize",
                          Number(
                            e.target.value,
                          ) as ProjectOptions["captionFontSize"],
                        )
                      }
                    >
                      <option value={18}>Small · 18</option>
                      <option value={22}>Medium · 22</option>
                      <option value={28}>Large · 28</option>
                      <option value={36}>XL · 36</option>
                      <option value={48}>Huge · 48</option>
                    </Select>
                  </Field>
                  <Field>
                    Caption color
                    <Select
                      value={options.captionColor}
                      onChange={(e) =>
                        patchOptions(
                          "captionColor",
                          e.target.value as ProjectOptions["captionColor"],
                        )
                      }
                    >
                      <option value="white">White</option>
                      <option value="yellow">Yellow</option>
                      <option value="black">Black</option>
                      <option value="cyan">Cyan</option>
                    </Select>
                  </Field>
                </>
              )}
            </FieldGrid>

            <ToggleGrid>
              {settings.featureFlags.captions && (
                <Toggle>
                  Captions
                  <input
                    type="checkbox"
                    checked={options.captions}
                    onChange={(e) => patchOptions("captions", e.target.checked)}
                  />
                </Toggle>
              )}
              <Toggle>
                Keyframing
                <input
                  type="checkbox"
                  checked={options.keyframing}
                  onChange={(e) => patchOptions("keyframing", e.target.checked)}
                />
              </Toggle>
              <Toggle>
                Keep audio
                <input
                  type="checkbox"
                  checked={options.keepAudio}
                  onChange={(e) => patchOptions("keepAudio", e.target.checked)}
                />
              </Toggle>
              <Toggle>
                Normalize audio
                <input
                  type="checkbox"
                  checked={options.audioNormalize}
                  onChange={(e) =>
                    patchOptions("audioNormalize", e.target.checked)
                  }
                />
              </Toggle>
              {settings.featureFlags.retakeRemoval && (
                <Toggle>
                  Remove mistakes
                  <input
                    type="checkbox"
                    checked={options.removeMistakes}
                    onChange={(e) =>
                      patchOptions("removeMistakes", e.target.checked)
                    }
                  />
                </Toggle>
              )}
            </ToggleGrid>
            {settings.featureFlags.retakeRemoval && options.removeMistakes && (
              <>
                <FieldGrid style={{ marginTop: "0.55rem" }}>
                  <Field>
                    Aggressiveness
                    <Select
                      value={options.removeMistakesStrength ?? "balanced"}
                      onChange={(e) =>
                        patchOptions(
                          "removeMistakesStrength",
                          e.target.value as ProjectOptions["removeMistakesStrength"],
                        )
                      }
                    >
                      <option value="light">Light — clear doubles only</option>
                      <option value="balanced">
                        Balanced — high-confidence cuts
                      </option>
                      <option value="strong">
                        Strong — also successive phrases
                      </option>
                    </Select>
                  </Field>
                </FieldGrid>
                <HelpText style={{ margin: "0.35rem 0 0", fontSize: "0.75rem" }}>
                  Drops flubs and repeated takes (keeps the later take). Light
                  is safest; Strong cuts more and may need Edit cuts cleanup.
                  Uncertain matches stay as suggestions you can cut later.
                </HelpText>
              </>
            )}

            <SectionLabel>Studio tools</SectionLabel>
            <FieldGrid>
              <Field>
                Crop
                <Select
                  value={options.cropPreset}
                  onChange={(e) =>
                    patchOptions(
                      "cropPreset",
                      e.target.value as ProjectOptions["cropPreset"],
                    )
                  }
                >
                  <option value="none">None</option>
                  <option value="center">Center</option>
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                  <option value="tight">Tight</option>
                </Select>
              </Field>
              <Field>
                Color grade
                <Select
                  value={options.colorGrade}
                  onChange={(e) =>
                    patchOptions(
                      "colorGrade",
                      e.target.value as ProjectOptions["colorGrade"],
                    )
                  }
                >
                  <option value="none">None</option>
                  <option value="clean">Clean</option>
                  <option value="warm">Warm</option>
                  <option value="cool">Cool</option>
                  <option value="vivid">Vivid</option>
                </Select>
              </Field>
            </FieldGrid>

            <ToggleGrid>
              <Toggle>
                Fade in/out
                <input
                  type="checkbox"
                  checked={options.fadeInOut}
                  onChange={(e) => patchOptions("fadeInOut", e.target.checked)}
                />
              </Toggle>
              <Toggle>
                Title card
                <input
                  type="checkbox"
                  checked={options.introTitleCard}
                  onChange={(e) =>
                    patchOptions("introTitleCard", e.target.checked)
                  }
                />
              </Toggle>
              <Toggle>
                Mirror
                <input
                  type="checkbox"
                  checked={options.mirrorHorizontal}
                  onChange={(e) =>
                    patchOptions("mirrorHorizontal", e.target.checked)
                  }
                />
              </Toggle>
            </ToggleGrid>

            <Footer>
              {user?.billingStatus !== "active" && (
                <HelpText style={{ fontSize: "0.75rem" }}>
                  Choose a plan to submit edits.{" "}
                  <Link to={ROUTES.subscription}>Open subscription</Link> — no
                  payment method needed.
                </HelpText>
              )}
              {user?.billingStatus === "active" &&
                user.planId !== "unlimited" && (
                  <HelpText style={{ fontSize: "0.75rem" }}>
                    {user.remainingEdits} tokens left on {user.planId}. Each
                    video uses one token after a successful render.
                  </HelpText>
                )}
              <HelpText style={{ fontSize: "0.75rem" }}>
                Batch uses one token per video. Join into 1 video uses one
                token for all clips. Failed jobs do not. Batch is not used for
                AI Combine.
              </HelpText>
              <Button
                type="submit"
                disabled={
                  busy ||
                  !file ||
                  (isCombine && !fileB) ||
                  user?.billingStatus !== "active"
                }
              >
                {busy
                  ? isBatch
                    ? `Uploading ${batchIndex || 1} of ${clips.length}…`
                    : "Uploading…"
                  : joinClips
                    ? `Submit ${clips.length} clips as 1 video`
                    : isBatch
                      ? `Submit ${clips.length} videos with these settings`
                      : "Submit for AI editing"}
              </Button>
            </Footer>
          </PanelBody>
        </Panel>
      </Layout>
    </Page>
  );
}
