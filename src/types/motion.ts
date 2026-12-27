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
    label: "Cream Graph Grid",
    bgBase: "#F7F3EE",
    bgAlt: "#EDE4D9",
    gridColor: "rgba(140, 118, 96, 0.12)",
    textPrimary: "#262422",
    textMuted: "#59534D",
    accent: "#F26513",
    accentDark: "#C74B06",
    alert: "#D9381E",
    cardBg: "#FFFFFF",
    cardText: "#232120",
    pillDarkBg: "#1C1B1A",
    watermarkColor: "#F26513",
    dotColor: "#F26513",
    checkBg: "#2E9B5C",
    isDark: false,
    styleType: "grid",
  },
  forestGreen: {
    id: "forestGreen",
    label: "Dark Forest Green",
    bgBase: "#0B2814",
    bgAlt: "#144021",
    gridColor: "rgba(182, 230, 46, 0.08)",
    textPrimary: "#F4F7F0",
    textMuted: "#C2D4C4",
    accent: "#B6E62E",
    accentDark: "#1C4F29",
    alert: "#F28B30",
    cardBg: "#EFF2EC",
    cardText: "#162B1A",
    pillDarkBg: "#071A0C",
    watermarkColor: "#FFFFFF",
    dotColor: "#B6E62E",
    checkBg: "#1D542B",
    isDark: true,
    styleType: "stripes",
  },
  blueprintNavy: {
    id: "blueprintNavy",
    label: "Midnight Blueprint",
    bgBase: "#030916",
    bgAlt: "#071A33",
    gridColor: "rgba(56, 189, 248, 0.11)",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
    accent: "#F5C518",
    accentDark: "#0F294A",
    alert: "#EF4444",
    cardBg: "#0B1930",
    cardText: "#F8FAFC",
    pillDarkBg: "#050D1F",
    watermarkColor: "#F5C518",
    dotColor: "#F5C518",
    checkBg: "#10B981",
    isDark: true,
    styleType: "grid",
  },
  obsidianGold: {
    id: "obsidianGold",
    label: "Obsidian Cinema Gold",
    bgBase: "#070605",
    bgAlt: "#17120A",
    gridColor: "rgba(218, 175, 85, 0.08)",
    textPrimary: "#FAF6EE",
    textMuted: "#C7BCA6",
    accent: "#E3B34C",
    accentDark: "#241B0B",
    alert: "#F59E0B",
    cardBg: "#14100A",
    cardText: "#FAF6EE",
    pillDarkBg: "#0A0804",
    watermarkColor: "#E3B34C",
    dotColor: "#E3B34C",
    checkBg: "#D4A039",
    isDark: true,
    styleType: "dots",
  },
  voxYellow: {
    id: "voxYellow",
    label: "Vox Documentary",
    bgBase: "#16171B",
    bgAlt: "#22242B",
    gridColor: "rgba(250, 204, 21, 0.08)",
    textPrimary: "#F8FAFC",
    textMuted: "#CBD5E1",
    accent: "#FACC15",
    accentDark: "#2F2A12",
    alert: "#FB7185",
    cardBg: "#FFFFFF",
    cardText: "#16171B",
    pillDarkBg: "#0A0B0E",
    watermarkColor: "#FACC15",
    dotColor: "#FACC15",
    checkBg: "#16A34A",
    isDark: true,
    styleType: "dots",
  },
  crimsonNews: {
    id: "crimsonNews",
    label: "Breaking Crimson",
    bgBase: "#1A0508",
    bgAlt: "#3B0A12",
    gridColor: "rgba(255, 70, 85, 0.09)",
    textPrimary: "#FFF5F5",
    textMuted: "#FBCFE8",
    accent: "#FF3B30",
    accentDark: "#4A0E17",
    alert: "#FFD166",
    cardBg: "#FFFFFF",
    cardText: "#1A0508",
    pillDarkBg: "#0D0204",
    watermarkColor: "#FFFFFF",
    dotColor: "#FF3B30",
    checkBg: "#DC2626",
    isDark: true,
    styleType: "stripes",
  },
  royalBlue: {
    id: "royalBlue",
    label: "News Royal Blue",
    bgBase: "#0A1B3D",
    bgAlt: "#143069",
    gridColor: "rgba(56, 189, 248, 0.09)",
    textPrimary: "#F8FAFC",
    textMuted: "#CBD5E1",
    accent: "#38BDF8",
    accentDark: "#153A7A",
    alert: "#F97316",
    cardBg: "#FFFFFF",
    cardText: "#0F172A",
    pillDarkBg: "#050E21",
    watermarkColor: "#FFFFFF",
    dotColor: "#38BDF8",
    checkBg: "#0284C7",
    isDark: true,
    styleType: "stripes",
  },
  darkCharcoal: {
    id: "darkCharcoal",
    label: "Clean Dark Gold",
    bgBase: "#141416",
    bgAlt: "#232226",
    gridColor: "rgba(255, 210, 90, 0.07)",
    textPrimary: "#FAF8F5",
    textMuted: "#C4BEB5",
    accent: "#F5B841",
    accentDark: "#2E2614",
    alert: "#F97316",
    cardBg: "#FFFFFF",
    cardText: "#1B1A19",
    pillDarkBg: "#0A0A0C",
    watermarkColor: "#FFFFFF",
    dotColor: "#F5B841",
    checkBg: "#D97706",
    isDark: true,
    styleType: "grid",
  },
  emeraldLight: {
    id: "emeraldLight",
    label: "Kisan Mint Light",
    bgBase: "#F0F7F4",
    bgAlt: "#DCECE5",
    gridColor: "rgba(5, 150, 105, 0.11)",
    textPrimary: "#0F291E",
    textMuted: "#365C4B",
    accent: "#059669",
    accentDark: "#064E3B",
    alert: "#EA580C",
    cardBg: "#FFFFFF",
    cardText: "#0F291E",
    pillDarkBg: "#0B241A",
    watermarkColor: "#059669",
    dotColor: "#059669",
    checkBg: "#059669",
    isDark: false,
    styleType: "grid",
  },
  slateMinimal: {
    id: "slateMinimal",
    label: "Keynote Clean",
    bgBase: "#F5F7FA",
    bgAlt: "#E4EAF2",
    gridColor: "rgba(79, 70, 229, 0.09)",
    textPrimary: "#111827",
    textMuted: "#4B5563",
    accent: "#4F46E5",
    accentDark: "#312E81",
    alert: "#E11D48",
    cardBg: "#FFFFFF",
    cardText: "#111827",
    pillDarkBg: "#111827",
    watermarkColor: "#4F46E5",
    dotColor: "#4F46E5",
    checkBg: "#4F46E5",
    isDark: false,
    styleType: "dots",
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
  | "timer";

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
  anim: FreeTextAnim;
  opacity?: number; // 0.2..1
  fontSize?: number; // multiplier 0.6..2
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
