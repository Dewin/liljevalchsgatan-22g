import * as THREE from 'three';
import { APARTMENT_DEPTH, CEILING_HEIGHT, FLOOR_LEVEL_HEIGHT } from '../data/apartmentData';
import { BoxCollider, PlatformSurface } from '../types';
import { ApartmentTextures } from './textures';

export interface StairwellResult {
  group: THREE.Group;
  colliders: BoxCollider[];
  surfaces: PlatformSurface[];
}

function createTerrazzoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#c8c4bc';
  ctx.fillRect(0, 0, 512, 512);
  const colors = ['#78716c', '#a8a29e', '#57534e', '#e7e5e4', '#44403c', '#d6d3d1'];
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = colors[i % colors.length];
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    const r = 1.2 + (i % 4);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 16;
  return tex;
}

function createSpeckledPlasterTexture(baseHex: string, speckles: string[]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3200; i++) {
    ctx.fillStyle = speckles[i % speckles.length];
    const x = (i * 73 + (i % 19) * 11) % 512;
    const y = (i * 137 + (i % 23) * 7) % 512;
    const r = 0.8 + (i % 3) * 0.7;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.anisotropy = 16;
  return tex;
}

function createFloorSign(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 116);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Authentic 90°-rotated 3-story 1957 Swedish stairwell (Trapphus 22G) running along X outside z = 6.65:
 * - Landing: x: 4.95..6.35, z: 6.65..9.65
 * - Stair flights run along X (x: 6.35..8.35) to half-landings (x: 8.35..9.45) with stairwell window & sopnedkast at x = 9.45!
 * - Walking UP the stairs onto Floor 3 (facing -X):
 *   * Stairs on the LEFT (z: 8.25..9.65)
 *   * Open stairwell drop & vertical steel railing on the RIGHT (z: 6.65..8.05)
 *   * MIDDLE apartment door straight ahead on the burgundy-red wall (x = 4.95)
 *   * LEFT apartment door on the left wall (z = 9.65)
 *   * RIGHT apartment door (YOUR 22G door!) on the RIGHT wall (z = 6.45, x: 5.23..6.12)!
 */
