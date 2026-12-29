"use client";

import React from "react";
import { ArrowLeft, Copy, Trash2, Clock, Palette, Type, Sliders } from "lucide-react";
import { FreeTextAnim, GraphType, SlideWidget, WIDGET_3D_TEMPLATES, WIDGET_TEMPLATES } from "@/types/motion";
import { DOC_WIDGET_STYLES } from "@/lib/docWidgets3d";
import { playSFX, SFX_OPTIONS, SFXType } from "@/lib/sfxEngine";

interface WidgetInspectorProps {
  widget: SlideWidget;
  slideDuration: number;
  onUpdate: (patch: Partial<SlideWidget>) => void;
  onPreviewTime?: (widgetOffsetSeconds: number) => void;
  onClose: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export default function WidgetInspector({
  widget,
  slideDuration,
  onUpdate,
  onPreviewTime,
  onClose,
  onDuplicate,
  onDelete,
}: WidgetInspectorProps) {
  const tpl = [...WIDGET_TEMPLATES, ...WIDGET_3D_TEMPLATES].find((t) => t.type === widget.type);

  return (
    <div className="flex flex-col h-full overflow-y-auto p-3 space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <button
          onClick={onClose}
          className="text-[11px] font-bold text-gray-300 hover:text-white flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>
        <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
          <span>{tpl?.emoji}</span>
          <span>{tpl?.label}</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          onClick={onDuplicate}
          className="py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-bold flex items-center justify-center gap-1"
        >
          <Copy className="w-3 h-3" /> Duplicate
        </button>
        <button
          onClick={onDelete}
          className="py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-400/35 text-red-200 text-[10px] font-bold flex items-center justify-center gap-1"
        >
          <Trash2 className="w-3 h-3" /> Delete
        </button>
      </div>

      {/* 3D India Map State Highlight Selector */}
      {widget.type === "indiaMap3d" && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/35 space-y-2">
          <div className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wide">
            🇮🇳 Select State to Highlight
          </div>
          <select
            value={widget.leftLabel || "Karnataka"}
            onChange={(e) => onUpdate({ leftLabel: e.target.value, title: e.target.value })}
            className="w-full rounded-lg bg-black/55 border border-amber-400/30 px-2 py-1.5 text-xs text-white"
          >
            {[
              "Karnataka",
              "Andhra Pradesh",
              "Arunachal Pradesh",
              "Assam",
              "Bihar",
              "Chhattisgarh",
              "Delhi",
              "Goa",
              "Gujarat",
              "Haryana",
              "Himachal Pradesh",
              "Jammu & Kashmir",
              "Jharkhand",
              "Kerala",
              "Ladakh",
              "Madhya Pradesh",
              "Maharashtra",
              "Manipur",
              "Meghalaya",
              "Mizoram",
              "Nagaland",
              "Odisha",
              "Punjab",
              "Rajasthan",
              "Sikkim",
              "Tamil Nadu",
              "Telangana",
              "Tripura",
              "Uttar Pradesh",
              "Uttarakhand",
              "West Bengal",
            ].map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Video Layer Sound & Volume Controls */}
      {widget.type === "videoLayer" && (
        <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-400/35 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-sky-300 uppercase tracking-wide">
              🔊 Video Sound
            </span>
            <button
              onClick={() => onUpdate({ videoMuted: !widget.videoMuted })}
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border transition ${
                !widget.videoMuted
                  ? "bg-emerald-500/25 border-emerald-400/50 text-emerald-200"
                  : "bg-red-500/20 border-red-400/40 text-red-200"
              }`}
            >
              {!widget.videoMuted ? "Sound: ON" : "Muted"}
            </button>
          </div>
          <div>
            <div className="flex justify-between text-[10px] font-bold text-gray-200 mb-0.5">
              <span>Volume</span>
              <span>{Math.round((widget.videoVolume ?? 1) * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={widget.videoMuted ? 0 : (widget.videoVolume ?? 1)}
              onChange={(e) => {
                const v = Number(e.target.value);
                onUpdate({ videoVolume: v, videoMuted: v <= 0 });
              }}
              className="w-full accent-sky-400"
            />
          </div>
        </div>
      )}

      {/* Universal Live Movement Settings for ALL Layers */}
      <div className="p-2.5 rounded-xl bg-fuchsia-500/10 border border-fuchsia-400/35 space-y-2">
        <div className="text-[10px] font-extrabold text-fuchsia-300 uppercase tracking-wide">
          🎬 Layer Motion (All Layers)
        </div>
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { id: "none", label: "Stable" },
              { id: "float3d", label: "Floating" },
              { id: "zoomIn", label: "Zoom In" },
              { id: "zoomOut", label: "Zoom Out" },
              { id: "panLeft", label: "Move Left" },
              { id: "panRight", label: "Move Right" },
              { id: "rotateZoom", label: "Cinematic" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              onClick={() => onUpdate({ mediaMotion: m.id })}
              className={`py-1 rounded-lg text-[10px] font-bold border transition ${
                (widget.mediaMotion || "none") === m.id
                  ? "bg-fuchsia-400 text-black border-fuchsia-200"
                  : "bg-black/40 text-gray-200 border-white/10 hover:bg-white/10"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        {(widget.mediaMotion || "none") !== "none" && (
          <div className="pt-1.5 border-t border-fuchsia-400/20 space-y-2">
            <div>
              <div className="flex justify-between text-[10px] font-bold text-fuchsia-200 mb-0.5">
                <span>Motion Duration</span>
                <span>
                  {widget.motionDuration && widget.motionDuration > 0
                    ? `${widget.motionDuration.toFixed(1)}s`
                    : "Full Layer"}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                step={0.5}
                value={widget.motionDuration ?? 0}
                onChange={(e) => onUpdate({ motionDuration: Number(e.target.value) })}
                className="w-full accent-fuchsia-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] font-bold text-fuchsia-200 mb-0.5">
                <span>Motion Speed</span>
                <span>{(widget.motionSpeed ?? 1.0).toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={3.0}
                step={0.1}
                value={widget.motionSpeed ?? 1.0}
                onChange={(e) => onUpdate({ motionSpeed: Number(e.target.value) })}
                className="w-full accent-fuchsia-400"
              />
            </div>
            {(widget.mediaMotion === "zoomIn" ||
              widget.mediaMotion === "zoomOut" ||
              widget.mediaMotion === "rotateZoom") && (
              <div>
                <div className="flex justify-between text-[10px] font-bold text-fuchsia-200 mb-0.5">
                  <span>Zoom Amount</span>
                  <span>{Math.round((widget.motionZoom ?? 0.25) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={2.5}
                  step={0.05}
                  value={widget.motionZoom ?? 0.25}
                  onChange={(e) => onUpdate({ motionZoom: Number(e.target.value) })}
                  className="w-full accent-fuchsia-400"
                />
              </div>
            )}
          </div>
        )}
        {/* Move From -> To on screen */}
        <div className="pt-1.5 border-t border-fuchsia-400/20 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-fuchsia-200">
              Move From → To (Screen %)
            </span>
            <button
              onClick={() =>
                onUpdate({
                  moveFromX: 0,
                  moveFromY: 0,
                  moveToX: 0,
                  moveToY: 0,
                  zoomFrom: 1,
                  zoomTo: 1,
                  motionDelay: 0,
                })
              }
              className="text-[9px] font-bold text-gray-300 hover:text-white underline"
            >
              Reset
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <div className="flex justify-between text-[9px] text-gray-300">
                <span>From X</span>
                <span>{Math.round((widget.moveFromX ?? 0) * 100)}%</span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={widget.moveFromX ?? 0}
                onChange={(e) => {
                  onUpdate({ moveFromX: Number(e.target.value) });
                  onPreviewTime?.(widget.motionDelay ?? 0);
                }}
                className="w-full accent-fuchsia-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-[9px] text-gray-300">
                <span>From Y</span>
                <span>{Math.round((widget.moveFromY ?? 0) * 100)}%</span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={widget.moveFromY ?? 0}
                onChange={(e) => {
                  onUpdate({ moveFromY: Number(e.target.value) });
                  onPreviewTime?.(widget.motionDelay ?? 0);
                }}
                className="w-full accent-fuchsia-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-[9px] text-gray-300">
                <span>To X</span>
                <span>{Math.round((widget.moveToX ?? 0) * 100)}%</span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={widget.moveToX ?? 0}
                onChange={(e) => {
                  onUpdate({ moveToX: Number(e.target.value) });
                  const delay = widget.motionDelay ?? 0;
                  const dur =
                    widget.motionDuration && widget.motionDuration > 0
                      ? widget.motionDuration
                      : Math.max(0.5, widget.endTime - widget.startTime - delay);
                  onPreviewTime?.(delay + dur);
                }}
                className="w-full accent-fuchsia-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-[9px] text-gray-300">
                <span>To Y</span>
                <span>{Math.round((widget.moveToY ?? 0) * 100)}%</span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={widget.moveToY ?? 0}
                onChange={(e) => {
                  onUpdate({ moveToY: Number(e.target.value) });
                  const delay = widget.motionDelay ?? 0;
                  const dur =
                    widget.motionDuration && widget.motionDuration > 0
                      ? widget.motionDuration
                      : Math.max(0.5, widget.endTime - widget.startTime - delay);
                  onPreviewTime?.(delay + dur);
                }}
                className="w-full accent-fuchsia-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-[9px] text-fuchsia-200 font-bold">
                <span>Zoom Start</span>
                <span>{Math.round((widget.zoomFrom ?? 1) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={3.0}
                step={0.05}
                value={widget.zoomFrom ?? 1}
                onChange={(e) => {
                  onUpdate({ zoomFrom: Number(e.target.value) });
                  onPreviewTime?.(widget.motionDelay ?? 0);
                }}
                className="w-full accent-fuchsia-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-[9px] text-fuchsia-200 font-bold">
                <span>Zoom End</span>
                <span>{Math.round((widget.zoomTo ?? 1) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={3.0}
                step={0.05}
                value={widget.zoomTo ?? 1}
                onChange={(e) => {
                  onUpdate({ zoomTo: Number(e.target.value) });
                  const delay = widget.motionDelay ?? 0;
                  const dur =
                    widget.motionDuration && widget.motionDuration > 0
                      ? widget.motionDuration
                      : Math.max(0.5, widget.endTime - widget.startTime - delay);
                  onPreviewTime?.(delay + dur);
                }}
                className="w-full accent-fuchsia-400"
              />
            </div>
          </div>
          <div className="pt-1">
            <div className="flex justify-between text-[9px] text-fuchsia-200 font-bold mb-0.5">
              <span>Motion Start Delay</span>
              <span>{(widget.motionDelay ?? 0).toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min={0}
              max={15}
              step={0.5}
              value={widget.motionDelay ?? 0}
              onChange={(e) => onUpdate({ motionDelay: Number(e.target.value) })}
              className="w-full accent-fuchsia-400"
            />
          </div>
        </div>
      </div>

      {/* 3D Calendar Checklist Controls */}
      {widget.type === "calendar3d" && (
        <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-400/35 space-y-2">
          <div className="text-[10px] font-extrabold text-red-300 uppercase tracking-wide">
            📅 3D Calendar Settings
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-[10px] font-bold text-gray-200">
              Total Days (1–30)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={widget.numberTo ?? 30}
              onChange={(e) =>
                onUpdate({
                  numberTo: Math.max(1, Math.min(30, Number(e.target.value) || 30)),
                })
              }
              className="w-16 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] font-bold text-white text-center"
            />
          </div>
          <button
            onClick={() => onUpdate({ sealTick: widget.sealTick === false })}
            className={`w-full py-1.5 rounded-lg text-[11px] font-extrabold border transition ${
              widget.sealTick !== false
                ? "bg-emerald-500 text-black border-emerald-200"
                : "bg-black/40 text-gray-300 border-white/15 hover:bg-white/10"
            }`}
          >
            {widget.sealTick !== false ? "✓ Tick Marks: ON (Animated)" : "Tick Marks: OFF"}
          </button>
          <div>
            <label className="text-[10px] font-bold text-gray-200 block mb-1">
              Custom Text per Day (1 line = 1 day)
            </label>
            <textarea
              rows={6}
              value={(widget.points || []).join("\n")}
              onChange={(e) =>
                onUpdate({
                  points: e.target.value.split("\n"),
                })
              }
              placeholder={"ಚಾನೆಲ್\nವಿಷಯ\nವಿಷಯ\nಸ್ಕ್ರಿಪ್ಟ್\nಶೂಟ್\nಎಡಿಟ್\nಅಪ್ಲೋಡ್"}
              className="w-full rounded-lg bg-black/50 border border-red-400/25 px-2 py-1.5 text-[11px] text-white resize-y"
            />
          </div>
        </div>
      )}

      {/* 3D Notebook Writing + Page Flip Controls */}
      {widget.type === "notebook3d" && (
        <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-400/35 space-y-2">
          <div className="text-[10px] font-extrabold text-blue-300 uppercase tracking-wide">
            📓 3D Notebook Settings
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => onUpdate({ badgeText: "" })}
              className={`py-1.5 rounded-lg text-[10px] font-extrabold border transition ${
                widget.badgeText !== "cover"
                  ? "bg-amber-400 text-black border-amber-200"
                  : "bg-black/40 text-gray-300 border-white/15 hover:bg-white/10"
              }`}
            >
              📖 Open Pages
            </button>
            <button
              onClick={() => onUpdate({ badgeText: "cover" })}
              className={`py-1.5 rounded-lg text-[10px] font-extrabold border transition ${
                widget.badgeText === "cover"
                  ? "bg-amber-400 text-black border-amber-200"
                  : "bg-black/40 text-gray-300 border-white/15 hover:bg-white/10"
              }`}
            >
              📘 Cover Page
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => onUpdate({ sealTick: widget.sealTick === false })}
              className={`py-1.5 rounded-lg text-[10px] font-extrabold border transition ${
                widget.sealTick !== false
                  ? "bg-blue-400 text-black border-blue-200"
                  : "bg-black/40 text-gray-300 border-white/15 hover:bg-white/10"
              }`}
            >
              {widget.sealTick !== false ? "✒️ Pen: ON" : "✒️ Pen: OFF"}
            </button>
            <button
              onClick={() => onUpdate({ sealGlow: widget.sealGlow === false })}
              className={`py-1.5 rounded-lg text-[10px] font-extrabold border transition ${
                widget.sealGlow !== false
                  ? "bg-emerald-400 text-black border-emerald-200"
                  : "bg-black/40 text-gray-300 border-white/15 hover:bg-white/10"
              }`}
            >
              {widget.sealGlow !== false ? "📖 Page Flip: ON" : "📖 Page Flip: OFF"}
            </button>
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-200 block mb-1">
              Lines to Write (1 line = 1 row)
            </label>
            <textarea
              rows={5}
              value={(widget.points || []).join("\n")}
              onChange={(e) =>
                onUpdate({
                  points: e.target.value.split("\n"),
                })
              }
              placeholder={"• ಫಸ್ಟ್ ವಿಡಿಯೋ:\n• ಸ್ಕ್ರಿಪ್ಟ್ ಬರೆಯಿರಿ\n• ಶೂಟ್ & ಎಡಿಟ್"}
              className="w-full rounded-lg bg-black/50 border border-blue-400/25 px-2 py-1.5 text-[11px] text-white resize-y"
            />
          </div>
        </div>
      )}

      {/* Documentary 3D Widget Switchable Visual Styles & Custom Lines */}
      {DOC_WIDGET_STYLES[widget.type] && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/35 space-y-2">
          <div className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wide">
            🎨 Visual Style (Switch Anytime)
          </div>
          <div className="grid grid-cols-3 gap-1">
            {DOC_WIDGET_STYLES[widget.type].map((st) => (
              <button
                key={st.id}
                onClick={() => onUpdate({ badgeText: st.id })}
                className={`py-1.5 px-1 rounded-lg text-[10px] font-extrabold border transition ${
                  (widget.badgeText || "s1") === st.id
                    ? "bg-amber-400 text-black border-amber-200"
                    : "bg-black/40 text-gray-200 border-white/15 hover:bg-white/10"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
          {(widget.type === "highlight3d" ||
            widget.type === "timeline3d" ||
            widget.type === "profile3d" ||
            widget.type === "board3d") && (
            <div>
              <label className="text-[10px] font-bold text-gray-200 block mb-1">
                Custom Lines (1 line = 1 item)
              </label>
              <textarea
                rows={4}
                value={(widget.points || []).join("\n")}
                onChange={(e) => onUpdate({ points: e.target.value.split("\n") })}
                className="w-full rounded-lg bg-black/50 border border-amber-400/25 px-2 py-1.5 text-[11px] text-white resize-y"
              />
            </div>
          )}
        </div>
      )}

      {/* 3D Map / Street View & Clear Route Line Controls */}
      {(widget.type === "map3d" || widget.type === "route3d") && (
        <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-400/35 space-y-2">
          <div className="text-[10px] font-extrabold text-sky-300 uppercase tracking-wide">
            🗺️ 3D Map / Street View
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="text-[9px] text-gray-300 block mb-0.5">From City</label>
              <select
                value={widget.leftLabel || ""}
                onChange={(e) => onUpdate({ leftLabel: e.target.value })}
                className="w-full rounded bg-black/50 border border-white/15 px-1.5 py-1 text-[10px] text-white"
              >
                <option value="">Single Pin</option>
                {["Bengaluru", "Tumakuru", "Mysuru", "Belagavi", "Hubballi", "Kalaburagi", "Mangaluru", "Shivamogga", "Vijayapura", "Ballari"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[9px] text-gray-300 block mb-0.5">To City</label>
              <select
                value={widget.rightLabel || ""}
                onChange={(e) => {
                  const nextTo = e.target.value;
                  onUpdate({
                    rightLabel: nextTo,
                    title: widget.leftLabel && nextTo ? `${widget.leftLabel} → ${nextTo}` : widget.title,
                  });
                }}
                className="w-full rounded bg-black/50 border border-white/15 px-1.5 py-1 text-[10px] text-white"
              >
                <option value="">Single Pin</option>
                {["Tumakuru", "Bengaluru", "Mysuru", "Belagavi", "Hubballi", "Kalaburagi", "Mangaluru", "Shivamogga", "Vijayapura", "Ballari"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[9px] text-gray-300 mb-0.5">
              <span>Distance (KM) — Drone Fly Length</span>
              <span className="text-amber-300 font-bold">{widget.numberTo ?? 70} KM</span>
            </div>
            <input
              type="range"
              min={5}
              max={1000}
              step={5}
              value={widget.numberTo ?? 70}
              onChange={(e) => onUpdate({ numberTo: parseInt(e.target.value, 10) })}
              className="w-full accent-amber-400"
            />
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              widget.title || "Tumakuru, Karnataka"
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-1.5 rounded-lg bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/40 text-sky-100 text-[10px] font-bold flex items-center justify-center gap-1 transition"
          >
            🌐 Open Real Google Street View
          </a>
          <div className="text-[9px] text-gray-300">
            ನಿಜವಾದ Street View ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದರೆ, ಅದು 3D ಪಿನ್ &amp; ರಾಡಾರ್ ಜೊತೆ ವಿಡಿಯೋದಲ್ಲಿ ಎಕ್ಸ್‌ಪೋರ್ಟ್ ಆಗುತ್ತದೆ!
          </div>
          <label className="block w-full py-1.5 rounded-lg bg-black/45 hover:bg-white/10 border border-white/15 text-center text-[10px] font-bold text-white cursor-pointer">
            📷 Upload Map / Street View Image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const url = URL.createObjectURL(file);
                onUpdate({ mediaUrl: url });
                e.target.value = "";
              }}
            />
          </label>
        </div>
      )}

      {/* 3D Verified Seal Controls */}
      {widget.type === "seal3d" && (
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/35 space-y-2">
          <div className="text-[10px] font-extrabold text-emerald-300 uppercase tracking-wide">
            🛡️ 3D Verified Seal Settings
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-white">✓ Tick Mark</span>
            <button
              onClick={() => onUpdate({ sealTick: widget.sealTick === false ? true : false })}
              className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                widget.sealTick !== false ? "bg-emerald-400 text-black" : "bg-white/15 text-gray-300"
              }`}
            >
              {widget.sealTick !== false ? "ON" : "OFF"}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-white">✨ Glow Effect</span>
            <button
              onClick={() => onUpdate({ sealGlow: widget.sealGlow === false ? true : false })}
              className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                widget.sealGlow !== false ? "bg-amber-400 text-black" : "bg-white/15 text-gray-300"
              }`}
            >
              {widget.sealGlow !== false ? "ON" : "OFF"}
            </button>
          </div>
          <div>
            <label className="text-[9px] text-gray-300 block mb-1">Quick Presets</label>
            <div className="flex flex-wrap gap-1">
              {[
                { label: "OFFICIAL", color: "#22C55E" },
                { label: "NO EXAM", color: "#F5C542" },
                { label: "VERIFIED", color: "#38BDF8" },
                { label: "FREE", color: "#A855F7" },
                { label: "LAST DATE", color: "#EF4444" },
              ].map((pr) => (
                <button
                  key={pr.label}
                  onClick={() => onUpdate({ title: pr.label, accentColor: pr.color })}
                  className="px-2 py-0.5 rounded bg-black/50 hover:bg-white/15 border border-white/15 text-[9px] font-bold text-white"
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3D Human Actor Controls */}
      {widget.type === "human3d" && (
        <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-400/35 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-sky-300 uppercase tracking-wide">
              🧑 3D Human Movement
            </span>
            <button
              onClick={() => onUpdate({ robotFlip: !widget.robotFlip })}
              className={`text-[9px] px-2 py-0.5 rounded font-bold border ${
                widget.robotFlip
                  ? "bg-sky-400 text-black border-sky-300"
                  : "bg-black/40 text-sky-200 border-sky-400/30"
              }`}
            >
              ↔ Flip
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: "wave", label: "Wave" },
                { id: "walk", label: "Walk" },
                { id: "talk", label: "Talk" },
                { id: "point", label: "Point" },
                { id: "idle", label: "Idle" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => onUpdate({ robotMotion: m.id })}
                className={`py-1 rounded-lg text-[10px] font-bold border transition ${
                  (widget.robotMotion || "wave") === m.id
                    ? "bg-sky-400 text-black border-sky-200"
                    : "bg-black/40 text-gray-200 border-white/10 hover:bg-white/10"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div>
            <div className="flex justify-between text-[9px] text-gray-300 mb-0.5">
              <span>Movement Speed</span>
              <span className="text-sky-300 font-bold">{(widget.robotTalkSpeed ?? 1.2).toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={widget.robotTalkSpeed ?? 1.2}
              onChange={(e) => onUpdate({ robotTalkSpeed: parseFloat(e.target.value) })}
              className="w-full accent-sky-400"
            />
          </div>
        </div>
      )}

      {/* 3D AI Robot Controls */}
      {widget.type === "robot3d" && (
        <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-400/35 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-cyan-300 uppercase tracking-wide">
              🤖 3D Robot Actor Settings
            </span>
            <button
              onClick={() => onUpdate({ robotFlip: !widget.robotFlip })}
              className={`text-[9px] px-2 py-0.5 rounded font-bold border ${
                widget.robotFlip
                  ? "bg-cyan-400 text-black border-cyan-300"
                  : "bg-black/40 text-cyan-200 border-cyan-400/30"
              }`}
            >
              ↔ Flip
            </button>
          </div>

          {/* Motion Mode */}
          <div>
            <label className="text-[9px] text-gray-300 block mb-1">Movement / Action</label>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: "talk", label: "Talk" },
                  { id: "float", label: "Float" },
                  { id: "wave", label: "Wave" },
                  { id: "bounce", label: "Bounce" },
                  { id: "patrol", label: "Walk" },
                  { id: "idle", label: "Idle" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => onUpdate({ robotMotion: m.id })}
                  className={`py-1 rounded-lg text-[10px] font-bold border transition ${
                    (widget.robotMotion || "talk") === m.id
                      ? "bg-cyan-400 text-black border-cyan-200"
                      : "bg-black/40 text-gray-200 border-white/10 hover:bg-white/10"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Lip-Sync Toggle + Speed */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-white">🎤 Lip-Sync (Mouth Talk)</span>
              <button
                onClick={() => onUpdate({ robotTalk: widget.robotTalk === false ? true : false })}
                className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                  widget.robotTalk !== false ? "bg-emerald-400 text-black" : "bg-white/15 text-gray-300"
                }`}
              >
                {widget.robotTalk !== false ? "ON" : "OFF"}
              </button>
            </div>
            <div>
              <div className="flex justify-between text-[9px] text-gray-300 mb-0.5">
                <span>Talk / Motion Speed</span>
                <span className="text-cyan-300 font-bold">{(widget.robotTalkSpeed ?? 1.4).toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={widget.robotTalkSpeed ?? 1.4}
                onChange={(e) => onUpdate({ robotTalkSpeed: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400"
              />
            </div>
          </div>

          {/* Glow Color */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-200">LED / Lip-Sync Glow</span>
            <input
              type="color"
              value={widget.robotGlow || widget.accentColor || "#22D3EE"}
              onChange={(e) => onUpdate({ robotGlow: e.target.value })}
              className="w-8 h-6 rounded border border-white/20 bg-transparent cursor-pointer"
            />
          </div>

          {/* Optional Speech Bubble */}
          <div>
            <label className="text-[9px] text-gray-300 block mb-0.5">Speech Bubble Text (Optional)</label>
            <input
              type="text"
              placeholder="ಉದಾ: ನಮಸ್ಕಾರ ಸ್ನೇಹಿತರೆ!"
              value={widget.robotSpeech || ""}
              onChange={(e) => onUpdate({ robotSpeech: e.target.value })}
              className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-xs text-white"
            />
          </div>
        </div>
      )}

      {/* KineMaster-style TIMING Section */}
      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold text-amber-300 flex items-center gap-1 uppercase">
            <Clock className="w-3 h-3" /> Timing (KineMaster)
          </span>
          <button
            onClick={() => onUpdate({ startTime: 0, endTime: slideDuration })}
            className="text-[9px] px-1.5 py-0.5 rounded bg-amber-400 text-black font-bold"
          >
            Full Slide
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[9px] text-gray-300 block mb-0.5">Start (sec)</label>
            <input
              type="number"
              min={0}
              max={slideDuration}
              step={0.1}
              value={Number(widget.startTime.toFixed(1))}
              onChange={(e) =>
                onUpdate({
                  startTime: Math.max(0, Math.min(slideDuration - 0.2, parseFloat(e.target.value) || 0)),
                })
              }
              className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-xs"
            />
          </div>
          <div>
            <label className="text-[9px] text-gray-300 block mb-0.5">End (sec)</label>
            <input
              type="number"
              min={0.2}
              max={slideDuration}
              step={0.1}
              value={Number(widget.endTime.toFixed(1))}
              onChange={(e) =>
                onUpdate({
                  endTime: Math.max(widget.startTime + 0.2, Math.min(slideDuration, parseFloat(e.target.value) || slideDuration)),
                })
              }
              className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[9px] text-gray-300 block mb-0.5">Animation In</label>
            <select
              value={widget.anim}
              onChange={(e) => onUpdate({ anim: e.target.value as FreeTextAnim })}
              className="w-full rounded-lg bg-black/50 border border-white/15 px-1.5 py-1 text-[10px]"
            >
              <option value="pop">Pop Spring</option>
              <option value="slideUp">Slide Up</option>
              <option value="slideLeft">Slide Left</option>
              <option value="slideRight">Slide Right</option>
              <option value="zoomIn">Zoom In</option>
              <option value="bounce">Bounce</option>
              <option value="blurFade">Soft Fade</option>
              <option value="none">None</option>
            </select>
          </div>
          <div>
            <label className="text-[9px] text-gray-300 block mb-0.5">Animation Out</label>
            <select
              value={widget.animOut || "none"}
              onChange={(e) => onUpdate({ animOut: e.target.value as FreeTextAnim })}
              className="w-full rounded-lg bg-black/50 border border-white/15 px-1.5 py-1 text-[10px]"
            >
              <option value="none">None</option>
              <option value="blurFade">Soft Fade</option>
              <option value="slideUp">Slide Up</option>
              <option value="slideLeft">Slide Left</option>
              <option value="slideRight">Slide Right</option>
              <option value="pop">Pop Out</option>
              <option value="zoomIn">Zoom Out</option>
              <option value="bounce">Bounce</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <div className="flex justify-between text-[9px] text-gray-300">
              <span>Speed</span>
              <span>{(widget.animSpeed ?? 0.45).toFixed(2)}s</span>
            </div>
            <input
              type="range"
              min={0.15}
              max={2.0}
              step={0.05}
              value={widget.animSpeed ?? 0.45}
              onChange={(e) => onUpdate({ animSpeed: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>
          <div>
            <div className="flex justify-between text-[9px] text-gray-300">
              <span>Delay</span>
              <span>{(widget.animDelay ?? 0).toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min={0}
              max={5}
              step={0.1}
              value={widget.animDelay ?? 0}
              onChange={(e) => onUpdate({ animDelay: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>
        </div>

        <div className="pt-1 border-t border-white/10 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold text-gray-200">Widget Sound (SFX)</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => playSFX(widget.sfx || "whoosh", widget.sfxVolume ?? 0.75)}
                className="text-[9px] px-1.5 py-0.5 rounded bg-amber-400 text-black font-extrabold hover:bg-amber-300"
              >
                ▶ Test
              </button>
              <button
                onClick={() => onUpdate({ sfxEnabled: !(widget.sfxEnabled ?? false) })}
                className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                  widget.sfxEnabled
                    ? "bg-emerald-500/30 border-emerald-400 text-emerald-200"
                    : "bg-black/40 border-white/15 text-gray-400"
                }`}
              >
                {widget.sfxEnabled ? "ON" : "OFF"}
              </button>
            </div>
          </div>
          <select
            value={widget.sfx || "whoosh"}
            onChange={(e) => {
              const sfx = e.target.value as SFXType;
              const nextEnabled = sfx !== "none";
              onUpdate({ sfx, sfxEnabled: nextEnabled });
              if (nextEnabled) playSFX(sfx, widget.sfxVolume ?? 0.75);
            }}
            className="w-full rounded bg-black/50 border border-white/15 px-2 py-1.5 text-[10px] text-white"
          >
            {SFX_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.emoji} {opt.label}
              </option>
            ))}
          </select>
          <div>
            <div className="flex justify-between text-[9px] text-gray-300">
              <span>SFX Volume</span>
              <span className="text-amber-300 font-bold">
                {Math.round((widget.sfxVolume ?? 0.75) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={widget.sfxVolume ?? 0.75}
              onChange={(e) => onUpdate({ sfxVolume: parseFloat(e.target.value) })}
              className="w-full accent-amber-400"
            />
          </div>
        </div>
      </div>

      {/* Content Settings */}
      <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
        <div className="text-[10px] font-extrabold text-gray-200 flex items-center gap-1 uppercase">
          <Type className="w-3 h-3 text-[#F26513]" /> Settings
        </div>

        <div>
          <label className="text-[9px] text-gray-400 block mb-0.5">Title</label>
          <input
            type="text"
            value={widget.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1.5 text-xs"
          />
        </div>

        {widget.type !== "badge" && widget.type !== "checklist" && widget.type !== "vsCompare" && (
          <div>
            <label className="text-[9px] text-gray-400 block mb-0.5">Subtitle</label>
            <input
              type="text"
              value={widget.subtitle}
              onChange={(e) => onUpdate({ subtitle: e.target.value })}
              className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1.5 text-xs"
            />
          </div>
        )}

        {(widget.type === "counting" || widget.type === "timer") && (
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="text-[9px] text-gray-400 block mb-0.5">From</label>
              <input
                type="number"
                value={widget.numberFrom ?? 0}
                onChange={(e) => onUpdate({ numberFrom: parseFloat(e.target.value) || 0 })}
                className="w-full rounded bg-black/50 border border-white/15 px-2 py-1 text-xs"
              />
            </div>
            <div>
              <label className="text-[9px] text-gray-400 block mb-0.5">To</label>
              <input
                type="number"
                value={widget.numberTo ?? 100}
                onChange={(e) => onUpdate({ numberTo: parseFloat(e.target.value) || 0 })}
                className="w-full rounded bg-black/50 border border-white/15 px-2 py-1 text-xs"
              />
            </div>
            {widget.type === "counting" && (
              <>
                <div>
                  <label className="text-[9px] text-gray-400 block mb-0.5">Prefix (₹)</label>
                  <input
                    type="text"
                    value={widget.prefix || ""}
                    onChange={(e) => onUpdate({ prefix: e.target.value })}
                    className="w-full rounded bg-black/50 border border-white/15 px-2 py-1 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-gray-400 block mb-0.5">Suffix (+/%)</label>
                  <input
                    type="text"
                    value={widget.suffix || ""}
                    onChange={(e) => onUpdate({ suffix: e.target.value })}
                    className="w-full rounded bg-black/50 border border-white/15 px-2 py-1 text-xs"
                  />
                </div>
              </>
            )}
          </div>
        )}

        {widget.type === "graph" && (
          <div>
            <label className="text-[9px] text-gray-400 block mb-0.5">Chart Type</label>
            <div className="grid grid-cols-3 gap-1">
              {(["bar", "line", "donut"] as GraphType[]).map((gt) => (
                <button
                  key={gt}
                  onClick={() => onUpdate({ graphType: gt })}
                  className={`py-1 rounded text-[10px] font-bold uppercase border ${
                    (widget.graphType || "bar") === gt
                      ? "bg-[#F26513] border-[#F26513] text-white"
                      : "bg-black/40 border-white/10 text-gray-400"
                  }`}
                >
                  {gt}
                </button>
              ))}
            </div>
          </div>
        )}

        {widget.type === "progressBar" && (
          <div>
            <div className="flex justify-between text-[9px] text-gray-400">
              <span>Progress %</span>
              <span className="text-white font-bold">{widget.percent ?? 75}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={widget.percent ?? 75}
              onChange={(e) => onUpdate({ percent: parseInt(e.target.value, 10) })}
              className="w-full"
            />
          </div>
        )}

        {widget.type === "subtitle" && (
          <div>
            <label className="text-[9px] text-gray-400 block mb-1">Premium Subtitle Style</label>
            <div className="grid grid-cols-2 gap-1">
              {[
                { id: "cinema", label: "Cinema Gold" },
                { id: "boldYellow", label: "Bold Yellow" },
                { id: "glass", label: "Glass White" },
                { id: "neon", label: "Neon Cyan" },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => onUpdate({ badgeText: st.id })}
                  className={`py-1 rounded text-[10px] font-bold border ${
                    (widget.badgeText || "cinema") === st.id
                      ? "bg-[#F5C518] border-[#F5C518] text-black"
                      : "bg-black/40 border-white/10 text-gray-300"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {(widget.type === "alert" || widget.type === "badge" || widget.type === "statCard") && (
          <div>
            <label className="text-[9px] text-gray-400 block mb-0.5">Badge Label</label>
            <input
              type="text"
              value={widget.badgeText || ""}
              onChange={(e) => onUpdate({ badgeText: e.target.value })}
              className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-xs"
            />
          </div>
        )}

        {widget.type === "vsCompare" && (
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              value={widget.leftLabel || ""}
              onChange={(e) => onUpdate({ leftLabel: e.target.value })}
              placeholder="Left Label"
              className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[11px]"
            />
            <input
              type="text"
              value={widget.rightLabel || ""}
              onChange={(e) => onUpdate({ rightLabel: e.target.value })}
              placeholder="Right Label"
              className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[11px]"
            />
            <input
              type="text"
              value={widget.leftValue || ""}
              onChange={(e) => onUpdate({ leftValue: e.target.value })}
              placeholder="Left Value"
              className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[11px]"
            />
            <input
              type="text"
              value={widget.rightValue || ""}
              onChange={(e) => onUpdate({ rightValue: e.target.value })}
              placeholder="Right Value"
              className="rounded bg-black/50 border border-white/15 px-2 py-1 text-[11px]"
            />
          </div>
        )}

        {(widget.type === "donut3d" ||
          widget.type === "compare3d" ||
          widget.type === "graph" ||
          widget.type === "analytics") && (
          <div className="space-y-1.5 pt-1 border-t border-white/10">
            <div className="flex items-center justify-between">
              <label className="text-[9px] font-extrabold text-purple-300 uppercase tracking-wide">
                📊 Data Labels &amp; Values
              </label>
              <button
                onClick={() => {
                  const list = widget.items ? [...widget.items] : [];
                  list.push({ label: `Item ${list.length + 1}`, value: 20 });
                  onUpdate({ items: list });
                }}
                className="text-[9px] px-2 py-0.5 rounded bg-purple-500/25 hover:bg-purple-500/40 text-purple-200 border border-purple-400/35 font-bold"
              >
                + Add Row
              </button>
            </div>
            {(widget.items || []).map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = (widget.items || []).map((it, i) =>
                      i === idx ? { ...it, label: e.target.value } : it
                    );
                    onUpdate({ items: next });
                  }}
                  placeholder="Label"
                  className="flex-1 min-w-0 rounded bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <input
                  type="number"
                  value={item.value}
                  onChange={(e) => {
                    const next = (widget.items || []).map((it, i) =>
                      i === idx ? { ...it, value: parseFloat(e.target.value) || 0 } : it
                    );
                    onUpdate({ items: next });
                  }}
                  placeholder="Val"
                  className="w-16 rounded bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <button
                  onClick={() => {
                    const next = (widget.items || []).filter((_, i) => i !== idx);
                    onUpdate({ items: next });
                  }}
                  className="w-6 h-6 rounded bg-red-500/15 hover:bg-red-500/35 text-red-300 text-xs font-bold shrink-0"
                  title="Remove row"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {widget.type === "checklist" && (
          <div>
            <label className="text-[9px] text-gray-400 block mb-0.5">Points (one per line)</label>
            <textarea
              rows={3}
              value={(widget.points || []).join("\n")}
              onChange={(e) => onUpdate({ points: e.target.value.split("\n") })}
              className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px]"
            />
          </div>
        )}
      </div>

      {/* Size & Opacity */}
      <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-extrabold text-gray-200 flex items-center gap-1 uppercase">
            <Sliders className="w-3 h-3 text-[#F26513]" /> Size, Rotate &amp; Fit
          </div>
          <button
            onClick={() => onUpdate({ x: 0.5, y: 0.5, width: 1, height: 1, rotation: 0 })}
            className="text-[9px] px-2 py-0.5 rounded bg-sky-500/25 hover:bg-sky-500/40 text-sky-200 border border-sky-400/35 font-extrabold"
            title="Fit layer to full screen"
          >
            ⛶ Fit Screen
          </button>
        </div>
        <div>
          <div className="flex justify-between items-center text-[9px] text-gray-400 mb-0.5">
            <span>Rotate (All Widgets &amp; Layers)</span>
            <span className="text-amber-300 font-bold">{Math.round(widget.rotation ?? 0)}°</span>
          </div>
          <input
            type="range"
            min={-180}
            max={180}
            step={1}
            value={widget.rotation ?? 0}
            onChange={(e) => onUpdate({ rotation: parseInt(e.target.value, 10) })}
            className="w-full accent-amber-400"
          />
          <div className="grid grid-cols-3 gap-1 mt-1">
            <button
              onClick={() => onUpdate({ rotation: ((widget.rotation ?? 0) - 90) % 360 })}
              className="py-0.5 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-[9px] font-bold text-gray-200"
            >
              ↺ -90°
            </button>
            <button
              onClick={() => onUpdate({ rotation: 0 })}
              className="py-0.5 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-[9px] font-bold text-gray-200"
            >
              0°
            </button>
            <button
              onClick={() => onUpdate({ rotation: ((widget.rotation ?? 0) + 90) % 360 })}
              className="py-0.5 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-[9px] font-bold text-gray-200"
            >
              ↻ +90°
            </button>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-[9px] text-gray-400">
            <span>Width</span>
            <span>{Math.round(widget.width * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.12}
            max={1.5}
            step={0.01}
            value={widget.width}
            onChange={(e) => onUpdate({ width: parseFloat(e.target.value) })}
            className="w-full"
          />
        </div>
        <div>
          <div className="flex justify-between text-[9px] text-gray-400">
            <span>Height</span>
            <span>{Math.round(widget.height * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.07}
            max={0.85}
            step={0.01}
            value={widget.height}
            onChange={(e) => onUpdate({ height: parseFloat(e.target.value) })}
            className="w-full"
          />
        </div>
        <div>
          <div className="flex justify-between text-[9px] text-gray-400">
            <span>Text Scale</span>
            <span>{Math.round((widget.fontSize ?? 1) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.6}
            max={1.8}
            step={0.05}
            value={widget.fontSize ?? 1}
            onChange={(e) => onUpdate({ fontSize: parseFloat(e.target.value) })}
            className="w-full"
          />
        </div>
      </div>

      {/* Colors */}
      <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-extrabold text-gray-200 flex items-center gap-1 uppercase">
            <Palette className="w-3 h-3 text-[#F26513]" /> Colors
          </div>
          <button
            onClick={() => onUpdate({ noBg: !widget.noBg })}
            className={`px-2 py-0.5 rounded text-[9px] font-extrabold border transition ${
              widget.noBg
                ? "bg-[#F26513] border-[#F26513] text-white"
                : "bg-black/40 border-white/15 text-gray-300 hover:border-white/35"
            }`}
          >
            {widget.noBg ? "✓ No BG" : "Remove BG"}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <label className="text-[9px] text-gray-400 flex flex-col items-center gap-1">
            Accent
            <input
              type="color"
              value={widget.accentColor}
              onChange={(e) => onUpdate({ accentColor: e.target.value })}
              className="w-8 h-6 rounded bg-transparent cursor-pointer"
            />
          </label>
          <label className="text-[9px] text-gray-400 flex flex-col items-center gap-1">
            BG
            <input
              type="color"
              value={widget.bgColor}
              onChange={(e) => onUpdate({ bgColor: e.target.value })}
              className="w-8 h-6 rounded bg-transparent cursor-pointer"
            />
          </label>
          <label className="text-[9px] text-gray-400 flex flex-col items-center gap-1">
            Text
            <input
              type="color"
              value={widget.textColor}
              onChange={(e) => onUpdate({ textColor: e.target.value })}
              className="w-8 h-6 rounded bg-transparent cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
