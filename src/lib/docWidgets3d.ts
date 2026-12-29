import { SlideWidget } from "@/types/motion";

export const DOC_WIDGET_TYPES = new Set([
  "highlight3d",
  "timeline3d",
  "profile3d",
  "line3d",
  "board3d",
  "flow3d",
  "chapter3d",
  "pointer3d",
  "magnifier3d",
]);

export const DOC_WIDGET_STYLES: Record<string, { id: string; label: string }[]> = {
  highlight3d: [
    { id: "s1", label: "Yellow Marker" },
    { id: "s2", label: "Red Underline" },
    { id: "s3", label: "Dark News" },
  ],
  timeline3d: [
    { id: "s1", label: "Horizontal" },
    { id: "s2", label: "Vertical" },
    { id: "s3", label: "Minimal" },
  ],
  profile3d: [
    { id: "s1", label: "Glass Dark" },
    { id: "s2", label: "Classic Paper" },
    { id: "s3", label: "Lower Badge" },
  ],
  line3d: [
    { id: "s1", label: "Neon Cyber" },
    { id: "s2", label: "Gold Exec" },
    { id: "s3", label: "Vox Clean" },
  ],
  board3d: [
    { id: "s1", label: "Cork Board" },
    { id: "s2", label: "Dark Thriller" },
    { id: "s3", label: "Blueprint" },
  ],
  flow3d: [
    { id: "s1", label: "Gold Pipes" },
    { id: "s2", label: "Neon Split" },
    { id: "s3", label: "Clean Bars" },
  ],
  chapter3d: [
    { id: "s1", label: "Cinema Dark" },
    { id: "s2", label: "Vox Yellow" },
    { id: "s3", label: "News Red" },
  ],
  pointer3d: [
    { id: "s1", label: "Red Circle" },
    { id: "s2", label: "Arrow Draw" },
    { id: "s3", label: "Glow Ring" },
  ],
  magnifier3d: [
    { id: "s1", label: "Gold Brass" },
    { id: "s2", label: "Chrome Tech" },
    { id: "s3", label: "Red Clue" },
  ],
};

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOut(t: number) {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawDocWidget3d(
  ctx: CanvasRenderingContext2D,
  w: SlideWidget,
  rect: { x: number; y: number; w: number; h: number },
  elapsed: number,
  dur: number,
  s: number,
  font: string,
  accent: string,
  fg: string,
  fs: number
): boolean {
  if (!DOC_WIDGET_TYPES.has(w.type)) return false;

  const style = w.badgeText || "s1";
  const showBg = !w.noBg;
  const p = clamp01(elapsed / Math.max(0.8, dur * 0.72));
  const ep = easeOut(p);
  const rad = Math.min(rect.w, rect.h) * 0.05;

  // 1. NEWSPAPER / ARTICLE HIGHLIGHTER
  if (w.type === "highlight3d") {
    const isDark = style === "s3";
    const bg = isDark ? "#0F172A" : "#FAF6EE";
    const textCol = isDark ? "#F8FAFC" : "#111827";
    const markerCol =
      style === "s2" ? "#EF4444" : isDark ? "#38BDF8" : "#FACC15";

    if (showBg) {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.42)";
      ctx.shadowBlur = 22 * s;
      ctx.shadowOffsetY = 10 * s;
      ctx.fillStyle = bg;
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.fill();
      ctx.restore();

      // Subtle paper border & source tag
      ctx.strokeStyle = isDark ? "rgba(56,189,248,0.4)" : "rgba(15,23,42,0.16)";
      ctx.lineWidth = Math.max(1, 1.8 * s);
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.stroke();
    }

    const pad = rect.w * 0.08;
    const markerPad = Math.max(8, 12 * s);
    ctx.fillStyle = markerCol;
    rr(ctx, pad - markerPad * 0.4, rect.h * 0.09, Math.max(6, rect.w * 0.015), rect.h * 0.09, 3 * s);
    ctx.fill();

    ctx.fillStyle = isDark ? "#94A3B8" : "#475569";
    ctx.font = `800 ${Math.max(10, rect.h * 0.072 * fs)}px ${font}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const headerLabel = (w.title || w.subtitle || "KEY FACT").trim();
    ctx.fillText(headerLabel, pad + rect.w * 0.03, rect.h * 0.135, rect.w - pad * 2 - rect.w * 0.03);

    const lines = (w.points && w.points.length > 0 ? w.points : [w.title || "ಮಹತ್ವದ ದಾಖಲೆ ಬಹಿರಂಗ"]).slice(0, 4);
    const startY = rect.h * 0.36;
    const gap = (rect.h * 0.54) / Math.max(1, lines.length);

    for (let i = 0; i < lines.length; i++) {
      const ly = startY + i * gap;
      const lp = clamp01((elapsed - i * 0.35) / Math.max(0.4, (dur * 0.55) / lines.length));
      const le = easeOut(lp);
      ctx.font = `900 ${Math.max(12, Math.min(rect.h * 0.125, gap * 0.48) * fs)}px ${font}`;
      const maxTextW = rect.w - pad * 2;
      const measuredW = Math.min(maxTextW, ctx.measureText(lines[i]).width);
      const boxW = measuredW + markerPad * 2;

      if (style === "s2") {
        // Animated red underline brush
        ctx.fillStyle = markerCol;
        rr(ctx, pad - markerPad * 0.3, ly + gap * 0.22, boxW * le, Math.max(4, gap * 0.11), 3 * s);
        ctx.fill();
      } else {
        // Animated marker sweep behind text
        ctx.save();
        ctx.globalAlpha = isDark ? 0.32 : 0.72;
        ctx.fillStyle = markerCol;
        rr(ctx, pad - markerPad, ly - gap * 0.28, boxW * le, gap * 0.56, 6 * s);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = textCol;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lines[i], pad, ly, maxTextW);
    }
    return true;
  }

  // 2. HISTORICAL TIMELINE
  if (w.type === "timeline3d") {
    const items =
      w.points && w.points.length > 0
        ? w.points.slice(0, 5)
        : ["1995: ಆರಂಭ", "2008: ಬೆಳವಣಿಗೆ", "2020: ಬದಲಾವಣೆ", "2026: ಇಂದು"];
    const isVert = style === "s2";
    const isMin = style === "s3";

    if (!isMin && showBg) {
      ctx.save();
      ctx.fillStyle = "rgba(9, 13, 24, 0.88)";
      ctx.strokeStyle = `${accent}66`;
      ctx.lineWidth = Math.max(1.5, 2 * s);
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${Math.max(12, rect.h * 0.11 * fs)}px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(w.title || "ಇತಿಹಾಸದ ಟೈಮ್‌ಲೈನ್", rect.w / 2, rect.h * 0.14, rect.w * 0.9);

    if (isVert) {
      const lx = rect.w * 0.22;
      const topY = rect.h * 0.28;
      const botY = rect.h * 0.88;
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = Math.max(3, 5 * s);
      ctx.beginPath();
      ctx.moveTo(lx, topY);
      ctx.lineTo(lx, botY);
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(lx, topY);
      ctx.lineTo(lx, topY + (botY - topY) * ep);
      ctx.stroke();

      items.forEach((txt, i) => {
        const y = topY + (items.length === 1 ? 0 : (i / (items.length - 1)) * (botY - topY));
        const np = easeOut((elapsed - i * 0.35) / 0.45);
        if (np <= 0.02) return;
        ctx.save();
        ctx.globalAlpha = np;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(lx, y, Math.max(6, 10 * s) * np, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${Math.max(11, (botY - topY) / items.length * 0.34 * fs)}px ${font}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(txt, lx + 24 * s, y, rect.w - lx - 36 * s);
        ctx.restore();
      });
    } else {
      const x1 = rect.w * 0.1;
      const x2 = rect.w * 0.9;
      const ly = rect.h * 0.56;
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = Math.max(4, 6 * s);
      ctx.beginPath();
      ctx.moveTo(x1, ly);
      ctx.lineTo(x2, ly);
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 12 * s;
      ctx.beginPath();
      ctx.moveTo(x1, ly);
      ctx.lineTo(x1 + (x2 - x1) * ep, ly);
      ctx.stroke();
      ctx.shadowBlur = 0;

      items.forEach((txt, i) => {
        const x = x1 + (items.length === 1 ? (x2 - x1) / 2 : (i / (items.length - 1)) * (x2 - x1));
        const np = easeOut((elapsed - i * 0.32) / 0.45);
        if (np <= 0.02) return;
        const [head, ...rest] = txt.split(":");
        const body = rest.join(":").trim();

        ctx.save();
        ctx.globalAlpha = np;
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(3, 4 * s);
        ctx.beginPath();
        ctx.arc(x, ly, Math.max(8, 12 * s) * np, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const above = i % 2 === 0;
        ctx.fillStyle = accent;
        ctx.font = `900 ${Math.max(11, rect.h * 0.1 * fs)}px ${font}`;
        ctx.textAlign = "center";
        ctx.fillText(head.trim(), x, above ? ly - rect.h * 0.17 : ly + rect.h * 0.15);
        if (body) {
          ctx.fillStyle = "#E2E8F0";
          ctx.font = `700 ${Math.max(9, rect.h * 0.075 * fs)}px ${font}`;
          ctx.fillText(body, x, above ? ly - rect.h * 0.07 : ly + rect.h * 0.26, (x2 - x1) / items.length * 1.15);
        }
        ctx.restore();
      });
    }
    return true;
  }

  // 3. PROFILE / SUSPECT BIO CARD
  if (w.type === "profile3d") {
    const isPaper = style === "s2";
    const isBadge = style === "s3";
    const bg = isPaper ? "#F5F0E6" : "rgba(10, 15, 28, 0.92)";
    const textCol = isPaper ? "#0F172A" : "#FFFFFF";
    const subCol = isPaper ? "#475569" : "#94A3B8";

    if (showBg) {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 22 * s;
      ctx.shadowOffsetY = 10 * s;
      ctx.fillStyle = bg;
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(2, 3 * s);
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.stroke();
    }

    // Accent strip
    ctx.fillStyle = accent;
    rr(ctx, 0, 0, Math.max(8, rect.w * 0.025), rect.h, rad);
    ctx.fill();

    // Avatar silhouette circle
    const avR = Math.min(rect.h * (isBadge ? 0.34 : 0.24), rect.w * 0.16);
    const avX = rect.w * 0.18;
    const avY = isBadge ? rect.h * 0.5 : rect.h * 0.36;
    ctx.fillStyle = `${accent}33`;
    ctx.beginPath();
    ctx.arc(avX, avY, avR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(2, 3 * s);
    ctx.stroke();

    // Simple user silhouette icon inside circle
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(avX, avY - avR * 0.22, avR * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(avX, avY + avR * 0.58, avR * 0.52, Math.PI, 0);
    ctx.fill();

    const tx = avX + avR + rect.w * 0.06;
    ctx.fillStyle = textCol;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${Math.max(14, rect.h * (isBadge ? 0.28 : 0.13) * fs)}px ${font}`;
    ctx.fillText(w.title || "ಮುಖ್ಯ ವ್ಯಕ್ತಿ", tx, isBadge ? rect.h * 0.36 : rect.h * 0.26, rect.w - tx - 14 * s);

    ctx.fillStyle = subCol;
    ctx.font = `700 ${Math.max(10, rect.h * (isBadge ? 0.18 : 0.085) * fs)}px ${font}`;
    ctx.fillText(w.subtitle || "ಪಾತ್ರ / ಹುದ್ದೆ", tx, isBadge ? rect.h * 0.68 : rect.h * 0.41, rect.w - tx - 14 * s);

    if (!isBadge) {
      const pts = (w.points || ["ಕೀ ಮಾಹಿತಿ 1", "ಕೀ ಮಾಹಿತಿ 2"]).slice(0, 3);
      pts.forEach((pt, i) => {
        const py = rect.h * 0.62 + i * rect.h * 0.13;
        const ap = easeOut((elapsed - 0.25 - i * 0.25) / 0.4);
        ctx.save();
        ctx.globalAlpha = ap;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(rect.w * 0.08, py, Math.max(4, 5 * s), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = textCol;
        ctx.font = `700 ${Math.max(10, rect.h * 0.08 * fs)}px ${font}`;
        ctx.fillText(pt, rect.w * 0.12, py, rect.w * 0.82);
        ctx.restore();
      });
    }
    return true;
  }

  // 4. ANIMATED GROWTH LINE GRAPH
  if (w.type === "line3d") {
    const isGold = style === "s2";
    const isVox = style === "s3";
    const lineCol = isGold ? "#FACC15" : isVox ? "#111827" : accent || "#22D3EE";
    const bgCol = isVox ? "#FEF08A" : isGold ? "#11100A" : "#07111F";
    const txtCol = isVox ? "#0F172A" : "#FFFFFF";

    if (showBg) {
      ctx.fillStyle = bgCol;
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.fill();
      ctx.strokeStyle = isVox ? "#0F172A" : `${lineCol}55`;
      ctx.lineWidth = Math.max(1.5, 2.5 * s);
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.stroke();
    }

    ctx.fillStyle = txtCol;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${Math.max(12, rect.h * 0.11 * fs)}px ${font}`;
    ctx.fillText(w.title || "ಬೆಳವಣಿಗೆ ಗ್ರಾಫ್", rect.w * 0.06, rect.h * 0.13);

    const data =
      w.items && w.items.length >= 2
        ? w.items
        : [
            { label: "2022", value: 20 },
            { label: "2023", value: 42 },
            { label: "2024", value: 65 },
            { label: "2025", value: 58 },
            { label: "2026", value: 98 },
          ];
    const maxV = Math.max(1, ...data.map((d) => d.value));
    const gx = rect.w * 0.08;
    const gy = rect.h * 0.28;
    const gw = rect.w * 0.84;
    const gh = rect.h * 0.56;

    // Grid lines
    ctx.strokeStyle = isVox ? "rgba(15,23,42,0.14)" : "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    for (let g = 0; g <= 3; g++) {
      const y = gy + (gh / 3) * g;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + gw, y);
      ctx.stroke();
    }

    const pts = data.map((d, i) => ({
      x: gx + (i / (data.length - 1)) * gw,
      y: gy + gh - (d.value / maxV) * gh,
      label: d.label,
      value: d.value,
    }));

    const drawCount = ep * (pts.length - 1);
    ctx.save();
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = Math.max(3, 5 * s);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (!isVox) {
      ctx.shadowColor = lineCol;
      ctx.shadowBlur = 12 * s;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      if (i <= Math.floor(drawCount)) {
        ctx.lineTo(pts[i].x, pts[i].y);
      } else {
        const frac = drawCount - (i - 1);
        if (frac > 0) {
          ctx.lineTo(
            pts[i - 1].x + (pts[i].x - pts[i - 1].x) * frac,
            pts[i - 1].y + (pts[i].y - pts[i - 1].y) * frac
          );
        }
        break;
      }
    }
    ctx.stroke();
    ctx.restore();

    pts.forEach((pt, i) => {
      if (i <= drawCount + 0.05) {
        ctx.fillStyle = lineCol;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(5, 7 * s), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = txtCol;
        ctx.font = `800 ${Math.max(9, rect.h * 0.068 * fs)}px ${font}`;
        ctx.textAlign = "center";
        ctx.fillText(String(pt.value), pt.x, pt.y - 16 * s);
      }
      ctx.fillStyle = isVox ? "#334155" : "#94A3B8";
      ctx.font = `700 ${Math.max(9, rect.h * 0.068 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.fillText(pt.label, pt.x, gy + gh + 18 * s);
    });
    return true;
  }

  // 5. EVIDENCE CONNECTION BOARD
  if (w.type === "board3d") {
    const isDark = style === "s2";
    const isBlue = style === "s3";
    const bgCol = isDark ? "#111827" : isBlue ? "#0B1E40" : "#5C3D2E";
    const stringCol = isBlue ? "#38BDF8" : "#EF4444";

    if (showBg) {
      ctx.fillStyle = bgCol;
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.fill();
      ctx.strokeStyle = isDark ? "#374151" : isBlue ? "#38BDF8" : "#8B5E3C";
      ctx.lineWidth = Math.max(4, 8 * s);
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.stroke();
    }

    // Top title banner so custom Evidence Board title is always visible
    if ((w.title || "").trim()) {
      ctx.save();
      ctx.fillStyle = isBlue ? "rgba(56,189,248,0.22)" : "rgba(0,0,0,0.48)";
      rr(ctx, rect.w * 0.16, rect.h * 0.04, rect.w * 0.68, rect.h * 0.13, 8 * s);
      ctx.fill();
      ctx.fillStyle = isBlue ? "#BAE6FD" : "#FDE047";
      ctx.font = `900 ${Math.max(11, rect.h * 0.068 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(w.title.trim(), rect.w / 2, rect.h * 0.105, rect.w * 0.62);
      ctx.restore();
    }

    const cards = (
      w.points && w.points.length >= 2
        ? w.points
        : ["ಸಾಕ್ಷಿ 1", "ಸಾಕ್ಷಿ 2", "ಮುಖ್ಯ ಲಿಂಕ್", "ಅಂತಿಮ ಸತ್ಯ"]
    ).slice(0, 4);
    const pos = [
      { x: rect.w * 0.24, y: rect.h * 0.36 },
      { x: rect.w * 0.76, y: rect.h * 0.34 },
      { x: rect.w * 0.3, y: rect.h * 0.76 },
      { x: rect.w * 0.74, y: rect.h * 0.74 },
    ];

    // Red / Cyan connecting strings
    ctx.save();
    ctx.strokeStyle = stringCol;
    ctx.lineWidth = Math.max(2, 3.5 * s);
    for (let i = 0; i < cards.length - 1; i++) {
      const lp = easeOut((elapsed - i * 0.4) / 0.55);
      if (lp <= 0) continue;
      const a = pos[i];
      const b = pos[i + 1];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(a.x + (b.x - a.x) * lp, a.y + (b.y - a.y) * lp);
      ctx.stroke();
    }
    ctx.restore();

    cards.forEach((label, i) => {
      const np = easeOut((elapsed - i * 0.22) / 0.4);
      if (np <= 0.02) return;
      const c = pos[i];
      const cw = rect.w * 0.28;
      const ch = rect.h * 0.24;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate((i % 2 === 0 ? -1 : 1) * 0.05);
      ctx.scale(np, np);
      ctx.shadowColor = "rgba(0,0,0,0.4)";
      ctx.shadowBlur = 12 * s;
      ctx.fillStyle = isBlue ? "#E0F2FE" : "#FFFBEB";
      rr(ctx, -cw / 2, -ch / 2, cw, ch, 8 * s);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Push pin
      ctx.fillStyle = stringCol;
      ctx.beginPath();
      ctx.arc(0, -ch / 2 + 6 * s, Math.max(5, 7 * s), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0F172A";
      ctx.font = `900 ${Math.max(10, ch * 0.28 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 0, 4 * s, cw * 0.88);
      ctx.restore();
    });
    return true;
  }

  // 6. MONEY FLOW / BUDGET SPLIT
  if (w.type === "flow3d") {
    const items =
      w.items && w.items.length >= 2
        ? w.items.slice(0, 4)
        : [
            { label: "Tax", value: 18 },
            { label: "Savings", value: 32 },
            { label: "Expenses", value: 50 },
          ];
    const total = Math.max(1, items.reduce((a, b) => a + Math.max(0, b.value), 0));
    const palette =
      style === "s2"
        ? ["#22D3EE", "#A855F7", "#F43F5E", "#10B981"]
        : style === "s3"
        ? ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"]
        : ["#FACC15", "#F59E0B", "#34D399", "#38BDF8"];

    if (showBg) {
      ctx.fillStyle = "rgba(9,13,24,0.9)";
      ctx.strokeStyle = `${accent}66`;
      ctx.lineWidth = Math.max(1.5, 2.2 * s);
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${Math.max(12, rect.h * 0.11 * fs)}px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(w.title || "ಹಣದ ಹಂಚಿಕೆ", rect.w / 2, rect.h * 0.14);

    if (style === "s3") {
      // Horizontal clean split bars
      const startY = rect.h * 0.3;
      const barH = Math.min(rect.h * 0.13, (rect.h * 0.58) / items.length);
      items.forEach((it, i) => {
        const y = startY + i * ((rect.h * 0.6) / items.length);
        const pct = it.value / total;
        const bw = (rect.w * 0.62) * pct * ep;
        ctx.fillStyle = "#E2E8F0";
        ctx.font = `800 ${Math.max(10, barH * 0.48 * fs)}px ${font}`;
        ctx.textAlign = "left";
        ctx.fillText(it.label, rect.w * 0.06, y + barH / 2);
        ctx.fillStyle = palette[i % palette.length];
        rr(ctx, rect.w * 0.28, y, Math.max(8, bw), barH, 8 * s);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "left";
        ctx.fillText(`${Math.round(pct * 100)}%`, rect.w * 0.3 + Math.max(8, bw), y + barH / 2);
      });
    } else {
      // Source box -> flowing curves -> destination pills
      const srcX = rect.w * 0.16;
      const srcY = rect.h * 0.55;
      ctx.fillStyle = palette[0];
      rr(ctx, srcX - rect.w * 0.11, srcY - rect.h * 0.12, rect.w * 0.22, rect.h * 0.24, 12 * s);
      ctx.fill();
      ctx.fillStyle = "#0F172A";
      ctx.font = `900 ${Math.max(11, rect.h * 0.1 * fs)}px ${font}`;
      ctx.textAlign = "center";
      ctx.fillText(w.prefix || "100%", srcX, srcY);

      const dstX = rect.w * 0.72;
      items.forEach((it, i) => {
        const y = rect.h * 0.3 + (items.length === 1 ? rect.h * 0.25 : (i / (items.length - 1)) * rect.h * 0.5);
        const col = palette[(i + 1) % palette.length];
        const lp = easeOut((elapsed - i * 0.22) / 0.55);

        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(3, 5 * s);
        ctx.globalAlpha = 0.85 * lp;
        ctx.beginPath();
        ctx.moveTo(srcX + rect.w * 0.11, srcY);
        ctx.bezierCurveTo(rect.w * 0.44, srcY, rect.w * 0.44, y, dstX - rect.w * 0.12, y);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = col;
        rr(ctx, dstX - rect.w * 0.12, y - rect.h * 0.085, rect.w * 0.34, rect.h * 0.17, 10 * s);
        ctx.fill();
        ctx.fillStyle = "#0F172A";
        ctx.font = `900 ${Math.max(10, rect.h * 0.075 * fs)}px ${font}`;
        ctx.textAlign = "center";
        ctx.fillText(`${it.label}: ${it.value}%`, dstX + rect.w * 0.05, y);
      });
    }
    return true;
  }

  // 7. CINEMATIC CHAPTER TITLE
  if (w.type === "chapter3d") {
    const isVox = style === "s2";
    const isNews = style === "s3";
    const bgCol = isVox ? "#FACC15" : isNews ? "#B91C1C" : "rgba(5, 8, 16, 0.92)";
    const titleCol = isVox ? "#0F172A" : "#FFFFFF";
    const barCol = isVox ? "#0F172A" : isNews ? "#FACC15" : accent || "#FACC15";

    if (showBg) {
      ctx.fillStyle = bgCol;
      rr(ctx, 0, 0, rect.w, rect.h, rad);
      ctx.fill();
    }

    // Expanding top/bottom cinematic bars
    const bw = rect.w * 0.52 * ep;
    ctx.fillStyle = barCol;
    rr(ctx, (rect.w - bw) / 2, rect.h * 0.22, bw, Math.max(3, 5 * s), 3 * s);
    ctx.fill();
    rr(ctx, (rect.w - bw) / 2, rect.h * 0.78, bw, Math.max(3, 5 * s), 3 * s);
    ctx.fill();

    ctx.fillStyle = barCol;
    ctx.font = `900 ${Math.max(10, rect.h * 0.11 * fs)}px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((w.subtitle || "CHAPTER 01").toUpperCase(), rect.w / 2, rect.h * 0.34);

    ctx.fillStyle = titleCol;
    ctx.font = `900 ${Math.max(18, rect.h * 0.24 * fs)}px ${font}`;
    ctx.fillText(w.title || "ರಹಸ್ಯ ಏನು?", rect.w / 2, rect.h * 0.57, rect.w * 0.88);
    return true;
  }

  // 8. SPOTLIGHT / RED CIRCLE / ARROW POINTER
  if (w.type === "pointer3d") {
    const col = accent || "#EF4444";
    const cx = rect.w / 2;
    const cy = rect.h / 2;
    const rx = rect.w * 0.42;
    const ry = rect.h * 0.42;

    if (style === "s2") {
      // Animated drawing arrow pointing to target center-right
      const x1 = rect.w * 0.1;
      const y1 = rect.h * 0.85;
      const x2 = rect.w * 0.86;
      const y2 = rect.h * 0.18;
      const ex = x1 + (x2 - x1) * ep;
      const ey = y1 + (y2 - y1) * ep;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(5, Math.min(rect.w, rect.h) * 0.08);
      ctx.lineCap = "round";
      ctx.shadowColor = col;
      ctx.shadowBlur = 14 * s;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      if (ep > 0.7) {
        const ang = Math.atan2(y2 - y1, x2 - x1);
        const hl = Math.min(rect.w, rect.h) * 0.2;
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - hl * Math.cos(ang - 0.55), ey - hl * Math.sin(ang - 0.55));
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - hl * Math.cos(ang + 0.55), ey - hl * Math.sin(ang + 0.55));
        ctx.stroke();
      }
      ctx.restore();
    } else if (style === "s3") {
      // Pulsing glowing radar ring
      const pulse = 0.88 + 0.12 * Math.sin(elapsed * 5.2);
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(4, Math.min(rect.w, rect.h) * 0.06);
      ctx.shadowColor = col;
      ctx.shadowBlur = 22 * s;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * pulse, ry * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      // Hand-drawn animated red circle sweep
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(5, Math.min(rect.w, rect.h) * 0.075);
      ctx.lineCap = "round";
      ctx.shadowColor = col;
      ctx.shadowBlur = 10 * s;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.08, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ep);
      ctx.stroke();
      ctx.restore();
    }
    return true;
  }

  // 9. 3D MAGNIFYING GLASS (ಭೂತಕನ್ನಡಿ)
  if (w.type === "magnifier3d") {
    const minDim = Math.min(rect.w, rect.h);
    const lensR = minDim * 0.34;
    const cx = rect.w * 0.46;
    const cy = rect.h * 0.39;

    // Gentle alive inspecting tilt/bob
    const bobX = Math.sin(elapsed * 1.9) * (minDim * 0.012);
    const bobY = Math.cos(elapsed * 1.5) * (minDim * 0.012);
    const wobble = Math.sin(elapsed * 1.3) * 0.025;
    const scaleIn = 0.72 + 0.28 * ep;

    // Style palettes
    const isChrome = style === "s2";
    const isRed = style === "s3";
    const rimA = isChrome ? "#F8FAFC" : isRed ? accent || "#EF4444" : "#FEF08A";
    const rimB = isChrome ? "#94A3B8" : isRed ? "#991B1B" : accent || "#D97706";
    const rimC = isChrome ? "#334155" : isRed ? "#450A0A" : "#78350F";
    const handleA = isChrome ? "#475569" : isRed ? "#27272A" : "#78350F";
    const handleB = isChrome ? "#0F172A" : isRed ? "#09090B" : "#3B1B0B";
    const glassTint = isChrome
      ? "rgba(56,189,248,0.16)"
      : isRed
      ? "rgba(239,68,68,0.12)"
      : "rgba(186,230,253,0.15)";
    const glintCol = isChrome ? "rgba(125,211,252,0.55)" : "rgba(255,255,255,0.55)";

    ctx.save();
    ctx.translate(cx + bobX, cy + bobY);
    ctx.rotate(wobble);
    ctx.scale(scaleIn, scaleIn);

    // Optional soft dark backdrop card when "No BG" is turned off
    if (showBg) {
      const cardW = lensR * 2.9;
      const cardH = lensR * 2.9;
      const bgGrad = ctx.createRadialGradient(0, 0, lensR * 0.2, 0, 0, lensR * 1.55);
      bgGrad.addColorStop(0, "rgba(15,23,42,0.55)");
      bgGrad.addColorStop(1, "rgba(2,6,23,0.92)");
      ctx.save();
      ctx.fillStyle = bgGrad;
      ctx.strokeStyle = isChrome ? "rgba(148,163,184,0.4)" : isRed ? "rgba(239,68,68,0.45)" : "rgba(250,204,21,0.4)";
      ctx.lineWidth = Math.max(2, 3 * s);
      rr(ctx, -cardW / 2, -cardH / 2 + lensR * 0.16, cardW, cardH, 24 * s);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Handle angle (bottom-right ~42 degrees)
    const hAngle = Math.PI * 0.245;
    const hStart = lensR * 0.99;
    const hLen = lensR * 1.38;
    const ferruleLen = lensR * 0.24;
    const hWidth = lensR * 0.24;

    // 1) Cast drop shadow under handle & rim
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = Math.max(14, 24 * s);
    ctx.shadowOffsetX = Math.max(6, 10 * s);
    ctx.shadowOffsetY = Math.max(10, 16 * s);

    // Draw Handle (rotated along hAngle)
    ctx.save();
    ctx.rotate(hAngle);

    // Metallic ferrule connector
    const fGrad = ctx.createLinearGradient(0, -hWidth * 0.55, 0, hWidth * 0.55);
    fGrad.addColorStop(0, rimA);
    fGrad.addColorStop(0.5, rimB);
    fGrad.addColorStop(1, rimC);
    ctx.fillStyle = fGrad;
    rr(ctx, hStart - lensR * 0.04, -hWidth * 0.42, ferruleLen, hWidth * 0.84, hWidth * 0.18);
    ctx.fill();

    // Main ergonomic grip handle
    const gGrad = ctx.createLinearGradient(0, -hWidth * 0.65, 0, hWidth * 0.65);
    gGrad.addColorStop(0, isChrome ? "#94A3B8" : isRed ? "#52525B" : "#B45309");
    gGrad.addColorStop(0.28, handleA);
    gGrad.addColorStop(0.85, handleB);
    gGrad.addColorStop(1, "#000000");
    ctx.fillStyle = gGrad;
    rr(ctx, hStart + ferruleLen * 0.72, -hWidth * 0.55, hLen - ferruleLen * 0.5, hWidth * 1.1, hWidth * 0.5);
    ctx.fill();

    // Metallic grip ring
    ctx.fillStyle = fGrad;
    rr(ctx, hStart + ferruleLen * 0.72, -hWidth * 0.56, lensR * 0.08, hWidth * 1.12, hWidth * 0.15);
    ctx.fill();

    // End cap
    ctx.beginPath();
    ctx.arc(hStart + hLen + ferruleLen * 0.16, 0, hWidth * 0.56, -Math.PI / 2, Math.PI / 2);
    ctx.fillStyle = fGrad;
    ctx.fill();
    ctx.restore();

    // 2) Outer 3D Beveled Metallic Rim
    const rimThick = Math.max(8, lensR * 0.165);
    const outerR = lensR + rimThick * 0.5;

    const rimGrad = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
    rimGrad.addColorStop(0, rimA);
    rimGrad.addColorStop(0.32, rimB);
    rimGrad.addColorStop(0.6, rimC);
    rimGrad.addColorStop(0.85, rimB);
    rimGrad.addColorStop(1, rimA);

    ctx.beginPath();
    ctx.arc(0, 0, lensR, 0, Math.PI * 2);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = rimThick;
    ctx.stroke();
    ctx.restore(); // end drop shadow

    // Subtle crisp inner & outer rim highlights for true 3D thickness
    ctx.beginPath();
    ctx.arc(0, 0, lensR + rimThick * 0.44, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = Math.max(1.5, 2.2 * s);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, lensR - rimThick * 0.46, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = Math.max(1.5, 2.2 * s);
    ctx.stroke();

    // 3) Convex Glass Lens Interior (clipped to inner circle)
    const innerR = Math.max(10, lensR - rimThick * 0.5);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, innerR, 0, Math.PI * 2);
    ctx.clip();

    // Base convex glass gradient (crystal clear in center for crisp optical zoom)
    const glassGrad = ctx.createRadialGradient(
      -innerR * 0.3,
      -innerR * 0.3,
      innerR * 0.08,
      0,
      0,
      innerR * 1.05
    );
    glassGrad.addColorStop(0, "rgba(255,255,255,0.16)");
    glassGrad.addColorStop(0.58, "rgba(255,255,255,0.02)");
    glassGrad.addColorStop(0.86, glassTint);
    glassGrad.addColorStop(1, "rgba(0,0,0,0.28)");

    // REAL-TIME OPTICAL MAGNIFICATION: sample underlying canvas pixels inside lens
    try {
      const srcCanvas = ctx.canvas;
      if (srcCanvas && typeof ctx.getTransform === "function" && innerR > 12) {
        const m = ctx.getTransform();
        const mag = 1.38; // optical magnification factor
        const screenCx = m.e;
        const screenCy = m.f;
        const scaleX = Math.hypot(m.a, m.b) || 1;
        const scaleY = Math.hypot(m.c, m.d) || 1;
        const sampleRx = (innerR * scaleX) / mag;
        const sampleRy = (innerR * scaleY) / mag;
        const sx0 = screenCx - sampleRx;
        const sy0 = screenCy - sampleRy;
        const sw = sampleRx * 2;
        const sh = sampleRy * 2;
        if (sw > 4 && sh > 4) {
          const g = globalThis as unknown as { __mmMagBuf?: HTMLCanvasElement };
          if (!g.__mmMagBuf) g.__mmMagBuf = document.createElement("canvas");
          const buf = g.__mmMagBuf;
          const bw = Math.max(8, Math.round(innerR * scaleX * 2));
          const bh = Math.max(8, Math.round(innerR * scaleY * 2));
          if (buf.width !== bw) buf.width = bw;
          if (buf.height !== bh) buf.height = bh;
          const bctx = buf.getContext("2d");
          if (bctx) {
            bctx.clearRect(0, 0, bw, bh);
            bctx.imageSmoothingEnabled = true;
            bctx.imageSmoothingQuality = "high";
            bctx.drawImage(srcCanvas, sx0, sy0, sw, sh, 0, 0, bw, bh);
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(buf, screenCx - bw / 2, screenCy - bh / 2, bw, bh);
            ctx.restore();
          }
        }
      }
    } catch {
      // Fallback gracefully if canvas sampling isn't available
    }

    ctx.fillStyle = glassGrad;
    ctx.fillRect(-innerR, -innerR, innerR * 2, innerR * 2);

    // Style-specific lens details
    if (isChrome) {
      // HUD crosshair reticle & animated scan line
      ctx.strokeStyle = "rgba(56,189,248,0.5)";
      ctx.lineWidth = Math.max(1.5, 2 * s);
      ctx.beginPath();
      ctx.arc(0, 0, innerR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * innerR * 0.58, Math.sin(a) * innerR * 0.58);
        ctx.lineTo(Math.cos(a) * innerR * 0.86, Math.sin(a) * innerR * 0.86);
        ctx.stroke();
      }
      const scanY = -innerR + ((elapsed * 0.55) % 1) * innerR * 2;
      const scanGrad = ctx.createLinearGradient(0, scanY - innerR * 0.14, 0, scanY + 2);
      scanGrad.addColorStop(0, "rgba(56,189,248,0)");
      scanGrad.addColorStop(1, "rgba(56,189,248,0.55)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(-innerR, scanY - innerR * 0.14, innerR * 2, innerR * 0.16);
    } else if (isRed) {
      // Subtle rim-hugging pulsing focus ring (keeps magnified center unobstructed)
      const pulse = 0.85 + 0.04 * Math.sin(elapsed * 4.5);
      ctx.strokeStyle = "rgba(239,68,68,0.46)";
      ctx.lineWidth = Math.max(1.5, 2.4 * s);
      ctx.setLineDash([innerR * 0.18, innerR * 0.12]);
      ctx.beginPath();
      ctx.arc(0, 0, innerR * pulse, elapsed * 0.5, elapsed * 0.5 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Optional custom text inside lens (when user enters Title / Subtitle)
    const hasTitle = (w.title || "").trim().length > 0;
    const hasSub = (w.subtitle || "").trim().length > 0;
    if (hasTitle || hasSub) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 8 * s;
      if (hasSub) {
        ctx.fillStyle = isChrome ? "#7DD3FC" : isRed ? "#FCA5A5" : "#FDE047";
        ctx.font = `900 ${Math.max(10, innerR * 0.22 * fs)}px ${font}`;
        ctx.fillText(w.subtitle!.trim().toUpperCase(), 0, hasTitle ? -innerR * 0.2 : 0, innerR * 1.55);
      }
      if (hasTitle) {
        ctx.fillStyle = fg || "#FFFFFF";
        ctx.font = `900 ${Math.max(14, innerR * 0.34 * fs)}px ${font}`;
        ctx.fillText(w.title!.trim(), 0, hasSub ? innerR * 0.16 : 0, innerR * 1.65);
      }
      ctx.shadowBlur = 0;
    }

    // Static curved dome crescent specular highlight (top-left)
    ctx.beginPath();
    ctx.ellipse(-innerR * 0.38, -innerR * 0.38, innerR * 0.34, innerR * 0.14, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.42)";
    ctx.fill();

    // Animated diagonal light reflection sweep
    const sweepPos = ((elapsed * 0.38) % 1.8) - 0.4;
    const sx = -innerR * 1.8 + sweepPos * innerR * 3.6;
    ctx.save();
    ctx.rotate(-Math.PI / 4);
    const sheen = ctx.createLinearGradient(sx, -innerR, sx + innerR * 0.38, innerR);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(0.5, glintCol);
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(sx, -innerR * 1.6, innerR * 0.42, innerR * 3.2);
    ctx.restore();

    ctx.restore(); // end lens clip
    ctx.restore(); // end widget transform
    return true;
  }

  return false;
}
