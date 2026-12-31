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
  const whiteRailingMat = new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.42 });
  const blackMetalMat = new THREE.MeshStandardMaterial({ color: 0x1b1f24, metalness: 0.78, roughness: 0.24 });

  // ===================== BALCONY STRUCTURE (matches utomhus-1.webp) =====================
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

  const upperSlab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 2.72), whiteRailingMat);
  upperSlab.position.set(-0.68, CEILING_HEIGHT + 0.18, 2.15);
  group.add(upperSlab);

  // ===================== BUILDING LOWER FLOOR =====================
  const lowerBuilding = new THREE.Mesh(
    new THREE.BoxGeometry(APARTMENT_WIDTH + 0.5, FLOOR_LEVEL_HEIGHT, APARTMENT_DEPTH + 0.5),
    brickMat
  );
  lowerBuilding.position.set(APARTMENT_WIDTH / 2, -FLOOR_LEVEL_HEIGHT / 2 - 0.05, APARTMENT_DEPTH / 2);
  lowerBuilding.receiveShadow = true;
  group.add(lowerBuilding);

  // ===================== REAL GOOGLE STREET VIEW BACKDROPS (CORRECT UNIQUE DIRECTIONS) =====================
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

  // West/SW ONLY: sister brick building (22A-E) + birch/pine hill
  addBackdrop(textures.viewWest, 34, 21, -17.5, 3.8, 3.2, Math.PI / 2);

  // East/NE: red-tiled villas, Swedish flagpole, lush green hedges
  addBackdrop(textures.viewEast, 32, 20, 27.5, 3.6, 3.2, -Math.PI / 2);

  // North/NW: green trees, hedges, street & rooftops
  addBackdrop(textures.viewNorth, 34, 21, 5.0, 3.8, -16.5, 0);

  // South (behind entrance wall, only seen in dollhouse orbit): lush trees only (NO duplicate 22A-E!)
  addBackdrop(textures.viewNorth, 34, 21, 5.0, 3.8, 23.5, Math.PI);

  // ===================== GROUND & FOREGROUND COURTYARD =====================
  const groundY = -FLOOR_LEVEL_HEIGHT;
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x5c7c47, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 48), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(5, groundY, 3);
  ground.receiveShadow = true;
  group.add(ground);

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
