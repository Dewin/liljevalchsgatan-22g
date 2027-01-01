import * as THREE from 'three';
import { APARTMENT_DEPTH, APARTMENT_WIDTH, CEILING_HEIGHT } from '../data/apartmentData';
import { BoxCollider, InteractiveDoor } from '../types';
import { ApartmentTextures } from './textures';

export interface ArchitectureResult {
  group: THREE.Group;
  ceilingGroup: THREE.Group;
  colliders: BoxCollider[];
  doors: InteractiveDoor[];
}

export function buildArchitecture(textures: ApartmentTextures): ArchitectureResult {
  const group = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  const colliders: BoxCollider[] = [];
  const doors: InteractiveDoor[] = [];

  const H = CEILING_HEIGHT;
  const WALL_OUTER = 0.2;

  // Authentic Swedish matte off-white painted wallpaper (målartapet) with subtle micro-weave & normal map!
  const whiteWallMat = new THREE.MeshStandardMaterial({
    map: textures.whiteWallpaper,
    normalMap: textures.whiteWallpaperNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    color: 0xf4f3ef,
    roughness: 0.9,
  });
  const kitchenWallMat = new THREE.MeshStandardMaterial({
    map: textures.kitchenWallpaper,
    normalMap: textures.kitchenWallpaperNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.78,
    color: 0xf2f5f9,
  });
  const bathWallMat = new THREE.MeshStandardMaterial({
    map: textures.bathroomWallTile,
    normalMap: textures.bathroomWallNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.16,
    metalness: 0.06,
  });
  const saunaWallMat = new THREE.MeshStandardMaterial({
    map: textures.pbrOak.map,
    normalMap: textures.pbrOak.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: textures.pbrOak.roughnessMap,
    color: 0xe6c396,
    roughness: 0.72,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: textures.pbrPlaster.normalMap,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: 0.34,
  });
  const radiatorMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.26, metalness: 0.22 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f4ff,
    transparent: true,
    opacity: 0.18,
    roughness: 0.05,
    metalness: 0.08,
    reflectivity: 0.9,
  });
  const frostedGlassMat = new THREE.MeshStandardMaterial({
    color: 0xe6f1f8,
    transparent: true,
    opacity: 0.72,
    roughness: 0.7,
  });
  const saunaGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x6b4b30,
    transparent: true,
    opacity: 0.38,
    roughness: 0.08,
    metalness: 0.12,
  });
  const doorWoodMat = new THREE.MeshPhysicalMaterial({
    map: textures.swedishInteriorDoor,
    normalMap: textures.pbrPlaster.normalMap,
    normalScale: new THREE.Vector2(0.06, 0.06),
    roughness: 0.34,
    clearcoat: 0.16,
  });
  const entranceDoorOuterMat = new THREE.MeshStandardMaterial({
    map: textures.pbrOak.map,
    normalMap: textures.pbrOak.normalMap,
    roughnessMap: textures.pbrOak.roughnessMap,
    color: 0x7c5330,
    roughness: 0.52,
  });
  const entranceDoorInnerMat = new THREE.MeshPhysicalMaterial({ color: 0xfafbfc, roughness: 0.32, clearcoat: 0.2 });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x181b20, metalness: 0.55, roughness: 0.3 }); // matte black handles from hall-2.webp!

  function addBox(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    y1: number,
    y2: number,
    mat: THREE.Material,
    collide = true,
    parent: THREE.Object3D = group
  ): THREE.Mesh {
    const w = Math.abs(x2 - x1);
    const d = Math.abs(z2 - z1);
    const h = Math.abs(y2 - y1);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (collide && y1 < 1.8 && y2 > 0.2) {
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
    return mesh;
  }

  function addBaseboard(x1: number, z1: number, x2: number, z2: number) {
    const isX = Math.abs(x2 - x1) > Math.abs(z2 - z1);
    const len = isX ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const mesh = new THREE.Mesh(
      isX ? new THREE.BoxGeometry(len, 0.085, 0.022) : new THREE.BoxGeometry(0.022, 0.085, len),
      trimMat
    );
    mesh.position.set((x1 + x2) / 2, 0.0425, (z1 + z2) / 2);
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  function addRadiator(x: number, z: number, length: number, along: 'x' | 'z') {
    const rGroup = new THREE.Group();
    const body = new THREE.Mesh(
      along === 'x' ? new THREE.BoxGeometry(length, 0.56, 0.09) : new THREE.BoxGeometry(0.09, 0.56, length),
      radiatorMat
    );
    body.castShadow = true;
    body.receiveShadow = true;
    rGroup.add(body);
    // Vertical fin ribs for realism
    const ribs = Math.floor(length / 0.07);
    for (let i = 0; i < ribs; i++) {
      const offset = -length / 2 + 0.04 + i * 0.07;
      const rib = new THREE.Mesh(
        along === 'x' ? new THREE.BoxGeometry(0.015, 0.52, 0.1) : new THREE.BoxGeometry(0.1, 0.52, 0.015),
        trimMat
      );
      if (along === 'x') rib.position.x = offset;
      else rib.position.z = offset;
      rGroup.add(rib);
    }
    rGroup.position.set(x, 0.44, z);
    group.add(rGroup);
  }

  function addFloor(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    mat: THREE.Material,
    y = 0
  ) {
    const w = x2 - x1;
    const d = z2 - z1;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  function addWindow(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    sillY: number,
    topY: number,
    frosted = false
  ) {
    const isXAligned = Math.abs(x2 - x1) > Math.abs(z2 - z1);
    const length = isXAligned ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const h = topY - sillY;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;

    const paneGeo = isXAligned
      ? new THREE.BoxGeometry(length, h, 0.025)
      : new THREE.BoxGeometry(0.025, h, length);
    const pane = new THREE.Mesh(paneGeo, frosted ? frostedGlassMat : glassMat);
    pane.position.set(cx, sillY + h / 2, cz);
    group.add(pane);

    const frameThick = 0.055;
    const depth = 0.18;
    // Authentic dark polished Swedish stone window sills (matches real living room photo!)
    const sillMat = new THREE.MeshStandardMaterial({
      map: textures.carraraMarble,
      color: 0x3b3532,
      roughness: 0.24,
      metalness: 0.08,
    });
    const frameGroup = new THREE.Group();
    if (isXAligned) {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(length, frameThick, depth), trimMat);
      topBar.position.set(cx, topY - frameThick / 2, cz);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(length + 0.1, 0.04, depth + 0.12), sillMat);
      botBar.position.set(cx, sillY, cz + (cz < 1 ? 0.06 : -0.06));
      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, depth), trimMat);
      leftBar.position.set(Math.min(x1, x2) + frameThick / 2, sillY + h / 2, cz);
      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, depth), trimMat);
      rightBar.position.set(Math.max(x1, x2) - frameThick / 2, sillY + h / 2, cz);
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, 0.09), trimMat);
      midBar.position.set(cx, sillY + h / 2, cz);
      frameGroup.add(topBar, botBar, leftBar, rightBar, midBar);
    } else {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(depth, frameThick, length), trimMat);
      topBar.position.set(cx, topY - frameThick / 2, cz);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(depth + 0.12, 0.04, length + 0.1), sillMat);
      botBar.position.set(cx + (cx < 1 ? 0.06 : -0.06), sillY, cz);
      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(depth, h, frameThick), trimMat);
      leftBar.position.set(cx, sillY + h / 2, Math.min(z1, z2) + frameThick / 2);
      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(depth, h, frameThick), trimMat);
      rightBar.position.set(cx, sillY + h / 2, Math.max(z1, z2) - frameThick / 2);
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.045), trimMat);
      midBar.position.set(cx, sillY + h / 2, cz);
      frameGroup.add(topBar, botBar, leftBar, rightBar, midBar);
    }
    group.add(frameGroup);
  }

  function addDoor(opts: {
    id: string;
    label: string;
    hingeX: number;
    hingeZ: number;
    width: number;
    axis: 'x' | 'z';
    dir: 1 | -1;
    openDelta: number;
    style?: 'standard' | 'balcony' | 'sauna' | 'entrance';
    startOpen?: boolean;
  }) {
    const doorH = 2.1; // Verklig dörrhöjd 2.10 m
    const thick = 0.05;
    const pivot = new THREE.Group();
    pivot.position.set(opts.hingeX, 0, opts.hingeZ);

    // Door frame casing (dörrfoder) for architectural realism
    const frameW = 0.055;
    const frameD = 0.15;
    const endX = opts.axis === 'x' ? opts.hingeX + opts.width * opts.dir : opts.hingeX;
    const endZ = opts.axis === 'z' ? opts.hingeZ + opts.width * opts.dir : opts.hingeZ;
    const midX = (opts.hingeX + endX) / 2;
    const midZ = (opts.hingeZ + endZ) / 2;
    if (opts.axis === 'x') {
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(opts.width + frameW * 2, frameW, frameD), trimMat);
      fTop.position.set(midX, doorH + frameW / 2, opts.hingeZ);
      const fL = new THREE.Mesh(new THREE.BoxGeometry(frameW, doorH, frameD), trimMat);
      fL.position.set(opts.hingeX - frameW * 0.4 * opts.dir, doorH / 2, opts.hingeZ);
      const fR = new THREE.Mesh(new THREE.BoxGeometry(frameW, doorH, frameD), trimMat);
      fR.position.set(endX + frameW * 0.4 * opts.dir, doorH / 2, opts.hingeZ);
      group.add(fTop, fL, fR);
    } else {
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(frameD, frameW, opts.width + frameW * 2), trimMat);
      fTop.position.set(opts.hingeX, doorH + frameW / 2, midZ);
      const fL = new THREE.Mesh(new THREE.BoxGeometry(frameD, doorH, frameW), trimMat);
      fL.position.set(opts.hingeX, doorH / 2, opts.hingeZ - frameW * 0.4 * opts.dir);
      const fR = new THREE.Mesh(new THREE.BoxGeometry(frameD, doorH, frameW), trimMat);
      fR.position.set(opts.hingeX, doorH / 2, endZ + frameW * 0.4 * opts.dir);
      group.add(fTop, fL, fR);
    }

    const leafGroup = new THREE.Group();
    const offset = (opts.width / 2) * opts.dir;

    if (opts.style === 'sauna') {
      const glass = new THREE.Mesh(
        opts.axis === 'x'
          ? new THREE.BoxGeometry(opts.width - 0.04, doorH - 0.06, 0.025)
          : new THREE.BoxGeometry(0.025, doorH - 0.06, opts.width - 0.04),
        saunaGlassMat
      );
      glass.position.set(opts.axis === 'x' ? offset : 0, doorH / 2, opts.axis === 'z' ? offset : 0);
      leafGroup.add(glass);

      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35), saunaWallMat);
      const hx = opts.axis === 'x' ? (opts.width - 0.1) * opts.dir : 0;
      const hz = opts.axis === 'z' ? (opts.width - 0.1) * opts.dir : 0;
      handle.position.set(hx, 1.05, hz);
      leafGroup.add(handle);
    } else if (opts.style === 'balcony') {
      const lowerH = 0.85;
      const upperH = doorH - lowerH;
      const lower = new THREE.Mesh(new THREE.BoxGeometry(thick, lowerH, opts.width), doorWoodMat);
      lower.position.set(0, lowerH / 2, offset);
      leafGroup.add(lower);

      const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(0.025, upperH - 0.1, opts.width - 0.12), glassMat);
      upperGlass.position.set(0, lowerH + upperH / 2, offset);
      leafGroup.add(upperGlass);

      const fTop = new THREE.Mesh(new THREE.BoxGeometry(thick, 0.06, opts.width), trimMat);
      fTop.position.set(0, doorH - 0.03, offset);
      const fSide1 = new THREE.Mesh(new THREE.BoxGeometry(thick, upperH, 0.06), trimMat);
      fSide1.position.set(0, lowerH + upperH / 2, 0.03 * opts.dir);
      const fSide2 = new THREE.Mesh(new THREE.BoxGeometry(thick, upperH, 0.06), trimMat);
      fSide2.position.set(0, lowerH + upperH / 2, (opts.width - 0.03) * opts.dir);
      leafGroup.add(fTop, fSide1, fSide2);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.12), handleMat);
      handle.position.set(0.05, 1.02, (opts.width - 0.09) * opts.dir);
      leafGroup.add(handle);
    } else {
      const geo =
        opts.axis === 'x'
          ? new THREE.BoxGeometry(opts.width, doorH, thick)
          : new THREE.BoxGeometry(thick, doorH, opts.width);
      // Entrance door: white painted on the apartment interior (-Z), warm oak wood on the stairwell exterior (+Z)!
      const mat =
        opts.style === 'entrance'
          ? [
              entranceDoorOuterMat,
              entranceDoorOuterMat,
              entranceDoorOuterMat,
              entranceDoorOuterMat,
              entranceDoorOuterMat, // +Z (trapphus)
              entranceDoorInnerMat, // -Z (vitmålad insida i hallen!)
            ]
          : doorWoodMat;
      const panel = new THREE.Mesh(geo, mat);
      panel.position.set(opts.axis === 'x' ? offset : 0, doorH / 2, opts.axis === 'z' ? offset : 0);
      panel.castShadow = true;
      panel.receiveShadow = true;
      leafGroup.add(panel);

      const handle = new THREE.Mesh(
        opts.axis === 'x' ? new THREE.BoxGeometry(0.12, 0.026, 0.11) : new THREE.BoxGeometry(0.11, 0.026, 0.12),
        handleMat
      );
      handle.position.set(
        opts.axis === 'x' ? (opts.width - 0.1) * opts.dir : 0,
        1.02,
        opts.axis === 'z' ? (opts.width - 0.1) * opts.dir : 0
      );
      leafGroup.add(handle);
    }

    leafGroup.userData = { doorId: opts.id };
    leafGroup.traverse((obj) => {
      obj.userData = { doorId: opts.id };
    });

    pivot.add(leafGroup);
    group.add(pivot);

    const pad = 0.08;
    const minX =
      opts.axis === 'x' ? Math.min(opts.hingeX, opts.hingeX + opts.width * opts.dir) : opts.hingeX - pad;
    const maxX =
      opts.axis === 'x' ? Math.max(opts.hingeX, opts.hingeX + opts.width * opts.dir) : opts.hingeX + pad;
    const minZ =
      opts.axis === 'z' ? Math.min(opts.hingeZ, opts.hingeZ + opts.width * opts.dir) : opts.hingeZ - pad;
    const maxZ =
      opts.axis === 'z' ? Math.max(opts.hingeZ, opts.hingeZ + opts.width * opts.dir) : opts.hingeZ + pad;

    const startOpen = !!opts.startOpen;
    const collider: BoxCollider = {
      minX,
      maxX,
      minZ,
      maxZ,
      id: opts.id,
      active: !startOpen,
    };
    colliders.push(collider);

    const openAngle = opts.openDelta;
    pivot.rotation.y = startOpen ? openAngle : 0;

    doors.push({
      id: opts.id,
      label: opts.label,
      pivot,
      closedAngle: 0,
      openAngle,
      isOpen: startOpen,
      currentAngle: startOpen ? openAngle : 0,
      collider,
      mesh: leafGroup,
      isBalcony: opts.style === 'balcony',
    });
  }

  // ===================== HIGH-RES PBR FLOORS (ZERO OVERLAP = ZERO Z-FIGHTING!) =====================
  // 1. Vardagsrum (x: 0..5.20, z: 0..3.75) — authentic medium cool-grey rectangular laminate tiles
  addFloor(
    0,
    0,
    5.2,
    3.75,
    new THREE.MeshStandardMaterial({
      map: textures.livingFloor,
      normalMap: textures.livingFloorNormal,
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughnessMap: textures.livingFloorRough,
      color: 0xc2c6cc,
      roughness: 0.42,
      metalness: 0.06,
    })
  );
  // 2. Hall dark slate floor — split into two non-overlapping zones so it NEVER overlaps Vardagsrum!
  const hallFloorMat = new THREE.MeshStandardMaterial({
    map: textures.hallFloor,
    normalMap: textures.hallFloorNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.45,
  });
  addFloor(5.2, 1.9, 6.9, 5.25, hallFloorMat);
  addFloor(4.0, 3.75, 5.2, 5.2, hallFloorMat);

  // 3. Entrance black square tile zone (x: 5.08..6.85, z: 5.25..6.45) — clean non-overlapping boundary!
  addFloor(
    5.08,
    5.25,
    6.85,
    6.45,
    new THREE.MeshStandardMaterial({
      map: textures.entranceBlackTile,
      normalMap: textures.kitchenFloorNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: textures.kitchenFloorRough,
      roughness: 0.42,
      metalness: 0.08,
    }),
    0.002
  );
  // Chrome transition strip between dark slate hall and black entrance tiles
  const transStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.008, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 })
  );
  transStrip.position.set(5.96, 0.006, 5.25);
  group.add(transStrip);
  // 4. Kök (x: 6.90..10.05, z: 0..3.35)
  addFloor(
    6.9,
    0,
    10.05,
    3.35,
    new THREE.MeshStandardMaterial({
      map: textures.kitchenFloor,
      normalMap: textures.kitchenFloorNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: textures.kitchenFloorRough,
      roughness: 0.6,
      metalness: 0.08,
    })
  );
  // 5. Badrum warm beige-tan square floor tiles (x: 5.20..6.90, z: 0..1.90)
  addFloor(
    5.2,
    0,
    6.9,
    1.9,
    new THREE.MeshStandardMaterial({
      map: textures.bathroomFloorBeige,
      normalMap: textures.bathroomFloorNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.44,
    }),
    0.001
  );
  // 6. Sovrum vänster (x: 0..4.00, z: 3.75..6.45)
  addFloor(
    0,
    3.75,
    4.0,
    6.45,
    new THREE.MeshStandardMaterial({
      map: textures.bedroomFloor,
      normalMap: textures.bedroomFloorNormal,
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughnessMap: textures.bedroomFloorRough,
      roughness: 0.62,
    })
  );
  // 7. Sovrum höger (x: 6.85..10.05, z: 3.35..6.45 — starts at 6.90 to never overlap Hall!)
  addFloor(
    6.9,
    3.35,
    10.05,
    6.45,
    new THREE.MeshStandardMaterial({
      map: textures.bedroomFloor,
      normalMap: textures.bedroomFloorNormal,
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughnessMap: textures.bedroomFloorRough,
      roughness: 0.62,
    })
  );
  // 8. Bastu floor (x: 4.00..5.08, z: 5.20..6.45)
  addFloor(4.0, 5.2, 5.08, 6.45, saunaWallMat, 0.003);
  addFloor(
    -1.32,
    0.85,
    0.0,
    3.45,
    new THREE.MeshStandardMaterial({
      map: textures.balconyDeck,
      normalMap: textures.balconyDeckNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: textures.pbrWoodPlanks.roughnessMap,
      roughness: 0.82,
    }),
    -0.02
  );

  // ===================== CEILING =====================
  const ceilingMat = new THREE.MeshStandardMaterial({
    normalMap: textures.pbrPlaster.normalMap,
    normalScale: new THREE.Vector2(0.08, 0.08),
    color: 0xfafbfc,
    roughness: 0.94,
    side: THREE.DoubleSide,
  });
  const mainCeiling = new THREE.Mesh(new THREE.PlaneGeometry(APARTMENT_WIDTH + 0.4, APARTMENT_DEPTH + 0.4), ceilingMat);
  mainCeiling.rotation.x = Math.PI / 2;
  mainCeiling.position.set(APARTMENT_WIDTH / 2, H, APARTMENT_DEPTH / 2);
  ceilingGroup.add(mainCeiling);

  const saunaCeil = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 1.25), saunaWallMat);
  saunaCeil.position.set(4.54, 2.2, 5.82);
  ceilingGroup.add(saunaCeil);

  // ===================== OUTER WALLS =====================
  addBox(-WALL_OUTER, -WALL_OUTER, 2.75, 0, 0, H, whiteWallMat);
  addBox(2.75, -WALL_OUTER, 4.45, 0, 0, 0.85, whiteWallMat);
  addBox(2.75, -WALL_OUTER, 4.45, 0, 2.22, H, whiteWallMat, false);
  addWindow(2.75, -0.08, 4.45, -0.08, 0.85, 2.22);
  addBox(4.45, -WALL_OUTER, 5.75, 0, 0, H, whiteWallMat);
  addBox(5.75, -WALL_OUTER, 6.35, 0, 0, 1.3, bathWallMat);
  addBox(5.75, -WALL_OUTER, 6.35, 0, 2.22, H, bathWallMat, false);
  addWindow(5.75, -0.08, 6.35, -0.08, 1.3, 2.22, true);
  addBox(6.35, -WALL_OUTER, APARTMENT_WIDTH + WALL_OUTER, 0, 0, H, whiteWallMat);

  addBox(-WALL_OUTER, 0, 0, 1.05, 0, H, whiteWallMat);
  addBox(-WALL_OUTER, 1.05, 0, 2.38, 0, 0.85, whiteWallMat);
  addBox(-WALL_OUTER, 1.05, 0, 2.38, 2.18, H, whiteWallMat, false);
  addWindow(-0.08, 1.05, -0.08, 2.38, 0.85, 2.18);
  addBox(-WALL_OUTER, 2.38, 0, 3.22, 2.16, H, whiteWallMat, false);
  addBox(-WALL_OUTER, 3.22, 0, 4.45, 0, H, whiteWallMat);
  addBox(-WALL_OUTER, 4.45, 0, 5.75, 0, 0.85, whiteWallMat);
  addBox(-WALL_OUTER, 4.45, 0, 5.75, 2.18, H, whiteWallMat, false);
  addWindow(-0.08, 4.45, -0.08, 5.75, 0.85, 2.18);
  addBox(-WALL_OUTER, 5.75, 0, APARTMENT_DEPTH + WALL_OUTER, 0, H, whiteWallMat);

  addBox(APARTMENT_WIDTH, 0, APARTMENT_WIDTH + WALL_OUTER, 1.15, 0, H, kitchenWallMat);
  addBox(APARTMENT_WIDTH, 1.15, APARTMENT_WIDTH + WALL_OUTER, 2.55, 0, 0.88, kitchenWallMat);
  addBox(APARTMENT_WIDTH, 1.15, APARTMENT_WIDTH + WALL_OUTER, 2.55, 2.22, H, kitchenWallMat, false);
  addWindow(APARTMENT_WIDTH + 0.08, 1.15, APARTMENT_WIDTH + 0.08, 2.55, 0.88, 2.22);
  addBox(APARTMENT_WIDTH, 2.55, APARTMENT_WIDTH + WALL_OUTER, 3.95, 0, H, whiteWallMat);
  addBox(APARTMENT_WIDTH, 3.95, APARTMENT_WIDTH + WALL_OUTER, 5.25, 0, 0.85, whiteWallMat);
  addBox(APARTMENT_WIDTH, 3.95, APARTMENT_WIDTH + WALL_OUTER, 5.25, 2.18, H, whiteWallMat, false);
  addWindow(APARTMENT_WIDTH + 0.08, 3.95, APARTMENT_WIDTH + 0.08, 5.25, 0.85, 2.18);
  addBox(APARTMENT_WIDTH, 5.25, APARTMENT_WIDTH + WALL_OUTER, APARTMENT_DEPTH + WALL_OUTER, 0, H, whiteWallMat);

  addBox(0, APARTMENT_DEPTH, 5.22, APARTMENT_DEPTH + WALL_OUTER, 0, H, whiteWallMat);
  addBox(5.22, APARTMENT_DEPTH, 6.12, APARTMENT_DEPTH + WALL_OUTER, 2.14, H, whiteWallMat, false);
  addBox(6.12, APARTMENT_DEPTH, APARTMENT_WIDTH, APARTMENT_DEPTH + WALL_OUTER, 0, H, whiteWallMat);

  // ===================== RADIATORS UNDER WINDOWS (authentic Swedish detail!) =====================
  addRadiator(0.06, 1.72, 1.15, 'z'); // Vardagsrum balcony window
  addRadiator(3.6, 0.06, 1.35, 'x');  // Vardagsrum top window
  addRadiator(9.98, 1.85, 1.18, 'z'); // Kök window (matches kok-3.webp!)
  addRadiator(0.06, 5.1, 1.1, 'z');   // Sovrum vänster window
  addRadiator(9.98, 4.6, 1.1, 'z');   // Sovrum höger window

  // ===================== BASEBOARDS (GOLVLISTER) & CEILING MOLDINGS (TAKLISTER) =====================
  addBaseboard(0.01, 0.01, 5.14, 0.01);
  addBaseboard(0.01, 3.68, 5.14, 3.68);
  addBaseboard(0.01, 0.01, 0.01, 2.38);
  addBaseboard(0.01, 3.22, 0.01, 3.68);
  addBaseboard(6.97, 3.28, 10.04, 3.28);
  addBaseboard(0.01, 6.44, 3.94, 6.44);
  addBaseboard(6.92, 6.44, 10.04, 6.44);

  // Subtle white ceiling cove moldings (taklister) around Vardagsrum for architectural depth
  function addCrownMolding(x1: number, z1: number, x2: number, z2: number) {
    const isX = Math.abs(x2 - x1) > Math.abs(z2 - z1);
    const len = isX ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const mesh = new THREE.Mesh(
      isX ? new THREE.BoxGeometry(len, 0.045, 0.032) : new THREE.BoxGeometry(0.032, 0.045, len),
      trimMat
    );
    mesh.position.set((x1 + x2) / 2, H - 0.022, (z1 + z2) / 2);
    group.add(mesh);
  }
  addCrownMolding(0.01, 0.015, 5.15, 0.015);
  addCrownMolding(0.01, 3.68, 5.15, 3.68);
  addCrownMolding(0.015, 0.01, 0.015, 3.68);
  addCrownMolding(5.13, 0.01, 5.13, 3.68);

  // ===================== INTERIOR WALLS =====================
  addBox(0, 3.69, 5.15, 3.81, 0, H, whiteWallMat);
  addBox(5.14, 0, 5.26, 2.55, 0, H, whiteWallMat);
  addBox(5.14, 2.55, 5.26, 3.75, 2.2, H, whiteWallMat, false);

  addBox(5.2, 1.84, 5.65, 1.96, 0, H, whiteWallMat);
  addBox(5.65, 1.84, 6.42, 1.96, 2.14, H, whiteWallMat, false);
  addBox(6.42, 1.84, 6.9, 1.96, 0, H, whiteWallMat);

  addBox(6.84, 0, 6.96, 1.95, 0, H, whiteWallMat);
  addBox(6.84, 1.95, 6.96, 2.8, 2.16, H, whiteWallMat, false);
  addBox(6.84, 2.8, 6.96, 3.4, 0, H, whiteWallMat);

  addBox(6.9, 3.29, 10.05, 3.41, 0, H, whiteWallMat);
  const kSouthWall = new THREE.Mesh(
    new THREE.PlaneGeometry(3.08, H),
    new THREE.MeshStandardMaterial({
      map: textures.kitchenWallpaper,
      normalMap: textures.kitchenWallpaperNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.78,
      color: 0xf2f5f9,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  kSouthWall.position.set(8.5, H / 2, 3.27);
  kSouthWall.rotation.y = Math.PI;
  group.add(kSouthWall);

  addBox(6.79, 3.35, 6.91, 3.55, 0, H, whiteWallMat);
  addBox(6.79, 3.55, 6.91, 4.35, 2.14, H, whiteWallMat, false);
  addBox(6.79, 4.35, 6.91, 6.45, 0, H, whiteWallMat);

  addBox(3.94, 3.75, 4.06, 3.92, 0, H, whiteWallMat);
  addBox(3.94, 3.92, 4.06, 4.72, 2.14, H, whiteWallMat, false);
  addBox(3.94, 4.72, 4.06, 6.45, 0, H, whiteWallMat);

  addBox(5.02, 5.2, 5.14, 6.45, 0, H, whiteWallMat);
  addBox(4.06, 5.14, 4.22, 5.26, 0, H, whiteWallMat);
  addBox(4.22, 5.14, 4.92, 5.26, 2.14, H, whiteWallMat, false);
  addBox(4.92, 5.14, 5.08, 5.26, 0, H, whiteWallMat);

  // Sauna interior wood paneling overlay
  const saunaBack = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 2.2), saunaWallMat);
  saunaBack.position.set(4.54, 1.1, 6.43);
  saunaBack.rotation.y = Math.PI;
  group.add(saunaBack);

  const saunaLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.2), saunaWallMat);
  saunaLeft.position.set(4.07, 1.1, 5.84);
  saunaLeft.rotation.y = Math.PI / 2;
  group.add(saunaLeft);

  const saunaRight = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.2), saunaWallMat);
  saunaRight.position.set(5.01, 1.1, 5.84);
  saunaRight.rotation.y = -Math.PI / 2;
  group.add(saunaRight);

  // Hallway leaf wallpaper overlays (+0.025m offset + polygonOffset = ZERO Z-fighting flickering!)
  const hallWpMat = new THREE.MeshStandardMaterial({
    map: textures.hallWallpaper,
    roughness: 0.84,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const hallWpSaunaSide = new THREE.Mesh(new THREE.PlaneGeometry(1.22, H), hallWpMat);
  hallWpSaunaSide.position.set(5.165, H / 2, 5.82);
  hallWpSaunaSide.rotation.y = Math.PI / 2;
  group.add(hallWpSaunaSide);

  const hallWpUpperLeft = new THREE.Mesh(new THREE.PlaneGeometry(0.65, H), hallWpMat);
  hallWpUpperLeft.position.set(5.285, H / 2, 2.22);
  hallWpUpperLeft.rotation.y = Math.PI / 2;
  group.add(hallWpUpperLeft);

  // Split hallway bathroom-wall wallpaper cleanly AROUND the bathroom doorway (x: 5.65..6.42)
  const hallWpBadrumL = new THREE.Mesh(new THREE.PlaneGeometry(0.45, H), hallWpMat);
  hallWpBadrumL.position.set(5.425, H / 2, 1.985);
  const hallWpBadrumR = new THREE.Mesh(new THREE.PlaneGeometry(0.48, H), hallWpMat);
  hallWpBadrumR.position.set(6.66, H / 2, 1.985);
  const hallWpBadrumTop = new THREE.Mesh(new THREE.PlaneGeometry(0.77, H - 2.14), hallWpMat);
  hallWpBadrumTop.position.set(6.035, 2.14 + (H - 2.14) / 2, 1.985);
  group.add(hallWpBadrumL, hallWpBadrumR, hallWpBadrumTop);

  // Iconic warm LED ceiling cove strip running around the hall ceiling perimeter!
  const coveLedMat = new THREE.MeshBasicMaterial({ color: 0xffe4b5 });
  const coveN = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.03, 0.03), coveLedMat);
  coveN.position.set(6.05, H - 0.03, 1.98);
  const coveW = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 4.3), coveLedMat);
  coveW.position.set(5.22, H - 0.03, 4.15);
  const coveE = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 4.3), coveLedMat);
  coveE.position.set(6.82, H - 0.03, 4.15);
  group.add(coveN, coveW, coveE);

  // Bathroom white tile overlays (2cm offset + polygonOffset = zero Z-fighting!)
  const bathOverlayMat = bathWallMat.clone();
  bathOverlayMat.polygonOffset = true;
  bathOverlayMat.polygonOffsetFactor = -2;
  bathOverlayMat.polygonOffsetUnits = -2;
  const bathLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.82, H), bathOverlayMat);
  bathLeft.position.set(5.29, H / 2, 0.95);
  bathLeft.rotation.y = Math.PI / 2;
  group.add(bathLeft);

  const bathRight = new THREE.Mesh(new THREE.PlaneGeometry(1.82, H), bathOverlayMat);
  bathRight.position.set(6.81, H / 2, 0.95);
  bathRight.rotation.y = -Math.PI / 2;
  group.add(bathRight);

  const bathTop = new THREE.Mesh(new THREE.PlaneGeometry(1.58, H), bathOverlayMat);
  bathTop.position.set(6.05, H / 2, 0.03);
  group.add(bathTop);

  // ===================== INTERACTIVE DOORS =====================
  addDoor({
    id: 'door-balcony',
    label: 'Balkongdörr',
    hingeX: 0.01,
    hingeZ: 3.2,
    width: 0.82,
    axis: 'z',
    dir: -1,
    openDelta: -Math.PI * 0.52,
    style: 'balcony',
  });
  addDoor({
    id: 'door-bathroom',
    label: 'Badrumsdörr',
    hingeX: 5.66,
    hingeZ: 1.9,
    width: 0.75,
    axis: 'x',
    dir: 1,
    openDelta: Math.PI * 0.52,
    style: 'standard',
  });
  addDoor({
    id: 'door-bedroom-left',
    label: 'Sovrum (vänster)',
    hingeX: 4.0,
    hingeZ: 3.93,
    width: 0.78,
    axis: 'z',
    dir: 1,
    openDelta: Math.PI * 0.5,
    style: 'standard',
    startOpen: true,
  });
  addDoor({
    id: 'door-bedroom-right',
    label: 'Sovrum (höger)',
    hingeX: 6.85,
    hingeZ: 3.56,
    width: 0.78,
    axis: 'z',
    dir: 1,
    openDelta: -Math.PI * 0.52,
    style: 'standard',
    startOpen: true,
  });
  addDoor({
    id: 'door-sauna',
    label: 'Bastudörr (IR-bastu)',
    hingeX: 4.23,
    hingeZ: 5.2,
    width: 0.68,
    axis: 'x',
    dir: 1,
    openDelta: Math.PI * 0.52,
    style: 'sauna',
  });
  addDoor({
    id: 'door-entrance',
    label: 'Ytterdörr (Trapphus 22G)',
    hingeX: 5.23,
    hingeZ: 6.45,
    width: 0.88,
    axis: 'x',
    dir: 1,
    openDelta: Math.PI * 0.45,
    style: 'entrance',
  });

  // Balcony railing colliders (height 0..1.08 so you can jump over if you really want to test gravity!)
  colliders.push(
    { minX: -1.45, maxX: -1.28, minZ: 0.8, maxZ: 3.5, minY: -0.1, maxY: 1.05, active: true },
    { minX: -1.45, maxX: 0.0, minZ: 0.75, maxZ: 0.9, minY: -0.1, maxY: 1.05, active: true },
    { minX: -1.45, maxX: 0.0, minZ: 3.4, maxZ: 3.55, minY: -0.1, maxY: 1.05, active: true }
  );

  return { group, ceilingGroup, colliders, doors };
}
