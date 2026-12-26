export type VFXEffectId =
  | "vignette"
  | "lightLeak"
  | "lensFlare"
  | "letterbox"
  | "cyberHud"
  | "speedLines"
  | "bokeh"
  | "beatGlow"
  | "rain"
  | "goldSparks"
  | "scanlines"
  | "rgbSideGlow"
  | "sunburst"
  | "filmGrain";

export const VFX_LIBRARY: { id: VFXEffectId; label: string; emoji: string; desc: string }[] = [
  { id: "vignette", label: "Cinema Vignette", emoji: "🎬", desc: "Dramatic studio edge framing" },
  { id: "lensFlare", label: "Lens Flare", emoji: "🌟", desc: "Anamorphic sweeping flare" },
  { id: "lightLeak", label: "Golden Light Leak", emoji: "☀️", desc: "Warm luxury glow sweep" },
  { id: "bokeh", label: "Soft Bokeh Orbs", emoji: "✨", desc: "Floating cinematic light orbs" },
  { id: "cyberHud", label: "Broadcast HUD", emoji: "📡", desc: "Pro TV corner brackets & REC" },
  { id: "beatGlow", label: "Beat Edge Pulse", emoji: "⚡", desc: "Rhythmic neon border pulse" },
  { id: "speedLines", label: "Viral Speed Lines", emoji: "💨", desc: "High-energy action burst" },
  { id: "letterbox", label: "Movie Bars", emoji: "🎞️", desc: "2.35:1 blockbuster framing" },
  { id: "goldSparks", label: "Golden Sparks", emoji: "🎆", desc: "Falling luxury gold sparks" },
  { id: "rain", label: "Cinema Rain", emoji: "🌧️", desc: "Emotional rain streaks" },
  { id: "sunburst", label: "Prism Sunburst", emoji: "🔆", desc: "Rotating studio light rays" },
  { id: "rgbSideGlow", label: "Cyber Side Glow", emoji: "🌈", desc: "Dual cyan/pink side aura" },
  { id: "scanlines", label: "TV Scanlines", emoji: "📺", desc: "Pro broadcast CRT lines" },
  { id: "filmGrain", label: "Cinema Grain", emoji: "📽️", desc: "Subtle 35mm movie texture" },
];

