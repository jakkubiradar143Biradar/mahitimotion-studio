"use client";

import React from "react";
import { Play, Pause, RotateCcw, Clock } from "lucide-react";
import { ReelProject } from "@/types/reel";

interface TimelineBarProps {
  project: ReelProject;
  currentTime: number;
  isPlaying: boolean;
  selectedId: string | null;
  onTogglePlay: () => void;
  onRestart: () => void;
  onSeek: (t: number) => void;
  onDurationChange: (d: number) => void;
  onSelectLayer: (id: string) => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const tenths = Math.floor((sec % 1) * 10);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${tenths}`;
}

export function TimelineBar({
  project,
  currentTime,
  isPlaying,
  selectedId,
  onTogglePlay,
  onRestart,
  onSeek,
  onDurationChange,
  onSelectLayer,
}: TimelineBarProps) {
  const dur = project.scene.duration;

  return (
    <div className="h-[132px] border-t border-studio-border bg-[#0d0f16] px-4 py-2 flex flex-col gap-1.5 select-none">
      {/* Controls Row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={onRestart}
            title="Restart"
            className="w-8 h-8 rounded-lg bg-studio-card hover:bg-studio-border flex items-center justify-center text-gray-300 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onTogglePlay}
            className="px-3.5 h-8 rounded-lg bg-studio-accent hover:bg-[#6a48f5] flex items-center gap-1.5 text-white text-xs font-semibold shadow-lg shadow-studio-accent/25 transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? "Pause" : "Play"}
          </button>
          <span className="font-mono text-xs text-gray-300 ml-1">
            {formatTime(currentTime)} <span className="text-gray-500">/ {formatTime(dur)}</span>
          </span>
        </div>

        {/* Scrubber */}
        <div className="flex-1 max-w-xl flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={dur}
            step={0.05}
            value={Math.min(currentTime, dur)}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
          />
        </div>

        {/* Duration Selector (Reels + Long Video up to 5 min!) */}
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Clock className="w-3.5 h-3.5" />
          <div className="flex items-center bg-studio-card rounded-lg p-0.5 border border-studio-border">
            {[
              { s: 15, label: "15s" },
              { s: 30, label: "30s" },
              { s: 60, label: "60s" },
              { s: 120, label: "2m" },
              { s: 180, label: "3m" },
              { s: 300, label: "5m" },
            ].map((item) => (
              <button
                key={item.s}
                onClick={() => onDurationChange(item.s)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition ${
                  dur === item.s
                    ? "bg-studio-accent text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Multi-Track Timeline (3D Objects + Texts + Widgets) */}
      <div className="flex-1 relative rounded-lg bg-[#090a0f] border border-studio-border overflow-x-auto overflow-y-auto px-2 py-1.5">
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-studio-accent2 z-10 shadow-[0_0_8px_#00d4ff]"
          style={{ left: `calc(8px + ${(currentTime / dur) * 100}% * 0.98)` }}
        />

        <div className="flex flex-col gap-1">
          {project.objects3D.map((o) => {
            const leftPct = (o.startTime / dur) * 100;
            const widthPct = Math.max(6, ((o.endTime - o.startTime) / dur) * 100);
            return (
              <div key={o.id} className="relative h-5 w-full bg-white/[0.02] rounded">
                <button
                  onClick={() => onSelectLayer(o.id)}
                  style={{ left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` }}
                  className={`absolute top-0 bottom-0 rounded px-2 text-[10px] font-semibold truncate text-left transition ${
                    selectedId === o.id
                      ? "bg-amber-400/40 border border-amber-300 text-white"
                      : "bg-amber-500/20 border border-amber-500/45 text-amber-100 hover:bg-amber-500/30"
                  }`}
                >
                  3D • {o.name} ({o.startTime}s–{o.endTime}s)
                </button>
              </div>
            );
          })}

          {project.texts.map((t) => {
            const leftPct = (t.startTime / dur) * 100;
            const widthPct = Math.max(6, ((t.endTime - t.startTime) / dur) * 100);
            return (
              <div key={t.id} className="relative h-5 w-full bg-white/[0.02] rounded">
                <button
                  onClick={() => onSelectLayer(t.id)}
                  style={{ left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` }}
                  className={`absolute top-0 bottom-0 rounded px-2 text-[10px] font-medium truncate text-left transition ${
                    selectedId === t.id
                      ? "bg-studio-accent2/35 border border-studio-accent2 text-white"
                      : "bg-studio-accent/25 border border-studio-accent/50 text-indigo-100 hover:bg-studio-accent/35"
                  }`}
                >
                  T • {t.text}
                </button>
              </div>
            );
          })}

          {project.widgets.map((w) => {
            const leftPct = (w.startTime / dur) * 100;
            const widthPct = Math.max(6, ((w.endTime - w.startTime) / dur) * 100);
            return (
              <div key={w.id} className="relative h-5 w-full bg-white/[0.02] rounded">
                <button
                  onClick={() => onSelectLayer(w.id)}
                  style={{ left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` }}
                  className={`absolute top-0 bottom-0 rounded px-2 text-[10px] font-medium truncate text-left transition ${
                    selectedId === w.id
                      ? "bg-studio-pink/40 border border-studio-pink text-white"
                      : "bg-pink-500/20 border border-pink-500/45 text-pink-100 hover:bg-pink-500/30"
                  }`}
                >
                  W • {w.type}: {w.label}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
