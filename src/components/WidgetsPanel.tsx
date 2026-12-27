"use client";

import React from "react";
import { GripVertical, Plus, Sparkles } from "lucide-react";
import { SlideWidget, WIDGET_TEMPLATES, WidgetType } from "@/types/motion";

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
  return (
    <div className="flex flex-col h-full">
      <div className="p-3.5 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#F26513]" /> Widgets
          </h2>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F26513]/20 text-[#F26513]">
            {WIDGET_TEMPLATES.length} Ready
          </span>
        </div>
        <p className="text-[10px] text-gray-400 mt-1">
          ಸ್ಕ್ರೀನ್ ಮೇಲೆ drag &amp; drop ಮಾಡಿ ಅಥವಾ click ಮಾಡಿ.
        </p>
      </div>

      {/* Draggable Widgets Grid */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* KineMaster-style Media Layer Upload (Image / Video on top of Background) */}
        {onAddMediaLayer && (
          <button
            onClick={onAddMediaLayer}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-indigo-600/30 to-fuchsia-600/30 hover:from-indigo-600/45 hover:to-fuchsia-600/45 border border-indigo-400/40 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition"
          >
            🖼️ / 🎬 + Layer (Image / Video)
          </button>
        )}
        {onAddAudioLayer && (
          <button
            onClick={onAddAudioLayer}
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600/25 to-teal-600/25 hover:from-emerald-600/40 hover:to-teal-600/40 border border-emerald-400/40 text-emerald-100 text-xs font-extrabold flex items-center justify-center gap-2 transition"
          >
            🎵 + Audio Layer (Voice / Music)
          </button>
        )}

        <div className="grid grid-cols-2 gap-2">
          {WIDGET_TEMPLATES.map((tpl) => (
            <button
              key={tpl.type}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("application/mahiti-widget", tpl.type);
                e.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => onAddWidget(tpl.type)}
              className="group relative p-2.5 rounded-xl border border-white/10 bg-black/35 hover:bg-white/10 hover:border-white/30 text-left transition cursor-grab active:cursor-grabbing flex flex-col gap-1"
              title={`Drag "${tpl.label}" onto canvas or click to add`}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg leading-none">{tpl.emoji}</span>
                <GripVertical className="w-3.5 h-3.5 text-gray-500 group-hover:text-white transition" />
              </div>
              <div className="text-[11px] font-extrabold text-white leading-tight mt-0.5">
                {tpl.label}
              </div>
              <div className="text-[9px] text-gray-400 leading-tight">{tpl.desc}</div>
              <span
                className="absolute bottom-2 right-2 w-4 h-4 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                style={{ backgroundColor: tpl.color }}
              >
                <Plus className="w-2.5 h-2.5 text-black" />
              </span>
            </button>
          ))}
        </div>

        {/* Layers on current slide (KineMaster-style layer list) */}
        <div className="pt-3 border-t border-white/10 space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
            Slide Layers ({activeWidgets.length})
          </div>
          {activeWidgets.length === 0 ? (
            <div className="text-[10px] text-gray-500 bg-black/25 border border-dashed border-white/10 rounded-xl p-3 text-center">
              ಇನ್ನೂ ಯಾವ widget ಸೇರಿಸಿಲ್ಲ. ಮೇಲಿನಿಂದ drag ಮಾಡಿ!
            </div>
          ) : (
            <div className="space-y-1.5">
              {activeWidgets.map((w) => {
                const tpl = WIDGET_TEMPLATES.find((t) => t.type === w.type);
                const selected = w.id === selectedWidgetId;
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
                      <span className="text-sm">{tpl?.emoji || "📦"}</span>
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
    </div>
  );
}
