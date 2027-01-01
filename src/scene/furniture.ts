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

  // ===================== REAL POLY HAVEN PHOTOSCANNED PBR MATERIALS =====================
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf7f8fa,
    normalMap: textures.pbrPlaster.normalMap,
    normalScale: new THREE.Vector2(0.06, 0.06),
    roughness: 0.34,
    metalness: 0.02,
  });
  const glossyWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });
  const greyFabricMat = new THREE.MeshStandardMaterial({
    map: textures.sofaGreyFabric,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: textures.pbrLinen.roughnessMap,
    color: 0xd8dce0,
    roughness: 0.92,
  });
  const quiltedBedMat = new THREE.MeshStandardMaterial({
    map: textures.quiltedBedspread,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.9,
  });
  const checkeredBedMat = new THREE.MeshStandardMaterial({
    map: textures.checkeredBedspread,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.9,
  });
  const lightGreyFabricMat = new THREE.MeshStandardMaterial({
    map: textures.sofaGreyFabric,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    color: 0xedeff2,
    roughness: 0.9,
  });
  const darkGreyFabricMat = new THREE.MeshStandardMaterial({
    map: textures.sofaGreyFabric,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    color: 0x454a52,
    roughness: 0.88,
  });
  const pinkPillowMat = new THREE.MeshStandardMaterial({
    map: textures.fluffyPinkPillow,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.96,
  });
  const polkaPillowMat = new THREE.MeshStandardMaterial({
    map: textures.polkaPillow,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.92,
  });
  const knittedThrowMat = new THREE.MeshStandardMaterial({
    map: textures.knittedThrow,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.96,
  });
  const tuftedHeadboardMat = new THREE.MeshStandardMaterial({
    map: textures.tuftedHeadboard,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.9,
  });
  const wickerMat = new THREE.MeshStandardMaterial({
    map: textures.wickerGrey,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.85,
  });
  const saunaSlatsMat = new THREE.MeshStandardMaterial({
    map: textures.saunaSlats,
    normalMap: textures.pbrOak.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: 0.72,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xeef3f8, metalness: 0.96, roughness: 0.09 });
  const blackMetalMat = new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.28, metalness: 0.65 });
  const screenMat = new THREE.MeshStandardMaterial({
    map: textures.tvScreenTex,
    roughness: 0.08,
    metalness: 0.55,
  });
  const marbleMat = new THREE.MeshPhysicalMaterial({
    map: textures.carraraMarble,
    roughness: 0.16,
    clearcoat: 0.55,
    clearcoatRoughness: 0.12,
  });
  const plantGreenMat = new THREE.MeshStandardMaterial({ color: 0x2f6333, roughness: 0.62 });
  const curtainMat = new THREE.MeshStandardMaterial({
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.3, 0.3),
    color: 0xf0f2f5,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const livingCurtainMat = new THREE.MeshStandardMaterial({
    map: textures.curtainLeaf,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const coffeeTableMat = new THREE.MeshStandardMaterial({
    map: textures.coffeeTableWood,
    normalMap: textures.pbrOak.normalMap,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.58,
  });
  const oakCuttingMat = new THREE.MeshStandardMaterial({
    map: textures.pbrOak.map,
    normalMap: textures.pbrOak.normalMap,
    color: 0xc2925e,
    roughness: 0.52,
  });
  const saunaBenchMat = new THREE.MeshStandardMaterial({
    map: textures.pbrOak.map,
    normalMap: textures.pbrOak.normalMap,
    roughnessMap: textures.pbrOak.roughnessMap,
    color: 0xdfb885,
    roughness: 0.68,
  });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xe8f0f8, metalness: 0.98, roughness: 0.02 });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });
  const shadowDecalMat = new THREE.MeshBasicMaterial({
    map: textures.softShadow,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const tvLedMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.6,
    roughness: 0.14,
  });

  const irPanels = new THREE.MeshStandardMaterial({
    color: 0x3a2018,
    emissive: 0xd9480f,
    emissiveIntensity: 1.0,
    roughness: 0.45,
  });

  // ===================== HELPERS =====================
  function addSoftShadow(w: number, d: number, x: number, z: number, y = 0.018) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), shadowDecalMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    group.add(m);
  }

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
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat);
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

  function addPleatedCurtain(
    x: number,
    z: number,
    width: number,
    height: number,
    axis: 'x' | 'z',
    mat: THREE.Material = curtainMat
  ) {
    const segsX = 20;
    const segsY = 5;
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
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, height / 2 + 0.06, z);
    if (axis === 'z') mesh.rotation.y = Math.PI / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  function addCurtainRod(x1: number, z1: number, x2: number, z2: number, y = CEILING_HEIGHT - 0.14) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 10), chromeMat);
    rod.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    if (Math.abs(x2 - x1) > Math.abs(z2 - z1)) rod.rotation.z = Math.PI / 2;
    else rod.rotation.x = Math.PI / 2;
    group.add(rod);
  }

  /** Sculpted realistic indoor potted plant with woody stems and curved botanical veined leaves! */
  const potMat = new THREE.MeshStandardMaterial({
    color: 0xe6e8eb,
    normalMap: textures.pbrPlaster.normalMap,
    normalScale: new THREE.Vector2(0.18, 0.18),
    roughness: 0.42,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    map: textures.pbrGrass.map,
    color: 0x3b2c20,
    roughness: 0.96,
  });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4a3b2c, roughness: 0.88 });
  const leafTexMat = new THREE.MeshStandardMaterial({
    map: textures.botanicalLeaf,
    alphaTest: 0.45,
    roughness: 0.42,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  // Shared curved arched leaf geometry (natural downward droop + slight V-cup along midrib)
  const curvedLeafGeo = new THREE.PlaneGeometry(0.17, 0.25, 3, 5);
  {
    const lpos = curvedLeafGeo.attributes.position;
    for (let i = 0; i < lpos.count; i++) {
      const lx = lpos.getX(i);
      const ly = lpos.getY(i) + 0.125; // pivot at stem base (0..0.25)
      const t = ly / 0.25;
      const droop = -Math.pow(t, 1.8) * 0.065;
      const cup = Math.abs(lx) * 0.18;
      lpos.setY(i, ly);
      lpos.setZ(i, droop + cup);
    }
    curvedLeafGeo.computeVertexNormals();
  }

  function addPlant(x: number, y: number, z: number, scale = 1) {
    const pGroup = new THREE.Group();
    // Ribbed tapered ceramic pot with subtle rim
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.135 * scale, 0.098 * scale, 0.24 * scale, 18), potMat);
    pot.position.y = 0.12 * scale;
    pot.castShadow = true;
    pot.receiveShadow = true;
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.134 * scale, 0.01 * scale, 8, 18), potMat);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.238 * scale;
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.128 * scale, 14), soilMat);
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.228 * scale;
    pGroup.add(pot, potRim, soil);

    const isTall = scale >= 1.2;
    const stemCount = isTall ? 5 : 4;
    const leavesPerStem = isTall ? 7 : 4;

    for (let s = 0; s < stemCount; s++) {
      const sa = (s / stemCount) * Math.PI * 2 + 0.4;
      const stemH = (isTall ? 0.55 + (s % 3) * 0.18 : 0.16 + (s % 2) * 0.07) * scale;
      const lean = (0.06 + (s % 2) * 0.04) * scale;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006 * scale, 0.012 * scale, stemH, 6),
        stemMat
      );
      stem.position.set(Math.cos(sa) * lean * 0.5, 0.22 * scale + stemH * 0.48, Math.sin(sa) * lean * 0.5);
      stem.rotation.z = -Math.cos(sa) * 0.14;
      stem.rotation.x = Math.sin(sa) * 0.14;
      pGroup.add(stem);

      for (let l = 0; l < leavesPerStem; l++) {
        const frac = 0.35 + (l / Math.max(1, leavesPerStem - 1)) * 0.65;
        const la = sa + l * 2.399; // golden angle phyllotaxis!
        const leaf = new THREE.Mesh(curvedLeafGeo, leafTexMat);
        const lScale = scale * (isTall ? 0.95 - frac * 0.25 : 0.58 - frac * 0.12);
        leaf.scale.setScalar(lScale);
        leaf.position.set(
          Math.cos(sa) * lean * frac,
          0.22 * scale + stemH * frac,
          Math.sin(sa) * lean * frac
        );
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = la;
        leaf.rotation.x = 0.68 + (l % 3) * 0.18;
        leaf.castShadow = true;
        pGroup.add(leaf);
      }
    }
    pGroup.position.set(x, y, z);
    group.add(pGroup);
  }

  /** Plump pinched-corner throw pillow geometry (real soft cushion instead of stiff box!) */
  const pillowGeo = new THREE.SphereGeometry(0.5, 16, 12);
  {
    const p = pillowGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i);
      const vy = p.getY(i);
      const vz = p.getZ(i);
      // Square-ish pillow silhouette with soft puffed center and tapered edges
      const sx = Math.sign(vx) * Math.pow(Math.abs(vx) * 2, 0.72) * 0.5;
      const sy = Math.sign(vy) * Math.pow(Math.abs(vy) * 2, 0.72) * 0.5;
      const edgeFade = Math.max(0.15, 1 - (sx * sx + sy * sy) * 1.4);
      p.setXYZ(i, sx, sy, vz * 0.36 * edgeFade);
    }
    pillowGeo.computeVertexNormals();
  }
  function addSoftPillow(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    rx = -0.22,
    ry = 0,
    rz = 0
  ) {
    const m = new THREE.Mesh(pillowGeo, mat);
    m.scale.set(w, h, d * 2.4);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return m;
  }

  /** Soft draped knitted throw blanket over sofa chaise edge */
  function addDrapedThrow(x: number, yTop: number, zFront: number, width: number, depthTop: number, dropH: number, mat: THREE.Material) {
    const shape = new THREE.Shape();
    shape.moveTo(-depthTop, 0.015);
    shape.lineTo(0, 0.015);
    shape.quadraticCurveTo(0.055, 0.015, 0.055, -0.045);
    shape.lineTo(0.055, -dropH);
    shape.lineTo(0.032, -dropH);
    shape.lineTo(0.032, -0.035);
    shape.quadraticCurveTo(0.032, -0.008, 0, -0.008);
    shape.lineTo(-depthTop, -0.008);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
    geo.translate(0, 0, -width / 2);
    geo.rotateY(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, yTop, zFront);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  function addErgonomicOfficeChair(x: number, z: number, rotY: number) {
    addSoftShadow(0.75, 0.75, x, z);
    const chair = new THREE.Group();
    chair.position.set(x, 0, z);
    chair.rotation.y = rotY;

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.07, 14), blackMetalMat);
    hub.position.y = 0.09;
    chair.add(hub);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.3), blackMetalMat);
      arm.position.set(Math.sin(a) * 0.15, 0.08, Math.cos(a) * 0.15);
      arm.rotation.y = a;
      arm.rotation.x = 0.08;
      chair.add(arm);

      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.032, 12), blackMetalMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.rotation.y = a;
      wheel.position.set(Math.sin(a) * 0.28, 0.028, Math.cos(a) * 0.28);
      chair.add(wheel);
    }

    const liftOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.24, 14), blackMetalMat);
    liftOuter.position.y = 0.22;
    const liftChrome = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 14), chromeMat);
    liftChrome.position.y = 0.36;
    const mech = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.07, 0.24, 2, 0.015), blackMetalMat);
    mech.position.y = 0.43;
    chair.add(liftOuter, liftChrome, mech);

    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.49, 0.085, 0.47, 3, 0.035), darkGreyFabricMat);
    seat.position.set(0, 0.49, 0.01);
    chair.add(seat);

    const spine = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.26, 0.045, 2, 0.015), blackMetalMat);
    spine.position.set(0, 0.56, 0.24);
    spine.rotation.x = -0.18;
    chair.add(spine);

    const backLower = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.2, 0.055, 3, 0.022), darkGreyFabricMat);
    backLower.position.set(0, 0.69, 0.235);
    backLower.rotation.x = -0.09;
    chair.add(backLower);

    const backUpper = new THREE.Mesh(new RoundedBoxGeometry(0.43, 0.42, 0.055, 3, 0.025), lightGreyFabricMat);
    backUpper.position.set(0, 0.96, 0.26);
    backUpper.rotation.x = -0.07;
    chair.add(backUpper);

    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.04), blackMetalMat);
      post.position.set(side * 0.265, 0.57, 0.03);
      const pad = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.032, 0.25, 2, 0.012), blackMetalMat);
      pad.position.set(side * 0.265, 0.68, 0.01);
      chair.add(post, pad);
    }

    group.add(chair);
    colliders.push({ minX: x - 0.3, maxX: x + 0.3, minZ: z - 0.3, maxZ: z + 0.3, active: true });
  }

  function addStandingDeskSetup(x: number, z: number) {
    addSoftShadow(1.52, 0.82, x, z);
    const desk = new THREE.Group();
    desk.position.set(x, 0, z);

    // Warm matte-grey laminate desk top at seated height (0.74m, NOT raised) matching user photo!
    const greyDeskTopMat = new THREE.MeshStandardMaterial({
      normalMap: textures.pbrPlaster.normalMap,
      normalScale: new THREE.Vector2(0.08, 0.08),
      color: 0x8e8a84,
      roughness: 0.48,
    });
    const redLedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const blueLedMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa });

    rbox(1.42, 0.032, 0.72, 0, 0.74, 0, greyDeskTopMat, 0.008, false, desk);
    // Electric standing desk T-legs (seated position) + small black height controller under right edge
    for (const lx of [-0.58, 0.58]) {
      rbox(0.068, 0.028, 0.64, lx, 0.014, 0, blackMetalMat, 0.006, false, desk);
      rbox(0.062, 0.40, 0.062, lx, 0.22, 0, blackMetalMat, 0.006, false, desk);
      rbox(0.052, 0.30, 0.052, lx, 0.57, 0, blackMetalMat, 0.005, false, desk);
    }
    box(1.16, 0.036, 0.048, 0, 0.70, 0, blackMetalMat, false, desk);
    rbox(0.09, 0.026, 0.04, 0.54, 0.71, 0.31, blackMetalMat, 0.004, false, desk);

    // DUAL 24" AOC Monitors side-by-side (left = real mountain-lake 16:50 lockscreen, right = dark standby!)
    const leftScreenMat = new THREE.MeshStandardMaterial({
      map: textures.monitorLeftReal,
      emissiveMap: textures.monitorLeftReal,
      emissive: 0xffffff,
      emissiveIntensity: 0.48,
      roughness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const rightScreenMat = new THREE.MeshStandardMaterial({
      color: 0x161920,
      emissive: 0x10141c,
      emissiveIntensity: 0.25,
      roughness: 0.12,
      metalness: 0.3,
    });
    for (const [mx, isLeft] of [
      [-0.31, true],
      [0.29, false],
    ] as [number, boolean][]) {
      // Rectangular AOC base + vertical stand column
      rbox(0.24, 0.014, 0.19, mx, 0.763, -0.15, blackMetalMat, 0.004, false, desk);
      box(0.055, 0.22, 0.026, mx, 0.875, -0.19, blackMetalMat, false, desk);
      // Monitor bezel + screen
      rbox(0.57, 0.35, 0.026, mx, 1.02, -0.16, blackMetalMat, 0.006, false, desk);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.535, 0.31),
        isLeft ? leftScreenMat : rightScreenMat
      );
      screen.position.set(mx, 1.025, -0.145);
      desk.add(screen);
      if (!isLeft) {
        // Tiny white cursor dot in center of right monitor (just like user photo!)
        const dot = new THREE.Mesh(new THREE.PlaneGeometry(0.007, 0.007), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        dot.position.set(mx, 1.025, -0.143);
        desk.add(dot);
      }
    }

    // Black mechanical gaming keyboard with glowing RED backlit keys!
    rbox(0.42, 0.022, 0.14, -0.10, 0.767, 0.10, blackMetalMat, 0.005, false, desk);
    box(0.38, 0.005, 0.105, -0.10, 0.779, 0.10, redLedMat, false, desk);
    // Black mouse pad + gaming mouse with glowing RED logo
    rbox(0.32, 0.004, 0.24, 0.30, 0.758, 0.14, darkGreyFabricMat, 0.002, false, desk);
    rbox(0.064, 0.028, 0.11, 0.30, 0.774, 0.13, blackMetalMat, 0.012, false, desk);
    box(0.016, 0.004, 0.022, 0.30, 0.789, 0.14, redLedMat, false, desk);
    // Black gaming headset resting on left side of desk
    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 16, Math.PI), blackMetalMat);
    headband.rotation.x = Math.PI / 2;
    headband.rotation.z = 0.4;
    headband.position.set(-0.52, 0.785, 0.08);
    desk.add(headband);
    for (const [hx, hz] of [
      [-0.58, 0.12],
      [-0.45, 0.05],
    ]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.036, 12), blackMetalMat);
      cup.position.set(hx, 0.775, hz);
      desk.add(cup);
    }

    // Matte-black PC tower on floor under right side + blue power LED + tilted white Wi-Fi router on top!
    addSoftShadow(0.30, 0.50, x + 0.36, z - 0.02);
    rbox(0.22, 0.46, 0.44, 0.36, 0.23, -0.04, blackMetalMat, 0.01, false, desk);
    box(0.014, 0.022, 0.006, 0.36, 0.40, 0.182, blueLedMat, false, desk); // glowing blue power LED
    // Tilted white Wi-Fi router resting on top of the black PC tower (exact match to photo!)
    const router = rbox(0.22, 0.045, 0.16, 0.36, 0.495, -0.04, glossyWhiteMat, 0.015, false, desk);
    router.rotation.x = 0.28;
    router.rotation.y = -0.18;

    group.add(desk);
    colliders.push({ minX: x - 0.72, maxX: x + 0.72, minZ: z - 0.38, maxZ: z + 0.38, active: true });
  }

  function addBulb(x: number, y: number, z: number, radius = 0.06, color = 0xfff5e0) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.55,
      roughness: 0.16,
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
  // Sculpted Modern Scandinavian Grey U-Sofa matching vardagsrum-1.webp (plush cushions, angled backs, armrests, chrome feet, soft pillows & draped throws!)
  addSoftShadow(3.35, 1.35, 1.72, 0.62);
  addSoftShadow(1.1, 1.2, 0.72, 1.48);
  addSoftShadow(1.08, 1.05, 2.74, 1.42);
  // Dark low cylindrical sofa feet (0.04m lift off floor for realistic shadow gap!)
  for (const [fx, fz] of [
    [0.34, 0.18],
    [0.34, 1.88],
    [1.12, 1.88],
    [1.72, 0.18],
    [3.12, 0.18],
    [2.36, 1.78],
    [3.12, 1.78],
  ]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.05, 10), blackMetalMat);
    foot.position.set(fx, 0.025, fz);
    group.add(foot);
  }
  // Upholstered U-base frame raised 4cm off floor
  rbox(2.94, 0.19, 0.92, 1.72, 0.145, 0.56, greyFabricMat, 0.04, true);
  rbox(0.92, 0.19, 0.96, 0.72, 0.145, 1.48, greyFabricMat, 0.04, true);
  rbox(0.88, 0.19, 0.84, 2.74, 0.145, 1.42, greyFabricMat, 0.04, true);
  // Plush rounded seat cushions with deeper bevels
  for (const sx of [0.72, 1.4, 2.06, 2.74]) {
    rbox(0.65, 0.19, 0.82, sx, 0.325, 0.59, greyFabricMat, 0.075);
  }
  rbox(0.88, 0.19, 0.96, 0.72, 0.325, 1.48, greyFabricMat, 0.075);
  rbox(0.86, 0.19, 0.84, 2.74, 0.325, 1.42, greyFabricMat, 0.075);
  // Left cushioned armrest along balcony side of sofa (x = 0.27)
  rbox(0.18, 0.42, 1.15, 0.27, 0.38, 0.68, greyFabricMat, 0.065);
  // Contoured back frame + plush angled back cushions (3 headrests on right 3 seats, exact match to photos!)
  rbox(2.94, 0.52, 0.20, 1.72, 0.58, 0.16, greyFabricMat, 0.06);
  const seatXs = [0.72, 1.4, 2.06, 2.74];
  for (let i = 0; i < seatXs.length; i++) {
    const bx = seatXs[i];
    const backCush = rbox(0.64, 0.44, 0.17, bx, 0.60, 0.28, greyFabricMat, 0.07);
    backCush.rotation.x = -0.18;
    // Only the 3 right cushions have adjustable headrests (far-left balcony corner has none!)
    if (i > 0) {
      for (const st of [-0.14, 0.14]) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8), chromeMat);
        stalk.position.set(bx + st, 0.85, 0.22);
        stalk.rotation.x = 0.12;
        group.add(stalk);
      }
      const head = rbox(0.54, 0.17, 0.13, bx, 0.93, 0.25, greyFabricMat, 0.06);
      head.rotation.x = 0.14;
    }
  }
  // Soft sculpted throw pillows (2 polka-dot dark + 2 light-grey linen + 2 fluffy white fur pillows behind!)
  const whiteFurMat = new THREE.MeshStandardMaterial({
    map: textures.fluffyPinkPillow,
    color: 0xffffff,
    roughness: 0.98,
  });
  addSoftPillow(0.40, 0.36, 0.15, 1.24, 0.58, 0.36, whiteFurMat, -0.22, 0.12, 0.04);
  addSoftPillow(0.42, 0.38, 0.16, 1.14, 0.56, 0.43, polkaPillowMat, -0.24, 0.26, 0.08);
  addSoftPillow(0.40, 0.36, 0.16, 1.48, 0.55, 0.40, lightGreyFabricMat, -0.22, -0.12, -0.06);
  addSoftPillow(0.40, 0.36, 0.15, 2.26, 0.58, 0.36, whiteFurMat, -0.22, -0.10, -0.04);
  addSoftPillow(0.42, 0.38, 0.16, 2.14, 0.56, 0.43, polkaPillowMat, -0.24, -0.22, -0.07);
  addSoftPillow(0.40, 0.36, 0.16, 2.48, 0.55, 0.40, lightGreyFabricMat, -0.20, 0.18, 0.05);
  // Soft draped grey knitted throws over BOTH chaise ends (exact match to vardagsrum-1.webp!)
  addDrapedThrow(0.72, 0.425, 1.94, 0.62, 0.44, 0.32, greyFabricMat);
  addDrapedThrow(2.74, 0.425, 1.82, 0.68, 0.52, 0.32, greyFabricMat);

  // Real 3D thick woven vintage area rug (1.2cm thick beveled low-pile rug with woven hem!)
  const rugMat = new THREE.MeshStandardMaterial({
    map: textures.livingRug,
    normalMap: textures.pbrLinen.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.pbrLinen.roughnessMap,
    color: 0xd8d4ce,
    roughness: 0.96,
  });
  const rugSlab = rbox(2.05, 0.014, 1.42, 1.75, 0.008, 1.76, rugMat, 0.006, false);
  rugSlab.castShadow = false;

  // Sculpted Oval/Stadium Weathered Grey-Wood Coffee Table + Ceramic Vase + Fluffy Pampas Grass (vardagsrum-1.webp!)
  addSoftShadow(1.32, 0.82, 1.75, 1.78, 0.018);
  {
    const tw = 1.22;
    const td = 0.66;
    const r = td / 2;
    const halfFlat = tw / 2 - r;
    const ovalShape = new THREE.Shape();
    ovalShape.absarc(-halfFlat, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
    ovalShape.absarc(halfFlat, 0, r, -Math.PI / 2, Math.PI / 2, false);
    ovalShape.closePath();
    const topGeo = new THREE.ExtrudeGeometry(ovalShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 4,
      curveSegments: 24,
    });
    topGeo.rotateX(Math.PI / 2);
    // Normalize top-down UVs so coffeeTableWood planks map cleanly across the oval top
    const uv = topGeo.attributes.uv;
    const pos = topGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) + tw / 2) / tw, (pos.getZ(i) + td / 2) / td);
    }
    const coffeeTopMat = new THREE.MeshStandardMaterial({
      map: textures.coffeeTableMarbleTop,
      roughness: 0.26,
      metalness: 0.05,
    });
    const ovalTop = new THREE.Mesh(topGeo, coffeeTopMat);
    ovalTop.position.set(1.75, 0.47, 1.78);
    ovalTop.castShadow = true;
    ovalTop.receiveShadow = true;
    group.add(ovalTop);
    colliders.push({ minX: 1.75 - tw / 2, maxX: 1.75 + tw / 2, minZ: 1.78 - td / 2, maxZ: 1.78 + td / 2, active: true });
  }
  // White woven table runner across oval tabletop
  rbox(0.84, 0.006, 0.22, 1.75, 0.486, 1.78, knittedThrowMat, 0.002);
  // Two sculpted elliptical weathered grey-wood pedestal legs
  for (const px of [1.44, 2.06]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.12, 0.43, 22), coffeeTableMat);
    pillar.scale.set(0.75, 1, 1.5);
    pillar.position.set(px, 0.22, 1.78);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);
  }
  // Iconic white ceramic vase with tall feathery beige pampas grass reeds (vardagsrum-1.webp!)
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.072, 0.22, 18), glossyWhiteMat);
  vase.position.set(1.62, 0.59, 1.74);
  vase.castShadow = true;
  group.add(vase);
  const reedMat = new THREE.MeshStandardMaterial({ color: 0xc2b299, roughness: 0.92 });
  const plumeMat = new THREE.MeshStandardMaterial({
    map: textures.fluffyPinkPillow,
    color: 0xe6dcc8,
    roughness: 0.96,
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tilt = 0.16 + (i % 3) * 0.09;
    const rh = 0.34 + (i % 4) * 0.06;
    const reedGroup = new THREE.Group();
    reedGroup.position.set(1.62, 0.68, 1.74);
    reedGroup.rotation.y = a;
    reedGroup.rotation.z = tilt;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, rh, 5), reedMat);
    stem.position.y = rh / 2;
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.19, 7), plumeMat);
    plume.position.y = rh + 0.05;
    reedGroup.add(stem, plume);
    group.add(reedGroup);
  }
  // Small beige aroma reed diffuser with 3 black scent sticks right in front of vase (matches user photos!)
  const diffBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.028, 0.07, 12),
    new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.4 })
  );
  diffBottle.position.set(1.78, 0.525, 1.82);
  group.add(diffBottle);
  for (const [rx, rz] of [
    [-0.18, 0.14],
    [0.06, -0.16],
    [0.2, 0.12],
  ]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.14, 5), blackMetalMat);
    stick.position.set(1.78, 0.59, 1.82);
    stick.rotation.set(rx, 0, rz);
    group.add(stick);
  }

  // Two high-res framed paintings above sofa
  function addFramedArt(tex: THREE.Texture, x: number, y: number, z: number, w: number, h: number) {
    const frame = new THREE.Mesh(new RoundedBoxGeometry(w + 0.08, h + 0.08, 0.038, 2, 0.006), glossyWhiteMat);
    frame.position.set(x, y, z);
    frame.castShadow = true;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.2 }));
    art.position.set(x, y, z + 0.021);
    group.add(frame, art);
  }
  addFramedArt(textures.paintingLeft, 1.38, 1.66, 0.025, 0.6, 0.84);
  addFramedArt(textures.paintingRight, 2.18, 1.66, 0.025, 0.66, 0.84);

  // Exact 5-arm chrome arc floor lamp with silver mushroom dome shades behind sofa corner (matches user photos!)
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 20), marbleMat);
  lampBase.position.set(0.28, 0.025, 0.28);
  group.add(lampBase);
  const arcEnds: [number, number, number][] = [
    [0.42, 1.62, 0.44],
    [0.52, 1.84, 0.62],
    [0.68, 2.02, 0.46],
    [0.86, 1.78, 0.36],
    [0.38, 2.08, 0.88],
  ];
  for (const [endX, endY, endZ] of arcEnds) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.28, 0.05, 0.28),
      new THREE.Vector3(0.28 + (endX - 0.28) * 0.35, endY + 0.32, 0.28 + (endZ - 0.28) * 0.35),
      new THREE.Vector3(endX, endY, endZ)
    );
    const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.007, 6, false), chromeMat);
    group.add(arm);
    // Silver chrome mushroom dome shade
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      chromeMat
    );
    dome.position.set(endX, endY + 0.02, endZ);
    group.add(dome);
    addBulb(endX, endY - 0.01, endZ, 0.036, 0xfff8eb);
  }

  // Exact Glossy White TV Bench + 2 Tall Black Tower Speakers + Corner Subwoofer + Curved Silver Samsung TV (real London photo!)
  addSoftShadow(2.15, 0.56, 1.95, 3.44);
  // Bottom glossy white plinth + two wide center drawer fronts + recessed dark seams
  rbox(1.96, 0.16, 0.44, 1.95, 0.10, 3.44, glossyWhiteMat, 0.012, true);
  rbox(1.96, 0.055, 0.44, 1.95, 0.37, 3.44, glossyWhiteMat, 0.01);
  // Center drawer section (x: 1.38..2.52) with subtle shadow divider
  rbox(1.12, 0.18, 0.42, 1.95, 0.26, 3.44, glossyWhiteMat, 0.008);
  box(0.012, 0.32, 0.01, 1.95, 0.20, 3.218, seamMat);
  box(1.94, 0.01, 0.01, 1.95, 0.185, 3.218, seamMat);
  // Full cyan-blue LED glow across open shelf slot + subtle floor under-glow strip (matches night photos!)
  box(1.92, 0.04, 0.025, 1.95, 0.26, 3.24, tvLedMat);
  box(1.90, 0.016, 0.02, 1.95, 0.018, 3.23, tvLedMat);
  const shelfGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.32,
    roughness: 0.06,
    metalness: 0.15,
  });
  box(0.38, 0.012, 0.38, 1.18, 0.26, 3.44, shelfGlassMat);
  box(0.38, 0.012, 0.38, 2.72, 0.26, 3.44, shelfGlassMat);

  // Iconic round white/cyan LED speaker orb on hall-side corner of TV bench!
  const orbShell = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 14), glossyWhiteMat);
  orbShell.position.set(2.74, 0.48, 3.42);
  const orbGlow = new THREE.Mesh(new THREE.CircleGeometry(0.062, 14), tvLedMat);
  orbGlow.position.set(2.74, 0.48, 3.328);
  orbGlow.rotation.y = Math.PI;
  group.add(orbShell, orbGlow);

  // Iconic White Xiaomi Roborock Robot Vacuum parked next to hall-side tower speaker (exact match to user photos!)
  addSoftShadow(0.40, 0.40, 3.36, 3.36);
  const roboBody = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.075, 24), glossyWhiteMat);
  roboBody.position.set(3.36, 0.042, 3.36);
  roboBody.castShadow = true;
  const roboLidar = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.026, 16), glossyWhiteMat);
  roboLidar.position.set(3.32, 0.09, 3.34);
  const roboOrange = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.005, 6, 16),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
  );
  roboOrange.rotation.x = Math.PI / 2;
  roboOrange.position.set(3.32, 0.103, 3.34);
  group.add(roboBody, roboLidar, roboOrange);

  // Two tall sleek matte-black floorstanding tower speakers flanking the TV bench (exact match to user photo!)
  for (const spx of [0.90, 3.04]) {
    addSoftShadow(0.34, 0.34, spx, 3.46);
    rbox(0.26, 0.025, 0.26, spx, 0.015, 3.46, blackMetalMat, 0.006, true); // square base
    rbox(0.095, 1.08, 0.075, spx, 0.56, 3.48, blackMetalMat, 0.012); // tall slim speaker column
    // Subtle dark speaker grille front face
    box(0.075, 0.96, 0.008, spx, 0.58, 3.44, darkGreyFabricMat);
  }
  // Black subwoofer tucked between balcony corner plant and tower speaker
  addSoftShadow(0.42, 0.42, 0.56, 3.48);
  rbox(0.34, 0.42, 0.34, 0.56, 0.21, 3.48, blackMetalMat, 0.015, true);
  rbox(0.32, 0.025, 0.32, 0.56, 0.425, 3.48, darkGreyFabricMat, 0.008); // soft cloth mat on top

  // Small white pillar candle in a gold wire hoop + remote on hall-side end of TV bench (from user photo!)
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.22 });
  const candleHoop = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.005, 8, 20), goldMat);
  candleHoop.position.set(2.74, 0.47, 3.42);
  candleHoop.rotation.y = 0.35;
  const tvCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.07, 12), glossyWhiteMat);
  tvCandle.position.set(2.74, 0.435, 3.42);
  group.add(candleHoop, tvCandle);
  rbox(0.14, 0.014, 0.045, 2.52, 0.405, 3.36, blackMetalMat, 0.004); // TV remote

  // Curved silver Samsung TV stand + ultra-thin TV with REAL cropped London St. Paul's screen!
  const tvStandCurve = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.015, 8, 24, Math.PI * 0.72), chromeMat);
  tvStandCurve.rotation.x = Math.PI / 2;
  tvStandCurve.rotation.z = Math.PI * 0.14;
  tvStandCurve.position.set(1.95, 0.42, 3.55);
  group.add(tvStandCurve);
  rbox(1.36, 0.78, 0.032, 1.95, 0.84, 3.48, blackMetalMat, 0.006);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 0.74),
    new THREE.MeshStandardMaterial({
      map: textures.tvLondonReal,
      emissiveMap: textures.tvLondonReal,
      emissive: 0xffffff,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  tvScreen.position.set(1.95, 0.84, 3.46);
  tvScreen.rotation.y = Math.PI;
  group.add(tvScreen);

  // Subtle white Swedish wall electrical outlets (vägguttag) near baseboards in Vardagsrum
  for (const [ox, oz, orot] of [
    [0.018, 3.42, Math.PI / 2],
    [2.48, 0.018, 0],
    [4.88, 0.018, 0],
  ]) {
    const outlet = new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.085, 0.016, 2, 0.004), glossyWhiteMat);
    outlet.position.set(ox, 0.2, oz);
    outlet.rotation.y = orot;
    group.add(outlet);
  }

  // Tall floor plant tucked cleanly in the corner past the balcony door (z = 3.46 > door end 3.22!)
  addPlant(0.22, 0, 3.46, 1.35);
  // Real potted windowsill plants in Vardagsrum (matches vardagsrum-1.webp!)
  addPlant(0.06, 0.87, 1.38, 0.48);
  addPlant(0.06, 0.87, 1.76, 0.54);
  addPlant(0.06, 0.87, 2.12, 0.44);
  addPlant(3.16, 0.87, 0.06, 0.52);
  addStandingDeskSetup(4.40, 0.44);
  addErgonomicOfficeChair(4.36, 1.08, 0.16);

  addCurtainRod(0.08, 0.7, 0.08, 3.55);
  addPleatedCurtain(0.08, 0.88, 0.42, 2.48, 'z', livingCurtainMat);
  addPleatedCurtain(0.08, 3.38, 0.38, 2.48, 'z', livingCurtainMat);
  addCurtainRod(2.42, 0.08, 4.78, 0.08);
  addPleatedCurtain(2.6, 0.08, 0.4, 2.48, 'x', livingCurtainMat);
  addPleatedCurtain(4.6, 0.08, 0.4, 2.48, 'x', livingCurtainMat);
  // Iconic Chrome-Branch Crystal-Leaf Ceiling Chandelier (exact match to user photos!)
  const chandGroup = new THREE.Group();
  chandGroup.position.set(2.15, CEILING_HEIGHT - 0.06, 1.85);
  const chandHub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.06, 18), chromeMat);
  chandGroup.add(chandHub);
  const crystalLeafMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0xfff7e6,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.88,
  });
  const petalGeo = new THREE.OctahedronGeometry(0.042, 0);
  petalGeo.scale(0.45, 0.16, 1.45);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const len = 0.42 + (i % 2) * 0.12;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, len, 6), chromeMat);
    branch.position.set(Math.cos(a) * len * 0.48, -0.08 - (i % 2) * 0.03, Math.sin(a) * len * 0.48);
    branch.rotation.z = Math.PI / 2 - 0.18;
    branch.rotation.y = -a;
    chandGroup.add(branch);
    // 4 frosted crystal leaf petals along each chrome branch!
    for (let p = 1; p <= 4; p++) {
      const f = p / 4;
      const side = p % 2 === 0 ? 1 : -1;
      const petal = new THREE.Mesh(petalGeo, crystalLeafMat);
      petal.position.set(
        Math.cos(a) * len * f + Math.cos(a + side * 0.6) * 0.045,
        -0.08 - f * 0.05,
        Math.sin(a) * len * f + Math.sin(a + side * 0.6) * 0.045
      );
      petal.rotation.y = -a + side * 0.5;
      chandGroup.add(petal);
    }
  }
  group.add(chandGroup);
  for (let b = 0; b < 5; b++) {
    const ba = (b / 5) * Math.PI * 2;
    addBulb(2.15 + Math.cos(ba) * 0.16, CEILING_HEIGHT - 0.14, 1.85 + Math.sin(ba) * 0.16, 0.028, 0xfff8e7);
  }

  // =========================================================================
  // 2. KÖK (x: 6.90..10.05, z: 0..3.35)
  // =========================================================================
  rbox(2.38, 0.88, 0.6, 8.15, 0.44, 0.31, whiteMat, 0.01, true);
  rbox(0.6, 0.88, 1.25, 7.26, 0.44, 1.22, whiteMat, 0.01, true);
  for (const cx of [7.55, 8.15, 8.75]) {
    box(0.006, 0.84, 0.01, cx, 0.44, 0.612, seamMat);
    box(0.14, 0.014, 0.02, cx + 0.28, 0.76, 0.62, chromeMat);
  }
  rbox(2.4, 0.04, 0.62, 8.15, 0.9, 0.31, marbleMat, 0.008);
  rbox(0.62, 0.04, 1.27, 7.26, 0.9, 1.22, marbleMat, 0.008);
  box(2.38, 0.56, 0.02, 8.15, 1.2, 0.02, marbleMat);
  box(0.02, 0.56, 1.82, 6.97, 1.2, 0.94, marbleMat);
  rbox(2.38, 1.08, 0.36, 8.15, 2.02, 0.19, whiteMat, 0.008);
  // Warm under-cabinet LED strip illuminating the marble counter!
  box(2.32, 0.014, 0.02, 8.15, 1.47, 0.34, new THREE.MeshBasicMaterial({ color: 0xfff3d6 }));
  for (const cx of [7.55, 8.15, 8.75]) {
    box(0.006, 1.04, 0.01, cx, 2.02, 0.372, seamMat);
  }

  // Kitchen counter micro-props (wooden cutting board, olive oil bottles, tulip vase!)
  rbox(0.28, 0.36, 0.02, 8.72, 1.1, 0.08, oakCuttingMat, 0.01);
  const oil1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.22, 10), plantGreenMat);
  oil1.position.set(7.16, 1.03, 0.65);
  const oil2 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.18, 10), blackMetalMat);
  oil2.position.set(7.24, 1.01, 0.7);
  group.add(oil1, oil2);
  addPlant(8.98, 0.92, 0.22, 0.45);

  // Tall oven/micro unit with REAL cropped photo front from kok-1.webp!
  rbox(0.64, CEILING_HEIGHT - 0.06, 0.62, 9.68, (CEILING_HEIGHT - 0.06) / 2, 0.32, whiteMat, 0.01, true);
  const ovenFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.98),
    new THREE.MeshStandardMaterial({
      map: textures.ovenFrontReal,
      roughness: 0.25,
      metalness: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  ovenFront.position.set(9.68, 1.42, 0.642);
  group.add(ovenFront);

  // Cooktop with photorealistic black-glass induction zone markings + angled black hood
  rbox(0.52, 0.02, 0.62, 7.26, 0.925, 1.15, blackMetalMat, 0.004);
  const cooktopFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.6),
    new THREE.MeshStandardMaterial({
      map: textures.cooktopTop,
      roughness: 0.1,
      metalness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  cooktopFace.rotation.x = -Math.PI / 2;
  cooktopFace.position.set(7.26, 0.942, 1.15);
  group.add(cooktopFace);
  const hood = new THREE.Mesh(new RoundedBoxGeometry(0.45, 0.52, 0.68, 2, 0.015), screenMat);
  hood.position.set(7.18, 1.72, 1.15);
  hood.rotation.z = -0.35;
  group.add(hood);
  box(0.24, 0.72, 0.28, 7.08, 2.26, 1.15, blackMetalMat);

  // Letterboard + flickering candles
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
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, ch, 10), glossyWhiteMat);
    stick.position.set(cx, 0.92 + ch / 2, cz);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffb703 }));
    flame.scale.set(0.7, 1.6, 0.7);
    flame.position.set(cx, 0.93 + ch + 0.02, cz);
    candleFlames.push(flame);
    group.add(stick, flame);
  }

  // Brushed stainless steel undermount kitchen sink with photorealistic top-down basin texture
  const sinkTop = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.42),
    new THREE.MeshStandardMaterial({
      map: textures.kitchenSinkTop,
      roughness: 0.24,
      metalness: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  sinkTop.rotation.x = -Math.PI / 2;
  sinkTop.position.set(8.2, 0.93, 0.32);
  group.add(sinkTop);
  box(0.028, 0.32, 0.028, 8.2, 1.08, 0.14, blackMetalMat);
  box(0.028, 0.028, 0.16, 8.2, 1.24, 0.21, blackMetalMat);

  rbox(0.95, CEILING_HEIGHT - 0.08, 0.62, 7.45, (CEILING_HEIGHT - 0.08) / 2, 2.98, whiteMat, 0.01, true);

  // Dining table + table runner + plates + 4 white chairs + Scandinavian Wall Clock!
  addSoftShadow(1.15, 1.45, 9.42, 2.28);
  rbox(0.8, 0.045, 1.24, 9.42, 0.75, 2.28, glossyWhiteMat, 0.014, true);
  box(0.28, 0.006, 1.22, 9.42, 0.776, 2.28, lightGreyFabricMat); // table runner
  for (const pz of [2.0, 2.56]) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.014, 14), glossyWhiteMat);
    plate.position.set(9.18, 0.78, pz);
    group.add(plate);
  }
  for (const [lx, lz] of [
    [9.07, 1.71],
    [9.77, 1.71],
    [9.07, 2.85],
    [9.77, 2.85],
  ]) {
    box(0.045, 0.74, 0.045, lx, 0.37, lz, whiteMat);
  }
  // 4 Exact White 5-Spindle Slatted Dining Chairs with Pink Seat Cushions (kok-3.webp!)
  for (const cz of [2.0, 2.56]) {
    // Left chair
    rbox(0.42, 0.04, 0.42, 8.88, 0.46, cz, whiteMat, 0.012, true);
    rbox(0.36, 0.035, 0.36, 8.88, 0.495, cz, pinkPillowMat, 0.015); // pink seat cushion
    for (const [clx, clz] of [
      [-0.17, -0.17],
      [0.17, -0.17],
      [-0.17, 0.17],
      [0.17, 0.17],
    ]) {
      box(0.03, 0.45, 0.03, 8.88 + clx, 0.225, cz + clz, whiteMat);
    }
    // 5 vertical spindles + top rail
    box(0.03, 0.055, 0.42, 8.69, 0.92, cz, whiteMat);
    for (let s = -2; s <= 2; s++) {
      box(0.018, 0.44, 0.022, 8.69, 0.69, cz + s * 0.085, whiteMat);
    }
    // Right chair
    rbox(0.42, 0.04, 0.42, 9.88, 0.46, cz, whiteMat, 0.012);
    rbox(0.36, 0.035, 0.36, 9.88, 0.495, cz, pinkPillowMat, 0.015);
  }
  // White ruffled valance curtain (kappgardin) across top of kitchen window (kok-3.webp!)
  rbox(0.04, 0.34, 1.58, 9.96, 2.18, 1.85, curtainMat, 0.01);
  // Wall clock on east wall next to dining table (matches kok-3.webp!)
  const clockMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.17, 24),
    new THREE.MeshStandardMaterial({ map: textures.clockFace, roughness: 0.35 })
  );
  clockMesh.position.set(10.02, 1.88, 2.88);
  clockMesh.rotation.y = -Math.PI / 2;
  group.add(clockMesh);

  const kLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 20, 14),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, transparent: true, opacity: 0.9 })
  );
  kLamp.position.set(9.38, 1.98, 2.28);
  group.add(kLamp);
  addBulb(9.38, 1.98, 2.28, 0.09, 0xfff5dc);

  // =========================================================================
  // 3. SOVRUM VÄNSTER (x: 0..4.00, z: 3.75..6.45) — FIXED 180° TO MATCH sovrum-vanster-1.webp!
  //    3D Wavy Wall & Double Bed are on the LEFT wall (z = 6.42), TV is on the RIGHT wall (z = 3.82)!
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
  wavePlane.position.set(1.98, CEILING_HEIGHT / 2, 6.42);
  wavePlane.rotation.y = Math.PI;
  wavePlane.receiveShadow = true;
  group.add(wavePlane);

  // Double bed pushed against z = 6.40 with photorealistic diamond-tufted headboard + quilted bedspread!
  addSoftShadow(2.05, 2.2, 1.72, 5.34);
  rbox(1.88, 1.18, 0.14, 1.72, 0.62, 6.32, greyFabricMat, 0.04, true);
  const headboardFace = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.14), tuftedHeadboardMat);
  headboardFace.position.set(1.72, 0.62, 6.238);
  headboardFace.rotation.y = Math.PI;
  group.add(headboardFace);
  rbox(1.84, 0.48, 2.02, 1.72, 0.24, 5.32, quiltedBedMat, 0.055, true); // quilted bedspread
  // Folded cream knitted throw across foot of bed
  rbox(1.86, 0.08, 0.48, 1.72, 0.47, 4.55, knittedThrowMat, 0.03);
  // Fluffy pink & white pillows along headboard (z = 6.08)
  rbox(0.44, 0.28, 0.18, 1.22, 0.6, 6.08, whiteMat, 0.06);
  rbox(0.44, 0.28, 0.18, 1.72, 0.6, 6.02, pinkPillowMat, 0.06);
  rbox(0.44, 0.28, 0.18, 2.22, 0.6, 6.08, pinkPillowMat, 0.06);

  // White nightstand + bedside lamp + book next to bed (closest to doorway, x = 2.95)
  addSoftShadow(0.55, 0.48, 2.96, 6.18);
  rbox(0.44, 0.48, 0.38, 2.96, 0.24, 6.18, whiteMat, 0.015, true);
  const nLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.16, 12), glossyWhiteMat);
  nLampBase.position.set(2.96, 0.56, 6.18);
  const nLampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.14, 14), lightGreyFabricMat);
  nLampShade.position.set(2.96, 0.68, 6.18);
  group.add(nLampBase, nLampShade);

  // IKEA PS 2014 "Death Star" pendant lamp (white outer shell + warm copper inner core)
  const psLamp = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.22, 1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, flatShading: true })
  );
  psLamp.position.set(1.95, CEILING_HEIGHT - 0.48, 5.1);
  group.add(psLamp);
  addBulb(1.95, CEILING_HEIGHT - 0.48, 5.1, 0.12, 0xffb36b);

  // Mottled light grey-blue plaster wallpaper on RIGHT TV wall (z = 3.82, matches sovrum-vanster-1.webp!)
  const tvWallOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(3.86, CEILING_HEIGHT - 0.04),
    new THREE.MeshStandardMaterial({
      map: textures.kitchenWallpaper,
      normalMap: textures.kitchenWallpaperNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.78,
      color: 0xf2f5f9,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  tvWallOverlay.position.set(1.98, CEILING_HEIGHT / 2, 3.825);
  tvWallOverlay.receiveShadow = true;
  group.add(tvWallOverlay);

  // Wall-mounted TV on RIGHT wall opposite bed (z = 3.84)!
  rbox(1.06, 0.62, 0.035, 1.82, 1.55, 3.84, screenMat, 0.006);
  addCurtainRod(0.08, 4.12, 0.08, 6.08);
  addPleatedCurtain(0.08, 4.28, 0.36, 2.48, 'z');
  addPleatedCurtain(0.08, 5.9, 0.36, 2.48, 'z');
  addPlant(0.12, 0.87, 4.72, 0.45);
  addPlant(0.12, 0.87, 5.12, 0.55);
  addPlant(0.12, 0.87, 5.5, 0.45);

  // =========================================================================
  // 4. SOVRUM HÖGER (x: 6.85..10.05, z: 3.35..6.45)
  //    Spegelskjutdörrar på VÄNSTER vägg (z = 3.41, sett från dörren mot fönstret), 3D-knut på höger vägg (z = 6.43)!
  // =========================================================================
  const knotPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.08, CEILING_HEIGHT - 0.04),
    new THREE.MeshStandardMaterial({ map: textures.knotMural, roughness: 0.72 })
  );
  knotPlane.position.set(8.48, CEILING_HEIGHT / 2, 6.41);
  knotPlane.rotation.y = Math.PI;
  group.add(knotPlane);

  // Flush built-in Sliding Mirror Doors along LEFT wall (z = 3.42, x: 7.05..8.85) — NO protruding cabinet box!
  // Keeps the entire doorway (z = 3.55..4.35) 100% unobstructed just like sovrum-hoger-2.webp!
  const mirH = CEILING_HEIGHT - 0.14;
  const mirY = mirH / 2 + 0.05;
  // Top & bottom slim silver aluminum tracks flush on wall
  box(1.82, 0.04, 0.035, 7.95, CEILING_HEIGHT - 0.05, 3.425, chromeMat);
  box(1.82, 0.03, 0.035, 7.95, 0.02, 3.425, chromeMat);
  // Two floor-to-ceiling sliding mirror door panels flush along z = 3.425 (zero collider blocking doorway!)
  box(0.89, mirH, 0.018, 7.50, mirY, 3.425, mirrorMat);
  box(0.89, mirH, 0.018, 8.40, mirY, 3.435, mirrorMat);
  // Vertical slim chrome/white stiles
  box(0.024, mirH + 0.04, 0.032, 7.05, mirY, 3.43, chromeMat);
  box(0.024, mirH + 0.04, 0.032, 7.95, mirY, 3.438, chromeMat);
  box(0.024, mirH + 0.04, 0.032, 8.85, mirY, 3.43, chromeMat);

  // Bed against the window wall (x = 9.95) in the clear zone opposite the mirror wardrobe
  addSoftShadow(2.15, 1.65, 8.95, 5.18);
  rbox(2.02, 0.46, 1.52, 8.95, 0.23, 5.18, checkeredBedMat, 0.055, true);
  rbox(0.22, 0.24, 0.42, 9.76, 0.56, 4.7, pinkPillowMat, 0.055);
  rbox(0.22, 0.24, 0.42, 9.76, 0.56, 5.18, darkGreyFabricMat, 0.055);
  rbox(0.22, 0.24, 0.42, 9.76, 0.56, 5.66, pinkPillowMat, 0.055);

  // Story props (potted floor plant + purple suitcase near knot wall)
  addPlant(7.55, 0, 6.1, 0.72);
  rbox(0.42, 0.62, 0.24, 7.15, 0.31, 6.18, new THREE.MeshStandardMaterial({ color: 0x3b234a, roughness: 0.65 }), 0.03);

  const domeLamp = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 20), glossyWhiteMat);
  domeLamp.position.set(8.55, CEILING_HEIGHT - 0.45, 4.95);
  group.add(domeLamp);
  addBulb(8.55, CEILING_HEIGHT - 0.55, 4.95, 0.07, 0xfff5dd);

  addCurtainRod(9.96, 3.62, 9.96, 5.6);
  addPleatedCurtain(9.96, 3.78, 0.36, 2.48, 'z');
  addPleatedCurtain(9.96, 5.42, 0.36, 2.48, 'z');

  // =========================================================================
  // 5. BASTU (1x1m INFRARÖD BASTU — bastu-1.webp)
  // =========================================================================
  rbox(0.98, 0.14, 0.12, 4.54, 2.18, 5.2, saunaBenchMat, 0.01);
  addBulb(4.32, 2.1, 5.22, 0.035, 0xffe7b8);
  addBulb(4.78, 2.1, 5.22, 0.035, 0xffe7b8);
  rbox(0.92, 0.06, 0.44, 4.54, 0.46, 6.18, saunaBenchMat, 0.012, true);
  box(0.92, 0.42, 0.04, 4.54, 0.22, 5.98, saunaSlatsMat);
  rbox(0.76, 0.88, 0.03, 4.54, 1.2, 6.41, saunaSlatsMat, 0.008);
  rbox(0.03, 0.88, 0.72, 4.09, 1.2, 5.82, saunaSlatsMat, 0.008);
  rbox(0.68, 0.28, 0.025, 4.54, 0.25, 5.95, irPanels, 0.008);
  rbox(0.02, 0.16, 0.1, 4.99, 1.45, 5.52, blackMetalMat, 0.005);
  box(0.025, 0.04, 0.06, 4.985, 1.48, 5.52, new THREE.MeshBasicMaterial({ color: 0xff3b30 }));

  // =========================================================================
  // 6. HALL (hall-1.webp & hall-2.webp)
  // =========================================================================
  rbox(0.55, CEILING_HEIGHT - 0.08, 1.82, 6.51, (CEILING_HEIGHT - 0.08) / 2, 5.48, whiteMat, 0.01, true);
  box(0.02, CEILING_HEIGHT - 0.14, 0.88, 6.23, (CEILING_HEIGHT - 0.08) / 2, 5.02, mirrorMat);
  box(0.02, CEILING_HEIGHT - 0.14, 0.88, 6.23, (CEILING_HEIGHT - 0.08) / 2, 5.94, mirrorMat);
  box(0.03, CEILING_HEIGHT - 0.1, 0.03, 6.22, (CEILING_HEIGHT - 0.08) / 2, 5.48, whiteMat);

  // Black coat rack + small radiator + doormat + shoes!
  rbox(0.24, 0.03, 0.72, 5.26, 1.72, 5.82, blackMetalMat, 0.006);
  box(0.025, 0.28, 0.025, 5.16, 1.6, 5.52, blackMetalMat);
  box(0.025, 0.28, 0.025, 5.16, 1.6, 6.12, blackMetalMat);
  rbox(0.08, 0.52, 0.42, 5.19, 0.42, 5.95, whiteMat, 0.01);
  // Dark grey ribbed coir doormat inside entrance door
  rbox(
    0.75,
    0.014,
    0.46,
    5.67,
    0.012,
    6.12,
    new THREE.MeshStandardMaterial({ map: textures.doormatTex, roughness: 0.96 }),
    0.005
  );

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
  // 7. BADRUM (badrum-1.webp)
  // =========================================================================
  const showerGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.04,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const showerCurve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 2.02, 20, 1, true, 0, Math.PI / 2),
    showerGlassMat
  );
  showerCurve.position.set(5.28, 1.01, 0.08);
  group.add(showerCurve);
  box(0.028, 1.38, 0.028, 5.32, 1.5, 0.46, chromeMat);
  const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 20), chromeMat);
  showerHead.position.set(5.52, 2.16, 0.46);
  const ceilPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.55, 8), chromeMat);
  ceilPipe.rotation.z = Math.PI / 2;
  ceilPipe.position.set(6.05, CEILING_HEIGHT - 0.18, 0.08);
  // Detailed stainless steel floor drain grate (badrum-1.webp)
  const drainMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.18),
    new THREE.MeshStandardMaterial({ map: textures.floorDrain, roughness: 0.35, metalness: 0.75 })
  );
  drainMesh.rotation.x = -Math.PI / 2;
  drainMesh.position.set(5.88, 0.012, 0.92);
  group.add(showerHead, ceilPipe, drainMesh);

  // Vanity with textured porcelain sink top + two-drawer front + soap dispenser + backlit mirror + knitted bathmat + WC
  addSoftShadow(0.5, 0.78, 6.62, 0.84, 0.008);
  rbox(0.42, 0.62, 0.68, 6.62, 0.56, 0.84, glossyWhiteMat, 0.015, true);
  const vanityTopFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.4),
    new THREE.MeshStandardMaterial({
      map: textures.bathVanityTop,
      roughness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  vanityTopFace.rotation.x = -Math.PI / 2;
  vanityTopFace.rotation.z = Math.PI / 2;
  vanityTopFace.position.set(6.62, 0.878, 0.84);
  const vanityFrontFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.58),
    new THREE.MeshStandardMaterial({
      map: textures.bathVanityFront,
      roughness: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  vanityFrontFace.rotation.y = -Math.PI / 2;
  vanityFrontFace.position.set(6.398, 0.56, 0.84);
  group.add(vanityTopFace, vanityFrontFace);
  box(0.025, 0.16, 0.025, 6.72, 0.94, 0.84, blackMetalMat);
  box(0.09, 0.025, 0.025, 6.68, 1.0, 0.84, blackMetalMat);
  // Pink soap bottle on vanity (exact match to badrum-1.webp!)
  const soap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 10), pinkPillowMat);
  soap.position.set(6.72, 0.94, 1.04);
  group.add(soap);

  box(0.03, 0.84, 0.66, 6.81, 1.52, 0.84, mirrorMat);
  addBulb(6.77, 2.0, 0.84, 0.05, 0xffffff);
  rbox(0.06, 0.48, 0.24, 6.78, 1.48, 0.34, darkGreyFabricMat, 0.02);
  rbox(0.55, 0.018, 0.85, 6.08, 0.014, 1.38, knittedThrowMat, 0.008);
  addSoftShadow(0.62, 0.46, 6.52, 1.52, 0.008);
  rbox(0.56, 0.42, 0.36, 6.52, 0.21, 1.52, glossyWhiteMat, 0.06, true);
  rbox(0.18, 0.46, 0.36, 6.72, 0.62, 1.52, glossyWhiteMat, 0.04);

  // =========================================================================
  // 8. BALKONG (balkong-1.webp)
  // =========================================================================
  const glassTableMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.42,
    roughness: 0.08,
    metalness: 0.1,
  });
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.025, 24), glassTableMat);
  tableTop.position.set(-0.68, 0.72, 1.65);
  const tableRim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.015, 8, 24), chromeMat);
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.set(-0.68, 0.72, 1.65);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.18, 0.7, 14), chromeMat);
  tableLeg.position.set(-0.68, 0.36, 1.65);
  group.add(tableTop, tableRim, tableLeg);
  colliders.push({ minX: -1.02, maxX: -0.35, minZ: 1.3, maxZ: 2.0, active: true });

  rbox(0.42, 0.05, 0.42, -0.68, 0.45, 2.25, wickerMat, 0.02);
  rbox(0.42, 0.42, 0.05, -0.68, 0.66, 2.44, wickerMat, 0.02);
  rbox(0.42, 0.05, 0.42, -0.68, 0.45, 1.12, wickerMat, 0.02);

  const grillBowl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), screenMat);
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
