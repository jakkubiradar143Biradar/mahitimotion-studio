import * as THREE from "three";

export interface Human3DParams {
  width: number;
  height: number;
  time: number;
  motion: string;
  speed: number;
  suitColor: string;
  pantColor: string;
  skinColor: string;
  flip: boolean;
}

class Human3DRenderer {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private root: THREE.Group;
  private torsoGroup: THREE.Group;
  private headPivot: THREE.Group;
  private leftArm: THREE.Group;
  private rightArm: THREE.Group;
  private rightForearm: THREE.Group;
  private leftLeg: THREE.Group;
  private rightLeg: THREE.Group;
  private suitMat: THREE.MeshStandardMaterial;
  private pantMat: THREE.MeshStandardMaterial;
  private skinMat: THREE.MeshStandardMaterial;
  private jawMesh: THREE.Mesh;

  constructor() {
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 0.7, 0.1, 100);
    this.camera.position.set(0, 1.15, 3.85);
    this.camera.lookAt(0, 1.0, 0);

    // Studio 3-point lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.9);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff5e6, 1.6);
    key.position.set(2.5, 4, 3.5);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x93c5fd, 0.75);
    fill.position.set(-3, 2, 2);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xf5c542, 0.95);
    rim.position.set(0, 3, -3.5);
    this.scene.add(rim);

    // Materials
    this.suitMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.42,
      metalness: 0.08,
    });
    this.pantMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.58,
      metalness: 0.05,
    });
    this.skinMat = new THREE.MeshStandardMaterial({
      color: 0xdca574,
      roughness: 0.52,
      metalness: 0.02,
    });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const tieMat = new THREE.MeshStandardMaterial({ color: 0xf5c542, roughness: 0.35, metalness: 0.35 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.25 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.1 });

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.set(0, 0.95, 0);
    this.root.add(this.torsoGroup);

    // Torso (tailored blazer)
    const torsoGeo = new THREE.CapsuleGeometry(0.24, 0.38, 12, 24);
    const torso = new THREE.Mesh(torsoGeo, this.suitMat);
    torso.scale.set(1.18, 1, 0.72);
    torso.position.set(0, 0.28, 0);
    this.torsoGroup.add(torso);

    // Crisp white shirt front + golden tie
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.06), shirtMat);
    shirt.position.set(0, 0.34, 0.165);
    this.torsoGroup.add(shirt);

    const tie = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.28, 4), tieMat);
    tie.rotation.z = Math.PI;
    tie.position.set(0, 0.31, 0.195);
    this.torsoGroup.add(tie);

    // Head pivot
    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.66, 0);
    this.torsoGroup.add(this.headPivot);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 16), this.skinMat);
    neck.position.set(0, 0.02, 0);
    this.headPivot.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 28, 24), this.skinMat);
    head.scale.set(0.95, 1.06, 0.96);
    head.position.set(0, 0.24, 0);
    this.headPivot.add(head);

    // Hair cap
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.218, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
      hairMat
    );
    hair.scale.set(0.98, 1.06, 1.02);
    hair.position.set(0, 0.26, -0.01);
    this.headPivot.add(hair);

    // Eyes
    const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), eyeMat);
    lEye.position.set(-0.07, 0.255, 0.185);
    const rEye = lEye.clone();
    rEye.position.x = 0.07;
    this.headPivot.add(lEye, rEye);

    // Nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), this.skinMat);
    nose.scale.set(0.85, 1.1, 1.25);
    nose.position.set(0, 0.205, 0.2);
    this.headPivot.add(nose);

    // Animated mouth/jaw for talking
    this.jawMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.085, 0.022, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.4 })
    );
    this.jawMesh.position.set(0, 0.145, 0.185);
    this.headPivot.add(this.jawMesh);

    // Arms
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.34, 0.48, 0);
    const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.42, 8, 16), this.suitMat);
    lUpper.position.set(0, -0.24, 0);
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), this.skinMat);
    lHand.position.set(0, -0.5, 0);
    this.leftArm.add(lUpper, lHand);
    this.torsoGroup.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.34, 0.48, 0);
    const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.2, 8, 16), this.suitMat);
    rUpper.position.set(0, -0.14, 0);
    this.rightArm.add(rUpper);

    this.rightForearm = new THREE.Group();
    this.rightForearm.position.set(0, -0.26, 0);
    const rFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.2, 8, 16), this.suitMat);
    rFore.position.set(0, -0.13, 0);
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), this.skinMat);
    rHand.position.set(0, -0.27, 0);
    this.rightForearm.add(rFore, rHand);
    this.rightArm.add(this.rightForearm);
    this.torsoGroup.add(this.rightArm);

    // Legs
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.13, 0.92, 0);
    const lLegMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.68, 8, 16), this.pantMat);
    lLegMesh.position.set(0, -0.4, 0);
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.28), shoeMat);
    lShoe.position.set(0, -0.82, 0.06);
    this.leftLeg.add(lLegMesh, lShoe);
    this.root.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.13, 0.92, 0);
    const rLegMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.68, 8, 16), this.pantMat);
    rLegMesh.position.set(0, -0.4, 0);
    const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.28), shoeMat);
    rShoe.position.set(0, -0.82, 0.06);
    this.rightLeg.add(rLegMesh, rShoe);
    this.root.add(this.rightLeg);
  }

  render(params: Human3DParams): HTMLCanvasElement {
    const w = Math.max(120, Math.min(720, Math.round(params.width)));
    const h = Math.max(160, Math.min(960, Math.round(params.height)));
    if (this.renderer.domElement.width !== w || this.renderer.domElement.height !== h) {
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    // Update colors dynamically
    this.suitMat.color.set(params.suitColor || "#1d4ed8");
    this.pantMat.color.set(params.pantColor || "#1e293b");
    this.skinMat.color.set(params.skinColor || "#dca574");

    const t = params.time * (params.speed || 1.2);
    const m = params.motion || "talk";

    // Reset baseline
    this.root.rotation.y = params.flip ? Math.PI : 0;
    this.root.position.y = 0;
    this.torsoGroup.rotation.set(0, 0, 0);
    this.headPivot.rotation.set(0, 0, 0);
    this.leftArm.rotation.set(0, 0, 0.08);
    this.rightArm.rotation.set(0, 0, -0.08);
    this.rightForearm.rotation.set(0, 0, 0);
    this.leftLeg.rotation.set(0, 0, 0);
    this.rightLeg.rotation.set(0, 0, 0);
    this.jawMesh.scale.y = 1;

    if (m === "talk") {
      this.root.rotation.y += Math.sin(t * 0.9) * 0.14;
      this.torsoGroup.rotation.x = Math.sin(t * 2.1) * 0.03;
      this.headPivot.rotation.x = Math.sin(t * 3.8) * 0.08;
      this.headPivot.rotation.y = Math.sin(t * 1.7) * 0.16;
      this.rightArm.rotation.set(-0.55 + Math.sin(t * 3.2) * 0.18, 0, -0.22);
      this.rightForearm.rotation.x = -0.65 + Math.sin(t * 4.5) * 0.22;
      this.leftArm.rotation.x = -0.2 + Math.sin(t * 2.7) * 0.12;
      this.jawMesh.scale.y = 0.8 + Math.abs(Math.sin(t * 9.5)) * 1.9;
    } else if (m === "wave") {
      this.root.rotation.y += Math.sin(t * 1.1) * 0.12;
      this.headPivot.rotation.y = Math.sin(t * 1.5) * 0.12;
      this.rightArm.rotation.z = -2.2;
      this.rightForearm.rotation.z = -0.35 + Math.sin(t * 7.2) * 0.48;
    } else if (m === "walk") {
      const swing = Math.sin(t * 4.8) * 0.52;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.78;
      this.rightArm.rotation.x = swing * 0.78;
      this.root.position.y = Math.abs(Math.sin(t * 4.8)) * 0.065;
      this.root.rotation.y += 0.25 + Math.sin(t * 1.2) * 0.22;
    } else if (m === "point") {
      this.root.rotation.y += 0.18;
      this.headPivot.rotation.y = -0.15;
      this.rightArm.rotation.set(-1.35, 0, -0.25);
      this.rightForearm.rotation.set(-0.1, 0, 0);
    } else {
      this.root.rotation.y += Math.sin(t * 0.8) * 0.18;
      this.torsoGroup.position.y = 0.95 + Math.sin(t * 2.0) * 0.015;
    }

    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement;
  }
}

let cachedRenderer: Human3DRenderer | null = null;

export function renderHuman3DCanvas(params: Human3DParams): HTMLCanvasElement | null {
  if (typeof window === "undefined") return null;
  try {
    if (!cachedRenderer) {
      cachedRenderer = new Human3DRenderer();
    }
    return cachedRenderer.render(params);
  } catch {
    return null;
  }
}
