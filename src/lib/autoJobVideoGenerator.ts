import { createDefaultSlide, MotionSlide, SlideWidget } from "@/types/motion";

export interface AutoJobInput {
  title: string;
  description?: string;
  bullets?: string[];
  imageUrl?: string | null;
  watermark?: string;
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function extractNumber(text: string, fallback: number): number {
  const m = text.match(/(\d{2,5})\s*(?:\+|ಹುದ್ದೆ|posts|vacanc)/i) || text.match(/\b(\d{2,5})\b/);
  if (!m) return fallback;
  const n = parseInt(m[1], 10);
  return isFinite(n) && n > 0 && n < 100000 ? n : fallback;
}

function extractSalary(text: string): string {
  const m = text.match(/₹\s?[\d,]+(?:\s*-\s*₹?\s?[\d,]+)?/);
  if (m) return m[0].replace(/\s+/g, " ");
  const m2 = text.match(/(\d{2,3},\d{3})/);
  if (m2) return `₹${m2[1]}`;
  return "₹27,000+";
}

function extractLastDate(text: string): string {
  const m = text.match(/\b(\d{1,2}[-/.]\d{1,2}[-/.]20\d{2})\b/);
  return m ? m[1] : "ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೂ ಮುನ್ನ";
}

export function generateAutoJobSlides(input: AutoJobInput): MotionSlide[] {
  const rawAll = [input.title, input.description || "", ...(input.bullets || [])].join(" ");
  const title = (input.title || "ಹೊಸ ಸರ್ಕಾರಿ ನೇಮಕಾತಿ 2026").trim();
  const totalPosts = extractNumber(rawAll, 150);
  const salary = extractSalary(rawAll);
  const lastDate = extractLastDate(rawAll);
  const wm = input.watermark || "mahitichakra.in";

  const cleanBullets = (input.bullets || [])
    .map((b) => b.trim())
    .filter((b) => b.length > 3)
    .slice(0, 4);

  const checklistPoints =
    cleanBullets.length >= 2
      ? cleanBullets
      : [
          "SSLC / PUC / ಪದವಿ ಪಾಸಾಗಿರಬೇಕು",
          "ವಯೋಮಿತಿ: 18 – 35 ವರ್ಷ",
          "ಕನ್ನಡ ಭಾಷೆ ಜ್ಞಾನ ಕಡ್ಡಾಯ",
          "ಆನ್‌ಲೈನ್ ಅರ್ಜಿ ಲಭ್ಯ",
        ];

  // Slide 1: Intro Hook (Elastic Pop + Live Badge + Title Text Box)
  const s1 = createDefaultSlide("photo");
  s1.id = makeId("auto-s1");
  s1.duration = 6;
  s1.themeOverride = "blueprintNavy";
  s1.transition = "elasticPop";
  s1.sfx = "impact";
  s1.photoMotion = "zoomIn";
  s1.headline = "";
  s1.kicker = "";
  s1.subtitle = "";
  s1.pillText = "";
  s1.points = [];
  if (input.imageUrl) {
    s1.mediaUrl = input.imageUrl;
    s1.mediaType = "image";
    s1.mediaFrame = "fullBleed";
  }
  const s1Widgets: SlideWidget[] = [
    {
      id: makeId("w"),
      type: "badge",
      title: "LATEST RECRUITMENT 2026",
      subtitle: "",
      badgeText: "● NEW",
      x: 0.5,
      y: 0.22,
      width: 0.36,
      height: 0.09,
      startTime: 0.1,
      endTime: 6,
      accentColor: "#F5C518",
      bgColor: "#DC2626",
      textColor: "#FFFFFF",
      anim: "pop",
      fontSize: 1,
    },
    {
      id: makeId("w"),
      type: "textBox",
      title: title.slice(0, 52),
      subtitle: input.description?.slice(0, 68) || "ಸಂಪೂರ್ಣ ಮಾಹಿತಿ ಈ ವಿಡಿಯೋದಲ್ಲಿ!",
      x: 0.5,
      y: 0.56,
      width: 0.78,
      height: 0.3,
      startTime: 0.4,
      endTime: 6,
      accentColor: "#F5C518",
      bgColor: "#061224",
      textColor: "#FFFFFF",
      anim: "slideUp",
      fontSize: 1.05,
    },
  ];
  s1.widgets = s1Widgets;

  // Slide 2: Vacancy Counter + Growth Graph
  const s2 = createDefaultSlide("odometer");
  s2.id = makeId("auto-s2");
  s2.duration = 7;
  s2.themeOverride = "obsidianGold";
  s2.transition = "blurFade";
  s2.sfx = "pop";
  s2.headline = "";
  s2.kicker = "";
  s2.subtitle = "";
  s2.pillText = "";
  s2.points = [];
  s2.widgets = [
    {
      id: makeId("w"),
      type: "counting",
      title: "ಒಟ್ಟು ಖಾಲಿ ಹುದ್ದೆಗಳು",
      subtitle: "Total Vacancies",
      x: 0.3,
      y: 0.5,
      width: 0.42,
      height: 0.36,
      startTime: 0.2,
      endTime: 7,
      accentColor: "#F5C518",
      bgColor: "#0B1220",
      textColor: "#FFFFFF",
      anim: "pop",
      numberFrom: 0,
      numberTo: totalPosts,
      prefix: "",
      suffix: "+",
      fontSize: 1.1,
    },
    {
      id: makeId("w"),
      type: "graph",
      title: "ಹುದ್ದೆಗಳ ವಿವರ",
      subtitle: "",
      x: 0.72,
      y: 0.5,
      width: 0.4,
      height: 0.42,
      startTime: 0.7,
      endTime: 7,
      accentColor: "#3B82F6",
      bgColor: "#0D1526",
      textColor: "#FFFFFF",
      anim: "slideUp",
      graphType: "bar",
      items: [
        { label: "UR", value: Math.max(10, Math.round(totalPosts * 0.45)) },
        { label: "OBC", value: Math.max(8, Math.round(totalPosts * 0.3)) },
        { label: "SC/ST", value: Math.max(5, Math.round(totalPosts * 0.25)) },
      ],
      fontSize: 1,
    },
  ];

  // Slide 3: Eligibility Checklist
  const s3 = createDefaultSlide("checklist");
  s3.id = makeId("auto-s3");
  s3.duration = 7;
  s3.themeOverride = "creamGrid";
  s3.transition = "slideSoft";
  s3.sfx = "whoosh";
  s3.headline = "";
  s3.kicker = "";
  s3.subtitle = "";
  s3.pillText = "";
  s3.points = [];
  s3.widgets = [
    {
      id: makeId("w"),
      type: "checklist",
      title: "ಅರ್ಹತೆ ಮತ್ತು ಮುಖ್ಯ ಅಂಶಗಳು",
      subtitle: "",
      x: 0.5,
      y: 0.5,
      width: 0.72,
      height: 0.56,
      startTime: 0.2,
      endTime: 7,
      accentColor: "#16A34A",
      bgColor: "#111827",
      textColor: "#FFFFFF",
      anim: "slideRight",
      points: checklistPoints,
      fontSize: 1.05,
    },
  ];

  // Slide 4: Salary Stat Card + Progress Bar
  const s4 = createDefaultSlide("statGrid");
  s4.id = makeId("auto-s4");
  s4.duration = 6;
  s4.themeOverride = "forestGreen";
  s4.transition = "zoomSoft";
  s4.sfx = "chime";
  s4.headline = "";
  s4.kicker = "";
  s4.subtitle = "";
  s4.pillText = "";
  s4.points = [];
  s4.widgets = [
    {
      id: makeId("w"),
      type: "statCard",
      title: salary,
      subtitle: "ಮಾಸಿಕ ವೇತನ ಶ್ರೇಣಿ",
      badgeText: "SALARY / PAY SCALE",
      x: 0.5,
      y: 0.4,
      width: 0.52,
      height: 0.34,
      startTime: 0.2,
      endTime: 6,
      accentColor: "#B6E62E",
      bgColor: "#0B2814",
      textColor: "#FFFFFF",
      anim: "zoomIn",
      fontSize: 1.15,
    },
    {
      id: makeId("w"),
      type: "progressBar",
      title: "ನೇರ ನೇಮಕಾತಿ ಅವಕಾಶ",
      subtitle: "",
      x: 0.5,
      y: 0.74,
      width: 0.58,
      height: 0.16,
      startTime: 0.7,
      endTime: 6,
      accentColor: "#B6E62E",
      bgColor: "#081C0E",
      textColor: "#FFFFFF",
      anim: "slideLeft",
      percent: 90,
      fontSize: 1,
    },
  ];

  // Slide 5: Important Alert + Countdown Timer
  const s5 = createDefaultSlide("highlightBox");
  s5.id = makeId("auto-s5");
  s5.duration = 6;
  s5.themeOverride = "crimsonNews";
  s5.transition = "flipUp";
  s5.sfx = "tick";
  s5.headline = "";
  s5.kicker = "";
  s5.subtitle = "";
  s5.pillText = "";
  s5.points = [];
  s5.widgets = [
    {
      id: makeId("w"),
      type: "alert",
      title: "ಮುಖ್ಯ ಸೂಚನೆ!",
      subtitle: `ಕೊನೆಯ ದಿನಾಂಕ: ${lastDate}`,
      badgeText: "LAST DATE",
      x: 0.5,
      y: 0.44,
      width: 0.66,
      height: 0.28,
      startTime: 0.2,
      endTime: 6,
      accentColor: "#EF4444",
      bgColor: "#240C0C",
      textColor: "#FFFFFF",
      anim: "bounce",
      fontSize: 1.1,
    },
    {
      id: makeId("w"),
      type: "badge",
      title: "ತಕ್ಷಣ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ",
      subtitle: "",
      badgeText: "⚡ HURRY",
      x: 0.5,
      y: 0.74,
      width: 0.38,
      height: 0.1,
      startTime: 0.8,
      endTime: 6,
      accentColor: "#F5C518",
      bgColor: "#F59E0B",
      textColor: "#000000",
      anim: "pop",
      fontSize: 1,
    },
  ];

  // Slide 6: Outro / CTA
  const s6 = createDefaultSlide("subscribeCta");
  s6.id = makeId("auto-s6");
  s6.duration = 5.5;
  s6.themeOverride = "royalBlue";
  s6.transition = "glowPulse";
  s6.sfx = "chime";
  s6.headline = "";
  s6.kicker = "";
  s6.subtitle = "";
  s6.pillText = "";
  s6.points = [];
  s6.widgets = [
    {
      id: makeId("w"),
      type: "quote",
      title: `ಹೆಚ್ಚಿನ ಉದ್ಯೋಗ ಮಾಹಿತಿಗಾಗಿ ಭೇಟಿ ನೀಡಿ: ${wm}`,
      subtitle: "Like • Share • Subscribe",
      x: 0.5,
      y: 0.46,
      width: 0.72,
      height: 0.3,
      startTime: 0.2,
      endTime: 5.5,
      accentColor: "#F5C518",
      bgColor: "#0D1A3A",
      textColor: "#FFFFFF",
      anim: "blurFade",
      fontSize: 1.05,
    },
    {
      id: makeId("w"),
      type: "badge",
      title: wm,
      subtitle: "",
      badgeText: "🔔 SUBSCRIBE",
      x: 0.5,
      y: 0.74,
      width: 0.42,
      height: 0.1,
      startTime: 0.6,
      endTime: 5.5,
      accentColor: "#F26513",
      bgColor: "#F26513",
      textColor: "#FFFFFF",
      anim: "pop",
      fontSize: 1,
    },
  ];

  return [s1, s2, s3, s4, s5, s6];
}
