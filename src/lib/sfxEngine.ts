export type SFXType = "none" | "whoosh" | "pop" | "tick" | "chime" | "impact" | "typeClick";

export const SFX_OPTIONS: { id: SFXType; label: string; emoji: string }[] = [
  { id: "none", label: "Silent (No SFX)", emoji: "🔇" },
  { id: "whoosh", label: "Cinema Whoosh", emoji: "💨" },
  { id: "pop", label: "Pop Up", emoji: "🫧" },
  { id: "tick", label: "Tick-Tick Counter", emoji: "⏱️" },
  { id: "chime", label: "News Chime", emoji: "🔔" },
  { id: "impact", label: "Bass Impact", emoji: "💥" },
  { id: "typeClick", label: "Typewriter Click", emoji: "⌨️" },
];

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    sharedCtx = new AudioCtor();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playSFX(
  type: SFXType,
  volume = 0.65,
  targetCtx?: AudioContext | null,
  destination?: AudioNode | null,
  startOffset = 0
) {
  if (!type || type === "none") return;
  const ctx = targetCtx || getCtx();
  if (!ctx) return;
  const dest = destination || ctx.destination;
  const t0 = ctx.currentTime + startOffset;
  const vol = Math.max(0.01, Math.min(1, volume));

  switch (type) {
    case "whoosh": {
      // Filtered noise sweep for smooth slide transition
      const dur = 0.42;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(220, t0);
      filter.frequency.exponentialRampToValueAtTime(2400, t0 + dur * 0.45);
      filter.frequency.exponentialRampToValueAtTime(300, t0 + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(vol * 0.48, t0 + dur * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(t0);
      src.stop(t0 + dur);
      break;
    }

    case "pop": {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, t0);
      osc.frequency.exponentialRampToValueAtTime(760, t0 + 0.08);
      osc.frequency.exponentialRampToValueAtTime(380, t0 + 0.14);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(vol * 0.5, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.17);
      break;
    }

    case "tick": {
      // Crisp tick-tick burst (6 subtle counter ticks)
      for (let i = 0; i < 6; i++) {
        const ti = t0 + i * 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1100 + i * 60, ti);
        gain.gain.setValueAtTime(vol * 0.25, ti);
        gain.gain.exponentialRampToValueAtTime(0.001, ti + 0.032);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(ti);
        osc.stop(ti + 0.038);
      }
      break;
    }

    case "chime": {
      // Clean broadcast two-note chime
      [587.33, 880].forEach((freq, i) => {
        const ti = t0 + i * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ti);
        gain.gain.setValueAtTime(0.001, ti);
        gain.gain.exponentialRampToValueAtTime(vol * 0.34, ti + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ti + 0.55);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(ti);
        osc.stop(ti + 0.58);
      });
      break;
    }

    case "impact": {
      // Deep documentary bass boom
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(150, t0);
      osc.frequency.exponentialRampToValueAtTime(38, t0 + 0.55);
      gain.gain.setValueAtTime(vol * 0.72, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.65);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.68);
      break;
    }

    case "typeClick": {
      for (let i = 0; i < 8; i++) {
        const ti = t0 + i * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(920 + (i % 3) * 140, ti);
        gain.gain.setValueAtTime(vol * 0.14, ti);
        gain.gain.exponentialRampToValueAtTime(0.001, ti + 0.022);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(ti);
        osc.stop(ti + 0.028);
      }
      break;
    }
  }
}
