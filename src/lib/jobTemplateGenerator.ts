import { MotionProject, MotionSlide, MotionTheme, SlideWidget } from "@/types/motion";

export interface JobTemplateInput {
  script: string;
  audioDuration?: number;
  orgName?: string;
  roleName?: string;
  salary?: string;
  posts?: string;
  location?: string;
  minPercent?: string;
  website?: string;
  channel?: string;
}

export const DEFAULT_LIC_HFL_SCRIPT = `ಪದವಿ ಮುಗಿಸಿ ಉದ್ಯೋಗಕ್ಕಾಗಿ ಕಾಯುತ್ತಿರುವ ಅಭ್ಯರ್ಥಿಗಳೇ, ನಿಮಗೊಂದು ಸಿಹಿಸುದ್ದಿ! LIC ಹೌಸಿಂಗ್ ಫೈನಾನ್ಸ್ ಸಂಸ್ಥೆಯಲ್ಲಿ ಜೂನಿಯರ್ ಅಸಿಸ್ಟೆಂಟ್ ಹುದ್ದೆಗಳಿಗೆ ನೇಮಕಾತಿ ನಡೆಯುತ್ತಿದೆ.

ಈ ಹುದ್ದೆಗಳಿಗೆ ಆಯ್ಕೆಯಾದ ಅಭ್ಯರ್ಥಿಗಳಿಗೆ ನಗರ ವಿಭಾಗಕ್ಕೆ ಅನುಗುಣವಾಗಿ ತಿಂಗಳಿಗೆ 41,963 ರೂಪಾಯಿಗಳವರೆಗೆ CTC ಪಡೆಯುವ ಅವಕಾಶವಿದೆ.

ಒಟ್ಟು 16 ಹುದ್ದೆಗಳಿಗೆ ಅರ್ಜಿ ಆಹ್ವಾನಿಸಲಾಗಿದ್ದು, ಕರ್ನಾಟಕದ ತುಮಕೂರಿನಲ್ಲಿಯೂ ಒಂದು ಹುದ್ದೆ ಲಭ್ಯವಿದೆ.

ಯಾವುದೇ ವಿಷಯದಲ್ಲಿ ಪದವಿ ಪೂರ್ಣಗೊಳಿಸಿದ ಅಭ್ಯರ್ಥಿಗಳು, ಕನಿಷ್ಠ 55% ಅಂಕಗಳೊಂದಿಗೆ ಹಾಗೂ ನಿಗದಿತ ವಯೋಮಿತಿ ಹೊಂದಿದ್ದರೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು.

ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಲಿಂಕ್ ಹಾಗೂ ಸಂಪೂರ್ಣ ನೇಮಕಾತಿ ಮಾಹಿತಿಗಾಗಿ ಈ ವಿಡಿಯೋದ ಕಾಮೆಂಟ್ ಬಾಕ್ಸ್ ಪರಿಶೀಲಿಸಿ. ನಮ್ಮ ವೆಬ್‌ಸೈಟ್‌ನ ಲೇಖನವನ್ನು ಪೂರ್ತಿಯಾಗಿ ಓದಿ.

ಕೊನೆಯಲ್ಲಿ ನಿಮಗಾಗಿ ಉಚಿತ ಅರ್ಹತಾ ಪರಿಶೀಲನಾ ಸಾಫ್ಟ್‌ವೇರ್ ಕೂಡ ನೀಡಿದ್ದೇವೆ. ಅದರ ಮೂಲಕ ನಿಮ್ಮ ಅರ್ಹತೆಯನ್ನು ನೀವೇ ಪರಿಶೀಲಿಸಿಕೊಳ್ಳಬಹುದು`;

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function parseNumber(text: string | undefined, fallback: number): number {
  if (!text) return fallback;
  const cleaned = text.replace(/[,₹%\s+]/g, "");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * Generates a 6-scene professional glassy 3D Job Notification video
 * synced to the provided script and audio duration.
 */
export function buildJobTemplateProject(
  base: MotionProject,
  input: JobTemplateInput
): MotionProject {
  const script = (input.script || DEFAULT_LIC_HFL_SCRIPT).trim();
  const paragraphs = script
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  // Extract smart defaults from script text if fields are blank
  const salaryMatch = script.match(/(\d{1,3}(?:,\d{3})+|\d{4,6})/);
  const percentMatch = script.match(/(\d{2})\s*%/);
  const postsMatch = script.match(/ಒಟ್ಟು\s+(\d+)|(\d+)\s+ಹುದ್ದೆ/);

  const orgName = input.orgName?.trim() || "LIC Housing Finance";
  const roleName = input.roleName?.trim() || "Junior Assistant";
  const salaryNum = parseNumber(input.salary || salaryMatch?.[1], 41963);
  const postsNum = parseNumber(
    input.posts || postsMatch?.[1] || postsMatch?.[2],
    16
  );
  const minPct = Math.min(
    99,
    Math.max(1, Math.round(parseNumber(input.minPercent || percentMatch?.[1], 55)))
  );
  const location = input.location?.trim() || "ತುಮಕೂರು (ಕರ್ನಾಟಕ)";
  const website = input.website?.trim() || base.watermark || "mahitichakra.in";
  const channel = input.channel?.trim() || "RAAYA Explore";

  const totalDur = Math.max(24, Math.min(180, input.audioDuration || 56));
  const weights = [0.2, 0.18, 0.16, 0.19, 0.15, 0.12];
  const durs = weights.map((w) => Math.max(3, Number((totalDur * w).toFixed(1))));

  const themes: MotionTheme[] = [
    "obsidianGold",
    "royalBlue",
    "obsidianGold",
    "emeraldLight",
    "blueprintNavy",
    "darkCharcoal",
  ];

  const makeSlide = (
    idx: number,
    duration: number,
    widgets: SlideWidget[],
    caption: string
  ): MotionSlide => ({
    id: uid(`job-s${idx + 1}`),
    duration,
    layout: "photo",
    kicker: "",
    headline: "",
    subtitle: "",
    pillText: "",
    pillStyle: "none",
    mediaUrl: null,
    mediaType: "none",
    mediaFileName: `Job Scene ${idx + 1}`,
    points: [],
    numberValue: 0,
    numberPrefix: "",
    numberSuffix: "",
    compLeftLabel: "",
    compLeftValue: 0,
    compRightLabel: "",
    compRightValue: 0,
    docHeader: "",
    themeOverride: themes[idx % themes.length],
    transition: "blurFade",
    captionText: caption,
    widgets,
  });

  const s1Text = paragraphs[0] || `${orgName} — ${roleName} ನೇಮಕಾತಿ`;
  const s2Text = paragraphs[1] || `ತಿಂಗಳಿಗೆ ₹${salaryNum.toLocaleString("en-IN")} ವರೆಗೆ CTC`;
  const s3Text = paragraphs[2] || `ಒಟ್ಟು ${postsNum} ಹುದ್ದೆಗಳು — ${location}`;
  const s4Text = paragraphs[3] || `ಪದವಿ + ಕನಿಷ್ಠ ${minPct}% ಅಂಕಗಳು`;
  const s5Text = paragraphs[4] || `ಕಾಮೆಂಟ್ ಬಾಕ್ಸ್ & ${website}`;
  const s6Text = paragraphs[5] || `ಉಚಿತ ಅರ್ಹತಾ ಪರಿಶೀಲನಾ ಸಾಫ್ಟ್‌ವೇರ್`;

  const slides: MotionSlide[] = [
    // Scene 1: Hook + Job Alert
    makeSlide(
      0,
      durs[0],
      [
        {
          id: uid("w"),
          type: "badge",
          title: "● JOB ALERT",
          subtitle: "",
          badgeText: "● JOB ALERT",
          x: 0.5,
          y: 0.16,
          width: 0.28,
          height: 0.09,
          startTime: 0,
          endTime: durs[0],
          accentColor: "#F5C518",
          bgColor: "#F26513",
          textColor: "#FFFFFF",
          anim: "pop",
          animSpeed: 0.45,
          fontSize: 1.05,
        },
        {
          id: uid("w"),
          type: "lowerThird",
          title: orgName,
          subtitle: `${roleName} • Recruitment 2026`,
          x: 0.5,
          y: 0.46,
          width: 0.66,
          height: 0.22,
          startTime: 0.3,
          endTime: durs[0],
          accentColor: "#F5C518",
          bgColor: "#0B0E14",
          textColor: "#FFFFFF",
          anim: "slideUp",
          animSpeed: 0.65,
          fontSize: 1.15,
        },
        {
          id: uid("w"),
          type: "newsTicker",
          title: `OFFICIAL JOB UPDATE • ${orgName} • ${roleName} • ${postsNum} POSTS • ${website}`,
          subtitle: "LIVE",
          x: 0.5,
          y: 0.91,
          width: 0.94,
          height: 0.09,
          startTime: 0.2,
          endTime: durs[0],
          accentColor: "#EF4444",
          bgColor: "#1A0508",
          textColor: "#FFFFFF",
          anim: "slideUp",
          animSpeed: 0.5,
          fontSize: 1,
        },
      ],
      s1Text
    ),

    // Scene 2: Salary & CTC (3D Odometer + Stat Card)
    makeSlide(
      1,
      durs[1],
      [
        {
          id: uid("w"),
          type: "counting",
          title: "ಮಾಸಿಕ ವೇತನ (CTC)",
          subtitle: "ನಗರ ವಿಭಾಗಕ್ಕೆ ಅನುಗುಣವಾಗಿ",
          x: 0.5,
          y: 0.42,
          width: 0.58,
          height: 0.34,
          startTime: 0,
          endTime: durs[1],
          accentColor: "#F5C518",
          bgColor: "#0B1220",
          textColor: "#FFFFFF",
          anim: "zoomIn",
          animSpeed: 0.7,
          numberFrom: 0,
          numberTo: salaryNum,
          prefix: "₹",
          suffix: "+",
          fontSize: 1.15,
        },
        {
          id: uid("w"),
          type: "statCard",
          title: "PER MONTH",
          subtitle: "CTC PACKAGE",
          badgeText: "SALARY",
          x: 0.5,
          y: 0.74,
          width: 0.34,
          height: 0.16,
          startTime: 0.6,
          endTime: durs[1],
          accentColor: "#22C55E",
          bgColor: "#0C1E14",
          textColor: "#FFFFFF",
          anim: "pop",
          animSpeed: 0.5,
          fontSize: 1,
        },
      ],
      s2Text
    ),

    // Scene 3: Total Posts + Location (3D Compare Graph + Counting #)
    makeSlide(
      2,
      durs[2],
      [
        {
          id: uid("w"),
          type: "counting",
          title: "ಒಟ್ಟು ಹುದ್ದೆಗಳು",
          subtitle: location,
          x: 0.28,
          y: 0.46,
          width: 0.36,
          height: 0.32,
          startTime: 0,
          endTime: durs[2],
          accentColor: "#38BDF8",
          bgColor: "#07111F",
          textColor: "#FFFFFF",
          anim: "pop",
          animSpeed: 0.6,
          numberFrom: 0,
          numberTo: postsNum,
          prefix: "",
          suffix: " ಹುದ್ದೆ",
          fontSize: 1.05,
        },
        {
          id: uid("w"),
          type: "compare3d",
          title: "Vacancy Overview",
          subtitle: "",
          x: 0.72,
          y: 0.48,
          width: 0.44,
          height: 0.44,
          startTime: 0.3,
          endTime: durs[2],
          accentColor: "#38BDF8",
          bgColor: "#07111F",
          textColor: "#FFFFFF",
          anim: "slideUp",
          animSpeed: 0.7,
          items: [
            { label: "Total", value: postsNum },
            { label: "Karnataka", value: Math.max(1, Math.round(postsNum * 0.2)) },
            { label: "Tumakuru", value: 1 },
          ],
          fontSize: 1,
        },
      ],
      s3Text
    ),

    // Scene 4: Qualification (3D Donut Chart + Checklist)
    makeSlide(
      3,
      durs[3],
      [
        {
          id: uid("w"),
          type: "donut3d",
          title: "ಕನಿಷ್ಠ ಅಂಕಗಳು",
          subtitle: "MIN MARKS",
          x: 0.29,
          y: 0.48,
          width: 0.4,
          height: 0.48,
          startTime: 0,
          endTime: durs[3],
          accentColor: "#A855F7",
          bgColor: "#0B0D18",
          textColor: "#FFFFFF",
          anim: "zoomIn",
          animSpeed: 0.7,
          items: [
            { label: "Required", value: minPct },
            { label: "Remaining", value: Math.max(1, 100 - minPct) },
          ],
          fontSize: 1,
        },
        {
          id: uid("w"),
          type: "checklist",
          title: "ಅರ್ಹತಾ ಮಾನದಂಡ",
          subtitle: "",
          x: 0.72,
          y: 0.48,
          width: 0.42,
          height: 0.38,
          startTime: 0.35,
          endTime: durs[3],
          accentColor: "#22C55E",
          bgColor: "#0C1912",
          textColor: "#FFFFFF",
          anim: "slideRight",
          animSpeed: 0.6,
          points: [
            "ಯಾವುದೇ ವಿಷಯದಲ್ಲಿ ಪದವಿ",
            `ಕನಿಷ್ಠ ${minPct}% ಅಂಕಗಳು`,
            "ನಿಗದಿತ ವಯೋಮಿತಿ",
          ],
          fontSize: 1,
        },
      ],
      s4Text
    ),

    // Scene 5: Apply Link & Website
    makeSlide(
      4,
      durs[4],
      [
        {
          id: uid("w"),
          type: "alert",
          title: "ಕಾಮೆಂಟ್ ಬಾಕ್ಸ್ ಪರಿಶೀಲಿಸಿ",
          subtitle: "ಅರ್ಜಿ ಲಿಂಕ್ & ಸಂಪೂರ್ಣ ಮಾಹಿತಿ",
          badgeText: "APPLY LINK",
          x: 0.5,
          y: 0.36,
          width: 0.58,
          height: 0.24,
          startTime: 0,
          endTime: durs[4],
          accentColor: "#F5C518",
          bgColor: "#1B1206",
          textColor: "#FFFFFF",
          anim: "pop",
          animSpeed: 0.55,
          fontSize: 1.05,
        },
        {
          id: uid("w"),
          type: "textBox",
          title: website,
          subtitle: "ಲೇಖನವನ್ನು ಪೂರ್ತಿಯಾಗಿ ಓದಿ",
          x: 0.5,
          y: 0.66,
          width: 0.48,
          height: 0.18,
          startTime: 0.45,
          endTime: durs[4],
          accentColor: "#38BDF8",
          bgColor: "#081426",
          textColor: "#FFFFFF",
          anim: "slideUp",
          animSpeed: 0.55,
          fontSize: 1.05,
        },
      ],
      s5Text
    ),

    // Scene 6: Free Eligibility Software + Subscribe CTA
    makeSlide(
      5,
      durs[5],
      [
        {
          id: uid("w"),
          type: "statCard",
          title: "FREE",
          subtitle: "ಅರ್ಹತಾ ಪರಿಶೀಲನಾ ಸಾಫ್ಟ್‌ವೇರ್",
          badgeText: "CHECK ELIGIBILITY",
          x: 0.5,
          y: 0.36,
          width: 0.52,
          height: 0.28,
          startTime: 0,
          endTime: durs[5],
          accentColor: "#22D3EE",
          bgColor: "#071822",
          textColor: "#FFFFFF",
          anim: "zoomIn",
          animSpeed: 0.6,
          fontSize: 1.05,
        },
        {
          id: uid("w"),
          type: "subscribeBar",
          title: channel,
          subtitle: "SUBSCRIBE 🔔",
          x: 0.5,
          y: 0.72,
          width: 0.48,
          height: 0.14,
          startTime: 0.35,
          endTime: durs[5],
          accentColor: "#FF0000",
          bgColor: "#0F1117",
          textColor: "#FFFFFF",
          anim: "pop",
          animSpeed: 0.5,
          fontSize: 1.05,
        },
      ],
      s6Text
    ),
  ];

  return {
    ...base,
    name: `${orgName} — ${roleName}`,
    watermark: website,
    slides,
    updatedAt: Date.now(),
  };
}
