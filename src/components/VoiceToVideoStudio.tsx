"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
  Lock,
} from "lucide-react";
import {
  AspectMode,
  createDefaultSlide,
  getAspectDimensions,
  MotionProject,
  MotionSlide,
  MotionTheme,
  THEME_PALETTES,
} from "@/types/motion";
import { renderMotionFrame } from "@/lib/motionRenderer";

const QUICK_THEMES: { id: MotionTheme; label: string; color: string }[] = [
  { id: "obsidianGold", label: "Dark Gold", color: "#F5C518" },
  { id: "blueprintNavy", label: "Blueprint", color: "#3B82F6" },
  { id: "forestGreen", label: "Forest", color: "#B6E62E" },
  { id: "creamGrid", label: "Cream Grid", color: "#F26513" },
  { id: "crimsonNews", label: "Crimson", color: "#EF4444" },
];

function buildSlidesFromVoice(
  durationSec: number,
  scriptText: string,
  titleText: string,
  theme: MotionTheme
): MotionSlide[] {
  const safeDur = Math.max(6, Math.round(durationSec));
  const rawLines = scriptText
    .split(/[\n.|!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);

  const count =
    rawLines.length >= 2
      ? Math.min(rawLines.length, 24)
      : Math.max(3, Math.min(12, Math.round(safeDur / 6)));

  const perSlide = Math.max(2, Number((safeDur / count).toFixed(2)));
  const anims: ("pop" | "slideUp" | "blurFade" | "zoomIn" | "slideLeft")[] = [
    "pop",
    "slideUp",
    "blurFade",
    "zoomIn",
    "slideLeft",
  ];
  const transitions: MotionSlide["transition"][] = [
    "elasticPop",
    "blurFade",
    "slideSoft",
    "zoomSoft",
    "flipUp",
  ];

  const slides: MotionSlide[] = [];
  for (let i = 0; i < count; i++) {
    const sl = createDefaultSlide("photo");
    sl.id = `v2v-${Date.now()}-${i}`;
    sl.duration = perSlide;
    sl.themeOverride = theme;
    sl.transition = transitions[i % transitions.length];
    sl.photoMotion = i % 2 === 0 ? "zoomIn" : "panRight";
    sl.headline = "";
    sl.kicker = "";
    sl.subtitle = "";
    sl.pillText = "";
    sl.points = [];

    const lineText =
      rawLines[i] ||
      (i === 0
        ? titleText.trim() || "ಸ್ವಾಗತ"
        : i === count - 1
        ? "Like • Share • Subscribe"
        : `Scene ${i + 1}`);

    sl.captionText = lineText;
    sl.widgets = [
      {
        id: `vw-${i}`,
        type: i === 0 ? "textBox" : i === count - 1 ? "quote" : "textBox",
        title: lineText.slice(0, 60),
        subtitle: i === 0 ? "RAAYA Explore • mahitichakra.in" : "",
        x: 0.5,
        y: 0.48,
        width: 0.78,
        height: 0.28,
        startTime: 0.1,
        endTime: perSlide,
        accentColor: THEME_PALETTES[theme].accent,
        bgColor: THEME_PALETTES[theme].isDark ? "#0D111A" : "#FFFFFF",
        textColor: THEME_PALETTES[theme].isDark ? "#FFFFFF" : "#1F2937",
        anim: anims[i % anims.length],
        fontSize: 1.05,
      },
    ];
    slides.push(sl);
  }
  return slides;
}

export default function VoiceToVideoStudio() {
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceName, setVoiceName] = useState<string>("");
  const [voiceDuration, setVoiceDuration] = useState<number>(0);
  const [title, setTitle] = useState<string>("");
  const [script, setScript] = useState<string>("");
  const [aspect, setAspect] = useState<AspectMode>("16:9");
  const [theme, setTheme] = useState<MotionTheme>("obsidianGold");
  const [generated, setGenerated] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);

  const [slides, setSlides] = useState<MotionSlide[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);
  timeRef.current = currentTime;

  const totalDuration = useMemo(
    () => Math.max(1, slides.reduce((sum, s) => sum + Math.max(1, s.duration), 0)),
    [slides]
  );

  const project: MotionProject = useMemo(
    () => ({
      id: "voice-to-video",
      name: title || voiceName || "Voice Video",
      watermark: "mahitichakra.in",
      theme,
      aspect,
      quality: "1080p",
      transitionSpeed: 0.6,
      staggerDelay: 0.14,
      fontFamily: "Noto Sans Kannada",
      showProgressBar: true,
      showVignette: true,
      showChapterTag: false,
      showParticles: true,
      showSheen: true,
      showFilmGrain: false,
      showHudFrame: false,
      showStepper: false,
      voiceUrl,
      voiceFileName: voiceName || null,
      voiceVolume: 1,
      bgmUrl: null,
      bgmFileName: null,
      bgmVolume: 0.18,
      slides,
      updatedAt: Date.now(),
    }),
    [title, voiceName, theme, aspect, voiceUrl, slides]
  );

  const handleVoiceUpload = (file: File | undefined) => {
    if (!file) return;
    if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    const url = URL.createObjectURL(file);
    setVoiceUrl(url);
    setVoiceName(file.name);
    setGenerated(false);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleGenerate = () => {
    if (!voiceUrl) return;
    const dur = voiceDuration > 1 ? voiceDuration : 30;
    const built = buildSlidesFromVoice(dur, script, title, theme);
    setSlides(built);
    setGenerated(true);
    setCurrentTime(0);
    timeRef.current = 0;
    if (audioRef.current) audioRef.current.currentTime = 0;
    setIsPlaying(true);
  };

  // Sync audio playback with clock
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !voiceUrl) return;
    if (isPlaying) {
      a.currentTime = timeRef.current;
      a.play().catch(() => {});
    } else {
      a.pause();
    }
  }, [isPlaying, voiceUrl]);

  // 60fps preview loop
  useEffect(() => {
    if (!generated || slides.length === 0) return;
    let raf = 0;
    let last = performance.now();
    const dims = getAspectDimensions(aspect, "1080p");

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (isPlaying) {
        const a = audioRef.current;
        if (a && !a.paused && isFinite(a.currentTime)) {
          timeRef.current = a.currentTime;
        } else {
          timeRef.current += dt;
        }
        if (timeRef.current >= totalDuration) {
          timeRef.current = 0;
          setIsPlaying(false);
          if (a) {
            a.pause();
            a.currentTime = 0;
          }
        }
        setCurrentTime(timeRef.current);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          canvas.width = dims.w;
          canvas.height = dims.h;
          renderMotionFrame(ctx, project, timeRef.current, dims.w, dims.h, null, null);
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [generated, slides, isPlaying, project, aspect, totalDuration]);

  const handleExport = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !voiceUrl || isExporting) return;
    setIsExporting(true);
    setExportProgress(0);
    setIsPlaying(false);

    try {
      const stream = canvas.captureStream(30);
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 6_000_000,
      });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const done = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      recorder.start();
      const fps = 30;
      const totalFrames = Math.ceil(totalDuration * fps);
      const dims = getAspectDimensions(aspect, "1080p");
      const ctx = canvas.getContext("2d");

      for (let f = 0; f <= totalFrames; f++) {
        const t = f / fps;
        if (ctx) {
          renderMotionFrame(ctx, project, t, dims.w, dims.h, null, null);
        }
        if (f % 6 === 0) {
          setExportProgress(Math.min(99, Math.round((f / totalFrames) * 100)));
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      recorder.stop();
      await done;
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(title || "mahiti-video").replace(/\s+/g, "-")}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const fmt = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-[#0c0e13] text-white flex flex-col">
      {voiceUrl && (
        <audio
          ref={audioRef}
          src={voiceUrl}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (isFinite(d) && d > 1) setVoiceDuration(d);
          }}
        />
      )}

      {/* Minimal Top Bar */}
      <header className="h-14 border-b border-white/10 bg-[#12141b] px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F26513] to-[#FF9F1C] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-sm tracking-tight">
            Mahiti<span className="text-[#F26513]">Motion</span>
          </span>
        </div>

        <button
          onClick={async () => {
            await fetch("/api/auth/logout", { method: "POST" });
            window.location.href = "/login";
          }}
          className="px-3 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 border border-white/10 text-xs font-bold flex items-center gap-1.5"
        >
          <Lock className="w-3.5 h-3.5" /> Logout
        </button>
      </header>

      {/* Main Clean Centered Workspace */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 lg:p-8">
        {!generated ? (
          <div className="w-full max-w-xl rounded-3xl bg-[#13161e] border border-white/10 p-6 lg:p-8 shadow-2xl space-y-5">
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-extrabold">Voice → Motion Video</h1>
              <p className="text-xs text-gray-400">
                Voice upload ಮಾಡಿ — ಒಂದೇ click ನಲ್ಲಿ motion video ರೆಡಿ!
              </p>
            </div>

            {/* 1. Voice Upload */}
            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => handleVoiceUpload(e.target.files?.[0])}
            />
            <button
              onClick={() => fileRef.current?.click()}
              className={`w-full py-7 px-4 rounded-2xl border-2 border-dashed transition flex flex-col items-center gap-2 ${
                voiceUrl
                  ? "border-emerald-400/60 bg-emerald-500/10"
                  : "border-[#F26513]/50 bg-[#F26513]/5 hover:bg-[#F26513]/10"
              }`}
            >
              {voiceUrl ? (
                <>
                  <Mic className="w-8 h-8 text-emerald-400" />
                  <div className="text-sm font-extrabold text-emerald-300 truncate max-w-full">
                    {voiceName}
                  </div>
                  <div className="text-[11px] text-gray-300">
                    Duration: {fmt(voiceDuration)} • Click to change
                  </div>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-[#F26513]" />
                  <div className="text-sm font-extrabold text-white">
                    Upload Voice (MP3 / WAV / M4A)
                  </div>
                  <div className="text-[11px] text-gray-400">
                    ElevenLabs ಅಥವಾ ನಿಮ್ಮ voice audio
                  </div>
                </>
              )}
            </button>

            {/* 2. Optional Title & Script */}
            <div className="space-y-2.5">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Video Title (optional)"
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26513]"
              />
              <textarea
                rows={4}
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="ಕನ್ನಡ Script ಇಲ್ಲಿ paste ಮಾಡಿ (optional — ಪ್ರತಿ ವಾಕ್ಯಕ್ಕೆ automatic animated text scene ಬರುತ್ತದೆ)"
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F26513]"
              />
            </div>

            {/* 3. Aspect & Theme */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {(["16:9", "9:16"] as AspectMode[]).map((a) => (
                  <button
                    key={a}
                    onClick={() => setAspect(a)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      aspect === a
                        ? "bg-[#F26513] border-[#F26513] text-white"
                        : "bg-black/40 border-white/10 text-gray-400"
                    }`}
                  >
                    {a === "16:9" ? "YouTube 16:9" : "Reels 9:16"}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {QUICK_THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    title={t.label}
                    className={`w-6 h-6 rounded-full border-2 transition ${
                      theme === t.id ? "border-white scale-110" : "border-transparent opacity-70"
                    }`}
                    style={{ backgroundColor: t.color }}
                  />
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              disabled={!voiceUrl}
              onClick={handleGenerate}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#F26513] to-[#FF9F1C] hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25"
            >
              <Sparkles className="w-4 h-4" />
              Generate Motion Video
            </button>
          </div>
        ) : (
          <div className="w-full max-w-4xl space-y-4">
            {/* Live Preview */}
            <div className="flex items-center justify-center">
              <div
                className={`relative rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl ${
                  aspect === "16:9" ? "w-full aspect-[16/9]" : "h-[65vh] aspect-[9/16]"
                }`}
              >
                <canvas ref={canvasRef} className="w-full h-full block" />
              </div>
            </div>

            {/* Clean Controls */}
            <div className="rounded-2xl bg-[#13161e] border border-white/10 p-3 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  setCurrentTime(0);
                  timeRef.current = 0;
                  if (audioRef.current) audioRef.current.currentTime = 0;
                  setIsPlaying(true);
                }}
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 flex items-center justify-center"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="px-4 h-9 rounded-xl bg-[#F26513] hover:bg-[#d9580e] text-white text-xs font-extrabold flex items-center gap-1.5"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? "Pause" : "Play"}
              </button>
              <span className="font-mono text-xs text-gray-300">
                {fmt(currentTime)} / {fmt(totalDuration)}
              </span>
              <input
                type="range"
                min={0}
                max={totalDuration}
                step={0.1}
                value={Math.min(currentTime, totalDuration)}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  timeRef.current = v;
                  setCurrentTime(v);
                  if (audioRef.current) audioRef.current.currentTime = v;
                }}
                className="flex-1 min-w-[120px] accent-[#F26513]"
              />
              <button
                onClick={() => {
                  setIsPlaying(false);
                  setGenerated(false);
                }}
                className="px-3 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-bold"
              >
                ← New Voice
              </button>
              <button
                disabled={isExporting}
                onClick={handleExport}
                className="px-4 h-9 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-black text-xs font-extrabold flex items-center gap-1.5"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    {exportProgress}%
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    Download Video
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
