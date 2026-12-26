"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Image as ImageIcon,
  Type,
  Sparkles,
  LayoutTemplate,
  Download,
  Camera,
  Save,
  FolderOpen,
  Plus,
  Trash2,
  Music,
  Volume2,
  VolumeX,
  Check,
  Loader2,
  X,
  Globe,
  Shapes,
  Wand2,
  Monitor,
  Smartphone,
  Square,
} from "lucide-react";
import {
  BACKGROUND_PRESETS,
  CAMERA_OPTIONS,
  createInitialProject,
  FONT_OPTIONS,
  FRAME_OPTIONS,
  OBJECT3D_LIBRARY,
  REEL_TEMPLATES,
  STICKER_EMOJIS,
} from "@/lib/presets";
import {
  deleteLocalProject,
  listLocalProjects,
  loadActiveLocalProject,
  saveProjectToLocal,
} from "@/lib/storage";
import {
  AspectFormat,
  MaterialFinish,
  MediaMotion,
  Object3DAnimation,
  Object3DType,
  ReelProject,
  SceneObject3D,
  TextAnimation,
  TextLayer,
  WidgetLayer,
  WidgetType,
} from "@/types/reel";
import { ReelStage, ReelStageHandle } from "./ReelStage";
import { TimelineBar } from "./TimelineBar";
import { VFX_LIBRARY, VFXEffectId } from "@/lib/vfxEffects";

type SidebarTab = "mahiti" | "objects" | "media" | "scene" | "text" | "widgets" | "templates";

const ANIM_OPTIONS: { id: TextAnimation; label: string }[] = [
  { id: "pop", label: "Pop In" },
  { id: "slideUp", label: "Slide Up" },
  { id: "slideLeft", label: "Slide Left" },
  { id: "slideRight", label: "Slide Right" },
  { id: "zoomIn", label: "Zoom In" },
  { id: "wave", label: "Wave Float" },
  { id: "neonPulse", label: "Neon Pulse" },
  { id: "bounce", label: "Bounce" },
  { id: "typewriter", label: "Typewriter" },
  { id: "fade", label: "Fade" },
  { id: "none", label: "Static" },
];

const MEDIA_MOTIONS: { id: MediaMotion; label: string }[] = [
  { id: "none", label: "Static" },
  { id: "zoomIn", label: "Zoom In" },
  { id: "zoomOut", label: "Zoom Out" },
  { id: "panLeft", label: "Pan Left" },
  { id: "panRight", label: "Pan Right" },
  { id: "float", label: "3D Float" },
];

const OBJ_ANIM_OPTIONS: { id: Object3DAnimation; label: string }[] = [
  { id: "pop", label: "Pop Spring" },
  { id: "drop", label: "Drop Down" },
  { id: "rise", label: "Rise Up" },
  { id: "spinIn", label: "Spin In" },
  { id: "zoom", label: "Zoom In" },
  { id: "float", label: "Float" },
  { id: "none", label: "Static" },
];

const FINISH_OPTIONS: { id: MaterialFinish; label: string }[] = [
  { id: "metallic", label: "Metallic" },
  { id: "gold", label: "Gold" },
  { id: "glass", label: "Glass" },
  { id: "neon", label: "Neon Glow" },
  { id: "matte", label: "Matte" },
];

