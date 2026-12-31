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

  const whiteWallMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 });
  const kitchenWallMat = new THREE.MeshStandardMaterial({
    map: textures.kitchenWallpaper,
    roughness: 0.82,
    color: 0xf0f3f7,
  });
  const bathWallMat = new THREE.MeshStandardMaterial({
    map: textures.bathroomWallTile,
    roughness: 0.35,
  });
  const saunaWallMat = new THREE.MeshStandardMaterial({
    map: textures.saunaWood,
    roughness: 0.72,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdcf0ff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.1,
  });
  const frostedGlassMat = new THREE.MeshStandardMaterial({
    color: 0xe6f1f8,
    transparent: true,
    opacity: 0.72,
    roughness: 0.75,
  });
  const saunaGlassMat = new THREE.MeshStandardMaterial({
    color: 0x6b4b30,
    transparent: true,
    opacity: 0.42,
    roughness: 0.12,
    metalness: 0.1,
  });
  const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.45 });
  const entranceDoorMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.55 });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0xd4d8de, metalness: 0.8, roughness: 0.25 });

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
        active: true,
      });
    }
    return mesh;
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

    // Glass pane
    const paneGeo = isXAligned
      ? new THREE.BoxGeometry(length, h, 0.03)
      : new THREE.BoxGeometry(0.03, h, length);
    const pane = new THREE.Mesh(paneGeo, frosted ? frostedGlassMat : glassMat);
    pane.position.set(cx, sillY + h / 2, cz);
    group.add(pane);

    // Frame + mullion
    const frameThick = 0.05;
    const depth = 0.16;
    const frameGroup = new THREE.Group();
    if (isXAligned) {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(length, frameThick, depth), trimMat);
      topBar.position.set(cx, topY - frameThick / 2, cz);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(length + 0.08, 0.04, depth + 0.1), trimMat);
      botBar.position.set(cx, sillY, cz + (cz < 1 ? 0.05 : -0.05));
      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, depth), trimMat);
      leftBar.position.set(Math.min(x1, x2) + frameThick / 2, sillY + h / 2, cz);
      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, depth), trimMat);
      rightBar.position.set(Math.max(x1, x2) - frameThick / 2, sillY + h / 2, cz);
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, 0.08), trimMat);
      midBar.position.set(cx, sillY + h / 2, cz);
      frameGroup.add(topBar, botBar, leftBar, rightBar, midBar);
    } else {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(depth, frameThick, length), trimMat);
      topBar.position.set(cx, topY - frameThick / 2, cz);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(depth + 0.1, 0.04, length + 0.08), trimMat);
      botBar.position.set(cx + (cx < 1 ? 0.05 : -0.05), sillY, cz);
      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(depth, h, frameThick), trimMat);
      leftBar.position.set(cx, sillY + h / 2, Math.min(z1, z2) + frameThick / 2);
      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(depth, h, frameThick), trimMat);
      rightBar.position.set(cx, sillY + h / 2, Math.max(z1, z2) - frameThick / 2);
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.04), trimMat);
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
    const doorH = 2.08;
    const thick = 0.05;
    const pivot = new THREE.Group();
    pivot.position.set(opts.hingeX, 0, opts.hingeZ);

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
      // Bottom white panel + upper glass window (matches vardagsrum photo!)
      const lowerH = 0.85;
      const upperH = doorH - lowerH;
      const lower = new THREE.Mesh(
        new THREE.BoxGeometry(thick, lowerH, opts.width),
        doorWoodMat
      );
      lower.position.set(0, lowerH / 2, offset);
      leafGroup.add(lower);

      const upperGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, upperH - 0.1, opts.width - 0.12),
        glassMat
      );
      upperGlass.position.set(0, lowerH + upperH / 2, offset);
      leafGroup.add(upperGlass);

      // Frame strips around glass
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
      const mat = opts.style === 'entrance' ? entranceDoorMat : doorWoodMat;
      const geo =
        opts.axis === 'x'
          ? new THREE.BoxGeometry(opts.width, doorH, thick)
          : new THREE.BoxGeometry(thick, doorH, opts.width);
      const panel = new THREE.Mesh(geo, mat);
      panel.position.set(opts.axis === 'x' ? offset : 0, doorH / 2, opts.axis === 'z' ? offset : 0);
      panel.castShadow = true;
      panel.receiveShadow = true;
      leafGroup.add(panel);

      const handle = new THREE.Mesh(
        opts.axis === 'x'
          ? new THREE.BoxGeometry(0.12, 0.028, 0.11)
          : new THREE.BoxGeometry(0.11, 0.028, 0.12),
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

    // Collider for closed door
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

  // ===================== FLOORS =====================
  // Vardagsrum
  addFloor(0, 0, 5.2, 3.75, new THREE.MeshStandardMaterial({ map: textures.livingFloor, roughness: 0.45 }));
  // Hall + Sauna vestibule
  addFloor(4.0, 1.9, 6.9, 6.45, new THREE.MeshStandardMaterial({ map: textures.hallFloor, roughness: 0.5 }));
  // Kök (dark slate tile)
  addFloor(6.9, 0, 10.05, 3.35, new THREE.MeshStandardMaterial({ map: textures.kitchenFloor, roughness: 0.48 }));
  // Badrum (dark slate tile matching kitchen)
  addFloor(5.2, 0, 6.9, 1.9, new THREE.MeshStandardMaterial({ map: textures.kitchenFloor, roughness: 0.42 }), 0.005);
  // Sovrum vänster (light oak laminate)
  addFloor(0, 3.75, 4.0, 6.45, new THREE.MeshStandardMaterial({ map: textures.bedroomFloor, roughness: 0.55 }));
  // Sovrum höger (light oak laminate)
  addFloor(6.85, 3.35, 10.05, 6.45, new THREE.MeshStandardMaterial({ map: textures.bedroomFloor, roughness: 0.55 }));
  // Bastu floor (warm wood slats)
  addFloor(4.0, 5.2, 5.08, 6.45, new THREE.MeshStandardMaterial({ map: textures.saunaWood, roughness: 0.72 }), 0.01);
  // Balkong floor (wood decking)
  addFloor(-1.32, 0.85, 0.0, 3.45, new THREE.MeshStandardMaterial({ map: textures.balconyWood, roughness: 0.82 }), -0.02);

  // ===================== CEILING (hidden in dollhouse view) =====================
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xfbfcfd, roughness: 0.92, side: THREE.DoubleSide });
  const mainCeiling = new THREE.Mesh(new THREE.PlaneGeometry(APARTMENT_WIDTH + 0.4, APARTMENT_DEPTH + 0.4), ceilingMat);
  mainCeiling.rotation.x = Math.PI / 2;
  mainCeiling.position.set(APARTMENT_WIDTH / 2, H, APARTMENT_DEPTH / 2);
  ceilingGroup.add(mainCeiling);

  // Sauna lower wooden ceiling (2.15m)
  const saunaCeil = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 1.25), saunaWallMat);
  saunaCeil.position.set(4.54, 2.15, 5.82);
  ceilingGroup.add(saunaCeil);

  // ===================== OUTER WALLS =====================
  // TOP OUTER WALL (z = 0, from x = -0.2 to 10.25)
  // Vardagsrum segment before top window (x: -0.2 -> 2.75)
  addBox(-WALL_OUTER, -WALL_OUTER, 2.75, 0, 0, H, whiteWallMat);
  // Vardagsrum top window (x: 2.75 -> 4.45, sill 0.85 -> 2.15)
  addBox(2.75, -WALL_OUTER, 4.45, 0, 0, 0.85, whiteWallMat);
  addBox(2.75, -WALL_OUTER, 4.45, 0, 2.15, H, whiteWallMat, false);
  addWindow(2.75, -0.08, 4.45, -0.08, 0.85, 2.15);
  // Between Vardagsrum window & Badrum window (x: 4.45 -> 5.75)
  addBox(4.45, -WALL_OUTER, 5.75, 0, 0, H, whiteWallMat);
  // Badrum frosted window (x: 5.75 -> 6.35, sill 1.25 -> 2.15)
  addBox(5.75, -WALL_OUTER, 6.35, 0, 0, 1.25, bathWallMat);
  addBox(5.75, -WALL_OUTER, 6.35, 0, 2.15, H, bathWallMat, false);
  addWindow(5.75, -0.08, 6.35, -0.08, 1.25, 2.15, true);
  // Badrum right -> Kök top wall (x: 6.35 -> 10.25)
  addBox(6.35, -WALL_OUTER, APARTMENT_WIDTH + WALL_OUTER, 0, 0, H, whiteWallMat);

  // LEFT OUTER WALL (x = 0, from z = 0 to 6.45)
  // Vardagsrum corner to balcony window (z: 0 -> 1.05)
  addBox(-WALL_OUTER, 0, 0, 1.05, 0, H, whiteWallMat);
  // Vardagsrum balcony window (z: 1.05 -> 2.38, sill 0.85 -> 2.12)
  addBox(-WALL_OUTER, 1.05, 0, 2.38, 0, 0.85, whiteWallMat);
  addBox(-WALL_OUTER, 1.05, 0, 2.38, 2.12, H, whiteWallMat, false);
  addWindow(-0.08, 1.05, -0.08, 2.38, 0.85, 2.12);
  // Balcony door opening (z: 2.38 -> 3.22, height 2.12)
  addBox(-WALL_OUTER, 2.38, 0, 3.22, 2.12, H, whiteWallMat, false);
  // Between balcony door and Sovrum vänster window (z: 3.22 -> 4.45)
  addBox(-WALL_OUTER, 3.22, 0, 4.45, 0, H, whiteWallMat);
  // Sovrum vänster window (z: 4.45 -> 5.75, sill 0.85 -> 2.12)
  addBox(-WALL_OUTER, 4.45, 0, 5.75, 0, 0.85, whiteWallMat);
  addBox(-WALL_OUTER, 4.45, 0, 5.75, 2.12, H, whiteWallMat, false);
  addWindow(-0.08, 4.45, -0.08, 5.75, 0.85, 2.12);
  // Bottom left corner (z: 5.75 -> 6.65)
  addBox(-WALL_OUTER, 5.75, 0, APARTMENT_DEPTH + WALL_OUTER, 0, H, whiteWallMat);

  // RIGHT OUTER WALL (x = 10.05, from z = 0 to 6.45)
  // Kök top right corner (z: 0 -> 1.15)
  addBox(APARTMENT_WIDTH, 0, APARTMENT_WIDTH + WALL_OUTER, 1.15, 0, H, kitchenWallMat);
  // Kök window (z: 1.15 -> 2.55, sill 0.88 -> 2.15)
  addBox(APARTMENT_WIDTH, 1.15, APARTMENT_WIDTH + WALL_OUTER, 2.55, 0, 0.88, kitchenWallMat);
  addBox(APARTMENT_WIDTH, 1.15, APARTMENT_WIDTH + WALL_OUTER, 2.55, 2.15, H, kitchenWallMat, false);
  addWindow(APARTMENT_WIDTH + 0.08, 1.15, APARTMENT_WIDTH + 0.08, 2.55, 0.88, 2.15);
  // Between Kök window & Sovrum höger window (z: 2.55 -> 3.95)
  addBox(APARTMENT_WIDTH, 2.55, APARTMENT_WIDTH + WALL_OUTER, 3.95, 0, H, whiteWallMat);
  // Sovrum höger window (z: 3.95 -> 5.25, sill 0.85 -> 2.12)
  addBox(APARTMENT_WIDTH, 3.95, APARTMENT_WIDTH + WALL_OUTER, 5.25, 0, 0.85, whiteWallMat);
  addBox(APARTMENT_WIDTH, 3.95, APARTMENT_WIDTH + WALL_OUTER, 5.25, 2.12, H, whiteWallMat, false);
  addWindow(APARTMENT_WIDTH + 0.08, 3.95, APARTMENT_WIDTH + 0.08, 5.25, 0.85, 2.12);
  // Bottom right corner (z: 5.25 -> 6.65)
  addBox(APARTMENT_WIDTH, 5.25, APARTMENT_WIDTH + WALL_OUTER, APARTMENT_DEPTH + WALL_OUTER, 0, H, whiteWallMat);

  // BOTTOM OUTER WALL (z = 6.45, from x = 0 to 10.05)
  // Left of entrance door (x: 0 -> 5.22)
  addBox(0, APARTMENT_DEPTH, 5.22, APARTMENT_DEPTH + WALL_OUTER, 0, H, whiteWallMat);
  // Entrance door transom (x: 5.22 -> 6.12)
  addBox(5.22, APARTMENT_DEPTH, 6.12, APARTMENT_DEPTH + WALL_OUTER, 2.1, H, whiteWallMat, false);
  // Right of entrance door (x: 6.12 -> 10.05)
  addBox(6.12, APARTMENT_DEPTH, APARTMENT_WIDTH, APARTMENT_DEPTH + WALL_OUTER, 0, H, whiteWallMat);

  // ===================== INTERIOR WALLS =====================
  // 1. Vardagsrum / Sovrum vänster horizontal wall (z = 3.75, x: 0 -> 5.15)
  addBox(0, 3.69, 5.15, 3.81, 0, H, whiteWallMat);

  // 2. Vardagsrum / Badrum+Hall vertical wall (x = 5.20, z: 0 -> 2.55; open passage z: 2.55 -> 3.75)
  addBox(5.14, 0, 5.26, 2.55, 0, H, whiteWallMat);
  addBox(5.14, 2.55, 5.26, 3.75, 2.15, H, whiteWallMat, false); // lintel over living room opening

  // 3. Badrum bottom wall (z = 1.90, x: 5.20 -> 6.90, door at x: 5.65 -> 6.42)
  addBox(5.2, 1.84, 5.65, 1.96, 0, H, whiteWallMat);
  addBox(5.65, 1.84, 6.42, 1.96, 2.1, H, whiteWallMat, false);
  addBox(6.42, 1.84, 6.9, 1.96, 0, H, whiteWallMat);

  // 4. Badrum / Kök vertical wall (x = 6.90, z: 0 -> 1.95; kitchen doorway z: 1.95 -> 2.80)
  addBox(6.84, 0, 6.96, 1.95, 0, H, whiteWallMat);
  addBox(6.84, 1.95, 6.96, 2.8, 2.12, H, whiteWallMat, false);
  addBox(6.84, 2.8, 6.96, 3.4, 0, H, whiteWallMat);

  // 5. Kök / Sovrum höger horizontal wall (z = 3.35, x: 6.90 -> 10.05)
  addBox(6.9, 3.29, 10.05, 3.41, 0, H, whiteWallMat);
  // Kitchen wallpaper overlay on kitchen side of south wall
  const kSouthWall = new THREE.Mesh(new THREE.PlaneGeometry(3.05, H), kitchenWallMat);
  kSouthWall.position.set(8.5, H / 2, 3.285);
  kSouthWall.rotation.y = Math.PI;
  group.add(kSouthWall);

  // 6. Hall / Sovrum höger vertical wall (x = 6.85, z: 3.35 -> 6.45, door at z: 3.55 -> 4.35)
  addBox(6.79, 3.35, 6.91, 3.55, 0, H, whiteWallMat);
  addBox(6.79, 3.55, 6.91, 4.35, 2.1, H, whiteWallMat, false);
  addBox(6.79, 4.35, 6.91, 6.45, 0, H, whiteWallMat);

  // 7. Sovrum vänster right wall (x = 4.00, z: 3.75 -> 6.45, door at z: 3.92 -> 4.72)
  addBox(3.94, 3.75, 4.06, 3.92, 0, H, whiteWallMat);
  addBox(3.94, 3.92, 4.06, 4.72, 2.1, H, whiteWallMat, false);
  addBox(3.94, 4.72, 4.06, 6.45, 0, H, whiteWallMat);

  // 8. Bastu (1x1m infraröd) walls: x: 4.00 -> 5.08, z: 5.20 -> 6.45
  // Right wall of Bastu (x = 5.08, z: 5.20 -> 6.45)
  addBox(5.02, 5.2, 5.14, 6.45, 0, H, whiteWallMat);
  // Front wall of Bastu (z = 5.20, x: 4.06 -> 5.08, glass door x: 4.22 -> 4.92)
  addBox(4.06, 5.14, 4.22, 5.26, 0, H, whiteWallMat);
  addBox(4.22, 5.14, 4.92, 5.26, 2.1, H, whiteWallMat, false);
  addBox(4.92, 5.14, 5.08, 5.26, 0, H, whiteWallMat);

  // Sauna interior wood paneling overlay (all 3 inner walls)
  const saunaBack = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 2.15), saunaWallMat);
  saunaBack.position.set(4.54, 1.075, 6.43);
  saunaBack.rotation.y = Math.PI;
  group.add(saunaBack);

  const saunaLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.15), saunaWallMat);
  saunaLeft.position.set(4.07, 1.075, 5.84);
  saunaLeft.rotation.y = Math.PI / 2;
  group.add(saunaLeft);

  const saunaRight = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.15), saunaWallMat);
  saunaRight.position.set(5.01, 1.075, 5.84);
  saunaRight.rotation.y = -Math.PI / 2;
  group.add(saunaRight);

  // Bathroom white tile overlays on interior walls
  const bathLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.82, H), bathWallMat);
  bathLeft.position.set(5.265, H / 2, 0.95);
  bathLeft.rotation.y = Math.PI / 2;
  group.add(bathLeft);

  const bathRight = new THREE.Mesh(new THREE.PlaneGeometry(1.82, H), bathWallMat);
  bathRight.position.set(6.835, H / 2, 0.95);
  bathRight.rotation.y = -Math.PI / 2;
  group.add(bathRight);

  const bathTop = new THREE.Mesh(new THREE.PlaneGeometry(1.58, H), bathWallMat);
  bathTop.position.set(6.05, H / 2, 0.01);
  group.add(bathTop);

  // ===================== INTERACTIVE DOORS =====================
  // 1. Balkongdörr (opens inward into vardagsrum)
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

  // 2. Badrumsdörr (opens into bathroom)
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

  // 3. Sovrum vänster dörr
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

  // 4. Sovrum höger dörr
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

  // 5. Bastudörr (glass door opening outward into hall vestibule)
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

  // 6. Ytterdörr (entrance door)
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

  // Balcony railing colliders so player doesn't fall off the 2nd floor!
  colliders.push(
    { minX: -1.45, maxX: -1.28, minZ: 0.8, maxZ: 3.5, active: true },
    { minX: -1.45, maxX: 0.0, minZ: 0.75, maxZ: 0.9, active: true },
    { minX: -1.45, maxX: 0.0, minZ: 3.4, maxZ: 3.55, active: true }
  );

  return { group, ceilingGroup, colliders, doors };
}
