import { SFXType } from "@/lib/sfxEngine";

export type MotionTheme =
  | "creamGrid"
  | "forestGreen"
  | "blueprintNavy"
  | "obsidianGold"
  | "royalBlue"
  | "darkCharcoal"
  | "voxYellow"
  | "crimsonNews"
  | "emeraldLight"
  | "slateMinimal";

export type SlideLayout =
  | "photo"
  | "mobileScreen"
  | "laptopScreen"
  | "checklist"
  | "numbered"
  | "odometer"
  | "graph"
  | "document"
  | "comparison"
  | "quote"
  | "timeline"
  | "fullPhoto"
  | "statGrid"
  | "highlightBox"
  | "vsCompare"
  | "progressRings"
  | "breakingNews"
  | "subscribeCta"
  | "mistakeCard"
  | "analyticsDash"
  | "blueprintFlow";

export type GraphType = "bar" | "line" | "donut";

export type MediaFrameStyle =
  | "whiteCard"
  | "tilt3d"
  | "polaroid"
  | "neonGlass"
  | "circle"
  | "phoneFrame"
  | "laptopFrame"
  | "fullBleed";

export type FreeTextAnim =
  | "blurFade"
  | "slideUp"
  | "slideLeft"
  | "slideRight"
  | "pop"
  | "zoomIn"
  | "typewriter"
  | "bounce"
  | "none";

export interface CustomTextItem {
  id: string;
  text: string;
  x: number; // 0 to 1
  y: number; // 0 to 1
  moveEnabled?: boolean;
  endX?: number;
  endY?: number;
  fontSize: number; // base 1080/1920 px
  color: string;
  bgColor: string;
  useBox: boolean;
  bold: boolean;
  rotation: number;
  anim: FreeTextAnim;
  startTime: number; // seconds inside slide
  endTime: number; // seconds inside slide
}

export type AspectMode = "16:9" | "9:16" | "1:1" | "4:5" | "4:3" | "21:9";
export type VideoQuality = "1080p" | "4k";

export function getAspectDimensions(aspect: AspectMode, quality: VideoQuality): { w: number; h: number } {
  const mult = quality === "4k" ? 2 : 1;
  switch (aspect) {
    case "9:16":
      return { w: 1080 * mult, h: 1920 * mult };
    case "1:1":
      return { w: 1080 * mult, h: 1080 * mult };
    case "4:5":
      return { w: 1080 * mult, h: 1350 * mult };
    case "4:3":
      return { w: 1440 * mult, h: 1080 * mult };
    case "21:9":
      return { w: 2520 * mult, h: 1080 * mult };
    case "16:9":
    default:
      return { w: 1920 * mult, h: 1080 * mult };
  }
}

export type PillStyle = "none" | "whiteQuestion" | "darkBullet" | "accentSolid";

export type TransitionStyle =
  | "blurFade"
  | "slideSoft"
  | "slideLeft"
  | "zoomSoft"
  | "elasticPop"
  | "flipUp"
  | "glowPulse"
  | "blurSlide"
  | "typeReveal"
  | "typewriter"
  | "fade";

export type PhotoMotion =
  | "none"
  | "zoomIn"
  | "zoomOut"
  | "panLeft"
  | "panRight"
  | "float3d"
  | "rotateZoom";

export interface PointItem {
  id: string;
  text: string;
  meta?: string; // optional date/year/number for timeline & statGrid
}

export interface MotionSlide {
  id: string;
  duration: number;
  layout: SlideLayout;
  kicker: string;
  headline: string;
  subtitle: string;
  pillText: string;
  pillStyle: PillStyle;
  mediaUrl: string | null;
  mediaType: "image" | "video" | "none";
  mediaFileName: string | null;
  mediaFrame?: MediaFrameStyle;
  mediaScale?: number; // 0.4 to 1.8
  mediaOffsetX?: number; // -0.5 to 0.5
  mediaOffsetY?: number; // -0.5 to 0.5
  photoMotion?: PhotoMotion;
  customTexts?: CustomTextItem[];
  widgets?: SlideWidget[];
  captionText?: string; // Bottom keyword-highlighted subtitle (wrap words in *stars* for gold!)
  stepLabel?: string; // Label shown in top horizontal stepper
  showHost?: boolean; // Show floating host/avatar cutout on this slide
  points: PointItem[];
  // Odometer / Big Number Range Counter (From -> To)
  numberFrom?: number;
  numberValue: number;
  numberDuration?: number; // seconds to finish counting
  numberPrefix: string;
  numberSuffix: string;
  // Animated Graphs
  graphType?: GraphType;
  // Slide entry sound effect
  sfx?: SFXType;
  // Split Comparison
  compLeftLabel: string;
  compLeftValue: number;
  compRightLabel: string;
  compRightValue: number;
  // Document card header
  docHeader: string;
  // Custom per-slide overrides (full editing freedom!)
  themeOverride?: MotionTheme;
  customAccent?: string;
  headlineScale?: number; // 0.6 to 1.6
  bodyScale?: number; // 0.7 to 1.5
  textAlign?: "left" | "center" | "right";
  transition: TransitionStyle;
}

export interface MotionProject {
  id: string;
  name: string;
  watermark: string;
  theme: MotionTheme;
  aspect: AspectMode;
  quality: VideoQuality;
  transitionSpeed: number;
  staggerDelay: number;
  fontFamily: string;
  showProgressBar?: boolean;
  progressBarColor?: string;
  showVignette?: boolean;
  showChapterTag?: boolean;
  showParticles?: boolean;
  showSheen?: boolean;
  showFilmGrain?: boolean;
  showHudFrame?: boolean;
  showStepper?: boolean; // Top horizontal chapter progress stepper (Growthesh style!)
  hostImageUrl?: string | null;
  hostFileName?: string | null;
  hostSide?: "left" | "right";
  hostScale?: number;
  sfxVolume?: number;
  customBgColor?: string;
  customBgImageUrl?: string | null;
  customBgFileName?: string | null;
  voiceUrl: string | null;
  voiceFileName: string | null;
  voiceVolume: number;
  bgmUrl: string | null;
  bgmFileName: string | null;
  bgmVolume: number;
  slides: MotionSlide[];
  updatedAt: number;
}

export interface ThemePalette {
  id: MotionTheme;
  label: string;
  bgBase: string;
  bgAlt: string;
  gridColor: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  accentDark: string;
  alert: string;
  cardBg: string;
  cardText: string;
  pillDarkBg: string;
  watermarkColor: string;
  dotColor: string;
  checkBg: string;
  isDark: boolean;
  styleType: "grid" | "stripes" | "dots";
}

