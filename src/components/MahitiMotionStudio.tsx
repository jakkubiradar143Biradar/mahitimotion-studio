"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Download,
  Camera,
  Save,
  Mic,
  Music,
  Image as ImageIcon,
  Check,
  Loader2,
  Monitor,
  Smartphone,
  Sparkles,
  CheckCircle2,
  ListOrdered,
  Hash,
  FileText,
  Columns2,
  Quote,
  GitCommitVertical,
  Maximize2,
  LayoutGrid,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Laptop,
  Type,
  X,
  BarChart3,
  Volume2,
  AlertTriangle,
  Scale,
  CircleDot,
  Radio,
  BellRing,
  XCircle,
  TrendingUp,
  Workflow,
  UserCircle2,
  Minimize2,
} from "lucide-react";
import {
  AspectMode,
  createDefaultSlide,
  createInitialMotionProject,
  CustomTextItem,
  FONT_CHOICES,
  FreeTextAnim,
  getAspectDimensions,
  GraphType,
  MediaFrameStyle,
  MotionProject,
  MotionSlide,
  MotionTheme,
  PhotoMotion,
  PillStyle,
  SlideLayout,
  SlideWidget,
  THEME_PALETTES,
  TransitionStyle,
  WIDGET_3D_TEMPLATES,
  WIDGET_TEMPLATES,
  WidgetType,
} from "@/types/motion";
import { buildJobTemplateProject } from "@/lib/jobTemplateGenerator";
import { clearStudioDb, getMediaBlob, getStudioState, saveMediaBlob, saveStudioState } from "@/lib/mediaDb";
import { getWidgetVideo } from "@/lib/widgetRenderer";

function VideoLayerElement({
  src,
  targetTime,
  isPlaying,
  volume,
  muted,
  opacity,
  rotation,
  noBg,
}: {
  src: string;
  targetTime: number;
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  opacity: number;
  rotation: number;
  noBg?: boolean;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = getWidgetVideo(src);
    if (!el) return;
    ref.current = el;
    el.muted = muted || !isPlaying;
    el.volume = Math.max(0, Math.min(1, volume));
    if (isFinite(el.duration) && el.duration > 0) {
      const clamped = Math.max(0, targetTime % el.duration);
      if (!isPlaying) {
        if (Math.abs(el.currentTime - clamped) > 0.04) {
          el.currentTime = clamped;
        }
      } else if (Math.abs(el.currentTime - clamped) > 0.25) {
        el.currentTime = clamped;
      }
    }
    if (isPlaying) {
      if (el.paused) el.play().catch(() => {});
    } else {
      if (!el.paused) el.pause();
    }
  }, [src, targetTime, isPlaying, volume, muted]);

  useEffect(() => {
    return () => {
      const el = ref.current;
      if (el) {
        el.pause();
        el.muted = true;
      }
    };
  }, []);

  // Video frames are drawn directly on Canvas in exact SLIDE LAYERS z-order!
  void opacity;
  void rotation;
  void noBg;
  return null;
}
import WidgetsPanel from "@/components/WidgetsPanel";
import WidgetInspector from "@/components/WidgetInspector";
import BackgroundSidebar from "@/components/BackgroundSidebar";
import ProTimeline, { AudioClipItem } from "@/components/ProTimeline";
import AudioInspector, { AudioSettings } from "@/components/AudioInspector";
import { generateAutoJobSlides } from "@/lib/autoJobVideoGenerator";
import { renderMotionFrame } from "@/lib/motionRenderer";
import { playSFX, SFX_OPTIONS, SFXType } from "@/lib/sfxEngine";
import { createLicHfl5MinProject } from "@/lib/licHflPreset";
import { createMotivation10MinProject } from "@/lib/motivation10MinPreset";

const STORAGE_KEY = "mahiti_motion_project_v9";
const DRAFTS_KEY = "mahiti_motion_drafts_v2";

function loadSavedDrafts(): MotionProject[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveDraftsList(list: MotionProject[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(list.slice(0, 20)));
  } catch {
    // ignore storage quota
  }
}

const LAYOUT_OPTIONS: { id: SlideLayout; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "photo", label: "Photo + Text", icon: ImageIcon },
  { id: "mobileScreen", label: "Mobile 3D", icon: Smartphone },
  { id: "laptopScreen", label: "Laptop 3D", icon: Laptop },
  { id: "fullPhoto", label: "Full Doc", icon: Maximize2 },
  { id: "checklist", label: "✓ Checklist", icon: CheckCircle2 },
  { id: "numbered", label: "1-2-3 Steps", icon: ListOrdered },
  { id: "timeline", label: "Timeline", icon: GitCommitVertical },
  { id: "statGrid", label: "Stats 2×2", icon: LayoutGrid },
  { id: "odometer", label: "Odometer #", icon: Hash },
  { id: "graph", label: "Graph / Chart", icon: BarChart3 },
  { id: "highlightBox", label: "Alert Box", icon: AlertTriangle },
  { id: "mistakeCard", label: "Mistake ✕", icon: XCircle },
  { id: "analyticsDash", label: "Analytics", icon: TrendingUp },
  { id: "blueprintFlow", label: "Flow Map", icon: Workflow },
  { id: "vsCompare", label: "VS Compare", icon: Scale },
  { id: "progressRings", label: "% Rings", icon: CircleDot },
  { id: "breakingNews", label: "News Ticker", icon: Radio },
  { id: "subscribeCta", label: "Outro / CTA", icon: BellRing },
  { id: "document", label: "Doc Mockup", icon: FileText },
  { id: "comparison", label: "Split Bar", icon: Columns2 },
  { id: "quote", label: "Quote", icon: Quote },
];

const FRAME_STYLES: { id: MediaFrameStyle; label: string }[] = [
  { id: "whiteCard", label: "White Editorial" },
  { id: "tilt3d", label: "3D Tilt Card" },
  { id: "phoneFrame", label: "iPhone 3D Frame" },
  { id: "laptopFrame", label: "MacBook 3D Frame" },
  { id: "polaroid", label: "Polaroid Photo" },
  { id: "neonGlass", label: "Neon Glass Border" },
  { id: "circle", label: "Circle Spotlight" },
  { id: "fullBleed", label: "Clean Full Bleed" },
];

