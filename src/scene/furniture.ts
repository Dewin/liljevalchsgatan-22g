import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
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

  // ===================== PBR MATERIALS =====================
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f8fa, roughness: 0.34, metalness: 0.02 });
  const glossyWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.09, metalness: 0.08 });
  const greyFabricMat = new THREE.MeshStandardMaterial({
    color: 0xa4acb5,
    roughness: 0.92,
    bumpMap: textures.fabricBump,
    bumpScale: 0.012,
  });
  const lightGreyFabricMat = new THREE.MeshStandardMaterial({
    color: 0xd0d5dc,
    roughness: 0.9,
    bumpMap: textures.fabricBump,
    bumpScale: 0.01,
  });
  const darkGreyFabricMat = new THREE.MeshStandardMaterial({
    color: 0x3b4048,
    roughness: 0.88,
    bumpMap: textures.fabricBump,
    bumpScale: 0.012,
  });
  const pinkPillowMat = new THREE.MeshStandardMaterial({
    color: 0xe6c3cf,
    roughness: 0.94,
    bumpMap: textures.fabricBump,
    bumpScale: 0.014,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xeef3f8, metalness: 0.96, roughness: 0.09 });
  const blackMetalMat = new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.28, metalness: 0.65 });
  const darkWoodDeskMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.42, metalness: 0.08 });
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x090b0f, roughness: 0.05, metalness: 0.72 });
  const monitorGlowMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    emissive: 0x1e293b,
    emissiveIntensity: 0.45,
    roughness: 0.06,
    metalness: 0.5,
  });
  const marbleMat = new THREE.MeshStandardMaterial({ map: textures.marble, roughness: 0.16, metalness: 0.06 });
  const plantGreenMat = new THREE.MeshStandardMaterial({ color: 0x2f6333, roughness: 0.62 });
  const plantLightGreenMat = new THREE.MeshStandardMaterial({ color: 0x458042, roughness: 0.68 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.95 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xe2e6eb, roughness: 0.45 });
  const curtainMat = new THREE.MeshStandardMaterial({
    map: textures.curtainPattern,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const woodLightMat = new THREE.MeshStandardMaterial({ color: 0xd6b084, roughness: 0.62 });
  const saunaBenchMat = new THREE.MeshStandardMaterial({ map: textures.saunaWood, roughness: 0.66 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xe8f0f8, metalness: 0.98, roughness: 0.02 });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });

  const tvLedMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x2563eb,
    emissiveIntensity: 1.0,
    roughness: 0.18,
  });

  const irPanels = new THREE.MeshStandardMaterial({
    color: 0x3a2018,
    emissive: 0xd9480f,
    emissiveIntensity: 1.0,
    roughness: 0.45,
  });

  // ===================== GEOMETRY HELPERS =====================
  function rbox(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    radius = 0.03,
    collide = false,
    parent: THREE.Object3D = group
  ): THREE.Mesh {
    const r = Math.min(radius, w * 0.42, h * 0.42, d * 0.42);
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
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

  function box(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    collide = false,
    parent: THREE.Object3D = group
  ): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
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

  /** Realistic 3D Pleated Curtain with sinusoidal cloth folds + chrome rod */
  function addPleatedCurtain(x: number, z: number, width: number, height: number, axis: 'x' | 'z') {
    const segsX = 24;
    const segsY = 6;
    const geo = new THREE.PlaneGeometry(width, height, segsX, segsY);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const wave = Math.sin((px / width) * Math.PI * 10) * 0.042;
      const drape = 1.0 + (0.5 - py / height) * 0.25;
      pos.setZ(i, wave * drape);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, curtainMat);
    mesh.position.set(x, height / 2 + 0.06, z);
    if (axis === 'z') mesh.rotation.y = Math.PI / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  function addCurtainRod(x1: number, z1: number, x2: number, z2: number, y = CEILING_HEIGHT - 0.14) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 12), chromeMat);
    rod.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    if (Math.abs(x2 - x1) > Math.abs(z2 - z1)) {
      rod.rotation.z = Math.PI / 2;
    } else {
      rod.rotation.x = Math.PI / 2;
    }
    group.add(rod);
  }

  /** Sculpted realistic indoor plant with curved stems & layered leaves */
  function addPlant(x: number, y: number, z: number, scale = 1) {
    const pGroup = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.1 * scale, 0.24 * scale, 20), potMat);
    pot.position.y = 0.12 * scale;
    pot.castShadow = true;
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.13 * scale, 16), soilMat);
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.235 * scale;
    pGroup.add(pot, soil);

    const stemCount = scale > 1.2 ? 12 : 7;
    for (let i = 0; i < stemCount; i++) {
      const angle = (i / stemCount) * Math.PI * 2 + (i % 2) * 0.25;
      const tier = (i % 3) / 2;
      const h = (0.28 + tier * 0.34) * scale;
      const spread = (0.09 + tier * 0.1) * scale;

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006 * scale, 0.01 * scale, h, 6), plantGreenMat);
      stem.position.set(Math.cos(angle) * spread * 0.45, 0.2 * scale + h * 0.42, Math.sin(angle) * spread * 0.45);
      stem.rotation.z = -Math.cos(angle) * 0.32;
      stem.rotation.x = Math.sin(angle) * 0.32;
      pGroup.add(stem);

      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.1 * scale, 10, 8),
        i % 2 === 0 ? plantGreenMat : plantLightGreenMat
      );
      leaf.scale.set(0.75, 0.16, 1.55);
      leaf.position.set(Math.cos(angle) * spread, 0.22 * scale + h * 0.85, Math.sin(angle) * spread);
      leaf.rotation.y = -angle + Math.PI / 2;
      leaf.rotation.x = 0.28;
      leaf.castShadow = true;
      pGroup.add(leaf);
    }
    pGroup.position.set(x, y, z);
    group.add(pGroup);
  }

  /** Sculpted Ergonomic Office Chair (exact match to vardagsrum-1.webp: 5-star caster wheels, pneumatic pole, contoured black seat, curved light-grey/black backrest, armrests!) */
  function addErgonomicOfficeChair(x: number, z: number, rotY: number) {
    const chair = new THREE.Group();
    chair.position.set(x, 0, z);
    chair.rotation.y = rotY;

    // 5-star base with individual arms & dual caster wheels
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.07, 16), blackMetalMat);
    hub.position.y = 0.09;
    chair.add(hub);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.3), blackMetalMat);
      arm.position.set(Math.sin(a) * 0.15, 0.08, Math.cos(a) * 0.15);
      arm.rotation.y = a;
      arm.rotation.x = 0.08;
      arm.castShadow = true;
      chair.add(arm);

      // Wheel caster fork + wheel
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.032, 14), blackMetalMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.rotation.y = a;
      wheel.position.set(Math.sin(a) * 0.28, 0.028, Math.cos(a) * 0.28);
      chair.add(wheel);
    }

    // Pneumatic chrome/black gas lift cylinder
    const liftOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.24, 16), blackMetalMat);
    liftOuter.position.y = 0.22;
    const liftChrome = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 16), chromeMat);
    liftChrome.position.y = 0.36;
    const mech = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.07, 0.24, 2, 0.015), blackMetalMat);
    mech.position.y = 0.43;
    chair.add(liftOuter, liftChrome, mech);

    // Contoured padded black seat cushion
    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.49, 0.085, 0.47, 4, 0.035), darkGreyFabricMat);
    seat.position.set(0, 0.49, 0.01);
    seat.castShadow = true;
    seat.receiveShadow = true;
    chair.add(seat);

    // Spine bracket connecting seat to backrest
    const spine = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.26, 0.045, 2, 0.015), blackMetalMat);
    spine.position.set(0, 0.56, 0.24);
    spine.rotation.x = -0.18;
    chair.add(spine);

    // Two-tone contoured backrest (lower dark band + upper light-grey linen shell — exact match to vardagsrum-1.webp!)
    const backLower = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.2, 0.055, 4, 0.022), darkGreyFabricMat);
    backLower.position.set(0, 0.69, 0.235);
    backLower.rotation.x = -0.09;
    backLower.castShadow = true;
    chair.add(backLower);

    const backUpper = new THREE.Mesh(new RoundedBoxGeometry(0.43, 0.42, 0.055, 4, 0.025), lightGreyFabricMat);
    backUpper.position.set(0, 0.96, 0.26);
    backUpper.rotation.x = -0.07;
    backUpper.castShadow = true;
    backUpper.receiveShadow = true;
    chair.add(backUpper);

    // Sculpted armrests (left & right)
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.04), blackMetalMat);
      post.position.set(side * 0.265, 0.57, 0.03);
      const pad = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.032, 0.25, 3, 0.012), blackMetalMat);
      pad.position.set(side * 0.265, 0.68, 0.01);
      chair.add(post, pad);
    }

    group.add(chair);
    colliders.push({ minX: x - 0.3, maxX: x + 0.3, minZ: z - 0.3, maxZ: z + 0.3, active: true });
  }

  /** Sculpted Motorized Standing Desk + Monitor + Keyboard + Mouse (matches vardagsrum-1.webp) */
  function addStandingDeskSetup(x: number, z: number) {
    const desk = new THREE.Group();
    desk.position.set(x, 0, z);

    // Slim beveled desktop
    rbox(1.38, 0.035, 0.72, 0, 0.75, 0, darkWoodDeskMat, 0.01, false, desk);

    // Motorized T-shaped steel legs with horizontal feet & crossbar
    for (const lx of [-0.56, 0.56]) {
      // Foot bar on floor
      rbox(0.07, 0.03, 0.62, lx, 0.015, 0, blackMetalMat, 0.008, false, desk);
      // Lower leg column
      rbox(0.065, 0.42, 0.065, lx, 0.23, 0, blackMetalMat, 0.008, false, desk);
      // Upper telescopic column
      rbox(0.055, 0.32, 0.055, lx, 0.58, 0, blackMetalMat, 0.006, false, desk);
    }
    // Under-desk steel frame beam
    box(1.12, 0.04, 0.05, 0, 0.71, 0, blackMetalMat, false, desk);

    // Widescreen slim-bezel monitor on sleek stand
    rbox(0.24, 0.015, 0.19, 0, 0.775, -0.18, blackMetalMat, 0.005, false, desk); // base
    box(0.055, 0.22, 0.025, 0, 0.89, -0.22, blackMetalMat, false, desk); // neck
    rbox(0.68, 0.4, 0.028, 0, 1.04, -0.19, blackMetalMat, 0.008, false, desk); // chassis
    const display = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.37), monitorGlowMat);
    display.position.set(0, 1.04, -0.174);
    desk.add(display);

    // Mousepad, mechanical keyboard & wireless mouse
    rbox(0.75, 0.005, 0.32, -0.02, 0.77, 0.1, darkGreyFabricMat, 0.002, false, desk);
    rbox(0.36, 0.02, 0.13, -0.08, 0.782, 0.1, blackMetalMat, 0.005, false, desk);
    rbox(0.065, 0.028, 0.11, 0.22, 0.784, 0.11, blackMetalMat, 0.012, false, desk);

    group.add(desk);
    colliders.push({ minX: x - 0.7, maxX: x + 0.7, minZ: z - 0.38, maxZ: z + 0.38, active: true });
  }

  function addBulb(x: number, y: number, z: number, radius = 0.06, color = 0xfff5e0) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.55,
      roughness: 0.16,
    });
    lampBulbs.push(mat);
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 14), mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }

  // =========================================================================
  // 1. VARDAGSRUM (x: 0..5.20, z: 0..3.75)
  // =========================================================================
  // Sculpted Grey U-Sofa with individual rounded seat cushions, armrests & pillows
  // Sofa base frame + legs
  rbox(2.92, 0.18, 0.92, 1.72, 0.13, 0.55, greyFabricMat, 0.03, true);
  rbox(0.9, 0.18, 0.95, 0.72, 0.13, 1.48, greyFabricMat, 0.03, true);
  rbox(0.86, 0.18, 0.82, 2.74, 0.13, 1.42, greyFabricMat, 0.03, true);
  // Individual plush seat cushions
  for (const sx of [0.72, 1.4, 2.06, 2.74]) {
    rbox(0.65, 0.18, 0.82, sx, 0.31, 0.59, greyFabricMat, 0.055);
  }
  rbox(0.86, 0.18, 0.96, 0.72, 0.31, 1.48, greyFabricMat, 0.055);
  rbox(0.84, 0.18, 0.84, 2.74, 0.31, 1.42, greyFabricMat, 0.055);
  // Backrests & adjustable headrests
  rbox(2.92, 0.48, 0.22, 1.72, 0.62, 0.18, greyFabricMat, 0.05);
  for (const hx of [0.85, 1.42, 2.02, 2.6]) {
    rbox(0.48, 0.18, 0.14, hx, 0.92, 0.2, greyFabricMat, 0.045);
  }
  // Angled throw pillows
  const p1 = rbox(0.36, 0.34, 0.14, 1.22, 0.56, 0.36, darkGreyFabricMat, 0.05);
  p1.rotation.set(-0.22, 0.2, 0.08);
  const p2 = rbox(0.36, 0.34, 0.14, 2.24, 0.56, 0.36, darkGreyFabricMat, 0.05);
  p2.rotation.set(-0.22, -0.18, -0.06);
  const p3 = rbox(0.34, 0.32, 0.13, 1.45, 0.54, 0.38, lightGreyFabricMat, 0.05);
  p3.rotation.set(-0.25, -0.1, 0.05);

  // Textured Rug + Sculpted Marble Coffee Table with decorative vase
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.5),
    new THREE.MeshStandardMaterial({
      color: 0xd9dde2,
      roughness: 0.96,
      bumpMap: textures.fabricBump,
      bumpScale: 0.015,
    })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(1.75, 0.008, 1.78);
  rug.receiveShadow = true;
  group.add(rug);

  rbox(1.18, 0.055, 0.68, 1.75, 0.45, 1.78, marbleMat, 0.02, true);
  rbox(0.32, 0.42, 0.4, 1.75, 0.21, 1.78, new THREE.MeshStandardMaterial({ color: 0xb0b7c0, roughness: 0.45 }), 0.025);
  // Ceramic vase + pampas reeds on coffee table
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.24, 16), glossyWhiteMat);
  vase.position.set(1.75, 0.59, 1.78);
  group.add(vase);

  // Two high-res framed paintings above sofa
  function addFramedArt(tex: THREE.Texture, x: number, y: number, z: number, w: number, h: number) {
    const frame = new THREE.Mesh(new RoundedBoxGeometry(w + 0.07, h + 0.07, 0.036, 2, 0.006), glossyWhiteMat);
    frame.position.set(x, y, z);
    frame.castShadow = true;
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22 })
    );
    art.position.set(x, y, z + 0.02);
    group.add(frame, art);
  }
  addFramedArt(textures.paintingLeft, 1.38, 1.66, 0.025, 0.6, 0.84);
  addFramedArt(textures.paintingRight, 2.18, 1.66, 0.025, 0.66, 0.84);

  // 5-globe chrome arc lamp
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 24), marbleMat);
  lampBase.position.set(0.28, 0.025, 0.28);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 1.9, 12), chromeMat);
  lampPole.position.set(0.28, 0.98, 0.28);
  group.add(lampBase, lampPole);
  for (let i = 0; i < 4; i++) {
    addBulb(0.42 + i * 0.14, 1.76 + (i % 2) * 0.14, 0.42 + i * 0.08, 0.055, 0xfff8eb);
  }

  // Glossy White TV Bench with Blue LED Strip + Slim Bezel TV
  rbox(1.98, 0.4, 0.44, 1.95, 0.21, 3.44, glossyWhiteMat, 0.018, true);
  box(1.9, 0.085, 0.035, 1.95, 0.27, 3.22, tvLedMat);
  rbox(0.54, 0.025, 0.22, 1.95, 0.425, 3.46, chromeMat, 0.008);
  rbox(1.4, 0.8, 0.035, 1.95, 0.86, 3.48, blackMetalMat, 0.008);
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.76), screenMat);
  tvScreen.position.set(1.95, 0.86, 3.461);
  tvScreen.rotation.y = Math.PI;
  group.add(tvScreen);

  addPlant(0.36, 0, 3.35, 1.75);

  // Standing desk + sculpted ergonomic office chair!
  addStandingDeskSetup(4.05, 0.46);
  addErgonomicOfficeChair(4.05, 1.08, 0.18);

  // 3D Pleated Curtains + Chrome Curtain Rods
  addCurtainRod(0.08, 0.7, 0.08, 3.55);
  addPleatedCurtain(0.08, 0.88, 0.42, 2.48, 'z');
  addPleatedCurtain(0.08, 3.38, 0.38, 2.48, 'z');
  addCurtainRod(2.42, 0.08, 4.78, 0.08);
  addPleatedCurtain(2.6, 0.08, 0.4, 2.48, 'x');
  addPleatedCurtain(4.6, 0.08, 0.4, 2.48, 'x');
  addBulb(2.15, CEILING_HEIGHT - 0.18, 1.85, 0.11, 0xfff8e7);

  // =========================================================================
  // 2. KÖK (x: 6.90..10.05, z: 0..3.35)
  // =========================================================================
  rbox(2.38, 0.88, 0.6, 8.15, 0.44, 0.31, whiteMat, 0.01, true);
  rbox(0.6, 0.88, 1.25, 7.26, 0.44, 1.22, whiteMat, 0.01, true);
  // Subtle cabinet drawer seam lines & chrome pulls
  for (const cx of [7.55, 8.15, 8.75]) {
    box(0.006, 0.84, 0.01, cx, 0.44, 0.612, seamMat);
    box(0.14, 0.014, 0.02, cx + 0.28, 0.76, 0.62, chromeMat);
  }
  rbox(2.4, 0.04, 0.62, 8.15, 0.9, 0.31, marbleMat, 0.008);
  rbox(0.62, 0.04, 1.27, 7.26, 0.9, 1.22, marbleMat, 0.008);
  box(2.38, 0.56, 0.02, 8.15, 1.2, 0.02, marbleMat);
  box(0.02, 0.56, 1.82, 6.97, 1.2, 0.94, marbleMat);
  rbox(2.38, 1.08, 0.36, 8.15, 2.02, 0.19, whiteMat, 0.008);
  for (const cx of [7.55, 8.15, 8.75]) {
    box(0.006, 1.04, 0.01, cx, 2.02, 0.372, seamMat);
  }

  // Tall oven/micro unit
  rbox(0.64, CEILING_HEIGHT - 0.06, 0.62, 9.68, (CEILING_HEIGHT - 0.06) / 2, 0.32, whiteMat, 0.01, true);
  rbox(0.56, 0.56, 0.035, 9.68, 1.18, 0.635, screenMat, 0.008);
  box(0.46, 0.02, 0.035, 9.68, 1.4, 0.66, chromeMat); // oven handle
  rbox(0.56, 0.38, 0.035, 9.68, 1.68, 0.635, screenMat, 0.008);

  // Cooktop + angled black hood
  rbox(0.52, 0.02, 0.62, 7.26, 0.925, 1.15, screenMat, 0.004);
  const hood = new THREE.Mesh(new RoundedBoxGeometry(0.45, 0.52, 0.68, 3, 0.015), screenMat);
  hood.position.set(7.18, 1.72, 1.15);
  hood.rotation.z = -0.35;
  hood.castShadow = true;
  group.add(hood);
  box(0.24, 0.72, 0.28, 7.08, 2.26, 1.15, blackMetalMat);

  // Letterboard + candles
  const lb = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.48),
    new THREE.MeshStandardMaterial({ map: textures.kitchenLetterboard, roughness: 0.38 })
  );
  lb.position.set(7.01, 1.16, 1.62);
  lb.rotation.y = Math.PI / 2;
  group.add(lb);

  for (const [cx, cz, ch] of [
    [7.22, 1.56, 0.28],
    [7.26, 1.66, 0.22],
  ]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, ch, 12), glossyWhiteMat);
    stick.position.set(cx, 0.92 + ch / 2, cz);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), flameMat);
    flame.scale.set(0.7, 1.6, 0.7);
    flame.position.set(cx, 0.93 + ch + 0.02, cz);
    candleFlames.push(flame);
    group.add(stick, flame);
  }

  // Sink + matte black curved faucet
  rbox(0.56, 0.02, 0.42, 8.2, 0.922, 0.32, chromeMat, 0.004);
  box(0.028, 0.32, 0.028, 8.2, 1.08, 0.14, blackMetalMat);
  box(0.028, 0.028, 0.16, 8.2, 1.24, 0.21, blackMetalMat);

  // Fridge/freezer + pantry
  rbox(0.95, CEILING_HEIGHT - 0.08, 0.62, 7.45, (CEILING_HEIGHT - 0.08) / 2, 2.98, whiteMat, 0.01, true);

  // Dining table + 4 detailed white Scandinavian chairs
  rbox(0.8, 0.045, 1.24, 9.42, 0.75, 2.28, glossyWhiteMat, 0.014, true);
  for (const [lx, lz] of [
    [9.07, 1.71],
    [9.77, 1.71],
    [9.07, 2.85],
    [9.77, 2.85],
  ]) {
    box(0.045, 0.74, 0.045, lx, 0.37, lz, whiteMat);
  }
  for (const cz of [2.0, 2.56]) {
    // Left chairs with 4 legs + slatted backrest
    rbox(0.4, 0.04, 0.4, 8.88, 0.46, cz, whiteMat, 0.012, true);
    for (const [clx, clz] of [
      [-0.17, -0.17],
      [0.17, -0.17],
      [-0.17, 0.17],
      [0.17, 0.17],
    ]) {
      box(0.032, 0.45, 0.032, 8.88 + clx, 0.225, cz + clz, whiteMat);
    }
    rbox(0.035, 0.48, 0.4, 8.7, 0.7, cz, whiteMat, 0.01);
    // Right chairs
    rbox(0.4, 0.04, 0.4, 9.9, 0.46, cz, whiteMat, 0.012);
  }
  const kLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, transparent: true, opacity: 0.9 })
  );
  kLamp.position.set(9.38, 1.98, 2.28);
  group.add(kLamp);
  addBulb(9.38, 1.98, 2.28, 0.09, 0xfff5dc);

  // =========================================================================
  // 3. SOVRUM VÄNSTER (x: 0..4.00, z: 3.75..6.45)
  // =========================================================================
  const wavePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.86, CEILING_HEIGHT - 0.04),
    new THREE.MeshStandardMaterial({
      map: textures.waveWall,
      normalMap: textures.waveWallNormal,
      normalScale: new THREE.Vector2(1.6, 1.6),
      roughness: 0.58,
    })
  );
  wavePlane.position.set(1.98, CEILING_HEIGHT / 2, 3.82);
  wavePlane.receiveShadow = true;
  group.add(wavePlane);

  rbox(1.88, 1.15, 0.14, 1.75, 0.62, 3.92, greyFabricMat, 0.04, true);
  rbox(1.84, 0.48, 2.04, 1.75, 0.24, 4.95, greyFabricMat, 0.055, true);
  rbox(0.44, 0.28, 0.18, 1.25, 0.6, 4.18, whiteMat, 0.06);
  rbox(0.44, 0.28, 0.18, 1.75, 0.6, 4.24, pinkPillowMat, 0.06);
  rbox(0.44, 0.28, 0.18, 2.25, 0.6, 4.18, pinkPillowMat, 0.06);
  rbox(0.44, 0.48, 0.38, 2.96, 0.24, 4.08, whiteMat, 0.015, true);

  // IKEA PS 2014 pendant lamp
  const psLamp = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.22, 1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, flatShading: true })
  );
  psLamp.position.set(1.95, CEILING_HEIGHT - 0.48, 5.1);
  group.add(psLamp);
  addBulb(1.95, CEILING_HEIGHT - 0.48, 5.1, 0.12, 0xffb36b);

  rbox(1.06, 0.62, 0.035, 1.85, 1.55, 6.41, screenMat, 0.006);
  addCurtainRod(0.08, 4.12, 0.08, 6.08);
  addPleatedCurtain(0.08, 4.28, 0.36, 2.48, 'z');
  addPleatedCurtain(0.08, 5.9, 0.36, 2.48, 'z');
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

  rbox(0.54, CEILING_HEIGHT - 0.08, 1.82, 7.19, (CEILING_HEIGHT - 0.08) / 2, 5.46, whiteMat, 0.01, true);
  box(0.02, CEILING_HEIGHT - 0.16, 0.88, 7.47, (CEILING_HEIGHT - 0.08) / 2, 5.01, mirrorMat);
  box(0.02, CEILING_HEIGHT - 0.16, 0.88, 7.47, (CEILING_HEIGHT - 0.08) / 2, 5.91, mirrorMat);
  box(0.03, CEILING_HEIGHT - 0.1, 0.03, 7.48, (CEILING_HEIGHT - 0.08) / 2, 5.46, chromeMat);

  rbox(
    1.52,
    0.46,
    2.02,
    9.22,
    0.23,
    4.46,
    new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.9, bumpMap: textures.fabricBump, bumpScale: 0.01 }),
    0.055,
    true
  );
  rbox(0.44, 0.24, 0.22, 9.6, 0.56, 3.65, pinkPillowMat, 0.055);
  rbox(0.44, 0.24, 0.22, 9.1, 0.56, 3.65, darkGreyFabricMat, 0.055);
  rbox(0.44, 0.24, 0.22, 8.65, 0.56, 3.65, pinkPillowMat, 0.055);

  const domeLamp = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 24), glossyWhiteMat);
  domeLamp.position.set(8.55, CEILING_HEIGHT - 0.45, 4.95);
  group.add(domeLamp);
  addBulb(8.55, CEILING_HEIGHT - 0.55, 4.95, 0.07, 0xfff5dd);

  addCurtainRod(9.96, 3.62, 9.96, 5.6);
  addPleatedCurtain(9.96, 3.78, 0.36, 2.48, 'z');
  addPleatedCurtain(9.96, 5.42, 0.36, 2.48, 'z');

  // =========================================================================
  // 5. BASTU (1x1m INFRARÖD BASTU — EXACT MATCH TO bastu-1.webp!)
  // =========================================================================
  // Wooden outer cabin frame + top header with 2 built-in warm downlight spotlights!
  rbox(0.98, 0.14, 0.12, 4.54, 2.18, 5.2, saunaBenchMat, 0.01);
  addBulb(4.32, 2.1, 5.22, 0.035, 0xffe7b8);
  addBulb(4.78, 2.1, 5.22, 0.035, 0xffe7b8);
  // Slatted wooden bench + heater guards
  rbox(0.92, 0.06, 0.44, 4.54, 0.46, 6.18, saunaBenchMat, 0.012, true);
  box(0.92, 0.42, 0.04, 4.54, 0.22, 5.98, saunaBenchMat);
  rbox(0.72, 0.78, 0.03, 4.54, 1.15, 6.41, irPanels, 0.008);
  rbox(0.03, 0.78, 0.62, 4.09, 1.15, 5.82, irPanels, 0.008);
  rbox(0.68, 0.28, 0.025, 4.54, 0.25, 5.95, irPanels, 0.008);
  for (let i = -3; i <= 3; i++) {
    box(0.025, 0.82, 0.015, 4.54 + i * 0.1, 1.15, 6.38, woodLightMat);
  }
  rbox(0.02, 0.16, 0.1, 4.99, 1.45, 5.52, blackMetalMat, 0.005);
  box(0.025, 0.04, 0.06, 4.985, 1.48, 5.52, new THREE.MeshBasicMaterial({ color: 0xff3b30 }));

  // =========================================================================
  // 6. HALL (EXACT MATCH TO hall-1.webp & hall-2.webp!)
  // =========================================================================
  // Floor-to-ceiling MIRROR sliding wardrobe doors along right wall!
  rbox(0.55, CEILING_HEIGHT - 0.08, 1.82, 6.51, (CEILING_HEIGHT - 0.08) / 2, 5.48, whiteMat, 0.01, true);
  box(0.02, CEILING_HEIGHT - 0.14, 0.88, 6.23, (CEILING_HEIGHT - 0.08) / 2, 5.02, mirrorMat);
  box(0.02, CEILING_HEIGHT - 0.14, 0.88, 6.23, (CEILING_HEIGHT - 0.08) / 2, 5.94, mirrorMat);
  box(0.03, CEILING_HEIGHT - 0.1, 0.03, 6.22, (CEILING_HEIGHT - 0.08) / 2, 5.48, whiteMat);

  // Black metal wall-mounted coat rack + small white radiator right inside entrance (hall-1.webp!)
  rbox(0.24, 0.03, 0.72, 5.26, 1.72, 5.82, blackMetalMat, 0.006);
  box(0.025, 0.28, 0.025, 5.16, 1.6, 5.52, blackMetalMat);
  box(0.025, 0.28, 0.025, 5.16, 1.6, 6.12, blackMetalMat);
  // Small hallway radiator below coat rack
  rbox(0.08, 0.52, 0.42, 5.19, 0.42, 5.95, whiteMat, 0.01);

  // Subtle Scandinavian white light switches next to doorways
  for (const [sx, sy, sz, rotY] of [
    [5.12, 1.08, 2.42, -Math.PI / 2],
    [6.82, 1.08, 1.85, Math.PI],
    [4.12, 1.08, 5.13, Math.PI],
    [6.92, 1.08, 3.45, Math.PI / 2],
  ]) {
    const sw = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.08, 0.018, 2, 0.004), glossyWhiteMat);
    sw.position.set(sx, sy, sz);
    sw.rotation.y = rotY;
    group.add(sw);
  }
  addBulb(5.95, CEILING_HEIGHT - 0.08, 3.1, 0.055, 0xfff4d6);
  addBulb(5.72, CEILING_HEIGHT - 0.08, 5.1, 0.055, 0xfff4d6);

  // =========================================================================
  // 7. BADRUM (EXACT MATCH TO badrum-1.webp!)
  // =========================================================================
  // Curved glass shower enclosure on the left
  const showerGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.04,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const showerCurve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 2.02, 24, 1, true, 0, Math.PI / 2),
    showerGlassMat
  );
  showerCurve.position.set(5.28, 1.01, 0.08);
  group.add(showerCurve);
  // Chrome shower pipe & head + exposed ceiling pipes
  box(0.028, 1.38, 0.028, 5.32, 1.5, 0.46, chromeMat);
  const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 24), chromeMat);
  showerHead.position.set(5.52, 2.16, 0.46);
  const ceilPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.55, 10), chromeMat);
  ceilPipe.rotation.z = Math.PI / 2;
  ceilPipe.position.set(6.05, CEILING_HEIGHT - 0.18, 0.08);
  group.add(showerHead, ceilPipe);

  // White 2-drawer vanity + matte black faucet + backlit LED mirror + dark grey towels!
  rbox(0.42, 0.62, 0.68, 6.62, 0.56, 0.84, glossyWhiteMat, 0.015, true);
  box(0.025, 0.16, 0.025, 6.72, 0.94, 0.84, blackMetalMat); // black faucet
  box(0.09, 0.025, 0.025, 6.68, 1.0, 0.84, blackMetalMat);
  // Backlit LED mirror + top cylindrical lamp bar
  box(0.03, 0.84, 0.66, 6.81, 1.52, 0.84, mirrorMat);
  addBulb(6.77, 2.0, 0.84, 0.05, 0xffffff);
  // Dark grey hanging towels next to mirror
  rbox(0.06, 0.48, 0.24, 6.78, 1.48, 0.34, darkGreyFabricMat, 0.02);
  // Cream woven bathmat on beige tile floor
  rbox(0.55, 0.018, 0.85, 6.08, 0.014, 1.38, lightGreyFabricMat, 0.008);
  // WC (bottom-right)
  rbox(0.56, 0.42, 0.36, 6.52, 0.21, 1.52, glossyWhiteMat, 0.06, true);
  rbox(0.18, 0.46, 0.36, 6.72, 0.62, 1.52, glossyWhiteMat, 0.04);

  // =========================================================================
  // 8. BALKONG (EXACT MATCH TO balkong-1.webp: Glass table, grey wicker chairs, Weber kettle grill, hanging dark planters!)
  // =========================================================================
  const glassTableMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.42,
    roughness: 0.08,
    metalness: 0.1,
  });
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.025, 28), glassTableMat);
  tableTop.position.set(-0.68, 0.72, 1.65);
  const tableRim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.015, 8, 28), chromeMat);
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.set(-0.68, 0.72, 1.65);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.18, 0.7, 16), chromeMat);
  tableLeg.position.set(-0.68, 0.36, 1.65);
  group.add(tableTop, tableRim, tableLeg);
  colliders.push({ minX: -1.02, maxX: -0.35, minZ: 1.3, maxZ: 2.0, active: true });

  // Grey wicker café chairs
  rbox(0.42, 0.05, 0.42, -0.68, 0.45, 2.25, greyFabricMat, 0.02);
  rbox(0.42, 0.42, 0.05, -0.68, 0.66, 2.44, greyFabricMat, 0.02);
  rbox(0.42, 0.05, 0.42, -0.68, 0.45, 1.12, greyFabricMat, 0.02);

  // Iconic Black Weber Kettle Charcoal Grill in the corner!
  const grillBowl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), screenMat);
  grillBowl.position.set(-0.98, 0.74, 1.05);
  const grillHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.03), chromeMat);
  grillHandle.position.set(-0.98, 1.01, 1.05);
  for (const [gx, gz] of [
    [-0.14, -0.1],
    [0.14, -0.1],
    [0, 0.14],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.64, 8), chromeMat);
    leg.position.set(-0.98 + gx, 0.32, 1.05 + gz);
    group.add(leg);
  }
  group.add(grillBowl, grillHandle);

  // 2 Dark Charcoal-Grey Planter Boxes hanging on the black railing (matches balkong-1.webp!)
  rbox(0.2, 0.2, 0.68, -1.24, 1.04, 1.55, blackMetalMat, 0.03);
  rbox(0.2, 0.2, 0.68, -1.24, 1.04, 2.65, blackMetalMat, 0.03);
  addPlant(-1.24, 1.12, 1.55, 0.52);
  addPlant(-1.24, 1.12, 2.65, 0.52);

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
