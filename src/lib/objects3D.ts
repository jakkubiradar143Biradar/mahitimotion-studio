import * as THREE from "three";
import { MaterialFinish, Object3DAnimation, Object3DType, SceneObject3D } from "@/types/reel";

function makeMaterial(colorHex: string, finish: MaterialFinish, emissiveHex?: string): THREE.Material {
  const col = new THREE.Color(colorHex || "#7c5cff");
  const em = emissiveHex ? new THREE.Color(emissiveHex) : col;

  switch (finish) {
    case "gold":
      return new THREE.MeshStandardMaterial({
        color: 0xffc845,
        metalness: 0.92,
        roughness: 0.18,
        emissive: 0x5c3800,
        emissiveIntensity: 0.25,
      });
    case "glass":
      return new THREE.MeshPhysicalMaterial({
        color: col,
        transparent: true,
        opacity: 0.42,
        roughness: 0.08,
        metalness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      });
    case "neon":
      return new THREE.MeshStandardMaterial({
        color: col,
        emissive: em,
        emissiveIntensity: 1.4,
        roughness: 0.2,
        metalness: 0.3,
      });
    case "matte":
      return new THREE.MeshStandardMaterial({
        color: col,
        metalness: 0.1,
        roughness: 0.78,
      });
    case "metallic":
    default:
      return new THREE.MeshStandardMaterial({
        color: col,
        metalness: 0.82,
        roughness: 0.24,
        emissive: em,
        emissiveIntensity: 0.18,
      });
  }
}

export function build3DObjectMesh(obj: SceneObject3D): THREE.Group {
  const group = new THREE.Group();
  const mainMat = makeMaterial(obj.color, obj.finish, obj.accentColor);
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(obj.accentColor || "#00d4ff"),
    emissive: new THREE.Color(obj.accentColor || "#00d4ff"),
    emissiveIntensity: 1.15,
    metalness: 0.5,
    roughness: 0.2,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x10131e,
    metalness: 0.75,
    roughness: 0.3,
  });

  switch (obj.type as Object3DType) {
    case "robot": {
      // Stylized Futuristic 3D News Host / Mascot Robot
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.82, 20), mainMat);
      torso.position.y = -0.25;
      group.add(torso);

      // Glowing chest core
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), accentMat);
      core.position.set(0, -0.15, 0.36);
      group.add(core);

      // Head
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.56), mainMat);
      head.position.y = 0.58;
      group.add(head);

      // Visor screen
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.08), darkMat);
      visor.position.set(0, 0.6, 0.27);
      group.add(visor);

      // Glowing eyes
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), accentMat);
      eyeL.position.set(-0.16, 0.6, 0.32);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.16;
      group.add(eyeL, eyeR);

      // Antenna
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.26, 8), darkMat);
      stem.position.y = 0.98;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), accentMat);
      tip.position.y = 1.13;
      group.add(stem, tip);

      // Floating arms
      const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.42, 8, 12), mainMat);
      armL.position.set(-0.62, -0.15, 0);
      armL.rotation.z = 0.28;
      const armR = armL.clone();
      armR.position.x = 0.62;
      armR.rotation.z = -0.28;
      group.add(armL, armR);

      // Hover base ring
      const hoverRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 10, 28), accentMat);
      hoverRing.rotation.x = Math.PI / 2;
      hoverRing.position.y = -0.78;
      group.add(hoverRing);
      break;
    }

    case "globe": {
      // Broadcast News 3D Globe with orbiting ring
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.72, 28, 28), mainMat);
      group.add(core);

      const wire = new THREE.Mesh(
        new THREE.SphereGeometry(0.745, 18, 14),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(obj.accentColor || "#00d4ff"),
          wireframe: true,
          transparent: true,
          opacity: 0.65,
        })
      );
      group.add(wire);

      const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.025, 10, 48), accentMat);
      orbit1.rotation.x = Math.PI / 2.6;
      group.add(orbit1);

      const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 8, 42), accentMat);
      orbit2.rotation.y = Math.PI / 3;
      orbit2.rotation.x = Math.PI / 4;
      group.add(orbit2);
      break;
    }

    case "giftBox": {
      // 3D Scheme / Offer Gift Box
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.85, 1.05), mainMat);
      box.position.y = -0.1;
      group.add(box);

      const lid = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.24, 1.16), mainMat);
      lid.position.y = 0.42;
      group.add(lid);

      const ribbonX = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.06, 0.16), accentMat);
      ribbonX.position.y = 0;
      const ribbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.06, 1.18), accentMat);
      ribbonZ.position.y = 0;
      group.add(ribbonX, ribbonZ);

      // Top bow loops
      const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 10, 20), accentMat);
      bowL.position.set(-0.18, 0.66, 0);
      bowL.rotation.z = 0.5;
      const bowR = bowL.clone();
      bowR.position.x = 0.18;
      bowR.rotation.z = -0.5;
      group.add(bowL, bowR);
      break;
    }

    case "goldCoin": {
      // Realistic 3D Coin / Subsidy Token
      const coinMat = makeMaterial("#ffc845", "gold");
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.16, 36), coinMat);
      disc.rotation.x = Math.PI / 2;
      group.add(disc);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.055, 12, 42), coinMat);
      group.add(rim);

      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.03, 10, 36), accentMat);
      innerRing.position.z = 0.09;
      const innerRingBack = innerRing.clone();
      innerRingBack.position.z = -0.09;
      group.add(innerRing, innerRingBack);

      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), accentMat);
      star.position.z = 0.1;
      group.add(star);
      break;
    }

    case "glassCube": {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05), mainMat);
      group.add(cube);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.08, 1.08, 1.08)),
        new THREE.LineBasicMaterial({ color: new THREE.Color(obj.accentColor || "#00d4ff") })
      );
      group.add(edges);

      const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), accentMat);
      group.add(innerCore);
      break;
    }

    case "podium": {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 0.32, 40), darkMat);
      group.add(base);

      const topRing = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.045, 12, 48), accentMat);
      topRing.rotation.x = Math.PI / 2;
      topRing.position.y = 0.16;
      group.add(topRing);

      const bottomRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.035, 12, 48), mainMat);
      bottomRing.rotation.x = Math.PI / 2;
      bottomRing.position.y = -0.14;
      group.add(bottomRing);
      break;
    }

    case "starTrophy": {
      const shape = new THREE.Shape();
      const spikes = 5;
      const outer = 0.72;
      const inner = 0.33;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / spikes - Math.PI / 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();

      const starGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.05,
        bevelSegments: 3,
      });
      starGeo.center();
      const starMesh = new THREE.Mesh(starGeo, makeMaterial(obj.color, obj.finish === "matte" ? "gold" : obj.finish));
      group.add(starMesh);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.025, 10, 40), accentMat);
      group.add(ring);
      break;
    }

    case "heart3d": {
      const hs = new THREE.Shape();
      hs.moveTo(0, -0.5);
      hs.bezierCurveTo(0.65, -0.05, 0.78, 0.62, 0.34, 0.66);
      hs.bezierCurveTo(0.12, 0.68, 0, 0.44, 0, 0.38);
      hs.bezierCurveTo(0, 0.44, -0.12, 0.68, -0.34, 0.66);
      hs.bezierCurveTo(-0.78, 0.62, -0.65, -0.05, 0, -0.5);

      const geo = new THREE.ExtrudeGeometry(hs, {
        depth: 0.26,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.08,
        bevelSegments: 5,
      });
      geo.center();
      const mesh = new THREE.Mesh(geo, mainMat);
      group.add(mesh);
      break;
    }

    case "megaphone": {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.05, 24, 1, false), mainMat);
      cone.rotation.z = -Math.PI / 2;
      group.add(cone);

      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 12), darkMat);
      handle.position.set(-0.22, -0.38, 0);
      handle.rotation.z = 0.25;
      group.add(handle);

      const w1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 10, 32), accentMat);
      w1.rotation.y = Math.PI / 2;
      w1.position.x = 0.62;
      const w2 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.02, 10, 32), accentMat);
      w2.rotation.y = Math.PI / 2;
      w2.position.x = 0.88;
      group.add(w1, w2);
      break;
    }

    case "portalRing": {
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.06, 14, 60), mainMat);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.035, 12, 52), accentMat);
      r2.rotation.y = 0.6;
      group.add(r1, r2);
      break;
    }
  }

  return group;
}

