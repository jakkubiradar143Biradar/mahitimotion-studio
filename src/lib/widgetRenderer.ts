import { FreeTextAnim, SlideWidget } from "@/types/motion";
import { renderHuman3DCanvas } from "@/lib/human3dEngine";
import { drawDocWidget3d } from "@/lib/docWidgets3d";

const widgetImgCache = new Map<string, HTMLImageElement>();
function getWidgetImg(url: string): HTMLImageElement | null {
  if (typeof window === "undefined" || !url) return null;
  let img = widgetImgCache.get(url);
  if (!img) {
    img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    widgetImgCache.set(url, img);
  }
  return img;
}

const widgetVideoCache = new Map<string, HTMLVideoElement>();
export function getWidgetVideo(url: string): HTMLVideoElement | null {
  if (typeof window === "undefined" || !url) return null;
  let vid = widgetVideoCache.get(url);
  if (!vid) {
    vid = document.createElement("video");
    vid.crossOrigin = "anonymous";
    vid.src = url;
    vid.loop = true;
    vid.playsInline = true;
    vid.muted = true;
    vid.preload = "auto";
    widgetVideoCache.set(url, vid);
  }
  return vid;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function getWidgetRect(w: SlideWidget, canvasW: number, canvasH: number) {
  const rw = Math.max(0.08, Math.min(2.0, w.width)) * canvasW;
  const rh = Math.max(0.06, Math.min(2.0, w.height)) * canvasH;
  const rx = w.x * canvasW - rw / 2;
  const ry = w.y * canvasH - rh / 2;
  return { x: rx, y: ry, w: rw, h: rh };
}

function getAnimTransform(
  anim: FreeTextAnim,
  p: number,
  s: number
): { alpha: number; dx: number; dy: number; scale: number } {
  const e = easeOutCubic(p);
  switch (anim) {
    case "slideUp":
      return { alpha: e, dx: 0, dy: (1 - e) * 60 * s, scale: 1 };
    case "slideLeft":
      return { alpha: e, dx: (1 - e) * 70 * s, dy: 0, scale: 1 };
    case "slideRight":
      return { alpha: e, dx: -(1 - e) * 70 * s, dy: 0, scale: 1 };
    case "pop":
      return { alpha: clamp01(p * 2.2), dx: 0, dy: 0, scale: 0.72 + easeOutBack(p) * 0.28 };
    case "bounce":
      return { alpha: clamp01(p * 2), dx: 0, dy: -(1 - easeOutBack(p)) * 45 * s, scale: 1 };
    case "zoomIn":
      return { alpha: e, dx: 0, dy: 0, scale: 0.8 + e * 0.2 };
    case "blurFade":
    case "typewriter":
      return { alpha: e, dx: 0, dy: (1 - e) * 18 * s, scale: 0.96 + e * 0.04 };
    case "none":
    default:
      return { alpha: 1, dx: 0, dy: 0, scale: 1 };
  }
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((l, i) => ctx.fillText(l, x, startY + i * lineHeight, maxWidth));
}

export function drawSlideWidgets(
  ctx: CanvasRenderingContext2D,
  widgets: SlideWidget[] | undefined,
  localTime: number,
  canvasW: number,
  canvasH: number,
  s: number,
  font: string
) {
  if (!widgets || widgets.length === 0) return;

  for (const w of widgets) {
    if (localTime < w.startTime || localTime > w.endTime) continue;

    const elapsed = localTime - w.startTime;
    const delay = Math.max(0, w.animDelay ?? 0);
    // Widget stays visible immediately; reaction/animation starts after delay!
    const activeElapsed = Math.max(0, elapsed - delay);
    const speedDur = Math.max(0.15, w.animSpeed ?? 0.45);
    const dur = Math.max(0.2, w.endTime - w.startTime);
    const enterP = elapsed < delay ? 1 : clamp01(activeElapsed / speedDur);
    const animIn = elapsed < delay ? { alpha: 1, dx: 0, dy: 0, scale: 1 } : getAnimTransform(w.anim, enterP, s);
    const remaining = w.endTime - localTime;
    const exitAnimType = w.animOut && w.animOut !== "none" ? w.animOut : null;
    const exitP = exitAnimType && remaining < speedDur ? clamp01(remaining / speedDur) : 1;
    const animOut = exitAnimType ? getAnimTransform(exitAnimType, exitP, s) : { alpha: 1, dx: 0, dy: 0, scale: 1 };
    const anim = {
      alpha: animIn.alpha * animOut.alpha,
      dx: animIn.dx + animOut.dx,
      dy: animIn.dy + animOut.dy,
      scale: animIn.scale * animOut.scale,
    };
    const rect = getWidgetRect(w, canvasW, canvasH);
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const fs = w.fontSize ?? 1;
    const unit = Math.min(rect.w, rect.h);

    // Universal Layer Motion (Stable / Floating / Zoom / Move / Cinematic) for ALL widgets
    let mDx = 0;
    let mDy = 0;
    let mScale = 1;
    let mRot = 0;
    const mDelay = Math.max(0, w.motionDelay ?? 0);
    const mDur = w.motionDuration && w.motionDuration > 0 ? w.motionDuration : Math.max(0.5, dur - mDelay);
    const mSpd = Math.max(0.2, w.motionSpeed ?? 1.0);
    const mAfterDelay = Math.max(0, elapsed - mDelay);
    const mActive = mAfterDelay <= mDur ? mAfterDelay : mDur;
    const mp = clamp01((mActive / mDur) * mSpd);
    const mt = mActive * mSpd;
    const zAmt = Math.max(0.05, Math.min(2.5, w.motionZoom ?? 0.25));

    if (w.type !== "imageLayer" && w.type !== "videoLayer") {
      const m = w.mediaMotion || "none";
      if (m === "float3d") {
        mDy = Math.sin(mt * 2.2) * unit * 0.032;
        mDx = Math.cos(mt * 1.4) * unit * 0.015;
        mRot = Math.sin(mt * 1.3) * 0.028;
      } else if (m === "zoomIn") {
        mScale = 1 + mp * zAmt;
      } else if (m === "zoomOut") {
        mScale = 1 + zAmt - mp * zAmt;
      } else if (m === "panLeft") {
        mDx = (0.5 - mp) * rect.w * 0.16;
      } else if (m === "panRight") {
        mDx = (mp - 0.5) * rect.w * 0.16;
      } else if (m === "rotateZoom") {
        mScale = 1 + Math.sin(mp * Math.PI) * zAmt;
        mRot = Math.sin(mt * 1.5) * 0.04;
        mDy = Math.sin(mt * 2.0) * unit * 0.018;
      }
    }

    // Custom Move From -> To (screen-relative %) + Start/End Zoom for ALL layers
    const hasMove = w.moveFromX || w.moveFromY || w.moveToX || w.moveToY;
    const zFrom = w.zoomFrom ?? 1;
    const zTo = w.zoomTo ?? 1;
    const hasZoom = Math.abs(zFrom - 1) > 0.001 || Math.abs(zTo - 1) > 0.001;
    if (hasMove || hasZoom) {
      // Smooth ease-in-out
      const ep = mp < 0.5 ? 2 * mp * mp : 1 - Math.pow(-2 * mp + 2, 2) / 2;
      if (hasMove) {
        const fx = (w.moveFromX ?? 0) * canvasW;
        const fy = (w.moveFromY ?? 0) * canvasH;
        const tx = (w.moveToX ?? 0) * canvasW;
        const ty = (w.moveToY ?? 0) * canvasH;
        mDx += fx + (tx - fx) * ep;
        mDy += fy + (ty - fy) * ep;
      }
      if (hasZoom) {
        mScale *= zFrom + (zTo - zFrom) * ep;
      }
    }

    ctx.save();
    ctx.globalAlpha = clamp01((w.opacity ?? 1) * anim.alpha);
    ctx.translate(cx + anim.dx + mDx, cy + anim.dy + mDy);
    if (w.rotation || mRot) {
      ctx.rotate(((w.rotation || 0) * Math.PI) / 180 + mRot);
    }
    ctx.scale(anim.scale * mScale, anim.scale * mScale);
    ctx.translate(-rect.w / 2, -rect.h / 2);

    const accent = w.accentColor || "#F26513";
    const bg = w.bgColor || "#111319";
    const fg = w.textColor || "#FFFFFF";
    const pad = Math.max(14 * s, unit * 0.09);
    const radius = Math.min(24 * s, unit * 0.14);

    if (w.type === "imageLayer" || w.type === "videoLayer") {
      roundRect(ctx, 0, 0, rect.w, rect.h, 12 * s);
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fill();
      if ((w.type === "imageLayer" || w.type === "videoLayer") && w.mediaUrl) {
        const vid = w.type === "videoLayer" ? getWidgetVideo(w.mediaUrl) : null;
        const img = w.type === "imageLayer" ? getWidgetImg(w.mediaUrl) : null;
        const ready = vid ? vid.readyState >= 2 && vid.videoWidth > 0 : Boolean(img && img.complete && img.naturalWidth > 0);
        if (ready) {
          const motion = w.mediaMotion || "none";
          const p = clamp01(activeElapsed / Math.max(0.5, dur));
          let zoom = 1;
          let ox = 0;
          let oy = 0;
          if (motion === "zoomIn") {
            zoom = 1 + 0.16 * p;
          } else if (motion === "zoomOut") {
            zoom = 1.16 - 0.16 * p;
          } else if (motion === "panLeft") {
            zoom = 1.14;
            ox = (0.5 - p) * rect.w * 0.12;
          } else if (motion === "panRight") {
            zoom = 1.14;
            ox = (p - 0.5) * rect.w * 0.12;
          } else if (motion === "float3d") {
            zoom = 1.08 + 0.03 * Math.sin(elapsed * 1.4);
            ox = Math.sin(elapsed * 1.1) * rect.w * 0.02;
            oy = Math.cos(elapsed * 0.9) * rect.h * 0.02;
          } else if (motion === "rotateZoom") {
            zoom = 1.06 + 0.12 * p;
            ox = Math.sin(p * Math.PI) * rect.w * 0.035;
          }
          ctx.save();
          roundRect(ctx, 0, 0, rect.w, rect.h, w.noBg ? 0 : 12 * s);
          ctx.clip();
          const dw = rect.w * zoom;
          const dh = rect.h * zoom;
          const srcEl = (vid || img) as CanvasImageSource;
          ctx.drawImage(srcEl, (rect.w - dw) / 2 + ox, (rect.h - dh) / 2 + oy, dw, dh);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `700 ${Math.max(12, rect.h * 0.12)}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`🎬 ${w.title || "Video Layer"}`, rect.w / 2, rect.h / 2, rect.w - 20);
      }
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 2 * s;
      ctx.stroke();
      ctx.restore();
      continue;
    }

    if (w.type === "compare3d") {
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, radius);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = `${accent}88`;
        ctx.lineWidth = 2.5 * s;
        ctx.stroke();
      }
      const items = w.items && w.items.length > 0 ? w.items : [
        { label: "2023", value: 35 },
        { label: "2024", value: 58 },
        { label: "2025", value: 78 },
        { label: "2026", value: 100 },
      ];
      const maxVal = Math.max(1, ...items.map((it) => it.value));
      const growP = easeOutCubic(clamp01(activeElapsed / Math.max(0.4, speedDur * 1.6)));

      const hasTitle = Boolean(w.title && w.title.trim());
      if (hasTitle) {
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = fg;
        ctx.font = `900 ${Math.max(14, rect.h * 0.095 * fs)}px ${font}`;
        ctx.fillText(w.title.trim(), pad, pad * 0.75, rect.w - pad * 2);
      }

      const gx = pad * 1.1;
      const gy = hasTitle ? rect.h * 0.25 : rect.h * 0.14;
      const gw = rect.w - pad * 2.2;
      const gh = hasTitle ? rect.h * 0.62 : rect.h * 0.72;
      const depth = Math.min(24 * s, gw * 0.045);
      const barGap = gw * 0.09;
      const barW = (gw - barGap * (items.length - 1) - depth) / items.length;
      const colors = [accent, "#22C55E", "#F5C518", "#EC4899"];

      items.forEach((it, idx) => {
        const bh = Math.max(8, (it.value / maxVal) * gh * 0.84 * growP);
        const bx = gx + idx * (barW + barGap);
        const by = gy + gh - bh;
        const c = colors[idx % colors.length];

        // 3D Right side face (darker)
        ctx.beginPath();
        ctx.moveTo(bx + barW, by);
        ctx.lineTo(bx + barW + depth, by - depth * 0.65);
        ctx.lineTo(bx + barW + depth, by + bh - depth * 0.65);
        ctx.lineTo(bx + barW, by + bh);
        ctx.closePath();
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fill();
        ctx.fillStyle = c + "99";
        ctx.fill();

        // 3D Top cap (bright highlight)
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + depth, by - depth * 0.65);
        ctx.lineTo(bx + barW + depth, by - depth * 0.65);
        ctx.lineTo(bx + barW, by);
        ctx.closePath();
        ctx.fillStyle = "#FFFFFF";
        ctx.globalAlpha = clamp01((w.opacity ?? 1) * anim.alpha * 0.92);
        ctx.fill();
        ctx.fillStyle = c;
        ctx.globalAlpha = clamp01((w.opacity ?? 1) * anim.alpha * 0.65);
        ctx.fill();
        ctx.globalAlpha = clamp01((w.opacity ?? 1) * anim.alpha);

        // Front face
        ctx.fillStyle = c;
        ctx.fillRect(bx, by, barW, bh);

        // Value label floating above 3D cap
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `900 ${Math.max(11, rect.h * 0.068 * fs)}px ${font}`;
        ctx.fillText(String(Math.round(it.value * growP)), bx + barW / 2 + depth * 0.35, by - depth * 0.72);

        // Axis label
        ctx.textBaseline = "top";
        ctx.fillStyle = "rgba(255,255,255,0.82)";
        ctx.font = `700 ${Math.max(10, rect.h * 0.06 * fs)}px ${font}`;
        ctx.fillText(it.label, bx + barW / 2, gy + gh + 6 * s);
      });

      ctx.restore();
      continue;
    }

    if (w.type === "newsTicker") {
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, 8 * s);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2 * s;
        ctx.stroke();
      }
      const badgeW = Math.min(rect.w * 0.18, 120 * s);
      if (!w.noBg) {
        roundRect(ctx, 0, 0, badgeW, rect.h, 8 * s);
        ctx.fillStyle = accent;
        ctx.fill();
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `900 ${Math.max(11, rect.h * 0.34 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(w.subtitle || "LIVE", badgeW / 2, rect.h / 2);

      ctx.save();
      ctx.beginPath();
      ctx.rect(badgeW + 10 * s, 0, rect.w - badgeW - 14 * s, rect.h);
      ctx.clip();
      ctx.font = `700 ${Math.max(12, rect.h * 0.36 * fs)}px ${font}`;
      ctx.textAlign = "left";
      ctx.fillStyle = fg;
      const msg = `${w.title}   •   ${w.title}`;
      const scrollX = badgeW + 24 * s - ((elapsed * 140 * s) % Math.max(200, ctx.measureText(w.title).width + 80 * s));
      ctx.fillText(msg, scrollX, rect.h / 2);
      ctx.restore();
      ctx.restore();
      continue;
    }

    if (w.type === "subscribeBar") {
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, rect.h / 2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.lineWidth = 2 * s;
        ctx.stroke();
      }
      ctx.fillStyle = fg;
      ctx.font = `800 ${Math.max(13, rect.h * 0.34 * fs)}px ${font}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(w.title, rect.h * 0.38, rect.h / 2, rect.w * 0.5);

      const bw = rect.w * 0.38;
      const bh = rect.h * 0.66;
      const bx = rect.w - bw - rect.h * 0.17;
      const by = (rect.h - bh) / 2;
      const pulse = 1 + Math.sin(elapsed * 6) * 0.04;
      ctx.save();
      ctx.translate(bx + bw / 2, by + bh / 2);
      ctx.scale(pulse, pulse);
      roundRect(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `900 ${Math.max(11, bh * 0.42 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.fillText(w.subtitle || "SUBSCRIBE", 0, 1 * s, bw - 12 * s);
      ctx.restore();
      ctx.restore();
      continue;
    }

    if (w.type === "pulseRing") {
      const pct = Math.max(0, Math.min(100, w.percent ?? 85));
      const pAnim = pct * easeOutCubic(clamp01(elapsed / 1.3));
      const r = Math.min(rect.w, rect.h) * 0.36;
      const rcx = rect.w / 2;
      const rcy = rect.h * 0.46;
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, radius);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = `${accent}66`;
        ctx.lineWidth = 2 * s;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(rcx, rcy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = Math.max(8, r * 0.22);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(rcx, rcy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pAnim) / 100);
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(8, r * 0.22);
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.fillStyle = fg;
      ctx.font = `900 ${Math.max(14, r * 0.65 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${Math.round(pAnim)}%`, rcx, rcy);
      if (w.title) {
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.font = `700 ${Math.max(11, rect.h * 0.1 * fs)}px ${font}`;
        ctx.fillText(w.title, rcx, rect.h * 0.88);
      }
      ctx.restore();
      continue;
    }

    if (w.type === "lowerThird") {
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, 10 * s);
        ctx.fillStyle = bg;
        ctx.fill();
      }
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, Math.max(6 * s, rect.w * 0.02), rect.h);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fg;
      ctx.font = `900 ${Math.max(14, rect.h * 0.34 * fs)}px ${font}`;
      ctx.fillText(w.title, 20 * s, rect.h * 0.36, rect.w - 30 * s);
      if (w.subtitle) {
        ctx.fillStyle = accent;
        ctx.font = `700 ${Math.max(11, rect.h * 0.22 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, 20 * s, rect.h * 0.72, rect.w - 30 * s);
      }
      ctx.restore();
      continue;
    }

    if (w.type === "subtitle") {
      const style = w.badgeText || "cinema";
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, Math.min(18 * s, rect.h * 0.35));
        ctx.fillStyle =
          style === "glass"
            ? "rgba(255,255,255,0.92)"
            : style === "neon"
            ? "rgba(6,18,36,0.92)"
            : "rgba(10,12,18,0.88)";
        ctx.fill();
        ctx.strokeStyle =
          style === "neon" ? "#22D3EE" : style === "glass" ? "rgba(0,0,0,0.12)" : `${accent}AA`;
        ctx.lineWidth = 2.5 * s;
        ctx.stroke();
      }
      const fSize = Math.max(16, rect.h * 0.42 * fs);
      ctx.font = `800 ${fSize}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const cleanText = (w.title || "").replace(/\*/g, "");
      if (style === "boldYellow") {
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 6 * s;
        ctx.strokeText(cleanText, rect.w / 2, rect.h / 2, rect.w - pad * 1.4);
        ctx.fillStyle = "#FACC15";
      } else if (style === "glass") {
        ctx.fillStyle = "#0F172A";
      } else if (style === "neon") {
        ctx.fillStyle = "#22D3EE";
      } else {
        ctx.fillStyle = fg;
      }
      ctx.fillText(cleanText, rect.w / 2, rect.h / 2, rect.w - pad * 1.4);
      ctx.restore();
      continue;
    }

    if (w.type === "badge") {
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, rect.h / 2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 2 * s;
        ctx.stroke();
      }

      ctx.fillStyle = fg;
      ctx.font = `800 ${Math.max(16, rect.h * 0.42 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = w.badgeText ? `${w.badgeText}  ${w.title}` : w.title;
      ctx.fillText(label, rect.w / 2, rect.h / 2 + 1 * s, rect.w - pad * 1.4);
      ctx.restore();
      continue;
    }

    // Card background for all other widgets (skipped when Transparent BG / noBg is ON)
    if (!w.noBg) {
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 24 * s;
      ctx.shadowOffsetY = 10 * s;
      roundRect(ctx, 0, 0, rect.w, rect.h, radius);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.shadowColor = "transparent";

      ctx.strokeStyle = w.type === "alert" ? accent : `${accent}AA`;
      ctx.lineWidth = (w.type === "alert" ? 4 : 2.5) * s;
      ctx.stroke();

      // Accent top bar
      if (w.type !== "quote") {
        roundRect(ctx, 0, 0, rect.w, Math.max(5 * s, rect.h * 0.03), radius);
        ctx.fillStyle = accent;
        ctx.fill();
      }
    }

    if (w.type === "counting") {
      const from = w.numberFrom ?? 0;
      const to = w.numberTo ?? 1000;
      const countP = easeOutCubic(clamp01(elapsed / Math.min(2.2, dur * 0.75)));
      const val = Math.round(from + (to - from) * countP);
      const numStr = `${w.prefix || ""}${val.toLocaleString("en-IN")}${w.suffix || ""}`;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.font = `700 ${Math.max(14, rect.h * 0.14 * fs)}px ${font}`;
      ctx.fillText(w.title, rect.w / 2, rect.h * 0.28, rect.w - pad * 1.6);

      ctx.fillStyle = accent;
      ctx.font = `900 ${Math.max(24, Math.min(rect.h * 0.42, rect.w * 0.18) * fs)}px ${font}`;
      ctx.fillText(numStr, rect.w / 2, rect.h * 0.62, rect.w - pad * 1.4);

      if (w.subtitle) {
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.font = `600 ${Math.max(11, rect.h * 0.1 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, rect.w / 2, rect.h * 0.85, rect.w - pad * 1.6);
      }
    } else if (w.type === "graph") {
      const items = w.items && w.items.length > 0 ? w.items : [{ label: "A", value: 40 }, { label: "B", value: 80 }];
      const maxVal = Math.max(1, ...items.map((it) => it.value));
      const growP = easeOutCubic(clamp01(elapsed / 1.2));

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = fg;
      ctx.font = `800 ${Math.max(14, rect.h * 0.095 * fs)}px ${font}`;
      ctx.fillText(w.title, pad, pad * 0.8, rect.w - pad * 2);

      const gx = pad;
      const gy = rect.h * 0.24;
      const gw = rect.w - pad * 2;
      const gh = rect.h * 0.62;
      const gType = w.graphType || "bar";

      if (gType === "donut") {
        const total = Math.max(1, items.reduce((a, b) => a + b.value, 0));
        const r = Math.min(gw * 0.3, gh * 0.45);
        const dcx = gx + gw * 0.32;
        const dcy = gy + gh * 0.5;
        let start = -Math.PI / 2;
        const palette = [accent, "#10B981", "#F5C518", "#EC4899", "#06B6D4"];
        items.forEach((it, idx) => {
          const slice = (it.value / total) * Math.PI * 2 * growP;
          ctx.beginPath();
          ctx.arc(dcx, dcy, r, start, start + slice);
          ctx.strokeStyle = palette[idx % palette.length];
          ctx.lineWidth = Math.max(10, r * 0.36);
          ctx.stroke();
          start += slice;

          const ly = gy + idx * (gh / Math.max(4, items.length)) + 10 * s;
          ctx.fillStyle = palette[idx % palette.length];
          ctx.fillRect(gx + gw * 0.62, ly, 12 * s, 12 * s);
          ctx.fillStyle = fg;
          ctx.font = `700 ${Math.max(11, rect.h * 0.068 * fs)}px ${font}`;
          ctx.fillText(`${it.label}: ${it.value}`, gx + gw * 0.62 + 18 * s, ly - 1 * s);
        });
      } else if (gType === "line") {
        const stepX = items.length > 1 ? gw / (items.length - 1) : gw;
        ctx.beginPath();
        items.forEach((it, idx) => {
          const px = gx + idx * stepX;
          const py = gy + gh - (it.value / maxVal) * gh * 0.85 * growP;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = accent;
        ctx.lineWidth = 4 * s;
        ctx.stroke();

        items.forEach((it, idx) => {
          const px = gx + idx * stepX;
          const py = gy + gh - (it.value / maxVal) * gh * 0.85 * growP;
          ctx.beginPath();
          ctx.arc(px, py, 6 * s, 0, Math.PI * 2);
          ctx.fillStyle = "#FFFFFF";
          ctx.fill();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2.5 * s;
          ctx.stroke();

          ctx.fillStyle = "rgba(255,255,255,0.75)";
          ctx.font = `600 ${Math.max(10, rect.h * 0.06 * fs)}px ${font}`;
          ctx.textAlign = "center";
          ctx.fillText(it.label, px, gy + gh + 8 * s);
        });
      } else {
        const barGap = gw * 0.08;
        const barW = (gw - barGap * (items.length - 1)) / items.length;
        items.forEach((it, idx) => {
          const bh = Math.max(4, (it.value / maxVal) * gh * 0.85 * growP);
          const bx = gx + idx * (barW + barGap);
          const by = gy + gh - bh;
          roundRect(ctx, bx, by, barW, bh, 8 * s);
          ctx.fillStyle = accent;
          ctx.fill();

          ctx.textAlign = "center";
          ctx.fillStyle = fg;
          ctx.font = `700 ${Math.max(10, rect.h * 0.06 * fs)}px ${font}`;
          ctx.fillText(String(it.value), bx + barW / 2, by - 16 * s);

          ctx.fillStyle = "rgba(255,255,255,0.72)";
          ctx.fillText(it.label, bx + barW / 2, gy + gh + 8 * s);
        });
      }
    } else if (w.type === "analytics") {
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = fg;
      ctx.font = `800 ${Math.max(14, rect.h * 0.1 * fs)}px ${font}`;
      ctx.fillText(w.title, pad, pad * 0.8, rect.w - pad * 2);

      if (w.subtitle) {
        ctx.fillStyle = accent;
        ctx.font = `700 ${Math.max(11, rect.h * 0.075 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, pad, pad * 0.8 + rect.h * 0.13);
      }

      const items = w.items && w.items.length > 0 ? w.items.slice(0, 3) : [{ label: "Views", value: 12400 }];
      const boxY = rect.h * 0.42;
      const boxH = rect.h * 0.44;
      const gap = 12 * s;
      const boxW = (rect.w - pad * 2 - gap * (items.length - 1)) / items.length;
      items.forEach((it, idx) => {
        const bx = pad + idx * (boxW + gap);
        roundRect(ctx, bx, boxY, boxW, boxH, 12 * s);
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.font = `600 ${Math.max(10, rect.h * 0.065 * fs)}px ${font}`;
        ctx.fillText(it.label, bx + 12 * s, boxY + 12 * s, boxW - 20 * s);
        ctx.fillStyle = idx === 0 ? accent : fg;
        ctx.font = `800 ${Math.max(14, rect.h * 0.12 * fs)}px ${font}`;
        ctx.fillText(it.value.toLocaleString("en-IN"), bx + 12 * s, boxY + boxH * 0.48, boxW - 20 * s);
      });
    } else if (w.type === "alert") {
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      if (w.badgeText) {
        roundRect(ctx, pad, pad * 0.75, Math.min(rect.w * 0.36, 150 * s), 26 * s, 6 * s);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${Math.max(10, 14 * s * fs)}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(w.badgeText, pad + Math.min(rect.w * 0.36, 150 * s) / 2, pad * 0.75 + 13 * s);
      }
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = fg;
      ctx.font = `800 ${Math.max(15, rect.h * 0.17 * fs)}px ${font}`;
      ctx.fillText(w.title, pad, rect.h * 0.34, rect.w - pad * 2);
      if (w.subtitle) {
        ctx.fillStyle = "rgba(255,255,255,0.82)";
        ctx.font = `600 ${Math.max(12, rect.h * 0.115 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, pad, rect.h * 0.62, rect.w - pad * 2);
      }
    } else if (w.type === "textBox") {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const tSize = Math.max(15, rect.h * 0.21 * fs);
      ctx.fillStyle = fg;
      ctx.font = `800 ${tSize}px ${font}`;
      drawWrappedText(
        ctx,
        w.title,
        rect.w / 2,
        w.subtitle ? rect.h * 0.38 : rect.h * 0.5,
        rect.w - pad * 1.8,
        tSize * 1.28,
        2
      );
      if (w.subtitle) {
        const sSize = Math.max(11, rect.h * 0.125 * fs);
        ctx.fillStyle = "rgba(255,255,255,0.78)";
        ctx.font = `600 ${sSize}px ${font}`;
        drawWrappedText(ctx, w.subtitle, rect.w / 2, rect.h * 0.74, rect.w - pad * 1.8, sSize * 1.25, 2);
      }
    } else if (w.type === "statCard") {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (w.badgeText) {
        ctx.fillStyle = accent;
        ctx.font = `800 ${Math.max(11, rect.h * 0.1 * fs)}px ${font}`;
        ctx.fillText(w.badgeText, rect.w / 2, rect.h * 0.22);
      }
      ctx.fillStyle = fg;
      ctx.font = `900 ${Math.max(20, Math.min(rect.h * 0.34, rect.w * 0.2) * fs)}px ${font}`;
      ctx.fillText(w.title, rect.w / 2, rect.h * 0.54, rect.w - pad * 1.4);
      if (w.subtitle) {
        ctx.fillStyle = "rgba(255,255,255,0.68)";
        ctx.font = `600 ${Math.max(11, rect.h * 0.11 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, rect.w / 2, rect.h * 0.8, rect.w - pad * 1.4);
      }
    } else if (w.type === "progressBar") {
      const pct = Math.max(0, Math.min(100, w.percent ?? 75));
      const pAnim = pct * easeOutCubic(clamp01(elapsed / 1.4));
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = fg;
      ctx.font = `800 ${Math.max(13, rect.h * 0.18 * fs)}px ${font}`;
      ctx.fillText(w.title, pad, rect.h * 0.16, rect.w * 0.7);
      ctx.textAlign = "right";
      ctx.fillStyle = accent;
      ctx.fillText(`${Math.round(pAnim)}%`, rect.w - pad, rect.h * 0.16);

      const barY = rect.h * 0.54;
      const barH = Math.max(12 * s, rect.h * 0.2);
      const barW = rect.w - pad * 2;
      roundRect(ctx, pad, barY, barW, barH, barH / 2);
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fill();
      roundRect(ctx, pad, barY, barW * (pAnim / 100), barH, barH / 2);
      ctx.fillStyle = accent;
      ctx.fill();
    } else if (w.type === "checklist") {
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = fg;
      ctx.font = `800 ${Math.max(14, rect.h * 0.11 * fs)}px ${font}`;
      ctx.fillText(w.title, pad, pad * 0.75, rect.w - pad * 2);

      const pts = w.points && w.points.length > 0 ? w.points : ["ಪಾಯಿಂಟ್ 1", "ಪಾಯಿಂಟ್ 2"];
      const rowH = (rect.h * 0.68) / pts.length;
      pts.forEach((pt, idx) => {
        const y = rect.h * 0.25 + idx * rowH;
        const rp = clamp01((elapsed - idx * 0.18) / 0.35);
        ctx.globalAlpha = clamp01((w.opacity ?? 1) * anim.alpha * rp);
        ctx.beginPath();
        ctx.arc(pad + 12 * s, y + rowH * 0.35, 11 * s, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `900 ${13 * s}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("✓", pad + 12 * s, y + rowH * 0.35 + 1 * s);

        ctx.textAlign = "left";
        ctx.fillStyle = fg;
        ctx.font = `700 ${Math.max(12, rect.h * 0.085 * fs)}px ${font}`;
        ctx.fillText(pt, pad + 34 * s, y + rowH * 0.35, rect.w - pad * 2 - 36 * s);
      });
    } else if (w.type === "quote") {
      ctx.fillStyle = accent;
      ctx.fillRect(pad, pad, 6 * s, rect.h - pad * 2);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fg;
      ctx.font = `700 ${Math.max(15, rect.h * 0.15 * fs)}px ${font}`;
      ctx.fillText(w.title, pad + 22 * s, rect.h * 0.42, rect.w - pad * 2.6);
      if (w.subtitle) {
        ctx.fillStyle = accent;
        ctx.font = `700 ${Math.max(12, rect.h * 0.1 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, pad + 22 * s, rect.h * 0.72, rect.w - pad * 2.6);
      }
    } else if (w.type === "vsCompare") {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const half = rect.w / 2;
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = `700 ${Math.max(12, rect.h * 0.12 * fs)}px ${font}`;
      ctx.fillText(w.leftLabel || "A", half * 0.5, rect.h * 0.32);
      ctx.fillText(w.rightLabel || "B", half * 1.5, rect.h * 0.32);

      ctx.fillStyle = fg;
      ctx.font = `900 ${Math.max(20, rect.h * 0.28 * fs)}px ${font}`;
      ctx.fillText(w.leftValue || "30%", half * 0.5, rect.h * 0.64);
      ctx.fillStyle = accent;
      ctx.fillText(w.rightValue || "95%", half * 1.5, rect.h * 0.64);

      ctx.beginPath();
      ctx.arc(half, rect.h * 0.52, Math.max(16 * s, unit * 0.11), 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `900 ${Math.max(12, unit * 0.08)}px ${font}`;
      ctx.fillText("VS", half, rect.h * 0.52 + 1 * s);
    } else if (w.type === "donut3d") {
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, radius);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = `${accent}88`;
        ctx.lineWidth = 2.5 * s;
        ctx.stroke();
      }
      const items =
        w.items && w.items.length > 0
          ? w.items
          : [
              { label: "General", value: 45 },
              { label: "OBC", value: 30 },
              { label: "SC/ST", value: 25 },
            ];
      const total = Math.max(1, items.reduce((a, b) => a + Math.max(0, b.value), 0));
      const growP = easeOutCubic(clamp01(activeElapsed / Math.max(0.45, speedDur * 1.7)));
      const palette = [accent || "#A855F7", "#22D3EE", "#22C55E", "#F5C518", "#EC4899"];
      const darkPalette = ["#581C87", "#0E7490", "#14532D", "#854D0E", "#831843"];

      const hasTitle = Boolean(w.title && w.title.trim());
      if (hasTitle) {
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = fg;
        ctx.font = `900 ${Math.max(14, rect.h * 0.088 * fs)}px ${font}`;
        ctx.fillText(w.title.trim(), pad, pad * 0.72, rect.w - pad * 2);
      }

      const cx = rect.w * 0.5;
      const cy = hasTitle ? rect.h * 0.50 : rect.h * 0.44;
      const rx = Math.min(rect.w * 0.34, rect.h * 0.34);
      const ry = rx * 0.56;
      const depth = Math.max(10 * s, rx * 0.24);
      const startBase = -Math.PI / 2;

      // 3D Extruded Side Rim (drawn downward for thickness)
      for (let d = depth; d >= 1; d -= 2) {
        let ang = startBase;
        items.forEach((it, idx) => {
          const frac = Math.max(0, it.value) / total;
          const sweep = frac * Math.PI * 2 * growP;
          if (sweep <= 0.005) return;
          ctx.beginPath();
          ctx.ellipse(cx, cy + d, rx, ry, 0, ang, ang + sweep);
          ctx.ellipse(cx, cy + d, rx * 0.52, ry * 0.52, 0, ang + sweep, ang, true);
          ctx.closePath();
          ctx.fillStyle = darkPalette[idx % darkPalette.length];
          ctx.fill();
          ang += sweep;
        });
      }

      // Glossy Top Surface
      let ang = startBase;
      items.forEach((it, idx) => {
        const frac = Math.max(0, it.value) / total;
        const sweep = frac * Math.PI * 2 * growP;
        if (sweep <= 0.005) return;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, ang, ang + sweep);
        ctx.ellipse(cx, cy, rx * 0.52, ry * 0.52, 0, ang + sweep, ang, true);
        ctx.closePath();
        ctx.fillStyle = palette[idx % palette.length];
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 1.5 * s;
        ctx.stroke();
        ang += sweep;
      });

      // Center KPI total
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fg;
      ctx.font = `900 ${Math.max(14, rx * 0.34 * fs)}px ${font}`;
      ctx.fillText(String(Math.round(total * growP)), cx, cy - 2 * s);
      if (w.subtitle && w.subtitle.trim()) {
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.font = `700 ${Math.max(9, rx * 0.14 * fs)}px ${font}`;
        ctx.fillText(w.subtitle.trim(), cx, cy + rx * 0.18);
      }

      // Clean horizontal legend at bottom
      const legY = rect.h - pad * 0.85;
      const colW = (rect.w - pad * 1.4) / items.length;
      items.forEach((it, idx) => {
        const lx = pad * 0.7 + colW * idx + colW / 2;
        const pct = Math.round((Math.max(0, it.value) / total) * 100);
        ctx.fillStyle = palette[idx % palette.length];
        ctx.beginPath();
        ctx.arc(lx - 26 * s, legY, 5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = fg;
        ctx.font = `800 ${Math.max(10, rect.h * 0.055 * fs)}px ${font}`;
        ctx.fillText(`${it.label} ${pct}%`, lx - 17 * s, legY + 1 * s, colW - 14 * s);
      });
    } else if (w.type === "seal3d") {
      const cx = rect.w / 2;
      const cy = rect.h / 2;
      const rOuter = Math.min(rect.w, rect.h) * 0.44;
      const rMid = rOuter * 0.84;
      const rInner = rOuter * 0.68;
      const showTick = w.sealTick !== false;
      const glowOn = w.sealGlow !== false;
      const slamP = easeOutBack(clamp01(activeElapsed / Math.max(0.28, speedDur * 0.9)));
      const pulse = 0.88 + 0.12 * Math.sin(elapsed * 3.8);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.85 + 0.15 * slamP, 0.85 + 0.15 * slamP);

      // Ambient glowing halo
      if (glowOn) {
        const halo = ctx.createRadialGradient(0, 0, rInner * 0.5, 0, 0, rOuter * 1.32);
        halo.addColorStop(0, `${accent}55`);
        halo.addColorStop(0.55, `${accent}22`);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, rOuter * 1.32, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3D Bottom extrusion shadow
      ctx.save();
      ctx.translate(0, Math.max(5 * s, rOuter * 0.09));
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Metallic scalloped outer 3D rim
      const teeth = 28;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const ang = (i * Math.PI) / teeth + elapsed * 0.25;
        const rad = i % 2 === 0 ? rOuter : rOuter * 0.92;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const rimGrad = ctx.createLinearGradient(-rOuter, -rOuter, rOuter, rOuter);
      rimGrad.addColorStop(0, "#FFFFFF");
      rimGrad.addColorStop(0.22, accent);
      rimGrad.addColorStop(0.65, bg || "#062115");
      rimGrad.addColorStop(1, accent);
      if (glowOn) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = 18 * s * pulse;
      }
      ctx.fillStyle = rimGrad;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Dark glossy inner disc
      const discGrad = ctx.createRadialGradient(-rMid * 0.25, -rMid * 0.3, rMid * 0.08, 0, 0, rMid);
      discGrad.addColorStop(0, "#1E293B");
      discGrad.addColorStop(0.45, bg || "#062115");
      discGrad.addColorStop(1, "#020617");
      ctx.beginPath();
      ctx.arc(0, 0, rMid, 0, Math.PI * 2);
      ctx.fillStyle = discGrad;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(2 * s, rOuter * 0.032);
      ctx.stroke();

      // Rotating dashed precision ring
      ctx.save();
      ctx.rotate(-elapsed * 0.45);
      ctx.setLineDash([6 * s, 5 * s]);
      ctx.beginPath();
      ctx.arc(0, 0, rInner, 0, Math.PI * 2);
      ctx.strokeStyle = `${accent}AA`;
      ctx.lineWidth = Math.max(1.5 * s, rOuter * 0.018);
      ctx.stroke();
      ctx.restore();

      // Tick mark (toggleable)
      if (showTick) {
        const ty = w.title?.trim() ? -rInner * 0.34 : 0;
        const tr = rInner * (w.title?.trim() ? 0.24 : 0.42);
        ctx.save();
        if (glowOn) {
          ctx.shadowColor = accent;
          ctx.shadowBlur = 12 * s;
        }
        ctx.beginPath();
        ctx.arc(0, ty, tr, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = Math.max(2.5 * s, tr * 0.22);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(-tr * 0.44, ty + tr * 0.02);
        ctx.lineTo(-tr * 0.12, ty + tr * 0.36);
        ctx.lineTo(tr * 0.48, ty - tr * 0.32);
        ctx.stroke();
        ctx.restore();
      }

      // Main editable Title
      if (w.title && w.title.trim()) {
        const titleY = showTick ? rInner * 0.14 : -rInner * 0.06;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = fg;
        if (glowOn) {
          ctx.shadowColor = accent;
          ctx.shadowBlur = 10 * s;
        }
        ctx.font = `900 ${Math.max(12, rOuter * 0.23 * fs)}px ${font}`;
        ctx.fillText(w.title.trim(), 0, titleY, rInner * 1.75);
        ctx.shadowBlur = 0;
      }

      // Editable Subtitle
      if (w.subtitle && w.subtitle.trim()) {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = accent;
        ctx.font = `800 ${Math.max(9, rOuter * 0.115 * fs)}px ${font}`;
        ctx.fillText(w.subtitle.trim(), 0, rInner * 0.48, rInner * 1.6);
      }

      // Subtle glass sheen across upper half
      ctx.beginPath();
      ctx.arc(0, 0, rMid * 0.96, Math.PI * 1.08, Math.PI * 1.92);
      ctx.quadraticCurveTo(0, -rMid * 0.08, -rMid * 0.92, -rMid * 0.24);
      ctx.closePath();
      const sheen = ctx.createLinearGradient(0, -rMid, 0, 0);
      sheen.addColorStop(0, "rgba(255,255,255,0.22)");
      sheen.addColorStop(1, "rgba(255,255,255,0.0)");
      ctx.fillStyle = sheen;
      ctx.fill();

      ctx.restore();
    } else if (w.type === "doc3d") {
      const cx = rect.w / 2;
      const cy = rect.h / 2;
      const dw = rect.w * 0.72;
      const dh = rect.h * 0.86;
      const tilt = Math.sin(elapsed * 1.4) * 0.025;

      // Back copy sheet sliding out
      ctx.save();
      ctx.translate(cx + dw * 0.08, cy + dh * 0.03);
      ctx.rotate(-0.07 + tilt * 0.5);
      roundRect(ctx, -dw / 2, -dh / 2, dw, dh, 14 * s);
      ctx.fillStyle = "rgba(148,163,184,0.35)";
      ctx.fill();
      ctx.restore();

      // Main 3D tilted white notification document
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(0.025 + tilt);
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 24 * s;
      ctx.shadowOffsetY = 12 * s;
      roundRect(ctx, -dw / 2, -dh / 2, dw, dh, 16 * s);
      ctx.fillStyle = bg || "#F8FAFC";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Header bar
      roundRect(ctx, -dw / 2, -dh / 2, dw, dh * 0.22, 14 * s);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillRect(-dw / 2, -dh / 2 + dh * 0.14, dw, dh * 0.08);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `900 ${Math.max(12, dh * 0.075 * fs)}px ${font}`;
      ctx.fillText(w.title || "OFFICIAL NOTICE", 0, -dh / 2 + dh * 0.11, dw - 18 * s);

      if (w.subtitle) {
        ctx.fillStyle = fg || "#0F172A";
        ctx.font = `800 ${Math.max(10, dh * 0.05 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, 0, -dh / 2 + dh * 0.32, dw - 24 * s);
      }

      // Clean skeleton document lines
      const lineStartY = -dh / 2 + dh * 0.44;
      for (let i = 0; i < 6; i++) {
        const lw = (i === 2 || i === 5 ? 0.56 : 0.78) * dw;
        const ly = lineStartY + i * (dh * 0.08);
        roundRect(ctx, -dw * 0.39, ly, lw, Math.max(5 * s, dh * 0.032), 4 * s);
        ctx.fillStyle = i % 3 === 0 ? `${accent}55` : "rgba(15,23,42,0.14)";
        ctx.fill();
      }

      // Animated glowing scan line sweeping down the document
      const scanP = (elapsed * 0.55) % 1;
      const scanY = -dh / 2 + dh * (0.24 + scanP * 0.7);
      const scanGrad = ctx.createLinearGradient(0, scanY - 12 * s, 0, scanY + 12 * s);
      scanGrad.addColorStop(0, "rgba(56,189,248,0)");
      scanGrad.addColorStop(0.5, `${accent}AA`);
      scanGrad.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(-dw / 2 + 4 * s, scanY - 12 * s, dw - 8 * s, 24 * s);
      ctx.restore();
    } else if (w.type === "coins3d") {
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, radius);
        ctx.fillStyle = bg || "#0B1742";
        ctx.fill();
        ctx.strokeStyle = `${accent}77`;
        ctx.lineWidth = 2.5 * s;
        ctx.stroke();
      }
      const from = w.numberFrom ?? 0;
      const to = w.numberTo ?? 41963;
      const p = easeOutCubic(clamp01(activeElapsed / Math.max(0.5, speedDur * 1.9)));
      const cur = Math.round(from + (to - from) * p);
      const formatted = `${w.prefix || ""}${cur.toLocaleString("en-IN")}${w.suffix || ""}`;

      if (w.title) {
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = fg;
        ctx.font = `800 ${Math.max(12, rect.h * 0.085 * fs)}px ${font}`;
        ctx.fillText(w.title, pad, pad * 0.72, rect.w - pad * 2);
      }

      // Draw growing 3D golden coin stack on the right
      const coinCx = rect.w * 0.74;
      const coinBaseY = rect.h * 0.82;
      const coinRx = Math.min(rect.w * 0.14, rect.h * 0.14);
      const coinRy = coinRx * 0.36;
      const maxCoins = 7;
      const showCoins = Math.max(1, Math.round(maxCoins * p));
      const coinH = Math.max(8 * s, rect.h * 0.055);
      for (let i = 0; i < showCoins; i++) {
        const cy = coinBaseY - i * coinH;
        // Side rim
        ctx.fillStyle = "#B45309";
        ctx.beginPath();
        ctx.ellipse(coinCx, cy + coinH * 0.45, coinRx, coinRy, 0, 0, Math.PI * 2);
        ctx.fill();
        // Top glossy gold face
        const g = ctx.createLinearGradient(coinCx - coinRx, cy - coinRy, coinCx + coinRx, cy + coinRy);
        g.addColorStop(0, "#FEF08A");
        g.addColorStop(0.5, accent || "#F5C542");
        g.addColorStop(1, "#D97706");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(coinCx, cy, coinRx, coinRy, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 1.2 * s;
        ctx.stroke();
      }
      ctx.fillStyle = "#0F172A";
      ctx.font = `900 ${Math.max(11, coinRx * 0.52)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("₹", coinCx, coinBaseY - (showCoins - 1) * coinH);

      // Rolling big number on the left
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = accent || "#F5C542";
      ctx.font = `900 ${Math.max(20, rect.h * 0.22 * fs)}px ${font}`;
      ctx.fillText(formatted, pad, rect.h * 0.54, rect.w * 0.54);
      if (w.subtitle) {
        ctx.fillStyle = "rgba(255,255,255,0.68)";
        ctx.font = `700 ${Math.max(10, rect.h * 0.068 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, pad, rect.h * 0.72, rect.w * 0.54);
      }
    } else if (w.type === "portal3d") {
      const bx = pad * 0.4;
      const by = pad * 0.4;
      const bw = rect.w - pad * 0.8;
      const bh = rect.h - pad * 0.8;
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 24 * s;
      ctx.shadowOffsetY = 12 * s;
      roundRect(ctx, bx, by, bw, bh, 18 * s);
      ctx.fillStyle = bg || "#0F172A";
      ctx.fill();
      ctx.strokeStyle = `${accent}AA`;
      ctx.lineWidth = 2.5 * s;
      ctx.stroke();
      ctx.restore();

      // Browser top bar + macOS dots
      const barH = bh * 0.19;
      roundRect(ctx, bx, by, bw, barH, 16 * s);
      ctx.fillStyle = "#1E293B";
      ctx.fill();
      ctx.fillRect(bx, by + barH * 0.6, bw, barH * 0.4);
      ["#EF4444", "#F59E0B", "#22C55E"].forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(bx + (18 + idx * 16) * s, by + barH * 0.5, 5 * s, 0, Math.PI * 2);
        ctx.fill();
      });

      // URL address bar
      roundRect(ctx, bx + 72 * s, by + barH * 0.22, bw - 90 * s, barH * 0.56, 8 * s);
      ctx.fillStyle = "#020617";
      ctx.fill();
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#E2E8F0";
      ctx.font = `700 ${Math.max(10, barH * 0.3 * fs)}px ${font}`;
      ctx.fillText(`🔒 ${w.title || "mahitichakra.in"}`, bx + 84 * s, by + barH * 0.51, bw - 114 * s);

      // Skeleton form lines
      for (let i = 0; i < 3; i++) {
        roundRect(ctx, bx + bw * 0.1, by + barH + bh * (0.12 + i * 0.14), bw * (i === 2 ? 0.52 : 0.8), bh * 0.065, 6 * s);
        ctx.fillStyle = "rgba(148,163,184,0.22)";
        ctx.fill();
      }

      // Pulsing glowing CTA button
      const pulse = 1 + 0.04 * Math.sin(elapsed * 5.2);
      const btnW = bw * 0.52;
      const btnH = bh * 0.18;
      const btnCx = bx + bw / 2;
      const btnCy = by + bh * 0.78;
      ctx.save();
      ctx.translate(btnCx, btnCy);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = accent;
      ctx.shadowBlur = 16 * s;
      roundRect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2);
      ctx.fillStyle = accent || "#F5C542";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0A1128";
      ctx.font = `900 ${Math.max(11, btnH * 0.42 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(w.subtitle || "APPLY NOW", 0, 1 * s, btnW - 18 * s);
      ctx.restore();
    } else if (w.type === "steps3d") {
      if (!w.noBg) {
        roundRect(ctx, 0, 0, rect.w, rect.h, radius);
        ctx.fillStyle = bg || "#0B1742";
        ctx.fill();
        ctx.strokeStyle = `${accent}66`;
        ctx.lineWidth = 2.5 * s;
        ctx.stroke();
      }
      const pts =
        w.points && w.points.length > 0
          ? w.points
          : ["ಅರ್ಜಿ", "ಪರೀಕ್ಷೆ", "ಸಂದರ್ಶನ", "ಆಯ್ಕೆ"];
      if (w.title) {
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = fg;
        ctx.font = `900 ${Math.max(12, rect.h * 0.16 * fs)}px ${font}`;
        ctx.fillText(w.title, pad, pad * 0.65, rect.w - pad * 2);
      }
      const cy = w.title ? rect.h * 0.56 : rect.h * 0.46;
      const startX = pad * 1.4;
      const endX = rect.w - pad * 1.4;
      const stepX = pts.length > 1 ? (endX - startX) / (pts.length - 1) : 0;
      const activeIdx = Math.floor((elapsed * 0.9) % pts.length);

      // Connecting line
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = Math.max(4 * s, rect.h * 0.032);
      ctx.beginPath();
      ctx.moveTo(startX, cy);
      ctx.lineTo(endX, cy);
      ctx.stroke();

      // Glowing progress line
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(startX, cy);
      ctx.lineTo(startX + stepX * activeIdx, cy);
      ctx.stroke();

      pts.forEach((label, idx) => {
        const nx = pts.length > 1 ? startX + stepX * idx : rect.w / 2;
        const done = idx <= activeIdx;
        const nr = Math.max(13 * s, rect.h * 0.14);
        ctx.save();
        if (idx === activeIdx) {
          ctx.shadowColor = accent;
          ctx.shadowBlur = 14 * s;
        }
        ctx.beginPath();
        ctx.arc(nx, cy, nr, 0, Math.PI * 2);
        ctx.fillStyle = done ? accent : "#1E293B";
        ctx.fill();
        ctx.strokeStyle = done ? "#FFFFFF" : "rgba(255,255,255,0.35)";
        ctx.lineWidth = 2.5 * s;
        ctx.stroke();
        ctx.restore();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = done ? "#0A1128" : "#FFFFFF";
        ctx.font = `900 ${Math.max(10, nr * 0.8)}px ${font}`;
        ctx.fillText(done ? "✓" : String(idx + 1), nx, cy + 1 * s);

        ctx.fillStyle = done ? fg : "rgba(255,255,255,0.65)";
        ctx.font = `800 ${Math.max(10, rect.h * 0.125 * fs)}px ${font}`;
        ctx.fillText(label, nx, cy + nr + 15 * s, Math.max(60, stepX * 0.9 || rect.w * 0.4));
      });
    } else if (w.type === "map3d") {
      const mx = pad * 0.35;
      const my = pad * 0.35;
      const mw = rect.w - pad * 0.7;
      const mh = rect.h - pad * 0.7;

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 24 * s;
      ctx.shadowOffsetY = 12 * s;
      roundRect(ctx, mx, my, mw, mh, 18 * s);
      ctx.clip();

      // Custom Street View image if uploaded, else stylized 3D vector city map
      const customImg = w.mediaUrl ? getWidgetImg(w.mediaUrl) : null;
      if (customImg && customImg.complete && customImg.naturalWidth > 0) {
        const zoom = 1 + 0.06 * Math.sin(elapsed * 0.8);
        const iw = mw * zoom;
        const ih = mh * zoom;
        ctx.drawImage(customImg, mx - (iw - mw) / 2, my - (ih - mh) / 2, iw, ih);
      } else {
        // Dark sleek 3D map base
        const mapGrad = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
        mapGrad.addColorStop(0, "#0F172A");
        mapGrad.addColorStop(0.5, "#1E293B");
        mapGrad.addColorStop(1, "#0B1742");
        ctx.fillStyle = mapGrad;
        ctx.fillRect(mx, my, mw, mh);

        // City blocks / grid
        ctx.strokeStyle = "rgba(148,163,184,0.16)";
        ctx.lineWidth = Math.max(1.5 * s, 2 * s);
        const step = Math.max(26 * s, mw * 0.11);
        for (let x = mx; x < mx + mw + step; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, my);
          ctx.lineTo(x - mw * 0.12, my + mh);
          ctx.stroke();
        }
        for (let y = my; y < my + mh + step; y += step * 0.72) {
          ctx.beginPath();
          ctx.moveTo(mx, y);
          ctx.lineTo(mx + mw, y + mh * 0.08);
          ctx.stroke();
        }

        // Major glowing highway roads
        ctx.strokeStyle = "rgba(245,197,66,0.55)";
        ctx.lineWidth = Math.max(4 * s, mw * 0.015);
        ctx.beginPath();
        ctx.moveTo(mx, my + mh * 0.72);
        ctx.quadraticCurveTo(mx + mw * 0.45, my + mh * 0.42, mx + mw, my + mh * 0.25);
        ctx.stroke();

        ctx.strokeStyle = "rgba(56,189,248,0.45)";
        ctx.lineWidth = Math.max(3 * s, mw * 0.012);
        ctx.beginPath();
        ctx.moveTo(mx + mw * 0.2, my);
        ctx.quadraticCurveTo(mx + mw * 0.55, my + mh * 0.5, mx + mw * 0.78, my + mh);
        ctx.stroke();
      }

      // City-to-City 3D curved animated route
      const fromCity = w.leftLabel?.trim() || "";
      const toCity = w.rightLabel?.trim() || "";
      const hasRoute = Boolean(fromCity && toCity);
      const pinR = Math.max(12 * s, Math.min(mw, mh) * 0.072);

      if (hasRoute) {
        const ax = mx + mw * 0.22;
        const ay = my + mh * 0.56;
        const bx = mx + mw * 0.78;
        const by = my + mh * 0.36;
        const cpx = mx + mw * 0.5;
        const cpy = my + mh * 0.14;
        const tRoute = easeOutCubic(clamp01(activeElapsed / Math.max(1.5, dur * 0.85)));
        const totalKm = Math.max(5, w.numberTo ?? 70);
        const curKm = Math.round(totalKm * tRoute);
        const droneZoom = 1 + Math.min(0.28, totalKm / 800) * Math.sin(tRoute * Math.PI);

        // Live 3D drone camera transform tracking the flying head
        const hxRaw = (1 - tRoute) * (1 - tRoute) * ax + 2 * (1 - tRoute) * tRoute * cpx + tRoute * tRoute * bx;
        const hyRaw = (1 - tRoute) * (1 - tRoute) * ay + 2 * (1 - tRoute) * tRoute * cpy + tRoute * tRoute * by;
        ctx.save();
        ctx.translate(mx + mw * 0.5, my + mh * 0.5);
        ctx.scale(droneZoom, droneZoom);
        ctx.translate(-(mx + mw * 0.5) - (hxRaw - (mx + mw * 0.5)) * 0.14, -(my + mh * 0.5) - (hyRaw - (my + mh * 0.5)) * 0.14);

        // Dashed base arc
        ctx.save();
        ctx.setLineDash([6 * s, 6 * s]);
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = Math.max(2.5 * s, 3 * s);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(cpx, cpy, bx, by);
        ctx.stroke();
        ctx.restore();

        // Glowing animated route path
        const segs = 28;
        ctx.save();
        ctx.shadowColor = accent || "#F5C542";
        ctx.shadowBlur = 12 * s;
        ctx.strokeStyle = "#F5C542";
        ctx.lineWidth = Math.max(3.5 * s, 4 * s);
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const u = (i / segs) * tRoute;
          const x = (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * cpx + u * u * bx;
          const y = (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * cpy + u * u * by;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Moving traveler pulse dot at head of arc
        const hx = (1 - tRoute) * (1 - tRoute) * ax + 2 * (1 - tRoute) * tRoute * cpx + tRoute * tRoute * bx;
        const hy = (1 - tRoute) * (1 - tRoute) * ay + 2 * (1 - tRoute) * tRoute * cpy + tRoute * tRoute * by;
        ctx.save();
        ctx.shadowColor = "#38BDF8";
        ctx.shadowBlur = 14 * s;
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(6 * s, pinR * 0.48), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(3 * s, pinR * 0.22), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Start & Destination Pins
        [
          { x: ax, y: ay, label: fromCity, col: "#22C55E" },
          { x: bx, y: by, label: toCity, col: accent || "#EF4444" },
        ].forEach((pt) => {
          ctx.fillStyle = pt.col;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(7 * s, pinR * 0.45), 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 2 * s;
          ctx.stroke();

          ctx.fillStyle = "rgba(2,6,23,0.86)";
          const lw = Math.max(64 * s, pt.label.length * 8.5 * s + 16 * s);
          roundRect(ctx, pt.x - lw / 2, pt.y + 12 * s, lw, 22 * s, 11 * s);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.font = `800 ${Math.max(9, 11 * s)}px ${font}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(pt.label, pt.x, pt.y + 23 * s, lw - 10 * s);
        });
        ctx.restore();

        // Live Drone Shot KM Odometer Badge (top-right)
        const kmW = Math.min(116 * s, mw * 0.36);
        roundRect(ctx, mx + mw - kmW - 12 * s, my + 12 * s, kmW, 26 * s, 13 * s);
        ctx.fillStyle = "rgba(2,6,23,0.88)";
        ctx.fill();
        ctx.strokeStyle = "#F5C542";
        ctx.lineWidth = 1.5 * s;
        ctx.stroke();
        ctx.fillStyle = "#F5C542";
        ctx.font = `900 ${Math.max(9, 11 * s)}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`✈ ${curKm} / ${totalKm} KM`, mx + mw - kmW / 2 - 12 * s, my + 25 * s, kmW - 10 * s);
      } else {
        // Subtle radar pulse around center location pin
        const pcx = mx + mw * 0.5;
        const pcy = my + mh * 0.46;
        const radarP = (elapsed * 0.9) % 1;
        ctx.beginPath();
        ctx.arc(pcx, pcy, Math.max(12 * s, mw * 0.04) + radarP * mw * 0.18, 0, Math.PI * 2);
        ctx.strokeStyle = `${accent}${Math.round((1 - radarP) * 180)
          .toString(16)
          .padStart(2, "0")}`;
        ctx.lineWidth = 3 * s;
        ctx.stroke();

        // Bouncing 3D Location Pin
        const bounce = Math.abs(Math.sin(elapsed * 3.8)) * 8 * s;
        const pinY = pcy - bounce - pinR * 0.6;
        ctx.fillStyle = "rgba(0,0,0,0.42)";
        ctx.beginPath();
        ctx.ellipse(pcx, pcy + 2 * s, pinR * 0.65, pinR * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pcx, pinY, pinR, Math.PI, 0, false);
        ctx.lineTo(pcx, pcy - bounce);
        ctx.closePath();
        ctx.fillStyle = accent || "#EF4444";
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.5 * s;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(pcx, pinY, pinR * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
      }

      // Top-left Street View badge
      roundRect(ctx, mx + 12 * s, my + 12 * s, Math.min(138 * s, mw * 0.46), 26 * s, 13 * s);
      ctx.fillStyle = "rgba(2,6,23,0.82)";
      ctx.fill();
      ctx.fillStyle = "#38BDF8";
      ctx.font = `800 ${Math.max(9, 11 * s)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("📍 3D STREET VIEW", mx + 12 * s + Math.min(138 * s, mw * 0.46) / 2, my + 25 * s);

      // Bottom location info bar
      const barH = Math.max(46 * s, mh * 0.22);
      const barGrad = ctx.createLinearGradient(0, my + mh - barH - 20 * s, 0, my + mh);
      barGrad.addColorStop(0, "rgba(2,6,23,0)");
      barGrad.addColorStop(0.4, "rgba(2,6,23,0.88)");
      barGrad.addColorStop(1, "rgba(2,6,23,0.96)");
      ctx.fillStyle = barGrad;
      ctx.fillRect(mx, my + mh - barH - 20 * s, mw, barH + 20 * s);

      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fg || "#FFFFFF";
      ctx.font = `900 ${Math.max(13, mh * 0.082 * fs)}px ${font}`;
      ctx.fillText(w.title || "Tumakuru, Karnataka", mx + 14 * s, my + mh - barH * 0.6, mw - 28 * s);
      if (w.subtitle) {
        ctx.fillStyle = "rgba(245,197,66,0.95)";
        ctx.font = `700 ${Math.max(10, mh * 0.052 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, mx + 14 * s, my + mh - barH * 0.25, mw - 28 * s);
      }

      // Outer border
      ctx.restore();
      roundRect(ctx, mx, my, mw, mh, 18 * s);
      ctx.strokeStyle = `${accent}AA`;
      ctx.lineWidth = 2.5 * s;
      ctx.stroke();
    } else if (w.type === "route3d") {
      // Pure transparent background — floating 3D glowing drone route line (NO map, NO card)
      const fromCity = w.leftLabel?.trim() || "Start";
      const toCity = w.rightLabel?.trim() || "End";
      const totalKm = Math.max(5, w.numberTo ?? 70);
      const tRoute = easeOutCubic(clamp01(activeElapsed / Math.max(1.2, dur * 0.85)));
      const curKm = Math.round(totalKm * tRoute);

      const ax = pad * 1.4;
      const ay = rect.h * 0.68;
      const bx = rect.w - pad * 1.4;
      const by = rect.h * 0.42;
      const cpx = rect.w * 0.5;
      const cpy = rect.h * 0.04;

      // Subtle dashed guide path
      ctx.save();
      ctx.setLineDash([7 * s, 7 * s]);
      ctx.strokeStyle = "rgba(255,255,255,0.32)";
      ctx.lineWidth = Math.max(2.5 * s, 3 * s);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(cpx, cpy, bx, by);
      ctx.stroke();
      ctx.restore();

      // Glowing animated 3D arc trail
      const segs = 36;
      ctx.save();
      ctx.shadowColor = accent || "#F5C542";
      ctx.shadowBlur = 16 * s;
      ctx.strokeStyle = accent || "#F5C542";
      ctx.lineWidth = Math.max(4 * s, 5 * s);
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const u = (i / segs) * tRoute;
        const x = (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * cpx + u * u * bx;
        const y = (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * cpy + u * u * by;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Flying glowing drone head dot
      const hx = (1 - tRoute) * (1 - tRoute) * ax + 2 * (1 - tRoute) * tRoute * cpx + tRoute * tRoute * bx;
      const hy = (1 - tRoute) * (1 - tRoute) * ay + 2 * (1 - tRoute) * tRoute * cpy + tRoute * tRoute * by;
      const radarR = 10 * s + ((elapsed * 22 * s) % (22 * s));
      ctx.save();
      ctx.strokeStyle = `rgba(56,189,248,${(1 - (radarR - 10 * s) / (22 * s)) * 0.85})`;
      ctx.lineWidth = 2.5 * s;
      ctx.beginPath();
      ctx.arc(hx, hy, radarR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowColor = "#38BDF8";
      ctx.shadowBlur = 18 * s;
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.arc(hx, hy, 8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(hx, hy, 3.8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Start & Destination Pins + floating labels
      [
        { x: ax, y: ay, label: fromCity, col: "#22C55E" },
        { x: bx, y: by, label: toCity, col: "#EF4444" },
      ].forEach((pt) => {
        ctx.save();
        ctx.shadowColor = pt.col;
        ctx.shadowBlur = 12 * s;
        ctx.fillStyle = pt.col;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 9 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.5 * s;
        ctx.stroke();
        ctx.restore();

        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = fg || "#FFFFFF";
        ctx.shadowColor = "rgba(0,0,0,0.85)";
        ctx.shadowBlur = 8 * s;
        ctx.font = `900 ${Math.max(12, rect.h * 0.1 * fs)}px ${font}`;
        ctx.fillText(pt.label, pt.x, pt.y + 14 * s);
        ctx.shadowBlur = 0;
      });

      // Live floating KM counter above curve peak
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = accent || "#F5C542";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 10 * s;
      ctx.font = `900 ${Math.max(13, rect.h * 0.12 * fs)}px ${font}`;
      ctx.fillText(`✈ ${curKm} / ${totalKm} KM`, rect.w / 2, Math.max(18 * s, rect.h * 0.18));
      ctx.shadowBlur = 0;
    } else if (w.type === "indiaMap3d") {
      // Accurate normalized silhouette outline of India + 28 states / UT coordinates
      const INDIA_POLY: [number, number][] = [
        [0.37, 0.04], [0.43, 0.03], [0.49, 0.08], [0.54, 0.14], [0.58, 0.18],
        [0.64, 0.24], [0.72, 0.28], [0.80, 0.27], [0.88, 0.25], [0.95, 0.29],
        [0.91, 0.36], [0.85, 0.41], [0.83, 0.47], [0.78, 0.45], [0.74, 0.39],
        [0.68, 0.41], [0.69, 0.47], [0.64, 0.52], [0.58, 0.58], [0.53, 0.66],
        [0.49, 0.75], [0.46, 0.85], [0.42, 0.94], [0.39, 0.96], [0.36, 0.89],
        [0.33, 0.79], [0.29, 0.68], [0.26, 0.57], [0.22, 0.49], [0.16, 0.46],
        [0.10, 0.42], [0.14, 0.36], [0.19, 0.34], [0.16, 0.27], [0.23, 0.21],
        [0.29, 0.17], [0.32, 0.11],
      ];

      const STATE_COORDS: Record<string, [number, number]> = {
        "Jammu & Kashmir": [0.38, 0.10],
        Ladakh: [0.44, 0.09],
        "Himachal Pradesh": [0.41, 0.17],
        Punjab: [0.33, 0.20],
        Uttarakhand: [0.46, 0.21],
        Haryana: [0.36, 0.25],
        Delhi: [0.39, 0.27],
        Rajasthan: [0.26, 0.32],
        "Uttar Pradesh": [0.48, 0.31],
        Bihar: [0.62, 0.35],
        Sikkim: [0.71, 0.29],
        "Arunachal Pradesh": [0.87, 0.28],
        Assam: [0.82, 0.34],
        Nagaland: [0.88, 0.36],
        Manipur: [0.86, 0.40],
        Mizoram: [0.84, 0.45],
        Tripura: [0.79, 0.43],
        Meghalaya: [0.77, 0.36],
        "West Bengal": [0.67, 0.42],
        Jharkhand: [0.60, 0.42],
        Odisha: [0.58, 0.51],
        Chhattisgarh: [0.50, 0.49],
        "Madhya Pradesh": [0.39, 0.42],
        Gujarat: [0.18, 0.42],
        Maharashtra: [0.32, 0.56],
        Goa: [0.28, 0.66],
        Telangana: [0.43, 0.62],
        "Andhra Pradesh": [0.45, 0.70],
        Karnataka: [0.34, 0.71],
        "Tamil Nadu": [0.42, 0.84],
        Kerala: [0.35, 0.85],
      };

      const selectedState = w.leftLabel || w.title || "Karnataka";
      const coords = STATE_COORDS[selectedState] || [0.34, 0.71];
      const mapSize = Math.min(rect.w * 0.9, rect.h * 0.84);
      const ox = (rect.w - mapSize) / 2;
      const oy = rect.h * 0.06;
      const depth = Math.max(8 * s, mapSize * 0.032);
      const swayX = Math.sin(elapsed * 0.9) * 3 * s;

      const traceIndia = (dx: number, dy: number) => {
        ctx.beginPath();
        INDIA_POLY.forEach(([px, py], i) => {
          const x = ox + px * mapSize + dx;
          const y = oy + py * mapSize + dy;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
      };

      // 3D Extruded thickness layers
      for (let d = depth; d >= 1; d -= 2) {
        traceIndia(swayX, d);
        ctx.fillStyle = `rgba(15, 23, 42, ${0.42 + (1 - d / depth) * 0.3})`;
        ctx.fill();
      }

      // Main glowing map surface
      ctx.save();
      traceIndia(swayX, 0);
      const mGrad = ctx.createLinearGradient(ox, oy, ox + mapSize, oy + mapSize);
      mGrad.addColorStop(0, "#1E3A8A");
      mGrad.addColorStop(0.5, bg || "#0B1742");
      mGrad.addColorStop(1, "#0F172A");
      ctx.fillStyle = mGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(56,189,248,0.85)";
      ctx.lineWidth = Math.max(2 * s, mapSize * 0.009);
      ctx.shadowColor = "#38BDF8";
      ctx.shadowBlur = 14 * s;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Subtle state beacon dots across India
      Object.entries(STATE_COORDS).forEach(([name, [px, py]]) => {
        const sx = ox + px * mapSize + swayX;
        const sy = oy + py * mapSize;
        if (name === selectedState) return;
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(2.2 * s, mapSize * 0.009), 0, Math.PI * 2);
        ctx.fill();
      });

      // Highlighted selected state with glowing 3D radar pulse
      const hx = ox + coords[0] * mapSize + swayX;
      const hy = oy + coords[1] * mapSize;
      const pulseP = (elapsed * 0.95) % 1;
      const glowR = mapSize * (0.04 + pulseP * 0.12);

      const stateGlow = ctx.createRadialGradient(hx, hy, 2 * s, hx, hy, mapSize * 0.16);
      stateGlow.addColorStop(0, `${accent || "#F5C542"}DD`);
      stateGlow.addColorStop(0.4, `${accent || "#F5C542"}55`);
      stateGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = stateGlow;
      ctx.beginPath();
      ctx.arc(hx, hy, mapSize * 0.16, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `${accent || "#F5C542"}${Math.round((1 - pulseP) * 220)
        .toString(16)
        .padStart(2, "0")}`;
      ctx.lineWidth = Math.max(2.5 * s, 3 * s);
      ctx.beginPath();
      ctx.arc(hx, hy, glowR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = accent || "#F5C542";
      ctx.beginPath();
      ctx.arc(hx, hy, Math.max(6 * s, mapSize * 0.025), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2 * s;
      ctx.stroke();

      // Callout pill at bottom showing highlighted state
      const pillW = Math.min(rect.w * 0.88, Math.max(150 * s, rect.w * 0.62));
      const pillH = Math.max(42 * s, rect.h * 0.13);
      const pillX = (rect.w - pillW) / 2;
      const pillY = rect.h - pillH - 6 * s;
      ctx.save();
      ctx.fillStyle = "rgba(2,6,23,0.9)";
      ctx.strokeStyle = accent || "#F5C542";
      ctx.lineWidth = 2.2 * s;
      roundRect(ctx, pillX, pillY, pillW, pillH, pillH * 0.35);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = accent || "#F5C542";
      ctx.font = `900 ${Math.max(13, pillH * 0.4 * fs)}px ${font}`;
      ctx.fillText(selectedState.toUpperCase(), rect.w / 2, pillY + pillH * (w.subtitle ? 0.36 : 0.52), pillW - 18 * s);
      if (w.subtitle) {
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.font = `700 ${Math.max(9, pillH * 0.24 * fs)}px ${font}`;
        ctx.fillText(w.subtitle, rect.w / 2, pillY + pillH * 0.72, pillW - 18 * s);
      }
      ctx.restore();
    } else if (w.type === "human3d") {
      // Real Three.js WebGL 3D articulated human character with transparent background
      const threeCanvas = renderHuman3DCanvas({
        width: rect.w,
        height: rect.h,
        time: elapsed,
        motion: w.robotMotion || "talk",
        speed: w.robotTalkSpeed ?? 1.2,
        suitColor: accent || "#1d4ed8",
        pantColor: bg || "#1e293b",
        skinColor: w.textColor || "#dca574",
        flip: Boolean(w.robotFlip),
      });
      if (threeCanvas) {
        ctx.save();
        ctx.drawImage(threeCanvas, 0, 0, rect.w, rect.h);
        ctx.restore();
      }
    } else if (w.type === "robot3d") {
      const imgUrl = w.mediaUrl || "/assets/robot-3d.png";
      const img = getWidgetImg(imgUrl);
      const motion = w.robotMotion || "talk";
      const talkOn = w.robotTalk !== false;
      const talkSpeed = w.robotTalkSpeed ?? 1.4;
      const glow = w.robotGlow || accent || "#22D3EE";
      const flip = !!w.robotFlip;
      const t = elapsed;

      // 3D motion offsets
      let mx = 0;
      let my = 0;
      let rot = 0;
      let scX = 1;
      let scY = 1;

      if (motion === "float") {
        my = Math.sin(t * 2.2) * unit * 0.032;
        rot = Math.sin(t * 1.3) * 0.028;
      } else if (motion === "talk") {
        my = Math.sin(t * 4.5 * talkSpeed) * unit * 0.014;
        rot = Math.sin(t * 2.1 * talkSpeed) * 0.025;
        const breath = Math.sin(t * 3.8 * talkSpeed) * 0.018;
        scX = 1 + breath * 0.5;
        scY = 1 - breath * 0.4;
      } else if (motion === "wave") {
        rot = Math.sin(t * 3.2) * 0.075;
        my = -Math.abs(Math.sin(t * 3.2)) * unit * 0.018;
      } else if (motion === "bounce") {
        const hop = Math.abs(Math.sin(t * 4.0));
        my = -hop * unit * 0.055;
        scX = 1 + (1 - hop) * 0.04;
        scY = 1 - (1 - hop) * 0.035;
      } else if (motion === "patrol") {
        mx = Math.sin(t * 1.35) * rect.w * 0.14;
        my = -Math.abs(Math.sin(t * 5.2)) * unit * 0.016;
        rot = Math.cos(t * 1.35) * 0.045;
      } else {
        // idle
        const b = Math.sin(t * 1.8) * 0.012;
        scX = 1 + b;
        scY = 1 - b * 0.5;
      }

      // Compute aspect-fit box for the robot
      const aspect = img && img.complete && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1;
      const speechReserve = w.robotSpeech?.trim() ? rect.h * 0.18 : 0;
      const availH = Math.max(40, rect.h - speechReserve);
      let drawW = rect.w * 0.92;
      let drawH = drawW / aspect;
      if (drawH > availH * 0.94) {
        drawH = availH * 0.94;
        drawW = drawH * aspect;
      }
      const centerX = rect.w / 2 + mx;
      const centerY = speechReserve + availH * 0.52 + my;

      // Ground shadow under feet
      const shadowScale = clamp01(1 - (-my) / (unit * 0.25));
      ctx.save();
      ctx.fillStyle = `rgba(0, 0, 0, ${0.32 * shadowScale})`;
      ctx.beginPath();
      ctx.ellipse(
        centerX,
        speechReserve + availH * 0.94,
        drawW * 0.28 * shadowScale,
        drawH * 0.032 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();

      // Draw Robot Actor
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rot);
      ctx.scale(flip ? -scX : scX, scY);

      // Soft ambient neon aura behind robot
      const aura = ctx.createRadialGradient(0, -drawH * 0.12, drawW * 0.05, 0, -drawH * 0.12, drawW * 0.42);
      aura.addColorStop(0, `${glow}33`);
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -drawH * 0.12, drawW * 0.42, 0, Math.PI * 2);
      ctx.fill();

      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        // Placeholder silhouette while loading
        ctx.fillStyle = `${glow}44`;
        roundRect(ctx, -drawW * 0.25, -drawH * 0.4, drawW * 0.5, drawH * 0.8, 24 * s);
        ctx.fill();
      }

      // Dynamic chest core pulse
      const chestPulse = 0.5 + 0.5 * Math.sin(t * (talkOn ? 5.2 : 2.2) * talkSpeed);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const chestR = drawW * (0.045 + chestPulse * 0.012);
      const chestGrad = ctx.createRadialGradient(0, -drawH * 0.055, 0, 0, -drawH * 0.055, chestR * 1.9);
      chestGrad.addColorStop(0, `${glow}CC`);
      chestGrad.addColorStop(0.5, `${glow}44`);
      chestGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = chestGrad;
      ctx.beginPath();
      ctx.arc(0, -drawH * 0.055, chestR * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Animated Lip-Sync digital visor mouth inside robot face screen
      if (talkOn) {
        const mouthY = -drawH * 0.205;
        const mouthW = drawW * 0.13;
        const bars = 7;
        const barW = Math.max(2 * s, (mouthW / bars) * 0.56);
        const gap = mouthW / bars;
        ctx.save();
        ctx.shadowColor = glow;
        ctx.shadowBlur = 10 * s;
        ctx.fillStyle = "#FFFFFF";
        for (let i = 0; i < bars; i++) {
          const distFromCenter = Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2);
          const env = 1 - distFromCenter * 0.45;
          const wave =
            0.3 +
            0.7 *
              Math.abs(
                Math.sin(t * 9.5 * talkSpeed + i * 1.15) *
                  Math.cos(t * 4.2 * talkSpeed - i * 0.6)
              );
          const bh = Math.max(2.5 * s, drawH * 0.032 * wave * env);
          const bx = -mouthW / 2 + i * gap + (gap - barW) / 2;
          roundRect(ctx, bx, mouthY - bh / 2, barW, bh, barW / 2);
          ctx.fill();
        }
        ctx.restore();
      } else {
        // Calm glowing smile bar when muted/idle
        ctx.save();
        ctx.strokeStyle = glow;
        ctx.lineWidth = Math.max(2 * s, drawW * 0.009);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, -drawH * 0.218, drawW * 0.042, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // Subtle eye-blink visor overlay
      const blinkCycle = t % 3.8;
      if (blinkCycle > 3.64) {
        const blinkAmt = Math.sin(((blinkCycle - 3.64) / 0.16) * Math.PI);
        ctx.save();
        ctx.fillStyle = `rgba(12, 18, 28, ${0.88 * blinkAmt})`;
        const eyeY = -drawH * 0.28;
        const eyeW = drawW * 0.088;
        const eyeH = drawH * 0.055 * blinkAmt;
        roundRect(ctx, -drawW * 0.12 - eyeW / 2, eyeY - eyeH / 2, eyeW, eyeH, 8 * s);
        ctx.fill();
        roundRect(ctx, drawW * 0.055 - eyeW / 2, eyeY - eyeH / 2, eyeW, eyeH, 8 * s);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();

      // Optional floating speech bubble above robot
      if (w.robotSpeech && w.robotSpeech.trim()) {
        const bubW = rect.w * 0.9;
        const bubH = speechReserve * 0.82;
        const bubX = (rect.w - bubW) / 2;
        const bubY = 4 * s;
        ctx.save();
        ctx.fillStyle = "rgba(8, 16, 30, 0.88)";
        ctx.strokeStyle = glow;
        ctx.lineWidth = Math.max(2 * s, 2.2 * s);
        roundRect(ctx, bubX, bubY, bubW, bubH, Math.min(18 * s, bubH * 0.45));
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${Math.max(12, bubH * 0.36 * fs)}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(w.robotSpeech.trim(), rect.w / 2, bubY + bubH / 2 + 1 * s, bubW - 18 * s);
        ctx.restore();
      }
    } else if (w.type === "calendar3d") {
      // 30-Day 3D Calendar Checklist Board with animated green tick marks
      const totalDays = Math.max(1, Math.min(30, Math.round(w.numberTo ?? 30)));
      const cols = 6;
      const rows = Math.ceil(totalDays / cols);
      const showTicks = w.sealTick !== false;
      const labels = w.points || [];

      const padX = rect.w * 0.032;
      const headerH = rect.h * 0.16;
      const boardR = Math.min(rect.w, rect.h) * 0.026;

      // Board shadow + cream paper base
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.38)";
      ctx.shadowBlur = Math.max(10, 20 * s);
      ctx.shadowOffsetY = Math.max(5, 10 * s);
      ctx.fillStyle = w.bgColor || "#F5F0E6";
      roundRect(ctx, 0, headerH * 0.12, rect.w, rect.h - headerH * 0.12, boardR);
      ctx.fill();
      ctx.restore();

      // Subtle board border
      ctx.strokeStyle = "rgba(15, 23, 42, 0.14)";
      ctx.lineWidth = Math.max(1, 2 * s);
      roundRect(ctx, 0, headerH * 0.12, rect.w, rect.h - headerH * 0.12, boardR);
      ctx.stroke();

      // Red header banner
      ctx.save();
      ctx.fillStyle = accent || "#DC2626";
      roundRect(ctx, 0, headerH * 0.12, rect.w, headerH * 0.92, boardR);
      ctx.fill();
      // Flatten bottom corners of header
      ctx.fillRect(0, headerH * 0.62, rect.w, headerH * 0.42);
      // Bottom gloss line on header
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(0, headerH * 0.98, rect.w, Math.max(2, 4 * s));
      ctx.restore();

      // Metallic silver calendar rings
      const ringXs = [rect.w * 0.2, rect.w * 0.8];
      for (const rx of ringXs) {
        const ringW = Math.max(5, rect.w * 0.012);
        const ringH = headerH * 0.36;
        const ringGrad = ctx.createLinearGradient(rx - ringW, 0, rx + ringW, 0);
        ringGrad.addColorStop(0, "#64748B");
        ringGrad.addColorStop(0.5, "#F8FAFC");
        ringGrad.addColorStop(1, "#475569");
        ctx.fillStyle = ringGrad;
        roundRect(ctx, rx - ringW / 2, 0, ringW, ringH, ringW / 2);
        ctx.fill();
      }

      // Header title
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `900 ${Math.max(14, headerH * 0.46 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(w.title || "30 ದಿನ", rect.w / 2, headerH * 0.58, rect.w - padX * 4);

      // Grid area
      const gridTop = headerH * 1.18;
      const gridBottom = rect.h - rect.h * 0.04;
      const gridW = rect.w - padX * 2;
      const gridH = Math.max(20, gridBottom - gridTop);
      const gapX = gridW * 0.014;
      const gapY = gridH * 0.028;
      const cellW = (gridW - gapX * (cols - 1)) / cols;
      const cellH = (gridH - gapY * (rows - 1)) / rows;
      const cellR = Math.min(cellW, cellH) * 0.1;

      // Color bands matching reference screenshot
      const tileColor = (d: number) => {
        if (d <= 7) return "#FDE047"; // Yellow
        if (d <= 14) return "#86D8BE"; // Mint green
        if (d <= 21) return "#F5A962"; // Warm peach/orange
        if (d <= 28) return "#B4C8EE"; // Soft blue
        return "#F4B6C2"; // Soft pink
      };

      // Animated tick progress across widget duration
      const tickAnimSpan = Math.max(1.2, dur * 0.85);
      const tickStep = tickAnimSpan / totalDays;

      for (let i = 0; i < totalDays; i++) {
        const day = i + 1;
        const r = Math.floor(i / cols);
        const c = i % cols;
        const cx = padX + c * (cellW + gapX);
        const cy = gridTop + r * (cellH + gapY);
        const fill = tileColor(day);

        // 3D bevel drop shadow
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        roundRect(ctx, cx, cy + Math.max(2, cellH * 0.05), cellW, cellH, cellR);
        ctx.fill();

        // Tile body
        ctx.fillStyle = fill;
        roundRect(ctx, cx, cy, cellW, cellH, cellR);
        ctx.fill();

        // Crisp dark border
        ctx.strokeStyle = "rgba(31, 18, 9, 0.55)";
        ctx.lineWidth = Math.max(1, 1.4 * s);
        roundRect(ctx, cx, cy, cellW, cellH, cellR);
        ctx.stroke();

        // Day number & custom label
        const label = (labels[i] || "").trim();
        ctx.fillStyle = w.textColor || "#1F1209";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        if (label) {
          ctx.font = `900 ${Math.max(10, cellH * 0.28 * fs)}px ${font}`;
          ctx.fillText(String(day), cx + cellW * 0.44, cy + cellH * 0.34);
          ctx.font = `800 ${Math.max(8, cellH * 0.23 * fs)}px ${font}`;
          ctx.fillText(label, cx + cellW * 0.5, cy + cellH * 0.72, cellW * 0.88);
        } else {
          ctx.font = `900 ${Math.max(12, cellH * 0.42 * fs)}px ${font}`;
          ctx.fillText(String(day), cx + cellW * 0.48, cy + cellH * 0.55);
        }

        // Animated Green 3D Tick Mark ✓
        if (showTicks) {
          const tickLocal = clamp01((elapsed - i * tickStep) / Math.max(0.18, tickStep * 1.4));
          if (tickLocal > 0.02) {
            // Elastic pop scale
            const pop =
              tickLocal < 0.7
                ? (tickLocal / 0.7) * 1.18
                : 1.18 - ((tickLocal - 0.7) / 0.3) * 0.18;
            const tx = cx + cellW * 0.8;
            const ty = cy + cellH * 0.24;
            const ts = Math.min(cellW, cellH) * 0.24 * pop;

            ctx.save();
            ctx.translate(tx, ty);
            // Outer dark outline
            ctx.strokeStyle = "#14532D";
            ctx.lineWidth = Math.max(3, ts * 0.48);
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.beginPath();
            ctx.moveTo(-ts * 0.65, 0);
            ctx.lineTo(-ts * 0.12, ts * 0.52);
            ctx.lineTo(ts * 0.75, -ts * 0.55);
            ctx.stroke();

            // Bright green inner tick
            ctx.strokeStyle = "#22C55E";
            ctx.lineWidth = Math.max(1.8, ts * 0.3);
            ctx.beginPath();
            ctx.moveTo(-ts * 0.65, 0);
            ctx.lineTo(-ts * 0.12, ts * 0.52);
            ctx.lineTo(ts * 0.75, -ts * 0.55);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    } else if (w.type === "notebook3d") {
      // 3D Open Hardcover Notebook with animated Pen Writing + 3D Page Flip
      const coverColor = accent || "#1E40AF";
      const paperColor = w.bgColor || "#FFFDF7";
      const inkColor = w.textColor || "#1E3A8A";
      const showPen = w.sealTick !== false;
      const enableFlip = w.sealGlow !== false;
      const coverOnly = w.badgeText === "cover";

      const openDur = Math.max(0.5, dur * 0.16);
      const openP = clamp01(elapsed / openDur);

      const pad = Math.min(rect.w, rect.h) * 0.032;
      const coverR = Math.min(rect.w, rect.h) * 0.034;

      ctx.save();
      // Subtle smooth settle when appearing
      const settleEase = 1 - Math.pow(1 - openP, 3);
      ctx.translate(rect.w / 2, rect.h / 2);
      ctx.scale(0.94 + 0.06 * settleEase, 0.94 + 0.06 * settleEase);
      ctx.translate(-rect.w / 2, -rect.h / 2);

      if (coverOnly) {
        // SINGLE FRONT LEATHER COVER PAGE (Clean executive portrait book!)
        const bookW = Math.min(rect.w * 0.72, rect.h * 0.78);
        const bookH = rect.h * 0.96;
        const bx = (rect.w - bookW) / 2;
        const by = (rect.h - bookH) / 2;

        // Stacked page thickness peeking on right edge
        for (let st = 3; st >= 1; st--) {
          const off = st * Math.max(2, 3.2 * s);
          ctx.fillStyle = st % 2 === 0 ? "#E2E8F0" : "#CBD5E1";
          roundRect(ctx, bx + off, by + off * 0.4, bookW, bookH - off * 0.8, coverR * 0.85);
          ctx.fill();
        }

        // Rich leather hardcover with drop shadow
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.48)";
        ctx.shadowBlur = Math.max(16, 28 * s);
        ctx.shadowOffsetY = Math.max(8, 14 * s);
        const cGrad = ctx.createLinearGradient(bx, by, bx + bookW, by + bookH);
        cGrad.addColorStop(0, coverColor);
        cGrad.addColorStop(0.55, "#0F172A");
        cGrad.addColorStop(1, coverColor);
        ctx.fillStyle = cGrad;
        roundRect(ctx, bx, by, bookW, bookH, coverR);
        ctx.fill();
        ctx.restore();

        // Left spine crease highlight & shadow
        const spW = Math.max(12, bookW * 0.09);
        const spGrad = ctx.createLinearGradient(bx, 0, bx + spW, 0);
        spGrad.addColorStop(0, "rgba(0,0,0,0.45)");
        spGrad.addColorStop(0.65, "rgba(255,255,255,0.12)");
        spGrad.addColorStop(1, "rgba(0,0,0,0.28)");
        ctx.fillStyle = spGrad;
        roundRect(ctx, bx, by, spW, bookH, coverR);
        ctx.fill();

        // Gold double border frame
        ctx.strokeStyle = "rgba(250, 204, 21, 0.72)";
        ctx.lineWidth = Math.max(1.5, 2.2 * s);
        roundRect(ctx, bx + spW + bookW * 0.07, by + bookH * 0.07, bookW - spW - bookW * 0.14, bookH * 0.86, coverR * 0.45);
        ctx.stroke();

        // Gold foil stitching line
        ctx.save();
        ctx.setLineDash([4 * s, 4 * s]);
        ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
        ctx.lineWidth = Math.max(1, 1.2 * s);
        roundRect(ctx, bx + spW + bookW * 0.1, by + bookH * 0.1, bookW - spW - bookW * 0.2, bookH * 0.8, coverR * 0.3);
        ctx.stroke();
        ctx.restore();

        // Crimson bookmark ribbon peeking at bottom
        const ribX = bx + bookW * 0.56;
        const ribW = Math.max(10, bookW * 0.045);
        ctx.fillStyle = "#DC2626";
        ctx.beginPath();
        ctx.moveTo(ribX - ribW / 2, by + bookH - 4 * s);
        ctx.lineTo(ribX + ribW / 2, by + bookH - 4 * s);
        ctx.lineTo(ribX + ribW / 2, by + bookH + 14 * s);
        ctx.lineTo(ribX, by + bookH + 6 * s);
        ctx.lineTo(ribX - ribW / 2, by + bookH + 14 * s);
        ctx.closePath();
        ctx.fill();

        // Gold foil title & subtitle
        const centerX = bx + spW + (bookW - spW) / 2;
        ctx.fillStyle = "#FACC15";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `900 ${Math.max(18, bookH * 0.11 * fs)}px ${font}`;
        ctx.fillText(w.title || "NOTEBOOK", centerX, by + bookH * 0.44, bookW * 0.68);
        if (w.subtitle) {
          ctx.fillStyle = "rgba(255,255,255,0.8)";
          ctx.font = `700 ${Math.max(11, bookH * 0.048 * fs)}px ${font}`;
          ctx.fillText(w.subtitle, centerX, by + bookH * 0.56, bookW * 0.64);
        }

        // Gold decorative divider line
        ctx.fillStyle = "#FACC15";
        roundRect(ctx, centerX - bookW * 0.12, by + bookH * 0.505, bookW * 0.24, Math.max(2, 3 * s), 2 * s);
        ctx.fill();

        ctx.restore();
      } else {
      const spineX = rect.w / 2;
      const halfW = (rect.w - pad * 2) / 2;

      // Hardcover shadow & rich leather base
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.48)";
      ctx.shadowBlur = Math.max(16, 30 * s);
      ctx.shadowOffsetY = Math.max(8, 16 * s);
      const coverGrad = ctx.createLinearGradient(0, 0, rect.w, rect.h);
      coverGrad.addColorStop(0, coverColor);
      coverGrad.addColorStop(0.5, "#0F172A");
      coverGrad.addColorStop(1, coverColor);
      ctx.fillStyle = coverGrad;
      roundRect(ctx, 0, 0, rect.w, rect.h, coverR);
      ctx.fill();
      ctx.restore();

      // Subtle gold executive stitching border on cover
      ctx.save();
      ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
      ctx.lineWidth = Math.max(1, 1.5 * s);
      ctx.setLineDash([5 * s, 4 * s]);
      roundRect(ctx, pad * 0.35, pad * 0.35, rect.w - pad * 0.7, rect.h - pad * 0.7, coverR * 0.85);
      ctx.stroke();
      ctx.restore();

      const pageX = pad;
      const pageY = pad * 0.85;
      const pageW = rect.w - pad * 2;
      const pageH = rect.h - pad * 2.05;

      // 3D stacked page-thickness layers underneath both sides
      for (let st = 3; st >= 1; st--) {
        const off = st * Math.max(1.5, 2.2 * s);
        ctx.fillStyle = st % 2 === 0 ? "#E2E8F0" : "#CBD5E1";
        roundRect(ctx, pageX - off * 0.35, pageY + off * 0.7, pageW + off * 0.7, pageH, coverR * 0.5);
        ctx.fill();
      }

      // Left & Right warm ivory executive paper pages
      const pageGrad = ctx.createLinearGradient(pageX, 0, pageX + pageW, 0);
      pageGrad.addColorStop(0, "#F8F4EC");
      pageGrad.addColorStop(0.46, paperColor);
      pageGrad.addColorStop(0.5, "#E8E2D5");
      pageGrad.addColorStop(0.54, paperColor);
      pageGrad.addColorStop(1, "#F8F4EC");
      ctx.fillStyle = pageGrad;
      roundRect(ctx, pageX, pageY, pageW, pageH, coverR * 0.5);
      ctx.fill();

      // Center spine depth gradient
      const spineGrad = ctx.createLinearGradient(spineX - halfW * 0.16, 0, spineX + halfW * 0.16, 0);
      spineGrad.addColorStop(0, "rgba(0,0,0,0)");
      spineGrad.addColorStop(0.4, "rgba(15,23,42,0.14)");
      spineGrad.addColorStop(0.5, "rgba(15,23,42,0.34)");
      spineGrad.addColorStop(0.6, "rgba(15,23,42,0.14)");
      spineGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = spineGrad;
      ctx.fillRect(spineX - halfW * 0.16, pageY, halfW * 0.32, pageH);

      // Executive stitched silver binding rings along spine
      const ringCount = 8;
      for (let ri = 0; ri < ringCount; ri++) {
        const ry = pageY + (pageH / (ringCount + 1)) * (ri + 1);
        const rw = Math.max(10, pageW * 0.036);
        const rh = Math.max(3, 5 * s);
        const rGrad = ctx.createLinearGradient(spineX - rw / 2, 0, spineX + rw / 2, 0);
        rGrad.addColorStop(0, "#475569");
        rGrad.addColorStop(0.5, "#F8FAFC");
        rGrad.addColorStop(1, "#475569");
        ctx.fillStyle = rGrad;
        roundRect(ctx, spineX - rw / 2, ry - rh / 2, rw, rh, rh / 2);
        ctx.fill();
      }

      // Crimson & gold silk bookmark ribbon hanging neatly at top spine
      ctx.save();
      const ribW = Math.max(6, pageW * 0.018);
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.moveTo(spineX - ribW / 2, 0);
      ctx.lineTo(spineX + ribW / 2, 0);
      ctx.lineTo(spineX + ribW / 2, pageY + pageH * 0.18);
      ctx.lineTo(spineX, pageY + pageH * 0.145);
      ctx.lineTo(spineX - ribW / 2, pageY + pageH * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Horizontal ruled lines (both pages)
      const lineCount = 11;
      const lineGap = (pageH * 0.84) / lineCount;
      const firstLineY = pageY + pageH * 0.14;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = Math.max(1, 1.1 * s);
      for (let i = 0; i <= lineCount; i++) {
        const ly = firstLineY + i * lineGap;
        ctx.beginPath();
        ctx.moveTo(pageX + 4 * s, ly);
        ctx.lineTo(pageX + pageW - 4 * s, ly);
        ctx.stroke();
      }

      // Red vertical margin line on right page
      const marginX = spineX + halfW * 0.13;
      ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
      ctx.lineWidth = Math.max(1, 1.5 * s);
      ctx.beginPath();
      ctx.moveTo(marginX, pageY);
      ctx.lineTo(marginX, pageY + pageH);
      ctx.stroke();

      // Determine Writing -> Page Flip timing
      const writeStart = openDur * 0.92;
      const writeSpan = enableFlip
        ? Math.max(0.8, dur * 0.56)
        : Math.max(0.8, dur - writeStart - 0.1);
      const flipStart = writeStart + writeSpan + 0.12;
      const flipDur = Math.max(0.6, dur * 0.2);
      const flipP = enableFlip ? clamp01((elapsed - flipStart) / flipDur) : 0;

      // Build lines to write on right page
      const allLines = [
        ...(w.title ? [w.title] : []),
        ...(w.points || []).filter((p) => p.trim().length > 0),
      ];
      const totalChars = Math.max(
        1,
        allLines.reduce((acc, ln) => acc + ln.length, 0)
      );
      const writeP = clamp01((elapsed - writeStart) / writeSpan);
      let charsLeft = Math.floor(writeP * totalChars);

      const textStartX = marginX + halfW * 0.06;
      const maxTextW = spineX + halfW - textStartX - pad;

      let penX = textStartX;
      let penY = firstLineY;
      let penActive = false;

      ctx.save();
      ctx.fillStyle = inkColor;
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";

      for (let idx = 0; idx < allLines.length; idx++) {
        const line = allLines[idx];
        const isHeading = idx === 0 && !!w.title;
        const fSize = Math.max(
          11,
          (isHeading ? lineGap * 0.72 : lineGap * 0.54) * fs
        );
        ctx.font = `${isHeading ? "900" : "800"} ${fSize}px ${font}`;
        const baselineY = firstLineY + (idx + (isHeading ? 0 : 0.7)) * lineGap * 1.35 - 3 * s;
        if (baselineY > pageY + pageH - 6 * s) break;

        if (charsLeft <= 0) break;
        const shown = line.slice(0, Math.min(line.length, charsLeft));
        ctx.fillText(shown, textStartX, baselineY, maxTextW);

        if (charsLeft <= line.length) {
          const wMeasure = Math.min(maxTextW, ctx.measureText(shown).width);
          penX = textStartX + wMeasure;
          penY = baselineY - fSize * 0.12;
          penActive = true;
        }
        charsLeft -= line.length;
      }
      ctx.restore();

      // Animated 3D Executive Pen following the exact writing cursor!
      if (showPen && writeP > 0 && flipP < 0.05) {
        const wobbleX = penActive ? Math.cos(elapsed * 32) * 1.4 * s : 0;
        const wobbleY = penActive ? Math.sin(elapsed * 28) * 2.2 * s : Math.sin(elapsed * 3) * 1.2 * s;
        const px = penX + 2 * s + wobbleX;
        const py = penY + wobbleY;
        const penLen = Math.max(58, halfW * 0.54);
        const penThick = Math.max(8, penLen * 0.115);

        ctx.save();
        ctx.translate(px, py);
        // Subtle ink dot glow right at the nib while writing
        if (penActive) {
          ctx.fillStyle = inkColor;
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(3, 5 * s), 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        // Pen shadow on paper
        ctx.save();
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.beginPath();
        ctx.ellipse(penLen * 0.36, 12 * s, penLen * 0.4, penThick * 0.48, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Tilt pen realistically with slight writing rhythm
        ctx.rotate(-0.44 + (penActive ? Math.sin(elapsed * 24) * 0.032 : 0));

        // Brushed silver tip cone
        ctx.fillStyle = "#CBD5E1";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(penThick * 1.45, -penThick * 0.48);
        ctx.lineTo(penThick * 1.45, penThick * 0.48);
        ctx.closePath();
        ctx.fill();

        // Fine dark nib point
        ctx.fillStyle = "#0F172A";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(penThick * 0.45, -penThick * 0.16);
        ctx.lineTo(penThick * 0.45, penThick * 0.16);
        ctx.closePath();
        ctx.fill();

        // Gold grip collar ring
        ctx.fillStyle = "#FACC15";
        ctx.fillRect(penThick * 1.38, -penThick * 0.5, penThick * 0.22, penThick);

        // Glossy executive pen barrel
        const barrelGrad = ctx.createLinearGradient(0, -penThick / 2, 0, penThick / 2);
        barrelGrad.addColorStop(0, "#60A5FA");
        barrelGrad.addColorStop(0.35, coverColor);
        barrelGrad.addColorStop(0.85, "#0F172A");
        barrelGrad.addColorStop(1, "#334155");
        ctx.fillStyle = barrelGrad;
        roundRect(ctx, penThick * 1.6, -penThick / 2, penLen * 0.68, penThick, 2 * s);
        ctx.fill();

        // Golden pocket clip along top barrel
        ctx.fillStyle = "#FACC15";
        roundRect(ctx, penThick * 1.6 + penLen * 0.36, -penThick * 0.72, penLen * 0.3, penThick * 0.22, penThick * 0.1);
        ctx.fill();

        // Brushed silver rear cap
        ctx.fillStyle = "#E2E8F0";
        roundRect(ctx, penThick * 1.6 + penLen * 0.68, -penThick / 2, penLen * 0.16, penThick, penThick * 0.3);
        ctx.fill();
        ctx.restore();
      }

      // 3D Page Flip / Turn Animation (smooth curved page sweep across spine!)
      if (enableFlip && flipP > 0 && flipP < 1) {
        const ep = flipP < 0.5 ? 2 * flipP * flipP : 1 - Math.pow(-2 * flipP + 2, 2) / 2;
        const angle = ep * Math.PI; // 0 -> PI
        const cosA = Math.cos(angle);
        const turnW = Math.max(2, halfW * Math.abs(cosA));
        const drawLeft = cosA >= 0;
        const lift = Math.sin(angle) * Math.min(18 * s, pageH * 0.055);
        const edgeX = drawLeft ? spineX + turnW : spineX - turnW;

        ctx.save();
        // Soft curved cast shadow on underlying page
        ctx.fillStyle = `rgba(15,23,42,${0.22 * Math.sin(angle)})`;
        ctx.beginPath();
        ctx.moveTo(spineX, pageY);
        ctx.quadraticCurveTo(spineX + (edgeX - spineX) * 0.5, pageY - lift * 0.3, edgeX + (drawLeft ? 10 * s : -10 * s), pageY + 6 * s);
        ctx.lineTo(edgeX + (drawLeft ? 10 * s : -10 * s), pageY + pageH + 4 * s);
        ctx.quadraticCurveTo(spineX + (edgeX - spineX) * 0.5, pageY + pageH + 4 * s, spineX, pageY + pageH);
        ctx.closePath();
        ctx.fill();

        // Turning page face with realistic fold gradient & curved top/bottom lift
        const pGrad = ctx.createLinearGradient(
          drawLeft ? spineX : spineX - turnW,
          0,
          drawLeft ? spineX + turnW : spineX,
          0
        );
        pGrad.addColorStop(0, drawLeft ? "#E2E8F0" : paperColor);
        pGrad.addColorStop(1, drawLeft ? paperColor : "#CBD5E1");
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.moveTo(spineX, pageY);
        ctx.quadraticCurveTo(spineX + (edgeX - spineX) * 0.5, pageY - lift, edgeX, pageY - lift * 0.35);
        ctx.lineTo(edgeX, pageY + pageH - lift * 0.35);
        ctx.quadraticCurveTo(spineX + (edgeX - spineX) * 0.5, pageY + pageH + lift * 0.35, spineX, pageY + pageH);
        ctx.closePath();
        ctx.fill();

        // Soft edge highlight
        ctx.strokeStyle = "rgba(15,23,42,0.16)";
        ctx.lineWidth = Math.max(1, 1.4 * s);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore(); // End open notebook transform
      } // End else (!coverOnly)
    } else if (
      drawDocWidget3d(ctx, w, rect, elapsed, dur, s, font, accent, fg, fs)
    ) {
      // Rendered by docWidgets3d module
    } else if (w.type === "timer") {
      const from = w.numberFrom ?? 10;
      const to = w.numberTo ?? 0;
      const p = clamp01(elapsed / Math.max(1, dur));
      const cur = Math.max(0, Math.round(from + (to - from) * p));
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      ctx.font = `700 ${Math.max(11, rect.h * 0.14 * fs)}px ${font}`;
      ctx.fillText(w.title, rect.w / 2, rect.h * 0.26);
      ctx.fillStyle = accent;
      ctx.font = `900 ${Math.max(22, rect.h * 0.44 * fs)}px ${font}`;
      ctx.fillText(String(cur).padStart(2, "0"), rect.w / 2, rect.h * 0.62);
    }

    ctx.restore();
  }
}