export function StudioEditor() {
  const [project, setProject] = useState<ReelProject>(() => createInitialProject());
  const [activeTab, setActiveTab] = useState<SidebarTab>("mahiti");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);

  const [savedNotice, setSavedNotice] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [savedProjects, setSavedProjects] = useState<ReelProject[]>([]);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Mahiti Chakra Importer state
  const [postUrl, setPostUrl] = useState("https://mahitichakra.in/");
  const [isFetchingPost, setIsFetchingPost] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [manualTitle, setManualTitle] = useState("");
  const [manualBody, setManualBody] = useState("");
  const [manualCategory, setManualCategory] = useState("ಸರ್ಕಾರಿ ಯೋಜನೆ");

  const stageRef = useRef<ReelStageHandle | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const stickerInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const active = loadActiveLocalProject();
    if (active && active.objects3D) {
      setProject(active);
    }
    setSavedProjects(listLocalProjects());
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveProjectToLocal(project);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [project]);

  const selectedObj = project.objects3D.find((o) => o.id === selectedId) || null;
  const selectedText = project.texts.find((t) => t.id === selectedId) || null;
  const selectedWidget = project.widgets.find((w) => w.id === selectedId) || null;

  const handleSaveNow = () => {
    saveProjectToLocal(project);
    setSavedProjects(listLocalProjects());
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleMediaUpload = (file: File) => {
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");
    if (!isVideo && !isImage) return;
    const url = URL.createObjectURL(file);
    setProject((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        type: isVideo ? "video" : "image",
        url,
        fileName: file.name,
        isObjectUrl: true,
      },
    }));
  };

  const handleAudioUpload = (file: File) => {
    if (!file.type.startsWith("audio/")) return;
    const url = URL.createObjectURL(file);
    setProject((prev) => ({
      ...prev,
      audio: { ...prev.audio, url, fileName: file.name },
    }));
  };

  const handleStickerUpload = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const newWidget: WidgetLayer = {
      id: `stk-${Date.now()}`,
      type: "customImage",
      label: file.name.slice(0, 18),
      imageUrl: url,
      x: 0.25,
      y: 0.55,
      moveEnabled: true,
      endX: 0.75,
      endY: 0.35,
      animSpeed: 1,
      scale: 0.9,
      rotation: 0,
      spinSpeed: 0,
      primaryColor: "#ffffff",
      secondaryColor: "#ffffff",
      startTime: 0,
      endTime: project.scene.duration,
      animation: "pop",
    };
    setProject((prev) => ({ ...prev, widgets: [...prev.widgets, newWidget] }));
    setSelectedId(newWidget.id);
  };

  const buildPostVideo = (
    title: string,
    points: string[],
    category: string,
    imageUrl: string | null,
    targetAspect: AspectFormat
  ) => {
    const isLong = targetAspect === "16:9";
    const dur = isLong ? 60 : Math.max(15, Math.min(60, 8 + points.length * 6));
    const perSlide = dur / Math.max(1, points.length || 1);

    const newTexts: TextLayer[] = [
      {
        id: `mc-h-${Date.now()}`,
        text: title || "ಮಾಹಿತಿ ಚಕ್ರ ಅಪ್ಡೇಟ್",
        x: 0.5,
        y: isLong ? 0.13 : 0.14,
        fontSize: isLong ? 54 : 52,
        fontFamily: "'Noto Sans Kannada', sans-serif",
        color: "#ffffff",
        glowColor: "#00c8ff",
        glowStrength: 20,
        bgColor: "#0050e6",
        bgOpacity: 0.9,
        bold: true,
        align: "center",
        rotation: 0,
        animation: "pop",
        startTime: 0,
        endTime: dur,
        pill: true,
        shadow: true,
      },
    ];

    points.slice(0, 4).forEach((pt, idx) => {
      const snippet = pt.length > 95 ? pt.slice(0, 92) + "..." : pt;
      newTexts.push({
        id: `mc-pt-${idx}-${Date.now()}`,
        text: snippet,
        x: 0.5,
        y: isLong ? 0.8 : 0.79,
        fontSize: isLong ? 34 : 36,
        fontFamily: "'Noto Sans Kannada', sans-serif",
        color: "#ffe066",
        glowColor: "#000000",
        glowStrength: 12,
        bgColor: "#070e24",
        bgOpacity: 0.86,
        bold: true,
        align: "center",
        rotation: 0,
        animation: "slideUp",
        startTime: Number((idx * perSlide).toFixed(1)),
        endTime: Number(Math.min(dur, (idx + 1) * perSlide).toFixed(1)),
        pill: true,
        shadow: true,
      });
    });

    const accent =
      category.includes("ಉದ್ಯೋಗ") ? "#ff3d5c" : category.includes("ರೈತ") ? "#00f5a0" : "#00c8ff";

    const newObjects: SceneObject3D[] = [
      {
        id: `mc-o1-${Date.now()}`,
        name: "3D Robot Host",
        type: "robot",
        x: isLong ? 3.2 : -1.65,
        y: isLong ? -0.4 : -0.95,
        z: 0.6,
        scale: isLong ? 0.92 : 0.72,
        color: "#e6ecff",
        accentColor: accent,
        finish: "metallic",
        spinSpeed: 0.35,
        bobbing: true,
        startTime: 0.2,
        endTime: dur,
        animation: "pop",
      },
      {
        id: `mc-o2-${Date.now()}`,
        name: category.includes("ಯೋಜನೆ") ? "3D Gold Coin" : "3D News Globe",
        type: category.includes("ಯೋಜನೆ") ? "goldCoin" : "globe",
        x: isLong ? -3.2 : 1.65,
        y: isLong ? 0.3 : 1.25,
        z: 0.55,
        scale: isLong ? 0.85 : 0.68,
        color: category.includes("ಯೋಜನೆ") ? "#ffc845" : "#0e2e78",
        accentColor: accent,
        finish: category.includes("ಯೋಜನೆ") ? "gold" : "metallic",
        spinSpeed: 1.4,
        bobbing: true,
        startTime: 0.4,
        endTime: dur,
        animation: "spinIn",
      },
    ];

    setProject((prev) => ({
      ...prev,
      name: (title || "Mahiti Chakra Post").slice(0, 42),
      scene: {
        ...prev.scene,
        aspectRatio: targetAspect,
        backgroundStyle: category.includes("ಉದ್ಯೋಗ")
          ? "sunset"
          : category.includes("ರೈತ")
          ? "emerald"
          : "broadcast",
        accentColor: accent,
        cameraPreset: "newsSweep",
        frameStyle: isLong ? "flat" : "iphone",
        showStudioGrid: true,
        showFloorGlow: true,
        duration: dur,
      },
      media: imageUrl
        ? { ...prev.media, type: "image", url: imageUrl, fileName: "post-featured-image", isObjectUrl: false }
        : prev.media,
      objects3D: newObjects,
      texts: newTexts,
      widgets: [
        {
          id: `mc-bg-${Date.now()}`,
          type: "badge",
          label: `🔴 ${category}`,
          x: 0.5,
          y: isLong ? 0.055 : 0.065,
          scale: 0.88,
          rotation: 0,
          primaryColor: "#ff1f4b",
          secondaryColor: "#ffffff",
          startTime: 0,
          endTime: dur,
          animation: "fade",
        },
        {
          id: `mc-tk-${Date.now()}`,
          type: "ticker",
          label: `mahitichakra.in • ${title} • ಪೂರ್ತಿ ಮಾಹಿತಿಗಾಗಿ ವೆಬ್‌ಸೈಟ್ ಭೇಟಿ ನೀಡಿ`,
          x: 0.5,
          y: 0.935,
          scale: 1,
          rotation: 0,
          primaryColor: "#ff1f4b",
          secondaryColor: "#ffffff",
          startTime: 0,
          endTime: dur,
          animation: "none",
        },
      ],
    }));

    setCurrentTime(0);
    setIsPlaying(true);
    setSelectedId(null);
  };

  const handleFetchPost = async (targetAspect: AspectFormat) => {
    setImportError(null);
    setIsFetchingPost(true);
    try {
      const res = await fetch("/api/fetch-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: postUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Fetch failed");

      const points =
        Array.isArray(data.points) && data.points.length > 0
          ? data.points
          : data.description
          ? [data.description]
          : ["ಪೂರ್ತಿ ವಿವರ mahitichakra.in ನಲ್ಲಿ ಲಭ್ಯವಿದೆ."];

      setManualTitle(data.title || "");
      setManualBody(points.join("\n"));
      setManualCategory(data.category || "ಸರ್ಕಾರಿ ಯೋಜನೆ");

      buildPostVideo(data.title, points, data.category || "ಮಾಹಿತಿ ಚಕ್ರ", data.image, targetAspect);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Could not import post.");
    } finally {
      setIsFetchingPost(false);
    }
  };

  const add3DObject = (type: Object3DType) => {
    const def = OBJECT3D_LIBRARY.find((o) => o.type === type)!;
    const newObj: SceneObject3D = {
      id: `obj-${Date.now()}`,
      name: def.label,
      type,
      x: (Math.random() - 0.5) * 2.4,
      y: (Math.random() - 0.5) * 1.4,
      z: 0.6,
      scale: def.defaultScale,
      color: def.defaultColor,
      accentColor: def.defaultAccent,
      finish: def.defaultFinish,
      spinSpeed: 0.6,
      bobbing: true,
      startTime: 0,
      endTime: project.scene.duration,
      animation: "pop",
    };
    setProject((prev) => ({ ...prev, objects3D: [...prev.objects3D, newObj] }));
    setSelectedId(newObj.id);
  };

  const addTextLayer = (
    presetText = "ನಿಮ್ಮ ಟೆಕ್ಸ್ಟ್ ಇಲ್ಲಿ ಬರೆಯಿರಿ",
    font = "'Noto Sans Kannada', sans-serif"
  ) => {
    const newLayer: TextLayer = {
      id: `txt-${Date.now()}`,
      text: presetText,
      x: 0.5,
      y: 0.22 + Math.random() * 0.1,
      fontSize: 54,
      fontFamily: font,
      color: "#ffffff",
      glowColor: project.scene.accentColor,
      glowStrength: 16,
      bgColor: "#070e24",
      bgOpacity: 0.8,
      bold: true,
      align: "center",
      rotation: 0,
      animation: "slideUp",
      startTime: 0,
      endTime: project.scene.duration,
      pill: true,
      shadow: true,
    };
    setProject((prev) => ({ ...prev, texts: [...prev.texts, newLayer] }));
    setSelectedId(newLayer.id);
  };

  const addWidget = (type: WidgetType, stickerEmoji?: string) => {
    const defaults: Record<WidgetType, { label: string; sublabel?: string; y: number }> = {
      ticker: {
        label: "mahitichakra.in • ಹೊಸ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು • ಉದ್ಯೋಗ ಮಾಹಿತಿ • ರೈತ ಯೋಜನೆಗಳು",
        y: 0.935,
      },
      follow: { label: "mahitichakra.in", sublabel: "FOLLOW", y: 0.86 },
      like: { label: "28.4K", sublabel: "Likes", y: 0.68 },
      price: { label: "FREE", sublabel: "SCHEME", y: 0.3 },
      glassCard: { label: "mahitichakra.in", sublabel: "ಪೂರ್ತಿ ವಿವರ ಇಲ್ಲಿದೆ", y: 0.79 },
      progress: { label: "WATCH TILL END", y: 0.9 },
      audioViz: { label: "Beat Wave", y: 0.72 },
      countdown: { label: "LAST DATE", sublabel: "00:15", y: 0.24 },
      badge: { label: "🔴 BREAKING", y: 0.08 },
      sticker: { label: stickerEmoji || "🔥", y: 0.35 },
      customImage: { label: "Sticker", y: 0.45 },
    };
    const d = defaults[type];
    const newWidget: WidgetLayer = {
      id: `wgt-${Date.now()}`,
      type,
      label: d.label,
      sublabel: d.sublabel,
      x: 0.5,
      y: d.y,
      scale: type === "sticker" ? 1.3 : 1,
      rotation: 0,
      primaryColor: type === "ticker" || type === "like" ? "#ff1f4b" : project.scene.accentColor,
      secondaryColor: "#ffffff",
      startTime: 0,
      endTime: project.scene.duration,
      animation: type === "ticker" ? "none" : "pop",
    };
    setProject((prev) => ({ ...prev, widgets: [...prev.widgets, newWidget] }));
    setSelectedId(newWidget.id);
  };

  const updateObj = (id: string, patch: Partial<SceneObject3D>) => {
    setProject((prev) => ({
      ...prev,
      objects3D: prev.objects3D.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
  };

  const updateText = (id: string, patch: Partial<TextLayer>) => {
    setProject((prev) => ({
      ...prev,
      texts: prev.texts.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const updateWidget = (id: string, patch: Partial<WidgetLayer>) => {
    setProject((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }));
  };

  const handleMoveLayer = (id: string, x: number, y: number) => {
    setProject((prev) => ({
      ...prev,
      texts: prev.texts.map((t) => (t.id === id ? { ...t, x, y } : t)),
      widgets: prev.widgets.map((w) => (w.id === id ? { ...w, x, y } : w)),
    }));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setProject((prev) => ({
      ...prev,
      objects3D: prev.objects3D.filter((o) => o.id !== selectedId),
      texts: prev.texts.filter((t) => t.id !== selectedId),
      widgets: prev.widgets.filter((w) => w.id !== selectedId),
    }));
    setSelectedId(null);
  };

  const applyTemplate = (templateId: string) => {
    const tpl = REEL_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setProject((prev) => ({
      ...structuredClone(tpl.project),
      id: prev.id,
      name: tpl.name,
      updatedAt: Date.now(),
      media: prev.media,
      audio: prev.audio,
    }));
    setSelectedId(null);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleDurationChange = (d: number) => {
    setProject((prev) => ({
      ...prev,
      scene: { ...prev.scene, duration: d },
      objects3D: prev.objects3D.map((o) => ({
        ...o,
        endTime: Math.min(d, o.endTime === prev.scene.duration ? d : o.endTime),
      })),
      texts: prev.texts.map((t) => ({
        ...t,
        endTime: Math.min(d, t.endTime === prev.scene.duration ? d : t.endTime),
      })),
      widgets: prev.widgets.map((w) => ({
        ...w,
        endTime: Math.min(d, w.endTime === prev.scene.duration ? d : w.endTime),
      })),
    }));
  };

  const handleExportVideo = async () => {
    if (!stageRef.current || isExporting) return;
    setIsExporting(true);
    setExportProgress(0);
    setIsPlaying(false);
    try {
      await stageRef.current.exportVideo((pct) => setExportProgress(pct));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Export failed");
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-studio-bg text-gray-100 overflow-hidden">
      {/* Top Studio Header */}
      <header className="h-14 border-b border-studio-border bg-[#0d0f16] px-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 via-studio-accent to-studio-accent2 flex items-center justify-center shadow-lg shadow-studio-accent/35">
            <Box className="w-4 h-4 text-white" />
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="text-sm font-extrabold tracking-tight flex items-center gap-1.5">
              Mahiti<span className="text-studio-accent2">3D</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                PRO 4K
              </span>
            </div>
            <div className="text-[10px] text-gray-400">Next-Gen 3D Reels & Long Video Studio</div>
          </div>

          <div className="h-5 w-px bg-studio-border mx-1 hidden lg:block" />

          {/* Aspect Format Switcher */}
          <div className="flex items-center bg-studio-card rounded-lg p-0.5 border border-studio-border">
            {(
              [
                { id: "9:16", label: "9:16 Reel", icon: Smartphone },
                { id: "16:9", label: "16:9 Long", icon: Monitor },
                { id: "1:1", label: "1:1", icon: Square },
              ] as const
            ).map((f) => {
              const Icon = f.icon;
              return (
                <button
                  key={f.id}
                  onClick={() =>
                    setProject((p) => ({
                      ...p,
                      scene: { ...p.scene, aspectRatio: f.id },
                    }))
                  }
                  className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
                    project.scene.aspectRatio === f.id
                      ? "bg-studio-accent text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span className="hidden md:inline">{f.label}</span>
                </button>
              );
            })}
          </div>

          {/* 1080p / 4K Toggle */}
          <div className="flex items-center bg-studio-card rounded-lg p-0.5 border border-studio-border">
            {(["1080p", "4k"] as const).map((r) => (
              <button
                key={r}
                onClick={() =>
                  setProject((p) => ({ ...p, scene: { ...p.scene, resolution: r } }))
                }
                className={`px-2 py-1 rounded-md text-[10px] font-extrabold uppercase transition ${
                  project.scene.resolution === r
                    ? r === "4k"
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-black"
                      : "bg-studio-accent2 text-black"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSavedProjects(listLocalProjects());
              setShowSavedDrawer(true);
            }}
            className="px-2.5 h-8 rounded-lg bg-studio-card hover:bg-studio-border border border-studio-border text-xs font-medium flex items-center gap-1.5 transition"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Projects</span>
          </button>

          <button
            onClick={handleSaveNow}
            className="px-2.5 h-8 rounded-lg bg-studio-card hover:bg-studio-border border border-studio-border text-xs font-medium flex items-center gap-1.5 transition"
          >
            {savedNotice ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span className="hidden xl:inline">{savedNotice ? "Saved" : "Save"}</span>
          </button>

          <button
            onClick={() => stageRef.current?.exportSnapshot()}
            className="px-2.5 h-8 rounded-lg bg-studio-card hover:bg-studio-border border border-studio-border text-xs font-medium flex items-center gap-1.5 transition"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden md:inline">PNG</span>
          </button>

          <button
            onClick={handleExportVideo}
            disabled={isExporting}
            className="px-3.5 h-8 rounded-lg bg-gradient-to-r from-studio-accent via-blue-500 to-studio-accent2 hover:opacity-95 disabled:opacity-70 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-studio-accent/30 transition"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {exportProgress}%
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Export {project.scene.resolution.toUpperCase()}
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Far-Left Icon Rail */}
        <nav className="w-16 border-r border-studio-border bg-[#0b0d14] flex flex-col items-center py-2.5 gap-1.5 shrink-0">
          {(
            [
              { id: "mahiti", label: "Mahiti", icon: Globe },
              { id: "objects", label: "3D Props", icon: Shapes },
              { id: "media", label: "Media", icon: ImageIcon },
              { id: "scene", label: "Studio", icon: Box },
              { id: "text", label: "Text", icon: Type },
              { id: "widgets", label: "Widgets", icon: Sparkles },
              { id: "templates", label: "Presets", icon: LayoutTemplate },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-12 py-2 rounded-xl flex flex-col items-center gap-1 transition ${
                  active
                    ? "bg-studio-accent/25 text-white border border-studio-accent/60"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[9px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Left Tool Panel */}
        <aside className="w-[292px] border-r border-studio-border bg-studio-panel overflow-y-auto p-3.5 space-y-4 shrink-0">
          {activeTab === "mahiti" && (
            <>
              <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-600/20 via-studio-accent/15 to-cyan-500/10 border border-studio-accent2/35">
                <div className="flex items-center gap-2 mb-1">
                  <Globe className="w-4 h-4 text-studio-accent2" />
                  <h2 className="text-xs font-extrabold text-white">mahitichakra.in Studio</h2>
                </div>
                <p className="text-[10px] text-gray-300 leading-relaxed">
                  ನಿಮ್ಮ ವೆಬ್‌ಸೈಟ್ ಪೋಸ್ಟ್ ಲಿಂಕ್ ಪೇಸ್ಟ್ ಮಾಡಿ — ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ <strong className="text-white">3D 4K Reel</strong> ಅಥವಾ <strong className="text-white">16:9 YouTube Long Video</strong> ರೆಡಿ ಆಗುತ್ತದೆ!
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-gray-300">Post URL</label>
                <input
                  type="url"
                  value={postUrl}
                  onChange={(e) => setPostUrl(e.target.value)}
                  placeholder="https://mahitichakra.in/your-post"
                  className="w-full rounded-xl bg-studio-card border border-studio-border px-2.5 py-2 text-xs text-white focus:outline-none focus:border-studio-accent2"
                />
                {importError && (
                  <div className="text-[10px] text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-2">
                    {importError}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleFetchPost("9:16")}
                    disabled={isFetchingPost}
                    className="py-2 rounded-xl bg-gradient-to-r from-studio-accent to-blue-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 disabled:opacity-60"
                  >
                    {isFetchingPost ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                    Auto 3D Reel
                  </button>
                  <button
                    onClick={() => handleFetchPost("16:9")}
                    disabled={isFetchingPost}
                    className="py-2 rounded-xl bg-studio-card hover:bg-studio-border border border-studio-accent2/50 text-studio-accent2 text-[11px] font-bold flex items-center justify-center gap-1 disabled:opacity-60"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Long 16:9
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-studio-border space-y-2">
                <h3 className="text-[11px] font-bold text-gray-200">Quick Manual Post → 3D Video</h3>
                <select
                  value={manualCategory}
                  onChange={(e) => setManualCategory(e.target.value)}
                  className="w-full rounded-xl bg-studio-card border border-studio-border px-2.5 py-1.5 text-xs"
                >
                  <option>ಸರ್ಕಾರಿ ಯೋಜನೆ</option>
                  <option>ಉದ್ಯೋಗ ಮಾಹಿತಿ</option>
                  <option>ರೈತ ಯೋಜನೆ</option>
                  <option>ಶಿಕ್ಷಣ ಮಾಹಿತಿ</option>
                  <option>ಮಹಿಳಾ ಯೋಜನೆ</option>
                  <option>BREAKING NEWS</option>
                </select>
                <input
                  type="text"
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="ಪೋಸ್ಟ್ ಶೀರ್ಷಿಕೆ (Title)..."
                  className="w-full rounded-xl bg-studio-card border border-studio-border px-2.5 py-1.5 text-xs"
                />
                <textarea
                  rows={4}
                  value={manualBody}
                  onChange={(e) => setManualBody(e.target.value)}
                  placeholder="ಪ್ರತಿ ಲೈನ್‌ನಲ್ಲಿ ಒಂದು ಪಾಯಿಂಟ್ ಬರೆಯಿರಿ..."
                  className="w-full rounded-xl bg-studio-card border border-studio-border px-2.5 py-1.5 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      buildPostVideo(
                        manualTitle || "ಹೊಸ ಸರ್ಕಾರಿ ಯೋಜನೆ!",
                        manualBody.split("\n").filter((x) => x.trim()),
                        manualCategory,
                        null,
                        "9:16"
                      )
                    }
                    className="py-2 rounded-xl bg-studio-accent2/20 hover:bg-studio-accent2/30 border border-studio-accent2/60 text-studio-accent2 text-[11px] font-bold"
                  >
                    Make 9:16 Reel
                  </button>
                  <button
                    onClick={() =>
                      buildPostVideo(
                        manualTitle || "ಮಾಹಿತಿ ಚಕ್ರ ವಿಶೇಷ ವರದಿ",
                        manualBody.split("\n").filter((x) => x.trim()),
                        manualCategory,
                        null,
                        "16:9"
                      )
                    }
                    className="py-2 rounded-xl bg-studio-accent/20 hover:bg-studio-accent/30 border border-studio-accent/60 text-indigo-200 text-[11px] font-bold"
                  >
                    Make 16:9 Video
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === "objects" && (
            <>
              <div>
                <h2 className="text-sm font-bold mb-1">3D Characters & Props</h2>
                <p className="text-[10px] text-gray-400 mb-3">
                  ನಿಜವಾದ 3D ವಸ್ತುಗಳನ್ನು ಸೇರಿಸಿ — ಬಲಭಾಗದಲ್ಲಿ <strong className="text-white">X/Y/Z, Time, Material, Animation</strong> ಕಸ್ಟಮ್ ಮಾಡಿ!
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {OBJECT3D_LIBRARY.map((item) => (
                    <button
                      key={item.type}
                      onClick={() => add3DObject(item.type)}
                      className="p-2.5 rounded-xl bg-studio-card hover:bg-amber-500/15 border border-studio-border hover:border-amber-400/60 text-left transition"
                    >
                      <div className="text-lg mb-1">{item.emoji}</div>
                      <div className="text-[11px] font-semibold text-white">{item.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-studio-border space-y-1.5">
                <h3 className="text-[11px] font-bold text-gray-300">Active 3D Scene Objects ({project.objects3D.length})</h3>
                {project.objects3D.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => setSelectedId(o.id)}
                    className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between transition ${
                      selectedId === o.id
                        ? "bg-amber-500/20 border-amber-400 text-white"
                        : "bg-studio-card border-studio-border text-gray-300"
                    }`}
                  >
                    <span className="truncate font-medium">{o.name}</span>
                    <span className="text-[10px] text-amber-300">
                      {o.startTime}s–{o.endTime}s
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {activeTab === "media" && (
            <>
              <div>
                <h2 className="text-sm font-bold mb-1">Image / Video Upload</h2>
                <input
                  ref={mediaInputRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleMediaUpload(f);
                  }}
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleMediaUpload(f);
                  }}
                  onClick={() => mediaInputRef.current?.click()}
                  className="cursor-pointer rounded-2xl border-2 border-dashed border-studio-border hover:border-studio-accent bg-studio-card/60 hover:bg-studio-accent/10 p-5 text-center transition mt-2"
                >
                  <ImageIcon className="w-7 h-7 mx-auto mb-2 text-studio-accent2" />
                  <div className="text-xs font-semibold">Click or Drop Media</div>
                  <div className="text-[10px] text-gray-400 mt-1">PNG, JPG, WebP, MP4, WebM</div>
                </div>
                {project.media.fileName && (
                  <div className="mt-2 px-3 py-1.5 rounded-xl bg-studio-card border border-studio-border flex items-center justify-between text-xs">
                    <span className="truncate">{project.media.fileName}</span>
                    <button
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          media: { ...p.media, type: "none", url: null, fileName: null },
                        }))
                      }
                      className="text-gray-400 hover:text-red-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-2 border-t border-studio-border">
                <label className="flex items-center justify-between text-xs">
                  <span>Border Glow</span>
                  <input
                    type="checkbox"
                    checked={project.media.borderGlow}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        media: { ...p.media, borderGlow: e.target.checked },
                      }))
                    }
                    className="accent-studio-accent"
                  />
                </label>
                <label className="flex items-center justify-between text-xs">
                  <span>Mute Uploaded Video</span>
                  <input
                    type="checkbox"
                    checked={project.media.muted}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        media: { ...p.media, muted: e.target.checked },
                      }))
                    }
                    className="accent-studio-accent"
                  />
                </label>

                {/* Video Speed Control */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-gray-300">Video Speed</span>
                    <span className="text-studio-accent2 font-semibold">
                      {(project.media.playbackSpeed ?? 1).toFixed(2)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.25}
                    max={3}
                    step={0.05}
                    value={project.media.playbackSpeed ?? 1}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        media: { ...p.media, playbackSpeed: parseFloat(e.target.value) },
                      }))
                    }
                  />
                </div>

                {/* Media Zoom & Position Move */}
                <div className="p-2.5 rounded-xl bg-studio-card/60 border border-studio-border space-y-2">
                  <div className="text-[10px] font-bold text-gray-300 uppercase">Media Move & Zoom</div>
                  <div>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-gray-400">Zoom</span>
                      <span>{(project.media.zoom ?? 1).toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.2}
                      step={0.05}
                      value={project.media.zoom ?? 1}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          media: { ...p.media, zoom: parseFloat(e.target.value) },
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-gray-400">Move X</span>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={project.media.offsetX ?? 0}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            media: { ...p.media, offsetX: parseFloat(e.target.value) },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400">Move Y</span>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={project.media.offsetY ?? 0}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            media: { ...p.media, offsetY: parseFloat(e.target.value) },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {MEDIA_MOTIONS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() =>
                          setProject((p) => ({ ...p, media: { ...p.media, motion: m.id } }))
                        }
                        className={`py-1 rounded text-[9px] font-semibold border ${
                          (project.media.motion || "none") === m.id
                            ? "bg-studio-accent/30 border-studio-accent text-white"
                            : "bg-studio-panel border-studio-border text-gray-400"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Green Screen / Chroma Key Background Removal */}
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/35 space-y-2">
                  <label className="flex items-center justify-between text-xs font-bold text-emerald-300">
                    <span>🟩 Green Screen Remove</span>
                    <input
                      type="checkbox"
                      checked={Boolean(project.media.chromaKeyEnabled)}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          media: { ...p.media, chromaKeyEnabled: e.target.checked },
                        }))
                      }
                      className="accent-emerald-400"
                    />
                  </label>
                  {project.media.chromaKeyEnabled && (
                    <>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-gray-300">Key Color</span>
                        <input
                          type="color"
                          value={project.media.chromaKeyColor || "#00ff00"}
                          onChange={(e) =>
                            setProject((p) => ({
                              ...p,
                              media: { ...p.media, chromaKeyColor: e.target.value },
                            }))
                          }
                          className="w-8 h-6 rounded bg-transparent cursor-pointer"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-gray-300">Threshold</span>
                          <span>{Math.round((project.media.chromaThreshold ?? 0.34) * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0.08}
                          max={0.7}
                          step={0.02}
                          value={project.media.chromaThreshold ?? 0.34}
                          onChange={(e) =>
                            setProject((p) => ({
                              ...p,
                              media: { ...p.media, chromaThreshold: parseFloat(e.target.value) },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-gray-300">Edge Smooth</span>
                          <span>{Math.round((project.media.chromaSmoothness ?? 0.14) * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0.02}
                          max={0.35}
                          step={0.01}
                          value={project.media.chromaSmoothness ?? 0.14}
                          onChange={(e) =>
                            setProject((p) => ({
                              ...p,
                              media: { ...p.media, chromaSmoothness: parseFloat(e.target.value) },
                            }))
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-studio-border space-y-2.5">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-studio-pink" />
                  <h3 className="text-xs font-bold">Background Music</h3>
                </div>
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleAudioUpload(f);
                  }}
                />
                <button
                  onClick={() => audioInputRef.current?.click()}
                  className="w-full py-2 rounded-xl bg-studio-card hover:bg-studio-border border border-studio-border text-xs font-medium"
                >
                  {project.audio.fileName ? `🎵 ${project.audio.fileName}` : "+ Upload MP3 / WAV"}
                </button>
                {project.audio.url && (
                  <div className="flex items-center gap-2">
                    {project.audio.volume === 0 ? (
                      <VolumeX className="w-3.5 h-3.5 text-gray-400" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-studio-accent2" />
                    )}
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={project.audio.volume}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          audio: { ...p.audio, volume: parseFloat(e.target.value) },
                        }))
                      }
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === "scene" && (
            <>
              <div>
                <h2 className="text-xs font-bold mb-2">3D Frame Style</h2>
                <div className="grid grid-cols-2 gap-1.5">
                  {FRAME_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      onClick={() =>
                        setProject((p) => ({ ...p, scene: { ...p.scene, frameStyle: f.id } }))
                      }
                      className={`p-2 rounded-xl text-left border transition ${
                        project.scene.frameStyle === f.id
                          ? "bg-studio-accent/25 border-studio-accent text-white"
                          : "bg-studio-card border-studio-border text-gray-300"
                      }`}
                    >
                      <div className="text-[11px] font-semibold">{f.label}</div>
                      <div className="text-[9px] text-gray-400">{f.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold mb-2">Cinematic Camera</h2>
                <div className="grid grid-cols-2 gap-1.5">
                  {CAMERA_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() =>
                        setProject((p) => ({ ...p, scene: { ...p.scene, cameraPreset: c.id } }))
                      }
                      className={`px-2 py-2 rounded-lg text-[10px] font-semibold border transition ${
                        project.scene.cameraPreset === c.id
                          ? "bg-studio-accent2/20 border-studio-accent2 text-white"
                          : "bg-studio-card border-studio-border text-gray-300"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold mb-2">Studio Theme</h2>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(BACKGROUND_PRESETS).map(([key, bp]) => (
                    <button
                      key={key}
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          scene: {
                            ...p.scene,
                            backgroundStyle: key as ReelProject["scene"]["backgroundStyle"],
                          },
                        }))
                      }
                      className={`p-2 rounded-xl border text-left ${
                        project.scene.backgroundStyle === key
                          ? "border-white ring-1 ring-white/40"
                          : "border-studio-border"
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${bp.top}, ${bp.mid}, ${bp.bottom})`,
                      }}
                    >
                      <span
                        className={`text-[10px] font-bold ${
                          bp.isLight ? "text-gray-900" : "text-white"
                        }`}
                      >
                        {bp.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-studio-border text-xs">
                <label className="flex items-center justify-between">
                  <span>3D Studio Grid Floor</span>
                  <input
                    type="checkbox"
                    checked={project.scene.showStudioGrid}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        scene: { ...p.scene, showStudioGrid: e.target.checked },
                      }))
                    }
                    className="accent-studio-accent"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span>Glowing Floor Ring</span>
                  <input
                    type="checkbox"
                    checked={project.scene.showFloorGlow}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        scene: { ...p.scene, showFloorGlow: e.target.checked },
                      }))
                    }
                    className="accent-studio-accent"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span>Floating Particles</span>
                  <input
                    type="checkbox"
                    checked={project.scene.particles}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        scene: { ...p.scene, particles: e.target.checked },
                      }))
                    }
                    className="accent-studio-accent"
                  />
                </label>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-400">Camera Speed</span>
                    <span>{project.scene.cameraSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={2.4}
                    step={0.1}
                    value={project.scene.cameraSpeed}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        scene: { ...p.scene, cameraSpeed: parseFloat(e.target.value) },
                      }))
                    }
                  />
                </div>
              </div>

              {/* Premium VFX Effects Toggle Library */}
              <div className="pt-3 border-t border-studio-border">
                <h2 className="text-xs font-bold mb-2 text-amber-300">✨ Premium VFX Effects</h2>
                <div className="grid grid-cols-2 gap-1.5">
                  {VFX_LIBRARY.map((fx) => {
                    const active = (project.scene.vfx || []).includes(fx.id);
                    return (
                      <button
                        key={fx.id}
                        onClick={() =>
                          setProject((p) => {
                            const curr = p.scene.vfx || [];
                            const next: VFXEffectId[] = curr.includes(fx.id)
                              ? curr.filter((x) => x !== fx.id)
                              : [...curr, fx.id];
                            return { ...p, scene: { ...p.scene, vfx: next } };
                          })
                        }
                        className={`p-2 rounded-xl border text-left transition ${
                          active
                            ? "bg-amber-400/20 border-amber-300 text-white"
                            : "bg-studio-card border-studio-border text-gray-300 hover:border-gray-500"
                        }`}
                      >
                        <div className="text-sm mb-0.5">{fx.emoji}</div>
                        <div className="text-[10px] font-bold leading-tight">{fx.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === "text" && (
            <>
              <h2 className="text-sm font-bold">Text Layers</h2>
              <div className="grid gap-2">
                <button
                  onClick={() => addTextLayer("ಹೊಸ ಕನ್ನಡ ಹೆಡ್‌ಲೈನ್ ✨", "'Noto Sans Kannada', sans-serif")}
                  className="py-2.5 rounded-xl bg-studio-accent hover:bg-[#6a48f5] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Kannada Text
                </button>
                <button
                  onClick={() => addTextLayer("TRENDING HEADLINE", "'Bebas Neue', sans-serif")}
                  className="py-2 rounded-xl bg-studio-card border border-studio-border text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add English Title
                </button>
              </div>
              <div className="space-y-1.5 pt-2 border-t border-studio-border">
                {project.texts.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedId(t.id)}
                    className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex justify-between gap-2 ${
                      selectedId === t.id
                        ? "bg-studio-accent2/20 border-studio-accent2 text-white"
                        : "bg-studio-card border-studio-border text-gray-300"
                    }`}
                  >
                    <span className="truncate">{t.text}</span>
                    <span className="text-[10px] text-gray-400 shrink-0">{t.startTime}s</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {activeTab === "widgets" && (
            <>
              <h2 className="text-sm font-bold mb-1">Broadcast & Reel Widgets</h2>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { type: "ticker", title: "TV News Ticker", emoji: "📺" },
                    { type: "badge", title: "Breaking Badge", emoji: "🔴" },
                    { type: "follow", title: "Follow Button", emoji: "👤" },
                    { type: "like", title: "Like Counter", emoji: "❤️" },
                    { type: "price", title: "Offer / Free", emoji: "🏷️" },
                    { type: "glassCard", title: "Glass Info Card", emoji: "🪟" },
                    { type: "audioViz", title: "Audio Wave", emoji: "🎵" },
                    { type: "countdown", title: "Countdown", emoji: "⏳" },
                    { type: "progress", title: "Progress Bar", emoji: "📊" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.type}
                    onClick={() => addWidget(item.type)}
                    className="p-2.5 rounded-xl bg-studio-card hover:bg-studio-accent/20 border border-studio-border hover:border-studio-accent text-left transition"
                  >
                    <div className="text-base mb-1">{item.emoji}</div>
                    <div className="text-[11px] font-semibold">{item.title}</div>
                  </button>
                ))}
              </div>
              <div className="pt-3 border-t border-studio-border space-y-2">
                <h3 className="text-xs font-bold">Upload Custom Sticker / Logo</h3>
                <input
                  ref={stickerInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleStickerUpload(f);
                  }}
                />
                <button
                  onClick={() => stickerInputRef.current?.click()}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-studio-pink to-orange-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-pink-500/20"
                >
                  <Plus className="w-4 h-4" /> Upload PNG Sticker / Logo
                </button>
                <p className="text-[10px] text-gray-400">
                  ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಬಲಭಾಗದ Inspector ನಲ್ಲಿ <strong className="text-white">Start → End Move Path</strong> & Speed ಸೆಟ್ ಮಾಡಿ!
                </p>
              </div>
              <div className="pt-3 border-t border-studio-border">
                <h3 className="text-xs font-bold mb-2">Emoji Stickers</h3>
                <div className="grid grid-cols-6 gap-1.5">
                  {STICKER_EMOJIS.map((em) => (
                    <button
                      key={em}
                      onClick={() => addWidget("sticker", em)}
                      className="h-9 rounded-lg bg-studio-card hover:bg-studio-border text-lg"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === "templates" && (
            <>
              <h2 className="text-sm font-bold mb-1">Pro 4K Templates</h2>
              <div className="space-y-2.5">
                {REEL_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => applyTemplate(tpl.id)}
                    className="w-full p-3 rounded-2xl bg-studio-card hover:bg-studio-border border border-studio-border text-left transition"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">{tpl.name}</span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-white/10 text-studio-accent2">
                        {tpl.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-amber-300 font-semibold mb-1">
                      {tpl.nameKn}
                    </div>
                    <div className="text-[10px] text-gray-400">{tpl.description}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </aside>

        {/* Center Preview Stage */}
        <main className="flex-1 studio-grid-bg p-3 flex items-center justify-center overflow-hidden min-w-0">
          <ReelStage
            ref={stageRef}
            project={project}
            currentTime={currentTime}
            isPlaying={isPlaying}
            selectedId={selectedId}
            onTimeUpdate={setCurrentTime}
            onSelectLayer={setSelectedId}
            onMoveLayer={handleMoveLayer}
            onPlaybackEnd={() => setCurrentTime(0)}
          />
        </main>

        {/* Right Pro Inspector Panel */}
        <aside className="w-[276px] border-l border-studio-border bg-studio-panel overflow-y-auto p-3.5 shrink-0">
          {selectedObj ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-amber-300">Edit 3D Object</h2>
                <button
                  onClick={deleteSelected}
                  className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <input
                type="text"
                value={selectedObj.name}
                onChange={(e) => updateObj(selectedObj.id, { name: e.target.value })}
                className="w-full rounded-xl bg-studio-card border border-studio-border px-2.5 py-1.5 text-xs"
              />

              {/* X / Y / Z sliders */}
              <div className="space-y-2 p-2.5 rounded-xl bg-studio-card/70 border border-studio-border">
                <div className="text-[10px] font-bold text-gray-400 uppercase">3D Position (X / Y / Z)</div>
                {(["x", "y", "z"] as const).map((axis) => (
                  <div key={axis}>
                    <div className="flex justify-between text-[11px]">
                      <span className="uppercase text-gray-300">{axis}</span>
                      <span className="font-mono text-gray-400">{selectedObj[axis].toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-4}
                      max={axis === "z" ? 3 : 4}
                      step={0.05}
                      value={selectedObj[axis]}
                      onChange={(e) =>
                        updateObj(selectedObj.id, { [axis]: parseFloat(e.target.value) })
                      }
                    />
                  </div>
                ))}
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-gray-400">Scale</span>
                  <span>{selectedObj.scale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={2.4}
                  step={0.05}
                  value={selectedObj.scale}
                  onChange={(e) =>
                    updateObj(selectedObj.id, { scale: parseFloat(e.target.value) })
                  }
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-gray-400">Spin Speed</span>
                  <span>{selectedObj.spinSpeed.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4}
                  step={0.1}
                  value={selectedObj.spinSpeed}
                  onChange={(e) =>
                    updateObj(selectedObj.id, { spinSpeed: parseFloat(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-[11px] text-gray-400 block mb-1">Material Finish</label>
                <div className="grid grid-cols-3 gap-1">
                  {FINISH_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => updateObj(selectedObj.id, { finish: f.id })}
                      className={`py-1 rounded-lg text-[10px] font-semibold border ${
                        selectedObj.finish === f.id
                          ? "bg-amber-400/25 border-amber-300 text-white"
                          : "bg-studio-card border-studio-border text-gray-300"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-gray-400 block mb-1">Color</span>
                  <input
                    type="color"
                    value={selectedObj.color}
                    onChange={(e) => updateObj(selectedObj.id, { color: e.target.value })}
                    className="w-full h-7 rounded bg-transparent cursor-pointer"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block mb-1">Glow Accent</span>
                  <input
                    type="color"
                    value={selectedObj.accentColor}
                    onChange={(e) => updateObj(selectedObj.id, { accentColor: e.target.value })}
                    className="w-full h-7 rounded bg-transparent cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-gray-400 block mb-1">Entry Animation</label>
                <div className="grid grid-cols-2 gap-1">
                  {OBJ_ANIM_OPTIONS.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => updateObj(selectedObj.id, { animation: a.id })}
                      className={`py-1 rounded-lg text-[10px] border ${
                        selectedObj.animation === a.id
                          ? "bg-studio-accent/30 border-studio-accent text-white"
                          : "bg-studio-card border-studio-border text-gray-300"
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between text-xs bg-studio-card px-2.5 py-1.5 rounded-lg border border-studio-border">
                <span>Smooth Floating</span>
                <input
                  type="checkbox"
                  checked={selectedObj.bobbing}
                  onChange={(e) => updateObj(selectedObj.id, { bobbing: e.target.checked })}
                  className="accent-amber-400"
                />
              </label>

              {/* Timing Control */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-studio-border">
                <div>
                  <span className="text-[10px] text-gray-400">Appear (sec)</span>
                  <input
                    type="number"
                    min={0}
                    max={project.scene.duration}
                    step={0.1}
                    value={selectedObj.startTime}
                    onChange={(e) =>
                      updateObj(selectedObj.id, {
                        startTime: Math.max(0, parseFloat(e.target.value) || 0),
                      })
                    }
                    className="w-full mt-1 rounded-lg bg-studio-card border border-studio-border px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400">Hide (sec)</span>
                  <input
                    type="number"
                    min={0.5}
                    max={project.scene.duration}
                    step={0.1}
                    value={selectedObj.endTime}
                    onChange={(e) =>
                      updateObj(selectedObj.id, {
                        endTime: Math.min(
                          project.scene.duration,
                          parseFloat(e.target.value) || project.scene.duration
                        ),
                      })
                    }
                    className="w-full mt-1 rounded-lg bg-studio-card border border-studio-border px-2 py-1 text-xs"
                  />
                </div>
              </div>
            </div>
          ) : selectedText ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-studio-accent2">Edit Text</h2>
                <button
                  onClick={deleteSelected}
                  className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={selectedText.text}
                onChange={(e) => updateText(selectedText.id, { text: e.target.value })}
                className="w-full rounded-xl bg-studio-card border border-studio-border px-2.5 py-2 text-xs"
              />
              <select
                value={selectedText.fontFamily}
                onChange={(e) => updateText(selectedText.id, { fontFamily: e.target.value })}
                className="w-full rounded-xl bg-studio-card border border-studio-border px-2.5 py-1.5 text-xs"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-gray-400">Size</span>
                  <span>{selectedText.fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={26}
                  max={130}
                  value={selectedText.fontSize}
                  onChange={(e) =>
                    updateText(selectedText.id, { fontSize: parseInt(e.target.value, 10) })
                  }
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] text-gray-400 block mb-1">Text</span>
                  <input
                    type="color"
                    value={selectedText.color}
                    onChange={(e) => updateText(selectedText.id, { color: e.target.value })}
                    className="w-full h-7 rounded bg-transparent cursor-pointer"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block mb-1">Glow</span>
                  <input
                    type="color"
                    value={selectedText.glowColor}
                    onChange={(e) => updateText(selectedText.id, { glowColor: e.target.value })}
                    className="w-full h-7 rounded bg-transparent cursor-pointer"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block mb-1">Box</span>
                  <input
                    type="color"
                    value={selectedText.bgColor}
                    onChange={(e) => updateText(selectedText.id, { bgColor: e.target.value })}
                    className="w-full h-7 rounded bg-transparent cursor-pointer"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ANIM_OPTIONS.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => updateText(selectedText.id, { animation: a.id })}
                    className={`py-1.5 rounded-lg text-[10px] border ${
                      selectedText.animation === a.id
                        ? "bg-studio-accent/30 border-studio-accent text-white"
                        : "bg-studio-card border-studio-border text-gray-300"
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-gray-400">Animation Speed</span>
                  <span className="text-studio-accent2">{(selectedText.animSpeed ?? 1).toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={3}
                  step={0.1}
                  value={selectedText.animSpeed ?? 1}
                  onChange={(e) =>
                    updateText(selectedText.id, { animSpeed: parseFloat(e.target.value) })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <label className="flex items-center justify-between bg-studio-card px-2 py-1.5 rounded-lg border border-studio-border">
                  <span>Gradient</span>
                  <input
                    type="checkbox"
                    checked={Boolean(selectedText.useGradient)}
                    onChange={(e) => updateText(selectedText.id, { useGradient: e.target.checked })}
                    className="accent-studio-accent"
                  />
                </label>
                <input
                  type="color"
                  value={selectedText.gradientColor || "#00d4ff"}
                  onChange={(e) => updateText(selectedText.id, { gradientColor: e.target.value })}
                  className="w-full h-7 rounded bg-transparent cursor-pointer"
                  title="Gradient End Color"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-gray-400">Outline Stroke</span>
                  <span>{selectedText.strokeWidth ?? 0}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={selectedText.strokeWidth ?? 0}
                  onChange={(e) =>
                    updateText(selectedText.id, { strokeWidth: parseInt(e.target.value, 10) })
                  }
                />
              </div>
              {/* Keyframe Start -> End Move Path */}
              <div className="p-2.5 rounded-xl bg-studio-card/70 border border-studio-border space-y-2">
                <label className="flex items-center justify-between text-[11px] font-bold text-studio-accent2">
                  <span>Move Path (Start → End)</span>
                  <input
                    type="checkbox"
                    checked={Boolean(selectedText.moveEnabled)}
                    onChange={(e) =>
                      updateText(selectedText.id, {
                        moveEnabled: e.target.checked,
                        endX: selectedText.endX ?? Math.min(0.85, selectedText.x + 0.2),
                        endY: selectedText.endY ?? selectedText.y,
                      })
                    }
                    className="accent-studio-accent2"
                  />
                </label>
                {selectedText.moveEnabled && (
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div>
                      <span className="text-gray-400">End X ({Math.round((selectedText.endX ?? 0.5) * 100)}%)</span>
                      <input
                        type="range"
                        min={0.05}
                        max={0.95}
                        step={0.02}
                        value={selectedText.endX ?? 0.5}
                        onChange={(e) =>
                          updateText(selectedText.id, { endX: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <span className="text-gray-400">End Y ({Math.round((selectedText.endY ?? 0.5) * 100)}%)</span>
                      <input
                        type="range"
                        min={0.05}
                        max={0.95}
                        step={0.02}
                        value={selectedText.endY ?? 0.5}
                        onChange={(e) =>
                          updateText(selectedText.id, { endY: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-studio-border">
                <div>
                  <span className="text-[10px] text-gray-400">Start (s)</span>
                  <input
                    type="number"
                    min={0}
                    max={project.scene.duration}
                    step={0.1}
                    value={selectedText.startTime}
                    onChange={(e) =>
                      updateText(selectedText.id, {
                        startTime: Math.max(0, parseFloat(e.target.value) || 0),
                      })
                    }
                    className="w-full mt-1 rounded-lg bg-studio-card border border-studio-border px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400">End (s)</span>
                  <input
                    type="number"
                    min={0.5}
                    max={project.scene.duration}
                    step={0.1}
                    value={selectedText.endTime}
                    onChange={(e) =>
                      updateText(selectedText.id, {
                        endTime: Math.min(
                          project.scene.duration,
                          parseFloat(e.target.value) || project.scene.duration
                        ),
                      })
                    }
                    className="w-full mt-1 rounded-lg bg-studio-card border border-studio-border px-2 py-1 text-xs"
                  />
                </div>
              </div>
            </div>
          ) : selectedWidget ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-studio-pink capitalize">
                  Edit {selectedWidget.type}
                </h2>
                <button
                  onClick={deleteSelected}
                  className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={selectedWidget.label}
                onChange={(e) => updateWidget(selectedWidget.id, { label: e.target.value })}
                className="w-full rounded-xl bg-studio-card border border-studio-border px-2.5 py-1.5 text-xs"
              />
              {selectedWidget.type !== "ticker" &&
                selectedWidget.type !== "audioViz" &&
                selectedWidget.type !== "sticker" && (
                  <input
                    type="text"
                    placeholder="Sub-label"
                    value={selectedWidget.sublabel || ""}
                    onChange={(e) =>
                      updateWidget(selectedWidget.id, { sublabel: e.target.value })
                    }
                    className="w-full rounded-xl bg-studio-card border border-studio-border px-2.5 py-1.5 text-xs"
                  />
                )}
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-gray-400">Scale</span>
                  <span>{selectedWidget.scale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.2}
                  step={0.05}
                  value={selectedWidget.scale}
                  onChange={(e) =>
                    updateWidget(selectedWidget.id, { scale: parseFloat(e.target.value) })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-gray-400 block mb-1">Primary</span>
                  <input
                    type="color"
                    value={selectedWidget.primaryColor}
                    onChange={(e) =>
                      updateWidget(selectedWidget.id, { primaryColor: e.target.value })
                    }
                    className="w-full h-7 rounded bg-transparent cursor-pointer"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block mb-1">Text/Accent</span>
                  <input
                    type="color"
                    value={selectedWidget.secondaryColor}
                    onChange={(e) =>
                      updateWidget(selectedWidget.id, { secondaryColor: e.target.value })
                    }
                    className="w-full h-7 rounded bg-transparent cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-gray-400">Anim Speed</span>
                  <span>{(selectedWidget.animSpeed ?? 1).toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={3}
                  step={0.1}
                  value={selectedWidget.animSpeed ?? 1}
                  onChange={(e) =>
                    updateWidget(selectedWidget.id, { animSpeed: parseFloat(e.target.value) })
                  }
                />
              </div>
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-gray-400">Continuous Spin</span>
                  <span>{(selectedWidget.spinSpeed ?? 0).toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4}
                  step={0.1}
                  value={selectedWidget.spinSpeed ?? 0}
                  onChange={(e) =>
                    updateWidget(selectedWidget.id, { spinSpeed: parseFloat(e.target.value) })
                  }
                />
              </div>
              <div className="p-2.5 rounded-xl bg-studio-card/70 border border-studio-border space-y-2">
                <label className="flex items-center justify-between text-[11px] font-bold text-studio-pink">
                  <span>Move Path (Start → End)</span>
                  <input
                    type="checkbox"
                    checked={Boolean(selectedWidget.moveEnabled)}
                    onChange={(e) =>
                      updateWidget(selectedWidget.id, {
                        moveEnabled: e.target.checked,
                        endX: selectedWidget.endX ?? Math.min(0.85, selectedWidget.x + 0.25),
                        endY: selectedWidget.endY ?? selectedWidget.y,
                      })
                    }
                    className="accent-studio-pink"
                  />
                </label>
                {selectedWidget.moveEnabled && (
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div>
                      <span className="text-gray-400">End X ({Math.round((selectedWidget.endX ?? 0.5) * 100)}%)</span>
                      <input
                        type="range"
                        min={0.05}
                        max={0.95}
                        step={0.02}
                        value={selectedWidget.endX ?? 0.5}
                        onChange={(e) =>
                          updateWidget(selectedWidget.id, { endX: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <span className="text-gray-400">End Y ({Math.round((selectedWidget.endY ?? 0.5) * 100)}%)</span>
                      <input
                        type="range"
                        min={0.05}
                        max={0.95}
                        step={0.02}
                        value={selectedWidget.endY ?? 0.5}
                        onChange={(e) =>
                          updateWidget(selectedWidget.id, { endY: parseFloat(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-studio-border">
                <div>
                  <span className="text-[10px] text-gray-400">Start (s)</span>
                  <input
                    type="number"
                    min={0}
                    max={project.scene.duration}
                    step={0.1}
                    value={selectedWidget.startTime}
                    onChange={(e) =>
                      updateWidget(selectedWidget.id, {
                        startTime: Math.max(0, parseFloat(e.target.value) || 0),
                      })
                    }
                    className="w-full mt-1 rounded-lg bg-studio-card border border-studio-border px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400">End (s)</span>
                  <input
                    type="number"
                    min={0.5}
                    max={project.scene.duration}
                    step={0.1}
                    value={selectedWidget.endTime}
                    onChange={(e) =>
                      updateWidget(selectedWidget.id, {
                        endTime: Math.min(
                          project.scene.duration,
                          parseFloat(e.target.value) || project.scene.duration
                        ),
                      })
                    }
                    className="w-full mt-1 rounded-lg bg-studio-card border border-studio-border px-2 py-1 text-xs"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 px-3">
              <Sparkles className="w-8 h-8 text-amber-400/70 mb-3" />
              <div className="text-xs font-bold text-gray-100 mb-1">Pro Inspector</div>
              <p className="text-[11px] leading-relaxed">
                ಟೈಮ್‌ಲೈನ್ ಅಥವಾ ಸ್ಕ್ರೀನ್ ಮೇಲಿನ ಯಾವುದೇ <strong className="text-white">3D Object, Text, ಅಥವಾ Widget</strong> ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ ಪೂರ್ತಿ ಕಸ್ಟಮ್ ಮಾಡಿ!
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Bottom Multi-Track Timeline */}
      <TimelineBar
        project={project}
        currentTime={currentTime}
        isPlaying={isPlaying}
        selectedId={selectedId}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onRestart={() => {
          setCurrentTime(0);
          setIsPlaying(true);
        }}
        onSeek={(t) => {
          setIsPlaying(false);
          setCurrentTime(t);
        }}
        onDurationChange={handleDurationChange}
        onSelectLayer={setSelectedId}
      />

      {/* Saved Projects Modal */}
      {showSavedDrawer && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-studio-panel border border-studio-border p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold">Saved Local Projects</h3>
              <button onClick={() => setShowSavedDrawer(false)}>
                <X className="w-4 h-4 text-gray-400 hover:text-white" />
              </button>
            </div>
            <button
              onClick={() => {
                setProject(createInitialProject());
                setSelectedId(null);
                setShowSavedDrawer(false);
              }}
              className="w-full mb-3 py-2 rounded-xl bg-studio-accent text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> New 4K 3D Project
            </button>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {savedProjects.length === 0 ? (
                <div className="text-center text-xs text-gray-500 py-6">No saved projects yet.</div>
              ) : (
                savedProjects.map((sp) => (
                  <div
                    key={sp.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-studio-card border border-studio-border"
                  >
                    <button
                      onClick={() => {
                        setProject(sp);
                        setSelectedId(null);
                        setShowSavedDrawer(false);
                      }}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="text-xs font-semibold truncate">{sp.name}</div>
                      <div className="text-[10px] text-gray-400">
                        {new Date(sp.updatedAt).toLocaleString()}
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        deleteLocalProject(sp.id);
                        setSavedProjects(listLocalProjects());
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
