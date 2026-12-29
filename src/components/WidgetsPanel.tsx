"use client";

import React, { useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Code2, GripVertical, Layers, Plus, Search, Sparkles, X } from "lucide-react";
import { SlideWidget, WIDGET_3D_TEMPLATES, WIDGET_TEMPLATES, WidgetType } from "@/types/motion";
import { DEFAULT_LIC_HFL_SCRIPT, JobTemplateInput } from "@/lib/jobTemplateGenerator";

interface WidgetsPanelProps {
  activeWidgets: SlideWidget[];
  selectedWidgetId: string | null;
  onAddWidget: (type: WidgetType) => void;
  onAddMediaLayer?: () => void;
  onAddAudioLayer?: () => void;
  onAddHtmlLayer?: (htmlCode: string, title: string) => void;
  onGenerateJobTemplate?: (input: JobTemplateInput, mode: "reels" | "video") => void;
  onSelectWidget: (id: string) => void;
  onMoveWidget?: (id: string, dir: -1 | 1) => void;
  onReorderWidget?: (fromId: string, toId: string) => void;
  onDeleteWidget: (id: string) => void;
}

export default function WidgetsPanel({
  activeWidgets,
  selectedWidgetId,
  onAddWidget,
  onAddMediaLayer,
  onAddAudioLayer,
  onAddHtmlLayer,
  onGenerateJobTemplate,
  onSelectWidget,
  onMoveWidget,
  onReorderWidget,
  onDeleteWidget,
}: WidgetsPanelProps) {
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [widgets3dOpen, setWidgets3dOpen] = useState(false);
  const [dragLayerId, setDragLayerId] = useState<string | null>(null);
  const [dropLayerId, setDropLayerId] = useState<string | null>(null);
  const panelScrollRef = useRef<HTMLDivElement | null>(null);

  const autoScrollWhileDrag = (clientY: number) => {
    const el = panelScrollRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const edge = 72;
    if (clientY < r.top + edge) {
      el.scrollTop -= Math.max(4, Math.round((r.top + edge - clientY) * 0.2));
    } else if (clientY > r.bottom - edge) {
      el.scrollTop += Math.max(4, Math.round((clientY - (r.bottom - edge)) * 0.2));
    }
  };
  const [searchQuery, setSearchQuery] = useState("");
  const q = searchQuery.trim().toLowerCase();
  const filteredWidgets = q
    ? WIDGET_TEMPLATES.filter(
        (t) =>
          t.label.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q) ||
          t.type.toLowerCase().includes(q)
      )
    : WIDGET_TEMPLATES;
  const filtered3dWidgets = q
    ? WIDGET_3D_TEMPLATES.filter(
        (t) =>
          t.label.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q) ||
          t.type.toLowerCase().includes(q)
      )
    : WIDGET_3D_TEMPLATES;
  const showWidgets = q ? filteredWidgets.length > 0 : widgetsOpen;
  const show3dWidgets = q ? filtered3dWidgets.length > 0 : widgets3dOpen;
  const [htmlOpen, setHtmlOpen] = useState(false);
  const [htmlTitle, setHtmlTitle] = useState("HTML Layer");
  const [htmlCode, setHtmlCode] = useState("");
  const [jobTplOpen, setJobTplOpen] = useState(false);
  const [jtScript, setJtScript] = useState(DEFAULT_LIC_HFL_SCRIPT);
  const [jtOrg, setJtOrg] = useState("LIC Housing Finance");
  const [jtRole, setJtRole] = useState("Junior Assistant");
  const [jtSalary, setJtSalary] = useState("41963");
  const [jtPosts, setJtPosts] = useState("16");
  const [jtLoc, setJtLoc] = useState("ತುಮಕೂರು (ಕರ್ನಾಟಕ)");
  const [jtPct, setJtPct] = useState("55");
  const [jtDur, setJtDur] = useState("56");

  // Compute permanent creation numbers (#1, #2, #3...) that NEVER change when reordered!
  const permanentNumMap = useMemo(() => {
    const extractTs = (id: string) => {
      const m = id.match(/(\d{10,})/);
      return m ? Number(m[1]) : 0;
    };
    const sorted = [...activeWidgets].sort((a, b) => {
      const ta = extractTs(a.id);
      const tb = extractTs(b.id);
      if (ta !== tb) return ta - tb;
      return a.id.localeCompare(b.id);
    });
    const map = new Map<string, number>();
    sorted.forEach((item, idx) => map.set(item.id, idx + 1));
    return map;
  }, [activeWidgets]);

  return (
    <div
      ref={panelScrollRef}
      onDragOver={(e) => {
        if (dragLayerId) {
          e.preventDefault();
          autoScrollWhileDrag(e.clientY);
        }
      }}
      className="flex flex-col h-full overflow-y-auto p-3 space-y-3"
    >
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

      {/* 1b. Quick Live Search Bar (Desktop & Mobile Touch-Friendly) */}
      <div className="relative shrink-0">
        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search widgets (e.g. map, pdf, 3d)..."
          className="w-full pl-8 pr-8 py-2 rounded-xl bg-black/45 border border-white/15 focus:border-amber-400/60 focus:outline-none text-[11px] text-white placeholder:text-gray-500"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-300"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {q && filteredWidgets.length === 0 && filtered3dWidgets.length === 0 && (
        <div className="p-3 rounded-xl border border-dashed border-white/15 text-center text-[10px] text-gray-400 shrink-0">
          No widgets found for &ldquo;{searchQuery}&rdquo;
        </div>
      )}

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
              {filteredWidgets.length}
            </span>
            {showWidgets ? (
              <ChevronDown className="w-4 h-4 text-[#F26513]" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>

        {showWidgets && (
          <div className="p-2.5 pt-1 border-t border-white/10">
            <div className="grid grid-cols-2 gap-1.5">
              {filteredWidgets.map((tpl) => (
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
              {filtered3dWidgets.length}
            </span>
            {show3dWidgets ? (
              <ChevronDown className="w-4 h-4 text-sky-300" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>

        {show3dWidgets && (
          <div className="p-2.5 pt-1 border-t border-sky-400/15">
            <div className="grid grid-cols-2 gap-1.5">
              {filtered3dWidgets.map((tpl) => (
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

      {/* 2b-2. Collapsible HTML Code Layer Accordion */}
      <div className="rounded-xl border border-emerald-400/25 bg-[#081512]/80 overflow-hidden shrink-0">
        <button
          onClick={() => setHtmlOpen((o) => !o)}
          className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-white/5 transition"
        >
          <span className="text-xs font-extrabold text-emerald-200 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-emerald-400" />
            HTML Code
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300">
              LAYER
            </span>
            {htmlOpen ? (
              <ChevronDown className="w-4 h-4 text-emerald-300" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>

        {htmlOpen && (
          <div className="p-2.5 pt-2 border-t border-emerald-400/15 space-y-2">
            <input
              type="text"
              value={htmlTitle}
              onChange={(e) => setHtmlTitle(e.target.value)}
              placeholder="Layer Name (e.g. Custom Card)"
              className="w-full rounded-lg bg-black/50 border border-emerald-400/25 px-2 py-1 text-[10px] text-white"
            />
            <textarea
              rows={5}
              value={htmlCode}
              onChange={(e) => setHtmlCode(e.target.value)}
              placeholder="Paste HTML / CSS / SVG code here..."
              className="w-full rounded-lg bg-black/60 border border-emerald-400/25 px-2 py-1.5 text-[10px] font-mono text-emerald-100 resize-y"
            />
            <button
              onClick={() => {
                if (!htmlCode.trim()) return;
                onAddHtmlLayer?.(htmlCode, htmlTitle.trim() || "HTML Layer");
                setHtmlCode("");
              }}
              disabled={!htmlCode.trim()}
              className="w-full py-2 px-3 rounded-lg bg-emerald-500/80 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-black text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Add HTML Layer
            </button>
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
          <div className="p-2.5 pt-2 border-t border-amber-400/15 space-y-2">
            <div>
              <label className="text-[9px] font-bold text-amber-200/80 block mb-0.5">
                Script (Kannada / English)
              </label>
              <textarea
                rows={4}
                value={jtScript}
                onChange={(e) => setJtScript(e.target.value)}
                placeholder="Paste job notification script here..."
                className="w-full rounded-lg bg-black/50 border border-amber-400/25 px-2 py-1.5 text-[10px] text-white resize-y"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="text"
                value={jtOrg}
                onChange={(e) => setJtOrg(e.target.value)}
                placeholder="Organization"
                className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[10px] text-white"
              />
              <input
                type="text"
                value={jtRole}
                onChange={(e) => setJtRole(e.target.value)}
                placeholder="Role / Post"
                className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[10px] text-white"
              />
              <input
                type="text"
                value={jtSalary}
                onChange={(e) => setJtSalary(e.target.value)}
                placeholder="Salary (41963)"
                className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[10px] text-white"
              />
              <input
                type="text"
                value={jtPosts}
                onChange={(e) => setJtPosts(e.target.value)}
                placeholder="Posts (16)"
                className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[10px] text-white"
              />
              <input
                type="text"
                value={jtLoc}
                onChange={(e) => setJtLoc(e.target.value)}
                placeholder="Location"
                className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[10px] text-white"
              />
              <input
                type="text"
                value={jtPct}
                onChange={(e) => setJtPct(e.target.value)}
                placeholder="Min % (55)"
                className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[10px] text-white"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] text-gray-300">Audio Length (sec)</span>
              <input
                type="number"
                min={20}
                max={180}
                value={jtDur}
                onChange={(e) => setJtDur(e.target.value)}
                className="w-20 rounded bg-black/50 border border-white/15 px-2 py-0.5 text-[10px] text-white text-right"
              />
            </div>

            {onAddAudioLayer && (
              <button
                onClick={onAddAudioLayer}
                className="w-full py-1.5 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/35 text-emerald-200 text-[10px] font-bold transition"
              >
                🎵 Upload Voiceover Audio
              </button>
            )}

            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() =>
                  onGenerateJobTemplate?.(
                    {
                      script: jtScript,
                      orgName: jtOrg,
                      roleName: jtRole,
                      salary: jtSalary,
                      posts: jtPosts,
                      location: jtLoc,
                      minPercent: jtPct,
                      audioDuration: parseFloat(jtDur) || 56,
                    },
                    "reels"
                  )
                }
                className="py-2 rounded-lg bg-gradient-to-r from-fuchsia-500 to-orange-500 hover:brightness-110 text-white text-[10px] font-extrabold shadow-lg transition"
              >
                📱 Reels (9:16)
              </button>
              <button
                onClick={() =>
                  onGenerateJobTemplate?.(
                    {
                      script: jtScript,
                      orgName: jtOrg,
                      roleName: jtRole,
                      salary: jtSalary,
                      posts: jtPosts,
                      location: jtLoc,
                      minPercent: jtPct,
                      audioDuration: parseFloat(jtDur) || 56,
                    },
                    "video"
                  )
                }
                className="py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black text-[10px] font-extrabold shadow-lg transition"
              >
                📺 Video (16:9)
              </button>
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
                  draggable={!!onReorderWidget}
                  onDragStart={(e) => {
                    setDragLayerId(w.id);
                    e.dataTransfer.setData("application/mahiti-layer-reorder", w.id);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragEnd={() => {
                    setDragLayerId(null);
                    setDropLayerId(null);
                  }}
                  onDragOver={(e) => {
                    if (e.dataTransfer.types.includes("application/mahiti-layer-reorder")) {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      autoScrollWhileDrag(e.clientY);
                      if (dropLayerId !== w.id) setDropLayerId(w.id);
                    }
                  }}
                  onDragLeave={() => {
                    if (dropLayerId === w.id) setDropLayerId(null);
                  }}
                  onDrop={(e) => {
                    const fromId =
                      e.dataTransfer.getData("application/mahiti-layer-reorder") || dragLayerId;
                    setDragLayerId(null);
                    setDropLayerId(null);
                    if (fromId && fromId !== w.id && onReorderWidget) {
                      e.preventDefault();
                      e.stopPropagation();
                      onReorderWidget(fromId, w.id);
                    }
                  }}
                  onClick={() => onSelectWidget(w.id)}
                  title="Drag up/down anywhere to reorder layer stack"
                  className={`p-2 rounded-xl border flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing transition ${
                    dropLayerId === w.id && dragLayerId !== w.id
                      ? "bg-amber-400/20 border-amber-400 ring-2 ring-amber-400/60 scale-[1.02]"
                      : dragLayerId === w.id
                      ? "opacity-45 bg-black/30 border-white/20"
                      : selected
                      ? "bg-[#F26513]/20 border-[#F26513]"
                      : "bg-black/30 border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-1.5">
                    <GripVertical className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    <span className="min-w-[20px] h-5 px-1 rounded-md bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[9px] font-black flex items-center justify-center shrink-0">
                      {permanentNumMap.get(w.id) ?? 1}
                    </span>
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
                  <div className="flex items-center gap-1 shrink-0">
                    {onMoveWidget && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveWidget(w.id, 1);
                          }}
                          title="Bring Forward (Move Up)"
                          className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/25 text-white"
                        >
                          ↑
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveWidget(w.id, -1);
                          }}
                          title="Send Backward (Move Down)"
                          className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/25 text-white"
                        >
                          ↓
                        </button>
                      </>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteWidget(w.id);
                      }}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 hover:bg-red-500/40 text-red-200"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
