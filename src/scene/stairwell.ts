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

/** Clean 1950s Swedish speckled plaster texture ("stänkmålning") — zero photo-crop stripes! */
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
 * Authentic 3-story 1957 Swedish stairwell (Trapphus 22G):
 * - 3 apartment doors per floor (Left neighbor, Middle neighbor, Right = YOUR apartment 22G!).
 * - Shifted to x: 3.15..6.35 so your entrance door (x: 5.23..6.12) sits cleanly on the RIGHT side of the landing!
 * - Walking UP the stairs (facing -Z):
 *   * Stairs on the LEFT (x: 3.15..4.65)
 *   * Railing & open stairwell drop on the RIGHT (x: 4.85..6.35)
 *   * Left door on left wall (x = 3.15), Middle door straight ahead (x = 4.10), YOUR door (22G) on the RIGHT (x: 5.23..6.12)!
 */
export function buildStairwell(textures: ApartmentTextures): StairwellResult {
  const group = new THREE.Group();
  const colliders: BoxCollider[] = [];
  const surfaces: PlatformSurface[] = [];

  const minX = 3.15;
  const maxX = 6.35;
  const midX = (minX + maxX) / 2; // 4.75
  const zStart = APARTMENT_DEPTH + 0.2; // 6.65
  const zLandingEnd = 7.9;
  const zStairEnd = 9.8;
  const zEnd = 10.9;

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
    // White frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.16, 0.05), trimMat);
    frame.position.y = 1.08;
    // Oak/brown apartment door leaf
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.08, 0.06), doorMat);
    leaf.position.set(0, 1.04, 0.01);
    // Chrome mail slot + handle + peephole
    const mailSlot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.02), chromeMat);
    mailSlot.position.set(0, 0.96, 0.045);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.06), chromeMat);
    handle.position.set(-0.32, 1.02, 0.06);
    dGroup.add(frame, leaf, mailSlot, handle);
    dGroup.position.set(x, y, z);
    dGroup.rotation.y = rotY;
    group.add(dGroup);
  }

  // ===================== STAIRWELL SHAFT WALLS + YELLOW BRICK EXTERIOR CLADDING =====================
  addWall(minX - 0.16, zStart - 0.2, minX, zEnd + 0.16, botY, topY);
  addWall(maxX, zStart - 0.2, maxX + 0.16, zEnd + 0.16, botY, topY);

  const brickLeft = new THREE.Mesh(new THREE.PlaneGeometry(zEnd - zStart + 0.4, topY - botY), brickMat);
  brickLeft.position.set(minX - 0.17, (topY + botY) / 2, (zStart + zEnd) / 2);
  brickLeft.rotation.y = -Math.PI / 2;
  const brickRight = new THREE.Mesh(new THREE.PlaneGeometry(zEnd - zStart + 0.4, topY - botY), brickMat);
  brickRight.position.set(maxX + 0.17, (topY + botY) / 2, (zStart + zEnd) / 2);
  brickRight.rotation.y = Math.PI / 2;
  group.add(brickLeft, brickRight);

  // Back wall (z = 10.9) with stairwell windows
  addWall(minX, zEnd, maxX, zEnd + 0.16, botY, botY + 1.1);
  addWall(minX, zEnd, minX + 0.85, zEnd + 0.16, botY + 1.1, topY);
  addWall(maxX - 0.85, zEnd, maxX, zEnd + 0.16, botY + 1.1, topY);
  const stairWin = new THREE.Mesh(new THREE.BoxGeometry(maxX - minX - 1.7, topY - (botY + 1.1), 0.04), glassMat);
  stairWin.position.set(midX, (topY + botY + 1.1) / 2, zEnd + 0.08);
  group.add(stairWin);
  colliders.push({ minX, maxX, minZ: zEnd, maxZ: zEnd + 0.16, minY: botY, maxY: topY, active: true });

  // Burgundy-red speckled accent wall along front of stairwell (z = 6.45..6.65)
  // Below Floor 3: solid red wall
  addWall(minX, zStart - 0.2, maxX, zStart, botY, -0.02, redAccentMat);
  // Floor 3 left of YOUR entrance door (x: 3.15..5.22)
  addWall(minX, zStart - 0.2, 5.22, zStart, -0.02, topY, redAccentMat);
  // Floor 3 right of YOUR entrance door (x: 6.12..6.35)
  addWall(6.12, zStart - 0.2, maxX, zStart, -0.02, topY, redAccentMat);
  // Burgundy-red overlay above YOUR entrance door transom on the stairwell side!
  const transomRed = new THREE.Mesh(new THREE.PlaneGeometry(0.94, topY - 2.12), redAccentMat);
  transomRed.position.set(5.67, (topY + 2.12) / 2, zStart + 0.005);
  group.add(transomRed);

  // Cylindrical Swedish sopnedkast on LEFT side when facing the window (+X, maxX)
  const chute = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, topY - botY, 18), wallMat);
  chute.position.set(maxX - 0.28, (topY + botY) / 2, zEnd - 0.22);
  group.add(chute);
  const chuteHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), railMat);
  chuteHatch.rotation.z = Math.PI / 2;
  chuteHatch.position.set(maxX - 0.54, -1.6 + 1.05, zEnd - 0.22);
  group.add(chuteHatch);

  // Ceiling above Floor 3 stairwell
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(maxX - minX + 0.4, zEnd - zStart + 0.4), wallMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(midX, topY, (zStart + zEnd) / 2);
  group.add(ceil);

  // ===================== LANDINGS & STAIR FLIGHTS =====================
  addSlab(minX, zStart - 0.22, maxX, zLandingEnd, 0);
  addSlab(minX, zStart, maxX, zLandingEnd, -3.2);
  addSlab(minX, zStart, maxX, zEnd, -6.4);
  addSlab(minX, zStairEnd, maxX, zEnd, -1.6);
  addSlab(minX, zStairEnd, maxX, zEnd, -4.8);

  function addFlight(x1: number, x2: number, zFrom: number, zTo: number, yFrom: number, yTo: number) {
    const steps = 10;
    const dz = (zTo - zFrom) / steps;
    const dy = (yTo - yFrom) / steps;
    for (let i = 0; i < steps; i++) {
      const sz1 = zFrom + i * dz;
      const sz2 = zFrom + (i + 1) * dz;
      const sy = yFrom + (i + 0.5) * dy;
      const stepY = yFrom + (i + 1) * dy;
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(x2 - x1, Math.abs(dy) + 0.14, Math.abs(dz) + 0.03),
        terrazzoMat
      );
      m.position.set((x1 + x2) / 2, sy - 0.06, (sz1 + sz2) / 2);
      m.receiveShadow = true;
      m.castShadow = true;
      group.add(m);

      surfaces.push({
        minX: x1,
        maxX: x2,
        minZ: Math.min(sz1, sz2) - 0.02,
        maxZ: Math.max(sz1, sz2) + 0.02,
        y: stepY,
      });
    }

    const innerX = x1 < midX ? x2 - 0.04 : x1 + 0.04;
    const dzLen = zTo - zFrom;
    const dyLen = yTo - yFrom;
    const railLen = Math.hypot(dzLen, dyLen);
    const angle = Math.atan2(dyLen, dzLen);

    const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, railLen), woodRailMat);
    handrail.position.set(innerX, (yFrom + yTo) / 2 + 0.92, (zFrom + zTo) / 2);
    handrail.rotation.x = -angle;
    group.add(handrail);

    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.92, 8), railMat);
      post.position.set(innerX, yFrom + dyLen * t + 0.46, zFrom + dzLen * t);
      group.add(post);
    }
  }

  // Flight 1: Floor 3 (y=0) -> Half-landing (y=-1.6) on LEFT side (-X, x: 3.15 -> 4.65)
  addFlight(minX, midX - 0.1, zLandingEnd, zStairEnd, 0, -1.6);
  // Flight 2: Half-landing (y=-1.6) -> Floor 2 (y=-3.2) on RIGHT side (+X, x: 4.85 -> 6.35)
  addFlight(midX + 0.1, maxX, zStairEnd, zLandingEnd, -1.6, -3.2);
  // Flight 3: Floor 2 (y=-3.2) -> Half-landing (y=-4.8) on LEFT side (-X, x: 3.15 -> 4.65)
  addFlight(minX, midX - 0.1, zLandingEnd, zStairEnd, -3.2, -4.8);
  // Flight 4: Half-landing (y=-4.8) -> Ground Lobby (y=-6.4) on RIGHT side (+X, x: 4.85 -> 6.35)
  addFlight(midX + 0.1, maxX, zStairEnd, zLandingEnd, -4.8, -6.4);

  // Protective vertical steel landing railings on the +X drop side
  for (const ly of [0, -3.2]) {
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.045, 0.045), woodRailMat);
    rBar.position.set(midX + 0.8, ly + 0.92, zLandingEnd - 0.04);
    group.add(rBar);
    for (let i = 0; i < 9; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.92, 8), railMat);
      p.position.set(midX + 0.12 + i * 0.17, ly + 0.46, zLandingEnd - 0.04);
      group.add(p);
    }
  }

  // ===================== 3 APARTMENT DOORS PER FLOOR + SIGNS + DIAMOND LAMPS =====================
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
    sign.position.set(maxX - 0.02, fy + 1.78, zLandingEnd - 0.55);
    sign.rotation.y = -Math.PI / 2;
    group.add(sign);

    // Warm diamond-shaped ceiling lamp centered on the red landing wall
    const lampShade = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({ color: 0xfff5e0, emissive: 0xffd599, emissiveIntensity: 1.5 })
    );
    lampShade.position.set(midX, fy + 2.34, zStart + 0.09);
    group.add(lampShade);

    const lamp = new THREE.PointLight(0xffe8c2, 1.4, 7.8, 1.6);
    lamp.position.set(midX, fy + 2.32, zLandingEnd + 0.1);
    group.add(lamp);

    // 3 doors on each residential floor (Floor 3 & Floor 2):
    // 1. LEFT neighbor door on the left wall (x = minX)
    // 2. MIDDLE neighbor door straight ahead on the burgundy-red wall (x = 4.18)
    // 3. RIGHT door (x = 5.67) — on Floor 3 this is YOUR real interactive 22G door; on Floor 2 it's a closed neighbor door!
    if (fy >= -3.2) {
      addClosedNeighborDoor(minX + 0.02, fy, zStart + 0.62, Math.PI / 2); // Left door
      addClosedNeighborDoor(4.18, fy, zStart + 0.01, 0); // Middle door
      if (fy < 0) {
        addClosedNeighborDoor(5.67, fy, zStart + 0.01, 0); // Right door on Floor 2
      }
    }
  }

  // Ground floor mailboxes
  const mailboxMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 });
  const mailboxes = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.95), mailboxMat);
  mailboxes.position.set(maxX - 0.1, -6.4 + 1.35, zLandingEnd - 0.5);
  group.add(mailboxes);

  return { group, colliders, surfaces };
}
