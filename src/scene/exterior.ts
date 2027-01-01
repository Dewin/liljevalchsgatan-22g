import * as THREE from 'three';
import { APARTMENT_DEPTH, APARTMENT_WIDTH, CEILING_HEIGHT, FLOOR_LEVEL_HEIGHT } from '../data/apartmentData';
import { ApartmentTextures } from './textures';

export interface ExteriorResult {
  group: THREE.Group;
  skyMesh: THREE.Mesh;
  skyMat: THREE.MeshBasicMaterial;
  backdropMats: THREE.MeshBasicMaterial[];
}

/** Procedural 1950s Swedish yellow-brick apartment facade with crisp painted windows (1 draw call instead of 80!) */
function createFacadeTexture(baseColor: string, floors = 3, cols = 8): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle brick horizontal lines
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < 256; y += 6) {
    ctx.fillRect(0, y, 512, 1);
  }

  // Crisp rows of white-framed Swedish apartment windows
  const cellW = 512 / cols;
  const cellH = 256 / floors;
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cellW + cellW * 0.24;
      const wy = f * cellH + cellH * 0.22;
      const ww = cellW * 0.52;
      const wh = cellH * 0.52;
      // White window frame
      ctx.fillStyle = '#f4f6f8';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
      // Reflective dark sky-tinted glass
      const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      g.addColorStop(0, '#4a607a');
      g.addColorStop(1, '#263447');
      ctx.fillStyle = g;
      ctx.fillRect(wx, wy, ww, wh);
      // Center mullion
      ctx.fillStyle = '#f4f6f8';
      ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildExterior(textures: ApartmentTextures): ExteriorResult {
  const group = new THREE.Group();
  const backdropMats: THREE.MeshBasicMaterial[] = [];

  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickExterior,
    roughness: 0.88,
    color: 0xf2ead6,
  });
  const lamellFacadeMat = new THREE.MeshStandardMaterial({
    map: createFacadeTexture('#e2d2ad', 3, 10),
    roughness: 0.85,
  });
  const greyBlockFacadeMat = new THREE.MeshStandardMaterial({
    map: createFacadeTexture('#c9cfd6', 3, 6),
    roughness: 0.85,
  });
  const villaFacadeMat = new THREE.MeshStandardMaterial({
    map: createFacadeTexture('#ded4be', 2, 4),
    roughness: 0.85,
  });
  const whiteRailingMat = new THREE.MeshStandardMaterial({
    map: textures.balconyCorrugated,
    roughness: 0.48,
  });
  const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.45 });
  const blackMetalMat = new THREE.MeshStandardMaterial({ color: 0x1b1f24, metalness: 0.72, roughness: 0.28 });
  const roofTileMat = new THREE.MeshStandardMaterial({
    map: textures.pbrRoofTiles.map,
    normalMap: textures.pbrRoofTiles.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughnessMap: textures.pbrRoofTiles.roughnessMap,
    color: 0xc2654c,
    roughness: 0.82,
  });
  const darkRoofMat = new THREE.MeshStandardMaterial({
    map: textures.pbrRoofTiles.map,
    normalMap: textures.pbrRoofTiles.normalMap,
    color: 0x3b3f46,
    roughness: 0.86,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: textures.pbrTerrazzo.map,
    normalMap: textures.pbrPlaster.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    color: 0x626870,
    roughness: 0.94,
  });

  const cx = APARTMENT_WIDTH / 2;
  const cz = APARTMENT_DEPTH / 2;
  const groundY = -FLOOR_LEVEL_HEIGHT;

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

  const eaves = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, APARTMENT_DEPTH + 0.8), whiteTrimMat);
  eaves.position.set(-0.22, CEILING_HEIGHT + 0.18, cz);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, APARTMENT_DEPTH + 0.8), roofTileMat);
  roofTrim.position.set(-0.2, CEILING_HEIGHT + 0.34, cz);
  group.add(eaves, roofTrim);

  const lowerBalcony = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.95, 2.72), whiteRailingMat);
  lowerBalcony.position.set(-0.68, -3.2 + 0.44, 2.15);
  group.add(lowerBalcony);

  // Own building lower 2 floors (kept 2cm behind stairwell wall zMin = 6.65 so brick never Z-fights into stairwell!)
  const lowerBuilding = new THREE.Mesh(
    new THREE.BoxGeometry(APARTMENT_WIDTH + 0.44, FLOOR_LEVEL_HEIGHT, APARTMENT_DEPTH + 0.36),
    brickMat
  );
  lowerBuilding.position.set(cx, -FLOOR_LEVEL_HEIGHT / 2 - 0.05, cz);
  group.add(lowerBuilding);

  // ===================== GROUND & LIGHTWEIGHT SATELLITE-ACCURATE 3D NEIGHBORHOOD =====================
  // Real Poly Haven photoscanned grass ground!
  const grassMat = new THREE.MeshStandardMaterial({
    map: textures.pbrGrass.map,
    normalMap: textures.pbrGrass.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: textures.pbrGrass.roughnessMap,
    color: 0x8ea874,
    roughness: 0.95,
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(95, 32), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(cx, groundY, cz);
  group.add(ground);

  /** Lightweight lamellhus: only 2 draw calls (textured body + pitched roof) instead of 80+! */
  function addLamellhus(
    x: number,
    z: number,
    lenX: number,
    depthZ: number,
    heightY: number,
    rotY = 0,
    wallMat: THREE.Material = lamellFacadeMat,
    roofMat: THREE.Material = roofTileMat,
    addBalconies = false
  ) {
    const b = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(lenX, heightY, depthZ), wallMat);
    body.position.y = heightY / 2;
    b.add(body);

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
    b.add(roof);

    if (addBalconies) {
      for (let c = -2; c <= 2; c++) {
        for (const by of [4.2, 7.2]) {
          const bal = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.0), whiteTrimMat);
          bal.position.set(c * 6.2, by, depthZ / 2 + 0.5);
          b.add(bal);
        }
      }
    }

    b.position.set(x, groundY, z);
    b.rotation.y = rotY;
    group.add(b);
  }

  // West/SW: Two long parallel yellow-brick 3-story blocks (22A-E & Erikshällsgatan) framing the green courtyard
  addLamellhus(-34, 12.5, 36, 9.2, 9.4, 0.02, lamellFacadeMat, roofTileMat, true);
  addLamellhus(-35, -13.5, 38, 9.2, 9.4, -0.02, lamellFacadeMat, roofTileMat, true);
  addLamellhus(-63, 0, 22, 9.5, 9.6, Math.PI / 2, greyBlockFacadeMat, darkRoofMat, false);
  addLamellhus(-22, 31, 14, 8.5, 9.2, 0.05, lamellFacadeMat, roofTileMat, false);
  addLamellhus(-38, 33, 14, 8.5, 9.2, 0.05, lamellFacadeMat, roofTileMat, false);

  const parkingSouth = new THREE.Mesh(new THREE.PlaneGeometry(34, 8.5), asphaltMat);
  parkingSouth.rotation.x = -Math.PI / 2;
  parkingSouth.position.set(-14, groundY + 0.02, 20.5);
  group.add(parkingSouth);

  const gardenPath = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 22), new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 }));
  gardenPath.rotation.x = -Math.PI / 2;
  gardenPath.position.set(-5.5, groundY + 0.02, -4.5);
  group.add(gardenPath);

  // East/NE (Sätersgatan villas + Swedish flagpole)
  addLamellhus(23.5, 6.0, 9.5, 7.5, 5.2, 0.12, villaFacadeMat, roofTileMat, false);
  addLamellhus(25.5, -5.5, 10.0, 7.8, 5.6, -0.06, villaFacadeMat, darkRoofMat, false);
  addLamellhus(24.0, -17.5, 9.0, 7.5, 5.4, 0.08, villaFacadeMat, roofTileMat, false);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 10.5, 8), whiteTrimMat);
  pole.position.set(17.5, groundY + 5.25, 0.5);
  const flagBlue = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.35, 1.4), new THREE.MeshBasicMaterial({ color: 0x006aa7 }));
  flagBlue.position.set(17.5, groundY + 10.0, 1.2);
  const flagYellow = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.12, 1.4), new THREE.MeshBasicMaterial({ color: 0xfecc00 }));
  flagYellow.position.set(17.5, groundY + 10.0, 1.2);
  group.add(pole, flagBlue, flagYellow);

  // North/NW
  addLamellhus(8.0, -21.0, 9.5, 7.5, 5.6, 0.15, villaFacadeMat, darkRoofMat, false);
  addLamellhus(-4.5, -24.5, 11.0, 8.0, 6.2, -0.1, greyBlockFacadeMat, darkRoofMat, false);

  // Lightweight, realistic multi-tier 3D Swedish birch & spruce trees (0.01 MB instead of 456 MB scan!)
  const birchTrunkMat = new THREE.MeshStandardMaterial({
    map: textures.pbrPlaster.map,
    normalMap: textures.pbrPlaster.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    color: 0xe7e5e4,
    roughness: 0.88,
  });
  const pineTrunkMat = new THREE.MeshStandardMaterial({
    map: textures.pbrOak.map,
    normalMap: textures.pbrOak.normalMap,
    color: 0x5c4632,
    roughness: 0.92,
  });
  const foliageLight = new THREE.MeshStandardMaterial({
    map: textures.pbrGrass.map,
    normalMap: textures.pbrGrass.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    color: 0x7fb568,
    roughness: 0.88,
  });
  const foliageMid = new THREE.MeshStandardMaterial({
    map: textures.pbrGrass.map,
    normalMap: textures.pbrGrass.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    color: 0x5b914c,
    roughness: 0.9,
  });
  const foliageDark = new THREE.MeshStandardMaterial({
    map: textures.pbrGrass.map,
    normalMap: textures.pbrGrass.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    color: 0x3b693c,
    roughness: 0.92,
  });

  const treeSpots: [number, number, number, boolean][] = [
    [-14.5, -4.5, 9.2, true],
    [-18.5, 5.5, 9.8, true],
    [-15.5, -11.2, 8.8, false],
    [-22.5, -1.0, 10.2, true],
    [-30.0, 1.5, 9.8, true],
    [-38.0, -2.5, 10.2, false],
    [-14.5, 12.5, 8.5, true],
    [1.5, -14.5, 9.2, true],
    [9.5, -15.8, 9.6, false],
    [18.5, -4.5, 8.6, true],
    [18.0, 5.5, 8.2, true],
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.24, 1, 7);
  const crownGeo = new THREE.IcosahedronGeometry(1.75, 1);
  const coneGeo1 = new THREE.ConeGeometry(2.1, 3.8, 8);
  const coneGeo2 = new THREE.ConeGeometry(1.5, 3.2, 8);

  for (const [tx, tz, th, isDeciduous] of treeSpots) {
    const tGroup = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, isDeciduous ? birchTrunkMat : pineTrunkMat);
    trunk.scale.y = th * 0.58;
    trunk.position.y = th * 0.29;
    tGroup.add(trunk);

    if (isDeciduous) {
      const mat = (Math.abs(tx) + Math.abs(tz)) % 2 > 1 ? foliageLight : foliageMid;
      const c1 = new THREE.Mesh(crownGeo, mat);
      c1.position.set(0, th * 0.72, 0);
      const c2 = new THREE.Mesh(crownGeo, mat);
      c2.position.set(0.8, th * 0.8, 0.4);
      c2.scale.setScalar(0.75);
      tGroup.add(c1, c2);
    } else {
      const c1 = new THREE.Mesh(coneGeo1, foliageDark);
      c1.position.y = th * 0.56;
      const c2 = new THREE.Mesh(coneGeo2, foliageDark);
      c2.position.y = th * 0.78;
      tGroup.add(c1, c2);
    }
    tGroup.position.set(tx, groundY, tz);
    group.add(tGroup);
  }

  // Horizon ring + Sky dome
  const horizonMat = new THREE.MeshBasicMaterial({ map: textures.viewNorth, side: THREE.BackSide, color: 0xffffff });
  backdropMats.push(horizonMat);
  const horizonMesh = new THREE.Mesh(new THREE.CylinderGeometry(78, 78, 34, 32, 1, true), horizonMat);
  horizonMesh.position.set(cx, 5.5, cz);
  group.add(horizonMesh);

  const skyMat = new THREE.MeshBasicMaterial({ color: 0x7cb9f0, side: THREE.BackSide });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(96, 18, 12), skyMat);
  skyMesh.position.set(cx, 0, cz);
  group.add(skyMesh);

  return { group, skyMesh, skyMat, backdropMats };
}
