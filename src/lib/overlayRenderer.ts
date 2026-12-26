import { TextAnimation, TextLayer, WidgetLayer } from "@/types/reel";

interface AnimState {
  alpha: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  glowMult: number;
  visibleTextRatio: number;
  progress: number; // 0 to 1 across layer lifetime
}

// Cache loaded custom sticker/logo images so Canvas 2D draws smoothly every frame
const imageCache = new Map<string, HTMLImageElement>();

function getCachedImage(url: string): HTMLImageElement | null {
  if (typeof window === "undefined" || !url) return null;
  let img = imageCache.get(url);
  if (!img) {
    img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    imageCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function getAnimState(
  time: number,
  startTime: number,
  endTime: number,
  animation: TextAnimation,
  animSpeed = 1
): AnimState | null {
  if (time < startTime || time > endTime) return null;
  const speed = Math.max(0.25, Math.min(3.5, animSpeed));
  const elapsed = Math.max(0, time - startTime);
  const remaining = Math.max(0, endTime - time);
  const dur = Math.max(0.1, endTime - startTime);
  const progress = Math.max(0, Math.min(1, elapsed / dur));

  const inDur = 0.55 / speed;
  const outDur = 0.35 / speed;

  const tIn = Math.min(1, elapsed / inDur);
  const tOut = remaining < outDur ? Math.max(0, remaining / outDur) : 1;

  const easeOut = 1 - Math.pow(1 - tIn, 3);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const easeBack = 1 + c3 * Math.pow(tIn - 1, 3) + c1 * Math.pow(tIn - 1, 2);

  switch (animation) {
    case "fade":
      return { alpha: easeOut * tOut, offsetX: 0, offsetY: 0, scale: 1, glowMult: 1, visibleTextRatio: 1, progress };
    case "slideUp":
      return { alpha: easeOut * tOut, offsetX: 0, offsetY: (1 - easeOut) * 85, scale: 1, glowMult: 1, visibleTextRatio: 1, progress };
    case "slideLeft":
      return { alpha: easeOut * tOut, offsetX: (1 - easeOut) * 260, offsetY: 0, scale: 1, glowMult: 1, visibleTextRatio: 1, progress };
    case "slideRight":
      return { alpha: easeOut * tOut, offsetX: -(1 - easeOut) * 260, offsetY: 0, scale: 1, glowMult: 1, visibleTextRatio: 1, progress };
    case "pop":
      return { alpha: Math.min(1, tIn * 1.4) * tOut, offsetX: 0, offsetY: 0, scale: 0.35 + 0.65 * easeBack, glowMult: 1, visibleTextRatio: 1, progress };
    case "zoomIn":
      return { alpha: easeOut * tOut, offsetX: 0, offsetY: 0, scale: 2.0 - easeOut, glowMult: 1, visibleTextRatio: 1, progress };
    case "bounce": {
      const idleBounce = elapsed > inDur ? Math.sin((elapsed - inDur) * 5 * speed) * 8 : 0;
      return { alpha: Math.min(1, tIn * 1.5) * tOut, offsetX: 0, offsetY: (1 - easeOut) * -95 + idleBounce, scale: 0.7 + 0.3 * easeBack, glowMult: 1, visibleTextRatio: 1, progress };
    }
    case "wave":
      return {
        alpha: easeOut * tOut,
        offsetX: Math.sin(time * 2.4 * speed) * 14,
        offsetY: Math.cos(time * 3.8 * speed) * 16,
        scale: 1 + Math.sin(time * 3 * speed) * 0.04,
        glowMult: 1.15,
        visibleTextRatio: 1,
        progress,
      };
    case "neonPulse":
      return {
        alpha: easeOut * tOut,
        offsetX: 0,
        offsetY: 0,
        scale: 1 + Math.sin(time * 5 * speed) * 0.04,
        glowMult: 1 + Math.abs(Math.sin(time * 6 * speed)) * 1.4,
        visibleTextRatio: 1,
        progress,
      };
    case "typewriter": {
      const ratio = Math.min(1, elapsed / (1.15 / speed));
      return { alpha: tOut, offsetX: 0, offsetY: 0, scale: 1, glowMult: 1, visibleTextRatio: ratio, progress };
    }
    case "none":
    default:
      return { alpha: tOut, offsetX: 0, offsetY: 0, scale: 1, glowMult: 1, visibleTextRatio: 1, progress };
  }
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace("#", "");
  if (cleaned.length !== 6) return `rgba(0,0,0,${alpha})`;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function drawTextLayers(
  ctx: CanvasRenderingContext2D,
  texts: TextLayer[],
  time: number,
  width: number,
  height: number,
  selectedId?: string | null
) {
  const uiScale = Math.min(width, height) / 1080;

  for (const layer of texts) {
    const anim = getAnimState(time, layer.startTime, layer.endTime, layer.animation, layer.animSpeed || 1);
    if (!anim) continue;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, anim.alpha));

    // Smooth Start X/Y -> End X/Y motion path when enabled
    const easePath = 1 - Math.pow(1 - anim.progress, 2);
    const curX = layer.moveEnabled
      ? layer.x + ((layer.endX ?? layer.x) - layer.x) * easePath
      : layer.x;
    const curY = layer.moveEnabled
      ? layer.y + ((layer.endY ?? layer.y) - layer.y) * easePath
      : layer.y;

    const cx = curX * width + anim.offsetX * uiScale;
    const cy = curY * height + anim.offsetY * uiScale;

    ctx.translate(cx, cy);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.scale(anim.scale * uiScale, anim.scale * uiScale);

    const weight = layer.bold ? "800" : "500";
    ctx.font = `${weight} ${layer.fontSize}px ${layer.fontFamily}`;
    ctx.textAlign = layer.align;
    ctx.textBaseline = "middle";

    const fullText = layer.text || "";
    const shownCount = Math.max(1, Math.ceil(fullText.length * anim.visibleTextRatio));
    const displayText =
      layer.animation === "typewriter" ? fullText.slice(0, shownCount) : fullText;

    const lines = displayText.split("\n");
    const lineHeight = layer.fontSize * 1.24;
    const maxWidth = lines.reduce(
      (max, line) => Math.max(max, ctx.measureText(line).width),
      0
    );
    const totalHeight = lines.length * lineHeight;

    const padX = layer.fontSize * 0.52;
    const padY = layer.fontSize * 0.3;

    if (layer.pill && displayText.trim().length > 0) {
      const boxW = maxWidth + padX * 2;
      const boxH = totalHeight + padY * 1.4;
      let boxX = -boxW / 2;
      if (layer.align === "left") boxX = -padX;
      if (layer.align === "right") boxX = -maxWidth - padX;
      const boxY = -boxH / 2;

      roundRectPath(ctx, boxX, boxY, boxW, boxH, Math.min(28, boxH / 2));
      ctx.fillStyle = hexToRgba(layer.bgColor, layer.bgOpacity);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.stroke();
    }

    if (layer.shadow) {
      ctx.shadowColor = layer.glowStrength > 0 ? layer.glowColor : "rgba(0,0,0,0.7)";
      ctx.shadowBlur = (layer.glowStrength > 0 ? layer.glowStrength : 18) * anim.glowMult;
      ctx.shadowOffsetY = 4;
    }

    // Fill style: Solid or Pro Gradient Text
    if (layer.useGradient && layer.gradientColor) {
      const grad = ctx.createLinearGradient(-maxWidth / 2, 0, maxWidth / 2, 0);
      grad.addColorStop(0, layer.color);
      grad.addColorStop(1, layer.gradientColor);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = layer.color;
    }

    lines.forEach((line, idx) => {
      const yOffset = (idx - (lines.length - 1) / 2) * lineHeight;
      if (layer.strokeWidth && layer.strokeWidth > 0) {
        ctx.lineWidth = layer.strokeWidth;
        ctx.strokeStyle = layer.strokeColor || "#000000";
        ctx.strokeText(line, 0, yOffset);
      }
      ctx.fillText(line, 0, yOffset);
    });

    if (selectedId && selectedId === layer.id) {
      ctx.shadowBlur = 0;
      const boxW = Math.max(120, maxWidth + padX * 2 + 16);
      const boxH = Math.max(60, totalHeight + padY * 1.4 + 16);
      roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 16);
      ctx.strokeStyle = "#00d4ff";
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }
}

export function drawWidgetLayers(
  ctx: CanvasRenderingContext2D,
  widgets: WidgetLayer[],
  time: number,
  duration: number,
  width: number,
  height: number,
  selectedId?: string | null
) {
  const uiScale = Math.min(width, height) / 1080;

  for (const w of widgets) {
    const anim = getAnimState(time, w.startTime, w.endTime, w.animation, w.animSpeed || 1);
    if (!anim) continue;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, anim.alpha));

    // Smooth Start X/Y -> End X/Y motion path for Widgets & Custom Uploaded Stickers!
    const curX = w.moveEnabled
      ? w.x + ((w.endX ?? w.x) - w.x) * anim.progress
      : w.x;
    const curY = w.moveEnabled
      ? w.y + ((w.endY ?? w.y) - w.y) * anim.progress
      : w.y;

    const cx = curX * width + anim.offsetX * uiScale;
    const cy = curY * height + anim.offsetY * uiScale;

    ctx.translate(cx, cy);
    const spinDeg = (w.spinSpeed || 0) * time * 60;
    ctx.rotate(((w.rotation + spinDeg) * Math.PI) / 180);
    ctx.scale(w.scale * anim.scale * uiScale, w.scale * anim.scale * uiScale);

    let selW = 300;
    let selH = 100;

    switch (w.type) {
      case "customImage": {
        selW = 240;
        selH = 240;
        const img = w.imageUrl ? getCachedImage(w.imageUrl) : null;
        if (img) {
          const maxSide = 240;
          const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
          const dw = aspect >= 1 ? maxSide : maxSide * aspect;
          const dh = aspect >= 1 ? maxSide / aspect : maxSide;
          selW = dw;
          selH = dh;
          ctx.shadowColor = "rgba(0,0,0,0.45)";
          ctx.shadowBlur = 18;
          ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        }
        break;
      }

      case "ticker": {
        const barW = width / (w.scale * anim.scale * uiScale);
        const barH = 74;
        selW = Math.min(920, barW * 0.9);
        selH = barH;

        ctx.fillStyle = "rgba(6, 10, 24, 0.92)";
        ctx.fillRect(-barW / 2, -barH / 2, barW, barH);
        ctx.fillStyle = w.primaryColor;
        ctx.fillRect(-barW / 2, -barH / 2, barW, 4);
        ctx.fillRect(-barW / 2, barH / 2 - 4, barW, 4);

        ctx.save();
        ctx.beginPath();
        ctx.rect(-barW / 2 + 190, -barH / 2, barW - 210, barH);
        ctx.clip();
        ctx.font = "700 30px 'Noto Sans Kannada', 'Inter', sans-serif";
        const msg = `  ${w.label || "mahitichakra.in • Latest Kannada Updates"}   ●   `;
        const msgW = Math.max(600, ctx.measureText(msg).width);
        const scrollX = -((time * 130 * (w.animSpeed || 1)) % msgW);
        ctx.fillStyle = w.secondaryColor;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(msg, -barW / 2 + 200 + scrollX, 2);
        ctx.fillText(msg, -barW / 2 + 200 + scrollX + msgW, 2);
        ctx.fillText(msg, -barW / 2 + 200 + scrollX + msgW * 2, 2);
        ctx.restore();

        ctx.fillStyle = w.primaryColor;
        ctx.fillRect(-barW / 2, -barH / 2, 185, barH);
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 26px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("● LIVE NEWS", -barW / 2 + 92, 2);
        break;
      }

      case "follow": {
        const boxW = 540;
        const boxH = 104;
        selW = boxW;
        selH = boxH;

        roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 52);
        ctx.fillStyle = "rgba(12, 14, 24, 0.82)";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = hexToRgba(w.primaryColor, 0.85);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(-boxW / 2 + 54, 0, 34, 0, Math.PI * 2);
        const avGrad = ctx.createLinearGradient(-boxW / 2 + 20, -34, -boxW / 2 + 88, 34);
        avGrad.addColorStop(0, w.primaryColor);
        avGrad.addColorStop(1, w.secondaryColor);
        ctx.fillStyle = avGrad;
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 30px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("★", -boxW / 2 + 54, 2);

        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 32px 'Inter', 'Noto Sans Kannada', sans-serif";
        ctx.fillText(w.label || "@mahitichakra", -boxW / 2 + 108, -1);

        const btnW = 166;
        const btnH = 66;
        const pulse = 1 + Math.sin(time * 5) * 0.035;
        ctx.save();
        ctx.translate(boxW / 2 - 102, 0);
        ctx.scale(pulse, pulse);
        roundRectPath(ctx, -btnW / 2, -btnH / 2, btnW, btnH, 33);
        const btnGrad = ctx.createLinearGradient(-btnW / 2, 0, btnW / 2, 0);
        btnGrad.addColorStop(0, w.primaryColor);
        btnGrad.addColorStop(1, w.secondaryColor);
        ctx.fillStyle = btnGrad;
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 24px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(w.sublabel || "FOLLOW", 0, 1);
        ctx.restore();
        break;
      }

      case "like": {
        const boxW = 152;
        const boxH = 178;
        selW = boxW;
        selH = boxH;

        roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 34);
        ctx.fillStyle = "rgba(12, 14, 24, 0.78)";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.stroke();

        const beat = 1 + Math.max(0, Math.sin(time * 6)) * 0.14;
        ctx.save();
        ctx.translate(0, -28);
        ctx.scale(beat, beat);
        ctx.fillStyle = w.primaryColor;
        ctx.font = "700 68px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = w.primaryColor;
        ctx.shadowBlur = 20;
        ctx.fillText("♥", 0, 0);
        ctx.restore();

        ctx.fillStyle = w.secondaryColor;
        ctx.font = "800 30px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(w.label || "24.8K", 0, 38);
        ctx.fillStyle = "rgba(255,255,255,0.68)";
        ctx.font = "600 19px 'Inter', sans-serif";
        ctx.fillText(w.sublabel || "Likes", 0, 68);
        break;
      }

      case "price": {
        const r = 104;
        selW = r * 2.1;
        selH = r * 2.1;

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        const pGrad = ctx.createRadialGradient(-25, -25, 10, 0, 0, r);
        pGrad.addColorStop(0, w.primaryColor);
        pGrad.addColorStop(1, "#3b0a1a");
        ctx.fillStyle = pGrad;
        ctx.shadowColor = w.primaryColor;
        ctx.shadowBlur = 28;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.stroke();

        ctx.fillStyle = "#ffe066";
        ctx.font = "800 26px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(w.sublabel || "OFFER", 0, -34);

        ctx.fillStyle = w.secondaryColor;
        ctx.font = "800 54px 'Bebas Neue', 'Inter', sans-serif";
        ctx.fillText(w.label || "FREE", 0, 18);
        break;
      }

      case "glassCard": {
        const boxW = 660;
        const boxH = 148;
        selW = boxW;
        selH = boxH;

        roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 32);
        ctx.fillStyle = "rgba(12, 16, 30, 0.78)";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = hexToRgba(w.primaryColor, 0.65);
        ctx.stroke();

        roundRectPath(ctx, -boxW / 2 + 22, -boxH / 2 + 28, 10, boxH - 56, 5);
        ctx.fillStyle = w.primaryColor;
        ctx.fill();

        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = w.secondaryColor;
        ctx.font = "800 40px 'Inter', 'Noto Sans Kannada', sans-serif";
        ctx.fillText(w.label || "mahitichakra.in", -boxW / 2 + 54, -18);

        if (w.sublabel) {
          ctx.fillStyle = "rgba(255,255,255,0.78)";
          ctx.font = "500 26px 'Inter', 'Noto Sans Kannada', sans-serif";
          ctx.fillText(w.sublabel, -boxW / 2 + 54, 30);
        }
        break;
      }

      case "progress": {
        const barW = 760;
        const barH = 18;
        selW = barW;
        selH = 80;
        const pct = Math.max(0, Math.min(1, duration > 0 ? time / duration : 0));

        if (w.label) {
          ctx.fillStyle = "rgba(255,255,255,0.88)";
          ctx.font = "700 24px 'Inter', 'Noto Sans Kannada', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(w.label, 0, -30);
        }

        roundRectPath(ctx, -barW / 2, -barH / 2, barW, barH, 9);
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fill();

        if (pct > 0.01) {
          roundRectPath(ctx, -barW / 2, -barH / 2, Math.max(18, barW * pct), barH, 9);
          ctx.fillStyle = w.primaryColor;
          ctx.shadowColor = w.primaryColor;
          ctx.shadowBlur = 14;
          ctx.fill();
        }
        break;
      }

      case "audioViz": {
        const bars = 26;
        const gap = 10;
        const barW = 14;
        const totalW = bars * barW + (bars - 1) * gap;
        selW = totalW + 40;
        selH = 120;

        for (let i = 0; i < bars; i++) {
          const wave =
            Math.abs(Math.sin(time * 7 * (w.animSpeed || 1) + i * 0.55)) * 0.65 +
            Math.abs(Math.cos(time * 4.5 + i * 0.35)) * 0.35;
          const h = 18 + wave * 74;
          const x = -totalW / 2 + i * (barW + gap);
          const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
          grad.addColorStop(0, w.primaryColor);
          grad.addColorStop(1, w.secondaryColor);
          roundRectPath(ctx, x, -h / 2, barW, h, 7);
          ctx.fillStyle = grad;
          ctx.fill();
        }
        break;
      }

      case "countdown": {
        const boxW = 360;
        const boxH = 144;
        selW = boxW;
        selH = boxH;

        roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 30);
        ctx.fillStyle = "rgba(15, 10, 26, 0.85)";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = w.primaryColor;
        ctx.stroke();

        const secsLeft = Math.max(0, Math.ceil(duration - time));
        const mm = String(Math.floor(secsLeft / 60)).padStart(2, "0");
        const ss = String(secsLeft % 60).padStart(2, "0");

        ctx.fillStyle = w.secondaryColor;
        ctx.font = "800 24px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(w.label || "COUNTDOWN", 0, -36);

        ctx.fillStyle = "#ffffff";
        ctx.font = "800 66px 'Space Grotesk', 'Inter', monospace";
        ctx.shadowColor = w.primaryColor;
        ctx.shadowBlur = 18;
        ctx.fillText(`${mm}:${ss}`, 0, 22);
        break;
      }

      case "badge": {
        ctx.font = "800 32px 'Inter', 'Noto Sans Kannada', sans-serif";
        const textW = ctx.measureText(w.label || "NEW").width;
        const boxW = textW + 68;
        const boxH = 74;
        selW = boxW;
        selH = boxH;

        roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 37);
        ctx.fillStyle = w.primaryColor;
        ctx.shadowColor = w.primaryColor;
        ctx.shadowBlur = 22;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = w.secondaryColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(w.label || "NEW", 0, 2);
        break;
      }

      case "sticker": {
        selW = 140;
        selH = 140;
        ctx.font = "116px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 18;
        ctx.fillText(w.label || "🔥", 0, 4);
        break;
      }
    }

    if (selectedId && selectedId === w.id) {
      ctx.shadowBlur = 0;
      roundRectPath(ctx, -selW / 2 - 12, -selH / 2 - 12, selW + 24, selH + 24, 20);
      ctx.strokeStyle = "#ff3d81";
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }
}
