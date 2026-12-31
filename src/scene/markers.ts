import * as THREE from 'three';
import { MEMORIES } from '../data/memories';
import { PHOTO_VIEWPOINTS } from '../data/apartmentData';

export interface MarkerSystem {
  group: THREE.Group;
  interactables: THREE.Object3D[];
  update: (time: number) => void;
}

export function buildMarkers(): MarkerSystem {
  const group = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const animated: { obj: THREE.Object3D; baseY: number; phase: number }[] = [];

  // Photo viewpoint markers (cool sky-blue glowing camera orbs)
  const photoOrbMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.3,
  });
  const photoRingMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.75,
  });

  PHOTO_VIEWPOINTS.forEach((vp, idx) => {
    const holder = new THREE.Group();
    holder.position.set(vp.position[0], vp.position[1], vp.position[2]);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), photoOrbMat);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.175, 24), photoRingMat);
    ring.rotation.x = Math.PI / 2;

    // Larger invisible hit sphere for easy clicking
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.userData = { type: 'photo', id: vp.id, label: `Visa foto: ${vp.title}` };
    orb.userData = hit.userData;

    holder.add(orb, ring, hit);
    group.add(holder);
    interactables.push(hit);
    animated.push({ obj: holder, baseY: vp.position[1], phase: idx * 0.9 });
  });

  // Memory note markers (warm golden-amber glowing diamonds)
  const memOrbMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 1.0,
    roughness: 0.2,
    metalness: 0.4,
  });
  const memRingMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.7,
  });

  MEMORIES.forEach((mem, idx) => {
    const holder = new THREE.Group();
    holder.position.set(mem.position[0], mem.position[1], mem.position[2]);

    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), memOrbMat);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.17, 24), memRingMat);
    ring.rotation.x = Math.PI / 2;

    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.userData = { type: 'memory', id: mem.id, label: `Läs minne: ${mem.title}` };
    diamond.userData = hit.userData;

    holder.add(diamond, ring, hit);
    group.add(holder);
    interactables.push(hit);
    animated.push({ obj: holder, baseY: mem.position[1], phase: idx * 1.3 + 2 });
  });

  function update(time: number) {
    for (const item of animated) {
      item.obj.position.y = item.baseY + Math.sin(time * 2.2 + item.phase) * 0.05;
      item.obj.rotation.y = time * 0.9 + item.phase;
    }
  }

  return { group, interactables, update };
}
