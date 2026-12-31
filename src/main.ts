import './style.css';
import * as THREE from 'three';
import { getRoomAt } from './data/apartmentData';
import { buildArchitecture } from './scene/architecture';
import { buildExterior } from './scene/exterior';
import { buildFurniture } from './scene/furniture';
import { createLighting } from './scene/lighting';
import { buildMarkers } from './scene/markers';
import { createApartmentTextures } from './scene/textures';
import { AmbientAudio } from './systems/audio';
import { ApartmentControls } from './systems/controls';
import { HudController } from './ui/hud';

const app = document.getElementById('app')!;

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
app.appendChild(renderer.domElement);

// Scene & Camera
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.08, 160);

// Build World
const textures = createApartmentTextures();
const arch = buildArchitecture(textures);
const exterior = buildExterior(textures);
const furniture = buildFurniture(textures);
const markers = buildMarkers();

scene.add(arch.group);
scene.add(arch.ceilingGroup);
scene.add(exterior.group);
scene.add(furniture.group);
scene.add(markers.group);

const lighting = createLighting(scene, exterior, furniture);
const audio = new AmbientAudio();
const allColliders = [...arch.colliders, ...furniture.colliders];
const controls = new ApartmentControls(camera, renderer.domElement, allColliders, arch.ceilingGroup, audio);

// Interactive raycasting
const raycaster = new THREE.Raycaster();
const centerVec = new THREE.Vector2(0, 0);
const pointerVec = new THREE.Vector2();
const clickableObjects: THREE.Object3D[] = [
  ...markers.interactables,
  ...arch.doors.map((d) => d.mesh),
];

function toggleDoorById(id: string) {
  const door = arch.doors.find((d) => d.id === id);
  if (!door) return;
  door.isOpen = !door.isOpen;
  door.collider.active = !door.isOpen;
  audio.playDoorClick();
}

const hud = new HudController(app, {
  onStart: () => {
    audio.unlock();
  },
  onToggleLighting: () => {
    const next = lighting.mode === 'day' ? 'evening' : 'day';
    lighting.setMode(next);
    return next;
  },
  onToggleView: () => {
    const next = controls.mode === 'fps' ? 'dollhouse' : 'fps';
    controls.setMode(next);
    return next;
  },
  onToggleMute: () => {
    const next = !audio.isMuted();
    audio.setMuted(next);
    return next;
  },
  onTeleportRoom: (x, z, lookAt) => {
    controls.teleportTo(x, z, lookAt);
  },
});

function handleInteractHit(hit: THREE.Intersection) {
  const data = hit.object.userData;
  if (!data) return;
  if (data.doorId) {
    toggleDoorById(data.doorId);
  } else if (data.type === 'photo') {
    hud.showPhotoById(data.id);
  } else if (data.type === 'memory') {
    hud.showMemoryById(data.id);
  }
}

// Click to interact with doors, photo orbs, or memory notes
renderer.domElement.addEventListener('click', (e) => {
  if (controls.wasDrag || hud.isModalOpen()) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerVec, camera);
  const hits = raycaster.intersectObjects(clickableObjects, true);
  if (hits.length > 0 && hits[0].distance < (controls.mode === 'fps' ? 4.5 : 30)) {
    handleInteractHit(hits[0]);
  }
});

// Press E to interact with whatever is centered in view
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyE' && controls.mode === 'fps' && !hud.isModalOpen()) {
    raycaster.setFromCamera(centerVec, camera);
    const hits = raycaster.intersectObjects(clickableObjects, true);
    if (hits.length > 0 && hits[0].distance < 3.6) {
      handleInteractHit(hits[0]);
    }
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Sync mobile touch joystick
  controls.touchMoveX = hud.joystickX;
  controls.touchMoveY = hud.joystickY;

  if (!hud.isModalOpen()) {
    controls.update(dt);
  }

  // Smoothly animate doors
  let balconyOpen = false;
  for (const door of arch.doors) {
    const target = door.isOpen ? door.openAngle : door.closedAngle;
    door.currentAngle = THREE.MathUtils.lerp(door.currentAngle, target, Math.min(1, dt * 8));
    door.pivot.rotation.y = door.currentAngle;
    if (door.isBalcony && door.isOpen) balconyOpen = true;
  }

  // Ambient breeze when on balcony or when balcony door is open
  const isOnBalcony = controls.playerPos.x < 0;
  audio.setBreezeLevel(isOnBalcony ? 1.0 : balconyOpen ? 0.35 : 0);

  // Animate markers & candle flicker
  markers.update(elapsed);
  lighting.update(elapsed);

  // Update HUD room name, minimap, and center hover prompt
  const room = getRoomAt(controls.playerPos.x, controls.playerPos.z);
  hud.setRoomName(room.name);
  hud.drawMinimap(controls.playerPos.x, controls.playerPos.z, controls.yaw);

  if (controls.mode === 'fps' && !hud.isModalOpen()) {
    raycaster.setFromCamera(centerVec, camera);
    const hits = raycaster.intersectObjects(clickableObjects, true);
    if (hits.length > 0 && hits[0].distance < 3.4) {
      const data = hits[0].object.userData;
      if (data?.doorId) {
        const door = arch.doors.find((d) => d.id === data.doorId);
        hud.setPrompt(door ? `[E / Klicka] ${door.isOpen ? 'Stäng' : 'Öppna'} ${door.label}` : null);
      } else if (data?.label) {
        hud.setPrompt(`[E / Klicka] ${data.label}`);
      } else {
        hud.setPrompt(null);
      }
    } else {
      hud.setPrompt(null);
    }
  } else {
    hud.setPrompt(null);
  }

  renderer.render(scene, camera);
}

animate();
