"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight, GripVertical, Layers, Plus, Sparkles } from "lucide-react";
import { SlideWidget, WIDGET_3D_TEMPLATES, WIDGET_TEMPLATES, WidgetType } from "@/types/motion";

interface WidgetsPanelProps {
  activeWidgets: SlideWidget[];
  selectedWidgetId: string | null;
  onAddWidget: (type: WidgetType) => void;
  onAddMediaLayer?: () => void;
  onAddAudioLayer?: () => void;
  onSelectWidget: (id: string) => void;
  onDeleteWidget: (id: string) => void;
}

export default function WidgetsPanel({
  activeWidgets,
  selectedWidgetId,
  onAddWidget,
  onAddMediaLayer,
  onAddAudioLayer,
  onSelectWidget,
  onDeleteWidget,
}: WidgetsPanelProps) {
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [widgets3dOpen, setWidgets3dOpen] = useState(false);
  const [jobTplOpen, setJobTplOpen] = useState(false);

  return (
    <div className="flex flex-col h-full overflow-y-auto p-3 space-y-3">
      {/* 1. Separate Media & Audio Layers Box */}
      <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2 shrink-0">
        <div className="text-[11px] font-extrabold text-white flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          Layers
        </div>
        {onAddMediaLayer && (
          <button
            onClick={onAddMediaLayer}
            className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-indigo-600/30 to-fuchsia-600/30 hover:from-indigo-600/45 hover:to-fuchsia-600/45 border border-indigo-400/40 text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition"
          >
            🖼️ / 🎬 + Photo / Video Layer
          </button>
        )}
        {onAddAudioLayer && (
          <button
            onClick={onAddAudioLayer}
            className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-emerald-600/25 to-teal-600/25 hover:from-emerald-600/40 hover:to-teal-600/40 border border-emerald-400/40 text-emerald-100 text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition"
          >
            🎵 + Audio Layer (Voice / Music)
          </button>
        )}
      </div>

      {/* 2. Collapsible Widgets Accordion (Click to Open / Close to save space!) */}
      <div className="rounded-xl border border-white/10 bg-black/30 overflow-hidden shrink-0">
        <button
          onClick={() => setWidgetsOpen((o) => !o)}
          className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-white/5 transition"
        >
          <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F26513]" />
            Widgets
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#F26513]/20 text-[#F26513]">
              {WIDGET_TEMPLATES.length}
            </span>
            {widgetsOpen ? (
              <ChevronDown className="w-4 h-4 text-[#F26513]" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>

        {widgetsOpen && (
          <div className="p-2.5 pt-1 border-t border-white/10">
            <div className="grid grid-cols-2 gap-1.5">
              {WIDGET_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.type}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/mahiti-widget", tpl.type);
                    e.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() => onAddWidget(tpl.type)}
                  className="group relative p-2 rounded-xl border border-white/10 bg-black/40 hover:bg-white/10 hover:border-white/30 text-left transition cursor-grab active:cursor-grabbing flex flex-col gap-0.5"
                  title={`Drag "${tpl.label}" onto canvas or click to add`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base leading-none">{tpl.emoji}</span>
                    <GripVertical className="w-3 h-3 text-gray-500 group-hover:text-white transition" />
                  </div>
                  <div className="text-[10px] font-extrabold text-white leading-tight mt-0.5">
                    {tpl.label}
                  </div>
                  <div className="text-[9px] text-gray-400 leading-tight">{tpl.desc}</div>
                  <span
                    className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    style={{ backgroundColor: tpl.color }}
                  >
                    <Plus className="w-2.5 h-2.5 text-black" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2b. Collapsible 3D Widgets Accordion */}
      <div className="rounded-xl border border-sky-400/25 bg-[#07111f]/80 overflow-hidden shrink-0">
        <button
          onClick={() => setWidgets3dOpen((o) => !o)}
          className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-white/5 transition"
        >
          <span className="text-xs font-extrabold text-sky-200 flex items-center gap-1.5">
            🧊 3D Widgets
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-sky-400/20 text-sky-300">
              {WIDGET_3D_TEMPLATES.length}
            </span>
            {widgets3dOpen ? (
              <ChevronDown className="w-4 h-4 text-sky-300" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>

        {widgets3dOpen && (
          <div className="p-2.5 pt-1 border-t border-sky-400/15">
            <div className="grid grid-cols-2 gap-1.5">
              {WIDGET_3D_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.type}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/mahiti-widget", tpl.type);
                    e.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() => onAddWidget(tpl.type)}
                  className="group relative p-2 rounded-xl border border-sky-400/25 bg-black/40 hover:bg-sky-500/15 text-left transition cursor-grab active:cursor-grabbing flex flex-col gap-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base leading-none">{tpl.emoji}</span>
                    <GripVertical className="w-3 h-3 text-gray-500 group-hover:text-white transition" />
                  </div>
                  <div className="text-[10px] font-extrabold text-white leading-tight mt-0.5">
                    {tpl.label}
                  </div>
                  <div className="text-[9px] text-sky-300/80 leading-tight">{tpl.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2c. Collapsible Job Template Accordion */}
      <div className="rounded-xl border border-amber-400/25 bg-[#171207]/80 overflow-hidden shrink-0">
        <button
          onClick={() => setJobTplOpen((o) => !o)}
          className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-white/5 transition"
        >
          <span className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
            💼 Job Template
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
              NEW
            </span>
            {jobTplOpen ? (
              <ChevronDown className="w-4 h-4 text-amber-300" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>

        {jobTplOpen && (
          <div className="p-2.5 pt-2 border-t border-amber-400/15">
            <div className="text-[10px] text-amber-100/70 bg-black/35 border border-dashed border-amber-400/25 rounded-lg p-3 text-center">
              Job Notification Templates ಇಲ್ಲಿ ಸೇರಿಸಲಾಗುತ್ತದೆ.
            </div>
          </div>
        )}
      </div>

      {/* 3. Slide Layers List */}
      <div className="pt-2 border-t border-white/10 space-y-2 flex-1">
        <div className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
          Slide Layers ({activeWidgets.length})
        </div>
        {activeWidgets.length === 0 ? (
          <div className="text-[10px] text-gray-500 bg-black/25 border border-dashed border-white/10 rounded-xl p-3 text-center">
            No layers yet. Add a Photo/Video or open Widgets above!
          </div>
        ) : (
          <div className="space-y-1.5">
            {[...activeWidgets].reverse().map((w) => {
              const tpl = [...WIDGET_TEMPLATES, ...WIDGET_3D_TEMPLATES].find((t) => t.type === w.type);
              const selected = w.id === selectedWidgetId;
              const icon =
                w.type === "videoLayer"
                  ? "🎬"
                  : w.type === "imageLayer"
                  ? "🖼️"
                  : tpl?.emoji || "📦";
              return (
                <div
                  key={w.id}
                  onClick={() => onSelectWidget(w.id)}
                  className={`p-2 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition ${
                    selected
                      ? "bg-[#F26513]/20 border-[#F26513]"
                      : "bg-black/30 border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="text-sm">{icon}</span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-white truncate">
                        {w.title || tpl?.label}
                      </div>
                      <div className="text-[9px] text-gray-400">
                        {w.startTime.toFixed(1)}s – {w.endTime.toFixed(1)}s
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteWidget(w.id);
                    }}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 hover:bg-red-500/40 text-red-200 shrink-0"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
