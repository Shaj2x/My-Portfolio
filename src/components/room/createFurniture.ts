import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createDecor } from "./createDecor";
import type { PortfolioId } from "./portfolioSpots";
import { laptopScreen, profile } from "@/data/portfolio";
import { paintTexture } from "./paintTexture";
import { COLORS, LAYOUT, ROOM, WINDOW } from "./roomLayout";

export { paintTexture };

/**
 * Furniture and props of the real room, built procedurally from roomLayout.ts.
 * Everything is primitives, bent planes and canvas-painted textures; nothing is downloaded.
 */

function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface FurnitureHandle {
  group: THREE.Group;
  /** the floor lamp: its bulb position, the meshes that switch it when clicked, and its glow (0 off, 1 full) in a colour */
  lamp: { bulb: THREE.Vector3; parts: THREE.Object3D[]; setGlow: (k: number, color: THREE.Color) => void };
  /** the binoculars on the window sill: where they sit, which way they look, and the meshes that pick them up */
  binoculars: { position: THREE.Vector3; direction: THREE.Vector3; parts: THREE.Object3D[] };
  /** the ring desk lamp: its head, where it shines, its meshes, and its glow (0 off) in a colour */
  deskLamp: { head: THREE.Vector3; target: THREE.Vector3; parts: THREE.Object3D[]; setGlow: (k: number, color: THREE.Color) => void };
  /** the middle of the coffee's surface in the desk mug, where the steam rises from */
  mugTop: THREE.Vector3;
  /** things that react when clicked */
  interact: {
    /** the bed's pillows and cushions: each a group whose origin is where it rests on the mattress, for squishing */
    pillows: THREE.Group[];
    /** plushies: each a group whose origin is its base, for squash-and-bounce */
    plushies: { name: string; group: THREE.Group }[];
    /** perfume bottles, each a group with its base at the origin */
    bottles: THREE.Group[];
    speaker: THREE.Mesh;
    controller: THREE.Group;
    /** the curved monitor and the PS5 itself, which also open the console */
    monitor: THREE.Group;
    ps5: THREE.Group;
    lightSwitch: THREE.Mesh;
    /** objects that open a section of the portfolio */
    spots: { id: PortfolioId; root: THREE.Object3D }[];
    /** the keyboard, which opens the note pad */
    keyboard: THREE.Group;
    /** the phone on the desk, which opens R.V Bot */
    phone: THREE.Group;
    /** the dresser's top drawer: its meshes, the resume lying in it, and how far out it is (0–1) */
    drawer: { parts: THREE.Object3D[]; paper: THREE.Mesh; setOpen: (k: number) => void };
    /** 0 = the PlayStation "who's using this controller" screen, 1 = signed in to the home screen */
    setConsole: (k: number) => void;
    /** small signs of life: the sill plants (pivoting at the soil), a notification on the laptop (0 hidden … 1 shown), and the PS5's light bar breathing (0.5 … 1) */
    idle: { plants: THREE.Object3D[]; setLaptopPing: (k: number) => void; setPsBreath: (b: number) => void };
    /** a project shown full-screen on the monitor over everything else: its image, and how visible (0–1) */
    setMonitorImage: (tex: THREE.Texture | null, k: number) => void;
    /** the pillar candle on the dresser: its meshes, and how lit it is (0 out, 1 burning) with a flicker (≈0.8–1.2) */
    candle: { parts: THREE.Object3D[]; setLit: (k: number, flicker: number, time: number) => void };
  };
  /** the sunset lamp on the desk: where its lens is, the point on the wall it projects onto, its meshes, and its lens glow (0–1) */
  sunset: { lens: THREE.Vector3; target: THREE.Vector3; parts: THREE.Object3D[]; setGlow: (k: number) => void };
  /** centre and facing of each glowing screen, for area lights */
  screens: { center: THREE.Vector3; normal: THREE.Vector3; w: number; h: number; color: string; strength: number }[];
}