export const THEME_PALETTES: Record<MotionTheme, ThemePalette> = {
  creamGrid: {
    id: "creamGrid",
    label: "Warm Sand Paper",
    bgBase: "#FAF3E8",
    bgAlt: "#EEDFCC",
    gridColor: "rgba(120, 88, 56, 0.1)",
    textPrimary: "#231A12",
    textMuted: "#6B5440",
    accent: "#D9480F",
    accentDark: "#9C2F06",
    alert: "#E03131",
    cardBg: "#FFFFFF",
    cardText: "#231A12",
    pillDarkBg: "#231A12",
    watermarkColor: "#D9480F",
    dotColor: "#D9480F",
    checkBg: "#2B8A3E",
    isDark: false,
    styleType: "grid",
  },
  forestGreen: {
    id: "forestGreen",
    label: "Emerald Matrix",
    bgBase: "#031811",
    bgAlt: "#0A3828",
    gridColor: "rgba(52, 211, 153, 0.09)",
    textPrimary: "#ECFDF5",
    textMuted: "#A7F3D0",
    accent: "#10B981",
    accentDark: "#065F46",
    alert: "#F59E0B",
    cardBg: "#062C1E",
    cardText: "#ECFDF5",
    pillDarkBg: "#02110C",
    watermarkColor: "#34D399",
    dotColor: "#10B981",
    checkBg: "#059669",
    isDark: true,
    styleType: "grid",
  },
  blueprintNavy: {
    id: "blueprintNavy",
    label: "Ocean Deep Teal",
    bgBase: "#041C24",
    bgAlt: "#0A3D4C",
    gridColor: "rgba(34, 211, 238, 0.1)",
    textPrimary: "#ECFEFF",
    textMuted: "#A5F3FC",
    accent: "#06B6D4",
    accentDark: "#0E7490",
    alert: "#FB7185",
    cardBg: "#072A35",
    cardText: "#ECFEFF",
    pillDarkBg: "#021117",
    watermarkColor: "#22D3EE",
    dotColor: "#06B6D4",
    checkBg: "#0891B2",
    isDark: true,
    styleType: "dots",
  },
  obsidianGold: {
    id: "obsidianGold",
    label: "Pure Black Studio",
    bgBase: "#050505",
    bgAlt: "#141414",
    gridColor: "rgba(255, 255, 255, 0.05)",
    textPrimary: "#FFFFFF",
    textMuted: "#A3A3A3",
    accent: "#F97316",
    accentDark: "#9A3412",
    alert: "#EF4444",
    cardBg: "#121212",
    cardText: "#FFFFFF",
    pillDarkBg: "#000000",
    watermarkColor: "#F97316",
    dotColor: "#F97316",
    checkBg: "#22C55E",
    isDark: true,
    styleType: "dots",
  },
  voxYellow: {
    id: "voxYellow",
    label: "Sunset Amber",
    bgBase: "#2A0D07",
    bgAlt: "#5E1D0E",
    gridColor: "rgba(251, 146, 60, 0.09)",
    textPrimary: "#FFF7ED",
    textMuted: "#FED7AA",
    accent: "#FB923C",
    accentDark: "#C2410C",
    alert: "#FACC15",
    cardBg: "#3B130B",
    cardText: "#FFF7ED",
    pillDarkBg: "#1C0804",
    watermarkColor: "#FDBA74",
    dotColor: "#FB923C",
    checkBg: "#EA580C",
    isDark: true,
    styleType: "stripes",
  },
  crimsonNews: {
    id: "crimsonNews",
    label: "Ruby Studio Red",
    bgBase: "#22050B",
    bgAlt: "#4C0B1B",
    gridColor: "rgba(244, 63, 94, 0.1)",
    textPrimary: "#FFF1F2",
    textMuted: "#FECDD3",
    accent: "#F43F5E",
    accentDark: "#9F1239",
    alert: "#FDE047",
    cardBg: "#330712",
    cardText: "#FFF1F2",
    pillDarkBg: "#140206",
    watermarkColor: "#FB7185",
    dotColor: "#F43F5E",
    checkBg: "#E11D48",
    isDark: true,
    styleType: "stripes",
  },
  royalBlue: {
    id: "royalBlue",
    label: "Cyber Neon Purple",
    bgBase: "#14062E",
    bgAlt: "#2B0A5A",
    gridColor: "rgba(192, 132, 252, 0.1)",
    textPrimary: "#FAF5FF",
    textMuted: "#E9D5FF",
    accent: "#C084FC",
    accentDark: "#6B21A8",
    alert: "#38BDF8",
    cardBg: "#1F0942",
    cardText: "#FAF5FF",
    pillDarkBg: "#0C031C",
    watermarkColor: "#D8B4FE",
    dotColor: "#C084FC",
    checkBg: "#9333EA",
    isDark: true,
    styleType: "grid",
  },
  darkCharcoal: {
    id: "darkCharcoal",
    label: "Steel Graphite",
    bgBase: "#161B22",
    bgAlt: "#262D38",
    gridColor: "rgba(148, 163, 184, 0.08)",
    textPrimary: "#F8FAFC",
    textMuted: "#CBD5E1",
    accent: "#38BDF8",
    accentDark: "#0369A1",
    alert: "#F97316",
    cardBg: "#1E2530",
    cardText: "#F8FAFC",
    pillDarkBg: "#0D1117",
    watermarkColor: "#38BDF8",
    dotColor: "#38BDF8",
    checkBg: "#0284C7",
    isDark: true,
    styleType: "grid",
  },
  emeraldLight: {
    id: "emeraldLight",
    label: "Sky Breeze Light",
    bgBase: "#F0F8FF",
    bgAlt: "#D9ECFF",
    gridColor: "rgba(37, 99, 235, 0.08)",
    textPrimary: "#0F172A",
    textMuted: "#475569",
    accent: "#2563EB",
    accentDark: "#1D4ED8",
    alert: "#EA580C",
    cardBg: "#FFFFFF",
    cardText: "#0F172A",
    pillDarkBg: "#0F172A",
    watermarkColor: "#2563EB",
    dotColor: "#2563EB",
    checkBg: "#2563EB",
    isDark: false,
    styleType: "dots",
  },
  slateMinimal: {
    id: "slateMinimal",
    label: "Soft Pearl White",
    bgBase: "#FFFFFF",
    bgAlt: "#EDF2F7",
    gridColor: "rgba(15, 23, 42, 0.06)",
    textPrimary: "#0F172A",
    textMuted: "#64748B",
    accent: "#111827",
    accentDark: "#000000",
    alert: "#E11D48",
    cardBg: "#F8FAFC",
    cardText: "#0F172A",
    pillDarkBg: "#111827",
    watermarkColor: "#111827",
    dotColor: "#111827",
    checkBg: "#111827",
    isDark: false,
    styleType: "grid",
  },
};

export const FONT_CHOICES = [
  { label: "Noto Sans Kannada (Clean)", value: "'Noto Sans Kannada', 'Inter', sans-serif" },
  { label: "Tiro Kannada (Documentary)", value: "'Tiro Kannada', 'Noto Sans Kannada', serif" },
  { label: "Inter + Kannada", value: "'Inter', 'Noto Sans Kannada', sans-serif" },
  { label: "Montserrat + Kannada", value: "'Montserrat', 'Noto Sans Kannada', sans-serif" },
];

