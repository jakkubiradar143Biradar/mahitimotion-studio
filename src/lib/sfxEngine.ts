export type SFXType =
  | "none"
  | "whoosh"
  | "swooshFast"
  | "pop"
  | "chime"
  | "impact"
  | "riser"
  | "paperFlip"
  | "markerSwipe"
  | "cameraShutter"
  | "stampThud"
  | "typeClick"
  | "tick"
  | "ding";

export const SFX_OPTIONS: { id: SFXType; label: string; emoji: string }[] = [
  { id: "none", label: "Silent (No SFX)", emoji: "🔇" },
  { id: "whoosh", label: "Cinematic Whoosh", emoji: "💨" },
  { id: "swooshFast", label: "Fast Air Swoosh", emoji: "⚡" },
  { id: "pop", label: "Clean Soft Pop", emoji: "🫧" },
  { id: "impact", label: "Documentary Sub Hit", emoji: "💥" },
  { id: "chime", label: "News Broadcast Chime", emoji: "🔔" },
  { id: "riser", label: "Mystery Riser", emoji: "📈" },
  { id: "paperFlip", label: "Paper / Page Flip", emoji: "📄" },
  { id: "markerSwipe", label: "Marker Highlight", emoji: "🖍️" },
  { id: "cameraShutter", label: "Camera Shutter", emoji: "📸" },
  { id: "stampThud", label: "Stamp / Seal Thud", emoji: "🛡️" },
  { id: "typeClick", label: "Mechanical Typing", emoji: "⌨️" },
  { id: "tick", label: "Clock / Counter Tick", emoji: "⏱️" },
  { id: "ding", label: "Crystal Reveal Ding", emoji: "✨" },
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

/** Pre-warm pink-ish noise buffer (smoother & warmer than harsh white noise) */
function createWarmNoise(ctx: AudioContext, dur: number, pinkness = 0.72): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * pinkness + white * (1 - pinkness);
    data[i] = Math.max(-1, Math.min(1, last * 2.4));
  }
  return buf;
}

function makeMaster(ctx: AudioContext, dest: AudioNode, volume: number): GainNode {
  const g = ctx.createGain();
  g.gain.value = Math.max(0.001, Math.min(1.5, volume));
  g.connect(dest);
  return g;
}