export function buildStairwell(textures: ApartmentTextures): StairwellResult {
  const group = new THREE.Group();
  const colliders: BoxCollider[] = [];
  const surfaces: PlatformSurface[] = [];

  const xFront = 4.95; // Burgundy-red front wall (middle door)
  const xLandingEnd = 6.35; // End of main landing (x: 4.95..6.35 directly covers your door x: 5.23..6.12!)
  const xStairEnd = 8.35; // 2.0m stair run (10 steps)
  const xBack = 9.45; // Half-landing back wall with stairwell window & sopnedkast

  const zMin = APARTMENT_DEPTH + 0.2; // 6.65 (right wall when walking up -> YOUR door!)
  const zMax = 9.65; // Left wall when walking up -> Left neighbor door!
  const zMid = (zMin + zMax) / 2; // 8.15

  const topY = CEILING_HEIGHT + 0.1;
  const botY = -FLOOR_LEVEL_HEIGHT; // -6.4

  const terrazzoMat = new THREE.MeshStandardMaterial({ map: createTerrazzoTexture(), roughness: 0.42, metalness: 0.06 });
  const darkLandingMat = new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.48, metalness: 0.08 });
  const wallMat = new THREE.MeshStandardMaterial({
    map: createSpeckledPlasterTexture('#d2a866', ['#b88946', '#e0bc7d', '#9e7236', '#c69a58']),
    roughness: 0.86,
  });
  const redAccentMat = new THREE.MeshStandardMaterial({
    map: createSpeckledPlasterTexture('#681822', ['#4a0f17', '#842430', '#380a10', '#9c3b46']),
    roughness: 0.82,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickExterior,
    normalMap: textures.brickExteriorNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.88,
    color: 0xf2ead6,
  });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x47505c, metalness: 0.82, roughness: 0.24 });
  const woodRailMat = new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.45 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x7c5330, roughness: 0.52 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.4 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d8de, metalness: 0.85, roughness: 0.2 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.25,
    roughness: 0.08,
  });

  function addWall(x1: number, z1: number, x2: number, z2: number, y1: number, y2: number, mat = wallMat) {
    const w = Math.abs(x2 - x1);
    const d = Math.abs(z2 - z1);
    const h = Math.abs(y2 - y1);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    m.receiveShadow = true;
    m.castShadow = true;
    group.add(m);
    colliders.push({
      minX: Math.min(x1, x2),
      maxX: Math.max(x1, x2),
      minZ: Math.min(z1, z2),
      maxZ: Math.max(z1, z2),
      minY: Math.min(y1, y2),
      maxY: Math.max(y1, y2),
      active: true,
    });
  }

  function addSlab(x1: number, z1: number, x2: number, z2: number, yTop: number, mat = darkLandingMat, thickness = 0.16) {
    const w = x2 - x1;
    const d = z2 - z1;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, thickness, d), mat);
    m.position.set((x1 + x2) / 2, yTop - thickness / 2, (z1 + z2) / 2);
    m.receiveShadow = true;
    m.castShadow = true;
    group.add(m);
    surfaces.push({ minX: x1, maxX: x2, minZ: z1, maxZ: z2, y: yTop });
  }

  function addClosedNeighborDoor(x: number, y: number, z: number, rotY = 0) {
    const dGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.16, 0.05), trimMat);
    frame.position.y = 1.08;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.08, 0.06), doorMat);
    leaf.position.set(0, 1.04, 0.01);
    const mailSlot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.02), chromeMat);
    mailSlot.position.set(0, 0.96, 0.045);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.06), chromeMat);
    handle.position.set(-0.32, 1.02, 0.06);
    dGroup.add(frame, leaf, mailSlot, handle);
    dGroup.position.set(x, y, z);
    dGroup.rotation.y = rotY;
    group.add(dGroup);
  }

  // ===================== 90°-ROTATED STAIRWELL SHAFT WALLS =====================
  // Front burgundy-red wall (x = 4.95, straight ahead when walking up stairs — MIDDLE door!)
  addWall(xFront - 0.16, zMin - 0.2, xFront, zMax + 0.16, botY, topY, redAccentMat);

  // Left wall when walking up (z = 9.65, x: 4.95..9.45 — LEFT neighbor door!)
  addWall(xFront, zMax, xBack + 0.16, zMax + 0.16, botY, topY, wallMat);

  // Right wall when walking up (z = 6.45..6.65, along the apartment exterior wall — YOUR door at x: 5.22..6.12!)
  addWall(xFront, zMin - 0.2, xBack + 0.16, zMin, botY, -0.02, wallMat);
  addWall(xFront, zMin - 0.2, 5.22, zMin, -0.02, topY, wallMat);
  addWall(6.12, zMin - 0.2, xBack + 0.16, zMin, -0.02, topY, wallMat);
  // Ochre plaster overlay above YOUR door transom on the stairwell side
  const transomOchre = new THREE.Mesh(new THREE.PlaneGeometry(0.94, topY - 2.12), wallMat);
  transomOchre.position.set(5.67, (topY + 2.12) / 2, zMin + 0.005);
  group.add(transomOchre);

  // Back wall (x = 9.45) with tall stairwell windows
  addWall(xBack, zMin, xBack + 0.16, zMax, botY, botY + 1.1, wallMat);
  addWall(xBack, zMin, xBack + 0.16, zMin + 0.85, botY + 1.1, topY, wallMat);
  addWall(xBack, zMax - 0.85, xBack + 0.16, zMax, botY + 1.1, topY, wallMat);
  const stairWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, topY - (botY + 1.1), zMax - zMin - 1.7), glassMat);
  stairWin.position.set(xBack + 0.08, (topY + botY + 1.1) / 2, zMid);
  group.add(stairWin);
  colliders.push({ minX: xBack, maxX: xBack + 0.16, minZ: zMin, maxZ: zMax, minY: botY, maxY: topY, active: true });

  // Yellow brick exterior cladding on outer faces of stairwell shaft
  const brickSouth = new THREE.Mesh(new THREE.PlaneGeometry(xBack - xFront + 0.32, topY - botY), brickMat);
  brickSouth.position.set((xFront + xBack) / 2, (topY + botY) / 2, zMax + 0.17);
  const brickWest = new THREE.Mesh(new THREE.PlaneGeometry(zMax - zMin + 0.36, topY - botY), brickMat);
  brickWest.position.set(xFront - 0.17, (topY + botY) / 2, zMid);
  brickWest.rotation.y = -Math.PI / 2;
  group.add(brickSouth, brickWest);

  // Cylindrical Swedish sopnedkast on LEFT side when facing the back window (+X -> left is -Z, z = zMin + 0.28!)
  const chute = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, topY - botY, 18), wallMat);
  chute.position.set(xBack - 0.22, (topY + botY) / 2, zMin + 0.28);
  group.add(chute);
  const chuteHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), railMat);
  chuteHatch.rotation.x = Math.PI / 2;
  chuteHatch.position.set(xBack - 0.22, -1.6 + 1.05, zMin + 0.54);
  group.add(chuteHatch);

  // Ceiling above Floor 3 stairwell
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(xBack - xFront + 0.4, zMax - zMin + 0.4), wallMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set((xFront + xBack) / 2, topY, zMid);
  group.add(ceil);

  // ===================== LANDINGS & 90°-ROTATED STAIR FLIGHTS (ALONG X!) =====================
  // Main floor landings (x: 4.95..6.35, z: 6.43..9.65)
  addSlab(xFront, zMin - 0.22, xLandingEnd, zMax, 0);
  addSlab(xFront, zMin, xLandingEnd, zMax, -3.2);
  // Ground lobby (full footprint at y = -6.4)
  addSlab(xFront, zMin, xBack, zMax, -6.4);
  // Half-landings (x: 8.35..9.45, z: 6.65..9.65)
  addSlab(xStairEnd, zMin, xBack, zMax, -1.6);
  addSlab(xStairEnd, zMin, xBack, zMax, -4.8);

  function addFlightAlongX(z1: number, z2: number, xFrom: number, xTo: number, yFrom: number, yTo: number) {
    const steps = 10;
    const dx = (xTo - xFrom) / steps;
    const dy = (yTo - yFrom) / steps;
    for (let i = 0; i < steps; i++) {
      const sx1 = xFrom + i * dx;
      const sx2 = xFrom + (i + 1) * dx;
      const sy = yFrom + (i + 0.5) * dy;
      const stepY = yFrom + (i + 1) * dy;
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(Math.abs(dx) + 0.03, Math.abs(dy) + 0.14, z2 - z1),
        terrazzoMat
      );
      m.position.set((sx1 + sx2) / 2, sy - 0.06, (z1 + z2) / 2);
      m.receiveShadow = true;
      m.castShadow = true;
      group.add(m);

      surfaces.push({
        minX: Math.min(sx1, sx2) - 0.02,
        maxX: Math.max(sx1, sx2) + 0.02,
        minZ: z1,
        maxZ: z2,
        y: stepY,
      });
    }

    const innerZ = z1 > zMid ? z1 + 0.04 : z2 - 0.04;
    const dxLen = xTo - xFrom;
    const dyLen = yTo - yFrom;
    const railLen = Math.hypot(dxLen, dyLen);
    const angle = Math.atan2(dyLen, dxLen);

    const handrail = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.04, 0.055), woodRailMat);
    handrail.position.set((xFrom + xTo) / 2, (yFrom + yTo) / 2 + 0.92, innerZ);
    handrail.rotation.z = angle;
    group.add(handrail);

    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.92, 8), railMat);
      post.position.set(xFrom + dxLen * t, yFrom + dyLen * t + 0.46, innerZ);
      group.add(post);
    }
  }

  // Flight 1: Floor 3 (y=0) -> Half-landing (y=-1.6) on +Z side (z: 8.25 -> 9.65 — LEFT when walking up!)
  addFlightAlongX(zMid + 0.1, zMax, xLandingEnd, xStairEnd, 0, -1.6);
  // Flight 2: Half-landing (y=-1.6) -> Floor 2 (y=-3.2) on -Z side (z: 6.65 -> 8.05 — RIGHT when walking up!)
  addFlightAlongX(zMin, zMid - 0.1, xStairEnd, xLandingEnd, -1.6, -3.2);
  // Flight 3: Floor 2 (y=-3.2) -> Half-landing (y=-4.8) on +Z side (z: 8.25 -> 9.65)
  addFlightAlongX(zMid + 0.1, zMax, xLandingEnd, xStairEnd, -3.2, -4.8);
  // Flight 4: Half-landing (y=-4.8) -> Ground Lobby (y=-6.4) on -Z side (z: 6.65 -> 8.05)
  addFlightAlongX(zMin, zMid - 0.1, xStairEnd, xLandingEnd, -4.8, -6.4);

  // Protective vertical steel landing railings on the -Z drop side (x = xLandingEnd, z: 6.65..8.05)
  for (const ly of [0, -3.2]) {
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 1.42), woodRailMat);
    rBar.position.set(xLandingEnd - 0.04, ly + 0.92, zMin + 0.72);
    group.add(rBar);
    for (let i = 0; i < 9; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.92, 8), railMat);
      p.position.set(xLandingEnd - 0.04, ly + 0.46, zMin + 0.08 + i * 0.16);
      group.add(p);
    }
  }

  // ===================== 3 DOORS PER FLOOR (LEFT, MIDDLE, RIGHT = YOUR 22G!) + SIGNS + LAMPS =====================
  const floors: [number, string][] = [
    [0, 'VÅN 3 • 22G'],
    [-3.2, 'VÅN 2'],
    [-6.4, 'ENTRÉ • 22G'],
  ];
  for (const [fy, label] of floors) {
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.28),
      new THREE.MeshBasicMaterial({ map: createFloorSign(label) })
    );
    sign.position.set(xLandingEnd - 0.1, fy + 1.78, zMin + 0.02);
    group.add(sign);

    // Warm diamond-shaped ceiling lamp on the burgundy-red middle wall (matches trapphus-2.webp!)
    const lampShade = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({ color: 0xfff5e0, emissive: 0xffd599, emissiveIntensity: 1.5 })
    );
    lampShade.position.set(xFront + 0.09, fy + 2.34, zMid);
    group.add(lampShade);

    const lamp = new THREE.PointLight(0xffe8c2, 1.45, 8.0, 1.6);
    lamp.position.set(xLandingEnd + 0.15, fy + 2.32, zMid);
    group.add(lamp);

    if (fy >= -3.2) {
      // 1. MIDDLE door straight ahead on burgundy-red wall (x = xFront, facing +X)
      addClosedNeighborDoor(xFront + 0.02, fy, zMid, Math.PI / 2);
      // 2. LEFT door on the left wall (z = zMax, facing -Z)
      addClosedNeighborDoor(5.65, fy, zMax - 0.02, Math.PI);
      // 3. RIGHT door on the right wall (z = zMin, facing +Z): on Floor 3 this is YOUR real 22G door!
      if (fy < 0) {
        addClosedNeighborDoor(5.67, fy, zMin + 0.02, 0);
      }
    }
  }

  // Ground floor mailboxes
  const mailboxMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 });
  const mailboxes = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.18), mailboxMat);
  mailboxes.position.set(xLandingEnd + 0.5, -6.4 + 1.35, zMin + 0.12);
  group.add(mailboxes);

  return { group, colliders, surfaces };
}
