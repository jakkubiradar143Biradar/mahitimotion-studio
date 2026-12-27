"use client";

import React, { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  Layers,
  Palette,
  Plus,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import {
  createDefaultSlide,
  MotionProject,
  MotionSlide,
  MotionTheme,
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
  const multiFileRef = useRef<HTMLInputElement | null>(null);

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
      return sl;
    });

    onUpdateProject((p) => ({
      ...p,
      slides: [...p.slides, ...newSlides],
    }));
    if (newSlides[0]) {
      onSelectSlide(newSlides[0].id);
    }
  };

  const handleApplyReadymadeTheme = (theme: MotionTheme) => {
    onUpdateProject((p) => ({
      ...p,
      theme,
      customBgImageUrl: null,
      customBgFileName: null,
    }));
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
    onUpdateProject((p) => ({
      ...p,
      slides: [...p.slides, sl],
    }));
    onSelectSlide(sl.id);
  };

  const fmtSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto p-3 space-y-2.5">
      {/* Main Background Accordion Button (Opens inline inside sidebar — NO popup!) */}
      <button
        onClick={() => setBgOpen((o) => !o)}
        className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between transition ${
          bgOpen
            ? "bg-[#F26513]/15 border-[#F26513] text-white"
            : "bg-black/35 border-white/10 text-gray-200 hover:border-white/30"
        }`}
      >
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#F26513]" />
          <span className="text-xs font-extrabold">Background</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono text-gray-300">
            {project.slides.length} • {fmtSec(totalDuration)}
          </span>
          {bgOpen ? (
            <ChevronDown className="w-4 h-4 text-[#F26513]" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-400" />
          )}
        </div>
      </button>

      {bgOpen && (
        <div className="space-y-2.5 pl-1">
          {/* 1. Readymade Background Button */}
          <button
            onClick={() => setReadymadeOpen((o) => !o)}
            className="w-full px-3 py-2 rounded-xl border border-white/10 bg-black/30 hover:border-white/30 flex items-center justify-between text-xs font-bold text-white transition"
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
            <div className="grid grid-cols-2 gap-1.5 p-2 rounded-xl bg-black/30 border border-white/10">
              {Object.values(THEME_PALETTES).map((tp) => (
                <button
                  key={tp.id}
                  onClick={() => handleApplyReadymadeTheme(tp.id)}
                  className={`p-2 rounded-lg border text-left transition ${
                    project.theme === tp.id
                      ? "border-[#F26513] ring-1 ring-[#F26513]"
                      : "border-white/10 hover:border-white/30"
                  }`}
                  style={{ background: tp.bgBase }}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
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
          )}

          {/* 2. Custom Background (Multiple Image & Video Upload) */}
          <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-[#F26513]" />
                Custom Background
              </span>
              <button
                onClick={handleAddBlankBg}
                title="Add blank background"
                className="p-1 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 text-gray-300"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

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

            <button
              onClick={() => multiFileRef.current?.click()}
              className="w-full py-2.5 px-3 rounded-lg bg-[#F26513] hover:bg-[#d9580e] text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition"
            >
              <Upload className="w-3.5 h-3.5" />
              Select Image / Video (Multiple)
            </button>

            {/* Serial Order List (1, 2, 3...) — plays strictly in this order! */}
            <div className="space-y-1.5 pt-1">
              {project.slides.map((sl, idx) => {
                const isSel = sl.id === selectedSlideId;
                return (
                  <div
                    key={sl.id}
                    onClick={() => onSelectSlide(sl.id)}
                    className={`p-2 rounded-lg border cursor-pointer transition space-y-1.5 ${
                      isSel
                        ? "bg-[#F26513]/15 border-[#F26513]"
                        : "bg-black/40 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-md bg-[#F26513] text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        {sl.mediaType === "video" ? (
                          <Video className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        ) : sl.mediaType === "image" ? (
                          <ImageIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <Palette className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                        <span className="text-[10px] font-bold text-white truncate">
                          {sl.mediaFileName || `BG ${idx + 1}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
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
                          className="w-12 rounded bg-black/60 border border-white/20 px-1 py-0.5 text-[10px] text-center font-mono text-white"
                        />
                        <span className="text-[9px] text-gray-400">s</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveSlide(sl.id, -1);
                        }}
                        title="Move Up"
                        className="p-1 rounded bg-white/5 hover:bg-white/15 text-gray-300"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveSlide(sl.id, 1);
                        }}
                        title="Move Down"
                        className="p-1 rounded bg-white/5 hover:bg-white/15 text-gray-300"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSlide(sl.id);
                        }}
                        title="Delete"
                        className="p-1 rounded bg-red-500/15 hover:bg-red-500/35 text-red-300"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
