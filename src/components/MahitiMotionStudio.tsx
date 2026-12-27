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
  THEME_PALETTES,
  TransitionStyle,
} from "@/types/motion";
import { renderMotionFrame } from "@/lib/motionRenderer";
import { playSFX, SFX_OPTIONS, SFXType } from "@/lib/sfxEngine";
import { createLicHfl5MinProject } from "@/lib/licHflPreset";
import { createMotivation10MinProject } from "@/lib/motivation10MinPreset";

const STORAGE_KEY = "mahiti_motion_project_v8";
const DRAFTS_KEY = "mahiti_motion_drafts_v1";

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
  const [project, setProject] = useState<MotionProject>(() => createMotivation10MinProject());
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
  const dragTextRef = useRef<{ id: string; startX: number; startY: number; ox: number; oy: number } | null>(null);

  const projectRef = useRef(project);
  projectRef.current = project;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const timeRef = useRef(currentTime);
  timeRef.current = currentTime;
  const isExportingRef = useRef(false);
  const lastSlideIdPlayedRef = useRef<string | null>(null);

  const totalDuration = useMemo(
    () => project.slides.reduce((sum, s) => sum + Math.max(1, s.duration), 0),
    [project.slides]
  );

  const selectedSlide =
    project.slides.find((s) => s.id === selectedSlideId) || project.slides[0];

  // Slide timing lookup
  const slideStarts = useMemo(() => {
    let acc = 0;
    return project.slides.map((sl) => {
      const start = acc;
      acc += sl.duration;
      return { id: sl.id, start, end: acc };
    });
  }, [project.slides]);

  // Load saved project + drafts on mount
  useEffect(() => {
    setDrafts(loadSavedDrafts());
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
  }, []);

  // Auto-save quietly
  useEffect(() => {
    const t = window.setTimeout(() => {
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
    }, 900);
    return () => window.clearTimeout(t);
  }, [project]);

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
        // MASTER AUDIO CLOCK: lock canvas frame directly to voiceover when playing!
        const vEl = voiceRef.current;
        if (
          !isExportingRef.current &&
          vEl &&
          proj.voiceUrl &&
          !vEl.paused &&
          !vEl.ended &&
          isFinite(vEl.currentTime)
        ) {
          nextT = vEl.currentTime;
        }
        if (nextT >= tot) {
          nextT = isExportingRef.current ? tot : 0;
          if (!isExportingRef.current && vEl) {
            vEl.currentTime = 0;
          }
        }
        timeRef.current = nextT;

        // Only update React slider/timer every ~120ms so UI stays buttery smooth!
        if (now - lastUiSync > 120) {
          lastUiSync = now;
          setCurrentTime(nextT);
        }

        // Auto-trigger built-in Motion SFX on slide transition!
        if (!isExportingRef.current) {
          let accS = 0;
          for (const sl of proj.slides) {
            if (nextT < accS + sl.duration) {
              if (lastSlideIdPlayedRef.current !== sl.id) {
                lastSlideIdPlayedRef.current = sl.id;
                if (sl.sfx && sl.sfx !== "none") {
                  playSFX(sl.sfx, proj.sfxVolume ?? 0.65);
                }
              }
              break;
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

      // Mix ElevenLabs voiceover / BGM / ALL Slide SFX into exported WebM!
      let audioCtx: AudioContext | null = null;
      const mixNodes: AudioBufferSourceNode[] = [];
      const hasSfx = project.slides.some((sl) => sl.sfx && sl.sfx !== "none");
      if (project.voiceUrl || project.bgmUrl || hasSfx) {
        try {
          audioCtx = new AudioContext();
          const dest = audioCtx.createMediaStreamDestination();

          // Schedule every slide's built-in SFX at its exact start time!
          if (hasSfx) {
            let offsetSec = 0;
            for (const sl of project.slides) {
              if (sl.sfx && sl.sfx !== "none") {
                playSFX(sl.sfx, project.sfxVolume ?? 0.65, audioCtx, dest, offsetSec);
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
        ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((m) =>
          MediaRecorder.isTypeSupported(m)
        ) || "";

      const recorder = new MediaRecorder(combinedStream, {
        mimeType: mime || undefined,
        videoBitsPerSecond: project.quality === "4k" ? 20_000_000 : 8_000_000,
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
      a.download = `${project.name.replace(/\s+/g, "_")}_${project.quality}.webm`;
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
            onChange={(e) =>
              setProject((p) => ({ ...p, aspect: e.target.value as AspectMode }))
            }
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
            📁 <span className="hidden sm:inline">Drafts ({drafts.length})</span>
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

        {/* LEFT: Global Theme + ElevenLabs Voice + Slides Storyboard */}
        <aside
          className={`w-full lg:w-[290px] flex-1 lg:flex-none min-h-0 order-3 lg:order-1 border-t lg:border-t-0 lg:border-r border-white/10 bg-[#13151b] flex flex-col overflow-y-auto lg:overflow-hidden ${
            mobileTab === "slides" || mobileTab === "audio" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div
            className={`p-3 border-b border-white/10 space-y-2.5 ${
              mobileTab === "audio" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="text-[11px] font-bold text-gray-300 uppercase tracking-wide">
              Global Theme Style
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.values(THEME_PALETTES).map((tp) => (
                <button
                  key={tp.id}
                  onClick={() => setProject((p) => ({ ...p, theme: tp.id }))}
                  className={`p-2 rounded-xl border text-left transition ${
                    project.theme === tp.id
                      ? "border-white ring-1 ring-white/40"
                      : "border-white/10 hover:border-white/30"
                  }`}
                  style={{ background: tp.bgBase }}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: tp.accent }}
                    />
                    <span
                      className="text-[10px] font-bold truncate"
                      style={{ color: tp.textPrimary }}
                    >
                      {tp.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom Background Color / Image */}
            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-gray-400 font-semibold">Custom BG Color</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={project.customBgColor || THEME_PALETTES[project.theme].bgBase}
                    onChange={(e) => setProject((p) => ({ ...p, customBgColor: e.target.value }))}
                    className="w-7 h-5 rounded bg-transparent cursor-pointer"
                  />
                  {project.customBgColor && (
                    <button
                      onClick={() => setProject((p) => ({ ...p, customBgColor: undefined }))}
                      className="text-gray-400 hover:text-white"
                    >
                      <X className="w-3 h-3" />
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
              <div className="flex gap-1">
                <button
                  onClick={() => customBgInputRef.current?.click()}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-semibold truncate"
                >
                  {project.customBgFileName ? `BG: ${project.customBgFileName}` : "+ Custom BG Image"}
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
                    className="px-2 rounded-lg bg-red-500/20 text-red-300"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Ready Video Presets (10-Min Motivation + 5-Min LIC HFL + Blank) */}
            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <button
                onClick={() => {
                  const p = createMotivation10MinProject();
                  setProject(p);
                  setSelectedSlideId(p.slides[0].id);
                  timeRef.current = 0;
                  setCurrentTime(0);
                }}
                className="w-full py-1.5 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-[10px] font-extrabold"
              >
                🔥 10-Min Motivation Documentary
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => {
                    const p = createLicHfl5MinProject();
                    setProject(p);
                    setSelectedSlideId(p.slides[0].id);
                    timeRef.current = 0;
                    setCurrentTime(0);
                  }}
                  className="py-1.5 px-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/40 text-blue-200 text-[10px] font-bold"
                >
                  🎬 LIC HFL 5-Min
                </button>
                <button
                  onClick={() => {
                    const p = createInitialMotionProject();
                    setProject(p);
                    setSelectedSlideId(p.slides[0].id);
                    timeRef.current = 0;
                    setCurrentTime(0);
                  }}
                  className="py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-[10px] font-bold"
                >
                  ✨ Blank Demo
                </button>
              </div>
            </div>

            {/* Host / Avatar Cutout PNG (Growthesh Statue Host style!) */}
            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-amber-300 font-bold flex items-center gap-1">
                  <UserCircle2 className="w-3.5 h-3.5" /> Host Avatar PNG
                </span>
                {project.hostImageUrl && (
                  <button
                    onClick={() =>
                      setProject((p) => ({
                        ...p,
                        hostImageUrl: null,
                        hostFileName: null,
                      }))
                    }
                    className="text-red-400 hover:underline"
                  >
                    remove
                  </button>
                )}
              </div>
              <input
                ref={hostInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const url = URL.createObjectURL(f);
                  setProject((p) => ({ ...p, hostImageUrl: url, hostFileName: f.name }));
                }}
              />
              <button
                onClick={() => hostInputRef.current?.click()}
                className="w-full py-1.5 px-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 text-[10px] font-bold truncate"
              >
                {project.hostFileName ? `Host: ${project.hostFileName}` : "+ Upload Host Cutout (PNG)"}
              </button>
              {project.hostImageUrl && (
                <div className="grid grid-cols-2 gap-1.5 items-center text-[10px]">
                  <select
                    value={project.hostSide || "right"}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        hostSide: e.target.value as "left" | "right",
                      }))
                    }
                    className="rounded bg-black/50 border border-white/15 px-1.5 py-1"
                  >
                    <option value="right">Right Side</option>
                    <option value="left">Left Side</option>
                  </select>
                  <input
                    type="range"
                    min={0.5}
                    max={1.3}
                    step={0.05}
                    value={project.hostScale ?? 1}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, hostScale: parseFloat(e.target.value) }))
                    }
                  />
                </div>
              )}
            </div>

            {/* ElevenLabs Voiceover Upload */}
            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <input
                ref={voiceInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleVoiceUpload(f);
                }}
              />
              <button
                onClick={() => voiceInputRef.current?.click()}
                className="w-full py-2 px-2.5 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-400/40 text-orange-200 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Mic className="w-3.5 h-3.5" />
                {project.voiceFileName
                  ? `🎙️ ${project.voiceFileName.slice(0, 18)}${voiceDuration ? ` (${fmtTime(voiceDuration)})` : ""}`
                  : "Upload ElevenLabs Voice"}
              </button>

              {project.voiceUrl && (
                <button
                  onClick={handleAutoSyncToVoice}
                  className="w-full py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-[10px] font-extrabold flex items-center justify-center gap-1"
                >
                  ⚡ Auto-Sync All Slides to Voice Length
                </button>
              )}

              {/* Quick Snappy Pacing Button */}
              <button
                onClick={() =>
                  setProject((prev) => ({
                    ...prev,
                    slides: prev.slides.map((sl) => ({ ...sl, duration: 12 })),
                  }))
                }
                className="w-full py-1.5 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 text-[10px] font-bold flex items-center justify-center gap-1"
              >
                ⏱️ Set Fast Engaging Pace (12s / slide)
              </button>

              {/* Paste Script -> Auto-Subtitles (100% Free, Zero API!) */}
              <div className="pt-2 border-t border-white/10 space-y-1.5">
                <div className="text-[10px] font-bold text-amber-300">
                  📝 Paste Script → Auto-Subtitles
                </div>
                <textarea
                  rows={3}
                  value={rawScript}
                  onChange={(e) => setRawScript(e.target.value)}
                  placeholder="ElevenLabs ಕನ್ನಡ ಸ್ಕ್ರಿಪ್ಟ್ ಇಲ್ಲಿ ಪೇಸ್ಟ್ ಮಾಡಿ..."
                  className="w-full rounded-lg bg-black/50 border border-white/15 focus:border-amber-400 px-2 py-1.5 text-[11px] text-white focus:outline-none"
                />
                <button
                  onClick={handleGenerateSubtitlesFromScript}
                  className="w-full py-1.5 px-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-95 text-black text-[10px] font-extrabold"
                >
                  {scriptDone
                    ? "✅ Subtitles & Timing Applied!"
                    : "✨ Auto-Generate Subtitles (All Slides)"}
                </button>
              </div>

              <input
                ref={bgmInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleBgmUpload(f);
                }}
              />
              <button
                onClick={() => bgmInputRef.current?.click()}
                className="w-full py-1.5 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-[11px] font-medium flex items-center justify-center gap-1.5"
              >
                <Music className="w-3 h-3" />
                {project.bgmFileName ? `🎵 ${project.bgmFileName.slice(0, 20)}` : "+ Soft Background Music"}
              </button>
            </div>
          </div>

          {/* Slides List */}
          <div
            className={`lg:flex-1 lg:overflow-y-auto p-3 space-y-2 ${
              mobileTab === "slides" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold text-gray-300 uppercase">
                Slides ({project.slides.length}) • {fmtTime(totalDuration)}
              </span>
              <button
                onClick={() => addSlide("photo")}
                className="px-2 py-1 rounded-lg bg-[#F26513] hover:bg-[#d9580e] text-white text-[10px] font-bold flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>

            {project.slides.map((sl, idx) => {
              const meta = slideStarts[idx];
              const pal = THEME_PALETTES[sl.themeOverride || project.theme];
              const active = sl.id === selectedSlide?.id;
              return (
                <div
                  key={sl.id}
                  onClick={() => jumpToSlide(sl.id)}
                  className={`cursor-pointer p-2.5 rounded-xl border transition ${
                    active
                      ? "bg-white/10 border-[#F26513] ring-1 ring-[#F26513]/40"
                      : "bg-black/30 border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold text-gray-400">
                      #{idx + 1} • {sl.layout.toUpperCase()}
                    </span>
                    <span className="text-[10px] font-mono text-[#B6E62E]">
                      {fmtTime(meta.start)}–{fmtTime(meta.end)}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    {sl.headline || sl.kicker || "Untitled Slide"}
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span
                      className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                      style={{ background: pal.bgBase, color: pal.accent }}
                    >
                      {pal.label}
                    </span>
                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => moveSlide(sl.id, -1)}
                        className="p-1 text-gray-400 hover:text-white"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => moveSlide(sl.id, 1)}
                        className="p-1 text-gray-400 hover:text-white"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => duplicateSlide(sl)}
                        className="p-1 text-gray-400 hover:text-white"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => deleteSlide(sl.id)}
                        className="p-1 text-gray-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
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
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
              />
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

        {/* RIGHT: Focused Slide Editor (Scrolls independently on mobile!) */}
        {selectedSlide && (
          <aside
            className={`w-full lg:w-[330px] flex-1 lg:flex-none min-h-0 order-4 lg:order-3 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#13151b] overflow-y-auto p-4 space-y-4 ${
              mobileTab === "edit" ? "block" : "hidden lg:block"
            }`}
          >
            <div>
              <h2 className="text-sm font-extrabold text-white mb-2">Edit Slide</h2>
              <div className="grid grid-cols-3 gap-1.5">
                {LAYOUT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => updateSlide(selectedSlide.id, { layout: opt.id })}
                      className={`p-2 rounded-xl border text-center flex flex-col items-center gap-1 transition ${
                        selectedSlide.layout === opt.id
                          ? "bg-[#F26513]/20 border-[#F26513] text-white"
                          : "bg-black/30 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-semibold leading-tight">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration & Transition */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Slide Duration (sec)</label>
                <input
                  type="number"
                  min={2}
                  max={60}
                  step={0.5}
                  value={selectedSlide.duration}
                  onChange={(e) =>
                    updateSlide(selectedSlide.id, {
                      duration: Math.max(2, parseFloat(e.target.value) || 5),
                    })
                  }
                  className="w-full rounded-lg bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Text Animation</label>
                <select
                  value={selectedSlide.transition}
                  onChange={(e) =>
                    updateSlide(selectedSlide.id, {
                      transition: e.target.value as TransitionStyle,
                    })
                  }
                  className="w-full rounded-lg bg-black/40 border border-white/15 px-2 py-1.5 text-xs"
                >
                  <option value="blurFade">Soft Blur Fade</option>
                  <option value="elasticPop">Elastic Pop Spring</option>
                  <option value="flipUp">Flip Up Reveal</option>
                  <option value="blurSlide">Blur Slide In</option>
                  <option value="glowPulse">Glow Pulse Alive</option>
                  <option value="slideSoft">Smooth Slide Up</option>
                  <option value="slideLeft">Slide In Left</option>
                  <option value="zoomSoft">Soft Cinema Zoom</option>
                  <option value="typeReveal">Type Reveal</option>
                  <option value="typewriter">Text Writing (Typewriter)</option>
                  <option value="fade">Classic Fade</option>
                </select>
              </div>
            </div>

            {/* Built-in Motion Sound Effect (SFX) per Slide */}
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5" /> Slide Motion SFX
                </span>
                <button
                  onClick={() =>
                    playSFX(selectedSlide.sfx || "whoosh", project.sfxVolume ?? 0.65)
                  }
                  className="text-[9px] px-2 py-0.5 rounded bg-amber-400 text-black font-extrabold"
                >
                  ▶ Test Sound
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={selectedSlide.sfx || "none"}
                  onChange={(e) => {
                    const sfx = e.target.value as SFXType;
                    updateSlide(selectedSlide.id, { sfx });
                    if (sfx !== "none") playSFX(sfx, project.sfxVolume ?? 0.65);
                  }}
                  className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[10px]"
                >
                  {SFX_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.emoji} {opt.label}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 px-1">
                  <span className="text-[9px] text-gray-400">Vol</span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={project.sfxVolume ?? 0.65}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, sfxVolume: parseFloat(e.target.value) }))
                    }
                  />
                </div>
              </div>
            </div>

            {/* Documentary Global Toggles */}
            <div className="grid grid-cols-4 gap-1 text-[9px]">
              <button
                onClick={() =>
                  setProject((p) => ({ ...p, showStepper: !p.showStepper }))
                }
                className={`py-1.5 rounded-lg border font-bold ${
                  project.showStepper
                    ? "bg-amber-400/25 border-amber-300 text-amber-200"
                    : "bg-black/30 border-white/10 text-gray-500"
                }`}
              >
                Stepper
              </button>
              <button
                onClick={() =>
                  setProject((p) => ({ ...p, showProgressBar: p.showProgressBar === false }))
                }
                className={`py-1.5 rounded-lg border font-semibold ${
                  project.showProgressBar !== false
                    ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                    : "bg-black/30 border-white/10 text-gray-500"
                }`}
              >
                Progress
              </button>
              <button
                onClick={() =>
                  setProject((p) => ({ ...p, showVignette: p.showVignette === false }))
                }
                className={`py-1.5 rounded-lg border font-semibold ${
                  project.showVignette !== false
                    ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                    : "bg-black/30 border-white/10 text-gray-500"
                }`}
              >
                Vignette
              </button>
              <button
                onClick={() =>
                  setProject((p) => ({ ...p, showChapterTag: p.showChapterTag === false }))
                }
                className={`py-1.5 rounded-lg border font-semibold ${
                  project.showChapterTag !== false
                    ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                    : "bg-black/30 border-white/10 text-gray-500"
                }`}
              >
                Chapter
              </button>
            </div>

            {/* Extra Visual Graphics & VFX Toggles */}
            <div className="grid grid-cols-2 gap-1 text-[9px]">
              <button
                onClick={() =>
                  setProject((p) => ({ ...p, showHudFrame: !p.showHudFrame }))
                }
                className={`py-1.5 rounded-lg border font-bold ${
                  project.showHudFrame
                    ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                    : "bg-black/30 border-white/10 text-gray-500"
                }`}
              >
                ⬚ Cinema HUD Frame
              </button>
              <button
                onClick={() =>
                  setProject((p) => ({ ...p, showFilmGrain: !p.showFilmGrain }))
                }
                className={`py-1.5 rounded-lg border font-bold ${
                  project.showFilmGrain
                    ? "bg-amber-500/20 border-amber-400 text-amber-200"
                    : "bg-black/30 border-white/10 text-gray-500"
                }`}
              >
                📽️ 35mm Film Grain
              </button>
            </div>

            {/* Custom Headline/Body Size, Accent Color & Alignment */}
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-300 uppercase">Custom Style</span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: "left", icon: AlignLeft },
                      { id: "center", icon: AlignCenter },
                      { id: "right", icon: AlignRight },
                    ] as const
                  ).map((al) => {
                    const AIcon = al.icon;
                    return (
                      <button
                        key={al.id}
                        onClick={() => updateSlide(selectedSlide.id, { textAlign: al.id })}
                        className={`p-1 rounded ${
                          (selectedSlide.textAlign || "left") === al.id
                            ? "bg-[#F26513] text-white"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        <AIcon className="w-3 h-3" />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-gray-400">
                    Headline ({Math.round((selectedSlide.headlineScale ?? 1) * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0.6}
                    max={1.55}
                    step={0.05}
                    value={selectedSlide.headlineScale ?? 1}
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, { headlineScale: parseFloat(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400">
                    Body ({Math.round((selectedSlide.bodyScale ?? 1) * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0.7}
                    max={1.45}
                    step={0.05}
                    value={selectedSlide.bodyScale ?? 1}
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, { bodyScale: parseFloat(e.target.value) })
                    }
                  />
                </div>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-gray-400">Custom Accent Color</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={
                      selectedSlide.customAccent ||
                      THEME_PALETTES[selectedSlide.themeOverride || project.theme].accent
                    }
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, { customAccent: e.target.value })
                    }
                    className="w-7 h-5 rounded bg-transparent cursor-pointer"
                  />
                  {selectedSlide.customAccent && (
                    <button
                      onClick={() => updateSlide(selectedSlide.id, { customAccent: undefined })}
                      className="text-gray-400 hover:text-white underline"
                    >
                      reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Global Animation Speed & Font */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-gray-400">
                  Anim Speed ({project.transitionSpeed.toFixed(1)}x)
                </span>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={project.transitionSpeed}
                  onChange={(e) =>
                    setProject((p) => ({ ...p, transitionSpeed: parseFloat(e.target.value) }))
                  }
                />
              </div>
              <div>
                <span className="text-[10px] text-gray-400">
                  Card Delay ({project.staggerDelay.toFixed(2)}s)
                </span>
                <input
                  type="range"
                  min={0.15}
                  max={1.0}
                  step={0.05}
                  value={project.staggerDelay}
                  onChange={(e) =>
                    setProject((p) => ({ ...p, staggerDelay: parseFloat(e.target.value) }))
                  }
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-gray-400 block mb-1">Slide Theme Override</label>
              <select
                value={selectedSlide.themeOverride || ""}
                onChange={(e) =>
                  updateSlide(selectedSlide.id, {
                    themeOverride: (e.target.value || undefined) as MotionTheme | undefined,
                  })
                }
                className="w-full rounded-lg bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs"
              >
                <option value="">Use Global Theme</option>
                {Object.values(THEME_PALETTES).map((tp) => (
                  <option key={tp.id} value={tp.id}>
                    {tp.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] text-gray-400 block mb-1">Font Style</label>
              <select
                value={project.fontFamily}
                onChange={(e) => setProject((p) => ({ ...p, fontFamily: e.target.value }))}
                className="w-full rounded-lg bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs"
              >
                {FONT_CHOICES.map((fc) => (
                  <option key={fc.value} value={fc.value}>
                    {fc.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Text Fields */}
            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Small Top Line (Kicker)</label>
                <input
                  type="text"
                  value={selectedSlide.kicker}
                  onChange={(e) => updateSlide(selectedSlide.id, { kicker: e.target.value })}
                  className="w-full rounded-lg bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Big Highlight Headline</label>
                <input
                  type="text"
                  value={selectedSlide.headline}
                  onChange={(e) => updateSlide(selectedSlide.id, { headline: e.target.value })}
                  className="w-full rounded-lg bg-black/40 border border-[#F26513]/50 px-2.5 py-1.5 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Subtitle Line</label>
                <input
                  type="text"
                  value={selectedSlide.subtitle}
                  onChange={(e) => updateSlide(selectedSlide.id, { subtitle: e.target.value })}
                  className="w-full rounded-lg bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-amber-300 block mb-1 font-semibold">
                  Bottom Subtitle (|| = next beat, *word* = Gold!)
                </label>
                <input
                  type="text"
                  value={selectedSlide.captionText || ""}
                  onChange={(e) => updateSlide(selectedSlide.id, { captionText: e.target.value })}
                  placeholder="ನಿಮ್ಮ *YouTube* ಚಾನೆಲ್‌ನಿಂದ *ಹಣ* ಗಳಿಸಿ"
                  className="w-full rounded-lg bg-black/40 border border-amber-400/40 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Stepper Label</label>
                  <input
                    type="text"
                    value={selectedSlide.stepLabel || ""}
                    onChange={(e) => updateSlide(selectedSlide.id, { stepLabel: e.target.value })}
                    placeholder="e.g. 1 Setup"
                    className="w-full rounded-lg bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <label className="flex items-end pb-1.5 gap-2 text-[11px] text-gray-300">
                  <input
                    type="checkbox"
                    checked={selectedSlide.showHost !== false}
                    onChange={(e) => updateSlide(selectedSlide.id, { showHost: e.target.checked })}
                    className="accent-amber-400"
                  />
                  Show Host PNG
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Pill Style</label>
                  <select
                    value={selectedSlide.pillStyle}
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, { pillStyle: e.target.value as PillStyle })
                    }
                    className="w-full rounded-lg bg-black/40 border border-white/15 px-2 py-1.5 text-xs"
                  >
                    <option value="none">None</option>
                    <option value="whiteQuestion">White ? Pill</option>
                    <option value="darkBullet">Dark • Pill</option>
                    <option value="accentSolid">Solid Accent</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Pill Text</label>
                  <input
                    type="text"
                    value={selectedSlide.pillText}
                    onChange={(e) => updateSlide(selectedSlide.id, { pillText: e.target.value })}
                    className="w-full rounded-lg bg-black/40 border border-white/15 px-2 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Slide Photo / Video Upload + 8 Pro Frame Styles + Ken Burns Motion */}
            {(selectedSlide.layout === "photo" ||
              selectedSlide.layout === "fullPhoto" ||
              selectedSlide.layout === "mobileScreen" ||
              selectedSlide.layout === "laptopScreen") && (
              <div className="pt-2 border-t border-white/10 space-y-2">
                <input
                  ref={mediaInputRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleSlideMediaUpload(f);
                  }}
                />
                <button
                  onClick={() => mediaInputRef.current?.click()}
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-dashed border-white/30 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <ImageIcon className="w-4 h-4 text-[#F26513]" />
                  {selectedSlide.mediaFileName || "Upload Screen Record / Photo"}
                </button>
                {selectedSlide.layout === "photo" && (
                  <div>
                    <label className="text-[10px] text-gray-400 block mb-1">
                      3D / Editorial Frame Style
                    </label>
                    <select
                      value={selectedSlide.mediaFrame || "whiteCard"}
                      onChange={(e) =>
                        updateSlide(selectedSlide.id, {
                          mediaFrame: e.target.value as MediaFrameStyle,
                        })
                      }
                      className="w-full rounded-lg bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs"
                    >
                      {FRAME_STYLES.map((fs) => (
                        <option key={fs.id} value={fs.id}>
                          {fs.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {/* Mobile / Laptop / Photo Frame Size & Position Adjust */}
                <div className="p-2.5 rounded-xl bg-black/35 border border-white/10 space-y-2">
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-gray-300 font-semibold">Frame / Device Size</span>
                      <span className="text-[#F26513] font-bold">
                        {Math.round((selectedSlide.mediaScale ?? 1) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.45}
                      max={1.75}
                      step={0.05}
                      value={selectedSlide.mediaScale ?? 1}
                      onChange={(e) =>
                        updateSlide(selectedSlide.id, {
                          mediaScale: parseFloat(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-gray-400">Move X</span>
                      <input
                        type="range"
                        min={-0.6}
                        max={0.6}
                        step={0.02}
                        value={selectedSlide.mediaOffsetX ?? 0}
                        onChange={(e) =>
                          updateSlide(selectedSlide.id, {
                            mediaOffsetX: parseFloat(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400">Move Y</span>
                      <input
                        type="range"
                        min={-0.5}
                        max={0.5}
                        step={0.02}
                        value={selectedSlide.mediaOffsetY ?? 0}
                        onChange={(e) =>
                          updateSlide(selectedSlide.id, {
                            mediaOffsetY: parseFloat(e.target.value),
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">
                    Ken Burns Camera Motion
                  </label>
                  <select
                    value={selectedSlide.photoMotion || "zoomIn"}
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, {
                        photoMotion: e.target.value as PhotoMotion,
                      })
                    }
                    className="w-full rounded-lg bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs"
                  >
                    <option value="none">Static</option>
                    <option value="zoomIn">Slow Zoom In</option>
                    <option value="zoomOut">Slow Zoom Out</option>
                    <option value="panLeft">Cinema Pan Left</option>
                    <option value="panRight">Cinema Pan Right</option>
                    <option value="float3d">3D Floating Parallax</option>
                    <option value="rotateZoom">Rotate + Zoom Cinema</option>
                  </select>
                </div>
              </div>
            )}

            {/* Free Draggable Custom Text Layers (Add / Drag / Move Path / Timing!) */}
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1">
                  <Type className="w-3.5 h-3.5" /> Free Text Layers
                </span>
                <button
                  onClick={addFreeText}
                  className="text-[10px] px-2 py-0.5 rounded bg-cyan-500 text-black font-extrabold"
                >
                  + Add Text
                </button>
              </div>
              {(selectedSlide.customTexts || []).map((ft) => {
                const isSel = selectedFreeTextId === ft.id;
                return (
                  <div
                    key={ft.id}
                    onClick={() => setSelectedFreeTextId(ft.id)}
                    className={`p-2 rounded-xl border space-y-1.5 cursor-pointer ${
                      isSel
                        ? "bg-cyan-500/15 border-cyan-400"
                        : "bg-black/30 border-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={ft.text}
                        onChange={(e) => updateFreeText(ft.id, { text: e.target.value })}
                        className="flex-1 rounded bg-black/50 border border-white/15 px-2 py-1 text-xs"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFreeText(ft.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {isSel && (
                      <div className="space-y-1.5 pt-1 text-[10px]">
                        <div className="grid grid-cols-2 gap-1.5">
                          <select
                            value={ft.anim}
                            onChange={(e) =>
                              updateFreeText(ft.id, { anim: e.target.value as FreeTextAnim })
                            }
                            className="rounded bg-black/50 border border-white/15 px-1.5 py-1"
                          >
                            {FREE_TEXT_ANIMS.map((an) => (
                              <option key={an.id} value={an.id}>
                                {an.label}
                              </option>
                            ))}
                          </select>
                          <div className="flex items-center gap-1">
                            <input
                              type="color"
                              value={ft.color}
                              onChange={(e) => updateFreeText(ft.id, { color: e.target.value })}
                              className="w-6 h-5 bg-transparent cursor-pointer"
                              title="Text Color"
                            />
                            <input
                              type="color"
                              value={ft.bgColor}
                              onChange={(e) => updateFreeText(ft.id, { bgColor: e.target.value })}
                              className="w-6 h-5 bg-transparent cursor-pointer"
                              title="Box Color"
                            />
                            <label className="flex items-center gap-0.5">
                              <input
                                type="checkbox"
                                checked={ft.useBox}
                                onChange={(e) => updateFreeText(ft.id, { useBox: e.target.checked })}
                              />
                              Box
                            </label>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div>
                            <span className="text-gray-400">Size {ft.fontSize}px</span>
                            <input
                              type="range"
                              min={22}
                              max={120}
                              value={ft.fontSize}
                              onChange={(e) =>
                                updateFreeText(ft.id, { fontSize: parseInt(e.target.value, 10) })
                              }
                            />
                          </div>
                          <div>
                            <span className="text-gray-400">Rotate {ft.rotation}°</span>
                            <input
                              type="range"
                              min={-45}
                              max={45}
                              value={ft.rotation}
                              onChange={(e) =>
                                updateFreeText(ft.id, { rotation: parseInt(e.target.value, 10) })
                              }
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <label className="flex flex-col">
                            <span className="text-gray-400">Start (s)</span>
                            <input
                              type="number"
                              min={0}
                              max={selectedSlide.duration}
                              step={0.1}
                              value={ft.startTime}
                              onChange={(e) =>
                                updateFreeText(ft.id, {
                                  startTime: Math.max(0, parseFloat(e.target.value) || 0),
                                })
                              }
                              className="rounded bg-black/50 border border-white/15 px-1.5 py-0.5"
                            />
                          </label>
                          <label className="flex flex-col">
                            <span className="text-gray-400">End (s)</span>
                            <input
                              type="number"
                              min={0.5}
                              max={selectedSlide.duration}
                              step={0.1}
                              value={ft.endTime}
                              onChange={(e) =>
                                updateFreeText(ft.id, {
                                  endTime: Math.min(
                                    selectedSlide.duration,
                                    parseFloat(e.target.value) || selectedSlide.duration
                                  ),
                                })
                              }
                              className="rounded bg-black/50 border border-white/15 px-1.5 py-0.5"
                            />
                          </label>
                        </div>
                        <label className="flex items-center justify-between text-cyan-200 font-semibold">
                          <span>Move Path (Start → End)</span>
                          <input
                            type="checkbox"
                            checked={Boolean(ft.moveEnabled)}
                            onChange={(e) =>
                              updateFreeText(ft.id, {
                                moveEnabled: e.target.checked,
                                endX: ft.endX ?? Math.min(0.85, ft.x + 0.2),
                                endY: ft.endY ?? ft.y,
                              })
                            }
                          />
                        </label>
                        {ft.moveEnabled && (
                          <div className="grid grid-cols-2 gap-1.5">
                            <div>
                              <span className="text-gray-400">End X</span>
                              <input
                                type="range"
                                min={0.05}
                                max={0.95}
                                step={0.02}
                                value={ft.endX ?? 0.5}
                                onChange={(e) =>
                                  updateFreeText(ft.id, { endX: parseFloat(e.target.value) })
                                }
                              />
                            </div>
                            <div>
                              <span className="text-gray-400">End Y</span>
                              <input
                                type="range"
                                min={0.05}
                                max={0.95}
                                step={0.02}
                                value={ft.endY ?? 0.5}
                                onChange={(e) =>
                                  updateFreeText(ft.id, { endY: parseFloat(e.target.value) })
                                }
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Points Editor (Checklist / Numbered / Timeline / StatGrid / Graph / Alert / % Rings / Document) */}
            {(selectedSlide.layout === "checklist" ||
              selectedSlide.layout === "numbered" ||
              selectedSlide.layout === "timeline" ||
              selectedSlide.layout === "statGrid" ||
              selectedSlide.layout === "graph" ||
              selectedSlide.layout === "highlightBox" ||
              selectedSlide.layout === "progressRings" ||
              selectedSlide.layout === "mistakeCard" ||
              selectedSlide.layout === "analyticsDash" ||
              selectedSlide.layout === "blueprintFlow" ||
              selectedSlide.layout === "subscribeCta" ||
              selectedSlide.layout === "document") && (
              <div className="pt-2 border-t border-white/10 space-y-2">
                {selectedSlide.layout === "graph" && (
                  <div className="grid grid-cols-3 gap-1">
                    {(["bar", "line", "donut"] as GraphType[]).map((gt) => (
                      <button
                        key={gt}
                        onClick={() => updateSlide(selectedSlide.id, { graphType: gt })}
                        className={`py-1.5 rounded-lg text-[10px] font-bold uppercase border ${
                          (selectedSlide.graphType || "bar") === gt
                            ? "bg-[#F26513] border-[#F26513] text-white"
                            : "bg-black/40 border-white/15 text-gray-300"
                        }`}
                      >
                        {gt}
                      </button>
                    ))}
                  </div>
                )}
                {(selectedSlide.layout === "document" ||
                  selectedSlide.layout === "highlightBox" ||
                  selectedSlide.layout === "subscribeCta") && (
                  <input
                    type="text"
                    value={selectedSlide.docHeader}
                    onChange={(e) => updateSlide(selectedSlide.id, { docHeader: e.target.value })}
                    placeholder="Card Header / Subtext"
                    className="w-full rounded-lg bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs font-bold"
                  />
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-300">
                    {selectedSlide.layout === "timeline"
                      ? "Timeline Steps"
                      : selectedSlide.layout === "statGrid"
                      ? "2×2 Stat Cards"
                      : "Point Cards"}
                  </span>
                  <button
                    onClick={() =>
                      updateSlide(selectedSlide.id, {
                        points: [
                          ...selectedSlide.points,
                          {
                            id: `pt-${Date.now()}`,
                            meta: selectedSlide.layout === "timeline" ? `ಹಂತ ${selectedSlide.points.length + 1}` : "100%",
                            text: "ಹೊಸ ಪಾಯಿಂಟ್",
                          },
                        ],
                      })
                    }
                    className="text-[10px] px-2 py-0.5 rounded bg-[#F26513] text-white font-bold"
                  >
                    + Add Point
                  </button>
                </div>
                {selectedSlide.points.map((pt, i) => (
                  <div key={pt.id} className="flex items-center gap-1.5">
                    {(selectedSlide.layout === "timeline" ||
                      selectedSlide.layout === "statGrid" ||
                      selectedSlide.layout === "progressRings" ||
                      selectedSlide.layout === "analyticsDash" ||
                      selectedSlide.layout === "blueprintFlow" ||
                      selectedSlide.layout === "graph") && (
                      <input
                        type="text"
                        placeholder={
                          selectedSlide.layout === "progressRings"
                            ? "%"
                            : selectedSlide.layout === "graph"
                            ? "Val"
                            : "Tag/#"
                        }
                        value={pt.meta || ""}
                        onChange={(e) => {
                          const next = selectedSlide.points.map((x) =>
                            x.id === pt.id ? { ...x, meta: e.target.value } : x
                          );
                          updateSlide(selectedSlide.id, { points: next });
                        }}
                        className="w-20 rounded-lg bg-black/40 border border-[#F26513]/40 px-2 py-1.5 text-xs font-bold"
                      />
                    )}
                    <input
                      type="text"
                      value={pt.text}
                      onChange={(e) => {
                        const next = selectedSlide.points.map((x) =>
                          x.id === pt.id ? { ...x, text: e.target.value } : x
                        );
                        updateSlide(selectedSlide.id, { points: next });
                      }}
                      className="flex-1 rounded-lg bg-black/40 border border-white/15 px-2 py-1.5 text-xs"
                    />
                    <button
                      onClick={() =>
                        updateSlide(selectedSlide.id, {
                          points: selectedSlide.points.filter((_, idx) => idx !== i),
                        })
                      }
                      className="p-1.5 text-gray-400 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Odometer, VS Compare & Split Comparison Controls */}
            {(selectedSlide.layout === "odometer" ||
              selectedSlide.layout === "vsCompare" ||
              selectedSlide.layout === "comparison") && (
              <div className="pt-2 border-t border-white/10 space-y-2">
                {selectedSlide.layout === "odometer" && (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <span className="text-[10px] text-gray-400">Count From</span>
                        <input
                          type="number"
                          value={selectedSlide.numberFrom ?? 0}
                          onChange={(e) =>
                            updateSlide(selectedSlide.id, {
                              numberFrom: parseInt(e.target.value, 10) || 0,
                            })
                          }
                          className="w-full rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400">Count To</span>
                        <input
                          type="number"
                          value={selectedSlide.numberValue}
                          onChange={(e) =>
                            updateSlide(selectedSlide.id, {
                              numberValue: parseInt(e.target.value, 10) || 0,
                            })
                          }
                          className="w-full rounded-lg bg-black/40 border border-[#B6E62E]/50 px-2 py-1 text-xs font-bold"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <div>
                        <span className="text-[10px] text-gray-400">Prefix</span>
                        <input
                          type="text"
                          value={selectedSlide.numberPrefix}
                          onChange={(e) =>
                            updateSlide(selectedSlide.id, { numberPrefix: e.target.value })
                          }
                          className="w-full rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400">Suffix</span>
                        <input
                          type="text"
                          value={selectedSlide.numberSuffix}
                          onChange={(e) =>
                            updateSlide(selectedSlide.id, { numberSuffix: e.target.value })
                          }
                          className="w-full rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400">Speed (s)</span>
                        <input
                          type="number"
                          min={0.4}
                          max={8}
                          step={0.2}
                          value={selectedSlide.numberDuration ?? 1.6}
                          onChange={(e) =>
                            updateSlide(selectedSlide.id, {
                              numberDuration: Math.max(0.4, parseFloat(e.target.value) || 1.6),
                            })
                          }
                          className="w-full rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Left Label"
                    value={selectedSlide.compLeftLabel}
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, { compLeftLabel: e.target.value })
                    }
                    className="rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Left Val"
                    value={selectedSlide.compLeftValue}
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, {
                        compLeftValue: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Right Label"
                    value={selectedSlide.compRightLabel}
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, { compRightLabel: e.target.value })
                    }
                    className="rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Right Val"
                    value={selectedSlide.compRightValue}
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, {
                        compRightValue: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-xs"
                  />
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Saved Drafts Library Modal */}
      {showDrafts && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#13151b] border border-white/15 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-white">📁 Saved Video Drafts</h3>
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
