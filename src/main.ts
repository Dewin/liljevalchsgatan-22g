import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { getRoomAt, WORLD_SCALE_XZ } from './data/apartmentData';
import { buildArchitecture } from './scene/architecture';
import { buildExterior } from './scene/exterior';
import { buildFurniture } from './scene/furniture';
import { createLighting } from './scene/lighting';
import { buildMarkers } from './scene/markers';
import { buildStairwell } from './scene/stairwell';
import { createApartmentTextures } from './scene/textures';
import { AmbientAudio } from './systems/audio';
import { ApartmentControls } from './systems/controls';
import { HudController } from './ui/hud';

const app = document.getElementById('app')!;

// Renderer with ACES Filmic tone mapping & soft shadows
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
app.appendChild(renderer.domElement);

// Scene & Camera (55 deg natural architectural FOV)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.08, 180);

// Physical IBL Environment Map for realistic reflections on mirrors, chrome, marble & glass
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.42;
pmrem.dispose();

// Build World inside scaled root (14% airier horizontal dimensions)
const worldRoot = new THREE.Group();
worldRoot.scale.set(WORLD_SCALE_XZ, 1, WORLD_SCALE_XZ);
scene.add(worldRoot);

const textures = createApartmentTextures();
const arch = buildArchitecture(textures);
const exterior = buildExterior(textures);
const furniture = buildFurniture(textures);
const stairwell = buildStairwell(textures);
const markers = buildMarkers();

worldRoot.add(arch.group);
worldRoot.add(arch.ceilingGroup);
worldRoot.add(exterior.group);
worldRoot.add(furniture.group);
worldRoot.add(stairwell.group);
worldRoot.add(markers.group);

const lighting = createLighting(scene, exterior, furniture);
const audio = new AmbientAudio();
const allColliders = [...arch.colliders, ...furniture.colliders, ...stairwell.colliders];
const controls = new ApartmentControls(
  camera,
  renderer.domElement,
  allColliders,
  stairwell.surfaces,
  arch.ceilingGroup,
  audio
);

// ===================== AAA POST-PROCESSING PIPELINE (GTAO + Subtle Bloom + Output) =====================
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const gtaoPass = new GTAOPass(scene, camera, window.innerWidth, window.innerHeight);
gtaoPass.output = GTAOPass.OUTPUT.Default;
gtaoPass.updateGtaoMaterial({
  radius: 0.42,
  distanceExponent: 1.8,
  thickness: 1.2,
  scale: 1.05,
  samples: 16,
});
gtaoPass.updatePdMaterial({
  lumaPhi: 10,
  depthPhi: 2,
  normalPhi: 3,
  radius: 4,
  rings: 2,
  samples: 12,
});
composer.addPass(gtaoPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.18, // subtle photographic bloom
  0.45,
  0.94  // only bright emissives (LEDs, flames, sauna IR, sun highlights)
);
composer.addPass(bloomPass);

composer.addPass(new OutputPass());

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
    scene.environmentIntensity = next === 'evening' ? 0.2 : 0.42;
    bloomPass.strength = next === 'evening' ? 0.28 : 0.16;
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
    controls.teleportToLocal(x, z, lookAt);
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

renderer.domElement.addEventListener('click', (e) => {
  if (controls.wasDrag || hud.isModalOpen()) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerVec, camera);
  const hits = raycaster.intersectObjects(clickableObjects, true);
  if (hits.length > 0 && hits[0].distance < (controls.mode === 'fps' ? 5.0 : 35)) {
    handleInteractHit(hits[0]);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyE' && controls.mode === 'fps' && !hud.isModalOpen()) {
    raycaster.setFromCamera(centerVec, camera);
    const hits = raycaster.intersectObjects(clickableObjects, true);
    if (hits.length > 0 && hits[0].distance < 4.0) {
      handleInteractHit(hits[0]);
    }
  }
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  controls.touchMoveX = hud.joystickX;
  controls.touchMoveY = hud.joystickY;

  if (!hud.isModalOpen()) {
    controls.update(dt);
  }

  let balconyOpen = false;
  for (const door of arch.doors) {
    const target = door.isOpen ? door.openAngle : door.closedAngle;
    door.currentAngle = THREE.MathUtils.lerp(door.currentAngle, target, Math.min(1, dt * 8));
    door.pivot.rotation.y = door.currentAngle;
    if (door.isBalcony && door.isOpen) balconyOpen = true;
  }

  const localPos = controls.getLocalPosition();
  const isOnBalcony = localPos.x < 0;
  audio.setBreezeLevel(isOnBalcony ? 1.0 : balconyOpen ? 0.35 : 0);

  markers.update(elapsed);
  lighting.update(elapsed);

  const room = getRoomAt(localPos.x, localPos.z, localPos.footY);
  hud.setRoomName(room.name);
  hud.drawMinimap(localPos.x, localPos.z, controls.yaw);

  if (controls.mode === 'fps' && !hud.isModalOpen()) {
    raycaster.setFromCamera(centerVec, camera);
    const hits = raycaster.intersectObjects(clickableObjects, true);
    if (hits.length > 0 && hits[0].distance < 3.8) {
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

  composer.render();
}

animate();
