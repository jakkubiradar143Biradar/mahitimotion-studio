"use client";

import React, { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  Film,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  createDefaultSlide,
  MotionProject,
  MotionSlide,
  MotionTheme,
  PhotoMotion,
  THEME_PALETTES,
} from "@/types/motion";

interface BackgroundSidebarProps {
  project: MotionProject;
  selectedSlideId: string;
  totalDuration: number;
  onSelectSlide: (id: string) => void;
  onUpdateProject: (updater: (p: MotionProject) => MotionProject) => void;
  onUpdateSlide: (id: string, patch: Partial<MotionSlide>) => void;
  onMoveSlide: (id: string, dir: -1 | 1) => void;
  onDeleteSlide: (id: string) => void;
}

const MOTION_OPTIONS: { id: PhotoMotion; label: string }[] = [
  { id: "none", label: "Static" },
  { id: "zoomIn", label: "Zoom In" },
  { id: "zoomOut", label: "Zoom Out" },
  { id: "panLeft", label: "Pan Left" },
  { id: "panRight", label: "Pan Right" },
  { id: "float3d", label: "Float 3D" },
];

export default function BackgroundSidebar({
  project,
  selectedSlideId,
  totalDuration,
  onSelectSlide,
  onUpdateProject,
  onUpdateSlide,
  onMoveSlide,
  onDeleteSlide,
}: BackgroundSidebarProps) {
  const [bgOpen, setBgOpen] = useState(true);
  const [readymadeOpen, setReadymadeOpen] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const multiFileRef = useRef<HTMLInputElement | null>(null);
  const replaceFileRef = useRef<HTMLInputElement | null>(null);

  const selectedSlide =
    project.slides.find((s) => s.id === selectedSlideId) || project.slides[0];

  const handleMultiBackgroundUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newSlides: MotionSlide[] = Array.from(files).map((file, i) => {
      const isVideo = file.type.startsWith("video/");
      const url = URL.createObjectURL(file);
      const sl = createDefaultSlide("photo");
      sl.id = `bg-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`;
      sl.duration = 5;
      sl.headline = "";
      sl.kicker = "";
      sl.subtitle = "";
      sl.pillText = "";
      sl.captionText = "";
      sl.points = [];
      sl.mediaUrl = url;
      sl.mediaType = isVideo ? "video" : "image";
      sl.mediaFileName = file.name;
      sl.mediaFrame = "fullBleed";
      sl.layout = "fullPhoto";
      sl.photoMotion = isVideo ? "none" : "zoomIn";
      return sl;
    });

    onUpdateProject((p) => ({
      ...p,
      slides: [...p.slides, ...newSlides],
    }));
    if (newSlides[0]) onSelectSlide(newSlides[0].id);
  };

  const handleReplaceBgFile = (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !selectedSlide) return;
    const isVideo = file.type.startsWith("video/");
    const url = URL.createObjectURL(file);
    onUpdateSlide(selectedSlide.id, {
      mediaUrl: url,
      mediaType: isVideo ? "video" : "image",
      mediaFileName: file.name,
      mediaFrame: "fullBleed",
      layout: "fullPhoto",
      photoMotion: isVideo ? "none" : selectedSlide.photoMotion || "zoomIn",
    });
  };

  const handleApplyReadymadeTheme = (theme: MotionTheme) => {
    if (selectedSlide) {
      onUpdateSlide(selectedSlide.id, {
        themeOverride: theme,
        mediaUrl: null,
        mediaType: "none",
        mediaFileName: THEME_PALETTES[theme]?.label || theme,
      });
      return;
    }
    const sl = createDefaultSlide("photo");
    sl.id = `bg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    sl.duration = 5;
    sl.themeOverride = theme;
    sl.headline = "";
    sl.kicker = "";
    sl.subtitle = "";
    sl.pillText = "";
    sl.captionText = "";
    sl.points = [];
    sl.widgets = [];
    onUpdateProject((p) => ({
      ...p,
      slides: [...p.slides, sl],
    }));
    onSelectSlide(sl.id);
  };

  const handleAddBlankBg = () => {
    const sl = createDefaultSlide("photo");
    sl.id = `bg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    sl.duration = 5;
    sl.headline = "";
    sl.kicker = "";
    sl.subtitle = "";
    sl.pillText = "";
    sl.captionText = "";
    sl.points = [];
    sl.layout = "photo";
    onUpdateProject((p) => ({
      ...p,
      slides: [...p.slides, sl],
    }));
    onSelectSlide(sl.id);
  };

  const handleDuplicateSlide = (sl: MotionSlide) => {
    const copy: MotionSlide = {
      ...sl,
      id: `bg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    onUpdateProject((p) => {
      const idx = p.slides.findIndex((x) => x.id === sl.id);
      const next = [...p.slides];
      next.splice(idx + 1, 0, copy);
      return { ...p, slides: next };
    });
    onSelectSlide(copy.id);
  };

  const handleDropReorder = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) {
      setDragIdx(null);
      return;
    }
    onUpdateProject((p) => {
      const next = [...p.slides];
      const [moved] = next.splice(dragIdx, 1);
      next.splice(targetIdx, 0, moved);
      return { ...p, slides: next };
    });
    setDragIdx(null);
  };

  const handleSetTotalLength = (targetSec: number) => {
    const count = Math.max(1, project.slides.length);
    const each = Math.max(1, Number((targetSec / count).toFixed(1)));
    onUpdateProject((p) => ({
      ...p,
      slides: p.slides.map((s) => ({ ...s, duration: each })),
    }));
  };

  const fmtSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // Precompute start/end timecodes
  let running = 0;
  const timecodes = project.slides.map((s) => {
    const start = running;
    running += Math.max(1, s.duration);
    return { start, end: running };
  });

  return (
    <div className="flex flex-col h-full overflow-y-auto p-3 space-y-2.5 bg-[#12141a]">
      {/* Primary Background Accordion Header */}
      <button
        onClick={() => setBgOpen((o) => !o)}
        className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between transition ${
          bgOpen
            ? "bg-gradient-to-r from-[#F26513]/20 to-[#FF9F1C]/10 border-[#F26513] text-white"
            : "bg-black/40 border-white/10 text-gray-200 hover:border-white/30"
        }`}
      >
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-[#F26513] flex items-center justify-center shadow">
            <Layers className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="text-left leading-tight">
            <div className="text-xs font-extrabold">Background</div>
            <div className="text-[9px] text-gray-400">
              {project.slides.length} clips • {fmtSec(totalDuration)} total
            </div>
          </div>
        </div>
        {bgOpen ? (
          <ChevronDown className="w-4 h-4 text-[#F26513]" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-400" />
        )}
      </button>

      {bgOpen && (
        <div className="space-y-3">
          {/* Quick Total Length Strip */}
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
            {[
              { label: "15s", sec: 15 },
              { label: "30s", sec: 30 },
              { label: "60s", sec: 60 },
              { label: "2m", sec: 120 },
              { label: "5m", sec: 300 },
            ].map((p) => (
              <button
                key={p.sec}
                onClick={() => handleSetTotalLength(p.sec)}
                className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition ${
                  Math.abs(totalDuration - p.sec) < 1.5
                    ? "bg-[#F26513] text-white shadow"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* 1. Readymade Background Collapsible */}
          <div className="rounded-xl border border-white/10 bg-black/30 overflow-hidden">
            <button
              onClick={() => setReadymadeOpen((o) => !o)}
              className="w-full px-3 py-2 flex items-center justify-between text-[11px] font-bold text-white hover:bg-white/5 transition"
            >
              <span className="flex items-center gap-2">
                <Palette className="w-3.5 h-3.5 text-amber-400" />
                Readymade Background
              </span>
              {readymadeOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              )}
            </button>

            {readymadeOpen && (
              <div className="p-2 pt-1 space-y-2 border-t border-white/10">
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.values(THEME_PALETTES).map((tp) => {
                    const active =
                      (selectedSlide?.themeOverride || project.theme) === tp.id;
                    return (
                      <button
                        key={tp.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("application/mahiti-bg", tp.id);
                          e.dataTransfer.effectAllowed = "copy";
                        }}
                        onClick={() => handleApplyReadymadeTheme(tp.id)}
                        title="Click or Drag to add as new Background clip"
                        className={`relative h-12 rounded-lg border overflow-hidden text-left transition cursor-grab active:cursor-grabbing ${
                          active
                            ? "border-[#F26513] ring-1 ring-[#F26513]"
                            : "border-white/10 hover:border-white/30"
                        }`}
                        style={{
                          background: `linear-gradient(135deg, ${tp.bgBase} 0%, ${tp.bgAlt} 100%)`,
                        }}
                      >
                        <span
                          className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full ring-1 ring-black/20"
                          style={{ backgroundColor: tp.accent }}
                        />
                        <span
                          className="absolute bottom-1.5 left-2 right-2 text-[9px] font-extrabold truncate"
                          style={{ color: tp.textPrimary }}
                        >
                          {tp.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. Custom Background Upload (Multiple Image/Video) */}
          <div className="space-y-2">
            <input
              ref={multiFileRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleMultiBackgroundUpload(e.target.files);
                e.currentTarget.value = "";
              }}
            />

            <div className="flex gap-1.5">
              <button
                onClick={() => multiFileRef.current?.click()}
                className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#F26513] to-[#FF8C1A] hover:opacity-95 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 shadow-lg shadow-orange-500/20 transition"
              >
                <Upload className="w-3.5 h-3.5" />
                Add Image / Video
              </button>
              <button
                onClick={handleAddBlankBg}
                title="Add Blank Background Clip"
                className="px-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white flex items-center justify-center transition"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {selectedSlide && (
              <div className="flex gap-1.5">
                <input
                  ref={replaceFileRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    handleReplaceBgFile(e.target.files);
                    e.target.value = "";
                  }}
                />
                <button
                  onClick={() => replaceFileRef.current?.click()}
                  className="flex-1 py-2 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/30 border border-sky-400/35 text-sky-200 text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition"
                >
                  🔄 Replace Selected BG
                </button>
                {selectedSlide.mediaUrl && (
                  <button
                    onClick={() =>
                      onUpdateSlide(selectedSlide.id, {
                        mediaUrl: null,
                        mediaType: "none",
                        mediaFileName: null,
                      })
                    }
                    title="Clear image/video from selected BG"
                    className="px-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/30 border border-red-400/30 text-red-200 text-[10px] font-bold transition"
                  >
                    Clear
                  </button>
                )}
              </div>
            )}

            {/* Proportional Visual Timeline Bar */}
            {project.slides.length > 0 && (
              <div className="flex h-2 w-full rounded-full overflow-hidden bg-black/50 gap-[2px] p-[2px]">
                {project.slides.map((sl, idx) => {
                  const pct = (Math.max(1, sl.duration) / Math.max(1, totalDuration)) * 100;
                  const active = sl.id === selectedSlideId;
                  return (
                    <button
                      key={sl.id}
                      onClick={() => onSelectSlide(sl.id)}
                      title={`#${idx + 1} (${sl.duration}s)`}
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition ${
                        active ? "bg-[#F26513]" : "bg-white/25 hover:bg-white/45"
                      }`}
                    />
                  );
                })}
              </div>
            )}

            {/* Drag-and-Drop Serial Sequence List */}
            <div className="space-y-1.5">
              {project.slides.map((sl, idx) => {
                const isSel = sl.id === selectedSlideId;
                const tc = timecodes[idx];
                const palette =
                  THEME_PALETTES[sl.themeOverride || project.theme] ||
                  THEME_PALETTES.obsidianGold;

                return (
                  <div
                    key={sl.id}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropReorder(idx)}
                    onDragEnd={() => setDragIdx(null)}
                    onClick={() => onSelectSlide(sl.id)}
                    className={`group rounded-xl border p-1.5 cursor-pointer transition flex items-center gap-2 ${
                      isSel
                        ? "bg-[#F26513]/15 border-[#F26513] shadow-[0_0_0_1px_rgba(242,101,19,0.25)]"
                        : "bg-black/35 border-white/10 hover:border-white/25"
                    } ${dragIdx === idx ? "opacity-50 scale-[0.98]" : ""}`}
                  >
                    {/* Drag Grip */}
                    <GripVertical className="w-3.5 h-3.5 text-gray-500 group-hover:text-gray-300 cursor-grab shrink-0" />

                    {/* Live Visual Thumbnail */}
                    <div
                      className="relative w-14 h-9 rounded-lg overflow-hidden border border-white/15 shrink-0 flex items-center justify-center"
                      style={{
                        background:
                          sl.mediaType === "image" && sl.mediaUrl
                            ? `url(${sl.mediaUrl}) center/cover`
                            : `linear-gradient(135deg, ${palette.bgBase}, ${palette.bgAlt})`,
                      }}
                    >
                      {sl.mediaType === "video" && (
                        <Film className="w-4 h-4 text-sky-400 drop-shadow" />
                      )}
                      {sl.mediaType === "none" && (
                        <ImageIcon className="w-3.5 h-3.5 text-white/40" />
                      )}
                      <span className="absolute top-0.5 left-0.5 px-1 rounded bg-black/75 text-[8px] font-extrabold text-white">
                        {idx + 1}
                      </span>
                    </div>

                    {/* Meta + Duration */}
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-bold text-white truncate">
                        {sl.mediaFileName || palette.label}
                      </div>
                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <span className="text-[9px] font-mono text-gray-400">
                          {fmtSec(tc.start)}–{fmtSec(tc.end)}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <input
                            type="number"
                            min={1}
                            max={300}
                            step={0.5}
                            value={sl.duration}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              onUpdateSlide(sl.id, {
                                duration: Math.max(1, parseFloat(e.target.value) || 5),
                              })
                            }
                            className="w-10 rounded bg-black/60 border border-white/15 px-1 py-0 text-[9px] text-center font-mono text-white"
                          />
                          <span className="text-[8px] text-gray-500">s</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex flex-col gap-0.5 shrink-0">
                      <div className="flex gap-0.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveSlide(sl.id, -1);
                          }}
                          className="p-0.5 rounded bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white"
                          title="Move Up"
                        >
                          <ArrowUp className="w-2.5 h-2.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveSlide(sl.id, 1);
                          }}
                          className="p-0.5 rounded bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white"
                          title="Move Down"
                        >
                          <ArrowDown className="w-2.5 h-2.5" />
                        </button>
                      </div>
                      <div className="flex gap-0.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicateSlide(sl);
                          }}
                          className="p-0.5 rounded bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white"
                          title="Duplicate"
                        >
                          <Copy className="w-2.5 h-2.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSlide(sl.id);
                          }}
                          className="p-0.5 rounded bg-red-500/15 hover:bg-red-500/35 text-red-300"
                          title="Delete"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Selected Background Motion Effect */}
          {selectedSlide && (
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
              <div className="text-[10px] font-bold text-gray-300 flex items-center gap-1.5 uppercase tracking-wide">
                <Sparkles className="w-3 h-3 text-[#F26513]" />
                Clip Motion
              </div>
              <div className="grid grid-cols-3 gap-1">
                {MOTION_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => onUpdateSlide(selectedSlide.id, { photoMotion: m.id })}
                    className={`py-1 rounded-lg border text-[9px] font-bold transition ${
                      (selectedSlide.photoMotion || "none") === m.id
                        ? "bg-[#F26513] border-[#F26513] text-white"
                        : "bg-black/40 border-white/10 text-gray-400 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 4. Bottom Video Progress Bar Show / Hide & Color */}
          <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wide">
                Progress Bar
              </span>
              <button
                onClick={() =>
                  onUpdateProject((p) => ({
                    ...p,
                    showProgressBar: p.showProgressBar === false ? true : false,
                  }))
                }
                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border transition ${
                  project.showProgressBar !== false
                    ? "bg-emerald-500/25 border-emerald-400/50 text-emerald-200"
                    : "bg-red-500/20 border-red-400/40 text-red-200"
                }`}
              >
                {project.showProgressBar !== false ? "ON (Hide)" : "OFF (Hidden)"}
              </button>
            </div>
            {project.showProgressBar !== false && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { label: "Default", val: "" },
                  { label: "Red", val: "#EF4444" },
                  { label: "Gold", val: "#FACC15" },
                  { label: "Green", val: "#22C55E" },
                  { label: "Cyan", val: "#22D3EE" },
                  { label: "White", val: "#FFFFFF" },
                ].map((c) => {
                  const active = (project.progressBarColor || "") === c.val;
                  return (
                    <button
                      key={c.label}
                      onClick={() =>
                        onUpdateProject((p) => ({ ...p, progressBarColor: c.val }))
                      }
                      title={c.label}
                      className={`h-6 px-2 rounded-md text-[9px] font-bold border transition flex items-center gap-1 ${
                        active
                          ? "border-white text-white bg-white/15"
                          : "border-white/15 text-gray-300 bg-black/40 hover:bg-white/10"
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/30"
                        style={{ backgroundColor: c.val || "#F26513" }}
                      />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
