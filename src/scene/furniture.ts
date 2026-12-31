import * as THREE from 'three';
import { CEILING_HEIGHT } from '../data/apartmentData';
import { BoxCollider } from '../types';
import { ApartmentTextures } from './textures';

export interface FurnitureResult {
  group: THREE.Group;
  colliders: BoxCollider[];
  eveningEmissives: {
    tvLedMat: THREE.MeshStandardMaterial;
    candleFlames: THREE.Mesh[];
    irPanels: THREE.MeshStandardMaterial;
    lampBulbs: THREE.MeshStandardMaterial[];
  };
}

export function buildFurniture(textures: ApartmentTextures): FurnitureResult {
  const group = new THREE.Group();
  const colliders: BoxCollider[] = [];
  const candleFlames: THREE.Mesh[] = [];
  const lampBulbs: THREE.MeshStandardMaterial[] = [];

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f8fa, roughness: 0.32 });
  const glossyWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, metalness: 0.08 });
  const greyFabricMat = new THREE.MeshStandardMaterial({
    color: 0xa6adb6,
    roughness: 0.9,
    bumpMap: textures.fabricBump,
    bumpScale: 0.008,
  });
  const darkGreyFabricMat = new THREE.MeshStandardMaterial({
    color: 0x525861,
    roughness: 0.88,
    bumpMap: textures.fabricBump,
    bumpScale: 0.008,
  });
  const pinkPillowMat = new THREE.MeshStandardMaterial({
    color: 0xe6c3cf,
    roughness: 0.92,
    bumpMap: textures.fabricBump,
    bumpScale: 0.01,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe5ebf2, metalness: 0.94, roughness: 0.12 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.25, metalness: 0.45 });
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.06, metalness: 0.6 });
  const marbleMat = new THREE.MeshStandardMaterial({ map: textures.marble, roughness: 0.18, metalness: 0.06 });
  const plantGreenMat = new THREE.MeshStandardMaterial({ color: 0x3b6e3c, roughness: 0.78 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.55 });
  const curtainMat = new THREE.MeshStandardMaterial({
    map: textures.curtainPattern,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const woodLightMat = new THREE.MeshStandardMaterial({ color: 0xd6b084, roughness: 0.65 });
  const saunaBenchMat = new THREE.MeshStandardMaterial({ map: textures.saunaWood, roughness: 0.68 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xe2ecf4, metalness: 0.97, roughness: 0.03 });
  const contactShadowMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });

  const tvLedMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x2563eb,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });

  const irPanels = new THREE.MeshStandardMaterial({
    color: 0x3a2018,
    emissive: 0xd9480f,
    emissiveIntensity: 0.95,
    roughness: 0.45,
  });

  function addContactShadow(w: number, d: number, x: number, z: number) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), contactShadowMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.004, z);
    group.add(m);
  }

  function box(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    collide = false
  ): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    if (collide) {
      colliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
        active: true,
      });
    }
    return m;
  }

  function addPlant(x: number, y: number, z: number, scale = 1) {
    const pGroup = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.1 * scale, 0.24 * scale, 14), potMat);
    pot.position.y = 0.12 * scale;
    pGroup.add(pot);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.13 * scale, 10, 8), plantGreenMat);
      leaf.scale.set(1, 0.45, 1.55);
      leaf.position.set(
        Math.cos(angle) * 0.12 * scale,
        (0.28 + (i % 3) * 0.14) * scale,
        Math.sin(angle) * 0.12 * scale
      );
      leaf.rotation.y = angle;
      pGroup.add(leaf);
    }
    pGroup.position.set(x, y, z);
    group.add(pGroup);
  }

  function addBulb(x: number, y: number, z: number, radius = 0.06, color = 0xfff5e0) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.45,
      roughness: 0.18,
    });
    lampBulbs.push(mat);
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 12), mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }

  // =========================================================================
  // 1. VARDAGSRUM (x: 0..5.20, z: 0..3.75)
  // =========================================================================
  addContactShadow(3.1, 1.1, 1.72, 0.55);
  box(2.9, 0.4, 0.92, 1.72, 0.2, 0.55, greyFabricMat, true);
  box(2.9, 0.45, 0.2, 1.72, 0.62, 0.16, greyFabricMat);
  box(0.88, 0.4, 0.95, 0.72, 0.2, 1.48, greyFabricMat, true);
  box(0.85, 0.4, 0.82, 2.74, 0.2, 1.42, greyFabricMat, true);
  for (const hx of [0.9, 1.48, 2.05, 2.6]) {
    box(0.46, 0.16, 0.14, hx, 0.9, 0.18, greyFabricMat);
  }
  box(0.32, 0.32, 0.12, 1.25, 0.56, 0.35, darkGreyFabricMat);
  box(0.32, 0.32, 0.12, 2.25, 0.56, 0.35, darkGreyFabricMat);

  // Rug + marble coffee table
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(2.05, 1.45),
    new THREE.MeshStandardMaterial({
      color: 0xd8dce0,
      roughness: 0.96,
      bumpMap: textures.fabricBump,
      bumpScale: 0.012,
    })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(1.75, 0.008, 1.75);
  group.add(rug);

  addContactShadow(1.22, 0.72, 1.75, 1.75);
  box(1.18, 0.05, 0.68, 1.75, 0.46, 1.75, marbleMat, true);
  box(0.32, 0.44, 0.42, 1.75, 0.22, 1.75, new THREE.MeshStandardMaterial({ color: 0xb5bcc4, roughness: 0.5 }));

  // Two high-res framed paintings above sofa
  function addFramedArt(tex: THREE.Texture, x: number, y: number, z: number, w: number, h: number) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.07, h + 0.07, 0.035), glossyWhiteMat);
    frame.position.set(x, y, z);
    frame.castShadow = true;
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25 })
    );
    art.position.set(x, y, z + 0.02);
    group.add(frame, art);
  }
  addFramedArt(textures.paintingLeft, 1.38, 1.66, 0.025, 0.6, 0.84);
  addFramedArt(textures.paintingRight, 2.18, 1.66, 0.025, 0.66, 0.84);

  // 5-globe chrome arc lamp
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.06, 20), chromeMat);
  lampBase.position.set(0.28, 0.03, 0.28);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.9, 10), chromeMat);
  lampPole.position.set(0.28, 0.98, 0.28);
  group.add(lampBase, lampPole);
  for (let i = 0; i < 4; i++) {
    addBulb(0.42 + i * 0.14, 1.76 + (i % 2) * 0.14, 0.42 + i * 0.08, 0.055, 0xfff8eb);
  }

  // White glossy TV bench with BLUE LED strip + Flatscreen TV
  addContactShadow(2.05, 0.52, 1.95, 3.44);
  box(1.95, 0.42, 0.44, 1.95, 0.21, 3.44, glossyWhiteMat, true);
  box(1.88, 0.09, 0.04, 1.95, 0.27, 3.22, tvLedMat);
  box(0.55, 0.03, 0.22, 1.95, 0.435, 3.46, chromeMat);
  box(1.38, 0.79, 0.04, 1.95, 0.87, 3.48, screenMat);

  addPlant(0.36, 0, 3.35, 1.75);

  // Standing desk + monitor + office chair
  box(1.35, 0.04, 0.7, 4.05, 0.76, 0.44, darkGreyFabricMat, true);
  box(0.06, 0.74, 0.55, 3.46, 0.37, 0.44, blackMat);
  box(0.06, 0.74, 0.55, 4.64, 0.37, 0.44, blackMat);
  box(0.62, 0.38, 0.03, 4.05, 1.05, 0.24, screenMat);
  box(0.08, 0.14, 0.08, 4.05, 0.84, 0.24, blackMat);
  box(0.48, 0.08, 0.48, 4.05, 0.48, 1.05, blackMat, true);
  box(0.46, 0.56, 0.07, 4.05, 0.8, 1.26, greyFabricMat);
  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.24, 0.44, 10), blackMat);
  chairBase.position.set(4.05, 0.22, 1.05);
  group.add(chairBase);

  // Curtains & ceiling chandelier
  box(0.04, 2.42, 0.38, 0.06, 1.32, 0.88, curtainMat);
  box(0.04, 2.42, 0.34, 0.06, 1.32, 3.38, curtainMat);
  box(0.36, 2.42, 0.04, 2.6, 1.32, 0.06, curtainMat);
  box(0.36, 2.42, 0.04, 4.6, 1.32, 0.06, curtainMat);
  addBulb(2.15, CEILING_HEIGHT - 0.18, 1.85, 0.12, 0xfff8e7);

  // =========================================================================
  // 2. KÖK (x: 6.90..10.05, z: 0..3.35)
  // =========================================================================
  box(2.38, 0.88, 0.6, 8.15, 0.44, 0.31, whiteMat, true);
  box(0.6, 0.88, 1.25, 7.26, 0.44, 1.22, whiteMat, true);
  box(2.4, 0.04, 0.62, 8.15, 0.9, 0.31, marbleMat);
  box(0.62, 0.04, 1.27, 7.26, 0.9, 1.22, marbleMat);
  box(2.38, 0.56, 0.02, 8.15, 1.2, 0.02, marbleMat);
  box(0.02, 0.56, 1.82, 6.97, 1.2, 0.94, marbleMat);
  box(2.38, 1.08, 0.36, 8.15, 2.02, 0.19, whiteMat);

  // Tall oven/micro unit
  box(0.64, CEILING_HEIGHT - 0.06, 0.62, 9.68, (CEILING_HEIGHT - 0.06) / 2, 0.32, whiteMat, true);
  box(0.56, 0.56, 0.03, 9.68, 1.18, 0.64, screenMat);
  box(0.56, 0.38, 0.03, 9.68, 1.68, 0.64, screenMat);

  // Cooktop + angled black hood
  box(0.52, 0.02, 0.62, 7.26, 0.925, 1.15, screenMat);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.68), blackMat);
  hood.position.set(7.18, 1.72, 1.15);
  hood.rotation.z = -0.35;
  group.add(hood);
  box(0.24, 0.72, 0.28, 7.08, 2.26, 1.15, blackMat);

  // Real-photo Kitchen Letterboard + candles
  const lb = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.48),
    new THREE.MeshStandardMaterial({ map: textures.kitchenLetterboard, roughness: 0.4 })
  );
  lb.position.set(7.01, 1.16, 1.62);
  lb.rotation.y = Math.PI / 2;
  group.add(lb);

  for (const [cx, cz, ch] of [
    [7.22, 1.56, 0.28],
    [7.26, 1.66, 0.22],
  ]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, ch, 10), glossyWhiteMat);
    stick.position.set(cx, 0.92 + ch / 2, cz);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), flameMat);
    flame.scale.set(0.7, 1.6, 0.7);
    flame.position.set(cx, 0.93 + ch + 0.02, cz);
    candleFlames.push(flame);
    group.add(stick, flame);
  }

  // Sink + matte black faucet
  box(0.56, 0.02, 0.42, 8.2, 0.922, 0.32, chromeMat);
  box(0.03, 0.32, 0.03, 8.2, 1.08, 0.14, blackMat);
  box(0.03, 0.03, 0.16, 8.2, 1.24, 0.21, blackMat);

  // Fridge/freezer + pantry
  box(0.95, CEILING_HEIGHT - 0.08, 0.62, 7.45, (CEILING_HEIGHT - 0.08) / 2, 2.98, whiteMat, true);

  // Dining table + 4 chairs
  addContactShadow(0.95, 1.35, 9.42, 2.28);
  box(0.78, 0.05, 1.22, 9.42, 0.75, 2.28, glossyWhiteMat, true);
  for (const [lx, lz] of [
    [9.08, 1.72],
    [9.76, 1.72],
    [9.08, 2.84],
    [9.76, 2.84],
  ]) {
    box(0.05, 0.74, 0.05, lx, 0.37, lz, whiteMat);
  }
  for (const cz of [2.0, 2.56]) {
    box(0.4, 0.04, 0.4, 8.88, 0.46, cz, whiteMat, true);
    box(0.04, 0.46, 0.4, 8.7, 0.69, cz, whiteMat);
    box(0.4, 0.04, 0.4, 9.9, 0.46, cz, whiteMat);
  }
  const kLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, transparent: true, opacity: 0.9 })
  );
  kLamp.position.set(9.38, 1.98, 2.28);
  group.add(kLamp);
  addBulb(9.38, 1.98, 2.28, 0.09, 0xfff5dc);

  // =========================================================================
  // 3. SOVRUM VÄNSTER (x: 0..4.00, z: 3.75..6.45)
  // =========================================================================
  // High-res 3D Wave Accent Wall with Normal Map so light sculpts the waves!
  const wavePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.86, CEILING_HEIGHT - 0.04),
    new THREE.MeshStandardMaterial({
      map: textures.waveWall,
      normalMap: textures.waveWallNormal,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughness: 0.62,
    })
  );
  wavePlane.position.set(1.98, CEILING_HEIGHT / 2, 3.82);
  wavePlane.receiveShadow = true;
  group.add(wavePlane);

  addContactShadow(1.95, 2.1, 1.75, 4.95);
  box(1.86, 1.15, 0.14, 1.75, 0.62, 3.92, greyFabricMat, true);
  box(1.82, 0.48, 2.02, 1.75, 0.24, 4.95, greyFabricMat, true);
  box(0.42, 0.28, 0.18, 1.25, 0.6, 4.18, whiteMat);
  box(0.42, 0.28, 0.18, 1.75, 0.6, 4.24, pinkPillowMat);
  box(0.42, 0.28, 0.18, 2.25, 0.6, 4.18, pinkPillowMat);
  box(0.42, 0.48, 0.38, 2.95, 0.24, 4.08, whiteMat, true);

  // IKEA PS 2014 "Death Star" pendant lamp
  const psLamp = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.22, 1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, flatShading: true })
  );
  psLamp.position.set(1.95, CEILING_HEIGHT - 0.48, 5.1);
  group.add(psLamp);
  addBulb(1.95, CEILING_HEIGHT - 0.48, 5.1, 0.12, 0xffb36b);

  box(1.05, 0.62, 0.04, 1.85, 1.55, 6.41, screenMat);
  box(0.04, 2.42, 0.34, 0.06, 1.32, 4.28, curtainMat);
  box(0.04, 2.42, 0.34, 0.06, 1.32, 5.9, curtainMat);
  addPlant(0.12, 0.87, 4.72, 0.45);
  addPlant(0.12, 0.87, 5.12, 0.55);
  addPlant(0.12, 0.87, 5.5, 0.45);

  // =========================================================================
  // 4. SOVRUM HÖGER (x: 6.85..10.05, z: 3.35..6.45)
  // =========================================================================
  const knotPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.08, CEILING_HEIGHT - 0.04),
    new THREE.MeshStandardMaterial({ map: textures.knotMural, roughness: 0.72 })
  );
  knotPlane.position.set(8.48, CEILING_HEIGHT / 2, 6.43);
  knotPlane.rotation.y = Math.PI;
  group.add(knotPlane);

  box(0.54, CEILING_HEIGHT - 0.08, 1.82, 7.19, (CEILING_HEIGHT - 0.08) / 2, 5.46, whiteMat, true);
  box(0.02, CEILING_HEIGHT - 0.16, 0.88, 7.47, (CEILING_HEIGHT - 0.08) / 2, 5.01, mirrorMat);
  box(0.02, CEILING_HEIGHT - 0.16, 0.88, 7.47, (CEILING_HEIGHT - 0.08) / 2, 5.91, mirrorMat);
  box(0.03, CEILING_HEIGHT - 0.1, 0.03, 7.48, (CEILING_HEIGHT - 0.08) / 2, 5.46, chromeMat);

  addContactShadow(1.62, 2.1, 9.22, 4.46);
  box(
    1.52,
    0.46,
    2.02,
    9.22,
    0.23,
    4.46,
    new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.88, bumpMap: textures.fabricBump, bumpScale: 0.008 }),
    true
  );
  box(0.42, 0.24, 0.22, 9.6, 0.56, 3.65, pinkPillowMat);
  box(0.42, 0.24, 0.22, 9.1, 0.56, 3.65, darkGreyFabricMat);
  box(0.42, 0.24, 0.22, 8.65, 0.56, 3.65, pinkPillowMat);

  const domeLamp = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 18), glossyWhiteMat);
  domeLamp.position.set(8.55, CEILING_HEIGHT - 0.45, 4.95);
  group.add(domeLamp);
  addBulb(8.55, CEILING_HEIGHT - 0.55, 4.95, 0.07, 0xfff5dd);

  box(0.04, 2.42, 0.34, 9.98, 1.32, 3.78, curtainMat);
  box(0.04, 2.42, 0.34, 9.98, 1.32, 5.42, curtainMat);

  // =========================================================================
  // 5. BASTU (1x1m INFRARÖD BASTU — NO STONE STOVE)
  // =========================================================================
  box(0.92, 0.06, 0.44, 4.54, 0.46, 6.18, saunaBenchMat, true);
  box(0.92, 0.42, 0.04, 4.54, 0.22, 5.98, saunaBenchMat);
  box(0.72, 0.78, 0.03, 4.54, 1.15, 6.41, irPanels);
  box(0.03, 0.78, 0.62, 4.09, 1.15, 5.82, irPanels);
  box(0.68, 0.28, 0.025, 4.54, 0.25, 5.95, irPanels);
  for (let i = -3; i <= 3; i++) {
    box(0.025, 0.82, 0.015, 4.54 + i * 0.1, 1.15, 6.38, woodLightMat);
  }
  box(0.02, 0.16, 0.1, 4.99, 1.45, 5.52, blackMat);
  box(0.025, 0.04, 0.06, 4.985, 1.48, 5.52, new THREE.MeshBasicMaterial({ color: 0xff3b30 }));

  // =========================================================================
  // 6. HALL
  // =========================================================================
  box(0.55, CEILING_HEIGHT - 0.08, 1.82, 6.51, (CEILING_HEIGHT - 0.08) / 2, 5.48, whiteMat, true);
  for (const hz of [4.88, 5.48, 6.08]) {
    box(0.02, 0.16, 0.02, 6.22, 1.12, hz, chromeMat);
  }
  box(0.28, 0.42, 0.78, 5.28, 0.21, 5.82, whiteMat, true);
  box(0.04, 0.1, 0.75, 5.16, 1.65, 5.82, woodLightMat);
  box(0.02, 1.4, 0.48, 5.16, 1.32, 4.58, mirrorMat);
  addBulb(5.95, CEILING_HEIGHT - 0.08, 3.1, 0.06, 0xfff8eb);
  addBulb(5.72, CEILING_HEIGHT - 0.08, 5.1, 0.06, 0xfff8eb);

  // =========================================================================
  // 7. BADRUM
  // =========================================================================
  const showerGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.05,
    metalness: 0.1,
  });
  box(0.03, 2.05, 0.84, 6.12, 1.025, 0.48, showerGlassMat);
  box(0.03, 1.38, 0.03, 5.32, 1.5, 0.46, chromeMat);
  const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 18), chromeMat);
  showerHead.position.set(5.52, 2.16, 0.46);
  group.add(showerHead);

  box(0.42, 0.65, 0.68, 6.62, 0.52, 0.78, glossyWhiteMat, true);
  box(0.04, 0.84, 0.64, 6.81, 1.48, 0.78, mirrorMat);
  box(0.56, 0.42, 0.36, 6.52, 0.21, 1.48, glossyWhiteMat, true);
  box(0.18, 0.46, 0.36, 6.72, 0.62, 1.48, glossyWhiteMat);
  addBulb(6.05, CEILING_HEIGHT - 0.08, 0.95, 0.06, 0xf0f9ff);

  // =========================================================================
  // 8. BALKONG
  // =========================================================================
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24), woodLightMat);
  tableTop.position.set(-0.7, 0.72, 1.42);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.18, 0.7, 12), blackMat);
  tableLeg.position.set(-0.7, 0.36, 1.42);
  group.add(tableTop, tableLeg);
  colliders.push({ minX: -1.0, maxX: -0.4, minZ: 1.12, maxZ: 1.72, active: true });

  box(0.38, 0.04, 0.38, -0.7, 0.45, 1.98, woodLightMat);
  box(0.38, 0.42, 0.04, -0.7, 0.66, 2.16, woodLightMat);
  box(0.18, 0.16, 0.65, -1.2, 0.95, 2.15, whiteMat);
  addPlant(-1.2, 1.0, 2.0, 0.5);
  addPlant(-1.2, 1.0, 2.3, 0.48);

  return {
    group,
    colliders,
    eveningEmissives: {
      tvLedMat,
      candleFlames,
      irPanels,
      lampBulbs,
    },
  };
}