export function createDefaultSlide(layout: SlideLayout = "photo"): MotionSlide {
  const defaultPoints: Record<string, PointItem[]> = {
    timeline: [
      { id: "tm1", meta: "ಹಂತ 1", text: "ಅಧಿಸೂಚನೆ ಪ್ರಕಟಣೆ" },
      { id: "tm2", meta: "ಹಂತ 2", text: "ಆನ್‌ಲೈನ್ ಅರ್ಜಿ ಸಲ್ಲಿಕೆ" },
      { id: "tm3", meta: "ಹಂತ 3", text: "ಪರೀಕ್ಷೆ ಮತ್ತು ಫಲಿತಾಂಶ" },
    ],
    graph: [
      { id: "g1", meta: "420", text: "2023" },
      { id: "g2", meta: "760", text: "2024" },
      { id: "g3", meta: "1050", text: "2025" },
      { id: "g4", meta: "1386", text: "2026" },
    ],
    progressRings: [
      { id: "pr1", meta: "100", text: "ಆನ್‌ಲೈನ್ ಅರ್ಜಿ" },
      { id: "pr2", meta: "75", text: "ಅರ್ಹತೆ" },
      { id: "pr3", meta: "90", text: "ಆಯ್ಕೆ ಅವಕಾಶ" },
    ],
    highlightBox: [
      { id: "hb1", text: "ಕೊನೆಯ ದಿನಾಂಕ: 31 ಡಿಸೆಂಬರ್ 2026" },
      { id: "hb2", text: "ದಾಖಲೆಗಳು: ಆಧಾರ್, ಅಂಕಪಟ್ಟಿ, ಭಾವಚಿತ್ರ" },
    ],
    mistakeCard: [
      { id: "mk1", text: "Daily Low-Quality Uploads" },
      { id: "mk2", text: "Random Topic / No Niche" },
      { id: "mk3", text: "Weak Title & Thumbnail" },
    ],
    analyticsDash: [
      { id: "an1", meta: "14.2K", text: "Impressions" },
      { id: "an2", meta: "8.4%", text: "CTR" },
      { id: "an3", meta: "4:18", text: "Avg Duration" },
      { id: "an4", meta: "56%", text: "Retention" },
    ],
    blueprintFlow: [
      { id: "bf1", meta: "STEP 1", text: "Video ಮಾಡಿ" },
      { id: "bf2", meta: "STEP 2", text: "Edit ಮಾಡಿ" },
      { id: "bf3", meta: "STEP 3", text: "Title & Upload" },
    ],
    statGrid: [
      { id: "sg1", meta: "1,386", text: "ಒಟ್ಟು ಹುದ್ದೆಗಳು" },
      { id: "sg2", meta: "₹40,000+", text: "ಮಾಸಿಕ ವೇತನ" },
      { id: "sg3", meta: "21–35", text: "ವಯೋಮಿತಿ" },
      { id: "sg4", meta: "ಪದವಿ", text: "ವಿದ್ಯಾರ್ಹತೆ" },
    ],
  };

  return {
    id: `sl-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    duration: 6,
    layout,
    kicker: layout === "quote" ? "ಪ್ರಮುಖ ಮಾಹಿತಿ" : "ಹೊಸ ಮಾಹಿತಿ",
    headline:
      layout === "quote"
        ? "ಸರಿಯಾದ ಸಮಯದಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿದರೆ ಯಶಸ್ಸು ಖಚಿತ."
        : "ಪ್ರಮುಖ ಅಪ್ಡೇಟ್",
    subtitle: layout === "quote" ? "— mahitichakra.in" : "ವಿವರವಾಗಿ ತಿಳಿಯಿರಿ",
    pillText: layout === "photo" ? "ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ್ದೀರಾ?" : "",
    pillStyle: layout === "photo" ? "whiteQuestion" : "none",
    mediaUrl: null,
    mediaType: "none",
    mediaFileName: null,
    photoMotion: "zoomIn",
    points: defaultPoints[layout] || [
      { id: "p1", text: "ಮೊದಲ ಪ್ರಮುಖ ಅಂಶ" },
      { id: "p2", text: "ಎರಡನೇ ಪ್ರಮುಖ ಅಂಶ" },
      { id: "p3", text: "ಮೂರನೇ ಪ್ರಮುಖ ಅಂಶ" },
    ],
    numberValue: 1386,
    numberPrefix: "",
    numberSuffix: "",
    compLeftLabel: "ಉಳಿಕೆ ಮೂಲ ವೃಂದ",
    compLeftValue: 1082,
    compRightLabel: "ಕಲ್ಯಾಣ ಕರ್ನಾಟಕ",
    compRightValue: 304,
    docHeader: "ಅಧಿಸೂಚನೆ",
    headlineScale: 1,
    bodyScale: 1,
    transition: "blurFade",
  };
}

export function createInitialMotionProject(): MotionProject {
  return {
    id: `mp-${Date.now()}`,
    name: "Mahiti Chakra Documentary",
    watermark: "mahitichakra.in",
    theme: "creamGrid",
    aspect: "16:9",
    quality: "1080p",
    transitionSpeed: 1,
    staggerDelay: 0.38,
    fontFamily: "'Noto Sans Kannada', 'Inter', sans-serif",
    showProgressBar: true,
    showVignette: true,
    showChapterTag: true,
    voiceUrl: null,
    voiceFileName: null,
    voiceVolume: 1,
    bgmUrl: null,
    bgmFileName: null,
    bgmVolume: 0.18,
    updatedAt: Date.now(),
    slides: [
      {
        id: "sl-intro",
        duration: 6,
        layout: "photo",
        kicker: "ರೇಷ್ಮೆ ಮತ್ತು ಕೃಷಿ ಮಾರಾಟ ಇಲಾಖೆ",
        headline: "ಗ್ರೂಪ್ ಸಿ",
        subtitle: "ಹುದ್ದೆಗಳಿಗೆ ಪೂರ್ಣ ವಿವರ",
        pillText: "ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ್ದೀರಾ?",
        pillStyle: "whiteQuestion",
        mediaUrl: null,
        mediaType: "none",
        mediaFileName: null,
        photoMotion: "zoomIn",
        points: [],
        numberValue: 0,
        numberPrefix: "",
        numberSuffix: "",
        compLeftLabel: "",
        compLeftValue: 0,
        compRightLabel: "",
        compRightValue: 0,
        docHeader: "ಅಧಿಸೂಚನೆ",
        headlineScale: 1,
        bodyScale: 1,
        transition: "blurFade",
      },
      {
        id: "sl-stats",
        duration: 6,
        layout: "statGrid",
        kicker: "ಒಂದೇ ನೋಟದಲ್ಲಿ",
        headline: "ಮುಖ್ಯಾಂಶಗಳು",
        subtitle: "ಕರ್ನಾಟಕ ಪರೀಕ್ಷಾ ಪ್ರಾಧಿಕಾರ",
        pillText: "",
        pillStyle: "none",
        mediaUrl: null,
        mediaType: "none",
        mediaFileName: null,
        points: [
          { id: "sg1", meta: "1,386", text: "ಒಟ್ಟು ಹುದ್ದೆಗಳು" },
          { id: "sg2", meta: "₹40,000+", text: "ಮಾಸಿಕ ವೇತನ" },
          { id: "sg3", meta: "21–35", text: "ವಯೋಮಿತಿ" },
          { id: "sg4", meta: "ಪದವಿ", text: "ವಿದ್ಯಾರ್ಹತೆ" },
        ],
        numberValue: 0,
        numberPrefix: "",
        numberSuffix: "",
        compLeftLabel: "",
        compLeftValue: 0,
        compRightLabel: "",
        compRightValue: 0,
        docHeader: "",
        themeOverride: "voxYellow",
        headlineScale: 1,
        bodyScale: 1,
        transition: "blurFade",
      },
      {
        id: "sl-odometer",
        duration: 6,
        layout: "odometer",
        kicker: "ಕೃಷಿ ಇಲಾಖೆಯಲ್ಲಿ",
        headline: "ಹುದ್ದೆಗಳು",
        subtitle: "ಕರ್ನಾಟಕ ಪರೀಕ್ಷಾ ಪ್ರಾಧಿಕಾರ ನೇಮಕಾತಿ",
        pillText: "0.25 ಅಂಕ ಕಡಿತ",
        pillStyle: "darkBullet",
        mediaUrl: null,
        mediaType: "none",
        mediaFileName: null,
        points: [],
        numberValue: 1386,
        numberPrefix: "",
        numberSuffix: "+",
        compLeftLabel: "ಉಳಿಕೆ ಮೂಲ ವೃಂದ",
        compLeftValue: 1082,
        compRightLabel: "ಕಲ್ಯಾಣ ಕರ್ನಾಟಕ",
        compRightValue: 304,
        docHeader: "ಅಧಿಸೂಚನೆ",
        themeOverride: "forestGreen",
        headlineScale: 1,
        bodyScale: 1,
        transition: "blurFade",
      },
      {
        id: "sl-timeline",
        duration: 7,
        layout: "timeline",
        kicker: "ಆಯ್ಕೆ ಪ್ರಕ್ರಿಯೆ",
        headline: "3 ಹಂತಗಳು",
        subtitle: "ಹಂತ ಹಂತವಾಗಿ ತಿಳಿಯಿರಿ",
        pillText: "",
        pillStyle: "none",
        mediaUrl: null,
        mediaType: "none",
        mediaFileName: null,
        points: [
          { id: "tm1", meta: "ಹಂತ 1", text: "ಆನ್‌ಲೈನ್ ಅರ್ಜಿ ಸಲ್ಲಿಕೆ" },
          { id: "tm2", meta: "ಹಂತ 2", text: "OMR ಲಿಖಿತ ಪರೀಕ್ಷೆ" },
          { id: "tm3", meta: "ಹಂತ 3", text: "ದಾಖಲೆ ಪರಿಶೀಲನೆ & ಆಯ್ಕೆ" },
        ],
        numberValue: 0,
        numberPrefix: "",
        numberSuffix: "",
        compLeftLabel: "",
        compLeftValue: 0,
        compRightLabel: "",
        compRightValue: 0,
        docHeader: "",
        headlineScale: 1,
        bodyScale: 1,
        transition: "blurFade",
      },
      {
        id: "sl-quote",
        duration: 5.5,
        layout: "quote",
        kicker: "ಪ್ರಮುಖ ಸಲಹೆ",
        headline: "ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೂ ಮುನ್ನವೇ ನಿಮ್ಮ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        subtitle: "— ಮಾಹಿತಿ ಚಕ್ರ (mahitichakra.in)",
        pillText: "",
        pillStyle: "none",
        mediaUrl: null,
        mediaType: "none",
        mediaFileName: null,
        points: [],
        numberValue: 0,
        numberPrefix: "",
        numberSuffix: "",
        compLeftLabel: "",
        compLeftValue: 0,
        compRightLabel: "",
        compRightValue: 0,
        docHeader: "",
        themeOverride: "royalBlue",
        headlineScale: 1,
        bodyScale: 1,
        transition: "blurFade",
      },
    ],
  };
}

/* =====================================================================
 * DRAG-AND-DROP WIDGETS SYSTEM (KineMaster-style on-canvas overlays)
 * ===================================================================== */
export type WidgetType =
  | "counting"
  | "graph"
  | "analytics"
  | "alert"
  | "textBox"
  | "statCard"
  | "progressBar"
  | "checklist"
  | "badge"
  | "quote"
  | "vsCompare"
  | "timer"
  | "subtitle"
  | "newsTicker"
  | "subscribeBar"
  | "pulseRing"
  | "lowerThird"
  | "compare3d"
  | "donut3d"
  | "seal3d"
  | "doc3d"
  | "coins3d"
  | "portal3d"
  | "steps3d"
  | "map3d"
  | "route3d"
  | "indiaMap3d"
  | "human3d"
  | "robot3d"
  | "calendar3d"
  | "notebook3d"
  | "highlight3d"
  | "timeline3d"
  | "profile3d"
  | "line3d"
  | "board3d"
  | "flow3d"
  | "chapter3d"
  | "pointer3d"
  | "magnifier3d"
  | "imageLayer"
  | "videoLayer"
  | "htmlLayer";

export interface WidgetDataItem {
  label: string;
  value: number;
}

export interface SlideWidget {
  id: string;
  type: WidgetType;
  title: string;
  subtitle: string;
  x: number; // center X normalized 0..1
  y: number; // center Y normalized 0..1
  width: number; // normalized 0.1..0.95
  height: number; // normalized 0.06..0.9
  startTime: number; // seconds inside slide
  endTime: number; // seconds inside slide
  accentColor: string;
  bgColor: string;
  textColor: string;
  noBg?: boolean;
  anim: FreeTextAnim;
  animOut?: FreeTextAnim;
  animSpeed?: number; // seconds for entrance/exit animation (0.2..2.5)
  animDelay?: number; // seconds delay before reacting/animating in
  sfx?: SFXType;
  sfxEnabled?: boolean;
  sfxVolume?: number; // 0..1 per-widget SFX volume
  opacity?: number; // 0.2..1
  fontSize?: number; // multiplier 0.6..2
  rotation?: number; // degrees -180..180
  // Type-specific fields
  numberFrom?: number;
  numberTo?: number;
  prefix?: string;
  suffix?: string;
  graphType?: GraphType;
  items?: WidgetDataItem[];
  points?: string[];
  percent?: number;
  leftLabel?: string;
  leftValue?: string;
  rightLabel?: string;
  rightValue?: string;
  badgeText?: string;
  mediaUrl?: string;
  mediaMotion?: PhotoMotion;
  videoVolume?: number; // 0..1 (default 1.0)
  videoMuted?: boolean; // default false
  motionDuration?: number; // seconds to run layer motion (0 = full layer)
  motionDelay?: number; // seconds to wait before layer motion starts
  motionSpeed?: number; // multiplier 0.2..3.0 (default 1.0)
  motionZoom?: number; // zoom amount 0.1..3.0 (default 0.2 for zoomIn/Out)
  moveFromX?: number; // normalized screen X offset -1..1
  moveFromY?: number; // normalized screen Y offset -1..1
  moveToX?: number; // normalized screen X offset -1..1
  moveToY?: number; // normalized screen Y offset -1..1
  zoomFrom?: number; // start zoom multiplier 0.2..3.0 (default 1.0)
  zoomTo?: number; // end zoom multiplier 0.2..3.0 (default 1.0)
  // 3D Robot Actor customizable settings
  robotMotion?: "float" | "talk" | "wave" | "bounce" | "idle" | "patrol" | "walk" | "point";
  robotTalk?: boolean;
  robotTalkSpeed?: number;
  robotGlow?: string;
  robotFlip?: boolean;
  robotSpeech?: string;
  // 3D Stamp / Verified Seal settings
  sealTick?: boolean;
  sealGlow?: boolean;
  // Custom HTML / CSS / SVG Layer
  htmlCode?: string;
  // Optional explicit timeline track row (0 = L1, 1 = L2, 2 = L3...)
  laneIndex?: number;
}

export interface WidgetTemplate {
  type: WidgetType;
  label: string;
  desc: string;
  emoji: string;
  color: string;
  defaultW: number;
  defaultH: number;
  create: (x?: number, y?: number, slideDur?: number) => SlideWidget;
}

function makeWidgetId() {
  return `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const WIDGET_TEMPLATES: WidgetTemplate[] = [
  {
    type: "counting",
    label: "Counting #",
    desc: "Odometer counter",
    emoji: "🔢",
    color: "#F5C518",
    defaultW: 0.34,
    defaultH: 0.22,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "counting",
      title: "ಒಟ್ಟು ಹುದ್ದೆಗಳು",
      subtitle: "Live Counter",
      x,
      y,
      width: 0.34,
      height: 0.22,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#F5C518",
      bgColor: "#0B1220",
      textColor: "#FFFFFF",
      anim: "pop",
      numberFrom: 0,
      numberTo: 1386,
      prefix: "",
      suffix: "+",
      fontSize: 1,
    }),
  },
  {
    type: "graph",
    label: "Graph / Chart",
    desc: "Bar, Line, Donut",
    emoji: "📊",
    color: "#3B82F6",
    defaultW: 0.42,
    defaultH: 0.36,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "graph",
      title: "ವೃದ್ಧಿ ಗ್ರಾಫ್",
      subtitle: "Growth Chart",
      x,
      y,
      width: 0.42,
      height: 0.36,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#3B82F6",
      bgColor: "#0D1526",
      textColor: "#FFFFFF",
      anim: "slideUp",
      graphType: "bar",
      items: [
        { label: "2023", value: 42 },
        { label: "2024", value: 68 },
        { label: "2025", value: 85 },
        { label: "2026", value: 100 },
      ],
      fontSize: 1,
    }),
  },
  {
    type: "analytics",
    label: "Analytics",
    desc: "KPI dashboard",
    emoji: "📈",
    color: "#10B981",
    defaultW: 0.42,
    defaultH: 0.32,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "analytics",
      title: "Studio Analytics",
      subtitle: "↑ +48.5% ಈ ತಿಂಗಳು",
      x,
      y,
      width: 0.42,
      height: 0.32,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#10B981",
      bgColor: "#0A1412",
      textColor: "#FFFFFF",
      anim: "blurFade",
      items: [
        { label: "Views", value: 124500 },
        { label: "Subscribers", value: 8420 },
        { label: "Watch %", value: 78 },
      ],
      fontSize: 1,
    }),
  },
  {
    type: "alert",
    label: "Alert Box",
    desc: "Warning / Note",
    emoji: "🚨",
    color: "#EF4444",
    defaultW: 0.42,
    defaultH: 0.2,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "alert",
      title: "ಮುಖ್ಯ ಎಚ್ಚರಿಕೆ!",
      subtitle: "ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೂ ಮುನ್ನ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
      x,
      y,
      width: 0.42,
      height: 0.2,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#EF4444",
      bgColor: "#240C0C",
      textColor: "#FFFFFF",
      anim: "bounce",
      badgeText: "IMPORTANT",
      fontSize: 1,
    }),
  },
  {
    type: "textBox",
    label: "Text Box",
    desc: "Custom callout",
    emoji: "📝",
    color: "#F26513",
    defaultW: 0.4,
    defaultH: 0.16,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "textBox",
      title: "ನಿಮ್ಮ ಶೀರ್ಷಿಕೆ ಇಲ್ಲಿ",
      subtitle: "ವಿವರವಾದ ಮಾಹಿತಿಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ",
      x,
      y,
      width: 0.4,
      height: 0.16,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#F26513",
      bgColor: "#16181F",
      textColor: "#FFFFFF",
      anim: "slideUp",
      fontSize: 1,
    }),
  },
  {
    type: "statCard",
    label: "Stat Card",
    desc: "Big highlight KPI",
    emoji: "💎",
    color: "#8B5CF6",
    defaultW: 0.28,
    defaultH: 0.22,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "statCard",
      title: "₹45,000",
      subtitle: "ಮಾಸಿಕ ವೇತನ",
      x,
      y,
      width: 0.28,
      height: 0.22,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#8B5CF6",
      bgColor: "#140F24",
      textColor: "#FFFFFF",
      anim: "zoomIn",
      badgeText: "SALARY",
      fontSize: 1,
    }),
  },
  {
    type: "progressBar",
    label: "Progress %",
    desc: "Animated meter",
    emoji: "⏳",
    color: "#06B6D4",
    defaultW: 0.38,
    defaultH: 0.15,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "progressBar",
      title: "ಪೂರ್ಣಗೊಂಡಿದೆ",
      subtitle: "Success Rate",
      x,
      y,
      width: 0.38,
      height: 0.15,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#06B6D4",
      bgColor: "#091820",
      textColor: "#FFFFFF",
      anim: "slideLeft",
      percent: 78,
      fontSize: 1,
    }),
  },
  {
    type: "checklist",
    label: "Checklist",
    desc: "Tick mark points",
    emoji: "✅",
    color: "#22C55E",
    defaultW: 0.38,
    defaultH: 0.3,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "checklist",
      title: "ಬೇಕಾಗುವ ದಾಖಲೆಗಳು",
      subtitle: "",
      x,
      y,
      width: 0.38,
      height: 0.3,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#22C55E",
      bgColor: "#0C1912",
      textColor: "#FFFFFF",
      anim: "slideRight",
      points: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಪದವಿ ಪ್ರಮಾಣಪತ್ರ", "ಪಾಸ್‌ಪೋರ್ಟ್ ಫೋಟೋ"],
      fontSize: 1,
    }),
  },
  {
    type: "badge",
    label: "Live Badge",
    desc: "Pill / Tag",
    emoji: "🏷️",
    color: "#F97316",
    defaultW: 0.24,
    defaultH: 0.09,
    create: (x = 0.5, y = 0.2, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "badge",
      title: "BREAKING NEWS",
      subtitle: "",
      x,
      y,
      width: 0.24,
      height: 0.09,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#F97316",
      bgColor: "#F97316",
      textColor: "#FFFFFF",
      anim: "pop",
      badgeText: "● LIVE",
      fontSize: 1,
    }),
  },
  {
    type: "quote",
    label: "Quote Card",
    desc: "Inspirational box",
    emoji: "💬",
    color: "#EAB308",
    defaultW: 0.44,
    defaultH: 0.24,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "quote",
      title: "“ಮೌನವಾಗಿ ಕೆಲಸ ಮಾಡಿ, ಯಶಸ್ಸು ಸದ್ದು ಮಾಡಲಿ.”",
      subtitle: "— RAAYA Explore",
      x,
      y,
      width: 0.44,
      height: 0.24,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#EAB308",
      bgColor: "#14120B",
      textColor: "#FFFFFF",
      anim: "blurFade",
      fontSize: 1,
    }),
  },
  {
    type: "vsCompare",
    label: "VS Compare",
    desc: "A vs B card",
    emoji: "⚔️",
    color: "#EC4899",
    defaultW: 0.44,
    defaultH: 0.24,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "vsCompare",
      title: "ಹೋಲಿಕೆ",
      subtitle: "",
      x,
      y,
      width: 0.44,
      height: 0.24,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#EC4899",
      bgColor: "#160D18",
      textColor: "#FFFFFF",
      anim: "zoomIn",
      leftLabel: "ಮೊದಲು",
      leftValue: "30%",
      rightLabel: "ಈಗ",
      rightValue: "95%",
      fontSize: 1,
    }),
  },
  {
    type: "newsTicker",
    label: "News Ticker",
    desc: "Scrolling bar",
    emoji: "📺",
    color: "#EF4444",
    defaultW: 0.92,
    defaultH: 0.09,
    create: (x = 0.5, y = 0.92, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "newsTicker",
      title: "BREAKING UPDATE • ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಕೊನೆಯ ದಿನಾಂಕ ಶೀಘ್ರದಲ್ಲಿ • mahitichakra.in",
      subtitle: "LIVE",
      x,
      y,
      width: 0.92,
      height: 0.09,
      startTime: 0,
      endTime: Math.min(8, slideDur),
      accentColor: "#EF4444",
      bgColor: "#1A0508",
      textColor: "#FFFFFF",
      anim: "slideUp",
      fontSize: 1,
    }),
  },
  {
    type: "subscribeBar",
    label: "Subscribe CTA",
    desc: "YouTube bell pill",
    emoji: "🔔",
    color: "#FF0000",
    defaultW: 0.44,
    defaultH: 0.12,
    create: (x = 0.5, y = 0.82, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "subscribeBar",
      title: "RAAYA Explore",
      subtitle: "SUBSCRIBE 🔔",
      x,
      y,
      width: 0.44,
      height: 0.12,
      startTime: 0,
      endTime: Math.min(5, slideDur),
      accentColor: "#FF0000",
      bgColor: "#0F1117",
      textColor: "#FFFFFF",
      anim: "pop",
      fontSize: 1,
    }),
  },
  {
    type: "pulseRing",
    label: "% Ring Meter",
    desc: "Animated circle",
    emoji: "🎯",
    color: "#06B6D4",
    defaultW: 0.24,
    defaultH: 0.34,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "pulseRing",
      title: "Success",
      subtitle: "",
      x,
      y,
      width: 0.24,
      height: 0.34,
      startTime: 0,
      endTime: Math.min(5, slideDur),
      accentColor: "#06B6D4",
      bgColor: "#06151C",
      textColor: "#FFFFFF",
      anim: "zoomIn",
      percent: 88,
      fontSize: 1,
    }),
  },
  {
    type: "lowerThird",
    label: "Lower Third",
    desc: "Pro name bar",
    emoji: "🎤",
    color: "#F5C518",
    defaultW: 0.48,
    defaultH: 0.14,
    create: (x = 0.32, y = 0.8, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "lowerThird",
      title: "Mahiti Chakra",
      subtitle: "Official Job & Scheme Updates",
      x,
      y,
      width: 0.48,
      height: 0.14,
      startTime: 0,
      endTime: Math.min(5, slideDur),
      accentColor: "#F5C518",
      bgColor: "#0B0E14",
      textColor: "#FFFFFF",
      anim: "slideLeft",
      fontSize: 1,
    }),
  },
  {
    type: "subtitle",
    label: "Subtitle",
    desc: "Pro caption bar",
    emoji: "💬",
    color: "#F5C518",
    defaultW: 0.72,
    defaultH: 0.13,
    create: (x = 0.5, y = 0.84, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "subtitle",
      title: "ಇಲ್ಲಿ ನಿಮ್ಮ *ಸಬ್‌ಟೈಟಲ್* ಬರೆಯಿರಿ",
      subtitle: "",
      x,
      y,
      width: 0.72,
      height: 0.13,
      startTime: 0,
      endTime: Math.min(5, slideDur),
      accentColor: "#F5C518",
      bgColor: "#0B0E14",
      textColor: "#FFFFFF",
      anim: "slideUp",
      badgeText: "cinema",
      fontSize: 1,
    }),
  },
  {
    type: "timer",
    label: "Countdown",
    desc: "Timer clock",
    emoji: "⏱️",
    color: "#14B8A6",
    defaultW: 0.26,
    defaultH: 0.16,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "timer",
      title: "ಕೌಂಟ್‌ಡೌನ್",
      subtitle: "SEC LEFT",
      x,
      y,
      width: 0.26,
      height: 0.16,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#14B8A6",
      bgColor: "#0A1918",
      textColor: "#FFFFFF",
      anim: "pop",
      numberFrom: 10,
      numberTo: 0,
      fontSize: 1,
    }),
  },
];

