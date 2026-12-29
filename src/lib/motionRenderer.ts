import {
  CustomTextItem,
  MediaFrameStyle,
  MotionProject,
  MotionSlide,
  PhotoMotion,
  THEME_PALETTES,
  ThemePalette,
} from "@/types/motion";
import { drawSlideWidgets } from "@/lib/widgetRenderer";

const imgCache = new Map<string, HTMLImageElement>();

function getImage(url: string): HTMLImageElement | null {
  if (typeof window === "undefined" || !url) return null;
  let img = imgCache.get(url);
  if (!img) {
    img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    imgCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 4);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  srcW: number,
  srcH: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  motion: PhotoMotion = "none",
  progress = 0
) {
  const srcRatio = srcW / Math.max(1, srcH);
  const dstRatio = dw / Math.max(1, dh);
  let sx = 0,
    sy = 0,
    sw = srcW,
    sh = srcH;
  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) / 2;
  }

  let scale = 1;
  let tx = 0;
  let ty = 0;
  let rot = 0;
  if (motion === "zoomIn") scale = 1 + progress * 0.14;
  else if (motion === "zoomOut") scale = 1.16 - progress * 0.14;
  else if (motion === "panLeft") {
    scale = 1.14;
    tx = (0.5 - progress) * dw * 0.08;
  } else if (motion === "panRight") {
    scale = 1.14;
    tx = (progress - 0.5) * dw * 0.08;
  } else if (motion === "float3d") {
    scale = 1.08 + Math.sin(progress * Math.PI * 2) * 0.04;
    tx = Math.sin(progress * Math.PI * 2) * dw * 0.025;
    ty = Math.cos(progress * Math.PI * 2) * dh * 0.025;
    rot = Math.sin(progress * Math.PI * 2) * 0.018;
  } else if (motion === "rotateZoom") {
    scale = 1.06 + progress * 0.14;
    rot = (progress - 0.5) * 0.055;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();
  const cx = dx + dw / 2 + tx;
  const cy = dy + dh / 2 + ty;
  ctx.translate(cx, cy);
  if (rot !== 0) ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function drawThemeBackground(
  ctx: CanvasRenderingContext2D,
  palette: ThemePalette,
  w: number,
  h: number,
  s: number,
  localTime: number,
  showVignette: boolean,
  customBgColor?: string,
  customBgImageUrl?: string | null
) {
  if (customBgImageUrl) {
    const bgImg = getImage(customBgImageUrl);
    if (bgImg) {
      drawCoverImage(ctx, bgImg, bgImg.naturalWidth, bgImg.naturalHeight, 0, 0, w, h, "none", 0);
      ctx.fillStyle = palette.isDark ? "rgba(0,0,0,0.42)" : "rgba(255,255,255,0.28)";
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = customBgColor || palette.bgBase;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (customBgColor) {
    ctx.fillStyle = customBgColor;
    ctx.fillRect(0, 0, w, h);
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, palette.bgBase);
    bgGrad.addColorStop(1, palette.bgAlt);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);
  }

  if (palette.styleType === "grid") {
    const step = 64 * s;
    ctx.strokeStyle = palette.gridColor;
    ctx.lineWidth = Math.max(1, 1.4 * s);
    ctx.beginPath();
    for (let x = 0; x <= w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  } else if (palette.styleType === "dots") {
    const step = 48 * s;
    ctx.fillStyle = palette.gridColor;
    for (let x = step / 2; x < w; x += step) {
      for (let y = step / 2; y < h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.save();
    const drift = Math.sin(localTime * 0.25) * 28 * s;
    ctx.translate(drift, 0);
    for (let i = -2; i < 6; i++) {
      const bx = i * 320 * s;
      const stripeGrad = ctx.createLinearGradient(bx, 0, bx + 200 * s, h);
      stripeGrad.addColorStop(0, "rgba(255,255,255,0.045)");
      stripeGrad.addColorStop(0.5, "rgba(255,255,255,0.015)");
      stripeGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = stripeGrad;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 150 * s, 0);
      ctx.lineTo(bx - 160 * s, h);
      ctx.lineTo(bx - 310 * s, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Subtle animated ambient floating particles (makes EVERY slide feel alive & cinematic!)
  if (palette.isDark) {
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const seed = i * 71.3;
      const px = (Math.sin(seed + localTime * 0.22) * 0.5 + 0.5) * w;
      const py = h - ((localTime * (22 + (i % 4) * 10) + seed * 19) % (h + 120)) + 60;
      const pr = (2 + (i % 3) * 1.8) * s;
      ctx.globalAlpha = 0.16 + Math.abs(Math.sin(localTime * 1.4 + i)) * 0.22;
      ctx.fillStyle = palette.accent;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    const sheenX = ((localTime * 110 * s) % (w * 1.8)) - w * 0.4;
    const sheen = ctx.createLinearGradient(sheenX - 180 * s, 0, sheenX + 180 * s, h);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(0.5, palette.accent + "12");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Soft documentary ambient glow
  const glow = ctx.createRadialGradient(w * 0.22, h * 0.4, 20, w * 0.22, h * 0.4, w * 0.52);
  glow.addColorStop(0, palette.accent + "1E");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  if (showVignette) {
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.28,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.74
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, palette.isDark ? "rgba(0,0,0,0.52)" : "rgba(150,120,90,0.22)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawWatermarkAndChapter(
  ctx: CanvasRenderingContext2D,
  watermark: string,
  slideIdx: number,
  slideTotal: number,
  showChapter: boolean,
  palette: ThemePalette,
  w: number,
  s: number
) {
  if (watermark) {
    const x = 68 * s;
    const y = 64 * s;
    ctx.save();
    ctx.fillStyle = palette.dotColor;
    ctx.beginPath();
    ctx.arc(x, y, 7.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.watermarkColor;
    ctx.font = `700 ${26 * s}px 'Inter', 'Noto Sans Kannada', sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(watermark, x + 20 * s, y + 1 * s);
    ctx.restore();
  }

  // Top-right 01/02 counter intentionally hidden for clean backgrounds
  void showChapter;
  void slideIdx;
  void slideTotal;
}

let _useFullBlur = false;

function drawAnimatedElement(
  ctx: CanvasRenderingContext2D,
  localTime: number,
  slideDur: number,
  delay: number,
  speed: number,
  style: MotionSlide["transition"],
  s: number,
  drawFn: () => void
) {
  const inDur = 0.7 / Math.max(0.4, speed);
  const outDur = 0.45 / Math.max(0.4, speed);
  const elapsed = localTime - delay;
  const remaining = slideDur - localTime;
  if (elapsed <= 0) return;

  const tIn = Math.min(1, elapsed / inDur);
  const tOut = remaining < outDur ? Math.max(0, remaining / outDur) : 1;
  const eIn = easeOutCubic(tIn);
  const eOut = easeOutCubic(tOut);

  const alpha = Math.max(0, Math.min(1, eIn * eOut));
  if (alpha <= 0.01) return;

  let blurPx = 0;
  let dx = 0;
  let dy = 0;
  let scale = 1;

  if (style === "blurFade") {
    blurPx = _useFullBlur ? ((1 - eIn) * 14 + (1 - eOut) * 12) * s : 0;
    dy = (1 - eIn) * 20 * s - (1 - eOut) * 12 * s;
    scale = 0.96 + 0.04 * eIn;
  } else if (style === "slideSoft") {
    dy = (1 - eIn) * 44 * s - (1 - eOut) * 24 * s;
  } else if (style === "slideLeft") {
    dx = (1 - eIn) * 80 * s;
  } else if (style === "zoomSoft") {
    scale = 0.88 + 0.12 * eIn;
    blurPx = _useFullBlur ? (1 - eIn) * 8 * s : 0;
  } else if (style === "elasticPop") {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const eBack = 1 + c3 * Math.pow(tIn - 1, 3) + c1 * Math.pow(tIn - 1, 2);
    scale = Math.max(0.2, 0.55 + 0.45 * eBack);
  } else if (style === "flipUp") {
    dy = (1 - eIn) * 60 * s;
    scale = 0.92 + 0.08 * eIn;
  } else if (style === "glowPulse") {
    scale = 1 + Math.sin(localTime * 3.5) * 0.025;
  } else if (style === "blurSlide") {
    dx = -(1 - eIn) * 90 * s;
    blurPx = _useFullBlur ? (1 - eIn) * 12 * s : 0;
  } else if (style === "typeReveal") {
    dx = (1 - eIn) * 22 * s;
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  if (_useFullBlur && blurPx > 0.6 && "filter" in ctx) {
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  }
  ctx.translate(dx, dy);
  if (scale !== 1) ctx.scale(scale, scale);
  drawFn();
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  align: CanvasTextAlign = "left"
): number {
  const words = (text || "").split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  lines.forEach((ln, idx) => ctx.fillText(ln, x, y + idx * lineHeight));
  return y + lines.length * lineHeight;
}

function drawOdometerNumber(
  ctx: CanvasRenderingContext2D,
  fromVal: number,
  targetVal: number,
  prefix: string,
  suffix: string,
  x: number,
  y: number,
  fontSize: number,
  color: string,
  progress: number,
  fontFamily: string
) {
  const eased = easeOutQuart(progress);
  const currentNum = Math.round(fromVal + (targetVal - fromVal) * eased);
  const fullText = `${prefix}${currentNum.toLocaleString("en-IN")}${suffix}`;

  ctx.save();
  ctx.font = `800 ${fontSize}px ${fontFamily}`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillStyle = color;
  if (_useFullBlur && progress < 0.96 && "filter" in ctx) {
    ctx.filter = `blur(${((1 - eased) * 3.5).toFixed(1)}px)`;
  }
  ctx.fillText(fullText, x, y);
  ctx.restore();
  return y + fontSize * 1.15;
}

// Animated Documentary Graphs & Charts (Bar / Line / Donut)
function drawAnimatedGraph(
  ctx: CanvasRenderingContext2D,
  slide: MotionSlide,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  s: number,
  palette: ThemePalette,
  font: string,
  progress: number
) {
  const e = easeOutCubic(Math.min(1, progress * 1.8));
  const rawPoints = slide.points.length
    ? slide.points
    : [
        { id: "g1", meta: "420", text: "2023" },
        { id: "g2", meta: "760", text: "2024" },
        { id: "g3", meta: "1050", text: "2025" },
        { id: "g4", meta: "1386", text: "2026" },
      ];
  const values = rawPoints.map((p) => Math.max(0, parseFloat((p.meta || "0").replace(/[^0-9.]/g, "")) || 0));
  const maxVal = Math.max(1, ...values);
  const totalVal = Math.max(1, values.reduce((a, b) => a + b, 0));
  const gType = slide.graphType || "bar";

  // Card Container
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.22)";
  ctx.shadowBlur = 36 * s;
  ctx.shadowOffsetY = 14 * s;
  roundRect(ctx, rx, ry, rw, rh, 26 * s);
  ctx.fillStyle = palette.cardBg;
  ctx.fill();
  ctx.restore();

  const padX = 56 * s;
  const padTop = 70 * s;
  const padBot = 82 * s;
  const innerX = rx + padX;
  const innerY = ry + padTop;
  const innerW = rw - padX * 2;
  const innerH = rh - padTop - padBot;

  if (gType === "donut") {
    const colors = [palette.accent, palette.alert, "#38BDF8", "#10B981", "#F59E0B", "#A855F7"];
    const cx = rx + rw * 0.36;
    const cy = ry + rh / 2;
    const rad = Math.min(rw, rh) * 0.31;
    let startA = -Math.PI / 2;

    rawPoints.forEach((pt, i) => {
      const frac = values[i] / totalVal;
      const sweep = frac * Math.PI * 2 * e;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, startA, startA + sweep);
      ctx.strokeStyle = colors[i % colors.length];
      ctx.lineWidth = 42 * s;
      ctx.lineCap = "butt";
      ctx.stroke();
      startA += sweep;
    });

    // Center total
    ctx.fillStyle = palette.cardText;
    ctx.font = `800 ${40 * s}px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(Math.round(totalVal * e).toLocaleString("en-IN"), cx, cy);

    // Legend on right
    const legX = rx + rw * 0.66;
    rawPoints.slice(0, 6).forEach((pt, i) => {
      const ly = ry + 115 * s + i * 58 * s;
      ctx.fillStyle = colors[i % colors.length];
      roundRect(ctx, legX, ly, 22 * s, 22 * s, 6 * s);
      ctx.fill();
      ctx.fillStyle = palette.cardText;
      ctx.font = `700 ${24 * s}px ${font}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const pct = Math.round((values[i] / totalVal) * 100);
      ctx.fillText(`${pt.text} (${pct}%)`, legX + 34 * s, ly + 11 * s);
    });
    return;
  }

  // Subtle horizontal gridlines for Bar / Line
  ctx.strokeStyle = "rgba(0,0,0,0.08)";
  ctx.lineWidth = 2 * s;
  for (let i = 0; i <= 4; i++) {
    const gy = innerY + (innerH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(innerX, gy);
    ctx.lineTo(innerX + innerW, gy);
    ctx.stroke();
  }

  if (gType === "line") {
    const pts = rawPoints.map((_, i) => {
      const px = innerX + (rawPoints.length > 1 ? (innerW / (rawPoints.length - 1)) * i : innerW / 2);
      const py = innerY + innerH - (values[i] / maxVal) * innerH * e;
      return { x: px, y: py };
    });

    // Area gradient fill
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, innerY + innerH);
    pts.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, innerY + innerH);
    ctx.closePath();
    const aGrad = ctx.createLinearGradient(0, innerY, 0, innerY + innerH);
    aGrad.addColorStop(0, palette.accent + "55");
    aGrad.addColorStop(1, palette.accent + "05");
    ctx.fillStyle = aGrad;
    ctx.fill();
    ctx.restore();

    // Crisp trend stroke
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 8 * s;
    ctx.lineJoin = "round";
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    // Dots & Labels
    pts.forEach((p, i) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 12 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 5 * s;
      ctx.stroke();

      ctx.fillStyle = palette.cardText;
      ctx.font = `800 ${24 * s}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(Math.round(values[i] * e).toLocaleString("en-IN"), p.x, p.y - 18 * s);

      ctx.font = `700 ${24 * s}px ${font}`;
      ctx.textBaseline = "top";
      ctx.fillText(rawPoints[i].text, p.x, innerY + innerH + 18 * s);
    });
  } else {
    // Rising Animated Bar Chart
    const n = rawPoints.length;
    const slotW = innerW / n;
    const barW = Math.min(92 * s, slotW * 0.62);

    rawPoints.forEach((pt, i) => {
      const bx = innerX + slotW * i + (slotW - barW) / 2;
      const bh = Math.max(8 * s, (values[i] / maxVal) * innerH * e);
      const by = innerY + innerH - bh;

      const bg = ctx.createLinearGradient(0, by, 0, innerY + innerH);
      bg.addColorStop(0, palette.accent);
      bg.addColorStop(1, palette.accentDark);
      roundRect(ctx, bx, by, barW, bh, 14 * s);
      ctx.fillStyle = bg;
      ctx.fill();

      ctx.fillStyle = palette.cardText;
      ctx.font = `800 ${24 * s}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(Math.round(values[i] * e).toLocaleString("en-IN"), bx + barW / 2, by - 12 * s);

      ctx.font = `700 ${24 * s}px ${font}`;
      ctx.textBaseline = "top";
      ctx.fillText(pt.text, bx + barW / 2, innerY + innerH + 18 * s);
    });
  }
}

function drawPillBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  style: MotionSlide["pillStyle"],
  x: number,
  y: number,
  s: number,
  palette: ThemePalette,
  fontFamily: string,
  centerAlign = false
) {
  if (!text || style === "none") return;
  ctx.save();
  ctx.font = `700 ${28 * s}px ${fontFamily}`;
  const textW = ctx.measureText(text).width;
  const h = 62 * s;
  const iconSpace = 52 * s;
  const padR = 32 * s;
  const totalW = iconSpace + textW + padR;
  const drawX = centerAlign ? x - totalW / 2 : x;

  ctx.shadowColor = "rgba(0,0,0,0.16)";
  ctx.shadowBlur = 24 * s;
  ctx.shadowOffsetY = 8 * s;

  roundRect(ctx, drawX, y, totalW, h, h / 2);
  ctx.fillStyle =
    style === "whiteQuestion"
      ? "#FFFFFF"
      : style === "darkBullet"
      ? palette.pillDarkBg
      : palette.accent;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  if (style === "whiteQuestion") {
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(drawX + 31 * s, y + h / 2, 18 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 ${22 * s}px 'Inter', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", drawX + 31 * s, y + h / 2 + 1 * s);
  } else if (style === "darkBullet") {
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(drawX + 28 * s, y + h / 2, 7.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = `700 ${28 * s}px ${fontFamily}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle =
    style === "whiteQuestion"
      ? "#1F1D1B"
      : style === "accentSolid" && (palette.id === "forestGreen" || palette.id === "voxYellow")
      ? "#111111"
      : "#FFFFFF";
  ctx.fillText(text, drawX + (style === "accentSolid" ? 28 * s : iconSpace), y + h / 2 + 1 * s);
  ctx.restore();
}

// Realistic 3D Device & Photo Frame Renderer (iPhone, MacBook/Laptop, 3D Tilt, Polaroid, Neon Glass, Circle, White Card)
function drawStyledMediaFrame(
  ctx: CanvasRenderingContext2D,
  frameStyle: MediaFrameStyle,
  mediaSource: { el: CanvasImageSource; sw: number; sh: number } | null,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  s: number,
  palette: ThemePalette,
  font: string,
  motion: PhotoMotion,
  progress: number,
  localTime: number,
  mediaScale = 1,
  mediaOffsetX = 0,
  mediaOffsetY = 0
) {
  // Keep background 100% clean when no photo/video is uploaded
  if (!mediaSource) return;

  const drawInnerMedia = (ix: number, iy: number, iw: number, ih: number) => {
    if (mediaSource) {
      drawCoverImage(ctx, mediaSource.el, mediaSource.sw, mediaSource.sh, ix, iy, iw, ih, motion, progress);
    } else {
      const pg = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
      pg.addColorStop(0, palette.accent + "30");
      pg.addColorStop(1, palette.accentDark + "45");
      ctx.fillStyle = pg;
      ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = palette.isDark ? "#FFFFFF" : palette.textPrimary;
      ctx.font = `700 ${26 * s}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("📷 ಫೋಟೋ / ವಿಡಿಯೋ ಹಾಕಿ", ix + iw / 2, iy + ih / 2 - 12 * s);
      ctx.fillStyle = palette.textMuted;
      ctx.font = `500 ${18 * s}px 'Inter', sans-serif`;
      ctx.fillText("Screen Record / Image", ix + iw / 2, iy + ih / 2 + 22 * s);
    }
  };

  ctx.save();
  const cx = rx + rw / 2 + mediaOffsetX * rw;
  const cy = ry + rh / 2 + mediaOffsetY * rh;
  ctx.translate(cx, cy);
  ctx.scale(mediaScale, mediaScale);
  ctx.translate(-(rx + rw / 2), -(ry + rh / 2));
  const fcx = rx + rw / 2;
  const fcy = ry + rh / 2;

  if (frameStyle === "phoneFrame") {
    // Ultra-realistic Titanium Smartphone Mockup with subtle 3D float!
    const phoneW = Math.min(rw * 0.72, rh * 0.56);
    const phoneH = phoneW * 1.98;
    const tilt = Math.sin(localTime * 1.1) * 0.045 - 0.04;
    const bob = Math.sin(localTime * 1.5) * 8 * s;

    ctx.translate(fcx, fcy + bob);
    ctx.rotate(tilt);

    // Soft floating shadow
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.48)";
    ctx.shadowBlur = 55 * s;
    ctx.shadowOffsetX = 18 * s;
    ctx.shadowOffsetY = 28 * s;
    roundRect(ctx, -phoneW / 2, -phoneH / 2, phoneW, phoneH, 44 * s);
    ctx.fillStyle = "#161820";
    ctx.fill();
    ctx.restore();

    // Titanium rim edge
    roundRect(ctx, -phoneW / 2, -phoneH / 2, phoneW, phoneH, 44 * s);
    ctx.lineWidth = 5 * s;
    ctx.strokeStyle = palette.accent;
    ctx.stroke();

    // Inner screen clip
    const pad = 13 * s;
    ctx.save();
    roundRect(ctx, -phoneW / 2 + pad, -phoneH / 2 + pad, phoneW - pad * 2, phoneH - pad * 2, 34 * s);
    ctx.clip();
    drawInnerMedia(-phoneW / 2 + pad, -phoneH / 2 + pad, phoneW - pad * 2, phoneH - pad * 2);
    ctx.restore();

    // Dynamic Island
    roundRect(ctx, -phoneW * 0.17, -phoneH / 2 + 22 * s, phoneW * 0.34, 22 * s, 11 * s);
    ctx.fillStyle = "#08090C";
    ctx.fill();

    // Home indicator bar
    roundRect(ctx, -phoneW * 0.18, phoneH / 2 - 22 * s, phoneW * 0.36, 6 * s, 3 * s);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fill();
  } else if (frameStyle === "laptopFrame") {
    // Ultra-realistic MacBook / Computer Screen Mockup!
    const screenW = rw * 0.94;
    const screenH = screenW * 0.61;
    const bob = Math.sin(localTime * 1.2) * 6 * s;

    ctx.translate(fcx, fcy - 18 * s + bob);

    // Shadow
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 50 * s;
    ctx.shadowOffsetY = 26 * s;
    roundRect(ctx, -screenW / 2, -screenH / 2, screenW, screenH, 20 * s);
    ctx.fillStyle = "#181A22";
    ctx.fill();
    ctx.restore();

    roundRect(ctx, -screenW / 2, -screenH / 2, screenW, screenH, 20 * s);
    ctx.lineWidth = 3 * s;
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.stroke();

    // Camera dot
    ctx.fillStyle = "#0A0B0F";
    ctx.beginPath();
    ctx.arc(0, -screenH / 2 + 12 * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();

    // Display screen
    const pad = 16 * s;
    ctx.save();
    roundRect(ctx, -screenW / 2 + pad, -screenH / 2 + pad + 4 * s, screenW - pad * 2, screenH - pad * 2 - 4 * s, 8 * s);
    ctx.clip();
    drawInnerMedia(-screenW / 2 + pad, -screenH / 2 + pad + 4 * s, screenW - pad * 2, screenH - pad * 2 - 4 * s);
    ctx.restore();

    // Metallic Laptop Base Deck
    const baseW = screenW * 1.12;
    const baseH = 22 * s;
    const baseGrad = ctx.createLinearGradient(0, screenH / 2, 0, screenH / 2 + baseH);
    baseGrad.addColorStop(0, "#D4D8E2");
    baseGrad.addColorStop(1, "#7F8696");
    roundRect(ctx, -baseW / 2, screenH / 2 - 2 * s, baseW, baseH, 8 * s);
    ctx.fillStyle = baseGrad;
    ctx.fill();

    // Notch indent on base
    roundRect(ctx, -baseW * 0.08, screenH / 2 - 2 * s, baseW * 0.16, 8 * s, 4 * s);
    ctx.fillStyle = "#525866";
    ctx.fill();
  } else if (frameStyle === "tilt3d") {
    // Dramatic 3D floating tilted card with stacked depth border
    const cw = rw * 0.9;
    const ch = rh * 0.9;
    const tilt = -0.085 + Math.sin(localTime * 1.2) * 0.03;
    ctx.translate(fcx, fcy + Math.sin(localTime * 1.4) * 7 * s);
    ctx.rotate(tilt);

    // Back 3D extruded slab
    roundRect(ctx, -cw / 2 + 14 * s, -ch / 2 + 14 * s, cw, ch, 26 * s);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.42)";
    ctx.shadowBlur = 45 * s;
    ctx.shadowOffsetY = 22 * s;
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 24 * s);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRect(ctx, -cw / 2 + 8 * s, -ch / 2 + 8 * s, cw - 16 * s, ch - 16 * s, 18 * s);
    ctx.clip();
    drawInnerMedia(-cw / 2 + 8 * s, -ch / 2 + 8 * s, cw - 16 * s, ch - 16 * s);
    ctx.restore();
  } else if (frameStyle === "polaroid") {
    const cw = rw * 0.86;
    const ch = rh * 0.95;
    ctx.translate(fcx, fcy);
    ctx.rotate(-0.045);

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.32)";
    ctx.shadowBlur = 40 * s;
    ctx.shadowOffsetY = 18 * s;
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 12 * s);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    const pad = 22 * s;
    const bot = 96 * s;
    drawInnerMedia(-cw / 2 + pad, -ch / 2 + pad, cw - pad * 2, ch - pad - bot);
  } else if (frameStyle === "neonGlass") {
    const border = 6 * s;
    ctx.save();
    ctx.shadowColor = palette.accent;
    ctx.shadowBlur = 38 * s;
    roundRect(ctx, rx, ry, rw, rh, 28 * s);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = border;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    roundRect(ctx, rx + border, ry + border, rw - border * 2, rh - border * 2, 22 * s);
    ctx.clip();
    drawInnerMedia(rx + border, ry + border, rw - border * 2, rh - border * 2);
    ctx.restore();
  } else if (frameStyle === "circle") {
    const rad = Math.min(rw, rh) * 0.44;
    ctx.save();
    ctx.translate(fcx, fcy);
    ctx.rotate(localTime * 0.25);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 6 * s;
    ctx.setLineDash([28 * s, 18 * s]);
    ctx.beginPath();
    ctx.arc(0, 0, rad + 18 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 35 * s;
    ctx.beginPath();
    ctx.arc(fcx, fcy, rad, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(fcx, fcy, rad - 8 * s, 0, Math.PI * 2);
    ctx.clip();
    drawInnerMedia(fcx - rad, fcy - rad, rad * 2, rad * 2);
    ctx.restore();
  } else if (frameStyle === "fullBleed") {
    ctx.save();
    roundRect(ctx, rx, ry, rw, rh, 20 * s);
    ctx.clip();
    drawInnerMedia(rx, ry, rw, rh);
    ctx.restore();
  } else {
    // Classic White Editorial Border Card
    const border = 10 * s;
    const rad = 22 * s;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.18)";
    ctx.shadowBlur = 42 * s;
    ctx.shadowOffsetY = 18 * s;
    roundRect(ctx, rx, ry, rw, rh, rad);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRect(ctx, rx + border, ry + border, rw - border * 2, rh - border * 2, rad - 6 * s);
    ctx.clip();
    drawInnerMedia(rx + border, ry + border, rw - border * 2, rh - border * 2);
    ctx.restore();
  }
  ctx.restore();
}

// Free Draggable Custom Text Layers (with Start->End Motion Path, Per-Text Timing & 9 Animations!)
function drawCustomTextLayers(
  ctx: CanvasRenderingContext2D,
  texts: CustomTextItem[] | undefined,
  localTime: number,
  w: number,
  h: number,
  s: number,
  font: string,
  selectedTextId?: string | null
) {
  if (!texts || texts.length === 0) return;
  for (const t of texts) {
    if (localTime < t.startTime || localTime > t.endTime) continue;
    const dur = Math.max(0.1, t.endTime - t.startTime);
    const el = Math.max(0, localTime - t.startTime);
    const rem = Math.max(0, t.endTime - localTime);
    const prog = Math.min(1, el / dur);
    const tIn = Math.min(1, el / 0.55);
    const tOut = rem < 0.35 ? Math.max(0, rem / 0.35) : 1;
    const eIn = easeOutCubic(tIn);

    const curX = t.moveEnabled ? t.x + ((t.endX ?? t.x) - t.x) * prog : t.x;
    const curY = t.moveEnabled ? t.y + ((t.endY ?? t.y) - t.y) * prog : t.y;

    let alpha = eIn * tOut;
    let dx = 0;
    let dy = 0;
    let sc = 1;
    let blurPx = 0;
    let display = t.text;

    switch (t.anim) {
      case "blurFade":
        blurPx = (1 - eIn) * 14 * s;
        dy = (1 - eIn) * 18 * s;
        break;
      case "slideUp":
        dy = (1 - eIn) * 70 * s;
        break;
      case "slideLeft":
        dx = (1 - eIn) * 160 * s;
        break;
      case "slideRight":
        dx = -(1 - eIn) * 160 * s;
        break;
      case "pop":
        sc = 0.4 + 0.6 * (1 + 2.7 * Math.pow(tIn - 1, 3) + 1.7 * Math.pow(tIn - 1, 2));
        break;
      case "zoomIn":
        sc = 1.9 - eIn * 0.9;
        break;
      case "bounce":
        dy = (1 - eIn) * -90 * s + (tIn >= 1 ? Math.sin(el * 5) * 6 * s : 0);
        break;
      case "typewriter":
        alpha = tOut;
        display = t.text.slice(0, Math.max(1, Math.ceil(t.text.length * Math.min(1, el / 1.1))));
        break;
      case "none":
        alpha = tOut;
        break;
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    if (_useFullBlur && blurPx > 0.6 && "filter" in ctx) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;

    ctx.translate(curX * w + dx, curY * h + dy);
    ctx.rotate((t.rotation * Math.PI) / 180);
    ctx.scale(sc, sc);

    ctx.font = `${t.bold ? "800" : "500"} ${t.fontSize * s}px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tw = ctx.measureText(display).width;
    const padX = 28 * s;
    const boxH = t.fontSize * 1.45 * s;

    if (t.useBox) {
      roundRect(ctx, -tw / 2 - padX, -boxH / 2, tw + padX * 2, boxH, 16 * s);
      ctx.fillStyle = t.bgColor;
      ctx.fill();
    }

    ctx.fillStyle = t.color;
    ctx.fillText(display, 0, 2 * s);

    if (selectedTextId && selectedTextId === t.id) {
      ctx.filter = "none";
      ctx.strokeStyle = "#00d4ff";
      ctx.lineWidth = 3 * s;
      ctx.setLineDash([8 * s, 6 * s]);
      roundRect(ctx, -tw / 2 - padX - 8 * s, -boxH / 2 - 8 * s, tw + padX * 2 + 16 * s, boxH + 16 * s, 14 * s);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
}

// Top Horizontal Chapter Progress Stepper (smart sliding window for long 5-min videos!)
function drawChapterStepper(
  ctx: CanvasRenderingContext2D,
  slides: MotionSlide[],
  activeIdx: number,
  w: number,
  s: number,
  palette: ThemePalette,
  font: string
) {
  const total = slides.length;
  if (total < 2) return;
  const maxShown = Math.min(7, total);
  const half = Math.floor(maxShown / 2);
  let winStart = Math.max(0, activeIdx - half);
  if (winStart + maxShown > total) winStart = Math.max(0, total - maxShown);
  const winEnd = winStart + maxShown;

  const totalW = Math.min(w * 0.62, maxShown * 165 * s);
  const startX = (w - totalW) / 2;
  const stepGap = totalW / Math.max(1, maxShown - 1);
  const y = 66 * s;

  ctx.save();
  for (let k = 0; k < maxShown - 1; k++) {
    const absIdx = winStart + k;
    const x1 = startX + k * stepGap + 24 * s;
    const x2 = startX + (k + 1) * stepGap - 24 * s;
    ctx.strokeStyle = absIdx < activeIdx ? "#10B981" : "rgba(148,163,184,0.35)";
    ctx.lineWidth = 3 * s;
    ctx.setLineDash([7 * s, 7 * s]);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  for (let i = winStart; i < winEnd; i++) {
    const k = i - winStart;
    const cx = startX + k * stepGap;
    const done = i < activeIdx;
    const active = i === activeIdx;
    const r = (active ? 22 : 18) * s;

    ctx.beginPath();
    ctx.arc(cx, y, r, 0, Math.PI * 2);
    if (done) {
      ctx.fillStyle = "#10B981";
      ctx.fill();
    } else if (active) {
      ctx.fillStyle = palette.bgBase;
      ctx.fill();
      ctx.strokeStyle = "#F5C518";
      ctx.lineWidth = 4 * s;
      ctx.stroke();
    } else {
      ctx.fillStyle = palette.isDark ? "rgba(15,23,42,0.85)" : "rgba(0,0,0,0.06)";
      ctx.fill();
      ctx.strokeStyle = "rgba(148,163,184,0.45)";
      ctx.lineWidth = 2.5 * s;
      ctx.stroke();
    }

    ctx.fillStyle = done ? "#FFFFFF" : active ? "#F5C518" : palette.textMuted;
    ctx.font = `800 ${16 * s}px 'Inter', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(done ? "✓" : String(i + 1), cx, y + 1 * s);

    const lbl = slides[i]?.stepLabel || (slides[i]?.headline || "").slice(0, 11);
    if (lbl && active) {
      ctx.fillStyle = "#F5C518";
      ctx.font = `700 ${15 * s}px ${font}`;
      ctx.fillText(lbl, cx, y + 34 * s);
    }
  }
  ctx.restore();
}

// Floating Host / Avatar Cutout PNG (gentle breathing float!)
function drawHostAvatar(
  ctx: CanvasRenderingContext2D,
  project: MotionProject,
  w: number,
  h: number,
  s: number,
  localTime: number
) {
  if (!project.hostImageUrl) return;
  const img = getImage(project.hostImageUrl);
  if (!img) return;
  const scale = project.hostScale ?? 1;
  const targetH = Math.min(h * 0.78 * scale, h * 0.92);
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetW = targetH * aspect;
  const side = project.hostSide || "right";
  const x = side === "left" ? 28 * s : w - targetW - 28 * s;
  const bob = Math.sin(localTime * 1.6) * 7 * s;
  const y = h - targetH + 10 * s + bob;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.48)";
  ctx.shadowBlur = 42 * s;
  ctx.drawImage(img, x, y, targetW, targetH);
  ctx.restore();
}

// Dynamic Word-Highlight Multi-Beat Motion Subtitles!
// Separate spoken sentences with "||" so every new sentence animates in smoothly synced to voice!
function drawKeywordCaption(
  ctx: CanvasRenderingContext2D,
  text: string | undefined,
  w: number,
  h: number,
  s: number,
  font: string,
  localTime: number,
  slideDuration = 10
) {
  if (!text || !text.trim()) return;
  const beats = text
    .split("||")
    .map((b) => b.trim())
    .filter(Boolean);
  if (beats.length === 0) return;

  const beatDur = Math.max(1.2, slideDuration / beats.length);
  const beatIdx = Math.min(beats.length - 1, Math.floor(localTime / beatDur));
  const beatLocalT = localTime - beatIdx * beatDur;
  const beatText = beats[beatIdx];

  const tIn = Math.min(1, beatLocalT / 0.32);
  const tOut = beatLocalT > beatDur - 0.25 ? Math.max(0, (beatDur - beatLocalT) / 0.25) : 1;
  const eIn = easeOutCubic(tIn);
  const alpha = Math.max(0, Math.min(1, eIn * tOut));
  const slideY = (1 - eIn) * 20 * s;
  const scale = 0.95 + 0.05 * eIn;

  const tokens = beatText.split(/\s+/).map((raw) => {
    const isHighlight = /^\*.*\*$/.test(raw) || (raw.startsWith("*") && raw.includes("*"));
    return { word: raw.replace(/\*/g, ""), highlight: isHighlight };
  });

  const fSize = Math.max(19, 34 * s);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `800 ${fSize}px ${font}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const spaceW = ctx.measureText(" ").width;
  const maxLineW = w * 0.84;

  const lines: { word: string; highlight: boolean }[][] = [];
  let current: { word: string; highlight: boolean }[] = [];
  let curW = 0;
  for (const tk of tokens) {
    const ww = ctx.measureText(tk.word).width;
    if (current.length > 0 && curW + spaceW + ww > maxLineW) {
      lines.push(current);
      current = [tk];
      curW = ww;
    } else {
      curW += (current.length > 0 ? spaceW : 0) + ww;
      current.push(tk);
    }
  }
  if (current.length) lines.push(current);

  const lineH = fSize * 1.38;
  const lineWidths = lines.map(
    (ln) => ln.reduce((sum, tk) => sum + ctx.measureText(tk.word).width + spaceW, 0) - spaceW
  );
  const boxW = Math.min(w * 0.92, Math.max(...lineWidths) + 58 * s);
  const boxH = lines.length * lineH + 24 * s;
  const boxCenterY = h - 46 * s - boxH / 2 + slideY;

  ctx.translate(w / 2, boxCenterY);
  ctx.scale(scale, scale);

  roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 18 * s);
  ctx.fillStyle = "rgba(2, 6, 20, 0.84)";
  ctx.fill();
  ctx.lineWidth = 2 * s;
  ctx.strokeStyle = "rgba(245, 197, 24, 0.35)";
  ctx.stroke();

  lines.forEach((ln, li) => {
    let cx = -lineWidths[li] / 2;
    const cy = -boxH / 2 + 12 * s + lineH * li + lineH / 2;
    for (const tk of ln) {
      ctx.shadowColor = tk.highlight ? "rgba(245,197,24,0.5)" : "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 10 * s;
      ctx.fillStyle = tk.highlight ? "#F5C518" : "#FFFFFF";
      ctx.fillText(tk.word, cx, cy);
      cx += ctx.measureText(tk.word).width + spaceW;
    }
  });
  ctx.restore();
}

export function renderMotionFrame(
  ctx: CanvasRenderingContext2D,
  project: MotionProject,
  globalTime: number,
  width: number,
  height: number,
  activeVideoEl?: HTMLVideoElement | null,
  selectedCustomTextId?: string | null,
  isExportQuality = false
) {
  _useFullBlur = isExportQuality;
  if (!project.slides.length) return;

  let acc = 0;
  let slideIdx = project.slides.length - 1;
  let slide = project.slides[slideIdx];
  let localTime = slide.duration;
  for (let i = 0; i < project.slides.length; i++) {
    const sl = project.slides[i];
    if (globalTime < acc + sl.duration) {
      slideIdx = i;
      slide = sl;
      localTime = globalTime - acc;
      break;
    }
    acc += sl.duration;
  }

  const basePalette = THEME_PALETTES[slide.themeOverride || project.theme];
  const palette: ThemePalette = slide.customAccent
    ? {
        ...basePalette,
        accent: slide.customAccent,
        dotColor: slide.customAccent,
      }
    : basePalette;

  const isLand = width >= height;
  const s = isLand ? width / 1920 : width / 1080;
  const font = project.fontFamily || "'Noto Sans Kannada', 'Inter', sans-serif";
  const speed = project.transitionSpeed || 1;
  const stagger = project.staggerDelay || 0.38;
  const hScale = slide.headlineScale ?? 1;
  const bScale = slide.bodyScale ?? 1;
  const progress = Math.max(0, Math.min(1, localTime / Math.max(0.1, slide.duration)));
  const totalDur = Math.max(1, project.slides.reduce((sum, sl) => sum + sl.duration, 0));

  // Helper to resolve slide media
  const getMediaSource = () =>
    slide.mediaType === "video" && activeVideoEl && activeVideoEl.readyState >= 2
      ? {
          el: activeVideoEl as CanvasImageSource,
          sw: activeVideoEl.videoWidth,
          sh: activeVideoEl.videoHeight,
        }
      : slide.mediaUrl && slide.mediaType === "image"
      ? (() => {
          const im = getImage(slide.mediaUrl);
          return im ? { el: im as CanvasImageSource, sw: im.naturalWidth, sh: im.naturalHeight } : null;
        })()
      : null;

  // 1. Background
  drawThemeBackground(
    ctx,
    palette,
    width,
    height,
    s,
    localTime,
    project.showVignette !== false,
    project.customBgColor,
    project.customBgImageUrl
  );

  // Full-Screen Ken Burns Documentary Photo/Video Layout
  if (slide.layout === "fullPhoto") {
    const ms = getMediaSource();
    if (ms) {
      drawCoverImage(ctx, ms.el, ms.sw, ms.sh, 0, 0, width, height, slide.photoMotion || "zoomIn", progress);
    }
    const hasFullCaption = Boolean(
      (slide.kicker && slide.kicker.trim()) ||
        (slide.headline && slide.headline.trim()) ||
        (slide.subtitle && slide.subtitle.trim())
    );
    if (hasFullCaption) {
      // Bottom documentary gradient overlay only when caption text is present
      const grad = ctx.createLinearGradient(0, height * 0.45, 0, height);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, "rgba(0,0,0,0.88)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, height * 0.45, width, height * 0.55);
    }

    drawWatermarkAndChapter(ctx, project.watermark, slideIdx, project.slides.length, project.showChapterTag !== false, palette, width, s);

    if (hasFullCaption) {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.12, speed, slide.transition, s, () => {
        const capX = 86 * s;
        const capY = height - (isLand ? 310 : 390) * s;
        ctx.fillStyle = palette.accent;
        ctx.fillRect(capX, capY, 10 * s, 152 * s);

        if (slide.kicker) {
          ctx.fillStyle = palette.accent;
          ctx.font = `800 ${(isLand ? 24 : 22) * s}px 'Inter', 'Noto Sans Kannada', sans-serif`;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(slide.kicker, capX + 34 * s, capY);
        }

        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${(isLand ? 70 : 58) * hScale * s}px ${font}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(slide.headline, capX + 34 * s, capY + 34 * s, width - 200 * s);

        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = `600 ${(isLand ? 32 : 28) * bScale * s}px ${font}`;
        ctx.fillText(slide.subtitle || "", capX + 34 * s, capY + 116 * s, width - 200 * s);
      });
    }

    // Draw all widgets / 3D widgets ON TOP of full-screen photo/video BG!
    drawSlideWidgets(ctx, slide.widgets, localTime, width, height, s, font);

    if (slide.captionText) {
      drawKeywordCaption(ctx, slide.captionText, width, height, s, font, localTime, slide.duration);
    }

    if (project.showProgressBar !== false) {
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(0, height - 8 * s, width, 8 * s);
      ctx.fillStyle = project.progressBarColor || palette.accent;
      ctx.fillRect(0, height - 8 * s, width * (globalTime / totalDur), 8 * s);
    }
    return;
  }

  const hasExplicitFrame = Boolean(slide.mediaFrame && slide.mediaFrame !== "whiteCard");
  if (slide.layout === "photo" && palette.isDark && isLand && !hasExplicitFrame) {
    const ms = getMediaSource();
    if (ms) {
      ctx.save();
      const fadeIn = easeOutCubic(Math.min(1, localTime / (0.8 / speed)));
      const fadeOut = easeOutCubic(Math.min(1, (slide.duration - localTime) / (0.5 / speed)));
      ctx.globalAlpha = fadeIn * fadeOut * 0.92;
      drawCoverImage(ctx, ms.el, ms.sw, ms.sh, width * 0.34, 0, width * 0.66, height, slide.photoMotion || "zoomIn", progress);
      const mask = ctx.createLinearGradient(width * 0.32, 0, width * 0.72, 0);
      mask.addColorStop(0, palette.bgBase);
      mask.addColorStop(0.55, palette.bgBase + "B8");
      mask.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mask;
      ctx.fillRect(width * 0.3, 0, width * 0.55, height);
      ctx.restore();
    }
  }

  drawWatermarkAndChapter(ctx, project.watermark, slideIdx, project.slides.length, project.showChapterTag !== false, palette, width, s);

  // Cinematic Pull-Quote Layout
  if (slide.layout === "quote") {
    drawAnimatedElement(ctx, localTime, slide.duration, 0.08, speed, slide.transition, s, () => {
      ctx.fillStyle = palette.accent;
      ctx.font = `800 ${(isLand ? 220 : 180) * s}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.globalAlpha = 0.28;
      ctx.fillText("“", width / 2, (isLand ? 160 : 280) * s);
    });

    drawAnimatedElement(ctx, localTime, slide.duration, 0.2, speed, slide.transition, s, () => {
      ctx.fillStyle = palette.textPrimary;
      ctx.font = `800 ${(isLand ? 72 : 60) * hScale * s}px ${font}`;
      const qText =
        slide.transition === "typewriter"
          ? slide.headline.slice(
              0,
              Math.max(1, Math.ceil(slide.headline.length * Math.min(1, (localTime - 0.2) / 2.2)))
            )
          : slide.headline;
      const endY = drawWrappedText(
        ctx,
        qText,
        width / 2,
        (isLand ? 340 : 480) * s,
        width * 0.76,
        (isLand ? 102 : 88) * hScale * s,
        "center"
      );
      ctx.fillStyle = palette.accent;
      roundRect(ctx, width / 2 - 70 * s, endY + 34 * s, 140 * s, 8 * s, 4 * s);
      ctx.fill();

      ctx.fillStyle = palette.textMuted;
      ctx.font = `600 ${(isLand ? 34 : 30) * bScale * s}px ${font}`;
      ctx.textAlign = "center";
      ctx.fillText(slide.subtitle || slide.kicker, width / 2, endY + 72 * s);
    });

    if (project.showProgressBar !== false) {
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(0, height - 8 * s, width, 8 * s);
      ctx.fillStyle = palette.accent;
      ctx.fillRect(0, height - 8 * s, width * (globalTime / totalDur), 8 * s);
    }
    return;
  }

  const leftX = isLand ? 96 * s : 72 * s;
  const align = slide.textAlign || (isLand ? "left" : "center");
  const textX = align === "center" ? (isLand ? leftX + 380 * s : width / 2) : align === "right" ? (isLand ? leftX + 760 * s : width - 72 * s) : leftX;
  const colMaxW = isLand ? (slide.layout === "comparison" ? width - 192 * s : 720 * s) : width - 144 * s;
  let cursorY = isLand ? 225 * s : 200 * s;

  // Odometer slide
  if (slide.layout === "odometer") {
    drawAnimatedElement(ctx, localTime, slide.duration, 0.05, speed, slide.transition, s, () => {
      ctx.fillStyle = palette.textPrimary;
      ctx.font = `700 ${46 * bScale * s}px ${font}`;
      ctx.textAlign = isLand ? "left" : "center";
      ctx.textBaseline = "top";
      ctx.fillText(slide.kicker, isLand ? leftX : width / 2, cursorY);
    });
    cursorY += 72 * s;

    const countDur = Math.max(0.4, slide.numberDuration || 1.6);
    const odoProg = Math.max(0, Math.min(1, (localTime - 0.12) / countDur));
    if (localTime > 0.08) {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.08, speed, "fade", s, () => {
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.28)";
        ctx.shadowBlur = 24 * s;
        drawOdometerNumber(
          ctx,
          slide.numberFrom ?? 0,
          slide.numberValue ?? 1386,
          slide.numberPrefix || "",
          slide.numberSuffix || "",
          isLand ? leftX : width / 2 - 220 * s,
          cursorY,
          (isLand ? 164 : 132) * hScale * s,
          palette.accent,
          odoProg,
          font
        );
        ctx.restore();
      });
    }
    cursorY += (isLand ? 195 : 165) * hScale * s;

    drawAnimatedElement(ctx, localTime, slide.duration, 0.35, speed, slide.transition, s, () => {
      ctx.fillStyle = palette.textPrimary;
      ctx.font = `700 ${46 * bScale * s}px ${font}`;
      drawWrappedText(ctx, slide.headline, isLand ? leftX : width / 2, cursorY, colMaxW, 60 * s, isLand ? "left" : "center");
    });
    cursorY += 74 * s;

    if (slide.subtitle) {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.55, speed, slide.transition, s, () => {
        ctx.fillStyle = palette.textMuted;
        ctx.font = `600 ${32 * bScale * s}px ${font}`;
        drawWrappedText(ctx, slide.subtitle, isLand ? leftX : width / 2, cursorY, colMaxW, 46 * s, isLand ? "left" : "center");
      });
    }

    if (slide.compLeftValue > 0 && slide.compRightValue > 0) {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.75, speed, "slideSoft", s, () => {
        const barY = isLand ? 685 * s : 920 * s;
        const totalW = isLand ? width - 192 * s : width - 144 * s;
        const barH = 165 * s;
        const sum = slide.compLeftValue + slide.compRightValue;
        const leftPct = Math.max(0.25, Math.min(0.8, slide.compLeftValue / sum));
        const gap = 24 * s;
        const wL = (totalW - gap) * leftPct;
        const wR = totalW - gap - wL;

        roundRect(ctx, leftX, barY, wL, barH, 18 * s);
        ctx.fillStyle = palette.accent;
        ctx.fill();
        ctx.fillStyle = palette.isDark ? "#0B2814" : "#FFFFFF";
        ctx.font = `700 ${30 * s}px ${font}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(slide.compLeftLabel, leftX + 34 * s, barY + 28 * s);
        ctx.font = `800 ${62 * s}px ${font}`;
        ctx.fillText(slide.compLeftValue.toLocaleString("en-IN"), leftX + 34 * s, barY + 74 * s);

        const rx = leftX + wL + gap;
        roundRect(ctx, rx, barY, wR, barH, 18 * s);
        ctx.fillStyle = palette.accentDark;
        ctx.fill();
        ctx.fillStyle = "#F4F7F0";
        ctx.font = `700 ${28 * s}px ${font}`;
        ctx.fillText(slide.compRightLabel, rx + 30 * s, barY + 28 * s);
        ctx.fillStyle = palette.accent;
        ctx.font = `800 ${58 * s}px ${font}`;
        ctx.fillText(slide.compRightValue.toLocaleString("en-IN"), rx + 30 * s, barY + 76 * s);
      });
    }
  } else {
    // Standard Editorial Two-Column Left Stack
    if (slide.kicker) {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.05, speed, slide.transition, s, () => {
        ctx.fillStyle = slide.layout === "document" ? palette.alert : palette.textPrimary;
        ctx.font = `700 ${(isLand ? 46 : 42) * bScale * s}px ${font}`;
        drawWrappedText(ctx, slide.kicker, textX, isLand ? 235 * s : 200 * s, colMaxW, 58 * bScale * s, align);
      });
      cursorY = (isLand ? 305 : 265) * s;
    }

    if (slide.headline) {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.2, speed, slide.transition, s, () => {
        ctx.save();
        ctx.fillStyle = palette.accent;
        ctx.font = `800 ${(isLand ? 108 : 88) * hScale * s}px ${font}`;
        ctx.shadowColor = palette.isDark ? "rgba(0,0,0,0.42)" : "rgba(242,101,19,0.18)";
        ctx.shadowBlur = 18 * s;
        ctx.shadowOffsetY = 6 * s;
        const headText =
          slide.transition === "typewriter"
            ? slide.headline.slice(
                0,
                Math.max(1, Math.ceil(slide.headline.length * Math.min(1, (localTime - 0.2) / (1.1 / speed))))
              ) + (Math.floor(localTime * 4) % 2 === 0 && localTime < 2.2 ? "|" : "")
            : slide.headline;
        drawWrappedText(ctx, headText, textX, cursorY, colMaxW, (isLand ? 124 : 104) * hScale * s, align);
        ctx.restore();
      });
      cursorY += (isLand ? 148 : 126) * hScale * s;
    }

    if (slide.subtitle) {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.38, speed, slide.transition, s, () => {
        ctx.fillStyle = palette.textPrimary;
        ctx.font = `600 ${(isLand ? 40 : 36) * bScale * s}px ${font}`;
        drawWrappedText(ctx, slide.subtitle, textX, cursorY, colMaxW, 54 * bScale * s, align);
      });
      cursorY += (isLand ? 84 : 74) * s;
    }

    if (slide.pillText && slide.pillStyle !== "none" && slide.layout !== "subscribeCta") {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.6, speed, slide.transition, s, () => {
        drawPillBadge(ctx, slide.pillText, slide.pillStyle, align === "center" ? textX : leftX, cursorY, s, palette, font, align === "center");
      });
    }

    // Right Column Layouts
    const rightX = isLand ? width * 0.52 : 72 * s;
    const rightW = isLand ? width * 0.43 : width - 144 * s;

    if ((slide.layout === "photo" && (!palette.isDark || !isLand || (slide.mediaFrame && slide.mediaFrame !== "whiteCard"))) || slide.layout === "mobileScreen" || slide.layout === "laptopScreen") {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.22, speed, slide.transition, s, () => {
        const cardH = isLand ? 610 * s : 720 * s;
        const cardY = isLand ? (height - cardH) / 2 : 740 * s;
        const resolvedFrame: MediaFrameStyle =
          slide.layout === "mobileScreen"
            ? "phoneFrame"
            : slide.layout === "laptopScreen"
            ? "laptopFrame"
            : slide.mediaFrame || "whiteCard";
        drawStyledMediaFrame(
          ctx,
          resolvedFrame,
          getMediaSource(),
          rightX,
          cardY,
          rightW,
          cardH,
          s,
          palette,
          font,
          slide.photoMotion || "zoomIn",
          progress,
          localTime,
          slide.mediaScale ?? 1,
          slide.mediaOffsetX ?? 0,
          slide.mediaOffsetY ?? 0
        );
      });
    } else if (slide.layout === "graph") {
      const gh = (isLand ? 560 : 620) * s;
      const gy = isLand ? (height - gh) / 2 : 760 * s;
      drawAnimatedGraph(ctx, slide, rightX, gy, rightW, gh, s, palette, font, progress);
    } else if (slide.layout === "highlightBox") {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.2, speed, slide.transition, s, () => {
        const bh = (isLand ? 460 : 520) * s;
        const by = isLand ? (height - bh) / 2 : 780 * s;
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.22)";
        ctx.shadowBlur = 40 * s;
        ctx.shadowOffsetY = 16 * s;
        roundRect(ctx, rightX, by, rightW, bh, 26 * s);
        ctx.fillStyle = palette.cardBg;
        ctx.fill();
        ctx.restore();

        // Bold glowing alert accent bar
        roundRect(ctx, rightX, by, 18 * s, bh, 9 * s);
        ctx.fillStyle = palette.alert;
        ctx.fill();

        ctx.fillStyle = palette.alert;
        ctx.font = `800 ${32 * s}px ${font}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(slide.docHeader || "⚠ ಮುಖ್ಯ ಸೂಚನೆ", rightX + 46 * s, by + 48 * s);

        const items = slide.points.length
          ? slide.points
          : [{ id: "h1", text: slide.subtitle || "ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೂ ಮುನ್ನ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ" }];
        items.slice(0, 4).forEach((pt, idx) => {
          const py = by + 132 * s + idx * 78 * s;
          ctx.fillStyle = palette.accent;
          ctx.beginPath();
          ctx.arc(rightX + 58 * s, py + 18 * s, 9 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = palette.cardText;
          ctx.font = `700 ${28 * bScale * s}px ${font}`;
          ctx.fillText(pt.text, rightX + 86 * s, py, rightW - 116 * s);
        });
      });
    } else if (slide.layout === "vsCompare") {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.25, speed, slide.transition, s, () => {
        const ch = (isLand ? 440 : 480) * s;
        const cy = isLand ? (height - ch) / 2 : 800 * s;
        const gap = 36 * s;
        const cw = (rightW - gap) / 2;

        // Left Card
        roundRect(ctx, rightX, cy, cw, ch, 24 * s);
        ctx.fillStyle = palette.accent;
        ctx.fill();
        ctx.fillStyle = palette.isDark ? "#0B2814" : "#FFFFFF";
        ctx.font = `700 ${28 * s}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(slide.compLeftLabel || "ಹಳೆಯದು", rightX + cw / 2, cy + ch * 0.34);
        ctx.font = `800 ${62 * s}px ${font}`;
        ctx.fillText(slide.compLeftValue.toLocaleString("en-IN"), rightX + cw / 2, cy + ch * 0.62);

        // Right Card
        const rx2 = rightX + cw + gap;
        roundRect(ctx, rx2, cy, cw, ch, 24 * s);
        ctx.fillStyle = palette.accentDark;
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `700 ${28 * s}px ${font}`;
        ctx.fillText(slide.compRightLabel || "ಹೊಸದು", rx2 + cw / 2, cy + ch * 0.34);
        ctx.fillStyle = palette.accent;
        ctx.font = `800 ${62 * s}px ${font}`;
        ctx.fillText(slide.compRightValue.toLocaleString("en-IN"), rx2 + cw / 2, cy + ch * 0.62);

        // Center VS Circle Badge
        ctx.fillStyle = palette.alert;
        ctx.beginPath();
        ctx.arc(rightX + rightW / 2, cy + ch / 2, 42 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 5 * s;
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${26 * s}px 'Inter', sans-serif`;
        ctx.fillText("VS", rightX + rightW / 2, cy + ch / 2 + 1 * s);
      });
    } else if (slide.layout === "progressRings") {
      const items = slide.points.length
        ? slide.points.slice(0, 3)
        : [
            { id: "r1", meta: "100", text: "ಆನ್‌ಲೈನ್" },
            { id: "r2", meta: "75", text: "ಅರ್ಹತೆ" },
            { id: "r3", meta: "90", text: "ಆಯ್ಕೆ" },
          ];
      const e = easeOutCubic(Math.min(1, progress * 1.6));
      const gap = 24 * s;
      const cw = (rightW - gap * (items.length - 1)) / items.length;
      const cy = isLand ? height / 2 : 1040 * s;

      items.forEach((pt, i) => {
        const pct = Math.max(0, Math.min(100, parseFloat((pt.meta || "0").replace(/[^0-9.]/g, "")) || 0));
        const cx = rightX + cw * i + cw / 2 + gap * i;
        const rad = Math.min(cw * 0.39, 98 * s);
        drawAnimatedElement(ctx, localTime, slide.duration, 0.2 + i * stagger, speed, slide.transition, s, () => {
          // Track
          ctx.beginPath();
          ctx.arc(cx, cy - 28 * s, rad, 0, Math.PI * 2);
          ctx.strokeStyle = palette.isDark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.1)";
          ctx.lineWidth = 18 * s;
          ctx.stroke();
          // Progress arc
          ctx.beginPath();
          ctx.arc(cx, cy - 28 * s, rad, -Math.PI / 2, -Math.PI / 2 + (pct / 100) * Math.PI * 2 * e);
          ctx.strokeStyle = palette.accent;
          ctx.lineWidth = 18 * s;
          ctx.lineCap = "round";
          ctx.stroke();

          ctx.fillStyle = palette.textPrimary;
          ctx.font = `800 ${36 * s}px 'Inter', sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${Math.round(pct * e)}%`, cx, cy - 26 * s);

          ctx.font = `700 ${24 * bScale * s}px ${font}`;
          ctx.fillText(pt.text, cx, cy + rad + 26 * s, cw - 12 * s);
        });
      });
    } else if (slide.layout === "breakingNews") {
      // Bold TV Breaking News Ticker Strip at bottom
      drawAnimatedElement(ctx, localTime, slide.duration, 0.1, speed, "slideSoft", s, () => {
        const barH = 96 * s;
        const by = height - 150 * s;
        ctx.fillStyle = "rgba(8,10,16,0.92)";
        ctx.fillRect(0, by, width, barH);
        ctx.fillStyle = palette.alert;
        ctx.fillRect(0, by, 240 * s, barH);
        ctx.fillRect(0, by, width, 5 * s);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${28 * s}px 'Inter', sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("● BREAKING", 120 * s, by + barH / 2);

        ctx.save();
        ctx.beginPath();
        ctx.rect(250 * s, by, width - 260 * s, barH);
        ctx.clip();
        const msg = `   ${slide.pillText || slide.subtitle || slide.headline}   ●   ${project.watermark}   `;
        ctx.font = `700 ${34 * s}px ${font}`;
        const mw = Math.max(700 * s, ctx.measureText(msg).width);
        const sx = -((localTime * 150 * s) % mw);
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "left";
        ctx.fillText(msg, 260 * s + sx, by + barH / 2);
        ctx.fillText(msg, 260 * s + sx + mw, by + barH / 2);
        ctx.fillText(msg, 260 * s + sx + mw * 2, by + barH / 2);
        ctx.restore();
      });
    } else if (slide.layout === "mistakeCard") {
      // Red-Bordered BEGINNER MISTAKE ✕ Card (Growthesh signature!)
      drawAnimatedElement(ctx, localTime, slide.duration, 0.2, speed, slide.transition, s, () => {
        const bh = (isLand ? 470 : 520) * s;
        const by = isLand ? (height - bh) / 2 : 780 * s;
        ctx.save();
        ctx.shadowColor = "rgba(239,68,68,0.28)";
        ctx.shadowBlur = 42 * s;
        roundRect(ctx, rightX, by, rightW, bh, 26 * s);
        ctx.fillStyle = "rgba(24, 10, 14, 0.92)";
        ctx.fill();
        ctx.lineWidth = 4 * s;
        ctx.strokeStyle = "#EF4444";
        ctx.stroke();
        ctx.restore();

        // Top red badge
        roundRect(ctx, rightX + 38 * s, by + 36 * s, 320 * s, 50 * s, 25 * s);
        ctx.fillStyle = "rgba(239,68,68,0.22)";
        ctx.fill();
        ctx.fillStyle = "#FF6B6B";
        ctx.font = `800 ${22 * s}px 'Inter', sans-serif`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(slide.docHeader || "✕ BEGINNER MISTAKE", rightX + 62 * s, by + 62 * s);

        const items = slide.points.length
          ? slide.points
          : [{ id: "m1", text: "Daily Low-Quality Uploads" }];
        items.slice(0, 4).forEach((pt, idx) => {
          const iy = by + 132 * s + idx * 82 * s;
          ctx.fillStyle = "#EF4444";
          ctx.beginPath();
          ctx.arc(rightX + 60 * s, iy + 20 * s, 18 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.font = `800 ${19 * s}px 'Inter', sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText("✕", rightX + 60 * s, iy + 21 * s);

          ctx.fillStyle = "#F8FAFC";
          ctx.font = `700 ${28 * bScale * s}px ${font}`;
          ctx.textAlign = "left";
          ctx.fillText(pt.text, rightX + 94 * s, iy + 21 * s, rightW - 122 * s);
        });
      });
    } else if (slide.layout === "analyticsDash") {
      // Dark-Glass YouTube Studio Analytics Dashboard + Glowing Gold Curve!
      drawAnimatedElement(ctx, localTime, slide.duration, 0.2, speed, slide.transition, s, () => {
        const dh = (isLand ? 540 : 600) * s;
        const dy = isLand ? (height - dh) / 2 : 760 * s;
        ctx.save();
        ctx.shadowColor = "rgba(56,189,248,0.22)";
        ctx.shadowBlur = 45 * s;
        roundRect(ctx, rightX, dy, rightW, dh, 26 * s);
        ctx.fillStyle = "rgba(8, 17, 36, 0.94)";
        ctx.fill();
        ctx.lineWidth = 3 * s;
        ctx.strokeStyle = "rgba(56,189,248,0.5)";
        ctx.stroke();
        ctx.restore();

        // Header Pill
        roundRect(ctx, rightX + 34 * s, dy + 28 * s, 320 * s, 42 * s, 21 * s);
        ctx.fillStyle = "rgba(56,189,248,0.18)";
        ctx.fill();
        ctx.fillStyle = "#38BDF8";
        ctx.font = `800 ${18 * s}px 'Inter', sans-serif`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(slide.docHeader || "● STUDIO ANALYTICS", rightX + 56 * s, dy + 50 * s);

        const metrics = (slide.points.length ? slide.points : [
          { id: "a1", meta: "14.2K", text: "Impressions" },
          { id: "a2", meta: "8.4%", text: "CTR" },
          { id: "a3", meta: "4:18", text: "Avg Duration" },
          { id: "a4", meta: "56%", text: "Retention" },
        ]).slice(0, 4);
        const tileColors = ["#38BDF8", "#F5C518", "#10B981", "#A855F7"];
        const gap = 14 * s;
        const tw = (rightW - 68 * s - gap * 3) / 4;
        metrics.forEach((m, i) => {
          const tx = rightX + 34 * s + i * (tw + gap);
          const ty = dy + 94 * s;
          roundRect(ctx, tx, ty, tw, 114 * s, 14 * s);
          ctx.fillStyle = "rgba(255,255,255,0.06)";
          ctx.fill();
          ctx.fillStyle = "#94A3B8";
          ctx.font = `600 ${15 * s}px 'Inter', sans-serif`;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(m.text, tx + 14 * s, ty + 18 * s, tw - 24 * s);
          ctx.fillStyle = tileColors[i % tileColors.length];
          ctx.font = `800 ${28 * s}px 'Inter', sans-serif`;
          ctx.fillText(m.meta || "—", tx + 14 * s, ty + 54 * s, tw - 20 * s);
        });

        // Glowing Gold Retention Curve
        const gx = rightX + 42 * s;
        const gy = dy + 255 * s;
        const gw = rightW - 84 * s;
        const gh = dh - 310 * s;
        const e = easeOutCubic(Math.min(1, progress * 1.5));

        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.moveTo(gx, gy + gh);
        ctx.lineTo(gx + gw, gy + gh);
        ctx.stroke();

        const samplePts = [
          [0, 0.16],
          [0.18, 0.25],
          [0.36, 0.22],
          [0.54, 0.42],
          [0.72, 0.56],
          [0.88, 0.62],
          [1, 0.72],
        ];
        const drawCount = Math.max(1, e * (samplePts.length - 1));
        const fullIdx = Math.floor(drawCount);
        const frac = drawCount - fullIdx;
        ctx.strokeStyle = "#F5C518";
        ctx.lineWidth = 7 * s;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        let tipX = gx + gw * samplePts[0][0];
        let tipY = gy + gh * (1 - samplePts[0][1]);
        ctx.moveTo(tipX, tipY);
        for (let k = 1; k <= fullIdx && k < samplePts.length; k++) {
          tipX = gx + gw * samplePts[k][0];
          tipY = gy + gh * (1 - samplePts[k][1]);
          ctx.lineTo(tipX, tipY);
        }
        if (fullIdx + 1 < samplePts.length && frac > 0) {
          const p0 = samplePts[fullIdx];
          const p1 = samplePts[fullIdx + 1];
          tipX = gx + gw * (p0[0] + (p1[0] - p0[0]) * frac);
          tipY = gy + gh * (1 - (p0[1] + (p1[1] - p0[1]) * frac));
          ctx.lineTo(tipX, tipY);
        }
        ctx.stroke();

        ctx.fillStyle = "#10B981";
        ctx.beginPath();
        ctx.arc(tipX, tipY, 11 * s, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (slide.layout === "blueprintFlow") {
      // Flowchart / Roadmap Cards with Curved Dotted Yellow Connector Arrows!
      const items = (slide.points.length ? slide.points : [
        { id: "bf1", meta: "STEP 1", text: "Video ಮಾಡಿ" },
        { id: "bf2", meta: "STEP 2", text: "Edit ಮಾಡಿ" },
        { id: "bf3", meta: "STEP 3", text: "Upload & Grow" },
      ]).slice(0, 4);
      const stepH = (isLand ? 148 : 138) * s;
      const startY = isLand ? Math.max(155 * s, (height - items.length * stepH) / 2) : 760 * s;

      items.forEach((pt, idx) => {
        drawAnimatedElement(ctx, localTime, slide.duration, 0.22 + idx * stagger, speed, slide.transition, s, () => {
          const offset = idx % 2 === 0 ? 0 : 48 * s;
          const bx = rightX + offset;
          const by = startY + idx * stepH;
          const bw = rightW - 56 * s;
          const bh = 98 * s;

          if (idx < items.length - 1) {
            ctx.save();
            ctx.strokeStyle = "#F5C518";
            ctx.lineWidth = 4 * s;
            ctx.setLineDash([8 * s, 7 * s]);
            ctx.beginPath();
            ctx.moveTo(bx + bw / 2, by + bh);
            ctx.quadraticCurveTo(bx + bw * 0.5 + (idx % 2 === 0 ? 45 * s : -45 * s), by + bh + 25 * s, rightX + (idx % 2 === 0 ? 48 * s : 0) + bw / 2, by + stepH);
            ctx.stroke();
            ctx.restore();
          }

          roundRect(ctx, bx, by, bw, bh, 18 * s);
          ctx.fillStyle = palette.cardBg;
          ctx.fill();
          ctx.lineWidth = 3 * s;
          ctx.strokeStyle = idx === 0 ? "#10B981" : palette.accent;
          ctx.stroke();

          ctx.fillStyle = palette.accent;
          ctx.font = `800 ${16 * s}px 'Inter', sans-serif`;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(pt.meta || `STEP ${idx + 1}`, bx + 24 * s, by + 18 * s);

          ctx.fillStyle = palette.cardText;
          ctx.font = `700 ${28 * bScale * s}px ${font}`;
          ctx.fillText(pt.text, bx + 24 * s, by + 48 * s, bw - 44 * s);
        });
      });
    } else if (slide.layout === "subscribeCta") {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.2, speed, slide.transition, s, () => {
        const cw = (isLand ? 620 : 720) * s;
        const ch = 400 * s;
        const cx = rightX + rightW / 2;
        const cy = isLand ? height / 2 : 1040 * s;
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.28)";
        ctx.shadowBlur = 45 * s;
        roundRect(ctx, cx - cw / 2, cy - ch / 2, cw, ch, 32 * s);
        ctx.fillStyle = palette.cardBg;
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = palette.cardText;
        ctx.font = `800 ${38 * s}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(project.watermark || "mahitichakra.in", cx, cy - 82 * s);

        const pulse = 1 + Math.sin(localTime * 5) * 0.04;
        ctx.save();
        ctx.translate(cx, cy + 28 * s);
        ctx.scale(pulse, pulse);
        roundRect(ctx, -200 * s, -48 * s, 400 * s, 96 * s, 48 * s);
        ctx.fillStyle = "#E50914";
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${30 * s}px 'Inter', sans-serif`;
        ctx.fillText(slide.pillText || "SUBSCRIBE NOW", 0, 2 * s);
        ctx.restore();

        ctx.fillStyle = palette.textMuted;
        ctx.font = `600 ${24 * s}px ${font}`;
        ctx.fillText(slide.docHeader || "ಲೈಕ್ • ಶೇರ್ • ಸಬ್‌ಸ್ಕ್ರೈಬ್", cx, cy + 128 * s);
      });
    } else if (slide.layout === "checklist" || slide.layout === "numbered") {
      const cardH = (isLand ? 124 : 116) * s;
      const gap = 24 * s;
      const totalStackH = slide.points.length * cardH + Math.max(0, slide.points.length - 1) * gap;
      const startY = isLand ? Math.max(150 * s, (height - totalStackH) / 2) : 780 * s;

      slide.points.forEach((pt, idx) => {
        drawAnimatedElement(ctx, localTime, slide.duration, 0.3 + idx * stagger, speed, slide.transition, s, () => {
          const cy = startY + idx * (cardH + gap);
          ctx.save();
          ctx.shadowColor = "rgba(0,0,0,0.12)";
          ctx.shadowBlur = 28 * s;
          ctx.shadowOffsetY = 10 * s;
          roundRect(ctx, rightX, cy, rightW, cardH, 18 * s);
          ctx.fillStyle = palette.cardBg;
          ctx.fill();
          ctx.restore();

          const cx = rightX + 54 * s;
          const cMidY = cy + cardH / 2;
          ctx.fillStyle = slide.layout === "checklist" ? palette.checkBg : palette.accent;
          ctx.beginPath();
          ctx.arc(cx, cMidY, 27 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.font = `800 ${28 * s}px 'Inter', sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(slide.layout === "checklist" ? "✓" : String(idx + 1), cx, cMidY + 1 * s);

          ctx.fillStyle = palette.cardText;
          ctx.font = `700 ${(isLand ? 34 : 32) * bScale * s}px ${font}`;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(pt.text, rightX + 104 * s, cMidY + 1 * s, rightW - 126 * s);
        });
      });
    } else if (slide.layout === "timeline") {
      const startY = isLand ? 235 * s : 780 * s;
      const stepH = (isLand ? 185 : 170) * s;
      const spineX = rightX + 42 * s;

      // Vertical glowing timeline spine
      drawAnimatedElement(ctx, localTime, slide.duration, 0.2, speed, "fade", s, () => {
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = 6 * s;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(spineX, startY + 20 * s);
        ctx.lineTo(spineX, startY + Math.max(0, slide.points.length - 1) * stepH + 20 * s);
        ctx.stroke();
      });

      slide.points.forEach((pt, idx) => {
        drawAnimatedElement(ctx, localTime, slide.duration, 0.32 + idx * stagger, speed, slide.transition, s, () => {
          const cy = startY + idx * stepH;
          // Glowing node dot
          ctx.fillStyle = palette.accent;
          ctx.beginPath();
          ctx.arc(spineX, cy + 28 * s, 18 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = palette.bgBase;
          ctx.beginPath();
          ctx.arc(spineX, cy + 28 * s, 7 * s, 0, Math.PI * 2);
          ctx.fill();

          // Step card
          const cardX = spineX + 48 * s;
          const cardW = rightW - 92 * s;
          roundRect(ctx, cardX, cy - 12 * s, cardW, 120 * s, 16 * s);
          ctx.fillStyle = palette.cardBg;
          ctx.fill();

          ctx.fillStyle = palette.accent;
          ctx.font = `800 ${22 * s}px ${font}`;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(pt.meta || `ಹಂತ ${idx + 1}`, cardX + 26 * s, cy + 12 * s);

          ctx.fillStyle = palette.cardText;
          ctx.font = `700 ${32 * bScale * s}px ${font}`;
          ctx.fillText(pt.text, cardX + 26 * s, cy + 48 * s, cardW - 44 * s);
        });
      });
    } else if (slide.layout === "statGrid") {
      const gap = 24 * s;
      const cw = (rightW - gap) / 2;
      const ch = (isLand ? 220 : 200) * s;
      const startY = isLand ? (height - (ch * 2 + gap)) / 2 : 760 * s;

      slide.points.slice(0, 4).forEach((pt, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        drawAnimatedElement(ctx, localTime, slide.duration, 0.25 + idx * stagger, speed, slide.transition, s, () => {
          const cx = rightX + col * (cw + gap);
          const cy = startY + row * (ch + gap);
          ctx.save();
          ctx.shadowColor = "rgba(0,0,0,0.16)";
          ctx.shadowBlur = 28 * s;
          ctx.shadowOffsetY = 10 * s;
          roundRect(ctx, cx, cy, cw, ch, 22 * s);
          ctx.fillStyle = palette.cardBg;
          ctx.fill();
          ctx.restore();

          ctx.fillStyle = palette.accent;
          ctx.fillRect(cx + 28 * s, cy + 28 * s, 44 * s, 6 * s);

          ctx.fillStyle = palette.isDark ? palette.cardText : palette.accent;
          ctx.font = `800 ${(isLand ? 52 : 46) * s}px ${font}`;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(pt.meta || String(idx + 1), cx + 28 * s, cy + 56 * s, cw - 48 * s);

          ctx.fillStyle = palette.cardText;
          ctx.globalAlpha = 0.8;
          ctx.font = `700 ${26 * bScale * s}px ${font}`;
          ctx.fillText(pt.text, cx + 28 * s, cy + 132 * s, cw - 48 * s);
        });
      });
    } else if (slide.layout === "document") {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.25, speed, slide.transition, s, () => {
        const docW = (isLand ? 540 : 620) * s;
        const docH = (isLand ? 650 : 640) * s;
        const cx = rightX + rightW / 2;
        const cy = isLand ? height / 2 : 1120 * s;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((-3.8 * Math.PI) / 180);
        ctx.shadowColor = "rgba(0,0,0,0.38)";
        ctx.shadowBlur = 45 * s;
        ctx.shadowOffsetY = 20 * s;
        roundRect(ctx, -docW / 2, -docH / 2, docW, docH, 24 * s);
        ctx.fillStyle = "#F0F2ED";
        ctx.fill();
        ctx.shadowBlur = 0;

        roundRect(ctx, -docW / 2, -docH / 2, docW, 108 * s, 24 * s);
        ctx.fillStyle = palette.accent;
        ctx.fill();
        ctx.fillRect(-docW / 2, -docH / 2 + 54 * s, docW, 54 * s);
        ctx.fillStyle = palette.isDark ? "#0B2814" : "#FFFFFF";
        ctx.font = `800 ${36 * s}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(slide.docHeader || "ಅಧಿಸೂಚನೆ", 0, -docH / 2 + 56 * s);

        for (let i = 0; i < 3; i++) {
          roundRect(ctx, -docW / 2 + 46 * s, -docH / 2 + 150 * s + i * 38 * s, (i === 2 ? 0.55 : 0.78) * docW, 16 * s, 8 * s);
          ctx.fillStyle = "rgba(30,50,35,0.16)";
          ctx.fill();
        }
        slide.points.slice(0, 4).forEach((pt, idx) => {
          const iy = -docH / 2 + 305 * s + idx * 78 * s;
          roundRect(ctx, -docW / 2 + 44 * s, iy, docW - 88 * s, 60 * s, 14 * s);
          ctx.fillStyle = "#FFFFFF";
          ctx.fill();
          ctx.fillStyle = palette.checkBg;
          ctx.beginPath();
          ctx.arc(-docW / 2 + 80 * s, iy + 30 * s, 17 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.font = `800 ${19 * s}px 'Inter', sans-serif`;
          ctx.fillText("✓", -docW / 2 + 80 * s, iy + 31 * s);
          ctx.fillStyle = "#1B2A1E";
          ctx.font = `700 ${25 * s}px ${font}`;
          ctx.textAlign = "left";
          ctx.fillText(pt.text, -docW / 2 + 114 * s, iy + 31 * s, docW - 180 * s);
        });
        ctx.restore();
      });
    } else if (slide.layout === "comparison") {
      drawAnimatedElement(ctx, localTime, slide.duration, 0.35, speed, "slideSoft", s, () => {
        const barY = isLand ? 560 * s : 880 * s;
        const totalW = width - leftX * 2;
        const barH = 220 * s;
        const sum = Math.max(1, (slide.compLeftValue || 1) + (slide.compRightValue || 1));
        const leftPct = Math.max(0.25, Math.min(0.8, (slide.compLeftValue || 1) / sum));
        const gap = 28 * s;
        const wL = (totalW - gap) * leftPct;
        const wR = totalW - gap - wL;

        roundRect(ctx, leftX, barY, wL, barH, 22 * s);
        ctx.fillStyle = palette.accent;
        ctx.fill();
        ctx.fillStyle = palette.isDark ? "#0B2814" : "#FFFFFF";
        ctx.font = `700 ${34 * s}px ${font}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(slide.compLeftLabel, leftX + 42 * s, barY + 42 * s);
        ctx.font = `800 ${78 * s}px ${font}`;
        ctx.fillText(slide.compLeftValue.toLocaleString("en-IN"), leftX + 42 * s, barY + 98 * s);

        const rx = leftX + wL + gap;
        roundRect(ctx, rx, barY, wR, barH, 22 * s);
        ctx.fillStyle = palette.accentDark;
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `700 ${32 * s}px ${font}`;
        ctx.fillText(slide.compRightLabel, rx + 36 * s, barY + 42 * s);
        ctx.fillStyle = palette.accent;
        ctx.font = `800 ${72 * s}px ${font}`;
        ctx.fillText(slide.compRightValue.toLocaleString("en-IN"), rx + 36 * s, barY + 102 * s);
      });
    }
  }

  // Top Horizontal Chapter Progress Stepper (Growthesh style!)
  if (project.showStepper) {
    drawChapterStepper(ctx, project.slides, slideIdx, width, s, palette, font);
  }

  // Optional Floating Host / Avatar Cutout PNG
  if (project.hostImageUrl && slide.showHost !== false) {
    drawHostAvatar(ctx, project, width, height, s, localTime);
  }

  // Draw Free Draggable Custom Text Layers on top of ANY slide!
  drawCustomTextLayers(
    ctx,
    slide.customTexts,
    localTime,
    width,
    height,
    s,
    font,
    selectedCustomTextId
  );

  // Draw Drag-and-Drop Widgets on top of ANY slide (including widgets stretched from earlier BG clips)!
  let slideGlobalStart = 0;
  const curIdx = project.slides.findIndex((sl) => sl.id === slide.id);
  const spilloverWidgets: typeof slide.widgets = [];
  if (curIdx > 0) {
    for (let i = 0; i < curIdx; i++) {
      slideGlobalStart += Math.max(1, project.slides[i].duration);
    }
    let otherStart = 0;
    for (let i = 0; i < curIdx; i++) {
      const prev = project.slides[i];
      const offset = slideGlobalStart - otherStart;
      for (const w of prev.widgets || []) {
        if (w.endTime > offset) {
          spilloverWidgets.push({
            ...w,
            startTime: w.startTime - offset,
            endTime: w.endTime - offset,
          });
        }
      }
      otherStart += Math.max(1, prev.duration);
    }
  }
  const combinedWidgets =
    spilloverWidgets.length > 0
      ? [...spilloverWidgets, ...(slide.widgets || [])]
      : slide.widgets;
  drawSlideWidgets(ctx, combinedWidgets, localTime, width, height, s, font);

  // Dynamic Word-Highlight Multi-Beat Bottom Subtitles (*word* -> Gold, || -> Next Beat!)
  if (slide.captionText) {
    drawKeywordCaption(ctx, slide.captionText, width, height, s, font, localTime, slide.duration);
  }

  // Optional subtle cinema HUD corner frame & film grain overlays
  if (project.showHudFrame) {
    ctx.save();
    const m = 28 * s;
    const len = 44 * s;
    ctx.strokeStyle = palette.accent;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 3.5 * s;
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
    ctx.restore();
  }

  if (project.showFilmGrain) {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    for (let i = 0; i < 90; i++) {
      ctx.fillRect(Math.random() * width, Math.random() * height, 2 * s, 2 * s);
    }
    ctx.restore();
  }

  // Documentary sleek bottom chapter progress bar
  if (project.showProgressBar !== false) {
    ctx.fillStyle = palette.isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)";
    ctx.fillRect(0, height - 8 * s, width, 8 * s);
    ctx.fillStyle = project.progressBarColor || palette.accent;
    ctx.fillRect(0, height - 8 * s, width * (globalTime / totalDur), 8 * s);
  }
}
