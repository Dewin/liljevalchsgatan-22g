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
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.88,
    color: 0xf2ead6,
  });
  const whiteRailingMat = new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.45 });
  const blackMetalMat = new THREE.MeshStandardMaterial({ color: 0x1b1f24, metalness: 0.72, roughness: 0.28 });

  // ===================== BALCONY STRUCTURE (matches utomhus-1.webp) =====================
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 2.7), whiteRailingMat);
  slab.position.set(-0.68, -0.1, 2.15);
  slab.receiveShadow = true;
  group.add(slab);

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

  // Black metal top handrail
  const railH = 1.06;
  const railFront = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 2.72), blackMetalMat);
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

  // Upper neighbor's balcony slab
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

  // ===================== REAL GOOGLE STREET VIEW BACKDROPS (LILJEVALCHSGATAN 22G, JUNE 2024) =====================
  // Positioned outside each window facade so looking out ANY window shows the real Mariekäll neighborhood!
  function addBackdrop(
    tex: THREE.Texture,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    rotY: number
  ) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff });
    backdropMats.push(mat);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    group.add(mesh);
  }

  // West/SW view (outside balcony & left bedroom — sister brick building, birch/pine hill, blue sky)
  addBackdrop(textures.viewWest, 34, 21, -16.5, 3.8, 3.2, Math.PI / 2);

  // East/NE view (outside kitchen & right bedroom — red-tiled roofs, Swedish flagpole, lush greenery)
  addBackdrop(textures.viewEast, 32, 20, 26.5, 3.6, 3.2, -Math.PI / 2);

  // North/NW view (outside living room top window & bathroom — trees, hedges, residential roofs)
  addBackdrop(textures.viewNorth, 34, 21, 5.0, 3.8, -15.5, 0);

  // South view (keeps dollhouse orbit looking cohesive from all angles)
  addBackdrop(textures.viewWest, 34, 21, 5.0, 3.8, 22.5, Math.PI);

  // ===================== GROUND & FOREGROUND COURTYARD =====================
  const groundY = -FLOOR_LEVEL_HEIGHT;
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x5c7c47, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 48), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(5, groundY, 3);
  ground.receiveShadow = true;
  group.add(ground);

  // Subtle foreground hedges right below the balcony (gives real 3D parallax when stepping out!)
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x3f5e30, roughness: 0.92 });
  for (let i = 0; i < 5; i++) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 2.8), hedgeMat);
    hedge.position.set(-2.6, groundY + 0.65, -2.0 + i * 3.1);
    group.add(hedge);
  }

  // ===================== SKY DOME =====================
  const skyMat = new THREE.MeshBasicMaterial({
    color: 0x8cc3f2,
    side: THREE.BackSide,
  });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(75, 24, 16), skyMat);
  skyMesh.position.set(5, 0, 3);
  group.add(skyMesh);

  return { group, skyMesh, skyMat, backdropMats };
}
