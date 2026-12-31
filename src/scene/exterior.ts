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
  const whiteRailingMat = new THREE.MeshStandardMaterial({
    map: textures.balconyCorrugated,
    roughness: 0.48,
  });
  const blackMetalMat = new THREE.MeshStandardMaterial({ color: 0x1b1f24, metalness: 0.78, roughness: 0.24 });
  const roofTileMat = new THREE.MeshStandardMaterial({ color: 0x8f3f2f, roughness: 0.82 });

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
  const eaves = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, APARTMENT_DEPTH + 0.8), whiteRailingMat);
  eaves.position.set(-0.22, CEILING_HEIGHT + 0.18, APARTMENT_DEPTH / 2);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, APARTMENT_DEPTH + 0.8), roofTileMat);
  roofTrim.position.set(-0.2, CEILING_HEIGHT + 0.34, APARTMENT_DEPTH / 2);
  group.add(eaves, roofTrim);

  // Lower-floor neighbor balcony directly below (Floor 2)
  const lowerBalcony = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.95, 2.72), whiteRailingMat);
  lowerBalcony.position.set(-0.68, -3.2 + 0.44, 2.15);
  group.add(lowerBalcony);

  // ===================== BUILDING LOWER 2 FLOORS (Vån 1 & 2, 6.4m yellow brick) =====================
  const lowerBuilding = new THREE.Mesh(
    new THREE.BoxGeometry(APARTMENT_WIDTH + 0.5, FLOOR_LEVEL_HEIGHT, APARTMENT_DEPTH + 0.5),
    brickMat
  );
  lowerBuilding.position.set(APARTMENT_WIDTH / 2, -FLOOR_LEVEL_HEIGHT / 2 - 0.05, APARTMENT_DEPTH / 2);
  lowerBuilding.receiveShadow = true;
  group.add(lowerBuilding);

  // ===================== SEAMLESS CURVED 360° HIGH-RES 3RD-FLOOR PANORAMA CYLINDER =====================
  // Horizon aligned cleanly to 3rd-floor eye level (~1.3m) so sky is above and courtyard/treetops sit below!
  const cx = APARTMENT_WIDTH / 2;
  const cz = APARTMENT_DEPTH / 2;
  const panoRadius = 38;
  const panoHeight = 22;
  const panoY = 0.6;

  function addCurvedPanorama(tex: THREE.Texture, thetaStart: number, thetaLength: number) {
    // Flip horizontally on BackSide cylinder so image reads naturally from inside
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, color: 0xffffff });
    backdropMats.push(mat);
    const geo = new THREE.CylinderGeometry(panoRadius, panoRadius, panoHeight, 32, 1, true, thetaStart, thetaLength);
    // Flip UVs horizontally for inside view
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setX(i, 1 - uv.getX(i));
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx, panoY, cz);
    group.add(mesh);
  }

  // Three.js CylinderGeometry: theta=0 is +Z, theta=PI/2 is +X (East), theta=PI is -Z (North), theta=3PI/2 is -X (West)
  // West/Balcony quadrant (facing -X): Mariekäll 3rd-floor balcony panorama
  addCurvedPanorama(textures.viewWest, Math.PI * 1.25, Math.PI * 0.5);
  // North/Living-room top window quadrant (facing -Z): Swedish birch/oak treetops & roofs
  addCurvedPanorama(textures.viewNorth, Math.PI * 0.75, Math.PI * 0.5);
  // East/Kitchen & right bedroom quadrant (facing +X): Red-tiled villas & Swedish flagpole
  addCurvedPanorama(textures.viewEast, Math.PI * 0.25, Math.PI * 0.5);
  // South quadrant (behind stairwell): lush Swedish treetops
  addCurvedPanorama(textures.viewNorth, -Math.PI * 0.25, Math.PI * 0.5);

  // ===================== 3D SWEDISH INNER COURTYARD (INNEGÅRD) BELOW 3RD-FLOOR BALCONY =====================
  const groundY = -FLOOR_LEVEL_HEIGHT;
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x527a3c, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(75, 48), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(cx, groundY, cz);
  ground.receiveShadow = true;
  group.add(ground);

  // Cozy narrow stone garden walkway winding through the inner courtyard below the balcony
  const walkwayMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
  const walkway = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 26), walkwayMat);
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(-5.2, groundY + 0.02, 3.2);
  group.add(walkway);

  // Wooden courtyard park bench & garden bushes right below the balcony
  const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.75 });
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 1.5), benchWoodMat);
  benchSeat.position.set(-7.2, groundY + 0.45, 2.4);
  const benchBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 1.5), benchWoodMat);
  benchBack.position.set(-7.45, groundY + 0.72, 2.4);
  group.add(benchSeat, benchBack);

  const bushMat = new THREE.MeshStandardMaterial({ color: 0x3a642c, roughness: 0.9 });
  for (const [bx, bz, br] of [
    [-2.4, 0.2, 0.85],
    [-2.5, 1.8, 0.95],
    [-2.4, 3.5, 0.8],
    [-2.6, 5.2, 0.9],
    [-9.2, 0.8, 1.1],
    [-8.8, 4.6, 1.0],
  ]) {
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(br, 1), bushMat);
    bush.scale.set(1.1, 0.78, 1.1);
    bush.position.set(bx, groundY + br * 0.55, bz);
    group.add(bush);
  }

  const birchTrunkMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.85 });
  const pineTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6b5340, roughness: 0.9 });
  const foliageLight = new THREE.MeshStandardMaterial({ color: 0x4b7d3b, roughness: 0.86 });
  const foliageDark = new THREE.MeshStandardMaterial({ color: 0x2d5830, roughness: 0.88 });

  // Tall 3D birch & spruce treetops rising near the 3rd-floor windows for true 3D depth parallax!
  const treeSpots: [number, number, number, boolean][] = [
    [-7.5, -2.5, 9.2, true],
    [-10.5, 5.5, 10.5, false],
    [-6.8, 9.8, 8.6, true],
    [17.5, -1.5, 9.0, true],
    [18.0, 7.5, 8.5, false],
    [3.5, -9.5, 9.4, true],
    [9.5, -10.5, 9.8, false],
  ];

  for (const [tx, tz, th, isBirch] of treeSpots) {
    const tGroup = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.24, th * 0.6, 8),
      isBirch ? birchTrunkMat : pineTrunkMat
    );
    trunk.position.y = th * 0.3;
    tGroup.add(trunk);

    if (isBirch) {
      for (const [ox, oy, oz, rad] of [
        [0, th * 0.72, 0, 1.85],
        [0.75, th * 0.8, 0.4, 1.35],
        [-0.65, th * 0.78, -0.45, 1.4],
      ]) {
        const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), foliageLight);
        crown.position.set(ox, oy, oz);
        tGroup.add(crown);
      }
    } else {
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.0, th * 0.42, 9), foliageDark);
      c1.position.y = th * 0.56;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, th * 0.38, 9), foliageDark);
      c2.position.y = th * 0.78;
      tGroup.add(c1, c2);
    }
    tGroup.position.set(tx, groundY, tz);
    group.add(tGroup);
  }

  // ===================== SKY DOME =====================
  const skyMat = new THREE.MeshBasicMaterial({
    color: 0x7cb9f0,
    side: THREE.BackSide,
  });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), skyMat);
  skyMesh.position.set(cx, 0, cz);
  group.add(skyMesh);

  return { group, skyMesh, skyMat, backdropMats };
}
