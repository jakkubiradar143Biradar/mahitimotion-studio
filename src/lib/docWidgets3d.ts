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

    const pad = rect.w * 0.06;
    ctx.fillStyle = markerCol;
    rr(ctx, pad, rect.h * 0.09, Math.max(6, rect.w * 0.015), rect.h * 0.09, 3 * s);
    ctx.fill();

    ctx.fillStyle = isDark ? "#94A3B8" : "#64748B";
    ctx.font = `800 ${Math.max(10, rect.h * 0.075 * fs)}px ${font}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText((w.subtitle || "BREAKING REPORT • 2026").toUpperCase(), pad + rect.w * 0.035, rect.h * 0.135);

    const lines = (w.points && w.points.length > 0 ? w.points : [w.title || "ಮಹತ್ವದ ದಾಖಲೆ ಬಹಿರಂಗ"]).slice(0, 4);
    const startY = rect.h * 0.34;
    const gap = (rect.h * 0.56) / Math.max(1, lines.length);

    for (let i = 0; i < lines.length; i++) {
      const ly = startY + i * gap;
      const lp = clamp01((elapsed - i * 0.35) / Math.max(0.4, (dur * 0.55) / lines.length));
      const le = easeOut(lp);
      ctx.font = `900 ${Math.max(12, Math.min(rect.h * 0.13, gap * 0.52) * fs)}px ${font}`;
      const tw = Math.min(rect.w - pad * 2, ctx.measureText(lines[i]).width + 18 * s);

      if (style === "s2") {
        // Animated red underline brush
        ctx.fillStyle = markerCol;
        rr(ctx, pad, ly + gap * 0.2, tw * le, Math.max(4, gap * 0.11), 3 * s);
        ctx.fill();
      } else {
        // Animated marker sweep behind text
        ctx.save();
        ctx.globalAlpha = isDark ? 0.32 : 0.72;
        ctx.fillStyle = markerCol;
        rr(ctx, pad - 6 * s, ly - gap * 0.28, tw * le, gap * 0.56, 6 * s);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = textCol;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lines[i], pad, ly, rect.w - pad * 2);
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

    const cards = (
      w.points && w.points.length >= 2
        ? w.points
        : ["ಸಾಕ್ಷಿ 1", "ಸಾಕ್ಷಿ 2", "ಮುಖ್ಯ ಲಿಂಕ್", "ಅಂತಿಮ ಸತ್ಯ"]
    ).slice(0, 4);
    const pos = [
      { x: rect.w * 0.24, y: rect.h * 0.3 },
      { x: rect.w * 0.76, y: rect.h * 0.28 },
      { x: rect.w * 0.3, y: rect.h * 0.74 },
      { x: rect.w * 0.74, y: rect.h * 0.72 },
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

  return false;
}
