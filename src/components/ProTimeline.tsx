"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Copy,
  Film,
  Image as ImageIcon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scissors,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  MotionProject,
  MotionSlide,
  SlideWidget,
  THEME_PALETTES,
  WIDGET_3D_TEMPLATES,
  WIDGET_TEMPLATES,
} from "@/types/motion";

export interface AudioClipItem {
  id: string;
  name: string;
  start: number;
  end: number;
}

interface ProTimelineProps {
  project: MotionProject;
  selectedSlideId: string;
  selectedWidgetId: string | null;
  currentTime: number;
  totalDuration: number;
  isPlaying: boolean;
  onSeek: (t: number) => void;
  onTogglePlay: () => void;
  onRestart: () => void;
  onSelectSlide: (id: string) => void;
  onSelectWidget: (id: string) => void;
  onDeselectAll?: () => void;
  onSelectAudio?: () => void;
  selectedAudio?: boolean;
  audioTrimEnd?: number;
  audioClips?: AudioClipItem[];
  selectedAudioClipId?: string | null;
  onSelectAudioClip?: (id: string) => void;
  onSplitAudio?: (atSec: number) => void;
  onSplitAudioClip?: (clipId: string, atSec: number) => void;
  onResizeAudioClip?: (clipId: string, newEnd: number) => void;
  onMoveAudioClip?: (clipId: string, newStart: number, newEnd: number) => void;
  onAddBlankBg: () => void;
  onSplitSlide: (slideId: string, splitLocalTime: number) => void;
  onSplitWidget?: (slideId: string, widgetId: string, splitLocalTime: number) => void;
  onUpdateWidgetTiming?: (
    slideId: string,
    widgetId: string,
    startTime: number,
    endTime: number
  ) => void;
  onMoveWidgetToSlide?: (
    fromSlideId: string,
    toSlideId: string,
    widgetId: string,
    newStartTime: number,
    newEndTime: number
  ) => void;
  onMoveWidgetLayer?: (slideId: string, widgetId: string, dir: -1 | 1) => void;
  onReorderWidgetLayer?: (
    slideId: string,
    fromWidgetId: string,
    toWidgetId: string
  ) => void;
  onResizeSlideDuration?: (slideId: string, newDuration: number) => void;
  onReorderSlides?: (fromIndex: number, toIndex: number) => void;
  onDuplicateSlide: (sl: MotionSlide) => void;
  onDeleteSlide: (id: string) => void;
  onDeleteWidget: (id: string) => void;
  onDeleteAudioClip?: (clipId: string | null) => void;
  onDropNewWidget?: (type: string, globalTimeSec: number, laneIndex?: number) => void;
}