export function apply3DObjectTransform(
  group: THREE.Group,
  obj: SceneObject3D,
  time: number
) {
  if (time < obj.startTime || time > obj.endTime) {
    group.visible = false;
    return;
  }
  group.visible = true;

  const elapsed = Math.max(0, time - obj.startTime);
  const remaining = Math.max(0, obj.endTime - time);
  const inDur = 0.65;
  const outDur = 0.35;

  const tIn = Math.min(1, elapsed / inDur);
  const tOut = remaining < outDur ? Math.max(0, remaining / outDur) : 1;

  // Smooth spring ease-out-back
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const easeBack = 1 + c3 * Math.pow(tIn - 1, 3) + c1 * Math.pow(tIn - 1, 2);
  const easeOut = 1 - Math.pow(1 - tIn, 3);

  let posX = obj.x;
  let posY = obj.y;
  let posZ = obj.z;
  let scaleMult = tOut;
  let rotY = time * obj.spinSpeed;
  let rotX = 0;

  if (obj.bobbing) {
    posY += Math.sin(time * 2.1 + obj.x * 1.5) * 0.14;
  }

  switch (obj.animation as Object3DAnimation) {
    case "pop":
      scaleMult *= Math.max(0.001, easeBack);
      break;
    case "drop":
      posY += (1 - easeOut) * 3.5;
      break;
    case "rise":
      posY -= (1 - easeOut) * 3.2;
      break;
    case "spinIn":
      scaleMult *= Math.max(0.001, easeOut);
      rotY += (1 - easeOut) * Math.PI * 3;
      break;
    case "zoom":
      posZ -= (1 - easeOut) * 5;
      scaleMult *= Math.max(0.001, easeOut);
      break;
    case "float":
      posY += Math.sin(time * 1.8) * 0.22;
      rotX = Math.sin(time * 1.1) * 0.12;
      break;
    case "none":
    default:
      break;
  }

  const s = Math.max(0.001, obj.scale * scaleMult);
  group.position.set(posX, posY, posZ);
  group.scale.set(s, s, s);
  group.rotation.set(rotX, rotY, 0);
}