/** `env` gives glass and polished metal something to reflect */
export function createFurniture(env: THREE.Texture | null = null): FurnitureHandle {
  const rnd = seeded(11);
  const between = (a: number, b: number) => a + rnd() * (b - a);
  const group = new THREE.Group();
  const mugTop = new THREE.Vector3();

  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const std = (color: string, roughness = 0.8, metalness = 0) => {
    const key = `${color}|${roughness}|${metalness}`;
    let m = mats.get(key);
    // metal needs something to reflect, or it renders near-black
    if (!m) mats.set(key, (m = new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap: metalness > 0.2 ? env : null, envMapIntensity: 0.7 })));
    return m;
  };
  const glow = (color: string, intensity = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) });

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const place = (mesh: THREE.Mesh, x: number, y: number, z: number, parent: THREE.Object3D = group, shadows = true) => {
    mesh.position.set(x, y, z);
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const block = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent?: THREE.Object3D, shadows = true) => {
    const mesh = place(new THREE.Mesh(unitBox, m), x, y, z, parent, shadows);
    mesh.scale.set(w, h, d);
    return mesh;
  };
  const rounded = (w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number, parent?: THREE.Object3D, shadows = true) =>
    place(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), m), x, y, z, parent, shadows);
  const cyl = (rt: number, rb: number, h: number, m: THREE.Material, x: number, y: number, z: number, parent?: THREE.Object3D, seg = 24) =>
    place(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), x, y, z, parent);
  const ball = (r: number, m: THREE.Material, x: number, y: number, z: number, parent?: THREE.Object3D, s: [number, number, number] = [1, 1, 1]) => {
    const mesh = place(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m), x, y, z, parent);
    mesh.scale.set(...s);
    return mesh;
  };
  const tube = (points: THREE.Vector3[], r: number, m: THREE.Material, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 32, r, 8), m);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  /** a group at a floor position, turned so its local +z faces `yaw` */
  const anchor = (x: number, y: number, z: number, yaw = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    group.add(g);
    return g;
  };

  const steel = std(COLORS.steel, 0.45, 0.6);
  const black = std("#161616", 0.55);
  const white = std("#ecebe8", 0.5);
  const screens: FurnitureHandle["screens"] = [];

  const decor = createDecor({ env, rand: rnd });
  let bottles: THREE.Group[] = [];
  const spots: FurnitureHandle["interact"]["spots"] = [];
  let drawer!: FurnitureHandle["interact"]["drawer"];
  let keyboard!: THREE.Group;
  let phone!: THREE.Group;
  let speaker!: THREE.Mesh;
  let candle!: FurnitureHandle["interact"]["candle"];
  let controller!: THREE.Group;
  let monitor!: THREE.Group;
  let ps5!: THREE.Group;
  let lightSwitch!: THREE.Mesh;
  let setConsole: (k: number) => void = () => {};
  const plants: THREE.Object3D[] = [];
  let setLaptopPing: (k: number) => void = () => {};
  let psBreath = 1;
  let setPsBreath: (b: number) => void = () => {};
  let consoleK = 0;
  let setMonitorImage: (tex: THREE.Texture | null, k: number) => void = () => {};
  const psBars: THREE.MeshBasicMaterial[] = [];

  // the bed's pillows, filled in as the bed is made
  const pillows: THREE.Group[] = [];

  // ---------- bed ----------
  {
    const { pos, mattress, frame, headboard } = LAYOUT.bed;
    const [cx, , cz] = pos;
    const x0 = cx - frame.w / 2;
    const z0 = cz - frame.l / 2;
    for (const [lx, lz] of [[0.03, 0.03], [frame.w - 0.03, 0.03], [0.03, frame.l - 0.03], [frame.w - 0.03, frame.l - 0.03], [frame.w / 2, frame.l - 0.03]])
      block(0.05, frame.h, 0.05, steel, x0 + lx, frame.h / 2, z0 + lz);
    // side and end rails, then the slat deck
    block(0.03, 0.07, frame.l, steel, x0 + 0.015, frame.h - 0.05, cz);
    block(0.03, 0.07, frame.l, steel, x0 + frame.w - 0.015, frame.h - 0.05, cz);
    block(frame.w, 0.07, 0.03, steel, cx, frame.h - 0.05, z0 + frame.l - 0.015);
    block(frame.w - 0.06, 0.015, frame.l - 0.06, black, cx, frame.h - 0.02, cz);

    // ---- the bedding: a soft, layered, made bed ----
    /** woven cloth: a base colour with a faint criss-cross weave and a few slubs */
    const linen = (base: string, size = 512, weave = 0.05, extra?: (c: CanvasRenderingContext2D, w: number, h: number) => void) =>
      paintTexture(size, size, (c, w, h) => {
        c.fillStyle = base;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < size * 1.6; i++) {
          const lit = rnd() > 0.5;
          c.fillStyle = lit ? `rgba(255,255,255,${weave * between(0.4, 1)})` : `rgba(60,40,30,${weave * between(0.4, 1)})`;
          if (i % 2) c.fillRect(0, rnd() * h, w, between(0.5, 1.4));
          else c.fillRect(rnd() * w, 0, between(0.5, 1.4), h);
        }
        extra?.(c, w, h);
      });

    // the mattress: a cream quilted band around the side, under a white fitted sheet
    const top = frame.h + mattress.h;
    const bandTex = paintTexture(1024, 64, (c, w, h) => {
      c.fillStyle = "#e6ddcf";
      c.fillRect(0, 0, w, h);
      // stitched diamonds along the band
      c.strokeStyle = "rgba(120,100,80,0.35)";
      c.lineWidth = 1.2;
      for (let x = -h; x < w + h; x += 26) {
        c.beginPath();
        c.moveTo(x, 6);
        c.lineTo(x + h - 12, h - 6);
        c.moveTo(x + h - 12, 6);
        c.lineTo(x, h - 6);
        c.stroke();
      }
      c.fillStyle = "rgba(90,70,55,0.35)";
      c.fillRect(0, 2, w, 2);
      c.fillRect(0, h - 4, w, 2);
    });
    bandTex.wrapS = THREE.RepeatWrapping;
    bandTex.repeat.set(3, 1);
    const mattressMat = new THREE.MeshStandardMaterial({ map: bandTex, roughness: 0.95 });
    rounded(mattress.w - 0.01, mattress.h * 0.62, mattress.l - 0.01, 0.04, mattressMat, cx, frame.h + mattress.h * 0.31, cz);
    const fittedMat = new THREE.MeshStandardMaterial({ map: linen("#f1ece4", 512, 0.035), roughness: 0.92 });
    rounded(mattress.w, mattress.h * 0.42, mattress.l, 0.06, fittedMat, cx, top - mattress.h * 0.21, cz);

    const hbMat = new THREE.MeshStandardMaterial({
      roughness: 0.6,
      map: paintTexture(512, 256, (c, w, h) => {
        c.fillStyle = COLORS.maple;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 90; i++) {
          c.strokeStyle = `rgba(${rnd() > 0.5 ? "120,70,30" : "235,190,130"},${between(0.05, 0.18)})`;
          c.lineWidth = between(0.6, 2.2);
          const y = rnd() * h;
          c.beginPath();
          c.moveTo(0, y);
          c.bezierCurveTo(w * 0.3, y + between(-6, 6), w * 0.7, y + between(-6, 6), w, y + between(-4, 4));
          c.stroke();
        }
      }),
    });
    const hbBottom = 0.26;
    block(headboard.w, headboard.h - hbBottom, headboard.t, hbMat, cx + 0.03, (headboard.h + hbBottom) / 2, ROOM.back + headboard.t / 2 + 0.005);
    // brackets that bolt the headboard to the frame
    block(0.04, 0.14, 0.06, steel, x0 + 0.05, frame.h - 0.02, ROOM.back + 0.04);
    block(0.04, 0.14, 0.06, steel, x0 + frame.w - 0.05, frame.h - 0.02, ROOM.back + 0.04);

    // pillows: soft and full, lying against the headboard the way they settle on a made bed
    const pillowGeo = (w: number, d: number, t: number, corner = 0.03) => {
      const geo = new THREE.BoxGeometry(w, t, d, 32, 8, 22);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const nx = (2 * x) / w, nz = (2 * z) / d;
        // full in the middle, easing to a thin seam all round
        const fill = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(nx), 3))) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(nz), 3)));
        // the seams draw in slightly between the corners, which stay a touch fuller
        const draw = 1 - 0.035 * (1 - nz * nz) * Math.pow(Math.abs(nx), 6);
        const drawZ = 1 - 0.05 * (1 - nx * nx) * Math.pow(Math.abs(nz), 6);
        const ear = 1 + corner * Math.pow(Math.abs(nx * nz), 4);
        p.setXYZ(i, x * draw * ear, y * (0.08 + 0.92 * fill), z * drawZ * ear);
      }
      geo.computeVertexNormals();
      return geo;
    };
    // smooth cotton cases, with a few soft blurred creases
    const caseTex = linen("#f4efe7", 512, 0, (c, w, h) => {
      c.filter = "blur(8px)";
      for (let i = 0; i < 10; i++) {
        c.strokeStyle = rnd() > 0.5 ? "rgba(255,255,255,0.25)" : "rgba(130,110,90,0.12)";
        c.lineWidth = between(10, 22);
        c.lineCap = "round";
        const x = rnd() * w, y = rnd() * h;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + between(-120, 120), y + between(-60, 60));
        c.stroke();
      }
      c.filter = "none";
    });
    const caseMat = new THREE.MeshStandardMaterial({ map: caseTex, roughness: 0.9 });
    /** a pillow resting on the mattress, its back edge raised by `tilt` radians against what's behind it */
    const restPillow = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, z: number, d: number, t: number, tilt: number, yaw = 0, sink = 0.012) => {
      const pl = new THREE.Mesh(geo, m);
      // a positive tilt lifts the edge nearest the headboard; the front edge stays on the bed
      pl.rotation.set(tilt, yaw, 0, "YXZ");
      pl.position.set(0, t * 0.5 * Math.cos(tilt) + (d / 2) * Math.sin(tilt) - sink, 0);
      pl.castShadow = pl.receiveShadow = true;
      // held by a group at the spot where it meets the mattress, so a squish presses it into the bed
      const holder = new THREE.Group();
      holder.position.set(x, top, z);
      holder.add(pl);
      group.add(holder);
      pillows.push(holder);
      return pl;
    };
    // ---- a cosy pile of pillows: white sleeping pillows propped on the headboard, then red and
    // cream cushions in front of them ----
    // a deep red velvet, a shade darker than the throw so the two read apart
    const cushionRed = "#7f1820";
    const velvetTex = paintTexture(256, 256, (c, w, h) => {
      c.fillStyle = cushionRed;
      c.fillRect(0, 0, w, h);
      // brushed velvet pile: soft strokes of light and shade, no weave
      for (let i = 0; i < 500; i++) {
        c.strokeStyle = rnd() > 0.5 ? "rgba(255,190,180,0.05)" : "rgba(25,0,0,0.08)";
        c.lineWidth = between(2, 6);
        const x = rnd() * w, y = rnd() * h;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + between(10, 30), y + between(-10, 10), x + between(20, 60), y + between(-6, 6));
        c.stroke();
      }
    });
    const velvetMat = new THREE.MeshPhysicalMaterial({ map: velvetTex, roughness: 0.8, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color("#e3897d") });
    // a cream cable-knit cushion
    const cableTex = paintTexture(256, 256, (c, w, h) => {
      c.fillStyle = "#e9dfcd";
      c.fillRect(0, 0, w, h);
      // cables: twisted ropes running up the cushion, with seed stitch between
      for (const x0 of [w * 0.2, w * 0.5, w * 0.8]) {
        for (let y = -20; y < h + 20; y += 26) {
          for (const side of [-1, 1]) {
            const g = c.createLinearGradient(x0 - 14, y, x0 + 14, y + 22);
            g.addColorStop(0, side > 0 ? "rgba(255,255,255,0.35)" : "rgba(120,95,70,0.3)");
            g.addColorStop(1, side > 0 ? "rgba(120,95,70,0.25)" : "rgba(255,255,255,0.25)");
            c.fillStyle = g;
            c.beginPath();
            c.ellipse(x0 + side * 6, y + 13, 9, 15, side * 0.6, 0, Math.PI * 2);
            c.fill();
          }
        }
      }
      for (let i = 0; i < 900; i++) {
        c.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.18)" : "rgba(110,90,70,0.14)";
        c.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
    });
    const cableMat = new THREE.MeshStandardMaterial({ map: cableTex, roughness: 1 });
    // back row: two big sleeping pillows sitting up against the headboard, and a third laid in front
    restPillow(pillowGeo(0.66, 0.46, 0.24), caseMat, cx - 0.33, z0 + 0.2, 0.46, 0.24, 0.62, 0.04, 0.025);
    restPillow(pillowGeo(0.66, 0.46, 0.24), caseMat, cx + 0.33, z0 + 0.21, 0.46, 0.24, 0.66, -0.05, 0.025);
    restPillow(pillowGeo(0.62, 0.42, 0.18), caseMat, cx + 0.3, z0 + 0.37, 0.42, 0.18, 0.5, -0.1, 0.02);
    // front row: a cream cable-knit lumbar and two red velvet cushions, each set a little askew
    restPillow(pillowGeo(0.5, 0.34, 0.15, 0.05), cableMat, cx - 0.3, z0 + 0.44, 0.34, 0.15, 0.85, 0.12, 0.03);
    restPillow(pillowGeo(0.42, 0.42, 0.15, 0.07), velvetMat, cx + 0.02, z0 + 0.43, 0.42, 0.15, 0.95, 0.06, 0.03);
    restPillow(pillowGeo(0.4, 0.4, 0.14, 0.07), velvetMat, cx + 0.38, z0 + 0.53, 0.4, 0.14, 0.9, -0.18, 0.03);

    // ---- the duvet and the throw: cloth laid on the bed that rolls over the open side and the
    // foot and falls toward the floor, and tucks down against the wall ----
    const mL = cx - mattress.w / 2;
    const mR = cx + mattress.w / 2;
    const foot = cz + mattress.l / 2;
    /** where a point of a flat sheet lying `lift` above the mattress ends up once it drapes */
    const settle = (x: number, z: number, lift: number, roll: number, floor: number): [number, number, number] => {
      let y = top + lift;
      const fall = (over: number) => {
        const a = Math.min(over / (roll * 1.6), 1) * (Math.PI / 2);
        return { out: Math.sin(a) * roll * 0.8, down: (1 - Math.cos(a)) * roll + Math.max(0, over - roll * 1.6) };
      };
      if (x < mL) {
        // pushed down the gap between the mattress and the wall
        y -= (mL - x) * 1.5;
        x = mL - 0.008;
      } else if (x > mR) {
        const f = fall(x - mR);
        x = mR + lift * 0.5 + f.out;
        y -= f.down;
      }
      if (z > foot) {
        const f = fall(z - foot);
        z = foot + lift * 0.5 + f.out;
        y = Math.min(y, top + lift) - f.down;
      }
      return [x, Math.max(floor, y), z];
    };
    /** a sheet of cloth `w` × `l`, centred at (px, pz) and turned by `angle`, `lift` above the sheet */
    const layCloth = (w: number, l: number, px: number, pz: number, angle: number, lift: number, rumple: (x: number, z: number) => number, roll: number, floor: number) => {
      const geo = new THREE.PlaneGeometry(w, l, Math.round(w * 90), Math.round(l * 90));
      geo.rotateX(-Math.PI / 2);
      const p = geo.attributes.position;
      const ca = Math.cos(angle), sa = Math.sin(angle);
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i), b = p.getZ(i);
        const fx = px + a * ca - b * sa, fz = pz + a * sa + b * ca;
        const [x, y, z] = settle(fx, fz, lift, roll, floor);
        // rumples lift the cloth where it lies flat and push it out where it hangs, blending smoothly
        // between the two over the roll of the edge
        const k = Math.min(1, Math.max(0, (top + lift - y) / 0.08));
        const r = rumple(fx, fz);
        const outX = x > mR ? 1 : 0, outZ = z > foot ? 1 : 0;
        p.setXYZ(i, x + r * 0.5 * k * outX, y + r * (1 - k), z + r * 0.5 * k * outZ);
      }
      geo.computeVertexNormals();
      return geo;
    };
    const cloth = (geo: THREE.BufferGeometry, m: THREE.Material) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    // the duvet: big and soft, slept-in rumpled, falling nearly to the floor
    const duvetTex = linen(COLORS.sheet, 1024, 0, (c, w, h) => {
      // soft creases: long, blurred shadows and highlights
      c.filter = "blur(10px)";
      for (let i = 0; i < 34; i++) {
        const lit = rnd() > 0.45;
        c.strokeStyle = lit ? "rgba(255,255,255,0.22)" : "rgba(120,95,70,0.16)";
        c.lineWidth = between(14, 30);
        c.lineCap = "round";
        const x = rnd() * w, y = rnd() * h, len = between(60, 220), a = between(-0.9, 0.9);
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + between(-20, 20), y + Math.sin(a) * len * 0.5 + between(-20, 20), x + Math.cos(a) * len, y + Math.sin(a) * len);
        c.stroke();
      }
      c.filter = "none";
    });
    const duvetMat = new THREE.MeshStandardMaterial({ map: duvetTex, roughness: 0.96, side: THREE.DoubleSide });
    const rumple = (x: number, z: number) =>
      0.03 * Math.sin(x * 4.6 + z * 2.1 + 0.7) * Math.cos(z * 3.3 - x * 1.2) +
      0.014 * Math.sin(x * 10.3 - z * 7.1) +
      0.006 * Math.sin(x * 21 + z * 15) +
      0.016 * Math.max(0, Math.sin(z * 4.1 + x * 0.8)) ** 3;
    const duvetHang = top - 0.1; // falls to about 10 cm off the floor
    const dStart = z0 + 0.42;
    cloth(layCloth(mattress.w + duvetHang + 0.06, foot + duvetHang - dStart, cx + duvetHang / 2 - 0.03, (dStart + foot + duvetHang) / 2, 0, 0.075, rumple, 0.13, 0.1), duvetMat);

    // the red chunky-knit throw, tossed on the diagonal across the foot and over the open side
    const knitTex = paintTexture(512, 512, (c, w, h) => {
      c.fillStyle = COLORS.blanket;
      c.fillRect(0, 0, w, h);
      // chunky stitches: columns of plump loops, each a pair of leaning lobes, with dark gaps
      // between the columns
      const sw = 32, sh = 26;
      c.fillStyle = "rgba(40,0,5,0.16)";
      for (let x = 0; x < w; x += sw) c.fillRect(x - 2, 0, 4, h);
      for (let x = sw / 2; x < w + sw; x += sw)
        for (let y = 0; y < h + sh; y += sh)
          for (const side of [-1, 1]) {
            const g = c.createRadialGradient(x + side * 6, y - 4, 1, x + side * 6, y, sh * 0.6);
            g.addColorStop(0, "rgba(255,195,180,0.16)");
            g.addColorStop(0.7, "rgba(160,60,60,0.04)");
            g.addColorStop(1, "rgba(40,0,5,0.14)");
            c.fillStyle = g;
            c.beginPath();
            c.ellipse(x + side * sw * 0.2, y, sw * 0.22, sh * 0.5, -side * 0.5, 0, Math.PI * 2);
            c.fill();
          }
    });
    knitTex.wrapS = knitTex.wrapT = THREE.RepeatWrapping;
    knitTex.repeat.set(4.5, 4.5);
    const knit = new THREE.MeshStandardMaterial({ map: knitTex, roughness: 1, side: THREE.DoubleSide });
    const throwRumple = (x: number, z: number) =>
      0.03 * Math.max(0, Math.sin(x * 5.5 + z * 2.4 + 1.1)) ** 2 + 0.016 * Math.sin(x * 9 - z * 6) * Math.cos(z * 7 + x * 3) + 0.006 * Math.sin(x * 31 + z * 23) + 0.012;
    const tw = 0.95, tl = 1.25, tAngle = 0.5;
    const tx = cx + 0.08, tz = foot - 0.3;
    const knitGeo = layCloth(tw, tl, tx, tz, tAngle, 0.115, (x, z) => throwRumple(x, z) + rumple(x, z) * 0.8, 0.12, 0.08);
    cloth(knitGeo, knit);
    // a fringe along its two short ends: little tassels hanging from the edge
    {
      const p = knitGeo.attributes.position;
      const cols = Math.round(tw * 90) + 1, rows = Math.round(tl * 90) + 1;
      const tassel = new THREE.BoxGeometry(0.005, 0.065, 0.005);
      tassel.translate(0, -0.035, 0);
      const spots: THREE.Vector3[] = [];
      for (const row of [0, rows - 1]) for (let col = 0; col < cols; col += 2) spots.push(new THREE.Vector3(p.getX(row * cols + col), p.getY(row * cols + col), p.getZ(row * cols + col)));
      const fringe = new THREE.InstancedMesh(tassel, new THREE.MeshStandardMaterial({ color: "#7e161c", roughness: 1 }), spots.length);
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      spots.forEach((v, k) => {
        // hang straight down, each swinging a little differently
        q.setFromEuler(new THREE.Euler(between(-0.25, 0.25), 0, between(-0.25, 0.25)));
        m.compose(v, q, new THREE.Vector3(1, between(0.8, 1.2), 1));
        fringe.setMatrixAt(k, m);
      });
      fringe.castShadow = true;
      group.add(fringe);
    }
  }

  // ---------- dresser, perfume shelf and clutter ----------
  {
    const { pos, w, d, unitH } = LAYOUT.dresser;
    const [x, , z] = pos;
    const body = std(COLORS.dresser, 0.62);
    const front = std("#d8b283", 0.6);
    const pull = std(COLORS.pull, 0.8);
    // the lower unit is closed. Edges are eased (rounded a few mm) like real laminate furniture,
    // so the dresser reads soft up close instead of razor-cut.
    rounded(w, unitH - 0.004, d, 0.005, body, x, unitH / 2, z);
    rounded(w - 0.03, unitH - 0.04, 0.012, 0.004, front, x, unitH / 2, z + d / 2 + 0.002);
    rounded(0.11, 0.022, 0.008, 0.0035, pull, x, unitH - 0.075, z + d / 2 + 0.009, group, false);
    // the upper unit is a hollow carcass with a drawer that slides out, the resume lying in it
    {
      const y0 = unitH;
      const t = 0.015;
      rounded(w + 0.004, t, d + 0.004, 0.006, body, x, y0 + unitH - 0.004 - t / 2, z); // top, a hair proud of the sides
      block(w, t, d, body, x, y0 + t / 2, z); // bottom
      rounded(t, unitH - 0.004, d, 0.005, body, x - w / 2 + t / 2, y0 + unitH / 2, z); // sides
      rounded(t, unitH - 0.004, d, 0.005, body, x + w / 2 - t / 2, y0 + unitH / 2, z);
      block(w, unitH - 0.004, t, body, x, y0 + unitH / 2, z - d / 2 + t / 2); // back
      const dg = new THREE.Group();
      dg.position.set(x, y0, z);
      group.add(dg);
      const dw = w - 0.05;
      const dd = d - 0.05;
      const floorY = unitH * 0.68; // a shallow tray, so the page shows from above
      const dh = unitH - 0.05 - floorY;
      const inner = std("#c99d6c", 0.7);
      const parts: THREE.Object3D[] = [
        rounded(w - 0.03, unitH - 0.04, 0.012, 0.004, front, 0, unitH / 2, d / 2 + 0.002, dg),
        rounded(0.11, 0.022, 0.008, 0.0035, pull, 0, unitH - 0.075, d / 2 + 0.009, dg, false),
        block(dw, 0.01, dd, inner, 0, floorY, 0.0, dg),
        block(0.01, dh, dd, inner, -dw / 2, floorY + dh / 2, 0, dg),
        block(0.01, dh, dd, inner, dw / 2, floorY + dh / 2, 0, dg),
        block(dw, dh, 0.01, inner, 0, floorY + dh / 2, -dd / 2, dg),
      ];
      // the resume: a printed page, slightly askew
      const sheet = paintTexture(340, 440, (c, cw, ch) => {
        c.fillStyle = "#f7f5f0";
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = "#1c1c1f";
        c.font = "700 26px Georgia, serif";
        c.fillText(profile.name, 28, 50);
        c.fillStyle = "#b3262d";
        c.fillRect(28, 62, 120, 3);
        c.fillStyle = "#555";
        c.font = "12px system-ui, sans-serif";
        c.fillText(profile.email, 28, 84);
        c.fillStyle = "#1c1c1f";
        c.font = "700 14px system-ui, sans-serif";
        for (const [i, head] of ["EDUCATION", "EXPERIENCE", "LEADERSHIP", "SKILLS"].entries()) {
          const y = 118 + i * 82;
          c.fillStyle = "#1c1c1f";
          c.fillText(head, 28, y);
          c.fillStyle = "#9a9aa0";
          for (let l = 0; l < 3; l++) c.fillRect(28, y + 14 + l * 15, 200 + ((i * 37 + l * 53) % 80), 5);
        }
      });
      const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.216, 0.279), new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.9 }));
      paper.rotation.set(-Math.PI / 2, 0, 0.08);
      paper.position.set(0, floorY + 0.006, dd / 2 - 0.15);
      paper.receiveShadow = true;
      dg.add(paper);
      const closedZ = z;
      drawer = {
        parts,
        paper,
        setOpen: (k) => {
          dg.position.z = closedZ + k * (dd - 0.08);
        },
      };
    }
    const top = unitH * 2;

    const pf = LAYOUT.perfume.pos;
    bottles = decor.perfumeShelf(group, new THREE.Vector3(pf[0], top, pf[2]));

    // the pillar candle: a soft ivory block with a melted pool in its top, a wick and a flame that
    // flickers, and a little warm light of its own. Click it to blow it out or light it again.
    const cd = LAYOUT.candle.pos;
    const cg = anchor(cd[0], top, cd[2]);
    // the wax glows faintly from within while it burns
    const wax = new THREE.MeshStandardMaterial({ color: "#f1e7d2", roughness: 0.7, emissive: "#ff9a4a", emissiveIntensity: 0 });
    const candleBody = place(new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.1, 0.075, 6, 0.014), wax), 0, 0.05, 0, cg);
    const pool = place(new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.024, 0.006, 40), new THREE.MeshStandardMaterial({ color: "#e9dcc2", roughness: 0.35, emissive: "#ffb066", emissiveIntensity: 0 })), 0, 0.0975, 0, cg, false);
    const wick = place(new THREE.Mesh(new THREE.CylinderGeometry(0.0011, 0.0013, 0.012, 8), std("#1c1712", 0.9)), 0, 0.104, 0, cg, false);
    wick.rotation.z = 0.12;
    // the flame: a bright teardrop core inside a softer orange envelope, and a halo sprite
    const flame = new THREE.Group();
    flame.position.set(0.0006, 0.11, 0);
    cg.add(flame);
    const tear = new THREE.LatheGeometry(
      Array.from({ length: 14 }, (_, i) => {
        const t = i / 13; // 0 at the base, 1 at the tip
        return new THREE.Vector2(Math.sin(Math.PI * Math.pow(t, 0.7)) * (1 - t * 0.55) * 0.5, t);
      }),
      20,
    );
    const outerMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff8a2a").multiplyScalar(1.4), transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff3d6").multiplyScalar(1.6), transparent: true, depthWrite: false, toneMapped: false });
    const outer = new THREE.Mesh(tear, outerMat);
    outer.scale.set(0.013, 0.026, 0.013);
    outer.position.y = -0.003;
    const core = new THREE.Mesh(tear, coreMat);
    core.scale.set(0.007, 0.016, 0.007);
    const blue = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 10, 8), new THREE.MeshBasicMaterial({ color: "#5b8cff", transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }));
    blue.position.y = -0.001;
    const haloTex = paintTexture(64, 64, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, "rgba(255,190,110,0.9)");
      g.addColorStop(0.35, "rgba(255,140,60,0.28)");
      g.addColorStop(1, "rgba(255,120,40,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    halo.scale.setScalar(0.12);
    halo.position.y = 0.008;
    flame.add(outer, core, blue, halo);
    for (const m of [outer, core, blue]) m.renderOrder = 2;
    // a small warm light, always in the scene (so toggling never recompiles shaders), dimmed to 0 when out
    const light = new THREE.PointLight("#ff9a45", 0, 1.6, 2);
    light.position.set(0, 0.14, 0);
    cg.add(light);
    candle = {
      parts: [candleBody, pool, wick],
      setLit: (k, flicker, time) => {
        flame.visible = k > 0.02;
        // the flame grows from the wick as it catches and shrinks as it goes out, and sways a little
        const f = k * (0.92 + 0.08 * flicker);
        flame.scale.set(Math.max(f, 0.001), Math.max(k * (0.9 + 0.18 * (flicker - 1) + 0.1), 0.001), Math.max(f, 0.001));
        flame.rotation.z = Math.sin(time * 2.3) * 0.05 + Math.sin(time * 7.1) * 0.02;
        flame.rotation.x = Math.sin(time * 1.7 + 1) * 0.04;
        halo.material.opacity = k * (0.55 + 0.25 * flicker);
        light.intensity = 0.35 * k * flicker;
        wax.emissiveIntensity = 0.1 * k * flicker;
        (pool.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.45 * k * flicker;
      },
    };
    const { strap } = decor.clutter(group, new THREE.Vector3(x + 0.02, top, -1.3));
    spots.push({ id: "leadership", root: strap });
  }

  // ---------- floor lamp ----------
  let lamp: FurnitureHandle["lamp"];
  {
    const { pos, height, shadeY, shadeR, shadeH, shadeOffset } = LAYOUT.floorLamp;
    const [x, , z] = pos;
    const parts: THREE.Object3D[] = [cyl(0.14, 0.15, 0.025, black, x, 0.0125, z, group, 40), cyl(0.011, 0.011, height, black, x, height / 2, z, group, 12)];
    const sx = x + shadeOffset[0];
    const sz = z + shadeOffset[1];
    parts.push(tube([new THREE.Vector3(x, height - 0.02, z), new THREE.Vector3(x - 0.02, height + 0.05, z + 0.02), new THREE.Vector3(sx, height + 0.04, sz), new THREE.Vector3(sx, shadeY + shadeH / 2, sz)], 0.008, black));
    const linen = paintTexture(512, 256, (c, w, h) => {
      c.fillStyle = COLORS.shade;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) {
        c.strokeStyle = `rgba(150,130,100,${between(0.04, 0.14)})`;
        c.lineWidth = 1;
        const y = rnd() * h;
        const x0 = rnd() * w;
        c.beginPath();
        c.moveTo(x0, y);
        c.lineTo(x0 + between(10, 60), y + between(-1, 1));
        c.stroke();
      }
    });
    const shadeMat = new THREE.MeshStandardMaterial({ map: linen, emissive: "#ffcf96", emissiveMap: linen, emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 0.9 });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(shadeR, shadeR, shadeH, 48, 1, true), shadeMat);
    place(shade, sx, shadeY, sz, group, false);
    parts.push(shade);
    const rimMat = std("#9a958c", 0.6);
    for (const dy of [-shadeH / 2, shadeH / 2]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(shadeR, 0.004, 6, 48), rimMat);
      rim.rotation.x = Math.PI / 2;
      place(rim, sx, shadeY + dy, sz, group, false);
    }
    // the bright diffuser seen from below
    const discMat = glow("#ffe3bd", 1.6);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(shadeR * 0.96, 40), discMat);
    disc.rotation.x = Math.PI / 2;
    place(disc, sx, shadeY - shadeH / 2 + 0.01, sz, group, false);
    const bulbMat = glow("#fff1d8", 3);
    const bulb = ball(0.03, bulbMat, sx, shadeY, sz, group);
    bulb.castShadow = false;
    parts.push(disc, bulb);
    // glow colours when off; when on they take the bulb's colour, paled toward white the way a lit shade looks
    const DISC_OFF = new THREE.Color("#8a8276").multiplyScalar(0.5);
    const BULB_OFF = new THREE.Color(0.16, 0.13, 0.1);
    const SHADE_OFF = new THREE.Color("#8d8578");
    const SHADE_ON = new THREE.Color("#ffffff");
    const white = new THREE.Color("#ffffff");
    const discOn = new THREE.Color();
    const bulbOn = new THREE.Color();
    lamp = {
      bulb: new THREE.Vector3(sx, shadeY, sz),
      parts,
      setGlow: (k, color) => {
        const c = Math.min(1, Math.max(0, k));
        shadeMat.emissive.copy(color).lerp(white, 0.25);
        shadeMat.emissiveIntensity = 0.9 * k;
        shadeMat.color.copy(SHADE_OFF).lerp(SHADE_ON, c);
        discOn.copy(color).lerp(white, 0.35).multiplyScalar(1.6 * Math.max(1, k));
        bulbOn.copy(color).lerp(white, 0.55).multiplyScalar(3);
        discMat.color.copy(DISC_OFF).lerp(discOn, c);
        bulbMat.color.copy(BULB_OFF).lerp(bulbOn, c);
      },
    };
  }

  // ---------- desk ----------
  const deskTop = LAYOUT.desk.h;
  {
    const { pos, l, d, h } = LAYOUT.desk;
    const [x, , z] = pos;
    const oak = new THREE.MeshStandardMaterial({
      roughness: 0.55,
      map: paintTexture(512, 1024, (c, w, hh) => {
        c.fillStyle = COLORS.deskTop;
        c.fillRect(0, 0, w, hh);
        for (let i = 0; i < 160; i++) {
          c.strokeStyle = `rgba(${rnd() > 0.5 ? "110,80,50" : "225,200,165"},${between(0.05, 0.15)})`;
          c.lineWidth = between(0.8, 2.5);
          const xx = rnd() * w;
          c.beginPath();
          c.moveTo(xx, 0);
          c.bezierCurveTo(xx + between(-8, 8), hh * 0.3, xx + between(-8, 8), hh * 0.7, xx + between(-6, 6), hh);
          c.stroke();
        }
      }),
    });
    block(d, 0.03, l, oak, x, h - 0.015, z);
    const legH = h - 0.03;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) block(0.04, legH, 0.04, steel, x + dx * (d / 2 - 0.025), legH / 2, z + dz * (l / 2 - 0.025));
    block(0.03, 0.05, l - 0.05, steel, x - d / 2 + 0.025, h - 0.055, z);
    block(0.03, 0.05, l - 0.05, steel, x + d / 2 - 0.025, h - 0.055, z);
    block(d - 0.05, 0.05, 0.03, steel, x, h - 0.055, z - l / 2 + 0.025);
    block(d - 0.05, 0.05, 0.03, steel, x, h - 0.055, z + l / 2 - 0.025);
    // the low rail between the side frames
    block(0.03, 0.03, l - 0.05, steel, x + d / 2 - 0.025, 0.16, z);
    block(d - 0.05, 0.03, 0.03, steel, x, 0.16, z - l / 2 + 0.025);
    block(d - 0.05, 0.03, 0.03, steel, x, 0.16, z + l / 2 - 0.025);

    // desk mat
    block(0.36, 0.003, 0.82, std("#1a1a1c", 0.9), x - 0.1, h + 0.0015, z, group, false);
  }

  // ---------- curved monitor, facing the chair ----------
  {
    const { pos, w, h } = LAYOUT.monitor;
    const g = anchor(pos[0], deskTop, pos[2]);
    monitor = g;
    const chair = LAYOUT.chair.pos;
    g.lookAt(chair[0], deskTop, chair[2] + 0.15);
    const R = 1.0;
    const bend = (geo: THREE.PlaneGeometry, dz: number) => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i) / R;
        p.setXYZ(i, R * Math.sin(a), p.getY(i), R * (1 - Math.cos(a)) + dz);
      }
      geo.computeVertexNormals();
      return geo;
    };
    const screenY = 0.36;
    const ps5 = paintTexture(1024, 600, (c, cw, ch) => {
      const g2 = c.createLinearGradient(0, 0, cw * 0.4, ch);
      g2.addColorStop(0, "#2a6fd0");
      g2.addColorStop(0.6, "#154a9e");
      g2.addColorStop(1, "#0a2254");
      c.fillStyle = g2;
      c.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 180; i++) {
        c.fillStyle = `rgba(200,230,255,${between(0.05, 0.4)})`;
        c.beginPath();
        c.arc(rnd() * cw, ch * 0.5 + between(0, ch * 0.5), between(1, 5), 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#ffffff";
      c.textAlign = "center";
      c.font = "600 40px system-ui, sans-serif";
      c.fillText("Welcome Back to PlayStation", cw / 2, 120);
      c.font = "24px system-ui, sans-serif";
      c.fillStyle = "rgba(255,255,255,0.8)";
      c.fillText("Who's using this controller?", cw / 2, 162);
      // user tiles: an "add user" ring and two plain avatars (not copied from the photo)
      const tile = (x: number, r: number, fill: string) => {
        c.fillStyle = fill;
        c.beginPath();
        c.arc(x, 300, r, 0, Math.PI * 2);
        c.fill();
      };
      tile(cw / 2 - 200, 52, "rgba(255,255,255,0.18)");
      c.fillStyle = "#fff";
      c.font = "300 60px system-ui, sans-serif";
      c.fillText("+", cw / 2 - 200, 320);
      tile(cw / 2, 78, "#e8eef8");
      tile(cw / 2, 70, "#5b6f8c");
      tile(cw / 2 + 200, 52, "#c43b3b");
      c.fillStyle = "rgba(255,255,255,0.85)";
      c.font = "20px system-ui, sans-serif";
      c.fillText("Add User", cw / 2 - 200, 390);
      c.beginPath();
      c.arc(cw / 2, ch - 60, 14, 0, Math.PI * 2);
      c.strokeStyle = "rgba(255,255,255,0.7)";
      c.lineWidth = 2;
      c.stroke();
    });
    // signed in: the PS5 home screen with his own games in the row (the console overlay shows the same)
    const home = paintTexture(1024, 600, (c, cw, ch) => {
      const g2 = c.createLinearGradient(0, 0, 0, ch);
      g2.addColorStop(0, "#0c1a3a");
      g2.addColorStop(1, "#040a1c");
      c.fillStyle = g2;
      c.fillRect(0, 0, cw, ch);
      // the hero art behind the selected tile
      const art = c.createLinearGradient(0, 230, 0, ch);
      art.addColorStop(0, "#c2512a");
      art.addColorStop(0.5, "#5a1f3a");
      art.addColorStop(1, "#0a0d1e");
      c.fillStyle = art;
      c.fillRect(0, 230, cw, ch - 230);
      c.fillStyle = "#0b0d16";
      let x = 0;
      while (x < cw) {
        const bw = 30 + Math.random() * 70;
        const bh = 60 + Math.random() * 180;
        c.fillRect(x, ch - bh, bw, bh);
        x += bw + 4;
      }
      // top bar: Games / Media, and the time
      c.fillStyle = "#fff";
      c.font = "600 26px system-ui, sans-serif";
      c.fillText("Games", 60, 56);
      c.fillStyle = "rgba(255,255,255,0.6)";
      c.fillText("Media", 170, 56);
      c.textAlign = "right";
      c.fillText("3:46", cw - 60, 56);
      c.textAlign = "left";
      // the tile row, the first one selected and larger
      const tiles = ["#d4202c", "#1f9d55", "#ce1141", "#a1a1a4", "#2f6fd6", "#e2a33a"];
      tiles.forEach((col, i) => {
        const size = i === 0 ? 120 : 92;
        const tx = 60 + (i === 0 ? 0 : 140 + (i - 1) * 104);
        const ty = i === 0 ? 92 : 106;
        c.fillStyle = col;
        c.beginPath();
        c.roundRect(tx, ty, size, size, 14);
        c.fill();
        if (i === 0) {
          c.strokeStyle = "#fff";
          c.lineWidth = 4;
          c.stroke();
        }
      });
      c.fillStyle = "#fff";
      c.font = "700 44px system-ui, sans-serif";
      c.fillText("Pong", 60, 300);
      c.fillStyle = "rgba(255,255,255,0.9)";
      c.beginPath();
      c.roundRect(60, 330, 150, 52, 26);
      c.fill();
      c.fillStyle = "#111";
      c.font = "600 24px system-ui, sans-serif";
      c.fillText("Play", 108, 364);
    });
    const screenMat = new THREE.MeshBasicMaterial({ map: ps5, toneMapped: false });
    const screen = new THREE.Mesh(bend(new THREE.PlaneGeometry(w, h, 32, 1), 0), screenMat);
    const homeMat = new THREE.MeshBasicMaterial({ map: home, toneMapped: false, transparent: true, opacity: 0, depthWrite: false });
    const homeScreen = new THREE.Mesh(bend(new THREE.PlaneGeometry(w, h, 32, 1), 0.0006), homeMat);
    homeScreen.position.y = screenY;
    g.add(homeScreen);
    // a third layer, in front of both, for a project's screenshot while Projects is open
    const projMat = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0, depthWrite: false });
    const projScreen = new THREE.Mesh(bend(new THREE.PlaneGeometry(w, h, 32, 1), 0.0012), projMat);
    projScreen.position.y = screenY;
    projScreen.visible = false;
    g.add(projScreen);
    setMonitorImage = (tex, k) => {
      if (projMat.map !== tex) {
        projMat.map = tex;
        projMat.needsUpdate = true;
      }
      projMat.opacity = k;
      projScreen.visible = !!tex && k > 0.001;
    };
    const BAR_IDLE = new THREE.Color("#3a6bff").multiplyScalar(1.8);
    const BAR_ON = new THREE.Color("#ffffff").multiplyScalar(1.6);
    const applyBars = () => {
      for (const m of psBars) m.color.copy(BAR_IDLE).multiplyScalar(psBreath).lerp(BAR_ON, consoleK);
    };
    setConsole = (k) => {
      consoleK = k;
      homeMat.opacity = k;
      homeScreen.visible = k > 0.001;
      applyBars();
    };
    setPsBreath = (b) => {
      psBreath = b;
      applyBars();
    };
    screen.position.y = screenY;
    g.add(screen);
    const shell = new THREE.Mesh(bend(new THREE.PlaneGeometry(w + 0.02, h + 0.02, 32, 1), -0.004), new THREE.MeshStandardMaterial({ color: "#141416", roughness: 0.5, side: THREE.DoubleSide }));
    shell.position.y = screenY;
    shell.castShadow = true;
    g.add(shell);
    rounded(0.3, 0.2, 0.05, 0.02, std("#141416", 0.5), 0, screenY, -0.03, g);
    // white V stand with a neck
    const standMat = std("#e8e8ea", 0.35, 0.3);
    block(0.04, 0.3, 0.02, standMat, 0, 0.17, -0.07, g).rotation.x = -0.12;
    for (const s of [-1, 1]) {
      const leg = block(0.03, 0.012, 0.3, standMat, s * 0.1, 0.006, 0.02, g);
      leg.rotation.y = s * 0.55;
    }
    // blue LED under the stand
    const led = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color("#2a44ff").multiplyScalar(1.4), transparent: true, opacity: 0.55, toneMapped: false }));
    led.rotation.x = -Math.PI / 2;
    led.position.set(0, 0.002, 0.0);
    g.add(led);

    g.updateMatrixWorld(true);
    const center = new THREE.Vector3(0, screenY, 0.03).applyMatrix4(g.matrixWorld);
    const normal = new THREE.Vector3(0, 0, 1).transformDirection(g.matrixWorld);
    screens.push({ center, normal, w, h, color: "#4a8ef0", strength: 5 });
  }

  // ---------- laptop on its stand ----------
  {
    const [x, , z] = LAYOUT.laptop.pos;
    const g = anchor(x, deskTop, z, -Math.PI / 2 + 0.15);
    const alu = std("#c9cacc", 0.35, 0.7);
    // stand: two raked rails
    for (const s of [-1, 1]) block(0.02, 0.012, 0.26, alu, s * 0.13, 0.05, 0, g).rotation.x = 0.28;
    const tilt = new THREE.Group();
    tilt.position.set(0, 0.06, 0);
    tilt.rotation.x = 0.28;
    g.add(tilt);
    const keysTex = paintTexture(512, 256, (c, w, h) => {
      c.fillStyle = "#b9babd";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#1c1c1e";
      for (let r = 0; r < 6; r++) for (let k = 0; k < 14; k++) c.fillRect(40 + k * 31, 20 + r * 24, 26, 19);
      c.fillStyle = "#a8a9ad";
      c.fillRect(170, 175, 170, 70);
    });
    const deck = rounded(0.33, 0.012, 0.23, 0.006, new THREE.MeshStandardMaterial({ map: keysTex, roughness: 0.4, metalness: 0.4 }), 0, 0, 0, tilt);
    deck.rotation.y = Math.PI;
    const hinge = new THREE.Group();
    // the lid and its screen open Projects
    spots.push({ id: "projects", root: hinge });
    hinge.position.set(0, 0.006, -0.115);
    hinge.rotation.x = -0.35;
    tilt.add(hinge);
    rounded(0.33, 0.22, 0.008, 0.006, alu, 0, 0.11, -0.004, hinge);
    const page = paintTexture(512, 340, (c, w, h) => {
      c.fillStyle = "#1b1c20";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#2a2c33";
      c.fillRect(0, 0, w, 30);
      c.fillStyle = "#3a3d46";
      c.fillRect(60, 8, w - 120, 14);
      c.fillStyle = "rgba(230,230,235,0.75)";
      c.fillRect(150, 110, 220, 10);
      for (let i = 0; i < 6; i++) c.fillRect(150, 140 + i * 16, between(120, 220), 5);
    });
    const lcdMat = new THREE.MeshBasicMaterial({ map: page, toneMapped: false });
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), lcdMat);
    lcd.position.set(0, 0.112, 0.001);
    hinge.add(lcd);
    // the painted page stands in until the screenshot of what's open on it arrives
    new THREE.TextureLoader().load(laptopScreen, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      // fill the screen's shape, trimming the sides of the wider screenshot evenly
      const img = tex.image as { width: number; height: number };
      const fit = Math.min(1, 0.3 / 0.19 / (img.width / img.height));
      tex.repeat.set(fit, 1);
      tex.offset.set((1 - fit) / 2, 0);
      lcdMat.map = tex;
      // a lit screen in a dim room, not a lightbox
      lcdMat.color.setScalar(0.85);
      lcdMat.needsUpdate = true;
      page.dispose();
    });
    // now and then a notification slides in at the top right of the laptop screen
    const pingTex = paintTexture(256, 72, (c, w, h) => {
      c.fillStyle = "rgba(48,50,58,0.96)";
      c.beginPath();
      c.roundRect(2, 2, w - 4, h - 4, 14);
      c.fill();
      c.fillStyle = "#3ac06a";
      c.beginPath();
      c.roundRect(14, 16, 40, 40, 9);
      c.fill();
      c.fillStyle = "#ffffff";
      c.font = "600 20px system-ui, sans-serif";
      c.fillText("Messages", 66, 32);
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.font = "17px system-ui, sans-serif";
      c.fillText("you up? lol", 66, 54);
    });
    const pingMat = new THREE.MeshBasicMaterial({ map: pingTex, toneMapped: false, transparent: true, opacity: 0 });
    const ping = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.028), pingMat);
    ping.visible = false;
    hinge.add(ping);
    setLaptopPing = (k) => {
      ping.visible = k > 0.01;
      pingMat.opacity = k;
      // slides in from the right edge as it appears
      ping.position.set(0.09 + (1 - k) * 0.03, 0.18, 0.0015);
    };
    g.updateMatrixWorld(true);
    screens.push({
      center: new THREE.Vector3(0, 0.112, 0.02).applyMatrix4(hinge.matrixWorld),
      normal: new THREE.Vector3(0, 0, 1).transformDirection(hinge.matrixWorld),
      w: 0.3,
      h: 0.19,
      color: "#cfe0ff",
      strength: 1.5,
    });
  }

  // ---------- desk props ----------
  let sunset!: FurnitureHandle["sunset"];
  let deskLamp!: FurnitureHandle["deskLamp"];
  {
    const facing = -Math.PI / 2;
    // keyboard: an off-white 75% board, white alphas, dusty-blue modifiers and a volume knob
    const kb = LAYOUT.keyboard.pos;
    const kg = anchor(kb[0], deskTop, kb[2], facing);
    keyboard = kg;
    const caps = paintTexture(512, 192, (c, w, h) => {
      c.fillStyle = "#e7e5df";
      c.fillRect(0, 0, w, h);
      const size = 27;
      for (let r = 0; r < 6; r++)
        for (let k = 0; k < 15; k++) {
          if (r === 0 && k > 12) continue;
          const mod = k === 0 || k >= 13 || r === 5 || r === 0;
          c.fillStyle = mod ? "#8c9cb8" : "#f1f1ee";
          c.fillRect(12 + k * (size + 3), 10 + r * (size + 2.5), size, size);
          c.fillStyle = "rgba(0,0,0,0.12)";
          c.fillRect(12 + k * (size + 3), 10 + r * (size + 2.5) + size - 3, size, 3);
        }
      c.fillStyle = "#f1f1ee";
      c.fillRect(12 + 4 * 30, 10 + 5 * 29.5, 6 * 30 - 3, size);
    });
    const kbCase = std("#e7e5df", 0.5);
    const kbMats = [kbCase, kbCase, new THREE.MeshStandardMaterial({ map: caps, roughness: 0.6 }), kbCase, kbCase, kbCase];
    const kbMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.13), kbMats);
    place(kbMesh, 0, 0.018, 0, kg);
    kbMesh.rotation.x = 0.05;
    cyl(0.009, 0.009, 0.012, std("#9aa3b2", 0.35, 0.6), 0.155, 0.041, -0.048, kg, 20);

    // the phone, face up: a message waiting on the lock screen invites a question
    {
      const pp = LAYOUT.phone.pos;
      const pg = anchor(pp[0], deskTop, pp[2], facing + 0.35);
      phone = pg;
      rounded(0.074, 0.008, 0.152, 0.009, std("#1b1c20", 0.35, 0.5), 0, 0.004, 0, pg);
      const lock = paintTexture(256, 520, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#2a2140");
        g.addColorStop(1, "#0d0e14");
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.fillStyle = "rgba(255,255,255,0.92)";
        c.textAlign = "center";
        c.font = "300 78px system-ui, sans-serif";
        c.fillText("9:41", w / 2, 150);
        // the waiting message
        c.fillStyle = "rgba(255,255,255,0.14)";
        c.beginPath();
        c.roundRect(18, 230, w - 36, 104, 20);
        c.fill();
        c.fillStyle = "#fcd99a";
        c.beginPath();
        c.arc(52, 266, 18, 0, Math.PI * 2);
        c.fill();
        c.textAlign = "left";
        c.fillStyle = "#fff";
        c.font = "600 22px system-ui, sans-serif";
        c.fillText("R.V Bot", 80, 274);
        c.fillStyle = "rgba(255,255,255,0.8)";
        c.font = "20px system-ui, sans-serif";
        c.fillText("Ask me anything :)", 34, 314);
      });
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.142), new THREE.MeshBasicMaterial({ map: lock, toneMapped: false }));
      screen.rotation.x = -Math.PI / 2;
      screen.position.set(0, 0.0085, 0);
      pg.add(screen);
    }

    const ms = LAYOUT.mouse.pos;
    spots.push({ id: "skills", root: ball(0.035, std("#101012", 0.4), ms[0], deskTop + 0.012, ms[2], group, [0.9, 0.45, 1.5]) });

    // DualSense: white wings and grips, a black centre with the sticks and PS button, a white
    // touchpad edged by its light bar, a D-pad and face buttons, bumpers and triggers at the front.
    // Local axes: x across, +z toward the handles (and the chair), y up.
    const ct = LAYOUT.controller.pos;
    const cg = anchor(ct[0], deskTop, ct[2], facing + 0.25);
    controller = cg;
    // glossy moulded plastic: a clear coat over a soft base, like the real thing
    const dsWhite = new THREE.MeshPhysicalMaterial({ color: "#f4f4f2", roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 });
    const dsBlack = new THREE.MeshPhysicalMaterial({ color: "#16161a", roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3 });
    const dsGrey = std("#3a3b40", 0.45);
    // one continuous white shell: the DualSense outline seen from above (front edge, shoulders, the
    // two grips and the curve between them) traced as a smooth spline and extruded with a deep,
    // rounded bevel, so there are no seams or boxy corners anywhere
    const half: [number, number][] = [
      [0, 0.033], [0.032, 0.036], [0.056, 0.034], [0.07, 0.022], [0.074, 0.0], [0.071, -0.027], [0.065, -0.05],
      [0.052, -0.062], [0.039, -0.058], [0.031, -0.041], [0.024, -0.023], [0.011, -0.015], [0, -0.014],
    ];
    const outlinePts = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y] as [number, number])].map(([x, y]) => new THREE.Vector2(x, y));
    const shellShape = new THREE.Shape();
    shellShape.moveTo(outlinePts[0].x, outlinePts[0].y);
    shellShape.splineThru([...outlinePts.slice(1), outlinePts[0]]);
    const shellGeo = new THREE.ExtrudeGeometry(shellShape, { depth: 0.019, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.007, bevelSegments: 8, curveSegments: 96 });
    shellGeo.computeVertexNormals();
    const shell = new THREE.Mesh(shellGeo, dsWhite);
    // the shape lies in x/y; tip it flat so the extrusion becomes its height (shape y runs to -z)
    shell.rotation.x = -Math.PI / 2;
    place(shell, 0, 0.009, 0, cg);
    // the black centre plate between the wings, where the sticks sit
    const plateShape = new THREE.Shape();
    {
      const w = 0.03, f = 0.028, b = -0.012, r = 0.01;
      plateShape.moveTo(-w + r, b);
      plateShape.lineTo(w - r, b);
      plateShape.quadraticCurveTo(w, b, w, b + r);
      plateShape.lineTo(w, f - r);
      plateShape.quadraticCurveTo(w, f, w - r, f);
      plateShape.lineTo(-w + r, f);
      plateShape.quadraticCurveTo(-w, f, -w, f - r);
      plateShape.lineTo(-w, b + r);
      plateShape.quadraticCurveTo(-w, b, -w + r, b);
    }
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(plateShape, { depth: 0.001, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 4, curveSegments: 24 }), dsBlack);
    plate.rotation.x = -Math.PI / 2;
    place(plate, 0, 0.0345, 0, cg, false);
    for (const sgn of [-1, 1]) {
      // bumpers and triggers along the front edge
      const bumper = rounded(0.03, 0.007, 0.01, 0.0034, dsWhite, sgn * 0.046, 0.03, -0.041, cg);
      bumper.rotation.y = sgn * 0.1;
      const trigger = rounded(0.024, 0.012, 0.014, 0.0055, dsBlack, sgn * 0.046, 0.019, -0.045, cg);
      trigger.rotation.x = 0.35;
      // thumbsticks: a post and a dished cap
      const sx = sgn * 0.024;
      cyl(0.0045, 0.0045, 0.008, dsBlack, sx, 0.039, 0.02, cg, 16);
      cyl(0.0095, 0.0095, 0.004, dsGrey, sx, 0.0445, 0.02, cg, 28);
      const rim = place(new THREE.Mesh(new THREE.TorusGeometry(0.0085, 0.0016, 8, 28), dsBlack), sx, 0.0465, 0.02, cg, false);
      rim.rotation.x = Math.PI / 2;
    }
    // D-pad on the left wing, face buttons on the right
    for (const [dx, dz, rot] of [[0, -0.007, 0], [0, 0.007, 0], [-0.007, 0, Math.PI / 2], [0.007, 0, Math.PI / 2]] as const) {
      const arm = block(0.005, 0.003, 0.007, dsGrey, -0.046 + dx, 0.0365, -0.006 + dz, cg, false);
      arm.rotation.y = rot;
    }
    const faceMat = std("#c9cdd4", 0.3);
    for (const [dx, dz] of [[0, -0.008], [0, 0.008], [-0.008, 0], [0.008, 0]]) cyl(0.0035, 0.0035, 0.003, faceMat, 0.046 + dx, 0.0365, -0.006 + dz, cg, 14);
    // touchpad, its blue light bar, the PS and mute buttons
    rounded(0.05, 0.005, 0.032, 0.0024, dsWhite, 0, 0.0375, -0.012, cg, false);
    const bar = new THREE.MeshBasicMaterial({ color: new THREE.Color("#3a6bff").multiplyScalar(1.6), toneMapped: false });
    for (const sgn of [-1, 1]) block(0.0016, 0.0025, 0.03, bar, sgn * 0.0262, 0.0375, -0.012, cg, false);
    cyl(0.0042, 0.0042, 0.003, dsGrey, 0, 0.0375, 0.012, cg, 20);
    rounded(0.008, 0.002, 0.003, 0.0009, std("#f2a65a", 0.4), 0, 0.0368, 0.019, cg, false);

    const mg = LAYOUT.mug.pos;
    const mugMat = std("#161616", 0.35);
    block(0.11, 0.002, 0.11, std("#f2f1ee", 0.9), mg[0], deskTop + 0.001, mg[2], group, false).rotation.y = 0.3; // napkin coaster
    cyl(0.04, 0.037, 0.1, mugMat, mg[0], deskTop + 0.052, mg[2], group, 28);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 8, 20), mugMat);
    place(handle, mg[0], deskTop + 0.052, mg[2] + 0.045);
    handle.rotation.y = Math.PI / 2;
    // coffee filled near the brim: a glossy dark surface with a ring of crema where it meets the mug
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.034, 28), std("#2a160a", 0.12));
    coffee.rotation.x = -Math.PI / 2;
    place(coffee, mg[0], deskTop + 0.1025, mg[2]);
    const crema = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.0345, 28), std("#7a4a26", 0.3));
    crema.rotation.x = -Math.PI / 2;
    place(crema, mg[0], deskTop + 0.1028, mg[2]);
    mugTop.set(mg[0], deskTop + 0.103, mg[2]);

    // the white gooseneck lamp: a round base with a clock in its face, a bendy neck and a ring head
    const dl = LAYOUT.deskLamp.pos;
    const lampG = anchor(dl[0], deskTop, dl[2], facing);
    cyl(0.062, 0.066, 0.05, white, 0, 0.025, 0, lampG, 36);
    const face = paintTexture(128, 48, (c, w, h) => {
      c.fillStyle = "#1d2124";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#cfe8ff";
      c.font = "600 34px ui-monospace, monospace";
      c.textAlign = "center";
      c.fillText("3:46", w / 2, 37);
    });
    const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.019), new THREE.MeshBasicMaterial({ map: face, toneMapped: false }));
    faceMesh.position.set(0, 0.026, 0.0645);
    lampG.add(faceMesh);
    const deskLampParts: THREE.Object3D[] = [lampG.children[0]];
    deskLampParts.push(tube([new THREE.Vector3(0, 0.05, -0.02), new THREE.Vector3(0, 0.25, -0.03), new THREE.Vector3(0, 0.38, 0.0), new THREE.Vector3(0, 0.42, 0.04)], 0.008, white, lampG));
    // the head is a white ring of LEDs around a frosted disc; both glow when it's on
    const ringMat = new THREE.MeshStandardMaterial({ color: "#f2f2f0", roughness: 0.4, emissive: "#ffffff", emissiveIntensity: 0 });
    const discMat = new THREE.MeshStandardMaterial({ color: "#e3e6ea", roughness: 0.25, emissive: "#ffffff", emissiveIntensity: 0 });
    const headRing = place(new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 12, 40), ringMat), 0, 0.46, 0.06, lampG);
    headRing.rotation.x = -0.25;
    const lens = place(new THREE.Mesh(new THREE.CircleGeometry(0.058, 36), discMat), 0, 0.46, 0.061, lampG, false);
    lens.rotation.x = -0.25;
    deskLampParts.push(headRing, lens);
    lampG.updateMatrixWorld(true);
    deskLamp = {
      head: new THREE.Vector3(0, 0.46, 0.08).applyMatrix4(lampG.matrixWorld),
      // it lights the keyboard and the chair in front of it
      target: new THREE.Vector3(LAYOUT.keyboard.pos[0] - 0.15, deskTop, LAYOUT.keyboard.pos[2] - 0.2),
      parts: deskLampParts,
      setGlow: (k, color) => {
        ringMat.emissive.copy(color);
        discMat.emissive.copy(color);
        ringMat.emissiveIntensity = 1.6 * k;
        discMat.emissiveIntensity = 1.1 * k;
      },
    };

    const sp = LAYOUT.speaker.pos;
    const spk = rounded(0.2, 0.08, 0.07, 0.03, std("#1a1a1a", 0.8), sp[0], deskTop + 0.04, sp[2]);
    speaker = spk;
    spk.rotation.y = facing;
    // the sunset lamp: a black ball head on a short stand, its lens aimed at the wall over the bed
    const ss = LAYOUT.sunsetLamp.pos;
    const sunTarget = new THREE.Vector3(...LAYOUT.sunsetLamp.target);
    const sunParts: THREE.Object3D[] = [cyl(0.03, 0.036, 0.012, std("#141414", 0.5), ss[0], deskTop + 0.006, ss[2], group, 24), cyl(0.008, 0.008, 0.04, std("#141414", 0.5), ss[0], deskTop + 0.03, ss[2], group, 12)];
    const head = new THREE.Group();
    head.position.set(ss[0], deskTop + 0.075, ss[2]);
    group.add(head);
    head.lookAt(sunTarget);
    sunParts.push(ball(0.036, std("#141414", 0.35), 0, 0, 0, head));
    const lensMat = new THREE.MeshStandardMaterial({ color: "#c9ccd1", roughness: 0.2, metalness: 0.6, envMap: env, envMapIntensity: 0.7, emissive: "#ff7a2e", emissiveIntensity: 0 });
    const lensDisc = place(new THREE.Mesh(new THREE.CircleGeometry(0.024, 28), lensMat), 0, 0, 0.0335, head, false);
    const bezel = place(new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.003, 8, 28), std("#b5b9bf", 0.3, 0.8)), 0, 0, 0.033, head, false);
    sunParts.push(lensDisc, bezel);
    head.updateMatrixWorld(true);
    sunset = {
      lens: new THREE.Vector3(0, 0, 0.04).applyMatrix4(head.matrixWorld),
      target: sunTarget,
      parts: sunParts,
      setGlow: (k) => {
        lensMat.emissiveIntensity = 2.2 * k;
      },
    };

    // PS5 standing upright under the desk, its front toward the room (+z): a glossy black core
    // between two white side panels that flare out at the top and bottom, with the blue light
    // glowing in the gaps, on a round black stand
    const pc = LAYOUT.pcTower.pos;
    const ps = new THREE.Group();
    ps5 = ps;
    ps.position.set(pc[0], 0, pc[2]);
    group.add(ps);
    const H = 0.39;
    const D = 0.26;
    const core = std("#111114", 0.25);
    cyl(0.06, 0.065, 0.014, core, 0, 0.007, 0, ps, 32); // stand
    block(0.07, H - 0.02, D - 0.02, core, 0, 0.022 + (H - 0.02) / 2, 0, ps);
    // a vent grille along the core's front edge, and the disc slot and buttons
    for (let i = 0; i < 14; i++) block(0.05, 0.003, 0.004, std("#0a0a0b", 0.6), 0, 0.06 + i * 0.022, D / 2 - 0.008, ps, false);
    block(0.006, 0.12, 0.004, std("#2a2a2e", 0.4), 0.0, 0.3, D / 2 - 0.004, ps, false);
    // white side panels: a shape that narrows at the waist and flares at both ends, extruded thin
    const panel = new THREE.Shape();
    panel.moveTo(-D / 2 - 0.012, 0);
    panel.quadraticCurveTo(-D / 2 + 0.02, H * 0.5, -D / 2 - 0.02, H);
    panel.lineTo(D / 2 + 0.02, H);
    panel.quadraticCurveTo(D / 2 - 0.02, H * 0.5, D / 2 + 0.012, 0);
    panel.lineTo(-D / 2 - 0.012, 0);
    const panelGeo = new THREE.ExtrudeGeometry(panel, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 16 });
    const whitePanel = std("#f4f4f2", 0.3);
    const glowBlue = new THREE.MeshBasicMaterial({ color: new THREE.Color("#3a6bff").multiplyScalar(1.8), toneMapped: false });
    psBars.push(glowBlue);
    for (const sgn of [-1, 1]) {
      const m = new THREE.Mesh(panelGeo, whitePanel);
      // shape x runs along depth (z), shape y is height; the panel sits just outside the core, bowed slightly outward
      m.rotation.y = -Math.PI / 2;
      m.position.set(sgn * 0.046 + (sgn > 0 ? 0 : 0.012), 0.022, 0);
      m.castShadow = m.receiveShadow = true;
      ps.add(m);
      // the light bar in the gap between the panel and the core
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.004, H * 0.8), glowBlue);
      bar.position.set(sgn * 0.037, 0.022 + H * 0.5, D / 2 + 0.002);
      ps.add(bar);
    }
  }

  // ---------- chair ----------
  {
    const { pos, yaw } = LAYOUT.chair;
    const g = anchor(pos[0], 0, pos[2], yaw);
    const frame = std("#8a8a8e", 0.4, 0.6);
    const mesh = std("#1a1a1c", 0.85);
    for (const a of [Math.PI / 4, -Math.PI / 4]) {
      const leg = block(0.62, 0.025, 0.03, frame, 0, 0.07, 0, g);
      leg.rotation.y = a;
      for (const s of [-1, 1]) ball(0.025, std("#202022", 0.5), s * 0.3 * Math.cos(a), 0.025, -s * 0.3 * Math.sin(a), g);
    }
    cyl(0.018, 0.022, 0.36, frame, 0, 0.26, 0, g, 12);
    rounded(0.46, 0.06, 0.44, 0.03, mesh, 0, 0.47, 0.02, g);
    const back = rounded(0.44, 0.44, 0.03, 0.03, mesh, 0, 0.8, -0.21, g);
    back.rotation.x = -0.12;
    for (const s of [-1, 1]) block(0.02, 0.36, 0.02, frame, s * 0.2, 0.66, -0.2, g).rotation.x = -0.12;
    // the chair is where the work happens, so it opens What I Build
    spots.push({ id: "services", root: g });
  }

  // ---------- tapestry: "IF YOURE READING THIS ITS TOO LATE" ----------
  // A printed polyester flag tacked to the wall: the artwork itself (public/room/tapestry.jpg, the
  // lettering and the praying hands) printed onto a near-black woven cloth with a stitched hem. It
  // hangs from three tacks, so it sags a little between them, falls in soft vertical folds that
  // deepen toward the bottom, keeps the faint creases of being folded in a packet, and its bottom
  // corners lift off the wall.
  {
    const { pos, w, h } = LAYOUT.tapestry;
    const TW = 2048;
    const TH = Math.round((TW * h) / w);
    const canvas = document.createElement("canvas");
    canvas.width = TW;
    canvas.height = TH;
    const c = canvas.getContext("2d")!;
    /** the woven ground: near-black, with threads and a little uneven dye */
    const weave = (alpha: number) => {
      for (let y = 0; y < TH; y += 3) {
        c.fillStyle = `rgba(255,255,255,${(0.012 + rnd() * 0.02) * alpha})`;
        c.fillRect(0, y, TW, 1);
      }
      for (let x = 0; x < TW; x += 3) {
        c.fillStyle = `rgba(0,0,0,${(0.12 + rnd() * 0.14) * alpha})`;
        c.fillRect(x, 0, 1, TH);
      }
    };
    c.fillStyle = "#0b0b0c";
    c.fillRect(0, 0, TW, TH);
    for (let k = 0; k < 26; k++) {
      const x = between(0, TW);
      const y = between(0, TH);
      const r = between(120, 420);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      const lift = between(0, 1) < 0.5;
      g.addColorStop(0, lift ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.18)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    weave(1);
    /** the hem: a folded edge, slightly darker, with a line of stitching */
    const hem = () => {
      const m = 26;
      c.strokeStyle = "rgba(0,0,0,0.5)";
      c.lineWidth = m;
      c.strokeRect(m / 2, m / 2, TW - m, TH - m);
      c.strokeStyle = "rgba(220,220,220,0.16)";
      c.lineWidth = 2;
      c.setLineDash([12, 9]);
      c.strokeRect(m + 6, m + 6, TW - 2 * (m + 6), TH - 2 * (m + 6));
      c.setLineDash([]);
    };
    hem();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const art = new Image();
    art.onload = () => {
      // the print: the artwork centred, its lettering and the hands filling most of the cloth with an
      // even margin top and bottom. "lighten" keeps only the white ink, so the cloth shows around it.
      const dh = TH * 0.84;
      const dw = (art.width / art.height) * dh;
      c.save();
      c.globalCompositeOperation = "lighten";
      c.globalAlpha = 0.9;
      c.drawImage(art, (TW - dw) / 2, (TH - dh) / 2, dw, dh);
      c.restore();
      // the ink sits in the weave: threads run over the lettering too
      weave(0.7);
      hem();
      tex.needsUpdate = true;
    };
    art.src = "/room/tapestry.jpg";

    // a small tile of over-and-under threads, repeated across the cloth as a bump map
    const bump = paintTexture(
      32,
      32,
      (b, bw, bh) => {
        b.fillStyle = "#808080";
        b.fillRect(0, 0, bw, bh);
        for (let y = 0; y < bh; y += 4)
          for (let x = 0; x < bw; x += 4) {
            const over = ((x + y) / 4) % 2 === 0;
            b.fillStyle = over ? "#b8b8b8" : "#4c4c4c";
            b.fillRect(x, y, 4, 2);
            b.fillStyle = over ? "#4c4c4c" : "#b8b8b8";
            b.fillRect(x, y + 2, 4, 2);
          }
      },
      [w / 0.012, h / 0.012],
    );
    bump.colorSpace = THREE.NoColorSpace;

    // the drape, in the cloth's own frame (x across, y up, +z out from the wall into the room)
    const geo = new THREE.PlaneGeometry(w, h, 80, 72);
    const p = geo.attributes.position;
    const smooth = (a: number, b: number, v: number) => {
      const t = THREE.MathUtils.clamp((v - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const tacks = [-w / 2 + 0.04, 0, w / 2 - 0.04];
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k);
      const y = p.getY(k);
      const down = (h / 2 - y) / h; // 0 at the top edge, 1 at the bottom
      // soft vertical folds, deeper toward the bottom where nothing holds the cloth
      const folds = 0.5 + 0.5 * (0.6 * Math.sin(x * 9.3 + 0.7) + 0.4 * Math.sin(x * 21.7 + 2.1));
      let z = 0.003 + (0.004 + 0.016 * down) * folds;
      // between the tacks the top edge droops and bellies out a little
      const nearTop = 1 - smooth(0, 0.18, down);
      const gap = Math.min(...tacks.map((t) => Math.abs(x - t)));
      const sag = Math.sin(Math.min(1, gap / (w / 2 - 0.04)) * Math.PI) * nearTop;
      z += 0.008 * sag;
      // the creases from being folded in its packet: two across, one down the middle
      for (const cy of [h / 6, -h / 6]) z += 0.0025 * Math.exp(-(((y - cy) / 0.012) ** 2));
      z += 0.0025 * Math.exp(-((x / 0.012) ** 2));
      // the bottom corners curl away from the wall
      z += 0.02 * smooth(0.82, 1, down) * smooth(w / 2 - 0.3, w / 2, Math.abs(x));
      p.setZ(k, z);
      p.setY(k, y - 0.012 * sag);
    }
    geo.computeVertexNormals();
    const clothMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      bumpMap: bump,
      bumpScale: 0.6,
      roughness: 0.88,
      sheen: 0.35,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color("#3c3c40"),
      side: THREE.DoubleSide,
    });
    const cloth = new THREE.Mesh(geo, clothMat);
    cloth.castShadow = true;
    cloth.receiveShadow = true;
    // the three tacks it hangs from
    const tackMat = std("#c9c9cc", 0.3, 0.9);
    for (const t of tacks) {
      const tack = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), tackMat);
      tack.scale.z = 0.6;
      tack.position.set(t, h / 2 - 0.025, 0.012);
      cloth.add(tack);
    }
    cloth.rotation.y = -Math.PI / 2;
    place(cloth, pos[0] - 0.01, pos[1], pos[2], group, false);
  }

  // ---------- window sill: plants, plushies and the binoculars ----------
  const binocularParts: THREE.Object3D[] = [];
  const plushies: FurnitureHandle["interact"]["plushies"] = [];
  let binoculars: FurnitureHandle["binoculars"] = { position: new THREE.Vector3(), direction: new THREE.Vector3(0, 0, -1), parts: binocularParts };
  {
    const y = WINDOW.y0;
    const z = ROOM.back - 0.035;
    for (const item of LAYOUT.sill) {
      const x = item.x;
      const at = new THREE.Vector3(x, y, z);
      if (item.kind === "plant") plants.push(decor.plant(group, at));
      else if (item.kind === "cow" || item.kind === "spiderHam" || item.kind === "cat" || item.kind === "bird") {
        // each plushie lives in its own group with its base at the origin, so it can squash and bounce
        const pg = new THREE.Group();
        pg.position.copy(at);
        group.add(pg);
        const build = { cow: decor.cow, spiderHam: decor.spiderHam, cat: decor.cryingCat, bird: decor.bird }[item.kind];
        build(pg, new THREE.Vector3());
        plushies.push({ name: { cow: "Chick-fil-A cow", spiderHam: "Spider-Ham", cat: "Crying cat", bird: "Babs" }[item.kind], group: pg });
      }
      else if (item.kind === "binoculars") {
        // two black barrels joined by a hinge bridge, eyecups toward the room, looking out of the window
        const body = std("#1b1c1e", 0.55);
        const rubber = std("#0e0e0f", 0.9);
        const lensMat = std("#2a3a5a", 0.05, 0.6);
        const bg = new THREE.Group();
        bg.position.set(x, y + 0.03, z + 0.01);
        bg.rotation.y = 0.05;
        group.add(bg);
        for (const sgn of [-1, 1]) {
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.03, 0.12, 20), body);
          barrel.rotation.x = Math.PI / 2;
          place(barrel, sgn * 0.034, 0, 0, bg);
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.025, 18), rubber);
          cup.rotation.x = Math.PI / 2;
          place(cup, sgn * 0.034, 0, 0.07, bg);
          const lens = new THREE.Mesh(new THREE.CircleGeometry(0.025, 20), lensMat);
          lens.rotation.y = Math.PI;
          place(lens, sgn * 0.034, 0, -0.0605, bg, false);
          binocularParts.push(barrel, cup);
        }
        const bridge = place(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.09, 12), body), 0, 0.012, 0.01, bg);
        bridge.rotation.z = Math.PI / 2;
        const knob = place(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 14), rubber), 0, 0.02, 0.035, bg);
        knob.rotation.x = Math.PI / 2;
        binocularParts.push(bridge, knob);
        bg.updateMatrixWorld(true);
        binoculars = { position: bg.getWorldPosition(new THREE.Vector3()), direction: new THREE.Vector3(0, 0, -1).transformDirection(bg.matrixWorld), parts: binocularParts };
      } else {
        rounded(0.05, 0.014, 0.025, 0.006, white, x, y + 0.007, z, group, false);
      }
    }
  }

  // ---------- small fixtures: outlets, the light switch ----------
  {
    for (const o of LAYOUT.outlets) {
      const m = block(0.07, 0.115, 0.01, white, o.pos[0], o.pos[1], o.pos[2], group, false);
      if (o.facing === "back") m.position.z += 0.005;
      if (o.facing === "left") {
        m.rotation.y = Math.PI / 2;
        m.position.x += 0.005;
      }
      if (o.facing === "right") {
        m.rotation.y = Math.PI / 2;
        m.position.x -= 0.005;
      }
    }
    const sw = LAYOUT.lightSwitch.pos;
    lightSwitch = block(0.01, 0.12, 0.075, white, sw[0] + 0.005, sw[1], sw[2], group, false);
    // the rocker
    block(0.008, 0.035, 0.016, std("#f6f5f2", 0.4), sw[0] + 0.012, sw[1], sw[2], group, false);
  }

  return { group, lamp, binoculars, sunset, deskLamp, screens, mugTop, interact: { pillows, plushies, bottles, speaker, controller, monitor, ps5, lightSwitch, setConsole, idle: { plants, setLaptopPing, setPsBreath: (b) => setPsBreath(b) }, setMonitorImage, spots, drawer, keyboard, phone, candle } };
}