/* =====================================================================
 * 3D WIDGETS CATALOG (Pro-level isometric 3D visuals)
 * ===================================================================== */
export const WIDGET_3D_TEMPLATES: WidgetTemplate[] = [
  {
    type: "compare3d",
    label: "3D Compare Graph",
    desc: "Isometric 3D bars",
    emoji: "🧊",
    color: "#38BDF8",
    defaultW: 0.48,
    defaultH: 0.42,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "compare3d",
      title: "3D Compare Graph",
      subtitle: "Before vs After",
      x,
      y,
      width: 0.48,
      height: 0.42,
      startTime: 0,
      endTime: Math.min(6, slideDur),
      accentColor: "#38BDF8",
      bgColor: "#07111F",
      textColor: "#FFFFFF",
      anim: "slideUp",
      animSpeed: 0.65,
      items: [
        { label: "2023", value: 35 },
        { label: "2024", value: 58 },
        { label: "2025", value: 78 },
        { label: "2026", value: 100 },
      ],
      fontSize: 1,
    }),
  },
  {
    type: "donut3d",
    label: "3D Donut Chart",
    desc: "Extruded 3D ring",
    emoji: "🍩",
    color: "#A855F7",
    defaultW: 0.42,
    defaultH: 0.44,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "donut3d",
      title: "3D Stats",
      subtitle: "Breakdown",
      x,
      y,
      width: 0.42,
      height: 0.44,
      startTime: 0,
      endTime: Math.min(6, slideDur),
      accentColor: "#A855F7",
      bgColor: "#0B0D18",
      textColor: "#FFFFFF",
      noBg: false,
      anim: "zoomIn",
      animSpeed: 0.7,
      items: [
        { label: "General", value: 45 },
        { label: "OBC", value: 30 },
        { label: "SC/ST", value: 25 },
      ],
      fontSize: 1,
    }),
  },
  {
    type: "seal3d",
    label: "3D Verified Seal",
    desc: "Glowing 3D stamp",
    emoji: "🛡️",
    color: "#22C55E",
    defaultW: 0.28,
    defaultH: 0.36,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "seal3d",
      title: "OFFICIAL",
      subtitle: "VERIFIED • 2026",
      x,
      y,
      width: 0.28,
      height: 0.36,
      startTime: 0,
      endTime: Math.min(6, slideDur),
      accentColor: "#22C55E",
      bgColor: "#062115",
      textColor: "#FFFFFF",
      noBg: true,
      anim: "pop",
      animSpeed: 0.55,
      sealTick: true,
      sealGlow: true,
      fontSize: 1,
    }),
  },
  {
    type: "doc3d",
    label: "3D Notification",
    desc: "Scan-line doc card",
    emoji: "📄",
    color: "#38BDF8",
    defaultW: 0.34,
    defaultH: 0.44,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "doc3d",
      title: "OFFICIAL NOTICE",
      subtitle: "LIC Housing Finance • 2026",
      x,
      y,
      width: 0.34,
      height: 0.44,
      startTime: 0,
      endTime: Math.min(6, slideDur),
      accentColor: "#38BDF8",
      bgColor: "#F8FAFC",
      textColor: "#0F172A",
      noBg: true,
      anim: "slideUp",
      animSpeed: 0.65,
      fontSize: 1,
    }),
  },
  {
    type: "coins3d",
    label: "3D Coin Stack",
    desc: "Growing gold salary",
    emoji: "🪙",
    color: "#F5C542",
    defaultW: 0.36,
    defaultH: 0.4,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "coins3d",
      title: "ಮಾಸಿಕ ವೇತನ (CTC)",
      subtitle: "PER MONTH",
      x,
      y,
      width: 0.36,
      height: 0.4,
      startTime: 0,
      endTime: Math.min(6, slideDur),
      accentColor: "#F5C542",
      bgColor: "#0B1742",
      textColor: "#FFFFFF",
      noBg: false,
      anim: "zoomIn",
      animSpeed: 0.7,
      numberFrom: 0,
      numberTo: 41963,
      prefix: "₹",
      suffix: "",
      fontSize: 1,
    }),
  },
  {
    type: "portal3d",
    label: "3D Web Portal",
    desc: "Browser + Apply CTA",
    emoji: "🌐",
    color: "#60A5FA",
    defaultW: 0.46,
    defaultH: 0.42,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "portal3d",
      title: "mahitichakra.in",
      subtitle: "APPLY NOW",
      x,
      y,
      width: 0.46,
      height: 0.42,
      startTime: 0,
      endTime: Math.min(6, slideDur),
      accentColor: "#F5C542",
      bgColor: "#0F172A",
      textColor: "#FFFFFF",
      noBg: true,
      anim: "slideUp",
      animSpeed: 0.65,
      fontSize: 1,
    }),
  },
  {
    type: "steps3d",
    label: "3D Step Flow",
    desc: "Process timeline",
    emoji: "🪜",
    color: "#34D399",
    defaultW: 0.68,
    defaultH: 0.22,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "steps3d",
      title: "ಆಯ್ಕೆ ಪ್ರಕ್ರಿಯೆ",
      subtitle: "",
      x,
      y,
      width: 0.68,
      height: 0.22,
      startTime: 0,
      endTime: Math.min(6, slideDur),
      accentColor: "#22C55E",
      bgColor: "#0B1742",
      textColor: "#FFFFFF",
      noBg: false,
      anim: "slideUp",
      animSpeed: 0.65,
      points: ["ಅರ್ಜಿ", "ಪರೀಕ್ಷೆ", "ಸಂದರ್ಶನ", "ಆಯ್ಕೆ"],
      fontSize: 1,
    }),
  },
  {
    type: "map3d",
    label: "3D Map / Street",
    desc: "Location pin & view",
    emoji: "🗺️",
    color: "#38BDF8",
    defaultW: 0.48,
    defaultH: 0.42,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "map3d",
      title: "Tumakuru, Karnataka",
      subtitle: "13.3379° N, 77.1173° E",
      x,
      y,
      width: 0.48,
      height: 0.42,
      startTime: 0,
      endTime: Math.min(10, slideDur),
      numberFrom: 0,
      numberTo: 70,
      leftLabel: "Bengaluru",
      rightLabel: "Tumakuru",
      accentColor: "#EF4444",
      bgColor: "#0B1742",
      textColor: "#FFFFFF",
      noBg: true,
      anim: "zoomIn",
      animSpeed: 0.65,
      fontSize: 1,
    }),
  },
  {
    type: "route3d",
    label: "3D Route Line",
    desc: "Clear BG drone line",
    emoji: "✈️",
    color: "#F5C542",
    defaultW: 0.68,
    defaultH: 0.3,
    create: (x = 0.5, y = 0.5, slideDur = 10) => ({
      id: makeWidgetId(),
      type: "route3d",
      title: "",
      subtitle: "",
      x,
      y,
      width: 0.68,
      height: 0.3,
      startTime: 0,
      endTime: Math.min(10, slideDur),
      numberFrom: 0,
      numberTo: 70,
      leftLabel: "Bengaluru",
      rightLabel: "Tumakuru",
      accentColor: "#F5C542",
      bgColor: "#000000",
      textColor: "#FFFFFF",
      noBg: true,
      anim: "blurFade",
      animSpeed: 0.4,
      fontSize: 1,
    }),
  },
  {
    type: "indiaMap3d",
    label: "3D India Map",
    desc: "State highlight map",
    emoji: "🇮🇳",
    color: "#F59E0B",
    defaultW: 0.44,
    defaultH: 0.56,
    create: (x = 0.5, y = 0.5, slideDur = 10) => ({
      id: makeWidgetId(),
      type: "indiaMap3d",
      title: "Karnataka",
      subtitle: "STATE HIGHLIGHT • 2026",
      x,
      y,
      width: 0.44,
      height: 0.56,
      startTime: 0,
      endTime: Math.min(10, slideDur),
      leftLabel: "Karnataka",
      accentColor: "#F5C542",
      bgColor: "#0B1742",
      textColor: "#FFFFFF",
      noBg: true,
      anim: "zoomIn",
      animSpeed: 0.65,
      fontSize: 1,
    }),
  },
  {
    type: "human3d",
    label: "3D Human",
    desc: "Animated 3D actor",
    emoji: "🧑",
    color: "#38BDF8",
    defaultW: 0.28,
    defaultH: 0.58,
    create: (x = 0.5, y = 0.52, slideDur = 10) => ({
      id: makeWidgetId(),
      type: "human3d",
      title: "3D Host",
      subtitle: "",
      x,
      y,
      width: 0.28,
      height: 0.58,
      startTime: 0,
      endTime: Math.min(10, slideDur),
      accentColor: "#2563EB",
      bgColor: "#1E293B",
      textColor: "#F1C27D",
      noBg: true,
      anim: "zoomIn",
      animSpeed: 0.6,
      robotMotion: "talk",
      robotTalkSpeed: 1.2,
      robotFlip: false,
      mediaUrl: "/assets/host-3d.jpg",
      fontSize: 1,
    }),
  },
  {
    type: "robot3d",
    label: "3D AI Robot",
    desc: "Talking & Lip-Sync",
    emoji: "🤖",
    color: "#22D3EE",
    defaultW: 0.34,
    defaultH: 0.56,
    create: (x = 0.5, y = 0.52, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "robot3d",
      title: "AI Host",
      subtitle: "ನಮಸ್ಕಾರ! ಇಂದಿನ ಪ್ರಮುಖ ಮಾಹಿತಿ",
      x,
      y,
      width: 0.34,
      height: 0.56,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#22D3EE",
      bgColor: "#07111F",
      textColor: "#FFFFFF",
      noBg: true,
      anim: "zoomIn",
      animSpeed: 0.65,
      robotMotion: "talk",
      robotTalk: true,
      robotTalkSpeed: 1.4,
      robotGlow: "#22D3EE",
      robotFlip: false,
      robotSpeech: "",
      mediaUrl: "/assets/robot-3d.png",
      fontSize: 1,
    }),
  },
  {
    type: "calendar3d",
    label: "3D Calendar",
    desc: "30-day tick checklist",
    emoji: "📅",
    color: "#EF4444",
    defaultW: 0.72,
    defaultH: 0.68,
    create: (x = 0.5, y = 0.5, slideDur = 10) => ({
      id: makeWidgetId(),
      type: "calendar3d",
      title: "30 ದಿನ",
      subtitle: "Daily Checklist",
      x,
      y,
      width: 0.72,
      height: 0.68,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#DC2626",
      bgColor: "#F5F0E6",
      textColor: "#1F1209",
      noBg: true,
      anim: "zoomIn",
      animSpeed: 0.55,
      numberTo: 30,
      sealTick: true,
      points: ["ಚಾನೆಲ್", "ವಿಷಯ", "ವಿಷಯ", "ಸ್ಕ್ರಿಪ್ಟ್", "ಶೂಟ್", "ಎಡಿಟ್", "ಅಪ್ಲೋಡ್"],
      fontSize: 1,
    }),
  },
  {
    type: "notebook3d",
    label: "3D Notebook",
    desc: "Pen writes + page flip",
    emoji: "📓",
    color: "#2563EB",
    defaultW: 0.74,
    defaultH: 0.64,
    create: (x = 0.5, y = 0.5, slideDur = 10) => ({
      id: makeWidgetId(),
      type: "notebook3d",
      title: "ಐಡಿಯಾ",
      subtitle: "Notebook",
      x,
      y,
      width: 0.74,
      height: 0.64,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#1E40AF",
      bgColor: "#FFFDF7",
      textColor: "#1E3A8A",
      noBg: true,
      anim: "zoomIn",
      animSpeed: 0.55,
      sealTick: true, // Pen ON/OFF
      sealGlow: true, // Page Flip ON/OFF
      points: ["• ಫಸ್ಟ್ ವಿಡಿಯೋ:", "• ಸ್ಕ್ರಿಪ್ಟ್ ಬರೆಯಿರಿ", "• ಶೂಟ್ & ಎಡಿಟ್"],
      fontSize: 1,
    }),
  },
  {
    type: "highlight3d",
    label: "Article Highlight",
    desc: "Marker & red underline",
    emoji: "🔍",
    color: "#FACC15",
    defaultW: 0.64,
    defaultH: 0.42,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "highlight3d",
      title: "ಮಹತ್ವದ ದಾಖಲೆ ಬಹಿರಂಗ",
      subtitle: "HIGHLIGHT • 2026",
      x,
      y,
      width: 0.64,
      height: 0.42,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#FACC15",
      bgColor: "#FAF6EE",
      textColor: "#111827",
      noBg: false,
      anim: "zoomIn",
      animSpeed: 0.45,
      badgeText: "s1",
      points: ["ಮಹತ್ವದ ದಾಖಲೆ ಬಹಿರಂಗ!", "ಕೋಟ್ಯಂತರ ಜನರಿಗೆ ಇದರಿಂದ ಲಾಭ"],
      fontSize: 1,
    }),
  },
  {
    type: "timeline3d",
    label: "3D Timeline",
    desc: "History & milestones",
    emoji: "⏳",
    color: "#38BDF8",
    defaultW: 0.78,
    defaultH: 0.44,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "timeline3d",
      title: "ಇತಿಹಾಸದ ಟೈಮ್‌ಲೈನ್",
      subtitle: "",
      x,
      y,
      width: 0.78,
      height: 0.44,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#38BDF8",
      bgColor: "#090D18",
      textColor: "#FFFFFF",
      noBg: false,
      anim: "zoomIn",
      animSpeed: 0.45,
      badgeText: "s1",
      points: ["1995: ಆರಂಭ", "2008: ಬೆಳವಣಿಗೆ", "2020: ಬದಲಾವಣೆ", "2026: ಇಂದು"],
      fontSize: 1,
    }),
  },
  {
    type: "profile3d",
    label: "Profile Card",
    desc: "Documentary bio card",
    emoji: "👤",
    color: "#10B981",
    defaultW: 0.56,
    defaultH: 0.4,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "profile3d",
      title: "ಮುಖ್ಯ ವ್ಯಕ್ತಿ",
      subtitle: "ಪಾತ್ರ / ಹುದ್ದೆ",
      x,
      y,
      width: 0.56,
      height: 0.4,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#10B981",
      bgColor: "#0A0F1C",
      textColor: "#FFFFFF",
      noBg: false,
      anim: "slideLeft",
      animSpeed: 0.45,
      badgeText: "s1",
      points: ["ಕೀ ಮಾಹಿತಿ 1", "ಕೀ ಮಾಹಿತಿ 2", "ಕೀ ಮಾಹಿತಿ 3"],
      fontSize: 1,
    }),
  },
  {
    type: "line3d",
    label: "Growth Line",
    desc: "Animated trend graph",
    emoji: "📈",
    color: "#22D3EE",
    defaultW: 0.66,
    defaultH: 0.48,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "line3d",
      title: "ಬೆಳವಣಿಗೆ ಗ್ರಾಫ್",
      subtitle: "",
      x,
      y,
      width: 0.66,
      height: 0.48,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#22D3EE",
      bgColor: "#07111F",
      textColor: "#FFFFFF",
      noBg: false,
      anim: "zoomIn",
      animSpeed: 0.45,
      badgeText: "s1",
      items: [
        { label: "2022", value: 20 },
        { label: "2023", value: 42 },
        { label: "2024", value: 65 },
        { label: "2025", value: 58 },
        { label: "2026", value: 98 },
      ],
      fontSize: 1,
    }),
  },
  {
    type: "board3d",
    label: "Evidence Board",
    desc: "Detective red strings",
    emoji: "🧶",
    color: "#EF4444",
    defaultW: 0.72,
    defaultH: 0.56,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "board3d",
      title: "Evidence Board",
      subtitle: "",
      x,
      y,
      width: 0.72,
      height: 0.56,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#EF4444",
      bgColor: "#5C3D2E",
      textColor: "#0F172A",
      noBg: false,
      anim: "zoomIn",
      animSpeed: 0.5,
      badgeText: "s1",
      points: ["ಸಾಕ್ಷಿ 1", "ಸಾಕ್ಷಿ 2", "ಮುಖ್ಯ ಲಿಂಕ್", "ಅಂತಿಮ ಸತ್ಯ"],
      fontSize: 1,
    }),
  },
  {
    type: "flow3d",
    label: "Money Flow",
    desc: "Budget & tax split",
    emoji: "💰",
    color: "#F59E0B",
    defaultW: 0.68,
    defaultH: 0.48,
    create: (x = 0.5, y = 0.5, slideDur = 8) => ({
      id: makeWidgetId(),
      type: "flow3d",
      title: "ಹಣದ ಹಂಚಿಕೆ",
      subtitle: "",
      prefix: "₹100",
      x,
      y,
      width: 0.68,
      height: 0.48,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#F59E0B",
      bgColor: "#090D18",
      textColor: "#FFFFFF",
      noBg: false,
      anim: "zoomIn",
      animSpeed: 0.45,
      badgeText: "s1",
      items: [
        { label: "Tax", value: 18 },
        { label: "Savings", value: 32 },
        { label: "Expenses", value: 50 },
      ],
      fontSize: 1,
    }),
  },
  {
    type: "chapter3d",
    label: "Chapter Title",
    desc: "PART 01 divider card",
    emoji: "🎬",
    color: "#FACC15",
    defaultW: 0.72,
    defaultH: 0.36,
    create: (x = 0.5, y = 0.5, slideDur = 6) => ({
      id: makeWidgetId(),
      type: "chapter3d",
      title: "ರಹಸ್ಯ ಏನು?",
      subtitle: "CHAPTER 01",
      x,
      y,
      width: 0.72,
      height: 0.36,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#FACC15",
      bgColor: "#050810",
      textColor: "#FFFFFF",
      noBg: false,
      anim: "zoomIn",
      animSpeed: 0.45,
      badgeText: "s1",
      fontSize: 1,
    }),
  },
  {
    type: "pointer3d",
    label: "Spot Pointer",
    desc: "Red circle & arrow",
    emoji: "🔦",
    color: "#EF4444",
    defaultW: 0.28,
    defaultH: 0.28,
    create: (x = 0.5, y = 0.5, slideDur = 6) => ({
      id: makeWidgetId(),
      type: "pointer3d",
      title: "Pointer",
      subtitle: "",
      x,
      y,
      width: 0.28,
      height: 0.28,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#EF4444",
      bgColor: "transparent",
      textColor: "#FFFFFF",
      noBg: true,
      anim: "none",
      animSpeed: 0.4,
      badgeText: "s1",
      fontSize: 1,
    }),
  },
  {
    type: "magnifier3d",
    label: "3D Magnifier",
    desc: "Bhoota kannadi lens",
    emoji: "🔎",
    color: "#F59E0B",
    defaultW: 0.36,
    defaultH: 0.46,
    create: (x = 0.5, y = 0.5, slideDur = 6) => ({
      id: makeWidgetId(),
      type: "magnifier3d",
      title: "",
      subtitle: "",
      x,
      y,
      width: 0.36,
      height: 0.46,
      startTime: 0,
      endTime: slideDur,
      accentColor: "#F59E0B",
      bgColor: "transparent",
      textColor: "#FFFFFF",
      noBg: true,
      anim: "zoomIn",
      animSpeed: 0.45,
      badgeText: "s1",
      fontSize: 1,
    }),
  },
];