export function drawPremiumVFX(
  ctx: CanvasRenderingContext2D,
  effects: VFXEffectId[],
  time: number,
  width: number,
  height: number,
  accentColor: string
) {
  if (!effects || effects.length === 0) return;
  const uiScale = Math.min(width, height) / 1080;

  for (const fx of effects) {
    ctx.save();
    switch (fx) {
      case "vignette": {
        const grad = ctx.createRadialGradient(
          width / 2,
          height / 2,
          Math.min(width, height) * 0.28,
          width / 2,
          height / 2,
          Math.max(width, height) * 0.72
        );
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, "rgba(0,0,0,0.68)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
        break;
      }

      case "lensFlare": {
        const cx = width * (0.5 + Math.sin(time * 0.55) * 0.32);
        const cy = height * (0.28 + Math.cos(time * 0.35) * 0.08);
        ctx.globalCompositeOperation = "screen";

        const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 260 * uiScale);
        core.addColorStop(0, "rgba(255,255,255,0.72)");
        core.addColorStop(0.25, "rgba(0,212,255,0.42)");
        core.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = core;
        ctx.fillRect(0, 0, width, height);

        const streak = ctx.createLinearGradient(0, cy, width, cy);
        streak.addColorStop(0, "rgba(0,212,255,0)");
        streak.addColorStop(0.5, "rgba(180,245,255,0.58)");
        streak.addColorStop(1, "rgba(0,212,255,0)");
        ctx.fillStyle = streak;
        ctx.fillRect(0, cy - 4 * uiScale, width, 8 * uiScale);
        break;
      }

      case "lightLeak": {
        ctx.globalCompositeOperation = "screen";
        const x1 = width * (0.15 + Math.sin(time * 0.4) * 0.25);
        const y1 = height * (0.2 + Math.cos(time * 0.32) * 0.15);
        const g1 = ctx.createRadialGradient(x1, y1, 10, x1, y1, width * 0.65);
        g1.addColorStop(0, "rgba(255, 196, 77, 0.38)");
        g1.addColorStop(0.45, "rgba(255, 92, 51, 0.18)");
        g1.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, width, height);
        break;
      }

      case "bokeh": {
        ctx.globalCompositeOperation = "screen";
        const orbs = 12;
        for (let i = 0; i < orbs; i++) {
          const seed = i * 97.3;
          const x = (Math.sin(seed + time * 0.18) * 0.5 + 0.5) * width;
          const y = height - ((time * (28 + (i % 4) * 12) + seed * 15) % (height + 240)) + 120;
          const r = (24 + (i % 5) * 18) * uiScale;
          const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
          const col = i % 2 === 0 ? "rgba(0,212,255,0.22)" : "rgba(255,209,102,0.22)";
          grad.addColorStop(0, col);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case "cyberHud": {
        const m = 34 * uiScale;
        const len = 58 * uiScale;
        ctx.strokeStyle = accentColor || "#00d4ff";
        ctx.lineWidth = 4 * uiScale;
        ctx.globalAlpha = 0.72;

        const corners = [
          [m, m, 1, 1],
          [width - m, m, -1, 1],
          [m, height - m, 1, -1],
          [width - m, height - m, -1, -1],
        ];
        for (const [cx, cy, dx, dy] of corners) {
          ctx.beginPath();
          ctx.moveTo(cx, cy + dy * len);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx + dx * len, cy);
          ctx.stroke();
        }

        if (Math.floor(time * 2) % 2 === 0) {
          ctx.fillStyle = "#ff1f4b";
          ctx.beginPath();
          ctx.arc(width - 125 * uiScale, m + 22 * uiScale, 8 * uiScale, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.font = `700 ${20 * uiScale}px 'Space Grotesk', monospace`;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText("4K • REC", width - m - 14 * uiScale, m + 23 * uiScale);
        break;
      }

      case "beatGlow": {
        const pulse = 0.25 + Math.abs(Math.sin(time * 4.2)) * 0.45;
        ctx.strokeStyle = accentColor || "#00d4ff";
        ctx.lineWidth = 22 * uiScale;
        ctx.globalAlpha = pulse;
        ctx.shadowColor = accentColor || "#00d4ff";
        ctx.shadowBlur = 45 * uiScale;
        ctx.strokeRect(10 * uiScale, 10 * uiScale, width - 20 * uiScale, height - 20 * uiScale);
        break;
      }

      case "speedLines": {
        const cx = width / 2;
        const cy = height / 2;
        const maxR = Math.hypot(width, height) * 0.58;
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 3 * uiScale;
        const lines = 28;
        for (let i = 0; i < lines; i++) {
          const angle = (i / lines) * Math.PI * 2 + Math.sin(time * 6 + i) * 0.04;
          const rStart = maxR * (0.58 + Math.sin(time * 12 + i * 2.1) * 0.08);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * rStart, cy + Math.sin(angle) * rStart);
          ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
          ctx.stroke();
        }
        break;
      }

      case "letterbox": {
        const barH = height * 0.085;
        ctx.fillStyle = "rgba(0,0,0,0.92)";
        ctx.fillRect(0, 0, width, barH);
        ctx.fillRect(0, height - barH, width, barH);
        break;
      }

      case "goldSparks": {
        ctx.globalCompositeOperation = "screen";
        const count = 42;
        for (let i = 0; i < count; i++) {
          const s = i * 41.7;
          const x = ((s * 23 + Math.sin(time * 1.4 + i) * 60) % width + width) % width;
          const y = ((time * (120 + (i % 5) * 40) + s * 37) % (height + 80)) - 40;
          const r = (3 + (i % 4) * 2.2) * uiScale;
          ctx.fillStyle = i % 3 === 0 ? "#ffffff" : "#ffd166";
          ctx.globalAlpha = 0.55 + Math.sin(time * 8 + i) * 0.35;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case "rain": {
        ctx.strokeStyle = "rgba(180,225,255,0.34)";
        ctx.lineWidth = 2 * uiScale;
        const drops = 65;
        for (let i = 0; i < drops; i++) {
          const s = i * 53.1;
          const x = ((s * 31) % width + width) % width;
          const y = ((time * (950 + (i % 4) * 180) + s * 29) % (height + 100)) - 60;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 10 * uiScale, y + 48 * uiScale);
          ctx.stroke();
        }
        break;
      }

      case "sunburst": {
        ctx.globalCompositeOperation = "screen";
        ctx.translate(width / 2, height * 0.38);
        ctx.rotate(time * 0.14);
        const rays = 14;
        for (let i = 0; i < rays; i++) {
          ctx.rotate((Math.PI * 2) / rays);
          const g = ctx.createLinearGradient(0, 0, 0, -Math.max(width, height) * 0.8);
          g.addColorStop(0, "rgba(0,212,255,0.16)");
          g.addColorStop(1, "rgba(0,212,255,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-25 * uiScale, 0);
          ctx.lineTo(-140 * uiScale, -Math.max(width, height) * 0.8);
          ctx.lineTo(140 * uiScale, -Math.max(width, height) * 0.8);
          ctx.lineTo(25 * uiScale, 0);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }

      case "rgbSideGlow": {
        ctx.globalCompositeOperation = "screen";
        const gL = ctx.createLinearGradient(0, 0, width * 0.28, 0);
        gL.addColorStop(0, "rgba(0, 229, 255, 0.32)");
        gL.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gL;
        ctx.fillRect(0, 0, width * 0.28, height);

        const gR = ctx.createLinearGradient(width, 0, width * 0.72, 0);
        gR.addColorStop(0, "rgba(255, 45, 130, 0.32)");
        gR.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gR;
        ctx.fillRect(width * 0.72, 0, width * 0.28, height);
        break;
      }

      case "scanlines": {
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        const step = Math.max(4, Math.round(6 * uiScale));
        for (let y = 0; y < height; y += step) {
          ctx.fillRect(0, y, width, 2);
        }
        break;
      }

      case "filmGrain": {
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        const specks = 160;
        for (let i = 0; i < specks; i++) {
          const x = Math.random() * width;
          const y = Math.random() * height;
          ctx.fillRect(x, y, 2 * uiScale, 2 * uiScale);
        }
        break;
      }
    }
    ctx.restore();
  }
}