export function playSFX(
  type: SFXType,
  volume = 0.7,
  targetCtx?: AudioContext | null,
  destination?: AudioNode | null,
  startOffset = 0
) {
  if (!type || type === "none") return;
  const vol = Math.max(0, Math.min(1, volume));
  if (vol <= 0.005) return;

  const ctx = targetCtx || getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended" && !targetCtx) {
    ctx.resume().catch(() => {});
  }
  const dest = destination || ctx.destination;
  const t0 = Math.max(ctx.currentTime, ctx.currentTime + startOffset);
  const master = makeMaster(ctx, dest, vol);

  switch (type) {
    case "whoosh": {
      // Layered cinematic air whoosh + deep sub body
      const dur = 0.56;
      const src = ctx.createBufferSource();
      src.buffer = createWarmNoise(ctx, dur, 0.78);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 1.4;
      bp.frequency.setValueAtTime(160, t0);
      bp.frequency.exponentialRampToValueAtTime(1900, t0 + dur * 0.42);
      bp.frequency.exponentialRampToValueAtTime(220, t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.75, t0 + dur * 0.36);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      src.start(t0);
      src.stop(t0 + dur);

      // Subtle low sub swell
      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(95, t0);
      sub.frequency.exponentialRampToValueAtTime(46, t0 + dur * 0.9);
      sg.gain.setValueAtTime(0.001, t0);
      sg.gain.exponentialRampToValueAtTime(0.32, t0 + dur * 0.32);
      sg.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      sub.connect(sg);
      sg.connect(master);
      sub.start(t0);
      sub.stop(t0 + dur + 0.02);
      break;
    }

    case "swooshFast": {
      const dur = 0.24;
      const src = ctx.createBufferSource();
      src.buffer = createWarmNoise(ctx, dur, 0.55);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 1.8;
      bp.frequency.setValueAtTime(520, t0);
      bp.frequency.exponentialRampToValueAtTime(3400, t0 + dur * 0.38);
      bp.frequency.exponentialRampToValueAtTime(480, t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.68, t0 + dur * 0.26);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      src.start(t0);
      src.stop(t0 + dur);
      break;
    }

    case "pop": {
      // Warm soft UI bubble pop (layered sine + soft click transient)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, t0);
      osc.frequency.exponentialRampToValueAtTime(640, t0 + 0.055);
      osc.frequency.exponentialRampToValueAtTime(360, t0 + 0.12);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.65, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.15);

      const h = ctx.createOscillator();
      const hg = ctx.createGain();
      h.type = "triangle";
      h.frequency.setValueAtTime(1180, t0);
      h.frequency.exponentialRampToValueAtTime(720, t0 + 0.045);
      hg.gain.setValueAtTime(0.18, t0);
      hg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
      h.connect(hg);
      hg.connect(master);
      h.start(t0);
      h.stop(t0 + 0.055);
      break;
    }

    case "impact": {
      // Cinema documentary boom: deep sub drop + punchy transient noise burst
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(165, t0);
      osc.frequency.exponentialRampToValueAtTime(36, t0 + 0.72);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.92, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.92);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.96);

      // Punchy chest-hit noise thud
      const ns = ctx.createBufferSource();
      ns.buffer = createWarmNoise(ctx, 0.28, 0.88);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(420, t0);
      lp.frequency.exponentialRampToValueAtTime(90, t0 + 0.24);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.65, t0);
      ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
      ns.connect(lp);
      lp.connect(ng);
      ng.connect(master);
      ns.start(t0);
      ns.stop(t0 + 0.3);
      break;
    }

    case "chime": {
      // Rich broadcast chord (D5 - A5 - D6) with soft harmonic shimmer
      [587.33, 880, 1174.66].forEach((freq, i) => {
        const ti = t0 + i * 0.095;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 2 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, ti);
        g.gain.setValueAtTime(0.001, ti);
        g.gain.exponentialRampToValueAtTime(i === 2 ? 0.16 : 0.32, ti + 0.018);
        g.gain.exponentialRampToValueAtTime(0.001, ti + 0.72);
        osc.connect(g);
        g.connect(master);
        osc.start(ti);
        osc.stop(ti + 0.76);
      });
      break;
    }

    case "riser": {
      // Suspenseful documentary tension swell
      const dur = 1.15;
      const src = ctx.createBufferSource();
      src.buffer = createWarmNoise(ctx, dur, 0.7);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 3.2;
      bp.frequency.setValueAtTime(180, t0);
      bp.frequency.exponentialRampToValueAtTime(2800, t0 + dur * 0.94);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.55, t0 + dur * 0.9);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      src.start(t0);
      src.stop(t0 + dur);

      const tone = ctx.createOscillator();
      const tg = ctx.createGain();
      tone.type = "triangle";
      tone.frequency.setValueAtTime(110, t0);
      tone.frequency.exponentialRampToValueAtTime(330, t0 + dur * 0.92);
      tg.gain.setValueAtTime(0.001, t0);
      tg.gain.exponentialRampToValueAtTime(0.22, t0 + dur * 0.88);
      tg.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      tone.connect(tg);
      tg.connect(master);
      tone.start(t0);
      tone.stop(t0 + dur + 0.02);
      break;
    }

    case "paperFlip": {
      // Crisp realistic page turn rustle
      const dur = 0.28;
      const src = ctx.createBufferSource();
      src.buffer = createWarmNoise(ctx, dur, 0.35);
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.Q.value = 1.1;
      hp.frequency.setValueAtTime(1600, t0);
      hp.frequency.exponentialRampToValueAtTime(4200, t0 + dur * 0.55);
      hp.frequency.exponentialRampToValueAtTime(1800, t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.45, t0 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.14);
      g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(hp);
      hp.connect(g);
      g.connect(master);
      src.start(t0);
      src.stop(t0 + dur);
      break;
    }

    case "markerSwipe": {
      // Soft felt-tip highlighter stroke across paper
      const dur = 0.36;
      const src = ctx.createBufferSource();
      src.buffer = createWarmNoise(ctx, dur, 0.48);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 2.6;
      bp.frequency.setValueAtTime(2200, t0);
      bp.frequency.linearRampToValueAtTime(2900, t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.38, t0 + 0.04);
      g.gain.setValueAtTime(0.32, t0 + dur * 0.78);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      src.start(t0);
      src.stop(t0 + dur);
      break;
    }

    case "cameraShutter": {
      // Crisp dual mechanical shutter click
      [0, 0.075].forEach((delay, idx) => {
        const ti = t0 + delay;
        const src = ctx.createBufferSource();
        src.buffer = createWarmNoise(ctx, 0.05, 0.2);
        const bp = ctx.createBiquadFilter();
        bp.type = "highpass";
        bp.frequency.value = idx === 0 ? 1800 : 1200;
        const g = ctx.createGain();
        g.gain.setValueAtTime(idx === 0 ? 0.6 : 0.42, ti);
        g.gain.exponentialRampToValueAtTime(0.001, ti + 0.045);
        src.connect(bp);
        bp.connect(g);
        g.connect(master);
        src.start(ti);
        src.stop(ti + 0.05);
      });
      break;
    }

    case "stampThud": {
      // Heavy official seal / stamp thud + snap
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, t0);
      osc.frequency.exponentialRampToValueAtTime(52, t0 + 0.16);
      g.gain.setValueAtTime(0.85, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.24);

      const ns = ctx.createBufferSource();
      ns.buffer = createWarmNoise(ctx, 0.09, 0.4);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1100;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.42, t0);
      ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
      ns.connect(bp);
      bp.connect(ng);
      ng.connect(master);
      ns.start(t0);
      ns.stop(t0 + 0.09);
      break;
    }

    case "typeClick": {
      // Realistic damped mechanical typewriter/keyboard burst (7 soft clicks)
      for (let i = 0; i < 7; i++) {
        const ti = t0 + i * 0.075;
        const ns = ctx.createBufferSource();
        ns.buffer = createWarmNoise(ctx, 0.025, 0.25);
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.Q.value = 3.0;
        bp.frequency.value = 1750 + (i % 3) * 280;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.44, ti);
        g.gain.exponentialRampToValueAtTime(0.001, ti + 0.022);
        ns.connect(bp);
        bp.connect(g);
        g.connect(master);
        ns.start(ti);
        ns.stop(ti + 0.026);
      }
      break;
    }

    case "tick": {
      // Crisp metallic clock/counter ticks (6 ticks)
      for (let i = 0; i < 6; i++) {
        const ti = t0 + i * 0.1;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(i % 2 === 0 ? 1520 : 1240, ti);
        g.gain.setValueAtTime(0.32, ti);
        g.gain.exponentialRampToValueAtTime(0.001, ti + 0.028);
        osc.connect(g);
        g.connect(master);
        osc.start(ti);
        osc.stop(ti + 0.032);
      }
      break;
    }

    case "ding": {
      // Clean crystal reveal bell (E6 harmonic)
      [1318.5, 2637].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(i === 0 ? 0.36 : 0.12, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + (i === 0 ? 0.68 : 0.34));
        osc.connect(g);
        g.connect(master);
        osc.start(t0);
        osc.stop(t0 + 0.72);
      });
      break;
    }
  }
}
