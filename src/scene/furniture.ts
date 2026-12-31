import * as THREE from 'three';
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

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f8fa, roughness: 0.35 });
  const glossyWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.05 });
  const greyFabricMat = new THREE.MeshStandardMaterial({ color: 0xa6adb6, roughness: 0.92 });
  const darkGreyFabricMat = new THREE.MeshStandardMaterial({ color: 0x525861, roughness: 0.9 });
  const pinkPillowMat = new THREE.MeshStandardMaterial({ color: 0xe6c3cf, roughness: 0.92 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdce2e8, metalness: 0.85, roughness: 0.18 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x1b1f24, roughness: 0.35, metalness: 0.3 });
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.12, metalness: 0.4 });
  const marbleMat = new THREE.MeshStandardMaterial({ map: textures.marble, roughness: 0.25 });
  const plantGreenMat = new THREE.MeshStandardMaterial({ color: 0x3b6e3c, roughness: 0.82 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.65 });
  const curtainMat = new THREE.MeshStandardMaterial({
    map: textures.curtainPattern,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const woodLightMat = new THREE.MeshStandardMaterial({ color: 0xd6b084, roughness: 0.7 });
  const saunaBenchMat = new THREE.MeshStandardMaterial({ map: textures.saunaWood, roughness: 0.72 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xd9e4ec, metalness: 0.92, roughness: 0.06 });

  const tvLedMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x2563eb,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });

  const irPanels = new THREE.MeshStandardMaterial({
    color: 0x3a2018,
    emissive: 0xd9480f,
    emissiveIntensity: 0.9,
    roughness: 0.5,
  });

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
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.1 * scale, 0.24 * scale, 10), potMat);
    pot.position.y = 0.12 * scale;
    pGroup.add(pot);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 8, 6), plantGreenMat);
      leaf.scale.set(1, 0.5, 1.5);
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
      emissiveIntensity: 0.4,
      roughness: 0.2,
    });
    lampBulbs.push(mat);
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }

  // =========================================================================
  // 1. VARDAGSRUM (x: 0..5.20, z: 0..3.75)
  // =========================================================================
  // Large grey U-sofa along top wall
  box(2.9, 0.4, 0.92, 1.72, 0.2, 0.55, greyFabricMat, true); // main seat
  box(2.9, 0.45, 0.2, 1.72, 0.62, 0.16, greyFabricMat); // backrest
  box(0.88, 0.4, 0.95, 0.72, 0.2, 1.48, greyFabricMat, true); // left chaise
  box(0.85, 0.4, 0.82, 2.74, 0.2, 1.42, greyFabricMat, true); // right chaise
  // Headrests + throw pillows
  for (const hx of [0.9, 1.48, 2.05, 2.6]) {
    box(0.46, 0.16, 0.14, hx, 0.9, 0.18, greyFabricMat);
  }
  box(0.32, 0.32, 0.12, 1.25, 0.56, 0.35, darkGreyFabricMat);
  box(0.32, 0.32, 0.12, 2.25, 0.56, 0.35, darkGreyFabricMat);

  // Rug + marble coffee table
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.98 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(1.75, 0.006, 1.75);
  group.add(rug);

  box(1.18, 0.05, 0.68, 1.75, 0.46, 1.75, marbleMat, true);
  box(0.32, 0.44, 0.42, 1.75, 0.22, 1.75, new THREE.MeshStandardMaterial({ color: 0xb5bcc4, roughness: 0.6 }));

  // Two real-photo paintings above sofa!
  function addFramedArt(tex: THREE.Texture, x: number, y: number, z: number, w: number, h: number) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.03), whiteMat);
    frame.position.set(x, y, z);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })
    );
    art.position.set(x, y, z + 0.018);
    group.add(frame, art);
  }
  addFramedArt(textures.paintingLeft, 1.38, 1.62, 0.025, 0.58, 0.82);
  addFramedArt(textures.paintingRight, 2.18, 1.62, 0.025, 0.64, 0.82);

  // 5-globe chrome arc lamp behind left sofa corner
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.06, 16), chromeMat);
  lampBase.position.set(0.28, 0.03, 0.28);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.85, 8), chromeMat);
  lampPole.position.set(0.28, 0.95, 0.28);
  group.add(lampBase, lampPole);
  for (let i = 0; i < 4; i++) {
    addBulb(0.42 + i * 0.14, 1.72 + (i % 2) * 0.14, 0.42 + i * 0.08, 0.055, 0xfff8eb);
  }

  // White TV bench with BLUE LED strip + Flatscreen TV (bottom wall z = 3.69)
  box(1.95, 0.42, 0.44, 1.95, 0.21, 3.44, glossyWhiteMat, true);
  // Recessed glowing blue LED niche (iconic detail from vardagsrum-2.webp!)
  box(1.88, 0.09, 0.04, 1.95, 0.27, 3.22, tvLedMat);
  // TV stand + screen
  box(0.55, 0.03, 0.22, 1.95, 0.435, 3.46, chromeMat);
  box(1.36, 0.78, 0.04, 1.95, 0.86, 3.48, screenMat);

  // Tall corner plant next to TV bench & balcony door
  addPlant(0.36, 0, 3.35, 1.75);

  // Standing desk + monitor + office chair by top window (vardagsrum-1.webp)
  box(1.35, 0.04, 0.7, 4.05, 0.76, 0.44, darkGreyFabricMat, true);
  box(0.06, 0.74, 0.55, 3.46, 0.37, 0.44, blackMat);
  box(0.06, 0.74, 0.55, 4.64, 0.37, 0.44, blackMat);
  box(0.62, 0.38, 0.03, 4.05, 1.05, 0.24, screenMat);
  box(0.08, 0.14, 0.08, 4.05, 0.84, 0.24, blackMat);
  // Office chair
  box(0.48, 0.08, 0.48, 4.05, 0.48, 1.05, blackMat, true);
  box(0.46, 0.56, 0.07, 4.05, 0.8, 1.26, greyFabricMat);
  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.24, 0.44, 8), blackMat);
  chairBase.position.set(4.05, 0.22, 1.05);
  group.add(chairBase);

  // Living room curtains & modern chandelier
  box(0.04, 2.28, 0.38, 0.06, 1.22, 0.88, curtainMat);
  box(0.04, 2.28, 0.34, 0.06, 1.22, 3.38, curtainMat);
  box(0.36, 2.28, 0.04, 2.6, 1.22, 0.06, curtainMat);
  box(0.36, 2.28, 0.04, 4.6, 1.22, 0.06, curtainMat);
  addBulb(2.15, 2.32, 1.85, 0.12, 0xfff8e7);

  // =========================================================================
  // 2. KÖK (x: 6.90..10.05, z: 0..3.35)
  // =========================================================================
  // Lower white cabinets (top wall + left wall L-shape)
  box(2.38, 0.88, 0.6, 8.15, 0.44, 0.31, whiteMat, true);
  box(0.6, 0.88, 1.25, 7.26, 0.44, 1.22, whiteMat, true);
  // Marble countertops + splashback
  box(2.4, 0.04, 0.62, 8.15, 0.9, 0.31, marbleMat);
  box(0.62, 0.04, 1.27, 7.26, 0.9, 1.22, marbleMat);
  box(2.38, 0.52, 0.02, 8.15, 1.18, 0.02, marbleMat);
  box(0.02, 0.52, 1.82, 6.97, 1.18, 0.94, marbleMat);

  // Upper matte white cabinets (top wall)
  box(2.38, 0.96, 0.36, 8.15, 1.94, 0.19, whiteMat);

  // Tall oven/micro unit (top-right corner)
  box(0.64, 2.42, 0.62, 9.68, 1.21, 0.32, whiteMat, true);
  box(0.56, 0.56, 0.03, 9.68, 1.18, 0.64, blackMat); // oven
  box(0.56, 0.38, 0.03, 9.68, 1.68, 0.64, blackMat); // microwave

  // Induction cooktop + angled black extractor hood (kok-2.webp)
  box(0.52, 0.02, 0.62, 7.26, 0.925, 1.15, screenMat);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.68), blackMat);
  hood.position.set(7.18, 1.72, 1.15);
  hood.rotation.z = -0.35;
  group.add(hood);
  box(0.24, 0.6, 0.28, 7.08, 2.18, 1.15, blackMat); // chimney

  // Real-photo Kitchen Letterboard ("LILJEVALCHSGATAN 22G VÄLKOMMEN PÅ VISNING") + candles!
  const lb = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.48),
    new THREE.MeshStandardMaterial({ map: textures.kitchenLetterboard, roughness: 0.5 })
  );
  lb.position.set(7.01, 1.16, 1.62);
  lb.rotation.y = Math.PI / 2;
  group.add(lb);

  // Two white taper candles with glowing flames
  for (const [cx, cz, ch] of [
    [7.22, 1.56, 0.28],
    [7.26, 1.66, 0.22],
  ]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, ch, 8), glossyWhiteMat);
    stick.position.set(cx, 0.92 + ch / 2, cz);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), flameMat);
    flame.scale.set(0.7, 1.6, 0.7);
    flame.position.set(cx, 0.93 + ch + 0.02, cz);
    candleFlames.push(flame);
    group.add(stick, flame);
  }

  // Sink + matte black arched faucet
  box(0.56, 0.02, 0.42, 8.2, 0.922, 0.32, chromeMat);
  box(0.03, 0.32, 0.03, 8.2, 1.08, 0.14, blackMat);
  box(0.03, 0.03, 0.16, 8.2, 1.24, 0.21, blackMat);

  // Lower-left K/F (fridge/freezer) + G (pantry) niche
  box(0.95, 2.38, 0.62, 7.45, 1.19, 2.98, whiteMat, true);

  // White dining table + 4 chairs by the east window (kok-3.webp)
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
    // Left chairs
    box(0.4, 0.04, 0.4, 8.88, 0.46, cz, whiteMat, true);
    box(0.04, 0.46, 0.4, 8.7, 0.69, cz, whiteMat);
    // Right chairs
    box(0.4, 0.04, 0.4, 9.9, 0.46, cz, whiteMat);
  }
  // Round patterned kitchen pendant lamp
  const kLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, wireframe: false, transparent: true, opacity: 0.9 })
  );
  kLamp.position.set(9.38, 1.88, 2.28);
  group.add(kLamp);
  addBulb(9.38, 1.88, 2.28, 0.09, 0xfff5dc);

  // =========================================================================
  // 3. SOVRUM VÄNSTER (x: 0..4.00, z: 3.75..6.45)
  // =========================================================================
  // Real-photo 3D Wavy White Accent Wall on top wall (z = 3.82)
  const wavePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.86, 2.46),
    new THREE.MeshStandardMaterial({ map: textures.waveWall, roughness: 0.72 })
  );
  wavePlane.position.set(1.98, 1.25, 3.82);
  group.add(wavePlane);

  // Double bed with grey tufted headboard + quilted bedspread (sovrum-vanster-1.webp)
  box(1.86, 1.15, 0.14, 1.75, 0.62, 3.92, greyFabricMat, true); // headboard
  box(1.82, 0.48, 2.02, 1.75, 0.24, 4.95, greyFabricMat, true); // mattress & grey quilt
  // Fluffy pink & white pillows
  box(0.42, 0.28, 0.18, 1.25, 0.6, 4.18, whiteMat);
  box(0.42, 0.28, 0.18, 1.75, 0.6, 4.24, pinkPillowMat);
  box(0.42, 0.28, 0.18, 2.25, 0.6, 4.18, pinkPillowMat);
  // White nightstand
  box(0.42, 0.48, 0.38, 2.95, 0.24, 4.08, whiteMat, true);

  // IKEA PS 2014 "Death Star" pendant lamp (white outer panels + warm copper center)
  const psLamp = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.22, 1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, flatShading: true })
  );
  psLamp.position.set(1.95, 2.1, 5.1);
  group.add(psLamp);
  addBulb(1.95, 2.1, 5.1, 0.12, 0xffb36b);

  // Wall-mounted TV opposite bed (z = 6.40)
  box(1.05, 0.62, 0.04, 1.85, 1.58, 6.41, screenMat);

  // Curtains & window sill plants
  box(0.04, 2.25, 0.34, 0.06, 1.22, 4.28, curtainMat);
  box(0.04, 2.25, 0.34, 0.06, 1.22, 5.9, curtainMat);
  addPlant(0.12, 0.87, 4.72, 0.45);
  addPlant(0.12, 0.87, 5.12, 0.55);
  addPlant(0.12, 0.87, 5.5, 0.45);

  // =========================================================================
  // 4. SOVRUM HÖGER (x: 6.85..10.05, z: 3.35..6.45)
  // =========================================================================
  // Real-photo 3D Knot/Pretzel Mural on bottom wall (z = 6.43)!
  const knotPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.08, 2.48),
    new THREE.MeshStandardMaterial({ map: textures.knotMural, roughness: 0.8 })
  );
  knotPlane.position.set(8.48, 1.25, 6.43);
  knotPlane.rotation.y = Math.PI;
  group.add(knotPlane);

  // Sliding Mirror Wardrobe along left wall (x: 6.92..7.46, z: 4.55..6.35)
  box(0.54, 2.38, 1.82, 7.19, 1.19, 5.46, whiteMat, true);
  // Two reflective mirror sliding doors with aluminum frame
  box(0.02, 2.3, 0.88, 7.47, 1.19, 5.01, mirrorMat);
  box(0.02, 2.3, 0.88, 7.47, 1.19, 5.91, mirrorMat);
  box(0.03, 2.36, 0.03, 7.48, 1.19, 5.46, chromeMat);

  // Bed in upper-right corner next to window (sovrum-hoger-1.webp)
  box(1.52, 0.46, 2.02, 9.22, 0.23, 4.46, new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.9 }), true);
  box(0.42, 0.24, 0.22, 9.6, 0.56, 3.65, pinkPillowMat);
  box(0.42, 0.24, 0.22, 9.1, 0.56, 3.65, darkGreyFabricMat);
  box(0.42, 0.24, 0.22, 8.65, 0.56, 3.65, pinkPillowMat);

  // White dome ceiling lamp + curtains
  const domeLamp = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 16), glossyWhiteMat);
  domeLamp.position.set(8.55, 2.08, 4.95);
  group.add(domeLamp);
  addBulb(8.55, 1.98, 4.95, 0.07, 0xfff5dd);

  box(0.04, 2.25, 0.34, 9.98, 1.22, 3.78, curtainMat);
  box(0.04, 2.25, 0.34, 9.98, 1.22, 5.42, curtainMat);

  // =========================================================================
  // 5. BASTU (1x1m INFRARÖD BASTU — NO STONE STOVE!) (x: 4.06..5.02, z: 5.26..6.42)
  // =========================================================================
  // Slatted wooden bench along back wall
  box(0.92, 0.06, 0.44, 4.54, 0.46, 6.18, saunaBenchMat, true);
  box(0.92, 0.42, 0.04, 4.54, 0.22, 5.98, saunaBenchMat); // bench front skirt

  // Infrared Carbon/Ceramic Heating Panels (warm amber-red glow, no stove!)
  // Back wall IR panel
  box(0.72, 0.78, 0.03, 4.54, 1.15, 6.41, irPanels);
  // Left wall IR panel
  box(0.03, 0.78, 0.62, 4.09, 1.15, 5.82, irPanels);
  // Lower calf IR panel built into front of bench
  box(0.68, 0.28, 0.025, 4.54, 0.25, 5.95, irPanels);
  // Wooden safety slats in front of back IR panel
  for (let i = -3; i <= 3; i++) {
    box(0.025, 0.82, 0.015, 4.54 + i * 0.1, 1.15, 6.38, woodLightMat);
  }
  // Digital IR control panel on right wall
  box(0.02, 0.16, 0.1, 4.99, 1.45, 5.52, blackMat);
  box(0.025, 0.04, 0.06, 4.985, 1.48, 5.52, new THREE.MeshBasicMaterial({ color: 0xff3b30 }));

  // =========================================================================
  // 6. HALL (x: 5.08..6.85, z: 1.96..6.45)
  // =========================================================================
  // 3 Built-in white wardrobes along right wall (G, G, G on floor plan)
  box(0.55, 2.38, 1.82, 6.51, 1.19, 5.48, whiteMat, true);
  // Subtle door seam lines & silver handles
  for (const hz of [4.88, 5.48, 6.08]) {
    box(0.02, 0.16, 0.02, 6.22, 1.12, hz, chromeMat);
  }
  // Shoe rack & coat hooks on left side near entrance
  box(0.28, 0.42, 0.78, 5.28, 0.21, 5.82, whiteMat, true);
  box(0.04, 0.1, 0.75, 5.16, 1.65, 5.82, woodLightMat);
  // Hallway mirror
  box(0.02, 1.35, 0.48, 5.16, 1.32, 4.58, mirrorMat);
  addBulb(5.95, 2.42, 3.1, 0.06, 0xfff8eb);
  addBulb(5.72, 2.42, 5.1, 0.06, 0xfff8eb);

  // =========================================================================
  // 7. BADRUM (x: 5.26..6.84, z: 0.06..1.84)
  // =========================================================================
  // Glass walk-in shower enclosure (top-left)
  const showerGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.26,
    roughness: 0.08,
  });
  box(0.03, 2.0, 0.84, 6.12, 1.0, 0.48, showerGlassMat);
  // Chrome rain shower pipe & head
  box(0.03, 1.35, 0.03, 5.32, 1.48, 0.46, chromeMat);
  const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), chromeMat);
  showerHead.position.set(5.52, 2.12, 0.46);
  group.add(showerHead);

  // Vanity sink + illuminated mirror (right wall)
  box(0.42, 0.65, 0.68, 6.62, 0.52, 0.78, glossyWhiteMat, true);
  box(0.04, 0.82, 0.64, 6.81, 1.48, 0.78, mirrorMat);
  // WC (bottom-right)
  box(0.56, 0.42, 0.36, 6.52, 0.21, 1.48, glossyWhiteMat, true);
  box(0.18, 0.46, 0.36, 6.72, 0.62, 1.48, glossyWhiteMat);
  addBulb(6.05, 2.42, 0.95, 0.06, 0xf0f9ff);

  // =========================================================================
  // 8. BALKONG (x: -1.30..0, z: 0.88..3.42)
  // =========================================================================
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 20), woodLightMat);
  tableTop.position.set(-0.7, 0.72, 1.42);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.18, 0.7, 10), blackMat);
  tableLeg.position.set(-0.7, 0.36, 1.42);
  group.add(tableTop, tableLeg);
  colliders.push({ minX: -1.0, maxX: -0.4, minZ: 1.12, maxZ: 1.72, active: true });

  // Bistro chairs
  box(0.38, 0.04, 0.38, -0.7, 0.45, 1.98, woodLightMat);
  box(0.38, 0.42, 0.04, -0.7, 0.66, 2.16, woodLightMat);
  // Balcony planter box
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