export default function ProTimeline({
  project,
  selectedSlideId,
  selectedWidgetId,
  currentTime,
  totalDuration,
  isPlaying,
  onSeek,
  onTogglePlay,
  onRestart,
  onSelectSlide,
  onSelectWidget,
  onDeselectAll,
  onSelectAudio,
  selectedAudio,
  audioTrimEnd,
  audioClips,
  selectedAudioClipId,
  onSelectAudioClip,
  onSplitAudio,
  onSplitAudioClip,
  onResizeAudioClip,
  onMoveAudioClip,
  onAddBlankBg,
  onSplitSlide,
  onSplitWidget,
  onUpdateWidgetTiming,
  onMoveWidgetToSlide,
  onMoveWidgetLayer,
  onReorderWidgetLayer,
  onResizeSlideDuration,
  onReorderSlides,
  onDuplicateSlide,
  onDeleteSlide,
  onDeleteWidget,
  onDeleteAudioClip,
  onDropNewWidget,
}: ProTimelineProps) {
  const [pxPerSec, setPxPerSec] = useState(28);
  const [widgetDropOver, setWidgetDropOver] = useState(false);
  const [hoverLaneIdx, setHoverLaneIdx] = useState<number | null>(null);
  const [extraLanes, setExtraLanes] = useState(0);
  const trackScrollRef = useRef<HTMLDivElement | null>(null);

  const safeTotal = Math.max(1, totalDuration);
  const GUTTER = 28;
  const timelineWidth = Math.max(760, Math.ceil(safeTotal * pxPerSec) + GUTTER + 120);

  const slideRanges = useMemo(() => {
    let acc = 0;
    return project.slides.map((sl) => {
      const start = acc;
      const dur = Math.max(1, sl.duration);
      acc += dur;
      return { slide: sl, start, end: acc, dur };
    });
  }, [project.slides]);

  const currentSlideRange =
    slideRanges.find((r) => currentTime >= r.start && currentTime < r.end) ||
    slideRanges[slideRanges.length - 1];

  const selectedSlide =
    project.slides.find((s) => s.id === selectedSlideId) || project.slides[0];

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const d = Math.floor((sec % 1) * 10);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${d}`;
  };

  const handleRulerSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - GUTTER;
    const t = Math.max(0, Math.min(safeTotal, x / pxPerSec));
    onDeselectAll?.();
    onSeek(t);
  };

  const tickStep = pxPerSec < 16 ? 10 : pxPerSec < 36 ? 5 : 2;
  const ticks: number[] = [];
  for (let t = 0; t <= Math.ceil(safeTotal) + tickStep; t += tickStep) {
    ticks.push(t);
  }

  const allWidgets = useMemo(() => {
    const list: {
      widget: SlideWidget;
      slideId: string;
      globalStart: number;
      globalEnd: number;
    }[] = [];
    for (const r of slideRanges) {
      for (const w of r.slide.widgets || []) {
        list.push({
          widget: w,
          slideId: r.slide.id,
          globalStart: r.start + w.startTime,
          globalEnd: r.start + w.endTime,
        });
      }
    }
    return list;
  }, [slideRanges]);

  // Lane Packing: respects explicit laneIndex (L1/L2/L3...) if set, otherwise packs side-by-side!
  const lanes = useMemo(() => {
    const sorted = [...allWidgets].sort((a, b) => a.globalStart - b.globalStart);
    const rows: (typeof allWidgets)[] = [];
    const ensureRow = (idx: number) => {
      while (rows.length <= idx) rows.push([]);
    };
    for (const item of sorted) {
      if (typeof item.widget.laneIndex === "number" && item.widget.laneIndex >= 0) {
        ensureRow(item.widget.laneIndex);
        rows[item.widget.laneIndex].push(item);
        continue;
      }
      let placed = false;
      for (const row of rows) {
        const last = row[row.length - 1];
        if (!last || last.globalEnd <= item.globalStart + 0.05) {
          row.push(item);
          placed = true;
          break;
        }
      }
      if (!placed) rows.push([item]);
    }
    return rows;
  }, [allWidgets]);

  void onReorderWidgetLayer;

  return (
    <section className="h-[210px] sm:h-[280px] lg:h-[320px] border-t border-white/10 bg-[#101218] flex flex-col shrink-0 select-none">
      {/* Toolbar */}
      <div className="h-10 px-2 sm:px-3 border-b border-white/10 bg-[#14171f] flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 overflow-x-auto">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              if (selectedAudio && onSplitAudioClip && audioClips && audioClips.length > 0) {
                const target =
                  audioClips.find((c) => c.id === selectedAudioClipId) ||
                  audioClips.find((c) => currentTime > c.start + 0.3 && currentTime < c.end - 0.3);
                if (target) {
                  const at =
                    currentTime > target.start + 0.3 && currentTime < target.end - 0.3
                      ? currentTime
                      : (target.start + target.end) / 2;
                  onSplitAudioClip(target.id, Number(at.toFixed(1)));
                  return;
                }
              }
              if (selectedAudio && onSplitAudio) {
                onSplitAudio(Number(currentTime.toFixed(1)));
                return;
              }
              if (selectedWidgetId && onSplitWidget) {
                const target = allWidgets.find((x) => x.widget.id === selectedWidgetId);
                if (target) {
                  const r = slideRanges.find((sr) => sr.slide.id === target.slideId);
                  if (r) {
                    const local = currentTime - r.start;
                    const splitAt =
                      local > target.widget.startTime + 0.3 &&
                      local < target.widget.endTime - 0.3
                        ? local
                        : (target.widget.startTime + target.widget.endTime) / 2;
                    onSplitWidget(
                      target.slideId,
                      target.widget.id,
                      Number(splitAt.toFixed(1))
                    );
                    return;
                  }
                }
              }
              if (!currentSlideRange) return;
              const local = currentTime - currentSlideRange.start;
              if (local > 0.5 && local < currentSlideRange.dur - 0.5) {
                onSplitSlide(currentSlideRange.slide.id, Number(local.toFixed(1)));
              } else {
                onSplitSlide(
                  currentSlideRange.slide.id,
                  Number((currentSlideRange.dur / 2).toFixed(1))
                );
              }
            }}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-bold text-gray-200 flex items-center gap-1 transition"
          >
            <Scissors className="w-3.5 h-3.5 text-[#F26513]" />
            {selectedAudio ? "Cut Audio" : selectedWidgetId ? "Split Layer" : "Split"}
          </button>

          <button
            onClick={() => selectedSlide && onDuplicateSlide(selectedSlide)}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-gray-300 hover:text-white transition"
            title="Duplicate Clip"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              if (selectedAudio && onDeleteAudioClip) {
                onDeleteAudioClip(selectedAudioClipId || null);
              } else if (selectedWidgetId) onDeleteWidget(selectedWidgetId);
              else if (selectedSlide) onDeleteSlide(selectedSlide.id);
            }}
            title={selectedAudio ? "Delete Selected Audio Clip" : "Delete Selected"}
            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/25 border border-red-400/25 text-red-300 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onAddBlankBg}
            className="px-2 py-1 rounded-lg bg-[#F26513]/15 hover:bg-[#F26513]/30 border border-[#F26513]/40 text-[#FF9F1C] text-[10px] font-extrabold flex items-center gap-1 transition"
          >
            <Plus className="w-3 h-3" /> Add BG
          </button>

          <button
            onClick={() => setExtraLanes((n) => Math.max(n, lanes.length) + 1)}
            title="Open a new empty layer track (L1, L2, L3, L4...)"
            className="px-2 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/45 text-indigo-200 text-[10px] font-extrabold flex items-center gap-1 transition"
          >
            <Plus className="w-3 h-3" /> Layer
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRestart}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-gray-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onTogglePlay}
            className="px-3.5 h-7 rounded-full bg-[#F26513] hover:bg-[#d9580e] text-white text-[11px] font-extrabold flex items-center gap-1 shadow"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? "Pause" : "Play"}
          </button>
          <span className="font-mono text-[11px] text-gray-200 min-w-[116px] text-center">
            {fmtTime(currentTime)}{" "}
            <span className="text-gray-500">/ {fmtTime(safeTotal)}</span>
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <button
            onClick={() => setPxPerSec((z) => Math.max(8, z - 6))}
            className="p-1 rounded bg-white/5 hover:bg-white/15 text-gray-300"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min={8}
            max={80}
            value={pxPerSec}
            onChange={(e) => setPxPerSec(parseInt(e.target.value, 10))}
            className="w-20 accent-[#F26513]"
          />
          <button
            onClick={() => setPxPerSec((z) => Math.min(80, z + 6))}
            className="p-1 rounded bg-white/5 hover:bg-white/15 text-gray-300"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              const containerW = trackScrollRef.current?.clientWidth || 800;
              setPxPerSec(
                Math.max(8, Math.min(80, Math.floor((containerW - 80) / safeTotal)))
              );
            }}
            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-bold text-gray-300"
          >
            Fit
          </button>
        </div>
      </div>

      {/* Scrollable Multi-Track Timeline */}
      <div ref={trackScrollRef} className="flex-1 overflow-x-auto overflow-y-hidden relative touch-pan-x">
        <div style={{ width: `${timelineWidth}px` }} className="relative h-full flex flex-col">
          {/* Time Ruler */}
          <div
            onClick={handleRulerSeek}
            className="h-6 border-b border-white/10 bg-[#0d0f14] relative cursor-pointer shrink-0"
          >
            {ticks.map((t) => (
              <div
                key={t}
                style={{ left: `${GUTTER + t * pxPerSec}px` }}
                className="absolute top-0 bottom-0 border-l border-white/15 pl-1 flex items-center"
              >
                <span className="text-[9px] font-mono text-gray-400">
                  {t >= 60 ? `${Math.floor(t / 60)}m${t % 60 ? t % 60 : ""}` : `${t}s`}
                </span>
              </div>
            ))}
          </div>

          {/* Track 1: Background Clips */}
          <div className="h-[68px] relative flex items-center border-b border-white/5 shrink-0">
            <div className="sticky left-0 z-30 w-7 h-full bg-[#101218]/95 border-r border-white/10 flex items-center justify-center text-[9px] font-extrabold text-orange-400 select-none">
              BG
            </div>
            {slideRanges.map(({ slide, start, dur }, idx) => {
              const palette =
                THEME_PALETTES[slide.themeOverride || project.theme] ||
                THEME_PALETTES.obsidianGold;
              const isSel = slide.id === selectedSlideId;
              return (
                <div
                  key={slide.id}
                  draggable={Boolean(onReorderSlides)}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/mahiti-bg-idx", String(idx));
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragOver={(e) => {
                    if (onReorderSlides) {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                    }
                  }}
                  onDrop={(e) => {
                    if (!onReorderSlides) return;
                    const raw = e.dataTransfer.getData("application/mahiti-bg-idx");
                    if (raw === "") return;
                    e.preventDefault();
                    e.stopPropagation();
                    const fromIdx = parseInt(raw, 10);
                    if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
                      onReorderSlides(fromIdx, idx);
                    }
                  }}
                  onClick={(e) => {
                    onDeselectAll?.();
                    onSelectSlide(slide.id);
                    const rect = e.currentTarget.getBoundingClientRect();
                    const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
                    const clickT = start + (relX / Math.max(1, rect.width)) * dur;
                    onSeek(Math.max(0, Math.min(safeTotal, clickT)));
                  }}
                  style={{
                    left: `${GUTTER + start * pxPerSec}px`,
                    width: `${Math.max(28, dur * pxPerSec - 2)}px`,
                    background:
                      slide.mediaType === "image" && slide.mediaUrl
                        ? `url(${slide.mediaUrl}) center/cover`
                        : `linear-gradient(135deg, ${palette.bgBase}, ${palette.bgAlt})`,
                  }}
                  className={`absolute h-[52px] rounded-lg overflow-hidden cursor-pointer border-2 transition ${
                    isSel
                      ? "border-[#F26513] ring-1 ring-[#F26513]/50 shadow-lg"
                      : "border-white/15 hover:border-white/40"
                  }`}
                >
                  <div className="absolute inset-0 bg-black/35 flex items-center justify-between px-2">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="px-1 rounded bg-black/70 text-[9px] font-extrabold text-white shrink-0">
                        {idx + 1}
                      </span>
                      {slide.mediaType === "video" ? (
                        <Film className="w-3 h-3 text-sky-300 shrink-0" />
                      ) : slide.mediaType === "image" ? (
                        <ImageIcon className="w-3 h-3 text-emerald-300 shrink-0" />
                      ) : null}
                      <span className="text-[10px] font-bold text-white truncate drop-shadow">
                        {slide.mediaFileName || `BG ${idx + 1}`}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-white/80 bg-black/60 px-1 rounded shrink-0">
                      {dur.toFixed(1)}s
                    </span>
                  </div>
                  {onResizeSlideDuration && (
                    <div
                      onPointerDown={(e) => {
                        if (e.button !== 0) return;
                        e.stopPropagation();
                        e.preventDefault();
                        const startX = e.clientX;
                        const origDur = dur;
                        const onMove = (ev: PointerEvent) => {
                          if ((ev.buttons & 1) === 0) {
                            onUp();
                            return;
                          }
                          const deltaSec = (ev.clientX - startX) / pxPerSec;
                          const nextDur = Math.max(
                            1,
                            Math.min(300, Number((origDur + deltaSec).toFixed(1)))
                          );
                          onResizeSlideDuration(slide.id, nextDur);
                        };
                        const onUp = () => {
                          window.removeEventListener("pointermove", onMove);
                          window.removeEventListener("pointerup", onUp);
                        };
                        window.addEventListener("pointermove", onMove);
                        window.addEventListener("pointerup", onUp);
                      }}
                      title="Drag to trim duration"
                      className="absolute right-0 top-0 bottom-0 w-2.5 bg-[#F5C518]/80 hover:bg-[#F5C518] cursor-ew-resize z-10 flex items-center justify-center opacity-70 hover:opacity-100"
                    >
                      <span className="w-[2px] h-4 bg-black rounded-full" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Track 2+: SMART-PACKED HORIZONTAL LANES (side-by-side until row is full!) */}
          <div
            onClick={() => onDeselectAll?.()}
            onDragOver={(e) => {
              if (e.dataTransfer.types.includes("application/mahiti-widget")) {
                e.preventDefault();
                e.dataTransfer.dropEffect = "copy";
                if (!widgetDropOver) setWidgetDropOver(true);
              }
            }}
            onDragLeave={() => {
              setWidgetDropOver(false);
              setHoverLaneIdx(null);
            }}
            onDrop={(e) => {
              const wType = e.dataTransfer.getData("application/mahiti-widget");
              setWidgetDropOver(false);
              setHoverLaneIdx(null);
              if (!wType || !onDropNewWidget) return;
              e.preventDefault();
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              const xInTrack = e.clientX - rect.left - GUTTER;
              const dropSec = Math.max(0, Math.min(safeTotal, xInTrack / pxPerSec));
              onDropNewWidget(wType, dropSec);
            }}
            className={`flex-1 overflow-y-auto transition-colors ${
              widgetDropOver ? "bg-amber-400/10 ring-2 ring-inset ring-amber-400/70" : ""
            }`}
          >
            {lanes.length === 0 && extraLanes === 0 ? (
              <div className="h-[44px] flex items-center px-3 text-[10px] text-gray-600 italic">
                Layer Tracks — Drag any widget here or click &ldquo;+ Layer&rdquo; to open L1, L2, L3...
              </div>
            ) : (
              <>
              {lanes.map((laneItems, laneIdx) => (
                <div
                  key={`lane-${laneIdx}`}
                  onDragOver={(e) => {
                    if (e.dataTransfer.types.includes("application/mahiti-widget")) {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "copy";
                      if (hoverLaneIdx !== laneIdx) setHoverLaneIdx(laneIdx);
                    }
                  }}
                  onDrop={(e) => {
                    const wType = e.dataTransfer.getData("application/mahiti-widget");
                    setWidgetDropOver(false);
                    setHoverLaneIdx(null);
                    if (!wType || !onDropNewWidget) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();
                    const xInTrack = e.clientX - rect.left - GUTTER;
                    const dropSec = Math.max(0, Math.min(safeTotal, xInTrack / pxPerSec));
                    onDropNewWidget(wType, dropSec, laneIdx);
                  }}
                  className={`h-[40px] relative flex items-center border-b border-white/5 transition-colors ${
                    hoverLaneIdx === laneIdx ? "bg-amber-400/15 ring-1 ring-inset ring-amber-400/60" : ""
                  }`}
                >
                  <div className="sticky left-0 z-30 w-7 h-full bg-[#101218]/95 border-r border-white/10 flex items-center justify-center text-[9px] font-extrabold text-gray-400 select-none">
                    L{laneIdx + 1}
                  </div>
                  {laneItems.map(({ widget, slideId, globalStart, globalEnd }) => {
                    const tpl =
                      WIDGET_TEMPLATES.find((t) => t.type === widget.type) ||
                      WIDGET_3D_TEMPLATES.find((t) => t.type === widget.type);
                    const isSel = widget.id === selectedWidgetId;
                    const widthPx = Math.max(32, (globalEnd - globalStart) * pxPerSec);
                    const icon =
                      widget.type === "videoLayer"
                        ? "🎬"
                        : widget.type === "imageLayer"
                        ? "🖼️"
                        : tpl?.emoji || "📦";
                    const color =
                      widget.type === "videoLayer"
                        ? "#38BDF8"
                        : widget.type === "imageLayer"
                        ? "#10B981"
                        : tpl?.color || "#F26513";
                    return (
                      <div
                        key={widget.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSlide(slideId);
                          onSelectWidget(widget.id);
                          onSeek(globalStart);
                        }}
                        onPointerDown={(e) => {
                          if (e.button !== 0 || !onUpdateWidgetTiming) return;
                          const r = slideRanges.find((sr) => sr.slide.id === slideId);
                          if (!r) return;
                          onSelectSlide(slideId);
                          onSelectWidget(widget.id);
                          const startX = e.clientX;
                          let startY = e.clientY;
                          let curSlideId = slideId;
                          const origGlobalStart = r.start + widget.startTime;
                          const span = Math.max(0.3, widget.endTime - widget.startTime);
                          const onMove = (ev: PointerEvent) => {
                            if ((ev.buttons & 1) === 0) {
                              onUp();
                              return;
                            }
                            const dy = ev.clientY - startY;
                            if (onMoveWidgetLayer && Math.abs(dy) >= 28) {
                              onMoveWidgetLayer(curSlideId, widget.id, dy > 0 ? 1 : -1);
                              startY = ev.clientY;
                            }
                            const dSec = (ev.clientX - startX) / pxPerSec;
                            if (Math.abs(dSec) >= 0.08) {
                              const desiredGlobalStart = Math.max(
                                0,
                                Math.min(safeTotal - Math.min(span, safeTotal), origGlobalStart + dSec)
                              );
                              // Find which BG clip contains the dragged layer's start (or center)
                              const centerT = desiredGlobalStart + span / 2;
                              const targetRange =
                                slideRanges.find((sr) => centerT >= sr.start && centerT < sr.end) ||
                                slideRanges.find(
                                  (sr) => desiredGlobalStart >= sr.start && desiredGlobalStart < sr.end
                                ) ||
                                slideRanges[slideRanges.length - 1];
                              if (!targetRange) return;

                              const clampedDur = Math.min(span, targetRange.dur);
                              const localS = Math.max(
                                0,
                                Math.min(
                                  targetRange.dur - clampedDur,
                                  Number((desiredGlobalStart - targetRange.start).toFixed(1))
                                )
                              );
                              const localE = Number(
                                Math.min(targetRange.dur, localS + clampedDur).toFixed(1)
                              );

                              if (targetRange.slide.id !== curSlideId && onMoveWidgetToSlide) {
                                onMoveWidgetToSlide(
                                  curSlideId,
                                  targetRange.slide.id,
                                  widget.id,
                                  localS,
                                  localE
                                );
                                curSlideId = targetRange.slide.id;
                                onSelectSlide(targetRange.slide.id);
                              } else {
                                onUpdateWidgetTiming(curSlideId, widget.id, localS, localE);
                              }
                            }
                          };
                          const onUp = () => {
                            window.removeEventListener("pointermove", onMove);
                            window.removeEventListener("pointerup", onUp);
                          };
                          window.addEventListener("pointermove", onMove);
                          window.addEventListener("pointerup", onUp);
                        }}
                        style={{
                          left: `${GUTTER + globalStart * pxPerSec}px`,
                          width: `${widthPx}px`,
                          backgroundColor: isSel ? "#F5C51833" : `${color}30`,
                          borderColor: isSel ? "#FFFFFF" : color,
                        }}
                        className={`absolute h-[30px] rounded-md border-2 px-3 flex items-center gap-1.5 cursor-grab active:cursor-grabbing overflow-hidden transition ${
                          isSel
                            ? "ring-2 ring-[#F5C518] shadow-[0_0_18px_rgba(245,197,24,0.85)] scale-[1.04] z-20"
                            : "hover:brightness-125"
                        }`}
                      >
                        {onUpdateWidgetTiming && (
                          <div
                            onPointerDown={(e) => {
                              if (e.button !== 0) return;
                              e.stopPropagation();
                              e.preventDefault();
                              onSelectSlide(slideId);
                              onSelectWidget(widget.id);
                              const startX = e.clientX;
                              let curSlideId = slideId;
                              let curStart = widget.startTime;
                              let curEnd = widget.endTime;
                              const origGlobalStart =
                                (slideRanges.find((sr) => sr.slide.id === slideId)?.start || 0) +
                                widget.startTime;
                              const origGlobalEnd =
                                (slideRanges.find((sr) => sr.slide.id === slideId)?.start || 0) +
                                widget.endTime;
                              const onMove = (ev: PointerEvent) => {
                                if ((ev.buttons & 1) === 0) {
                                  onUp();
                                  return;
                                }
                                const dSec = (ev.clientX - startX) / pxPerSec;
                                const desiredGlobalStart = Math.max(
                                  0,
                                  Math.min(origGlobalEnd - 0.3, Number((origGlobalStart + dSec).toFixed(1)))
                                );
                                const targetRange =
                                  slideRanges.find(
                                    (sr) => desiredGlobalStart >= sr.start && desiredGlobalStart < sr.end
                                  ) || slideRanges[0];
                                if (!targetRange) return;
                                const localS = Number((desiredGlobalStart - targetRange.start).toFixed(1));
                                const localE = Number((origGlobalEnd - targetRange.start).toFixed(1));
                                if (targetRange.slide.id !== curSlideId && onMoveWidgetToSlide) {
                                  onMoveWidgetToSlide(curSlideId, targetRange.slide.id, widget.id, localS, localE);
                                  curSlideId = targetRange.slide.id;
                                  curStart = localS;
                                  curEnd = localE;
                                  onSelectSlide(targetRange.slide.id);
                                } else {
                                  onUpdateWidgetTiming(curSlideId, widget.id, Math.max(0, localS), curEnd);
                                }
                              };
                              const onUp = () => {
                                window.removeEventListener("pointermove", onMove);
                                window.removeEventListener("pointerup", onUp);
                              };
                              window.addEventListener("pointermove", onMove);
                              window.addEventListener("pointerup", onUp);
                            }}
                            title="Drag to trim start"
                            className="absolute left-0 top-0 bottom-0 w-2 bg-[#F5C518]/80 hover:bg-[#F5C518] cursor-ew-resize"
                          />
                        )}
                        <span className="text-xs shrink-0">{icon}</span>
                        <span className="text-[10px] font-bold text-white truncate">
                          {widget.title || tpl?.label}
                        </span>
                        {onUpdateWidgetTiming && (
                          <div
                            onPointerDown={(e) => {
                              if (e.button !== 0) return;
                              e.stopPropagation();
                              e.preventDefault();
                              const r = slideRanges.find((sr) => sr.slide.id === slideId);
                              if (!r) return;
                              onSelectSlide(slideId);
                              onSelectWidget(widget.id);
                              const startX = e.clientX;
                              const origS = widget.startTime;
                              const origE = widget.endTime;
                              const onMove = (ev: PointerEvent) => {
                                if ((ev.buttons & 1) === 0) {
                                  onUp();
                                  return;
                                }
                                const dSec = (ev.clientX - startX) / pxPerSec;
                                const maxLocalEnd = Math.max(r.dur, safeTotal - r.start);
                                const ne = Math.max(
                                  origS + 0.3,
                                  Math.min(maxLocalEnd, Number((origE + dSec).toFixed(1)))
                                );
                                onUpdateWidgetTiming(slideId, widget.id, origS, ne);
                              };
                              const onUp = () => {
                                window.removeEventListener("pointermove", onMove);
                                window.removeEventListener("pointerup", onUp);
                              };
                              window.addEventListener("pointermove", onMove);
                              window.addEventListener("pointerup", onUp);
                            }}
                            title="Drag to trim end"
                            className="absolute right-0 top-0 bottom-0 w-2 bg-[#F5C518]/80 hover:bg-[#F5C518] cursor-ew-resize"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
              {Array.from({ length: Math.max(0, extraLanes - lanes.length) }).map((_, idx) => {
                const rowNum = lanes.length + idx + 1;
                return (
                  <div
                    key={`extra-lane-${rowNum}`}
                    onDragOver={(e) => {
                      if (e.dataTransfer.types.includes("application/mahiti-widget")) {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "copy";
                      }
                    }}
                    onDrop={(e) => {
                      const wType = e.dataTransfer.getData("application/mahiti-widget");
                      setWidgetDropOver(false);
                      if (!wType || !onDropNewWidget) return;
                      e.preventDefault();
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const xInTrack = e.clientX - rect.left - GUTTER;
                      const dropSec = Math.max(0, Math.min(safeTotal, xInTrack / pxPerSec));
                      onDropNewWidget(wType, dropSec, rowNum - 1);
                    }}
                    className="h-[40px] relative flex items-center border-b border-dashed border-white/10 bg-white/[0.015] hover:bg-indigo-500/10 transition-colors"
                  >
                    <div className="sticky left-0 z-30 w-7 h-full bg-[#101218]/95 border-r border-white/10 flex items-center justify-center text-[9px] font-extrabold text-indigo-300 select-none">
                      L{rowNum}
                    </div>
                    <div className="px-3 text-[9px] text-gray-600 italic select-none pointer-events-none">
                      Drop widget here (L{rowNum})
                    </div>
                  </div>
                );
              })}
              </>
            )}
          </div>

          {/* Dedicated Multi-Clip Audio Track (Voice / Music — True Split!) */}
          {project.voiceUrl && (
            <div className="h-[34px] relative flex items-center border-t border-white/10 bg-[#0b1713] shrink-0">
              <div className="sticky left-0 z-30 w-7 h-full bg-[#0b1713] border-r border-white/10 flex items-center justify-center text-[9px] font-extrabold text-emerald-400 select-none">
                🎵
              </div>
              {(audioClips && audioClips.length > 0
                ? audioClips
                : [
                    {
                      id: "aud-default",
                      name: project.voiceFileName || "Audio Track",
                      start: 0,
                      end: audioTrimEnd && audioTrimEnd > 0 ? Math.min(audioTrimEnd, safeTotal) : safeTotal,
                    },
                  ]
              ).map((clip) => {
                const isSel = selectedAudio && clip.id === selectedAudioClipId;
                const wPx = Math.max(24, (clip.end - clip.start) * pxPerSec - 2);
                return (
                  <div
                    key={clip.id}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      // Select clip immediately
                      onSelectAudio?.();
                      onSelectAudioClip?.(clip.id);
                      if (!onMoveAudioClip) {
                        onSeek(clip.start);
                        return;
                      }
                      const startX = e.clientX;
                      const origStart = clip.start;
                      const span = Math.max(0.5, clip.end - clip.start);
                      let moved = false;
                      const onMove = (ev: PointerEvent) => {
                        if ((ev.buttons & 1) === 0) {
                          onUp();
                          return;
                        }
                        const dx = ev.clientX - startX;
                        if (Math.abs(dx) >= 4) moved = true;
                        if (moved) {
                          const dSec = dx / pxPerSec;
                          const nextStart = Math.max(
                            0,
                            Math.min(Math.max(0, safeTotal - span), Number((origStart + dSec).toFixed(1)))
                          );
                          const nextEnd = Number((nextStart + span).toFixed(1));
                          onMoveAudioClip(clip.id, nextStart, nextEnd);
                        }
                      };
                      const onUp = () => {
                        window.removeEventListener("pointermove", onMove);
                        window.removeEventListener("pointerup", onUp);
                        if (!moved) onSeek(clip.start);
                      };
                      window.addEventListener("pointermove", onMove);
                      window.addEventListener("pointerup", onUp);
                    }}
                    title="Drag left/right to move • Split Audio to cut • Drag right edge to trim"
                    style={{
                      left: `${GUTTER + clip.start * pxPerSec}px`,
                      width: `${wPx}px`,
                    }}
                    className={`absolute h-[24px] rounded-md px-3.5 flex items-center gap-1.5 overflow-hidden cursor-grab active:cursor-grabbing touch-none border-2 transition ${
                      isSel
                        ? "bg-emerald-500/40 border-[#F5C518] shadow-[0_0_8px_rgba(245,197,24,0.4)]"
                        : "bg-emerald-500/25 hover:bg-emerald-500/40 border-emerald-400/70"
                    }`}
                  >
                    {/* Left Trim Handle */}
                    <div
                      onPointerDown={(e) => {
                        if (e.button !== 0) return;
                        e.stopPropagation();
                        e.preventDefault();
                        onSelectAudio?.();
                        onSelectAudioClip?.(clip.id);
                        const startX = e.clientX;
                        const origStart = clip.start;
                        const onMove = (ev: PointerEvent) => {
                          if ((ev.buttons & 1) === 0) {
                            onUp();
                            return;
                          }
                          const dSec = (ev.clientX - startX) / pxPerSec;
                          const nextStart = Math.max(
                            0,
                            Math.min(clip.end - 0.5, Number((origStart + dSec).toFixed(1)))
                          );
                          if (onMoveAudioClip) onMoveAudioClip(clip.id, nextStart, clip.end);
                        };
                        const onUp = () => {
                          window.removeEventListener("pointermove", onMove);
                          window.removeEventListener("pointerup", onUp);
                        };
                        window.addEventListener("pointermove", onMove);
                        window.addEventListener("pointerup", onUp);
                      }}
                      title="Drag left edge to trim start"
                      className="absolute left-0 top-0 bottom-0 w-2 bg-[#F5C518]/85 hover:bg-[#F5C518] cursor-ew-resize"
                    />
                    <span className="text-[10px] font-bold text-emerald-100 truncate">
                      {clip.name}
                    </span>
                    <div
                      onPointerDown={(e) => {
                        if (e.button !== 0) return;
                        e.stopPropagation();
                        e.preventDefault();
                        onSelectAudio?.();
                        onSelectAudioClip?.(clip.id);
                        const startX = e.clientX;
                        const origEnd = clip.end;
                        const onMove = (ev: PointerEvent) => {
                          if ((ev.buttons & 1) === 0) {
                            onUp();
                            return;
                          }
                          const dSec = (ev.clientX - startX) / pxPerSec;
                          const nextEnd = Math.max(clip.start + 0.5, Math.min(safeTotal, Number((origEnd + dSec).toFixed(1))));
                          if (onResizeAudioClip) onResizeAudioClip(clip.id, nextEnd);
                          else if (onSplitAudio) onSplitAudio(nextEnd);
                        };
                        const onUp = () => {
                          window.removeEventListener("pointermove", onMove);
                          window.removeEventListener("pointerup", onUp);
                        };
                        window.addEventListener("pointermove", onMove);
                        window.addEventListener("pointerup", onUp);
                      }}
                      title="Drag to trim clip length"
                      className="absolute right-0 top-0 bottom-0 w-2 bg-[#F5C518]/85 hover:bg-[#F5C518] cursor-ew-resize"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Live Playhead */}
          <div
            style={{ left: `${GUTTER + currentTime * pxPerSec}px` }}
            className="absolute top-0 bottom-0 w-[2px] bg-[#F5C518] pointer-events-none z-20"
          >
            <div className="w-3 h-3 -ml-[5px] bg-[#F5C518] rounded-b-sm shadow" />
          </div>
        </div>
      </div>
    </section>
  );
}
