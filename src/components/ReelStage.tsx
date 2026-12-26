"use client";

import React, { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import * as THREE from "three";
import {
  getBaseDimensions,
  getExportDimensions,
  ReelProject,
} from "@/types/reel";
import { BACKGROUND_PRESETS } from "@/lib/presets";
import {
  apply3DObjectTransform,
  build3DObjectMesh,
} from "@/lib/objects3D";
import { drawTextLayers, drawWidgetLayers } from "@/lib/overlayRenderer";
import { drawPremiumVFX } from "@/lib/vfxEffects";

export interface ReelStageHandle {
  exportVideo: (onProgress?: (pct: number) => void) => Promise<void>;
  exportSnapshot: () => void;
}

interface ReelStageProps {
  project: ReelProject;
  currentTime: number;
  isPlaying: boolean;
  selectedId: string | null;
  onTimeUpdate: (t: number) => void;
  onSelectLayer: (id: string | null) => void;
  onMoveLayer: (id: string, x: number, y: number) => void;
  onPlaybackEnd: () => void;
}

function createPlaceholderTexture(accent: string, isLandscape: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = isLandscape ? 1280 : 720;
  c.height = isLandscape ? 720 : 1280;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, "#0b1433");
  grad.addColorStop(0.5, accent);
  grad.addColorStop(1, "#050712");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.arc(c.width * 0.78, c.height * 0.25, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(c.width * 0.22, c.height * 0.78, 180, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 4;
  const bw = isLandscape ? 520 : 340;
  const bh = isLandscape ? 260 : 340;
  ctx.strokeRect((c.width - bw) / 2, (c.height - bh) / 2, bw, bh);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 54px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MAHITI CHAKRA 3D", c.width / 2, c.height / 2 - 42);

  ctx.fillStyle = "#ffe066";
  ctx.font = "700 30px 'Noto Sans Kannada', sans-serif";
  ctx.fillText("ಫೋಟೋ / ವಿಡಿಯೋ / ಪೋಸ್ಟ್ ಹಾಕಿ", c.width / 2, c.height / 2 + 24);

  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = "500 22px 'Inter', sans-serif";
  ctx.fillText("4K Broadcast 3D Studio", c.width / 2, c.height / 2 + 72);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBackgroundTexture(
  top: string,
  mid: string,
  bottom: string,
  glow: string
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, top);
  grad.addColorStop(0.55, mid);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const rGrad = ctx.createRadialGradient(256, 230, 15, 256, 230, 290);
  rGrad.addColorStop(0, glow + "66");
  rGrad.addColorStop(1, "transparent");
  ctx.fillStyle = rGrad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundedBoxGeometry(w: number, h: number, d: number, r: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

export const ReelStage = forwardRef<ReelStageHandle, ReelStageProps>(function ReelStage(
  {
    project,
    currentTime,
    isPlaying,
    selectedId,
    onTimeUpdate,
    onSelectLayer,
    onMoveLayer,
    onPlaybackEnd,
  },
  ref
) {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgElRef = useRef<HTMLImageElement | null>(null);
  const chromaCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chromaTexRef = useRef<THREE.CanvasTexture | null>(null);

  const projectRef = useRef(project);
  projectRef.current = project;

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const timeRef = useRef(currentTime);
  timeRef.current = currentTime;

  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;

  const isExportingRef = useRef(false);
  const exportCanvasSizeRef = useRef<{ w: number; h: number } | null>(null);

  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const threeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    stageGroup: THREE.Group;
    frameGroup: THREE.Group;
    objectsGroup: THREE.Group;
    objectMeshes: Map<string, { group: THREE.Group; signature: string }>;
    mediaTex: THREE.Texture | null;
    bgTex: THREE.CanvasTexture | null;
    particles: THREE.Points | null;
    floorRing: THREE.Mesh | null;
    gridFloor: THREE.GridHelper | null;
    accentLight: THREE.PointLight;
    rimLight: THREE.PointLight;
    builtFrameStyle: string;
    builtBgStyle: string;
    builtAccent: string;
    builtAspect: string;
    builtParticleColor: string;
    builtMediaUrl: string | null;
    builtMediaType: string;
  } | null>(null);

  const rebuildFrame = (
    frameGroup: THREE.Group,
    style: string,
    aspect: string,
    mediaTex: THREE.Texture,
    accent: string,
    borderGlow: boolean
  ) => {
    while (frameGroup.children.length > 0) {
      frameGroup.remove(frameGroup.children[0]);
    }

    const isLand = aspect === "16:9";
    const isSq = aspect === "1:1";

    const screenMat = new THREE.MeshBasicMaterial({
      map: mediaTex,
      side: THREE.DoubleSide,
      transparent: true,
    });
    const accentColor = new THREE.Color(accent || "#00c8ff");

    if (style === "iphone") {
      const w = isLand ? 4.3 : isSq ? 2.6 : 2.38;
      const h = isLand ? 2.45 : isSq ? 2.6 : 4.55;
      const bodyGeo = roundedBoxGeometry(w, h, 0.2, 0.28);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x131622,
        metalness: 0.88,
        roughness: 0.2,
        emissive: borderGlow ? accentColor : new THREE.Color(0x000000),
        emissiveIntensity: borderGlow ? 0.16 : 0,
      });
      frameGroup.add(new THREE.Mesh(bodyGeo, bodyMat));

      const rimGeo = roundedBoxGeometry(w + 0.05, h + 0.05, 0.08, 0.29);
      const rimMat = new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: borderGlow ? 0.52 : 0.16,
      });
      frameGroup.add(new THREE.Mesh(rimGeo, rimMat));

      const screen = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.22, h - 0.24), screenMat);
      screen.position.z = 0.135;
      frameGroup.add(screen);

      if (!isLand && !isSq) {
        const notchGeo = roundedBoxGeometry(0.64, 0.16, 0.04, 0.08);
        const notch = new THREE.Mesh(
          notchGeo,
          new THREE.MeshBasicMaterial({ color: 0x050508 })
        );
        notch.position.set(0, h / 2 - 0.28, 0.145);
        frameGroup.add(notch);
      }
    } else if (style === "glass") {
      const w = isLand ? 4.4 : 2.65;
      const h = isLand ? 2.6 : isSq ? 2.65 : 4.15;
      const cardMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.22,
        roughness: 0.1,
        metalness: 0.15,
        clearcoat: 1,
      });
      frameGroup.add(new THREE.Mesh(roundedBoxGeometry(w, h, 0.12, 0.2), cardMat));

      const screen = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.25, h - 0.28), screenMat);
      screen.position.z = 0.095;
      frameGroup.add(screen);

      const border = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.16)),
        new THREE.LineBasicMaterial({ color: accentColor })
      );
      frameGroup.add(border);
    } else if (style === "neon") {
      const w = isLand ? 4.35 : 2.48;
      const h = isLand ? 2.52 : isSq ? 2.48 : 4.2;
      frameGroup.add(
        new THREE.Mesh(
          new THREE.BoxGeometry(w, h, 0.12),
          new THREE.MeshStandardMaterial({ color: 0x0a0c14, metalness: 0.78, roughness: 0.25 })
        )
      );
      const neonOuter = new THREE.Mesh(
        roundedBoxGeometry(w + 0.18, h + 0.18, 0.06, 0.18),
        new THREE.MeshBasicMaterial({ color: accentColor })
      );
      neonOuter.position.z = -0.02;
      frameGroup.add(neonOuter);

      const screen = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, h - 0.14), screenMat);
      screen.position.z = 0.08;
      frameGroup.add(screen);
    } else if (style === "polaroid") {
      const w = isLand ? 3.8 : 2.72;
      const h = isLand ? 2.8 : 3.5;
      frameGroup.add(
        new THREE.Mesh(
          roundedBoxGeometry(w, h, 0.1, 0.08),
          new THREE.MeshStandardMaterial({ color: 0xf7f7fb, roughness: 0.55, metalness: 0.05 })
        )
      );
      const photo = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.34, h - 0.8),
        screenMat
      );
      photo.position.set(0, 0.22, 0.085);
      frameGroup.add(photo);
    } else if (style === "cube") {
      const cubeMat = new THREE.MeshBasicMaterial({ map: mediaTex });
      const capMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        metalness: 0.82,
        roughness: 0.22,
      });
      frameGroup.add(
        new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.35, 2.35), [
          cubeMat,
          cubeMat,
          capMat,
          capMat,
          cubeMat,
          cubeMat,
        ])
      );
      frameGroup.add(
        new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(2.46, 2.46, 2.46)),
          new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })
        )
      );
    } else {
      const w = isLand ? 4.8 : isSq ? 2.75 : 2.55;
      const h = isLand ? 2.7 : isSq ? 2.75 : 4.35;
      frameGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat));
      if (borderGlow) {
        const edge = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.05)),
          new THREE.LineBasicMaterial({ color: accentColor })
        );
        frameGroup.add(edge);
      }
    }
  };

  useEffect(() => {
    const webglCanvas = webglCanvasRef.current;
    const displayCanvas = displayCanvasRef.current;
    if (!webglCanvas || !displayCanvas) return;

    const base = getBaseDimensions(projectRef.current.scene.aspectRatio);
    webglCanvas.width = base.w;
    webglCanvas.height = base.h;
    displayCanvas.width = base.w;
    displayCanvas.height = base.h;

    const renderer = new THREE.WebGLRenderer({
      canvas: webglCanvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(base.w, base.h, false);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, base.w / base.h, 0.1, 100);
    camera.position.set(0, 0, projectRef.current.scene.aspectRatio === "16:9" ? 6.9 : 8.8);

    // Studio-grade 4-point PBR lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.15));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(5, 7, 8);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(0x00c8ff, 4.0, 26);
    accentLight.position.set(-4, 2.5, 5);
    scene.add(accentLight);

    const rimLight = new THREE.PointLight(0x7c5cff, 3.8, 26);
    rimLight.position.set(4, -2, 4);
    scene.add(rimLight);

    const stageGroup = new THREE.Group();
    const frameGroup = new THREE.Group();
    const objectsGroup = new THREE.Group();
    stageGroup.add(frameGroup);
    scene.add(stageGroup);
    scene.add(objectsGroup);

    // Broadcast studio perspective grid floor
    const gridFloor = new THREE.GridHelper(24, 24, 0x00c8ff, 0x1a284f);
    gridFloor.position.y = -2.88;
    scene.add(gridFloor);

    // Glowing floor ring
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 2.45, 56),
      new THREE.MeshBasicMaterial({
        color: 0x00c8ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.32,
      })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -2.85;
    scene.add(floorRing);

    // Floating dust / bokeh particles
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x00e5ff,
      size: 0.09,
      transparent: true,
      opacity: 0.78,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const initialTex = createPlaceholderTexture(
      projectRef.current.scene.accentColor,
      projectRef.current.scene.aspectRatio === "16:9"
    );
    const bp0 = BACKGROUND_PRESETS[projectRef.current.scene.backgroundStyle];
    const bgTex = createBackgroundTexture(bp0.top, bp0.mid, bp0.bottom, bp0.glow);
    scene.background = bgTex;

    rebuildFrame(
      frameGroup,
      projectRef.current.scene.frameStyle,
      projectRef.current.scene.aspectRatio,
      initialTex,
      projectRef.current.scene.accentColor,
      projectRef.current.media.borderGlow
    );

    threeRef.current = {
      renderer,
      scene,
      camera,
      stageGroup,
      frameGroup,
      objectsGroup,
      objectMeshes: new Map(),
      mediaTex: initialTex,
      bgTex,
      particles,
      floorRing,
      gridFloor,
      accentLight,
      rimLight,
      builtFrameStyle: projectRef.current.scene.frameStyle,
      builtBgStyle: projectRef.current.scene.backgroundStyle,
      builtAccent: projectRef.current.scene.accentColor,
      builtAspect: projectRef.current.scene.aspectRatio,
      builtParticleColor: projectRef.current.scene.particleColor,
      builtMediaUrl: null,
      builtMediaType: "none",
    };

    const displayCtx = displayCanvas.getContext("2d")!;
    let rafId = 0;
    let lastStamp = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.1, (now - lastStamp) / 1000);
      lastStamp = now;

      const proj = projectRef.current;
      const st = threeRef.current;
      if (!st) return;

      const targetSize = exportCanvasSizeRef.current || getBaseDimensions(proj.scene.aspectRatio);
      if (webglCanvas.width !== targetSize.w || webglCanvas.height !== targetSize.h) {
        webglCanvas.width = targetSize.w;
        webglCanvas.height = targetSize.h;
        displayCanvas.width = targetSize.w;
        displayCanvas.height = targetSize.h;
        st.renderer.setSize(targetSize.w, targetSize.h, false);
        st.camera.aspect = targetSize.w / targetSize.h;
        st.camera.updateProjectionMatrix();
      }

      if (isPlayingRef.current || isExportingRef.current) {
        let nextT = timeRef.current + dt;
        if (nextT >= proj.scene.duration) {
          if (isExportingRef.current) {
            nextT = proj.scene.duration;
          } else {
            nextT = 0;
            onPlaybackEnd();
          }
        }
        timeRef.current = nextT;
        onTimeUpdate(nextT);
      }

      const t = timeRef.current;
      const speed = proj.scene.cameraSpeed || 1;
      const tiltRad = ((proj.scene.tiltAngle || 10) * Math.PI) / 180;
      const isLand = proj.scene.aspectRatio === "16:9";

      // Sync background
      if (st.builtBgStyle !== proj.scene.backgroundStyle) {
        const bp = BACKGROUND_PRESETS[proj.scene.backgroundStyle];
        st.bgTex?.dispose();
        st.bgTex = createBackgroundTexture(bp.top, bp.mid, bp.bottom, bp.glow);
        st.scene.background = st.bgTex;
        st.builtBgStyle = proj.scene.backgroundStyle;
      }

      // Sync media texture
      if (
        st.builtMediaUrl !== proj.media.url ||
        st.builtMediaType !== proj.media.type
      ) {
        st.builtMediaUrl = proj.media.url;
        st.builtMediaType = proj.media.type;

        if (proj.media.url && proj.media.type === "image") {
          const imgEl = new Image();
          imgEl.crossOrigin = "anonymous";
          imgEl.onload = () => {
            imgElRef.current = imgEl;
            const tex = new THREE.Texture(imgEl);
            tex.needsUpdate = true;
            tex.colorSpace = THREE.SRGBColorSpace;
            st.mediaTex = tex;
            rebuildFrame(
              st.frameGroup,
              proj.scene.frameStyle,
              proj.scene.aspectRatio,
              tex,
              proj.scene.accentColor,
              proj.media.borderGlow
            );
          };
          imgEl.src = proj.media.url;
        } else if (proj.media.url && proj.media.type === "video") {
          imgElRef.current = null;
          let vid = videoRef.current;
          if (!vid) {
            vid = document.createElement("video");
            vid.crossOrigin = "anonymous";
            vid.playsInline = true;
            videoRef.current = vid;
          }
          vid.src = proj.media.url;
          vid.muted = proj.media.muted;
          vid.loop = proj.media.loop;
          vid.play().catch(() => {});
          const vTex = new THREE.VideoTexture(vid);
          vTex.colorSpace = THREE.SRGBColorSpace;
          st.mediaTex = vTex;
          rebuildFrame(
            st.frameGroup,
            proj.scene.frameStyle,
            proj.scene.aspectRatio,
            vTex,
            proj.scene.accentColor,
            proj.media.borderGlow
          );
        } else {
          const fb = createPlaceholderTexture(proj.scene.accentColor, isLand);
          st.mediaTex = fb;
          rebuildFrame(
            st.frameGroup,
            proj.scene.frameStyle,
            proj.scene.aspectRatio,
            fb,
            proj.scene.accentColor,
            proj.media.borderGlow
          );
        }
      }

      if (videoRef.current && proj.media.type === "video") {
        videoRef.current.muted = proj.media.muted;
        const desiredRate = Math.max(0.25, Math.min(3, proj.media.playbackSpeed || 1));
        if (Math.abs(videoRef.current.playbackRate - desiredRate) > 0.02) {
          videoRef.current.playbackRate = desiredRate;
        }
        if ((isPlayingRef.current || isExportingRef.current) && videoRef.current.paused) {
          videoRef.current.play().catch(() => {});
        } else if (!isPlayingRef.current && !isExportingRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      }

      // Live Real-Time Chroma Key (Green Screen / Custom Color Background Removal)
      if (proj.media.chromaKeyEnabled && proj.media.type !== "none") {
        const src: HTMLVideoElement | HTMLImageElement | null =
          proj.media.type === "video" ? videoRef.current : imgElRef.current;
        const ready =
          src &&
          ((src instanceof HTMLVideoElement && src.readyState >= 2) ||
            (src instanceof HTMLImageElement && src.complete && src.naturalWidth > 0));
        if (src && ready) {
          let cc = chromaCanvasRef.current;
          if (!cc) {
            cc = document.createElement("canvas");
            cc.width = 480;
            cc.height = 640;
            chromaCanvasRef.current = cc;
          }
          const cctx = cc.getContext("2d", { willReadFrequently: true })!;
          cctx.clearRect(0, 0, cc.width, cc.height);
          cctx.drawImage(src, 0, 0, cc.width, cc.height);
          const frame = cctx.getImageData(0, 0, cc.width, cc.height);
          const d = frame.data;

          const hex = (proj.media.chromaKeyColor || "#00ff00").replace("#", "");
          const kr = parseInt(hex.slice(0, 2), 16) || 0;
          const kg = parseInt(hex.slice(2, 4), 16) || 255;
          const kb = parseInt(hex.slice(4, 6), 16) || 0;
          const thresh = (proj.media.chromaThreshold ?? 0.34) * 441;
          const smooth = Math.max(8, (proj.media.chromaSmoothness ?? 0.14) * 441);

          for (let i = 0; i < d.length; i += 4) {
            const dr = d[i] - kr;
            const dg = d[i + 1] - kg;
            const db = d[i + 2] - kb;
            const dist = Math.sqrt(dr * dr + dg * dg + db * db);
            if (dist < thresh) {
              d[i + 3] = 0;
            } else if (dist < thresh + smooth) {
              d[i + 3] = Math.round(((dist - thresh) / smooth) * 255);
            }
          }
          cctx.putImageData(frame, 0, 0);

          if (!chromaTexRef.current) {
            const ct = new THREE.CanvasTexture(cc);
            ct.colorSpace = THREE.SRGBColorSpace;
            chromaTexRef.current = ct;
          }
          chromaTexRef.current.needsUpdate = true;
          if (st.mediaTex !== chromaTexRef.current) {
            st.mediaTex = chromaTexRef.current;
            rebuildFrame(
              st.frameGroup,
              proj.scene.frameStyle,
              proj.scene.aspectRatio,
              chromaTexRef.current,
              proj.scene.accentColor,
              proj.media.borderGlow
            );
          }
        }
      }

      // Apply Media Move / Zoom / Ken Burns Transform directly to the 3D frame!
      const mZoom = proj.media.zoom ?? 1;
      const mOffX = proj.media.offsetX ?? 0;
      const mOffY = proj.media.offsetY ?? 0;
      let autoZoom = 1;
      let autoX = 0;
      let autoY = 0;
      const normT = Math.min(1, t / Math.max(1, proj.scene.duration));
      switch (proj.media.motion) {
        case "zoomIn":
          autoZoom = 0.92 + normT * 0.3;
          break;
        case "zoomOut":
          autoZoom = 1.24 - normT * 0.3;
          break;
        case "panLeft":
          autoX = 0.65 - normT * 1.3;
          break;
        case "panRight":
          autoX = -0.65 + normT * 1.3;
          break;
        case "float":
          autoX = Math.sin(t * 1.1) * 0.25;
          autoY = Math.cos(t * 1.4) * 0.2;
          break;
      }
      st.frameGroup.position.set(mOffX * 2 + autoX, mOffY * 2 + autoY, 0);
      const finalScale = Math.max(0.4, mZoom * autoZoom);
      st.frameGroup.scale.set(finalScale, finalScale, finalScale);

      // Sync frame geometry if style, accent or aspect ratio changed
      if (
        st.builtFrameStyle !== proj.scene.frameStyle ||
        st.builtAccent !== proj.scene.accentColor ||
        st.builtAspect !== proj.scene.aspectRatio
      ) {
        st.builtFrameStyle = proj.scene.frameStyle;
        st.builtAccent = proj.scene.accentColor;
        st.builtAspect = proj.scene.aspectRatio;
        const tex = st.mediaTex || createPlaceholderTexture(proj.scene.accentColor, isLand);
        rebuildFrame(
          st.frameGroup,
          proj.scene.frameStyle,
          proj.scene.aspectRatio,
          tex,
          proj.scene.accentColor,
          proj.media.borderGlow
        );
      }

      // Sync REAL 3D Objects (Characters, Globe, Gift Box, Gold Coin, Podium, Portal Rings...)
      const activeObjIds = new Set(proj.objects3D.map((o) => o.id));
      for (const [id, entry] of st.objectMeshes.entries()) {
        if (!activeObjIds.has(id)) {
          st.objectsGroup.remove(entry.group);
          st.objectMeshes.delete(id);
        }
      }
      for (const obj of proj.objects3D) {
        const sig = `${obj.type}|${obj.color}|${obj.accentColor}|${obj.finish}`;
        let entry = st.objectMeshes.get(obj.id);
        if (!entry || entry.signature !== sig) {
          if (entry) st.objectsGroup.remove(entry.group);
          const grp = build3DObjectMesh(obj);
          st.objectsGroup.add(grp);
          entry = { group: grp, signature: sig };
          st.objectMeshes.set(obj.id, entry);
        }
        apply3DObjectTransform(entry.group, obj, t);
      }

      // Update studio lights & floor
      st.accentLight.color.set(proj.scene.accentColor);
      st.accentLight.intensity = 3.0 * proj.scene.glowIntensity;
      if (st.floorRing) {
        st.floorRing.visible = proj.scene.showFloorGlow;
        (st.floorRing.material as THREE.MeshBasicMaterial).color.set(proj.scene.accentColor);
        const pulse = 1 + Math.sin(t * 2.5) * 0.06;
        st.floorRing.scale.set(pulse, pulse, 1);
      }
      if (st.gridFloor) {
        st.gridFloor.visible = proj.scene.showStudioGrid;
        st.gridFloor.position.z = (t * 0.5) % 1;
      }
      if (st.particles) {
        st.particles.visible = proj.scene.particles;
        if (st.builtParticleColor !== proj.scene.particleColor) {
          (st.particles.material as THREE.PointsMaterial).color.set(proj.scene.particleColor);
          st.builtParticleColor = proj.scene.particleColor;
        }
        st.particles.rotation.y = t * 0.08 * speed;
        st.particles.position.y = Math.sin(t * 0.6) * 0.25;
      }

      // Cinematic Camera & Stage Motion
      const baseZ = isLand ? 6.8 : proj.scene.aspectRatio === "1:1" ? 7.2 : 8.8;
      st.stageGroup.rotation.set(0, 0, 0);
      st.stageGroup.position.set(0, 0, 0);
      st.camera.position.set(0, 0, baseZ);
      st.camera.lookAt(0, 0, 0);

      switch (proj.scene.cameraPreset) {
        case "newsSweep":
          st.camera.position.x = Math.sin(t * 0.45 * speed) * 0.9;
          st.camera.position.y = 0.25 + Math.cos(t * 0.35 * speed) * 0.28;
          st.camera.position.z = baseZ - Math.sin(t * 0.3 * speed) * 0.4;
          st.camera.lookAt(0, 0, 0);
          st.stageGroup.rotation.y = Math.sin(t * 0.65 * speed) * (tiltRad * 0.7);
          break;
        case "float":
          st.stageGroup.position.y = Math.sin(t * 1.4 * speed) * 0.16;
          st.stageGroup.rotation.y = Math.sin(t * 0.85 * speed) * tiltRad;
          st.stageGroup.rotation.x = Math.cos(t * 0.7 * speed) * (tiltRad * 0.45);
          break;
        case "spin360":
          st.stageGroup.rotation.y = t * 0.9 * speed;
          st.stageGroup.rotation.x = Math.sin(t * 0.8 * speed) * (tiltRad * 0.5);
          break;
        case "zoomIn": {
          const p = Math.min(1, t / Math.max(1, proj.scene.duration));
          st.camera.position.z = baseZ + 2.2 - p * 3.0;
          st.stageGroup.rotation.y = Math.sin(t * 0.7 * speed) * (tiltRad * 0.7);
          break;
        }
        case "panSide":
          st.stageGroup.position.x = Math.sin(t * 0.9 * speed) * 0.45;
          st.stageGroup.rotation.y = Math.cos(t * 0.9 * speed) * (tiltRad * 1.25);
          break;
        case "dramaticTilt":
          st.stageGroup.rotation.y = Math.sin(t * 0.95 * speed) * (tiltRad * 1.35);
          st.stageGroup.rotation.z = Math.sin(t * 0.65 * speed) * 0.08;
          st.stageGroup.rotation.x = -0.06 + Math.cos(t * 0.8 * speed) * 0.08;
          st.stageGroup.position.y = Math.sin(t * 1.8 * speed) * 0.12;
          break;
        case "orbit":
          st.camera.position.x = Math.sin(t * 0.75 * speed) * 2.2;
          st.camera.position.y = Math.cos(t * 0.6 * speed) * 0.9;
          st.camera.lookAt(0, 0, 0);
          break;
      }

      // Render 3D scene
      st.renderer.render(st.scene, st.camera);

      // Composite 3D + Razor-sharp Texts + Widgets (supports true 4K!)
      displayCtx.clearRect(0, 0, targetSize.w, targetSize.h);
      displayCtx.drawImage(webglCanvas, 0, 0, targetSize.w, targetSize.h);

      if (proj.media.brightness && proj.media.brightness < 1) {
        displayCtx.fillStyle = `rgba(0,0,0,${Math.min(0.7, 1 - proj.media.brightness)})`;
        displayCtx.fillRect(0, 0, targetSize.w, targetSize.h);
      }

      const sel = isExportingRef.current ? null : selectedIdRef.current;
      drawPremiumVFX(
        displayCtx,
        proj.scene.vfx || [],
        t,
        targetSize.w,
        targetSize.h,
        proj.scene.accentColor
      );
      drawTextLayers(displayCtx, proj.texts, t, targetSize.w, targetSize.h, sel);
      drawWidgetLayers(
        displayCtx,
        proj.widgets,
        t,
        proj.scene.duration,
        targetSize.w,
        targetSize.h,
        sel
      );
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafId);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = project.audio.volume;
    if (project.audio.url) {
      if (isPlaying || isExportingRef.current) audio.play().catch(() => {});
      else audio.pause();
    }
  }, [isPlaying, project.audio.url, project.audio.volume]);

  useImperativeHandle(ref, () => ({
    exportSnapshot: () => {
      const c = displayCanvasRef.current;
      if (!c) return;
      const link = document.createElement("a");
      link.download = `${projectRef.current.name.replace(/\s+/g, "_")}_${projectRef.current.scene.resolution}.png`;
      link.href = c.toDataURL("image/png");
      link.click();
    },
    exportVideo: async (onProgress?: (pct: number) => void) => {
      const c = displayCanvasRef.current;
      if (!c || typeof MediaRecorder === "undefined") {
        throw new Error("Video recording is not supported in this browser.");
      }

      const expSize = getExportDimensions(
        projectRef.current.scene.aspectRatio,
        projectRef.current.scene.resolution
      );
      exportCanvasSizeRef.current = expSize;

      const durationMs = projectRef.current.scene.duration * 1000;
      const is4k = projectRef.current.scene.resolution === "4k";
      const stream = c.captureStream(30);

      const mimeCandidates = [
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm",
      ];
      const mimeType =
        mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";

      const recorder = new MediaRecorder(stream, {
        mimeType: mimeType || undefined,
        videoBitsPerSecond: is4k ? 20_000_000 : 8_000_000,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      const done = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      timeRef.current = 0;
      onTimeUpdate(0);
      isExportingRef.current = true;
      recorder.start(120);

      const startStamp = performance.now();
      const timer = window.setInterval(() => {
        const elapsed = performance.now() - startStamp;
        const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
        onProgress?.(pct);
        if (elapsed >= durationMs) {
          window.clearInterval(timer);
          recorder.stop();
        }
      }, 150);

      await done;
      isExportingRef.current = false;
      exportCanvasSizeRef.current = null;
      onProgress?.(100);

      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${projectRef.current.name.replace(/\s+/g, "_")}_${projectRef.current.scene.resolution}.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    },
  }));

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = displayCanvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    const proj = projectRef.current;
    let foundId: string | null = null;
    let origX = 0.5;
    let origY = 0.5;

    for (let i = proj.widgets.length - 1; i >= 0; i--) {
      const w = proj.widgets[i];
      if (Math.abs(nx - w.x) < 0.2 && Math.abs(ny - w.y) < 0.08) {
        foundId = w.id;
        origX = w.x;
        origY = w.y;
        break;
      }
    }
    if (!foundId) {
      for (let i = proj.texts.length - 1; i >= 0; i--) {
        const tx = proj.texts[i];
        if (Math.abs(nx - tx.x) < 0.25 && Math.abs(ny - tx.y) < 0.065) {
          foundId = tx.id;
          origX = tx.x;
          origY = tx.y;
          break;
        }
      }
    }

    onSelectLayer(foundId);
    if (foundId) {
      dragRef.current = { id: foundId, startX: nx, startY: ny, origX, origY };
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !displayCanvasRef.current) return;
    const rect = displayCanvasRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const clampedX = Math.max(0.06, Math.min(0.94, dragRef.current.origX + (nx - dragRef.current.startX)));
    const clampedY = Math.max(0.04, Math.min(0.96, dragRef.current.origY + (ny - dragRef.current.startY)));
    onMoveLayer(dragRef.current.id, clampedX, clampedY);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const expDims = getExportDimensions(project.scene.aspectRatio, project.scene.resolution);
  const aspectClass =
    project.scene.aspectRatio === "16:9"
      ? "aspect-[16/9] w-full max-w-[780px] max-h-[calc(100vh-205px)]"
      : project.scene.aspectRatio === "1:1"
      ? "aspect-square h-full max-h-[calc(100vh-205px)]"
      : "aspect-[9/16] h-full max-h-[calc(100vh-205px)]";

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <canvas ref={webglCanvasRef} className="hidden" />
      {project.audio.url && <audio ref={audioRef} src={project.audio.url} loop />}

      <div
        className={`relative ${aspectClass} rounded-[22px] overflow-hidden shadow-[0_28px_95px_rgba(0,0,0,0.82)] ring-1 ring-white/20 bg-black`}
      >
        <canvas
          ref={displayCanvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
        />
        <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold tracking-wider text-white/90 border border-white/15 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {project.scene.aspectRatio} • {expDims.w}×{expDims.h} ({project.scene.resolution.toUpperCase()})
        </div>
      </div>
    </div>
  );
});
