import { VFXEffectId } from "@/lib/vfxEffects";

export type MediaType = "image" | "video" | "none";

export type AspectFormat = "9:16" | "16:9" | "1:1";
export type ExportResolution = "1080p" | "4k";

export type FrameStyle = "iphone" | "glass" | "neon" | "polaroid" | "cube" | "flat";

export type CameraPreset =
  | "float"
  | "spin360"
  | "zoomIn"
  | "panSide"
  | "dramaticTilt"
  | "orbit"
  | "newsSweep";

export type BackgroundStyle =
  | "broadcast"
  | "cyber"
  | "sunset"
  | "emerald"
  | "studioDark"
  | "minimalLight"
  | "royal";

export type TextAnimation =
  | "fade"
  | "slideUp"
  | "slideLeft"
  | "slideRight"
  | "pop"
  | "bounce"
  | "typewriter"
  | "wave"
  | "zoomIn"
  | "neonPulse"
  | "none";

export type MediaMotion =
  | "none"
  | "zoomIn"
  | "zoomOut"
  | "panLeft"
  | "panRight"
  | "float";

export type WidgetType =
  | "follow"
  | "like"
  | "price"
  | "glassCard"
  | "progress"
  | "audioViz"
  | "countdown"
  | "badge"
  | "ticker"
  | "sticker"
  | "customImage";

export type Object3DType =
  | "robot"
  | "globe"
  | "giftBox"
  | "goldCoin"
  | "glassCube"
  | "podium"
  | "starTrophy"
  | "heart3d"
  | "megaphone"
  | "portalRing";

export type MaterialFinish = "metallic" | "glass" | "neon" | "gold" | "matte";

export type Object3DAnimation =
  | "pop"
  | "drop"
  | "rise"
  | "spinIn"
  | "zoom"
  | "float"
  | "none";

export interface SceneObject3D {
  id: string;
  name: string;
  type: Object3DType;
  x: number; // -4 to 4
  y: number; // -4 to 4
  z: number; // -4 to 3
  scale: number; // 0.3 to 2.5
  color: string;
  accentColor: string;
  finish: MaterialFinish;
  spinSpeed: number; // 0 to 4
  bobbing: boolean;
  startTime: number;
  endTime: number;
  animation: Object3DAnimation;
}

export interface TextLayer {
  id: string;
  text: string;
  x: number; // start X (0 to 1)
  y: number; // start Y (0 to 1)
  moveEnabled?: boolean;
  endX?: number; // destination X (0 to 1)
  endY?: number; // destination Y (0 to 1)
  animSpeed?: number; // 0.3 to 3.0
  fontSize: number; // relative to 1080 base scale
  fontFamily: string;
  color: string;
  gradientColor?: string;
  useGradient?: boolean;
  strokeColor?: string;
  strokeWidth?: number;
  glowColor: string;
  glowStrength: number;
  bgColor: string;
  bgOpacity: number;
  bold: boolean;
  align: "left" | "center" | "right";
  rotation: number;
  animation: TextAnimation;
  startTime: number;
  endTime: number;
  pill: boolean;
  shadow: boolean;
}

export interface WidgetLayer {
  id: string;
  type: WidgetType;
  label: string;
  sublabel?: string;
  imageUrl?: string; // for manually uploaded custom stickers / logos
  x: number; // start X (0 to 1)
  y: number; // start Y (0 to 1)
  moveEnabled?: boolean;
  endX?: number; // end X (0 to 1)
  endY?: number; // end Y (0 to 1)
  animSpeed?: number; // 0.3 to 3.0
  scale: number;
  rotation: number;
  spinSpeed?: number; // continuous spin for stickers
  primaryColor: string;
  secondaryColor: string;
  startTime: number;
  endTime: number;
  animation: TextAnimation;
}

export interface MediaSettings {
  type: MediaType;
  url: string | null;
  fileName: string | null;
  isObjectUrl?: boolean;
  muted: boolean;
  loop: boolean;
  brightness: number;
  cornerRadius: number;
  borderGlow: boolean;
  fit: "cover" | "contain";
  playbackSpeed?: number; // 0.25 to 3
  zoom?: number; // 0.5 to 2.2
  offsetX?: number; // -1 to 1
  offsetY?: number; // -1 to 1
  motion?: MediaMotion;
  chromaKeyEnabled?: boolean;
  chromaKeyColor?: string; // e.g. #00ff00
  chromaThreshold?: number; // 0.05 to 0.7
  chromaSmoothness?: number; // 0.01 to 0.35
}

export interface SceneSettings {
  aspectRatio: AspectFormat;
  resolution: ExportResolution;
  frameStyle: FrameStyle;
  cameraPreset: CameraPreset;
  backgroundStyle: BackgroundStyle;
  particles: boolean;
  particleColor: string;
  glowIntensity: number;
  cameraSpeed: number;
  tiltAngle: number;
  showFloorGlow: boolean;
  showStudioGrid: boolean;
  accentColor: string;
  duration: number; // seconds (10..300)
  vfx?: VFXEffectId[];
}

export interface AudioSettings {
  url: string | null;
  fileName: string | null;
  volume: number;
}

export interface ReelProject {
  id: string;
  name: string;
  updatedAt: number;
  scene: SceneSettings;
  media: MediaSettings;
  objects3D: SceneObject3D[];
  texts: TextLayer[];
  widgets: WidgetLayer[];
  audio: AudioSettings;
}

export interface ReelTemplate {
  id: string;
  name: string;
  nameKn: string;
  badge: string;
  description: string;
  accent: string;
  project: Omit<ReelProject, "id" | "name" | "updatedAt">;
}

export function getBaseDimensions(aspect: AspectFormat): { w: number; h: number } {
  if (aspect === "16:9") return { w: 1920, h: 1080 };
  if (aspect === "1:1") return { w: 1080, h: 1080 };
  return { w: 1080, h: 1920 };
}

export function getExportDimensions(
  aspect: AspectFormat,
  res: ExportResolution
): { w: number; h: number } {
  const base = getBaseDimensions(aspect);
  const mult = res === "4k" ? 2 : 1;
  return { w: base.w * mult, h: base.h * mult };
}
