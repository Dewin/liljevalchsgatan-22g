import * as THREE from 'three';
import { APARTMENT_DEPTH, APARTMENT_WIDTH, CEILING_HEIGHT, FLOOR_LEVEL_HEIGHT } from '../data/apartmentData';
import { ApartmentTextures } from './textures';

export interface ExteriorResult {
  group: THREE.Group;
  skyMesh: THREE.Mesh;
  skyMat: THREE.MeshBasicMaterial;
}

export function buildExterior(textures: ApartmentTextures): ExteriorResult {
  const group = new THREE.Group();

  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickExterior,
    roughness: 0.88,
    color: 0xf2ead6,
  });
  const whiteRailingMat = new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.5 });
  const blackMetalMat = new THREE.MeshStandardMaterial({ color: 0x1f2429, metalness: 0.65, roughness: 0.35 });
  const roofTileMat = new THREE.MeshStandardMaterial({ color: 0x9b4432, roughness: 0.85 });

  // ===================== BALCONY STRUCTURE (matches utomhus-1.webp) =====================
  // Concrete slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 2.7), whiteRailingMat);
  slab.position.set(-0.68, -0.1, 2.15);
  slab.receiveShadow = true;
  group.add(slab);

  // White balcony front & side panels (height ~0.95m)
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 2.7), whiteRailingMat);
  frontPanel.position.set(-1.34, 0.44, 2.15);
  frontPanel.castShadow = true;
  group.add(frontPanel);

  const sidePanelN = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.92, 0.08), whiteRailingMat);
  sidePanelN.position.set(-0.68, 0.44, 0.84);
  group.add(sidePanelN);

  const sidePanelS = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.92, 0.08), whiteRailingMat);
  sidePanelS.position.set(-0.68, 0.44, 3.46);
  group.add(sidePanelS);

  // Black metal top handrail (elevated slightly above white panel, just like in utomhus-1.webp!)
  const railH = 1.06;
  const railFront = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 2.72), blackMetalMat);
  railFront.position.set(-1.34, railH, 2.15);
  const railN = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.04), blackMetalMat);
  railN.position.set(-0.68, railH, 0.84);
  const railS = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.04), blackMetalMat);
  railS.position.set(-0.68, railH, 3.46);
  group.add(railFront, railN, railS);

  // Vertical posts supporting the handrail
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

  // Upper neighbor's balcony slab above us (gives authentic apartment feel!)
  const upperSlab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 2.7), whiteRailingMat);
  upperSlab.position.set(-0.68, CEILING_HEIGHT + 0.18, 2.15);
  group.add(upperSlab);

  // ===================== BUILDING LOWER FLOOR (Brf Källunden 1957 yellow brick) =====================
  const lowerBuilding = new THREE.Mesh(
    new THREE.BoxGeometry(APARTMENT_WIDTH + 0.5, FLOOR_LEVEL_HEIGHT, APARTMENT_DEPTH + 0.5),
    brickMat
  );
  lowerBuilding.position.set(APARTMENT_WIDTH / 2, -FLOOR_LEVEL_HEIGHT / 2 - 0.05, APARTMENT_DEPTH / 2);
  lowerBuilding.receiveShadow = true;
  group.add(lowerBuilding);

  // ===================== GROUND & MARIEKÄLL NEIGHBORHOOD =====================
  const groundY = -FLOOR_LEVEL_HEIGHT;
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x5c7c47, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(5, groundY, 3);
  ground.receiveShadow = true;
  group.add(ground);

  // Paved courtyard path
  const pathMat = new THREE.MeshStandardMaterial({ color: 0x8d9298, roughness: 0.9 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 45), pathMat);
  path.rotation.x = -Math.PI / 2;
  path.position.set(-5.5, groundY + 0.02, 5);
  group.add(path);

  // Hedges along the courtyard (visible in utomhus-1.webp)
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x456334, roughness: 0.92 });
  for (let i = 0; i < 6; i++) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 3.2), hedgeMat);
    hedge.position.set(-2.5, groundY + 0.65, -3 + i * 3.4);
    group.add(hedge);
  }

  // Neighboring Mariekäll houses / pitched roofs (visible through kitchen & balcony windows!)
  function addHouse(x: number, z: number, w: number, h: number, d: number, wallColor: number, rotY = 0) {
    const hGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 })
    );
    body.position.y = h / 2;
    hGroup.add(body);

    // Pitched roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 2.4, 4), roofTileMat);
    roof.position.y = h + 1.2;
    roof.rotation.y = Math.PI / 4;
    hGroup.add(roof);

    // Simple illuminated windows on neighbor houses
    const winMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.3 });
    for (let i = -1; i <= 1; i++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.2), winMat);
      win.position.set(i * (w * 0.28), h * 0.62, d / 2 + 0.02);
      hGroup.add(win);
      const win2 = win.clone();
      win2.position.z = -d / 2 - 0.02;
      win2.rotation.y = Math.PI;
      hGroup.add(win2);
    }

    hGroup.position.set(x, groundY, z);
    hGroup.rotation.y = rotY;
    group.add(hGroup);
  }

  // East side (outside kitchen & right bedroom — pitched roofs like in kok-1.webp!)
  addHouse(24, -4, 11, 6.2, 8, 0xe8e2d5, 0.12);
  addHouse(26, 9, 10, 5.8, 8, 0xd8cbb8, -0.08);
  addHouse(21, -15, 9, 5.5, 7, 0xdfe4e8, 0.2);

  // West/SW side (outside balcony & living room)
  addHouse(-22, 2, 12, 7.5, 9, 0xe5dcc8, 0.05);
  addHouse(-19, -14, 10, 6.5, 8, 0xd6cfc2, -0.15);
  addHouse(-20, 17, 11, 6.0, 8, 0xe8e5de, 0.1);

  // North side (outside living room top window)
  addHouse(4, -22, 14, 7.5, 8, 0xe6decb, 0);

  // Swedish birch & pine trees around the yard
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b5340, roughness: 0.9 });
  const birchTrunkMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.85 });
  const foliageDark = new THREE.MeshStandardMaterial({ color: 0x2f5a32, roughness: 0.9 });
  const foliageLight = new THREE.MeshStandardMaterial({ color: 0x4d7c3f, roughness: 0.9 });

  const treeCoords: [number, number, number, boolean][] = [
    [-7.5, -2.5, 6.8, true],
    [-9.5, 4.5, 7.5, false],
    [-6.5, 9.5, 6.2, true],
    [-12.0, -7.0, 8.2, false],
    [16.5, -2.0, 7.0, true],
    [17.5, 6.5, 6.5, false],
    [15.5, 13.0, 7.2, true],
    [2.0, -11.5, 7.8, false],
    [8.5, -12.0, 6.4, true],
    [-1.5, 14.0, 7.0, false],
  ];

  for (const [tx, tz, th, isBirch] of treeCoords) {
    const tGroup = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.22, th * 0.55, 8),
      isBirch ? birchTrunkMat : trunkMat
    );
    trunk.position.y = th * 0.275;
    tGroup.add(trunk);

    if (isBirch) {
      const crown1 = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 8), foliageLight);
      crown1.position.set(0, th * 0.68, 0);
      const crown2 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 8), foliageLight);
      crown2.position.set(0.6, th * 0.78, 0.4);
      tGroup.add(crown1, crown2);
    } else {
      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.8, th * 0.45, 8), foliageDark);
      cone1.position.y = th * 0.55;
      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(1.35, th * 0.4, 8), foliageDark);
      cone2.position.y = th * 0.78;
      tGroup.add(cone1, cone2);
    }

    tGroup.position.set(tx, groundY, tz);
    group.add(tGroup);
  }

  // ===================== SKY DOME =====================
  const skyMat = new THREE.MeshBasicMaterial({
    color: 0xcbe3fa,
    side: THREE.BackSide,
  });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(85, 24, 16), skyMat);
  skyMesh.position.set(5, 0, 3);
  group.add(skyMesh);

  return { group, skyMesh, skyMat };
}
