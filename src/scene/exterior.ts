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

  // NO upper neighbor balcony! Instead: 1957 Swedish roof eaves overhang above Floor 3 (matches utomhus-1.webp!)
  const eaves = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, APARTMENT_DEPTH + 0.8), whiteRailingMat);
  eaves.position.set(-0.22, CEILING_HEIGHT + 0.18, APARTMENT_DEPTH / 2);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, APARTMENT_DEPTH + 0.8), roofTileMat);
  roofTrim.position.set(-0.2, CEILING_HEIGHT + 0.34, APARTMENT_DEPTH / 2);
  group.add(eaves, roofTrim);

  // Lower-floor neighbor balcony directly below us (Floor 2 at y = -3.2m) so looking down feels 3 floors high!
  const lowerBalcony = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.95, 2.72), whiteRailingMat);
  lowerBalcony.position.set(-0.68, -3.2 + 0.44, 2.15);
  group.add(lowerBalcony);

  // ===================== BUILDING LOWER 2 FLOORS (Vån 1 & 2, 6.4m tall yellow brick) =====================
  const lowerBuilding = new THREE.Mesh(
    new THREE.BoxGeometry(APARTMENT_WIDTH + 0.5, FLOOR_LEVEL_HEIGHT, APARTMENT_DEPTH + 0.5),
    brickMat
  );
  lowerBuilding.position.set(APARTMENT_WIDTH / 2, -FLOOR_LEVEL_HEIGHT / 2 - 0.05, APARTMENT_DEPTH / 2);
  lowerBuilding.receiveShadow = true;
  group.add(lowerBuilding);

  // ===================== REAL GOOGLE STREET VIEW BACKDROPS (UNIQUE DIRECTIONS, ELEVATED FOR FLOOR 3) =====================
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
  addBackdrop(textures.viewWest, 38, 24, -18.5, 2.2, 3.2, Math.PI / 2);

  // East/NE: red-tiled villas, Swedish flagpole, lush green hedges
  addBackdrop(textures.viewEast, 36, 22, 28.5, 2.0, 3.2, -Math.PI / 2);

  // North/NW: green trees, hedges, street & rooftops
  addBackdrop(textures.viewNorth, 38, 24, 5.0, 2.2, -17.5, 0);

  // South: lush green trees (NO duplicate 22A-E!)
  addBackdrop(textures.viewNorth, 38, 24, 5.0, 2.2, 25.5, Math.PI);

  // ===================== GROUND (6.4m below Floor 3!) =====================
  const groundY = -FLOOR_LEVEL_HEIGHT;
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x5c7c47, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(75, 48), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(5, groundY, 3);
  ground.receiveShadow = true;
  group.add(ground);

  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x3f5e30, roughness: 0.92 });
  for (let i = 0; i < 6; i++) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 2.8), hedgeMat);
    hedge.position.set(-2.6, groundY + 0.75, -2.0 + i * 3.1);
    group.add(hedge);
  }

  // ===================== SKY DOME =====================
  const skyMat = new THREE.MeshBasicMaterial({
    color: 0x8cc3f2,
    side: THREE.BackSide,
  });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), skyMat);
  skyMesh.position.set(5, 0, 3);
  group.add(skyMesh);

  return { group, skyMesh, skyMat, backdropMats };
}
