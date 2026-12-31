import * as THREE from 'three';
import { APARTMENT_DEPTH, APARTMENT_WIDTH, CEILING_HEIGHT, FLOOR_LEVEL_HEIGHT } from '../data/apartmentData';
import { ApartmentTextures } from './textures';

export interface ExteriorResult {
  group: THREE.Group;
  skyMesh: THREE.Mesh;
  skyMat: THREE.MeshBasicMaterial;
  backdropMats: THREE.MeshBasicMaterial[];
}

export function buildExterior(textures: ApartmentTextures): ExteriorResult {
  const group = new THREE.Group();
  const backdropMats: THREE.MeshBasicMaterial[] = [];

  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickExterior,
    normalMap: textures.brickExteriorNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.88,
    color: 0xf2ead6,
  });
  const yellowBrickNeighborMat = new THREE.MeshStandardMaterial({
    map: textures.brickExterior,
    roughness: 0.86,
    color: 0xebdcb8,
  });
  const whiteRailingMat = new THREE.MeshStandardMaterial({
    map: textures.balconyCorrugated,
    roughness: 0.48,
  });
  const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.45 });
  const blackMetalMat = new THREE.MeshStandardMaterial({ color: 0x1b1f24, metalness: 0.78, roughness: 0.24 });
  const roofTileMat = new THREE.MeshStandardMaterial({ color: 0x9b4330, roughness: 0.82 });
  const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.85 });
  const windowGlassMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.18, metalness: 0.55 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x737880, roughness: 0.92 });

  const cx = APARTMENT_WIDTH / 2;
  const cz = APARTMENT_DEPTH / 2;
  const groundY = -FLOOR_LEVEL_HEIGHT; // -6.4m (3rd floor!)

  // ===================== TOP-FLOOR (VÅN 3) BALCONY STRUCTURE =====================
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 2.72), whiteRailingMat);
  slab.position.set(-0.68, -0.1, 2.15);
  slab.receiveShadow = true;
  group.add(slab);

  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 2.72), whiteRailingMat);
  frontPanel.position.set(-1.34, 0.44, 2.15);
  frontPanel.castShadow = true;
  frontPanel.receiveShadow = true;
  group.add(frontPanel);

  const sidePanelN = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.92, 0.08), whiteRailingMat);
  sidePanelN.position.set(-0.68, 0.44, 0.84);
  group.add(sidePanelN);

  const sidePanelS = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.92, 0.08), whiteRailingMat);
  sidePanelS.position.set(-0.68, 0.44, 3.46);
  group.add(sidePanelS);

  const railH = 1.06;
  const railFront = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 2.74), blackMetalMat);
  railFront.position.set(-1.34, railH, 2.15);
  const railN = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.04), blackMetalMat);
  railN.position.set(-0.68, railH, 0.84);
  const railS = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.04), blackMetalMat);
  railS.position.set(-0.68, railH, 3.46);
  group.add(railFront, railN, railS);

  for (const [px, pz] of [
    [-1.34, 0.86],
    [-1.34, 1.7],
    [-1.34, 2.6],
    [-1.34, 3.44],
    [-0.65, 0.84],
    [-0.65, 3.46],
  ]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.03), blackMetalMat);
    post.position.set(px, 0.97, pz);
    group.add(post);
  }

  // 1957 Swedish roof eaves overhang above Floor 3
  const eaves = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, APARTMENT_DEPTH + 0.8), whiteTrimMat);
  eaves.position.set(-0.22, CEILING_HEIGHT + 0.18, cz);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, APARTMENT_DEPTH + 0.8), roofTileMat);
  roofTrim.position.set(-0.2, CEILING_HEIGHT + 0.34, cz);
  group.add(eaves, roofTrim);

  // Lower-floor neighbor balcony directly below (Floor 2)
  const lowerBalcony = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.95, 2.72), whiteRailingMat);
  lowerBalcony.position.set(-0.68, -3.2 + 0.44, 2.15);
  group.add(lowerBalcony);

  // ===================== OWN BUILDING LOWER 2 FLOORS (Vån 1 & 2, 6.4m yellow brick) =====================
  const lowerBuilding = new THREE.Mesh(
    new THREE.BoxGeometry(APARTMENT_WIDTH + 0.5, FLOOR_LEVEL_HEIGHT, APARTMENT_DEPTH + 0.5),
    brickMat
  );
  lowerBuilding.position.set(cx, -FLOOR_LEVEL_HEIGHT / 2 - 0.05, cz);
  lowerBuilding.receiveShadow = true;
  group.add(lowerBuilding);

  // ===================== GROUND & SATELLITE-ACCURATE MARIEKÄLL 3D NEIGHBORHOOD =====================
  // Based directly on Google Maps 3D Satellite view of Liljevalchsgatan 22G!
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x557d3e, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(95, 48), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(cx, groundY, cz);
  ground.receiveShadow = true;
  group.add(ground);

  /** Helper: Build a realistic 1950s Swedish 3-story lamellhus (pitched red roof, windows, balconies) */
  function addLamellhus(
    x: number,
    z: number,
    lenX: number,
    depthZ: number,
    heightY: number,
    rotY = 0,
    wallMat: THREE.Material = yellowBrickNeighborMat,
    roofMat: THREE.Material = roofTileMat,
    addBalconies = true
  ) {
    const b = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(lenX, heightY, depthZ), wallMat);
    body.position.y = heightY / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    b.add(body);

    // Proper extruded gable pitched roof along X
    const roofH = 2.3;
    const shape = new THREE.Shape();
    shape.moveTo(-depthZ / 2 - 0.35, 0);
    shape.lineTo(0, roofH);
    shape.lineTo(depthZ / 2 + 0.35, 0);
    shape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: lenX + 0.5, bevelEnabled: false });
    roofGeo.translate(0, 0, -(lenX + 0.5) / 2);
    roofGeo.rotateY(Math.PI / 2);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = heightY;
    roof.castShadow = true;
    b.add(roof);

    // Rows of realistic apartment windows along both long sides & gables
    const floors = Math.max(2, Math.round(heightY / 3.0));
    const cols = Math.max(2, Math.floor(lenX / 3.2));
    for (let f = 0; f < floors; f++) {
      const wy = 1.6 + f * (heightY / floors);
      for (let c = 0; c < cols; c++) {
        const wx = -lenX / 2 + 1.8 + c * ((lenX - 3.6) / Math.max(1, cols - 1));
        for (const side of [-1, 1]) {
          const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 0.08), whiteTrimMat);
          wFrame.position.set(wx, wy, side * (depthZ / 2 + 0.02));
          const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.18, 0.1), windowGlassMat);
          wPane.position.set(wx, wy, side * (depthZ / 2 + 0.03));
          b.add(wFrame, wPane);
        }
        // White balconies on alternating columns (just like 22A-E & Erikshällsgatan in step_69.png!)
        if (addBalconies && c % 2 === 0 && f >= 1) {
          const bal = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 1.1), whiteTrimMat);
          bal.position.set(wx, wy - 0.35, depthZ / 2 + 0.55);
          b.add(bal);
        }
      }
      // Gable windows facing our balcony
      for (const gz of [-depthZ * 0.24, depthZ * 0.24]) {
        const gw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 1.05), windowGlassMat);
        gw.position.set(lenX / 2 + 0.02, wy, gz);
        b.add(gw);
      }
    }

    b.position.set(x, groundY, z);
    b.rotation.y = rotY;
    group.add(b);
  }

  // 1. WEST / SOUTHWEST (BALCONY SIDE — EXACT MATCH TO step_69.png!):
  //    Two long parallel yellow-brick 3-story buildings stretching AWAY from 22G (-X), framing the green inner courtyard!
  //    Left parallel building: Liljevalchsgatan 22A–E (z ~ +12, x: -16 -> -54)
  addLamellhus(-34, 12.5, 36, 9.2, 9.4, 0.02, yellowBrickNeighborMat, roofTileMat, true);
  //    Right parallel building: Erikshällsgatan long block (z ~ -12.5, x: -15 -> -55)
  addLamellhus(-35, -13.5, 38, 9.2, 9.4, -0.02, yellowBrickNeighborMat, roofTileMat, true);
  //    Far end transverse building (Mimmos Pizzeria block closing the courtyard at x ~ -62)
  addLamellhus(-63, 0, 22, 9.5, 9.6, Math.PI / 2, new THREE.MeshStandardMaterial({ color: 0xc9cfd6, roughness: 0.85 }), darkRoofMat, false);
  //    Stepped Linnégatan apartment row further to the south-west (left side in step_69.png)
  addLamellhus(-22, 31, 14, 8.5, 9.2, 0.05, yellowBrickNeighborMat, roofTileMat, false);
  addLamellhus(-38, 33, 14, 8.5, 9.2, 0.05, yellowBrickNeighborMat, roofTileMat, false);

  //    Courtyard walkways & parking lanes (EXACTLY as in step_57.png: parking is south of 22G and along outer edges, green lawn in center!)
  const parkingSouth = new THREE.Mesh(new THREE.PlaneGeometry(34, 8.5), asphaltMat);
  parkingSouth.rotation.x = -Math.PI / 2;
  parkingSouth.position.set(-14, groundY + 0.02, 20.5);
  group.add(parkingSouth);

  const gardenPath = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 22), new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 }));
  gardenPath.rotation.x = -Math.PI / 2;
  gardenPath.position.set(-5.5, groundY + 0.02, -4.5);
  group.add(gardenPath);

  // 2. EAST / NORTHEAST (KITCHEN & RIGHT BEDROOM SIDE — SÄTERSGATAN DETACHED VILLAS + SWEDISH FLAGPOLE!)
  addLamellhus(23.5, 6.0, 9.5, 7.5, 5.2, 0.12, new THREE.MeshStandardMaterial({ color: 0xd8cdb8, roughness: 0.85 }), roofTileMat, false);
  addLamellhus(25.5, -5.5, 10.0, 7.8, 5.6, -0.06, new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.85 }), darkRoofMat, false);
  addLamellhus(24.0, -17.5, 9.0, 7.5, 5.4, 0.08, new THREE.MeshStandardMaterial({ color: 0xe2d8c5, roughness: 0.85 }), roofTileMat, false);

  // Iconic white Swedish flagpole with blue-and-yellow pennant visible from kitchen window!
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 10.5, 10), whiteTrimMat);
  pole.position.set(17.5, groundY + 5.25, 0.5);
  const flagBlue = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.35, 1.4), new THREE.MeshBasicMaterial({ color: 0x006aa7 }));
  flagBlue.position.set(17.5, groundY + 10.0, 1.2);
  const flagYellow = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.12, 1.4), new THREE.MeshBasicMaterial({ color: 0xfecc00 }));
  flagYellow.position.set(17.5, groundY + 10.0, 1.2);
  group.add(pole, flagBlue, flagYellow);

  // 3. NORTH / NORTHWEST (LIVING ROOM TOP WINDOW SIDE — DETACHED HOUSES & ERIKSHÄLLSGATAN TREES)
  addLamellhus(8.0, -21.0, 9.5, 7.5, 5.6, 0.15, new THREE.MeshStandardMaterial({ color: 0xe8e0c8, roughness: 0.85 }), darkRoofMat, false);
  addLamellhus(-4.5, -24.5, 11.0, 8.0, 6.2, -0.1, new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.85 }), darkRoofMat, false);

  // ===================== REAL 3D TREES & BUSHES IN THE INNER COURTYARD =====================
  const birchTrunkMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.85 });
  const pineTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6b5340, roughness: 0.9 });
  const foliageLight = new THREE.MeshStandardMaterial({ color: 0x4b7d3b, roughness: 0.86 });
  const foliageMid = new THREE.MeshStandardMaterial({ color: 0x3b6c34, roughness: 0.88 });
  const foliageDark = new THREE.MeshStandardMaterial({ color: 0x2a542d, roughness: 0.9 });

  // Tree placements directly matching the dense green courtyard in step_57.png & step_69.png!
  const treeSpots: [number, number, number, boolean][] = [
    // Right outside 22G balcony in the green courtyard between 22G and 22A-E / Erikshällsgatan:
    [-7.5, -1.5, 9.6, true],
    [-11.5, 3.5, 10.4, true],
    [-9.5, -7.2, 8.8, false],
    [-16.5, -1.0, 10.8, true],
    [-23.0, 1.5, 9.5, true],
    [-28.5, -2.5, 10.2, false],
    [-36.0, 1.0, 9.8, true],
    [-44.0, -1.5, 10.5, false],
    [-8.5, 10.5, 8.5, true],
    // North/living-room window lush green belt:
    [1.5, -9.5, 9.6, true],
    [7.5, -10.8, 10.2, false],
    [-3.0, -11.2, 9.2, true],
    // East/kitchen garden trees:
    [16.5, -3.5, 8.6, true],
    [17.0, 4.5, 8.2, true],
    [16.2, 10.5, 9.0, false],
  ];

  for (const [tx, tz, th, isDeciduous] of treeSpots) {
    const tGroup = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.24, th * 0.58, 8),
      isDeciduous ? birchTrunkMat : pineTrunkMat
    );
    trunk.position.y = th * 0.29;
    tGroup.add(trunk);

    if (isDeciduous) {
      const mat = (Math.abs(tx) + Math.abs(tz)) % 2 > 1 ? foliageLight : foliageMid;
      for (const [ox, oy, oz, rad] of [
        [0, th * 0.72, 0, 2.0],
        [0.85, th * 0.8, 0.5, 1.5],
        [-0.75, th * 0.78, -0.5, 1.55],
      ]) {
        const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), mat);
        crown.position.set(ox, oy, oz);
        crown.castShadow = true;
        tGroup.add(crown);
      }
    } else {
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, th * 0.42, 9), foliageDark);
      c1.position.y = th * 0.56;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.55, th * 0.38, 9), foliageDark);
      c2.position.y = th * 0.78;
      tGroup.add(c1, c2);
    }
    tGroup.position.set(tx, groundY, tz);
    group.add(tGroup);
  }

  // Garden bushes & courtyard bench directly below the 3rd-floor balcony
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x3a642c, roughness: 0.9 });
  for (const [bx, bz, br] of [
    [-2.5, 0.4, 0.9],
    [-2.6, 2.2, 1.0],
    [-2.5, 4.1, 0.85],
    [-5.8, 4.8, 1.1],
  ]) {
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(br, 1), bushMat);
    bush.scale.set(1.15, 0.78, 1.15);
    bush.position.set(bx, groundY + br * 0.55, bz);
    group.add(bush);
  }

  // ===================== DISTANT WOODED SÖDERTÄLJE HORIZON RING (BEHIND THE 3D BUILDINGS!) =====================
  // Large radius (78m) so all real 3D buildings sit cleanly INSIDE it with natural depth & parallax!
  const horizonMat = new THREE.MeshBasicMaterial({ map: textures.viewNorth, side: THREE.BackSide, color: 0xffffff });
  backdropMats.push(horizonMat);
  const horizonGeo = new THREE.CylinderGeometry(78, 78, 34, 48, 1, true);
  const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
  horizonMesh.position.set(cx, 5.5, cz);
  group.add(horizonMesh);

  // ===================== SKY DOME =====================
  const skyMat = new THREE.MeshBasicMaterial({
    color: 0x7cb9f0,
    side: THREE.BackSide,
  });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(96, 24, 16), skyMat);
  skyMesh.position.set(cx, 0, cz);
  group.add(skyMesh);

  return { group, skyMesh, skyMat, backdropMats };
}