const FREE_TEXT_ANIMS: { id: FreeTextAnim; label: string }[] = [
  { id: "blurFade", label: "Soft Blur Fade" },
  { id: "slideUp", label: "Slide Up" },
  { id: "slideLeft", label: "Slide Left" },
  { id: "slideRight", label: "Slide Right" },
  { id: "pop", label: "Pop Spring" },
  { id: "zoomIn", label: "Zoom In" },
  { id: "bounce", label: "Bounce" },
  { id: "typewriter", label: "Typewriter" },
  { id: "none", label: "Static" },
];

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const d = Math.floor((sec % 1) * 10);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${d}`;
}

export function MahitiMotionStudio() {
  const [project, setProject] = useState<MotionProject>(() => {
    const cleanSlide = createDefaultSlide("photo");
    cleanSlide.id = "bg-clean-1";
    cleanSlide.duration = 5;
    cleanSlide.kicker = "";
    cleanSlide.headline = "";
    cleanSlide.subtitle = "";
    cleanSlide.pillText = "";
    cleanSlide.captionText = "";
    cleanSlide.points = [];
    cleanSlide.widgets = [];
    return {
      ...createInitialMotionProject(),
      id: "mp-clean",
      name: "New Project",
      watermark: "",
      voiceUrl: null,
      voiceFileName: null,
      bgmUrl: null,
      bgmFileName: null,
      slides: [cleanSlide],
      updatedAt: Date.now(),
    };
  });
  const [selectedSlideId, setSelectedSlideId] = useState<string>("mot-1");
  const [voiceDuration, setVoiceDuration] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [showDrafts, setShowDrafts] = useState<boolean>(false);
  const [drafts, setDrafts] = useState<MotionProject[]>([]);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [selectedFreeTextId, setSelectedFreeTextId] = useState<string | null>(null);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [selectedAudio, setSelectedAudio] = useState<boolean>(false);
  const [audioClips, setAudioClips] = useState<AudioClipItem[]>([]);
  const audioClipsRef = useRef<AudioClipItem[]>([]);
  const clipUrlsRef = useRef<Record<string, string>>({});
  const activeAudioClipIdRef = useRef<string | null>(null);
  useEffect(() => {
    audioClipsRef.current = audioClips;
  }, [audioClips]);
  const [selectedAudioClipId, setSelectedAudioClipId] = useState<string | null>(null);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    volume: 1,
    speed: 1,
    muted: false,
    preset: "normal",
    trimStart: 0,
    trimEnd: 0,
  });
  const audioSettingsRef = useRef(audioSettings);
  useEffect(() => {
    audioSettingsRef.current = audioSettings;
  }, [audioSettings]);
  const [showThemeModal, setShowThemeModal] = useState<boolean>(false);
  const [showLeftPanel, setShowLeftPanel] = useState<boolean>(true);
  const [showRightPanel, setShowRightPanel] = useState<boolean>(true);
  const [showAutoModal, setShowAutoModal] = useState<boolean>(false);
  const [autoUrl, setAutoUrl] = useState<string>("");
  const [autoText, setAutoText] = useState<string>("");
  const [autoLoading, setAutoLoading] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "slides" | "audio">("edit");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [rawScript, setRawScript] = useState<string>("");
  const [scriptDone, setScriptDone] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const voiceRef = useRef<HTMLAudioElement | null>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const slideVideoRef = useRef<HTMLVideoElement | null>(null);

  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const customBgInputRef = useRef<HTMLInputElement | null>(null);
  const hostInputRef = useRef<HTMLInputElement | null>(null);
  const voiceInputRef = useRef<HTMLInputElement | null>(null);
  const bgmInputRef = useRef<HTMLInputElement | null>(null);

  const selectedFreeTextRef = useRef<string | null>(null);
  selectedFreeTextRef.current = selectedFreeTextId;
  const selectedWidgetIdRef = useRef<string | null>(null);
  selectedWidgetIdRef.current = selectedWidgetId;
  const dragTextRef = useRef<{ id: string; startX: number; startY: number; ox: number; oy: number } | null>(null);
  const widgetBoxRef = useRef<HTMLDivElement | null>(null);
  const widgetDragRef = useRef<{
    id: string;
    mode: "move" | "resize";
    startX: number;
    startY: number;
    ox: number;
    oy: number;
    ow: number;
    oh: number;
  } | null>(null);

  const projectRef = useRef(project);
  projectRef.current = project;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const timeRef = useRef(currentTime);
  timeRef.current = currentTime;
  const isExportingRef = useRef(false);
  const lastSlideIdPlayedRef = useRef<string | null>(null);
  const playedWidgetSfxRef = useRef<Set<string>>(new Set());
  const lastSfxTickTimeRef = useRef<number>(0);

  const totalDuration = useMemo(
    () => project.slides.reduce((sum, s) => sum + Math.max(1, s.duration), 0),
    [project.slides]
  );

  const selectedSlide =
    project.slides.find((s) => s.id === selectedSlideId) || project.slides[0];

  // Keep the hidden background <video> element synced whenever a BG clip is replaced or selected
  useEffect(() => {
    const vid = slideVideoRef.current;
    if (!vid) return;
    if (selectedSlide?.mediaType === "video" && selectedSlide.mediaUrl) {
      if (vid.src !== selectedSlide.mediaUrl) {
        vid.src = selectedSlide.mediaUrl;
        vid.load();
      }
      if (isPlaying) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    } else {
      vid.pause();
      if (vid.hasAttribute("src")) vid.removeAttribute("src");
    }
  }, [selectedSlide?.id, selectedSlide?.mediaType, selectedSlide?.mediaUrl, isPlaying]);

  const selectedWidget = useMemo(
    () => (selectedSlide?.widgets || []).find((w) => w.id === selectedWidgetId) || null,
    [selectedSlide, selectedWidgetId]
  );

  const addWidget = (type: WidgetType, x = 0.5, y = 0.5) => {
    if (!selectedSlide) return;
    const tpl = [...WIDGET_TEMPLATES, ...WIDGET_3D_TEMPLATES].find((t) => t.type === type);
    if (!tpl) return;
    const slideRange = slideStarts.find((r) => r.id === selectedSlide.id);
    const localPlayhead = slideRange
      ? Math.max(0, Math.min(selectedSlide.duration - 1, currentTime - slideRange.start))
      : 0;
    const startT = Number(localPlayhead.toFixed(1));
    const endT = Number(Math.min(selectedSlide.duration, startT + 5).toFixed(1));
    const w = tpl.create(x, y, selectedSlide.duration);
    w.startTime = startT;
    w.endTime = Math.max(startT + 1, endT);
    // Smart auto-packing: leave laneIndex undefined so L1 ALWAYS fills first!
    // Only move down to L2/L3 when a widget actually overlaps in time or is dragged there.
    delete w.laneIndex;
    setProject((p) => ({
      ...p,
      slides: p.slides.map((s) =>
        s.id === selectedSlide.id
          ? { ...s, widgets: [...(s.widgets || []), w] }
          : s
      ),
    }));
    setSelectedWidgetId(w.id);
    setMobileTab("slides");
  };

  const updateWidget = (id: string, patch: Partial<SlideWidget>) => {
    if (!selectedSlide) return;
    setProject((p) => ({
      ...p,
      slides: p.slides.map((s) =>
        s.id === selectedSlide.id
          ? {
              ...s,
              widgets: (s.widgets || []).map((w) =>
                w.id === id ? { ...w, ...patch } : w
              ),
            }
          : s
      ),
    }));
  };

  const deleteWidget = (id: string) => {
    if (!selectedSlide) return;
    setProject((p) => ({
      ...p,
      slides: p.slides.map((s) =>
        s.id === selectedSlide.id
          ? { ...s, widgets: (s.widgets || []).filter((w) => w.id !== id) }
          : s
      ),
    }));
    if (selectedWidgetId === id) setSelectedWidgetId(null);
  };

  const duplicateWidget = (w: SlideWidget) => {
    if (!selectedSlide) return;
    const copy: SlideWidget = {
      ...w,
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: Math.min(0.9, w.x + 0.04),
      y: Math.min(0.9, w.y + 0.04),
    };
    setProject((p) => ({
      ...p,
      slides: p.slides.map((s) =>
        s.id === selectedSlide.id
          ? { ...s, widgets: [...(s.widgets || []), copy] }
          : s
      ),
    }));
    setSelectedWidgetId(copy.id);
  };

  const handleWidgetDragStart = (
    e: React.PointerEvent,
    w: SlideWidget,
    mode: "move" | "resize"
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedWidgetId(w.id);
    widgetDragRef.current = {
      id: w.id,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      ox: w.x,
      oy: w.y,
      ow: w.width,
      oh: w.height,
    };

    const onMove = (ev: PointerEvent) => {
      const drag = widgetDragRef.current;
      const box = widgetBoxRef.current;
      if (!drag || !box) return;
      const rect = box.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dx = (ev.clientX - drag.startX) / rect.width;
      const dy = (ev.clientY - drag.startY) / rect.height;
      if (drag.mode === "move") {
        updateWidget(drag.id, {
          x: Math.max(0.05, Math.min(0.95, drag.ox + dx)),
          y: Math.max(0.05, Math.min(0.95, drag.oy + dy)),
        });
      } else {
        updateWidget(drag.id, {
          width: Math.max(0.1, Math.min(0.95, drag.ow + dx * 2)),
          height: Math.max(0.06, Math.min(0.9, drag.oh + dy * 2)),
        });
      }
    };

    const onUp = () => {
      widgetDragRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  // Slide timing lookup
  const slideStarts = useMemo(() => {
    let acc = 0;
    return project.slides.map((sl) => {
      const start = acc;
      acc += sl.duration;
      return { id: sl.id, start, end: acc };
    });
  }, [project.slides]);

  // Load saved project + drafts + IndexedDB media blobs on mount (survives refresh & restart!)
  const dbRestoredRef = useRef(false);
  useEffect(() => {
    setDrafts(loadSavedDrafts());
    (async () => {
      try {
        const savedProj = await getStudioState<MotionProject>("active_project");
        const savedClips = await getStudioState<AudioClipItem[]>("active_audio_clips");
        if (savedProj && Array.isArray(savedProj.slides) && savedProj.slides.length > 0) {
          let voiceUrl = savedProj.voiceUrl || null;
          if (!voiceUrl || voiceUrl.startsWith("blob:")) {
            const vb = await getMediaBlob("voice-main");
            voiceUrl = vb ? URL.createObjectURL(vb) : null;
          }
          const restoredSlides = await Promise.all(
            savedProj.slides.map(async (sl) => {
              let bgUrl = sl.mediaUrl || null;
              if (sl.mediaType === "image" || sl.mediaType === "video") {
                if (!bgUrl || bgUrl.startsWith("blob:")) {
                  const bb = await getMediaBlob(`bg-${sl.id}`);
                  bgUrl = bb ? URL.createObjectURL(bb) : null;
                }
              }
              const restoredWidgets = await Promise.all(
                (sl.widgets || []).map(async (w) => {
                  if (w.type === "imageLayer" || w.type === "videoLayer") {
                    const wb = await getMediaBlob(w.id);
                    if (wb) return { ...w, mediaUrl: URL.createObjectURL(wb) };
                  }
                  return w;
                })
              );
              return {
                ...sl,
                mediaUrl: bgUrl,
                mediaType: bgUrl ? sl.mediaType : ("none" as const),
                widgets: restoredWidgets,
              };
            })
          );
          setProject({ ...savedProj, voiceUrl, slides: restoredSlides });
          setSelectedSlideId(restoredSlides[0].id);
          if (Array.isArray(savedClips) && savedClips.length > 0) {
            setAudioClips(savedClips);
          }
          dbRestoredRef.current = true;
          return;
        }
      } catch {
        // Fallback to localStorage below
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as MotionProject;
          if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
            setProject(parsed);
            setSelectedSlideId(parsed.slides[0].id);
          }
        }
      } catch {
        // ignore corrupted local storage
      }
      dbRestoredRef.current = true;
    })();
  }, []);

  // Auto-save quietly to BOTH IndexedDB (500MB+ with real media blobs!) and localStorage fallback
  useEffect(() => {
    if (!dbRestoredRef.current) return;
    const t = window.setTimeout(() => {
      // Save full project & audioClips to IndexedDB
      saveStudioState("active_project", project).catch(() => {});
      saveStudioState("active_audio_clips", audioClips).catch(() => {});

      // Persist any active blob: BG photos/videos so they survive refresh
      for (const sl of project.slides) {
        if (sl.mediaUrl?.startsWith("blob:")) {
          fetch(sl.mediaUrl)
            .then((r) => r.blob())
            .then((b) => saveMediaBlob(`bg-${sl.id}`, b))
            .catch(() => {});
        }
        for (const w of sl.widgets || []) {
          if ((w.type === "imageLayer" || w.type === "videoLayer") && w.mediaUrl?.startsWith("blob:")) {
            fetch(w.mediaUrl)
              .then((r) => r.blob())
              .then((b) => saveMediaBlob(w.id, b))
              .catch(() => {});
          }
        }
      }
      if (project.voiceUrl?.startsWith("blob:")) {
        fetch(project.voiceUrl)
          .then((r) => r.blob())
          .then((b) => saveMediaBlob("voice-main", b))
          .catch(() => {});
      }

      try {
        const clean: MotionProject = {
          ...project,
          voiceUrl: project.voiceUrl?.startsWith("blob:") ? null : project.voiceUrl,
          bgmUrl: project.bgmUrl?.startsWith("blob:") ? null : project.bgmUrl,
          slides: project.slides.map((sl) =>
            sl.mediaUrl?.startsWith("blob:")
              ? { ...sl, mediaUrl: null, mediaType: "none" }
              : sl
          ),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      } catch {
        // ignore storage quota errors
      }
    }, 800);
    return () => window.clearTimeout(t);
  }, [project, audioClips]);

  const handleSave = () => {
    try {
      const snapshot: MotionProject = {
        ...project,
        updatedAt: Date.now(),
        voiceUrl: project.voiceUrl?.startsWith("blob:") ? null : project.voiceUrl,
        bgmUrl: project.bgmUrl?.startsWith("blob:") ? null : project.bgmUrl,
        slides: project.slides.map((sl) =>
          sl.mediaUrl?.startsWith("blob:") ? { ...sl, mediaUrl: null, mediaType: "none" } : sl
        ),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      const nextDrafts = [snapshot, ...loadSavedDrafts().filter((d) => d.id !== snapshot.id)].slice(0, 20);
      saveDraftsList(nextDrafts);
      setDrafts(nextDrafts);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1600);
    } catch {
      // ignore
    }
  };

  // Main silky-smooth 60fps Canvas animation loop (throttled UI state = zero lag!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false })!;
    let rafId = 0;
    let last = performance.now();
    let lastUiSync = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const proj = projectRef.current;
      const tot = proj.slides.reduce((sum, s) => sum + Math.max(1, s.duration), 0);

      // Fast crisp preview scale during editing; FULL 1080p/4K during Export!
      const baseDims = getAspectDimensions(
        proj.aspect,
        isExportingRef.current ? proj.quality : "1080p"
      );
      const previewScale = isExportingRef.current ? 1 : 0.6;
      const targetW = Math.max(320, Math.round(baseDims.w * previewScale));
      const targetH = Math.max(320, Math.round(baseDims.h * previewScale));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      if (isPlayingRef.current || isExportingRef.current) {
        let nextT = timeRef.current + dt;
        const vEl = voiceRef.current;
        const clips = audioClipsRef.current;
        const hasClips = clips && clips.length > 0;
        // MASTER AUDIO CLOCK: lock canvas frame directly to voiceover when playing (single full track only)
        if (
          !isExportingRef.current &&
          !hasClips &&
          vEl &&
          proj.voiceUrl &&
          !vEl.paused &&
          !vEl.ended &&
          isFinite(vEl.currentTime)
        ) {
          nextT = vEl.currentTime;
        }
        // Respect trimmed audioClips[] windows & switch audio source to the active clip!
        if (!isExportingRef.current && vEl && hasClips) {
          const activeClip = clips.find((c) => nextT >= c.start && nextT < c.end);
          if (activeClip) {
            const clipUrl = clipUrlsRef.current[activeClip.id] || proj.voiceUrl;
            const targetLocal = Math.max(0, nextT - activeClip.start);
            if (clipUrl && activeAudioClipIdRef.current !== activeClip.id) {
              activeAudioClipIdRef.current = activeClip.id;
              if (vEl.getAttribute("src") !== clipUrl) {
                vEl.src = clipUrl;
                const onMeta = () => {
                  try {
                    vEl.currentTime = Math.max(0, timeRef.current - activeClip.start);
                  } catch {}
                  if (isPlayingRef.current) vEl.play().catch(() => {});
                };
                vEl.addEventListener("loadedmetadata", onMeta, { once: true });
                vEl.load();
              } else {
                try {
                  vEl.currentTime = targetLocal;
                } catch {}
                vEl.play().catch(() => {});
              }
            } else if (clipUrl) {
              if (vEl.readyState >= 1 && Math.abs(vEl.currentTime - targetLocal) > 0.65) {
                try {
                  vEl.currentTime = targetLocal;
                } catch {}
              }
              if (vEl.paused) vEl.play().catch(() => {});
            }
            vEl.muted = audioSettingsRef.current.muted;
          } else {
            vEl.muted = true;
          }
        }
        if (nextT >= tot) {
          nextT = isExportingRef.current ? tot : 0;
          if (!isExportingRef.current && vEl) {
            vEl.currentTime = 0;
          }
        }
        // Loop ONLY the selected layer continuously while editing/previewing!
        if (!isExportingRef.current && selectedWidgetIdRef.current) {
          let accW = 0;
          for (const sl of proj.slides) {
            const w = (sl.widgets || []).find((x) => x.id === selectedWidgetIdRef.current);
            if (w) {
              const ws = accW + w.startTime;
              const we = accW + w.endTime;
              if (nextT >= we || nextT < ws - 0.05) {
                nextT = ws;
                if (vEl && proj.voiceUrl) vEl.currentTime = ws;
              }
              break;
            }
            accW += sl.duration;
          }
        }
        timeRef.current = nextT;

        // Only update React slider/timer every ~120ms so UI stays buttery smooth!
        if (now - lastUiSync > 120) {
          lastUiSync = now;
          setCurrentTime(nextT);
        }

        // Auto-trigger enabled per-widget Sound (SFX) at exact startTime + animDelay!
        if (!isExportingRef.current) {
          if (nextT < lastSfxTickTimeRef.current - 0.15) {
            playedWidgetSfxRef.current.clear();
          }
          lastSfxTickTimeRef.current = nextT;

          let accS = 0;
          for (const sl of proj.slides) {
            if (sl.widgets && sl.widgets.length > 0) {
              for (const w of sl.widgets) {
                if (!w.sfxEnabled || !w.sfx || w.sfx === "none") continue;
                const trig = accS + (w.startTime || 0) + (w.animDelay || 0);
                if (nextT >= trig && nextT <= trig + 0.4 && !playedWidgetSfxRef.current.has(w.id)) {
                  playedWidgetSfxRef.current.add(w.id);
                  playSFX(w.sfx, w.sfxVolume ?? 0.75);
                }
              }
            }
            if (nextT < accS + sl.duration && lastSlideIdPlayedRef.current !== sl.id) {
              lastSlideIdPlayedRef.current = sl.id;
            }
            accS += sl.duration;
          }
        }
      }

      renderMotionFrame(
        ctx,
        proj,
        timeRef.current,
        targetW,
        targetH,
        slideVideoRef.current,
        isExportingRef.current ? null : selectedFreeTextRef.current,
        isExportingRef.current
      );
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Sync ElevenLabs voiceover & optional BGM playback
  useEffect(() => {
    const v = voiceRef.current;
    const b = bgmRef.current;
    if (v) {
      v.volume = project.voiceVolume;
      if (isPlaying && project.voiceUrl) {
        if (Math.abs(v.currentTime - currentTime) > 0.35) {
          v.currentTime = Math.min(currentTime, v.duration || currentTime);
        }
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    }
    if (b) {
      b.volume = project.bgmVolume;
      if (isPlaying && project.bgmUrl) b.play().catch(() => {});
      else b.pause();
    }
  }, [isPlaying, project.voiceUrl, project.voiceVolume, project.bgmUrl, project.bgmVolume]);

  const jumpToSlide = (id: string) => {
    setSelectedSlideId(id);
    const meta = slideStarts.find((m) => m.id === id);
    if (meta) {
      timeRef.current = meta.start + 0.75; // jump slightly in so text is fully crisp!
      setCurrentTime(meta.start + 0.75);
      if (voiceRef.current && project.voiceUrl) {
        voiceRef.current.currentTime = meta.start;
      }
    }
  };

  const updateSlide = (id: string, patch: Partial<MotionSlide>) => {
    setProject((prev) => ({
      ...prev,
      slides: prev.slides.map((sl) => (sl.id === id ? { ...sl, ...patch } : sl)),
    }));
  };

  const addSlide = (layout: SlideLayout = "photo") => {
    const sl = createDefaultSlide(layout);
    setProject((prev) => ({ ...prev, slides: [...prev.slides, sl] }));
    setSelectedSlideId(sl.id);
    setTimeout(() => jumpToSlide(sl.id), 40);
  };

  const duplicateSlide = (sl: MotionSlide) => {
    const copy: MotionSlide = {
      ...structuredClone(sl),
      id: `sl-${Date.now()}`,
    };
    const idx = project.slides.findIndex((s) => s.id === sl.id);
    const next = [...project.slides];
    next.splice(idx + 1, 0, copy);
    setProject((prev) => ({ ...prev, slides: next }));
    setSelectedSlideId(copy.id);
  };

  const deleteSlide = (id: string) => {
    if (project.slides.length <= 1) return;
    const next = project.slides.filter((s) => s.id !== id);
    setProject((prev) => ({ ...prev, slides: next }));
    setSelectedSlideId(next[0].id);
  };

  const moveSlide = (id: string, dir: -1 | 1) => {
    const idx = project.slides.findIndex((s) => s.id === id);
    const target = idx + dir;
    if (target < 0 || target >= project.slides.length) return;
    const next = [...project.slides];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setProject((prev) => ({ ...prev, slides: next }));
  };

  const handleSlideMediaUpload = (file: File) => {
    if (!selectedSlide) return;
    const isVideo = file.type.startsWith("video/");
    const isImg = file.type.startsWith("image/");
    if (!isVideo && !isImg) return;
    const url = URL.createObjectURL(file);
    updateSlide(selectedSlide.id, {
      mediaUrl: url,
      mediaType: isVideo ? "video" : "image",
      mediaFileName: file.name,
    });
    if (isVideo && slideVideoRef.current) {
      slideVideoRef.current.src = url;
      slideVideoRef.current.play().catch(() => {});
    }
  };

  const handleVoiceUpload = (file: File) => {
    if (!file.type.startsWith("audio/")) return;
    const url = URL.createObjectURL(file);
    setProject((prev) => ({ ...prev, voiceUrl: url, voiceFileName: file.name }));
    // Detect exact voiceover duration so user can 1-click Auto-Sync all slides!
    const temp = new Audio(url);
    temp.onloadedmetadata = () => {
      if (isFinite(temp.duration) && temp.duration > 1) {
        setVoiceDuration(Math.round(temp.duration));
      }
    };
  };

  const handleAutoSyncToVoice = () => {
    const targetDur = voiceDuration || (voiceRef.current?.duration || 0);
    if (!targetDur || targetDur < 2) return;
    const currentTot = project.slides.reduce((s, sl) => s + Math.max(1, sl.duration), 0);
    const ratio = targetDur / Math.max(1, currentTot);
    setProject((prev) => ({
      ...prev,
      slides: prev.slides.map((sl) => ({
        ...sl,
        duration: Math.max(2, Number((sl.duration * ratio).toFixed(1))),
      })),
    }));
  };

  // Auto-split full pasted script into crisp || motion subtitle beats across ALL slides
  // and optionally calibrate slide durations to uploaded voice length!
  const handleGenerateSubtitlesFromScript = () => {
    const cleaned = rawScript.replace(/\r/g, " ").trim();
    if (!cleaned || project.slides.length === 0) return;

    const sentences = cleaned
      .split(/(?<=[.!?।])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 2);
    if (sentences.length === 0) return;

    // Smart gold highlight helper: highlight numbers/percentages/English keywords or punch word
    const decorate = (sent: string) =>
      sent
        .split(/\s+/)
        .map((w, idx, arr) => {
          const isNum = /[0-9₹%]/.test(w);
          const isEngKey = /^[A-Za-z]{3,}/.test(w);
          const isLastPunch = idx === arr.length - 1 && arr.length >= 3;
          return isNum || isEngKey || isLastPunch ? `*${w}*` : w;
        })
        .join(" ");

    const slideCount = project.slides.length;
    const buckets: string[][] = Array.from({ length: slideCount }, () => []);
    sentences.forEach((sent, i) => {
      const idx = Math.min(slideCount - 1, Math.floor((i / sentences.length) * slideCount));
      buckets[idx].push(decorate(sent));
    });

    const targetDur = voiceDuration || (voiceRef.current?.duration || 0);
    const bucketChars = buckets.map((b) => Math.max(10, b.join(" ").replace(/\*/g, "").length));
    const totalChars = bucketChars.reduce((a, b) => a + b, 0);

    setProject((prev) => ({
      ...prev,
      slides: prev.slides.map((sl, i) => ({
        ...sl,
        captionText: buckets[i].join(" || "),
        duration:
          targetDur > 2
            ? Math.max(3, Number(((bucketChars[i] / totalChars) * targetDur).toFixed(1)))
            : sl.duration,
      })),
    }));

    setScriptDone(true);
    setTimeout(() => setScriptDone(false), 2200);
  };

  const handleBgmUpload = (file: File) => {
    if (!file.type.startsWith("audio/")) return;
    const url = URL.createObjectURL(file);
    setProject((prev) => ({ ...prev, bgmUrl: url, bgmFileName: file.name }));
  };

  const handleCustomBgUpload = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setProject((prev) => ({
      ...prev,
      customBgImageUrl: url,
      customBgFileName: file.name,
    }));
  };

  const addFreeText = () => {
    if (!selectedSlide) return;
    const item: CustomTextItem = {
      id: `ft-${Date.now()}`,
      text: "ಹೊಸ ಟೆಕ್ಸ್ಟ್ — ಡ್ರ್ಯಾಗ್ ಮಾಡಿ!",
      x: 0.5,
      y: 0.5,
      moveEnabled: false,
      endX: 0.5,
      endY: 0.35,
      fontSize: 44,
      color: "#FFFFFF",
      bgColor: "#F26513",
      useBox: true,
      bold: true,
      rotation: 0,
      anim: "blurFade",
      startTime: 0,
      endTime: selectedSlide.duration,
    };
    updateSlide(selectedSlide.id, {
      customTexts: [...(selectedSlide.customTexts || []), item],
    });
    setSelectedFreeTextId(item.id);
  };

  const updateFreeText = (id: string, patch: Partial<CustomTextItem>) => {
    if (!selectedSlide) return;
    updateSlide(selectedSlide.id, {
      customTexts: (selectedSlide.customTexts || []).map((t) =>
        t.id === id ? { ...t, ...patch } : t
      ),
    });
  };

  const removeFreeText = (id: string) => {
    if (!selectedSlide) return;
    updateSlide(selectedSlide.id, {
      customTexts: (selectedSlide.customTexts || []).filter((t) => t.id !== id),
    });
    if (selectedFreeTextId === id) setSelectedFreeTextId(null);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c || !selectedSlide) return;
    const rect = c.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const list = selectedSlide.customTexts || [];
    for (let i = list.length - 1; i >= 0; i--) {
      const t = list[i];
      if (Math.abs(nx - t.x) < 0.22 && Math.abs(ny - t.y) < 0.08) {
        setSelectedFreeTextId(t.id);
        dragTextRef.current = { id: t.id, startX: nx, startY: ny, ox: t.x, oy: t.y };
        (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
        return;
      }
    }
    setSelectedFreeTextId(null);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragTextRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const x = Math.max(0.05, Math.min(0.95, dragTextRef.current.ox + (nx - dragTextRef.current.startX)));
    const y = Math.max(0.05, Math.min(0.95, dragTextRef.current.oy + (ny - dragTextRef.current.startY)));
    updateFreeText(dragTextRef.current.id, { x, y });
  };

  const handleCanvasPointerUp = () => {
    dragTextRef.current = null;
  };

  const handleNewProject = () => {
    const freshSlide = createDefaultSlide("photo");
    freshSlide.kicker = "ಹೊಸ ವಿಡಿಯೋ";
    freshSlide.headline = "ನಿಮ್ಮ ಶೀರ್ಷಿಕೆ";
    freshSlide.subtitle = "ಇಲ್ಲಿಂದ ಎಡಿಟ್ ಶುರು ಮಾಡಿ";
    const fresh: MotionProject = {
      ...createInitialMotionProject(),
      id: `mp-${Date.now()}`,
      name: "New Video Project",
      watermark: "RAAYA Explore",
      voiceUrl: null,
      voiceFileName: null,
      bgmUrl: null,
      bgmFileName: null,
      slides: [freshSlide],
      updatedAt: Date.now(),
    };
    clearStudioDb().catch(() => {});
    setAudioClips([]);
    setSelectedAudioClipId(null);
    setSelectedAudio(false);
    setProject(fresh);
    setSelectedSlideId(freshSlide.id);
    setVoiceDuration(0);
    timeRef.current = 0;
    setCurrentTime(0);
    setIsPlaying(false);
    setShowDrafts(false);
  };

  const toggleFullscreen = async () => {
    const el = previewWrapRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleExportPNG = () => {
    const baseDims = getAspectDimensions(project.aspect, project.quality);
    const off = document.createElement("canvas");
    off.width = baseDims.w;
    off.height = baseDims.h;
    const octx = off.getContext("2d")!;
    renderMotionFrame(octx, project, timeRef.current, baseDims.w, baseDims.h, slideVideoRef.current, null, true);
    const a = document.createElement("a");
    a.download = `${project.name.replace(/\s+/g, "_")}_${project.quality}.png`;
    a.href = off.toDataURL("image/png");
    a.click();
  };

  // Export FULL video WITH ElevenLabs Voiceover & BGM mixed right inside!
  const handleExportVideo = async () => {
    const c = canvasRef.current;
    if (!c || isExporting || typeof MediaRecorder === "undefined") return;

    setIsExporting(true);
    setExportProgress(0);
    setIsPlaying(false);
    isExportingRef.current = true;
    timeRef.current = 0;
    setCurrentTime(0);

    try {
      const videoStream = c.captureStream(30);
      const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];

      // Mix ElevenLabs voiceover / BGM / ALL enabled Widget SFX into exported video!
      let audioCtx: AudioContext | null = null;
      const mixNodes: AudioBufferSourceNode[] = [];
      const hasWidgetSfx = project.slides.some((sl) =>
        (sl.widgets || []).some((w) => w.sfxEnabled && w.sfx && w.sfx !== "none")
      );
      if (project.voiceUrl || project.bgmUrl || hasWidgetSfx) {
        try {
          audioCtx = new AudioContext();
          const dest = audioCtx.createMediaStreamDestination();

          // Schedule every enabled widget's SFX at its exact start time + delay!
          if (hasWidgetSfx) {
            let offsetSec = 0;
            for (const sl of project.slides) {
              for (const w of sl.widgets || []) {
                if (w.sfxEnabled && w.sfx && w.sfx !== "none") {
                  const trigOffset = Math.max(0, offsetSec + (w.startTime || 0) + (w.animDelay || 0));
                  playSFX(w.sfx, w.sfxVolume ?? 0.75, audioCtx, dest, trigOffset);
                }
              }
              offsetSec += sl.duration;
            }
          }

          const loadAudio = async (url: string, vol: number) => {
            const resp = await fetch(url);
            const buf = await resp.arrayBuffer();
            const decoded = await audioCtx!.decodeAudioData(buf);
            const src = audioCtx!.createBufferSource();
            src.buffer = decoded;
            const gain = audioCtx!.createGain();
            gain.gain.value = vol;
            src.connect(gain);
            gain.connect(dest);
            src.start(0);
            mixNodes.push(src);
          };

          if (project.voiceUrl) await loadAudio(project.voiceUrl, project.voiceVolume);
          if (project.bgmUrl) await loadAudio(project.bgmUrl, project.bgmVolume);

          tracks.push(...dest.stream.getAudioTracks());
        } catch (audioErr) {
          console.warn("Audio mix skipped:", audioErr);
        }
      }

      const combinedStream = new MediaStream(tracks);
      const mime =
        [
          "video/mp4;codecs=avc1,mp4a.40.2",
          "video/mp4",
          "video/webm;codecs=vp9,opus",
          "video/webm;codecs=vp8,opus",
          "video/webm",
        ].find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const isMp4 = mime.startsWith("video/mp4");

      const recorder = new MediaRecorder(combinedStream, {
        mimeType: mime || undefined,
        videoBitsPerSecond: project.quality === "4k" ? 20_000_000 : 10_000_000,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      const done = new Promise<void>((res) => {
        recorder.onstop = () => res();
      });

      const durationMs = totalDuration * 1000;
      recorder.start(150);

      const startStamp = performance.now();
      const iv = window.setInterval(() => {
        const elapsed = performance.now() - startStamp;
        const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
        setExportProgress(pct);
        if (elapsed >= durationMs) {
          window.clearInterval(iv);
          recorder.stop();
        }
      }, 160);

      await done;
      mixNodes.forEach((n) => {
        try {
          n.stop();
        } catch {}
      });
      await audioCtx?.close();

      const blob = new Blob(chunks, { type: mime || "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${project.name.replace(/\s+/g, "_")}_${project.quality}.${isMp4 ? "mp4" : "webm"}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#0d0e12] text-gray-100 overflow-hidden">
      {/* Hidden audio/video elements with live metadata duration detection */}
      {project.voiceUrl && (
        <audio
          ref={voiceRef}
          src={project.voiceUrl}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (isFinite(d) && d > 1) setVoiceDuration(Math.round(d));
          }}
        />
      )}
      {project.bgmUrl && <audio ref={bgmRef} src={project.bgmUrl} loop />}
      <video ref={slideVideoRef} muted loop playsInline className="hidden" />
      <input
        ref={voiceInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={async (e) => {
          const files = Array.from(e.target.files || []);
          e.currentTarget.value = "";
          if (files.length === 0) return;

          const getRealAudioDur = (file: File): Promise<number> =>
            new Promise((resolve) => {
              const url = URL.createObjectURL(file);
              const probe = new Audio();
              probe.preload = "metadata";
              const finish = (val: number) => {
                URL.revokeObjectURL(url);
                resolve(val);
              };
              probe.onloadedmetadata = () => {
                const d = Number(probe.duration);
                finish(Number.isFinite(d) && d > 0.2 ? d : 30);
              };
              probe.onerror = () => finish(30);
              probe.src = url;
            });

          const durations = await Promise.all(files.map(getRealAudioDur));
          const added: AudioClipItem[] = [];
          let cursor = audioClips.reduce((m, c) => Math.max(m, c.end), 0);
          const firstUrl = URL.createObjectURL(files[0]);

          for (let i = 0; i < files.length; i++) {
            const f = files[i];
            const start = Number(cursor.toFixed(1));
            const dur = Math.max(0.5, Number(durations[i].toFixed(1)));
            const end = Number((start + dur).toFixed(1));
            const cid = `aud-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`;
            const blobUrl = URL.createObjectURL(f);
            clipUrlsRef.current[cid] = blobUrl;
            saveMediaBlob(cid, f).catch(() => {});
            added.push({
              id: cid,
              name: f.name,
              start,
              end,
            });
            cursor = end;
          }

          setAudioClips((prev) => [...prev, ...added]);
          setProject((p) => {
            const nextSlides = [...p.slides];
            const curTotal = nextSlides.reduce((acc, s) => acc + s.duration, 0);
            if (cursor > curTotal && nextSlides.length > 0) {
              const lastIdx = nextSlides.length - 1;
              nextSlides[lastIdx] = {
                ...nextSlides[lastIdx],
                duration: Math.ceil(nextSlides[lastIdx].duration + (cursor - curTotal)),
              };
            }
            return {
              ...p,
              slides: nextSlides,
              voiceUrl: p.voiceUrl || firstUrl,
              voiceFileName: p.voiceFileName || files[0].name,
            };
          });
          setSelectedAudioClipId(added[0].id);
          setSelectedAudio(true);
          setSelectedWidgetId(null);
          // Persist primary audio file directly to private local IndexedDB
          saveMediaBlob("voice-main", files[0]).catch(() => {});
        }}
      />
      <input
        ref={mediaInputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && selectedSlide) {
            const url = URL.createObjectURL(f);
            const isVideo = f.type.startsWith("video/");
            const layerWidget: SlideWidget = {
              id: `layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              type: isVideo ? "videoLayer" : "imageLayer",
              title: f.name,
              subtitle: "",
              x: 0.5,
              y: 0.5,
              width: 0.44,
              height: 0.44,
              startTime: 0,
              endTime: selectedSlide.duration,
              accentColor: isVideo ? "#38BDF8" : "#10B981",
              bgColor: "#000000",
              textColor: "#FFFFFF",
              anim: "pop",
              mediaUrl: url,
            };
            // Persist uploaded photo/video layer directly to private local IndexedDB
            saveMediaBlob(layerWidget.id, f).catch(() => {});
            setProject((p) => ({
              ...p,
              slides: p.slides.map((s) =>
                s.id === selectedSlide.id
                  ? { ...s, widgets: [...(s.widgets || []), layerWidget] }
                  : s
              ),
            }));
            setSelectedWidgetId(layerWidget.id);
          }
          e.currentTarget.value = "";
        }}
      />

      {/* Top Clean Studio Bar (Mobile Responsive!) */}
      <header className="min-h-14 border-b border-white/10 bg-[#13151b] px-3 lg:px-4 py-2 lg:py-0 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 lg:gap-3 flex-wrap">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F26513] to-[#FF9F1C] flex items-center justify-center shadow-lg shadow-orange-500/25 shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-extrabold tracking-tight">
              Mahiti<span className="text-[#F26513]">Motion</span>
            </div>
            <div className="text-[9px] lg:text-[10px] text-gray-400 hidden sm:block">
              Kannada Explainer • ElevenLabs Voice Ready
            </div>
          </div>

          <div className="h-5 w-px bg-white/10 hidden md:block" />

          {/* Editable Watermark */}
          <input
            type="text"
            value={project.watermark}
            onChange={(e) => setProject((p) => ({ ...p, watermark: e.target.value }))}
            placeholder="Watermark (mahitichakra.in)"
            className="hidden xl:block bg-black/40 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-gray-200 w-44 focus:outline-none focus:border-[#F26513]"
          />

          {/* All 6 Aspect Ratios Selector */}
          <select
            value={project.aspect}
            onChange={(e) => {
              const nextAspect = e.target.value as AspectMode;
              setProject((p) => {
                const wasPortrait = p.aspect === "9:16" || p.aspect === "4:5";
                const isPortrait = nextAspect === "9:16" || nextAspect === "4:5";
                if (wasPortrait === isPortrait) {
                  return { ...p, aspect: nextAspect };
                }
                const nextSlides = p.slides.map((sl) => {
                  const list = sl.widgets || [];
                  if (list.length === 0) return sl;
                  if (isPortrait) {
                    const slotYs =
                      list.length === 1
                        ? [0.46]
                        : list.length === 2
                        ? [0.34, 0.64]
                        : [0.16, 0.41, 0.68];
                    return {
                      ...sl,
                      widgets: list.map((w, idx) => ({
                        ...w,
                        x: 0.5,
                        y: slotYs[idx % slotYs.length],
                        width:
                          w.type === "badge"
                            ? 0.7
                            : w.type === "subscribeBar"
                            ? 0.82
                            : Math.min(0.88, Math.max(0.76, w.width * 1.45)),
                        height:
                          w.type === "badge"
                            ? 0.065
                            : w.type === "subscribeBar"
                            ? 0.11
                            : Math.min(0.32, Math.max(0.16, w.height * 0.72)),
                        fontSize: Math.min(1.05, w.fontSize ?? 1),
                      })),
                    };
                  } else {
                    const slotXs =
                      list.length === 1
                        ? [0.5]
                        : list.length === 2
                        ? [0.3, 0.72]
                        : [0.28, 0.28, 0.73];
                    const slotYs =
                      list.length === 1
                        ? [0.48]
                        : list.length === 2
                        ? [0.48, 0.48]
                        : [0.22, 0.52, 0.5];
                    return {
                      ...sl,
                      widgets: list.map((w, idx) => ({
                        ...w,
                        x: slotXs[idx % slotXs.length],
                        y: slotYs[idx % slotYs.length],
                        width:
                          w.type === "badge"
                            ? 0.32
                            : Math.min(0.56, Math.max(0.32, w.width * 0.55)),
                        height:
                          w.type === "badge"
                            ? 0.085
                            : Math.min(0.48, Math.max(0.22, w.height * 1.35)),
                      })),
                    };
                  }
                });
                return { ...p, aspect: nextAspect, slides: nextSlides };
              });
            }}
            className="bg-black/50 border border-[#F26513]/60 rounded-lg px-1.5 lg:px-2 py-1 text-[10px] lg:text-[11px] font-bold text-white focus:outline-none cursor-pointer"
            title="Video Frame / Aspect Ratio"
          >
            <option value="16:9">📺 16:9</option>
            <option value="9:16">📱 9:16</option>
            <option value="1:1">⬜ 1:1</option>
            <option value="4:5">📲 4:5</option>
            <option value="4:3">🖥️ 4:3</option>
            <option value="21:9">🎬 21:9</option>
          </select>

          {/* 1080p / 4K */}
          <div className="flex items-center bg-black/40 rounded-lg p-0.5 border border-white/10">
            {(["1080p", "4k"] as const).map((q) => (
              <button
                key={q}
                onClick={() => setProject((p) => ({ ...p, quality: q }))}
                className={`px-1.5 lg:px-2 py-1 rounded-md text-[10px] font-extrabold uppercase transition ${
                  project.quality === q
                    ? "bg-[#B6E62E] text-[#0B2814]"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 lg:gap-2">
          <button
            onClick={() => setShowLeftPanel((v) => !v)}
            className={`hidden lg:flex px-2 h-8 rounded-lg border text-[10px] font-bold items-center gap-1 transition ${
              showLeftPanel
                ? "bg-white/10 border-white/25 text-white"
                : "bg-black/30 border-white/10 text-gray-400 hover:text-white"
            }`}
            title="Show/Hide Left Background Panel"
          >
            ◧ Left
          </button>

          <button
            onClick={() => setShowRightPanel((v) => !v)}
            className={`hidden lg:flex px-2 h-8 rounded-lg border text-[10px] font-bold items-center gap-1 transition ${
              showRightPanel
                ? "bg-white/10 border-white/25 text-white"
                : "bg-black/30 border-white/10 text-gray-400 hover:text-white"
            }`}
            title="Show/Hide Right Widgets Panel"
          >
            Right ◨
          </button>

          <button
            onClick={() => {
              if (!selectedSlide) return;
              updateSlide(selectedSlide.id, {
                kicker: "",
                headline: "",
                subtitle: "",
                pillText: "",
                captionText: "",
                points: [],
              });
            }}
            className="px-2 h-8 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-[10px] font-bold text-gray-200 flex items-center gap-1"
            title="Clear all default text from current background"
          >
            🧹 Clear Text
          </button>

          <button
            onClick={() => setShowAutoModal(true)}
            className="px-2.5 lg:px-3 h-8 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-400/50 text-amber-200 text-xs font-extrabold flex items-center gap-1"
            title="Auto-Generate Complete Motion Video from Link or Text"
          >
            ⚡ <span className="hidden sm:inline">Auto Video</span>
          </button>

          <button
            onClick={handleNewProject}
            className="px-2.5 lg:px-3 h-8 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-1"
            title="New Blank Project"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New</span>
          </button>

          <button
            onClick={() => {
              setDrafts(loadSavedDrafts());
              setShowDrafts(true);
            }}
            className="px-2.5 lg:px-3 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold flex items-center gap-1"
            title="Saved Drafts"
          >
            📂 <span className="hidden sm:inline">Drafts ({drafts.length})</span>
          </button>

          <button
            onClick={handleSave}
            className="px-2.5 lg:px-3 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold flex items-center gap-1"
            title="Save Draft"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{savedNotice ? "Saved!" : "Save Draft"}</span>
          </button>

          <button
            onClick={handleExportPNG}
            className="px-2.5 lg:px-3 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold flex items-center gap-1"
            title="Export PNG"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PNG</span>
          </button>

          <button
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              window.location.href = "/login";
            }}
            className="px-2.5 h-8 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-400/35 text-red-200 text-xs font-bold flex items-center gap-1"
            title="Lock / Logout"
          >
            🔒
          </button>

          <button
            onClick={handleExportVideo}
            disabled={isExporting}
            className="px-3 lg:px-4 h-8 rounded-lg bg-gradient-to-r from-[#F26513] to-[#FF9F1C] hover:opacity-95 disabled:opacity-70 text-white text-[11px] lg:text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-orange-500/25"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {exportProgress}%
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export Video ({project.quality.toUpperCase()})</span>
                <span className="sm:hidden">Export</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Responsive Studio (Desktop: 3-column | Mobile: Stacked with Tab Switcher!) */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Mobile Tab Switcher (only visible on < 1024px) */}
        <div className="flex lg:hidden order-2 border-y border-white/10 bg-[#13151b] px-2 py-1.5 gap-1.5 shrink-0">
          {(
            [
              { id: "edit", label: "Edit Slide" },
              { id: "slides", label: `Slides (${project.slides.length})` },
              { id: "audio", label: "Theme & Voice" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMobileTab(tab.id)}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                mobileTab === tab.id
                  ? "bg-[#F26513] text-white"
                  : "bg-black/40 text-gray-400"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* LEFT: Clean Inline Background Sidebar OR KineMaster Widget Inspector */}
        <aside
          className={`w-full lg:w-[290px] flex-1 lg:flex-none min-h-0 order-3 lg:order-1 border-t lg:border-t-0 lg:border-r border-white/10 bg-[#13151b] flex-col overflow-hidden ${
            mobileTab === "slides" || mobileTab === "audio" ? "flex" : "hidden"
          } ${showLeftPanel ? "lg:flex" : "lg:hidden"}`}
        >
          {selectedAudio && project.voiceUrl ? (
            <AudioInspector
              fileName={project.voiceFileName || "Audio Track"}
              duration={voiceDuration || totalDuration}
              settings={audioSettings}
              onChange={(patch) => {
                setAudioSettings((prev) => {
                  const next = { ...prev, ...patch };
                  if (voiceRef.current) {
                    voiceRef.current.volume = next.muted ? 0 : next.volume;
                    voiceRef.current.playbackRate = next.speed;
                  }
                  return next;
                });
              }}
              onReplace={() => voiceInputRef.current?.click()}
              onDelete={() => {
                setAudioClips((prev) => {
                  const next = selectedAudioClipId
                    ? prev.filter((c) => c.id !== selectedAudioClipId)
                    : [];
                  if (next.length === 0) {
                    setProject((p) => ({ ...p, voiceUrl: null, voiceFileName: null }));
                    if (voiceRef.current) {
                      voiceRef.current.pause();
                      voiceRef.current.currentTime = 0;
                    }
                  }
                  return next;
                });
                setSelectedAudioClipId(null);
                setSelectedAudio(false);
              }}
              onRecorded={(url, name) => {
                setProject((p) => ({ ...p, voiceUrl: url, voiceFileName: name }));
              }}
              onClose={() => setSelectedAudio(false)}
            />
          ) : selectedWidget && selectedSlide ? (
            <WidgetInspector
              widget={selectedWidget}
              slideDuration={selectedSlide.duration}
              onUpdate={(patch) => updateWidget(selectedWidget.id, patch)}
              onPreviewTime={(widgetOffsetSec) => {
                const sr = slideStarts.find((r) => r.id === selectedSlide.id);
                const slideStart = sr ? sr.start : 0;
                const target = Math.max(
                  slideStart + selectedWidget.startTime,
                  Math.min(
                    slideStart + selectedWidget.endTime,
                    slideStart + selectedWidget.startTime + widgetOffsetSec
                  )
                );
                timeRef.current = target;
                setCurrentTime(target);
              }}
              onClose={() => setSelectedWidgetId(null)}
              onDuplicate={() => duplicateWidget(selectedWidget)}
              onDelete={() => deleteWidget(selectedWidget.id)}
            />
          ) : (
            <BackgroundSidebar
              project={project}
              selectedSlideId={selectedSlideId}
              totalDuration={totalDuration}
              onSelectSlide={setSelectedSlideId}
              onUpdateProject={setProject}
              onUpdateSlide={updateSlide}
              onMoveSlide={moveSlide}
              onDeleteSlide={deleteSlide}
            />
          )}
        </aside>

        {/* CENTER: Crisp Live Preview Canvas + Playback (Pinned on mobile!) */}
        <main className="w-full lg:flex-1 order-1 lg:order-2 flex flex-col bg-[#0b0c10] min-w-0 shrink-0 lg:shrink overflow-hidden">
          <div
            ref={previewWrapRef}
            className={`flex-1 flex items-center justify-center p-2 sm:p-4 lg:p-5 overflow-hidden bg-[#0b0c10] ${
              isFullscreen ? "fixed inset-0 z-[100] p-0 bg-black" : ""
            }`}
          >
            <div
              ref={widgetBoxRef}
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes("application/mahiti-widget")) {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "copy";
                }
              }}
              onDrop={(e) => {
                const wType = e.dataTransfer.getData("application/mahiti-widget") as WidgetType;
                if (!wType) return;
                e.preventDefault();
                const rect = e.currentTarget.getBoundingClientRect();
                const nx = Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width));
                const ny = Math.max(0.1, Math.min(0.9, (e.clientY - rect.top) / rect.height));
                addWidget(wType, nx, ny);
              }}
              className={`relative rounded-xl lg:rounded-2xl overflow-hidden shadow-[0_18px_60px_rgba(0,0,0,0.7)] ring-1 ring-white/15 bg-black ${
                isFullscreen
                  ? project.aspect === "16:9" || project.aspect === "21:9"
                    ? "w-full max-h-full aspect-[16/9] rounded-none"
                    : "h-full max-w-full aspect-[9/16] rounded-none"
                  : project.aspect === "16:9"
                  ? "w-full max-w-[900px] max-h-[30vh] lg:max-h-none aspect-[16/9]"
                  : project.aspect === "21:9"
                  ? "w-full max-w-[940px] max-h-[26vh] lg:max-h-none aspect-[21/9]"
                  : project.aspect === "4:3"
                  ? "w-full max-w-[340px] lg:max-w-[680px] max-h-[30vh] lg:h-full lg:max-h-[calc(100vh-180px)] aspect-[4/3]"
                  : project.aspect === "1:1"
                  ? "h-[28vh] lg:h-full lg:max-h-[calc(100vh-180px)] aspect-square"
                  : project.aspect === "4:5"
                  ? "h-[30vh] lg:h-full lg:max-h-[calc(100vh-180px)] aspect-[4/5]"
                  : "h-[32vh] lg:h-full lg:max-h-[calc(100vh-180px)] aspect-[9/16]"
              }`}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={(e) => {
                  setSelectedWidgetId(null);
                  handleCanvasPointerDown(e);
                }}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
              />
              {/* Interactive On-Canvas Widget Move & Resize Handles (only when visible at currentTime!) */}
              {(selectedSlide?.widgets || [])
                .filter((w) => {
                  const sr = slideStarts.find((r) => r.id === selectedSlide?.id);
                  const localT = sr ? currentTime - sr.start : currentTime;
                  return localT >= w.startTime && localT <= w.endTime;
                })
                .map((w) => {
                const isSel = w.id === selectedWidgetId;
                return (
                  <div
                    key={w.id}
                    onPointerDown={(e) => handleWidgetDragStart(e, w, "move")}
                    style={{
                      left: `${(w.x - w.width / 2) * 100}%`,
                      top: `${(w.y - w.height / 2) * 100}%`,
                      width: `${w.width * 100}%`,
                      height: `${w.height * 100}%`,
                    }}
                    className={`absolute rounded-lg cursor-move touch-none z-10 transition-colors overflow-hidden ${
                      isSel
                        ? "border-2 border-[#F5C518] bg-[#F5C518]/5 shadow-[0_0_0_2px_rgba(0,0,0,0.5)]"
                        : "border border-dashed border-transparent hover:border-white/50"
                    }`}
                  >
                    {w.type === "htmlLayer" && w.htmlCode && (
                      <iframe
                        srcDoc={`<!doctype html><html><head><meta charset="utf-8"><style>:root,html,body{margin:0;padding:0;width:100%;height:100%;background:transparent !important;overflow:hidden;color-scheme:dark;}${
                          w.mediaMotion === "none"
                            ? "*,*::before,*::after{animation-play-state:paused !important;}"
                            : ""
                        }</style></head><body>${w.htmlCode}</body></html>`}
                        sandbox="allow-scripts"
                        title={w.title || "HTML Layer"}
                        className="w-full h-full border-0 pointer-events-none"
                        style={{
                          background: "transparent",
                          backgroundColor: "transparent",
                          colorScheme: "dark",
                          opacity: w.opacity ?? 1,
                          transform: w.rotation ? `rotate(${w.rotation}deg)` : undefined,
                        }}
                      />
                    )}
                    {w.type === "videoLayer" && w.mediaUrl && (() => {
                      const sr = slideStarts.find((r) => r.id === selectedSlide?.id);
                      const localT = sr ? currentTime - sr.start : currentTime;
                      return (
                        <VideoLayerElement
                          src={w.mediaUrl}
                          targetTime={Math.max(0, localT - w.startTime)}
                          isPlaying={isPlaying}
                          volume={w.videoVolume ?? 1}
                          muted={!!w.videoMuted}
                          opacity={w.opacity ?? 1}
                          rotation={w.rotation ?? 0}
                          noBg={w.noBg}
                        />
                      );
                    })()}
                    {isSel && (
                      <>
                        <div className="absolute -top-5 left-0 px-1.5 py-0.5 rounded bg-[#F5C518] text-black text-[9px] font-extrabold whitespace-nowrap">
                          {w.title || w.type} • {w.startTime.toFixed(1)}s–{w.endTime.toFixed(1)}s
                        </div>
                        <button
                          onPointerDown={(e) => handleWidgetDragStart(e, w, "resize")}
                          title="Drag to resize"
                          className="absolute -right-2 -bottom-2 w-4 h-4 rounded-full bg-[#F5C518] border-2 border-black cursor-nwse-resize shadow-lg"
                        />
                      </>
                    )}
                  </div>
                );
              })}
              <button
                onClick={toggleFullscreen}
                title={isFullscreen ? "Exit Fullscreen" : "Full Screen Preview"}
                className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/65 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center backdrop-blur-md transition z-20"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Playback Bar */}
          <div className="h-16 border-t border-white/10 bg-[#13151b] px-5 flex items-center gap-4 shrink-0">
            <button
              onClick={() => {
                timeRef.current = 0;
                setCurrentTime(0);
                if (voiceRef.current) voiceRef.current.currentTime = 0;
                setIsPlaying(true);
              }}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsPlaying((p) => !p)}
              className="px-4 h-9 rounded-xl bg-[#F26513] hover:bg-[#d9580e] text-white text-xs font-bold flex items-center gap-1.5"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? "Pause" : "Play"}
            </button>
            <span className="font-mono text-xs text-gray-300 shrink-0">
              {fmtTime(currentTime)} <span className="text-gray-500">/ {fmtTime(totalDuration)}</span>
            </span>
            <input
              type="range"
              min={0}
              max={totalDuration}
              step={0.05}
              value={Math.min(currentTime, totalDuration)}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                timeRef.current = v;
                setCurrentTime(v);
                if (voiceRef.current && project.voiceUrl) {
                  voiceRef.current.currentTime = v;
                }
              }}
              className="flex-1"
            />
            <button
              onClick={toggleFullscreen}
              title={isFullscreen ? "Exit Fullscreen" : "Full Screen"}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center shrink-0"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </main>

        {/* RIGHT: Draggable Widgets Library Box */}
        <aside
          className={`w-full lg:w-[300px] flex-1 lg:flex-none min-h-0 order-4 lg:order-3 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#13151b] overflow-hidden ${
            mobileTab === "edit" ? "block" : "hidden"
          } ${showRightPanel ? "lg:block" : "lg:hidden"}`}
        >
          <WidgetsPanel
            activeWidgets={selectedSlide?.widgets || []}
            selectedWidgetId={selectedWidgetId}
            onAddWidget={(type) => addWidget(type, 0.5, 0.5)}
            onAddMediaLayer={() => mediaInputRef.current?.click()}
            onAddAudioLayer={() => voiceInputRef.current?.click()}
            onAddHtmlLayer={(htmlCode, title) => {
              if (!selectedSlide) return;
              const newWidget: SlideWidget = {
                id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                type: "htmlLayer",
                title: title || "HTML Layer",
                subtitle: "Custom HTML",
                x: 0.5,
                y: 0.5,
                width: 0.6,
                height: 0.4,
                startTime: 0,
                endTime: selectedSlide.duration || 8,
                accentColor: "#10B981",
                bgColor: "transparent",
                textColor: "#FFFFFF",
                noBg: true,
                anim: "none",
                htmlCode,
              };
              setProject((p) => ({
                ...p,
                slides: p.slides.map((s) =>
                  s.id === selectedSlide.id
                    ? { ...s, widgets: [...(s.widgets || []), newWidget] }
                    : s
                ),
              }));
              setSelectedWidgetId(newWidget.id);
              setShowLeftPanel(true);
            }}
            onGenerateJobTemplate={(input, mode) => {
              const targetAspect: AspectMode = mode === "reels" ? "9:16" : "16:9";
              const generated = buildJobTemplateProject(
                { ...project, aspect: targetAspect },
                input
              );
              setProject(generated);
              setSelectedSlideId(generated.slides[0]?.id || "");
              setSelectedWidgetId(null);
              timeRef.current = 0;
              setCurrentTime(0);
              setShowLeftPanel(true);
            }}
            onMoveWidget={(widgetId, dir) => {
              if (!selectedSlide) return;
              setProject((p) => ({
                ...p,
                slides: p.slides.map((s) => {
                  if (s.id !== selectedSlide.id) return s;
                  const list = [...(s.widgets || [])];
                  const idx = list.findIndex((w) => w.id === widgetId);
                  const nextIdx = idx + dir;
                  if (idx < 0 || nextIdx < 0 || nextIdx >= list.length) return s;
                  const [moved] = list.splice(idx, 1);
                  list.splice(nextIdx, 0, moved);
                  return { ...s, widgets: list };
                }),
              }));
            }}
            onReorderWidget={(fromId, toId) => {
              if (!selectedSlide) return;
              setProject((p) => ({
                ...p,
                slides: p.slides.map((s) => {
                  if (s.id !== selectedSlide.id) return s;
                  const list = [...(s.widgets || [])];
                  const fromIdx = list.findIndex((w) => w.id === fromId);
                  const toIdx = list.findIndex((w) => w.id === toId);
                  if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return s;
                  const [moved] = list.splice(fromIdx, 1);
                  list.splice(toIdx, 0, moved);
                  return { ...s, widgets: list };
                }),
              }));
            }}
            onSelectWidget={(id) => {
              setSelectedAudio(false);
              setSelectedWidgetId(id);
              const w = (selectedSlide?.widgets || []).find((x) => x.id === id);
              const sr = slideStarts.find((r) => r.id === selectedSlide?.id);
              if (w) {
                const targetTime = (sr?.start || 0) + w.startTime;
                timeRef.current = targetTime;
                setCurrentTime(targetTime);
                if (voiceRef.current && project.voiceUrl) {
                  voiceRef.current.currentTime = targetTime;
                }
              }
              setMobileTab("slides");
            }}
            onDeleteWidget={deleteWidget}
          />
        </aside>
      </div>

      {/* VEED-style Full-Width Bottom Multi-Track Timeline */}
      <ProTimeline
        project={project}
        selectedSlideId={selectedSlideId}
        selectedWidgetId={selectedWidgetId}
        currentTime={currentTime}
        totalDuration={totalDuration}
        isPlaying={isPlaying}
        onSeek={(t) => {
          timeRef.current = t;
          setCurrentTime(t);
          if (voiceRef.current && project.voiceUrl) {
            voiceRef.current.currentTime = t;
          }
        }}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={() => {
          timeRef.current = 0;
          setCurrentTime(0);
          if (voiceRef.current) voiceRef.current.currentTime = 0;
          setIsPlaying(true);
        }}
        onSelectSlide={setSelectedSlideId}
        onSelectWidget={(id) => {
          setSelectedAudio(false);
          setSelectedWidgetId(id);
          setMobileTab("slides");
        }}
        onDeselectAll={() => {
          setSelectedWidgetId(null);
          setSelectedAudio(false);
        }}
        onSelectAudio={() => {
          setSelectedWidgetId(null);
          setSelectedAudio(true);
          setMobileTab("slides");
        }}
        selectedAudio={selectedAudio}
        audioTrimEnd={audioSettings.trimEnd}
        audioClips={audioClips}
        selectedAudioClipId={selectedAudioClipId}
        onSelectAudioClip={(id) => setSelectedAudioClipId(id)}
        onSplitAudioClip={(clipId, atSec) => {
          setAudioClips((prev) => {
            const list =
              prev.length > 0
                ? [...prev]
                : [
                    {
                      id: "aud-default",
                      name: project.voiceFileName || "Audio Track",
                      start: 0,
                      end: totalDuration,
                    },
                  ];
            const idx = list.findIndex((c) => c.id === clipId);
            const targetIdx = idx === -1 ? 0 : idx;
            const orig = list[targetIdx];
            if (atSec <= orig.start + 0.3 || atSec >= orig.end - 0.3) return list;
            const part1: AudioClipItem = { ...orig, end: atSec };
            const part2: AudioClipItem = {
              id: `aud-${Date.now()}`,
              name: orig.name,
              start: atSec,
              end: orig.end,
            };
            list.splice(targetIdx, 1, part1, part2);
            setSelectedAudioClipId(part2.id);
            return list;
          });
        }}
        onResizeAudioClip={(clipId, newEnd) => {
          setAudioClips((prev) =>
            prev.map((c) => (c.id === clipId ? { ...c, end: newEnd } : c))
          );
        }}
        onMoveAudioClip={(clipId, newStart, newEnd) => {
          setAudioClips((prev) =>
            prev.map((c) =>
              c.id === clipId ? { ...c, start: newStart, end: newEnd } : c
            )
          );
        }}
        onSplitAudio={(atSec) => {
          setAudioSettings((prev) => ({
            ...prev,
            trimEnd: Math.max(prev.trimStart + 0.5, atSec),
          }));
        }}
        onAddBlankBg={() => {
          const sl = createDefaultSlide("photo");
          sl.id = `bg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
          sl.duration = 5;
          sl.headline = "";
          sl.kicker = "";
          sl.subtitle = "";
          sl.pillText = "";
          sl.captionText = "";
          sl.points = [];
          setProject((p) => ({ ...p, slides: [...p.slides, sl] }));
          setSelectedSlideId(sl.id);
        }}
        onSplitSlide={(slideId, splitLocal) => {
          setProject((p) => {
            const idx = p.slides.findIndex((s) => s.id === slideId);
            if (idx === -1) return p;
            const orig = p.slides[idx];
            const dur1 = Math.max(1, Number(splitLocal.toFixed(1)));
            const dur2 = Math.max(1, Number((orig.duration - dur1).toFixed(1)));
            const part1 = { ...orig, duration: dur1 };
            const part2 = {
              ...orig,
              id: `bg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              duration: dur2,
              widgets: [],
            };
            const next = [...p.slides];
            next.splice(idx, 1, part1, part2);
            return { ...p, slides: next };
          });
        }}
        onSplitWidget={(slideId, widgetId, splitLocal) => {
          setProject((p) => ({
            ...p,
            slides: p.slides.map((s) => {
              if (s.id !== slideId) return s;
              const list = s.widgets || [];
              const idx = list.findIndex((w) => w.id === widgetId);
              if (idx === -1) return s;
              const orig = list[idx];
              if (splitLocal <= orig.startTime + 0.2 || splitLocal >= orig.endTime - 0.2) return s;
              const part1: SlideWidget = { ...orig, endTime: splitLocal };
              const part2: SlideWidget = {
                ...orig,
                id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                startTime: splitLocal,
              };
              const next = [...list];
              next.splice(idx, 1, part1, part2);
              return { ...s, widgets: next };
            }),
          }));
        }}
        onUpdateWidgetTiming={(slideId, widgetId, startTime, endTime) => {
          setProject((p) => ({
            ...p,
            slides: p.slides.map((s) =>
              s.id !== slideId
                ? s
                : {
                    ...s,
                    widgets: (s.widgets || []).map((w) =>
                      w.id === widgetId ? { ...w, startTime, endTime } : w
                    ),
                  }
            ),
          }));
        }}
        onMoveWidgetToSlide={(fromSlideId, toSlideId, widgetId, newStartTime, newEndTime) => {
          setProject((p) => {
            const fromSlide = p.slides.find((s) => s.id === fromSlideId);
            const movedWidget = fromSlide?.widgets?.find((w) => w.id === widgetId);
            if (!movedWidget) return p;
            const updatedWidget = {
              ...movedWidget,
              startTime: newStartTime,
              endTime: newEndTime,
            };
            return {
              ...p,
              slides: p.slides.map((s) => {
                if (s.id === fromSlideId) {
                  return {
                    ...s,
                    widgets: (s.widgets || []).filter((w) => w.id !== widgetId),
                  };
                }
                if (s.id === toSlideId) {
                  return {
                    ...s,
                    widgets: [...(s.widgets || []), updatedWidget],
                  };
                }
                return s;
              }),
            };
          });
        }}
        onReorderSlides={(fromIdx, toIdx) => {
          setProject((p) => {
            if (
              fromIdx < 0 ||
              toIdx < 0 ||
              fromIdx >= p.slides.length ||
              toIdx >= p.slides.length ||
              fromIdx === toIdx
            ) {
              return p;
            }
            const next = [...p.slides];
            const [moved] = next.splice(fromIdx, 1);
            next.splice(toIdx, 0, moved);
            return { ...p, slides: next };
          });
        }}
        onMoveWidgetLayer={(slideId, widgetId, dir) => {
          setProject((p) => ({
            ...p,
            slides: p.slides.map((s) => {
              if (s.id !== slideId) return s;
              const list = [...(s.widgets || [])];
              const idx = list.findIndex((w) => w.id === widgetId);
              if (idx === -1) return s;
              const cur = list[idx];
              const nextLane = Math.max(0, (typeof cur.laneIndex === "number" ? cur.laneIndex : 0) + dir);
              list[idx] = { ...cur, laneIndex: nextLane };
              const nextIdx = Math.max(0, Math.min(list.length - 1, idx + dir));
              if (nextIdx !== idx) {
                const [item] = list.splice(idx, 1);
                list.splice(nextIdx, 0, item);
              }
              return { ...s, widgets: list };
            }),
          }));
        }}
        onReorderWidgetLayer={(slideId, fromId, toId) => {
          setProject((p) => ({
            ...p,
            slides: p.slides.map((s) => {
              if (s.id !== slideId) return s;
              const list = [...(s.widgets || [])];
              const fromIdx = list.findIndex((w) => w.id === fromId);
              const toIdx = list.findIndex((w) => w.id === toId);
              if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return s;
              const [moved] = list.splice(fromIdx, 1);
              list.splice(toIdx, 0, moved);
              return { ...s, widgets: list };
            }),
          }));
        }}
        onResizeSlideDuration={(slideId, newDuration) =>
          updateSlide(slideId, { duration: newDuration })
        }
        onDuplicateSlide={duplicateSlide}
        onDeleteSlide={deleteSlide}
        onDeleteWidget={deleteWidget}
        onDeleteAudioClip={(clipId) => {
          setAudioClips((prev) => {
            const next = clipId ? prev.filter((c) => c.id !== clipId) : [];
            if (next.length === 0) {
              setProject((p) => ({ ...p, voiceUrl: null, voiceFileName: null }));
              if (voiceRef.current) {
                voiceRef.current.pause();
                voiceRef.current.currentTime = 0;
              }
            }
            return next;
          });
          setSelectedAudioClipId(null);
          setSelectedAudio(false);
        }}
        onDropNewWidget={(wType, globalTimeSec, laneIndex) => {
          const allTpls = [...WIDGET_TEMPLATES, ...WIDGET_3D_TEMPLATES];
          const tpl = allTpls.find((t) => t.type === wType);
          if (!tpl) return;
          const sr =
            slideStarts.find((r) => globalTimeSec >= r.start && globalTimeSec < r.end) ||
            slideStarts.find((r) => r.id === selectedSlideId) ||
            slideStarts[0];
          const targetSlide = project.slides.find((s) => s.id === sr?.id) || selectedSlide;
          if (!targetSlide || !sr) return;
          const localStart = Math.max(0, Math.min(targetSlide.duration - 0.5, globalTimeSec - sr.start));
          const w = tpl.create(0.5, 0.5, targetSlide.duration);
          const defaultLen = Math.min(5, Math.max(1, targetSlide.duration - localStart));
          const placed: SlideWidget = {
            ...w,
            startTime: Math.round(localStart * 10) / 10,
            endTime: Math.round(Math.min(targetSlide.duration, localStart + defaultLen) * 10) / 10,
            ...(typeof laneIndex === "number" ? { laneIndex } : {}),
          };
          setProject((p) => ({
            ...p,
            slides: p.slides.map((s) =>
              s.id === targetSlide.id
                ? { ...s, widgets: [...(s.widgets || []), placed] }
                : s
            ),
          }));
          setSelectedSlideId(targetSlide.id);
          setSelectedWidgetId(placed.id);
          setShowLeftPanel(true);
          timeRef.current = sr.start + placed.startTime;
          setCurrentTime(sr.start + placed.startTime);
        }}
      />

      {/* Auto Job / Scheme Motion Video Generator Modal */}
      {showAutoModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#13151b] border border-white/15 p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-amber-300">
                ⚡ Auto Motion Video Generator
              </h3>
              <button
                onClick={() => setShowAutoModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-300">
                Post Link (mahitichakra.in)
              </label>
              <input
                type="url"
                value={autoUrl}
                onChange={(e) => setAutoUrl(e.target.value)}
                placeholder="https://mahitichakra.in/..."
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-300">
                ಅಥವಾ Job Details Text Paste ಮಾಡಿ
              </label>
              <textarea
                rows={4}
                value={autoText}
                onChange={(e) => setAutoText(e.target.value)}
                placeholder="Belagavi Court Recruitment 2026 | 150 ಹುದ್ದೆಗಳು | SSLC ಪಾಸು | ವೇತನ ₹27,000+ | ಕೊನೆಯ ದಿನಾಂಕ: 30-01-2026..."
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              disabled={autoLoading}
              onClick={async () => {
                setAutoLoading(true);
                try {
                  let title = autoText.split("\n")[0]?.trim() || "ಹೊಸ ಸರ್ಕಾರಿ ನೇಮಕಾತಿ 2026";
                  let description = autoText;
                  let bullets = autoText
                    .split(/[\n|]+/)
                    .map((x) => x.trim())
                    .filter((x) => x.length > 4);
                  let imageUrl: string | null = null;

                  if (autoUrl.trim().startsWith("http")) {
                    const res = await fetch("/api/fetch-post", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ url: autoUrl.trim() }),
                    });
                    if (res.ok) {
                      const data = await res.json();
                      if (data.title) title = data.title;
                      if (data.description) description = data.description;
                      if (Array.isArray(data.bullets) && data.bullets.length > 0) {
                        bullets = data.bullets;
                      }
                      if (data.image) imageUrl = data.image;
                    }
                  }

                  const slides = generateAutoJobSlides({
                    title,
                    description,
                    bullets,
                    imageUrl,
                    watermark: project.watermark || "mahitichakra.in",
                  });

                  setProject((p) => ({
                    ...p,
                    name: title.slice(0, 48),
                    slides,
                    updatedAt: Date.now(),
                  }));
                  setSelectedSlideId(slides[0].id);
                  setSelectedWidgetId(null);
                  timeRef.current = 0;
                  setCurrentTime(0);
                  setShowAutoModal(false);
                } finally {
                  setAutoLoading(false);
                }
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#F26513] to-[#F5C518] hover:opacity-95 text-black text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              {autoLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Generating Motion Video...
                </>
              ) : (
                "⚡ Generate Full Motion Video"
              )}
            </button>
          </div>
        </div>
      )}

      {/* Background & Video Length Modal */}
      {showThemeModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#13151b] border border-white/15 p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white">🎨 Background &amp; Video Length</h3>
              <button
                onClick={() => setShowThemeModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. Total Video Length Selector */}
            <div className="p-3 rounded-xl bg-black/35 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-300">
                  ⏱ Total Video Length
                </span>
                <span className="text-[10px] font-mono text-gray-300">
                  Current: {fmtTime(totalDuration)}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {[
                  { label: "15s", sec: 15 },
                  { label: "30s", sec: 30 },
                  { label: "60s", sec: 60 },
                  { label: "2m", sec: 120 },
                  { label: "5m", sec: 300 },
                  { label: "10m", sec: 600 },
                ].map((preset) => (
                  <button
                    key={preset.sec}
                    onClick={() => {
                      const count = Math.max(1, project.slides.length);
                      const each = Math.max(2, Number((preset.sec / count).toFixed(1)));
                      setProject((p) => ({
                        ...p,
                        slides: p.slides.map((s) => ({ ...s, duration: each })),
                      }));
                    }}
                    className={`py-1.5 rounded-lg border text-[10px] font-extrabold transition ${
                      Math.abs(totalDuration - preset.sec) < 2
                        ? "bg-[#F26513] border-[#F26513] text-white"
                        : "bg-black/40 border-white/10 text-gray-300 hover:border-white/30"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Multiple Backgrounds + Individual Duration */}
            <div className="p-3 rounded-xl bg-black/35 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-white">
                  Multiple Backgrounds ({project.slides.length})
                </span>
                <button
                  onClick={() => {
                    const ns = createDefaultSlide("photo");
                    ns.duration = 5;
                    setProject((p) => ({ ...p, slides: [...p.slides, ns] }));
                    setSelectedSlideId(ns.id);
                  }}
                  className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold"
                >
                  + Add BG
                </button>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {project.slides.map((sl, idx) => (
                  <div
                    key={sl.id}
                    className={`flex items-center justify-between gap-2 p-2 rounded-lg border ${
                      sl.id === selectedSlideId
                        ? "bg-[#F26513]/15 border-[#F26513]"
                        : "bg-black/40 border-white/10"
                    }`}
                  >
                    <button
                      onClick={() => setSelectedSlideId(sl.id)}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="text-[10px] font-bold text-white truncate">
                        BG {idx + 1}: {sl.headline || sl.kicker || "Background"}
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        min={1}
                        max={300}
                        step={0.5}
                        value={sl.duration}
                        onChange={(e) =>
                          updateSlide(sl.id, {
                            duration: Math.max(1, parseFloat(e.target.value) || 5),
                          })
                        }
                        className="w-14 rounded bg-black/60 border border-white/20 px-1.5 py-0.5 text-[10px] text-center font-mono"
                      />
                      <span className="text-[9px] text-gray-400">s</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Theme Palettes */}
            <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
              {Object.values(THEME_PALETTES).map((tp) => (
                <button
                  key={tp.id}
                  onClick={() => {
                    setProject((p) => ({ ...p, theme: tp.id }));
                  }}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    project.theme === tp.id
                      ? "border-white ring-2 ring-[#F26513]"
                      : "border-white/10 hover:border-white/30"
                  }`}
                  style={{ background: tp.bgBase }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: tp.accent }}
                    />
                    <span
                      className="text-[11px] font-bold truncate"
                      style={{ color: tp.textPrimary }}
                    >
                      {tp.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom Background Color & Image Upload */}
            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-300 font-semibold">Custom BG Color</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={project.customBgColor || THEME_PALETTES[project.theme].bgBase}
                    onChange={(e) => setProject((p) => ({ ...p, customBgColor: e.target.value }))}
                    className="w-8 h-6 rounded bg-transparent cursor-pointer"
                  />
                  {project.customBgColor && (
                    <button
                      onClick={() => setProject((p) => ({ ...p, customBgColor: undefined }))}
                      className="text-gray-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <input
                ref={customBgInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleCustomBgUpload(f);
                }}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => customBgInputRef.current?.click()}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#F26513] hover:bg-[#d9580e] text-white text-xs font-extrabold truncate"
                >
                  {project.customBgFileName
                    ? `BG: ${project.customBgFileName}`
                    : "📤 Upload Custom BG Image"}
                </button>
                {project.customBgImageUrl && (
                  <button
                    onClick={() =>
                      setProject((p) => ({
                        ...p,
                        customBgImageUrl: null,
                        customBgFileName: null,
                      }))
                    }
                    className="px-3 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-red-200 text-xs font-bold"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Saved Drafts Library Modal */}
      {showDrafts && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#13151b] border border-white/15 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-white">📂 Saved Video Drafts</h3>
              <button
                onClick={() => setShowDrafts(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                onClick={handleNewProject}
                className="py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> New Project
              </button>
              <button
                onClick={() => handleSave()}
                className="py-2 rounded-xl bg-[#F26513] hover:bg-[#d9580e] text-white text-xs font-bold"
              >
                + Save Current
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {drafts.length === 0 ? (
                <div className="text-center text-xs text-gray-500 py-6">
                  No drafts saved yet. Click Save Draft above!
                </div>
              ) : (
                drafts.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/40 border border-white/10"
                  >
                    <button
                      onClick={() => {
                        setProject(d);
                        setSelectedSlideId(d.slides[0]?.id || "");
                        timeRef.current = 0;
                        setCurrentTime(0);
                        setShowDrafts(false);
                      }}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="text-xs font-bold text-white truncate">{d.name}</div>
                      <div className="text-[10px] text-gray-400">
                        {d.slides.length} slides • {new Date(d.updatedAt).toLocaleString()}
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        const next = drafts.filter((x) => x.id !== d.id);
                        saveDraftsList(next);
                        setDrafts(next);
                      }}
                      className="p-1.5 text-gray-400 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
