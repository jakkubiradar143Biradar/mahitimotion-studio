"use client";

import React, { useRef, useState } from "react";
import { ArrowLeft, Mic, Square, Trash2, Upload, Volume2, VolumeX, Gauge, Sparkles } from "lucide-react";

export interface AudioSettings {
  volume: number;
  speed: number;
  muted: boolean;
  preset: string;
  trimStart: number;
  trimEnd: number;
}

interface AudioInspectorProps {
  fileName: string;
  duration: number;
  settings: AudioSettings;
  onChange: (patch: Partial<AudioSettings>) => void;
  onReplace: () => void;
  onDelete: () => void;
  onRecorded: (url: string, name: string) => void;
  onClose: () => void;
}

const VOICE_PRESETS = [
  { id: "normal", label: "Normal", speed: 1.0 },
  { id: "deep", label: "Deep / Heavy", speed: 0.82 },
  { id: "female", label: "Light / Bright", speed: 1.18 },
  { id: "chipmunk", label: "Chipmunk", speed: 1.45 },
  { id: "cinema", label: "Slow Cinema", speed: 0.72 },
];

export default function AudioInspector({
  fileName,
  duration,
  settings,
  onChange,
  onReplace,
  onDelete,
  onRecorded,
  onClose,
}: AudioInspectorProps) {
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const toggleRecord = async () => {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        onRecorded(url, `Voiceover-${new Date().toLocaleTimeString()}.webm`);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      alert("Microphone permission denied.");
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto p-3 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <button
          onClick={onClose}
          className="text-[11px] font-bold text-gray-300 hover:text-white flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>
        <div className="text-xs font-extrabold text-emerald-300">🎵 Audio Pro</div>
      </div>

      <div className="text-[10px] font-bold text-white bg-emerald-500/10 border border-emerald-400/30 rounded-lg px-2.5 py-1.5 truncate">
        {fileName || "Audio Track"}
      </div>

      {/* Record Live Voiceover */}
      <button
        onClick={toggleRecord}
        className={`w-full py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 border transition ${
          recording
            ? "bg-red-600 border-red-400 text-white animate-pulse"
            : "bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/40 text-emerald-100"
        }`}
      >
        {recording ? (
          <>
            <Square className="w-3.5 h-3.5" /> Stop Recording
          </>
        ) : (
          <>
            <Mic className="w-3.5 h-3.5" /> Record Voiceover (Mic)
          </>
        )}
      </button>

      {/* Replace & Delete */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          onClick={onReplace}
          className="py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-bold flex items-center justify-center gap-1"
        >
          <Upload className="w-3 h-3" /> Replace
        </button>
        <button
          onClick={onDelete}
          className="py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-400/35 text-red-200 text-[10px] font-bold flex items-center justify-center gap-1"
        >
          <Trash2 className="w-3 h-3" /> Delete
        </button>
      </div>

      {/* Cut / Trim */}
      <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
        <div className="text-[10px] font-extrabold text-amber-300 uppercase">✂ Cut / Trim</div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[9px] text-gray-400 block mb-0.5">Start (sec)</label>
            <input
              type="number"
              min={0}
              max={duration}
              step={0.1}
              value={settings.trimStart}
              onChange={(e) => onChange({ trimStart: Math.max(0, parseFloat(e.target.value) || 0) })}
              className="w-full rounded bg-black/50 border border-white/15 px-2 py-1 text-xs"
            />
          </div>
          <div>
            <label className="text-[9px] text-gray-400 block mb-0.5">End (sec)</label>
            <input
              type="number"
              min={0.5}
              max={Math.max(1, duration)}
              step={0.1}
              value={settings.trimEnd || Number(duration.toFixed(1))}
              onChange={(e) => onChange({ trimEnd: Math.max(0.5, parseFloat(e.target.value) || duration) })}
              className="w-full rounded bg-black/50 border border-white/15 px-2 py-1 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Volume & Mute */}
      <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold text-gray-200 uppercase flex items-center gap-1">
            {settings.muted ? <VolumeX className="w-3 h-3 text-red-400" /> : <Volume2 className="w-3 h-3 text-emerald-400" />}
            Volume
          </span>
          <button
            onClick={() => onChange({ muted: !settings.muted })}
            className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
              settings.muted ? "bg-red-500/30 border-red-400 text-red-200" : "bg-black/40 border-white/10 text-gray-300"
            }`}
          >
            {settings.muted ? "Muted" : "Mute"}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.volume}
            onChange={(e) => onChange({ volume: parseFloat(e.target.value), muted: false })}
            className="flex-1 accent-emerald-400"
          />
          <span className="text-[10px] font-mono w-9 text-right">
            {Math.round(settings.volume * 100)}%
          </span>
        </div>
      </div>

      {/* Speed Control */}
      <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
        <div className="text-[10px] font-extrabold text-gray-200 uppercase flex items-center gap-1">
          <Gauge className="w-3 h-3 text-sky-400" /> Speed Control ({settings.speed.toFixed(2)}×)
        </div>
        <div className="grid grid-cols-5 gap-1">
          {[0.5, 0.75, 1, 1.25, 1.5].map((sp) => (
            <button
              key={sp}
              onClick={() => onChange({ speed: sp, preset: sp === 1 ? "normal" : "custom" })}
              className={`py-1 rounded text-[10px] font-bold border ${
                Math.abs(settings.speed - sp) < 0.02
                  ? "bg-sky-500 border-sky-400 text-white"
                  : "bg-black/40 border-white/10 text-gray-400"
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Voice Change / Pitch Presets */}
      <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
        <div className="text-[10px] font-extrabold text-gray-200 uppercase flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-fuchsia-400" /> Voice Change / Pitch
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {VOICE_PRESETS.map((vp) => (
            <button
              key={vp.id}
              onClick={() => onChange({ preset: vp.id, speed: vp.speed })}
              className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition ${
                settings.preset === vp.id
                  ? "bg-fuchsia-500/30 border-fuchsia-400 text-white"
                  : "bg-black/40 border-white/10 text-gray-300 hover:border-white/30"
              }`}
            >
              {vp.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
