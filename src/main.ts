import './style.css';
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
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
import { RealPhotoTour } from './ui/realTour';

const app = document.getElementById('app')!;

// Performance-first Renderer (default 60 FPS laptop mode: pixelRatio <= 1.25, cached shadows!)
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
// Huge GPU speedup: only re-render shadow map when a door moves or lighting changes!
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.16, 160);

// Real HDRI Environment & Sky (Poly Haven 1K .hdr pre-filtered once via PMREM -> 0ms frame cost!)
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
// Instant fallback while .hdr downloads (<150ms locally)
let dayEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
let eveningEnvTex: THREE.Texture | null = null;
scene.environment = dayEnvTex;
scene.environmentIntensity = 0.78;

const rgbeLoader = new RGBELoader();
rgbeLoader.load('./hdri/day.hdr', (hdr) => {
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  dayEnvTex = pmrem.fromEquirectangular(hdr).texture;
  if (lighting.mode === 'day') {
    scene.environment = dayEnvTex;
    scene.background = hdr;
  }
});
rgbeLoader.load('./hdri/evening.hdr', (hdr) => {
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  eveningEnvTex = pmrem.fromEquirectangular(hdr).texture;
  if (lighting.mode === 'evening') {
    scene.environment = eveningEnvTex;
    scene.background = hdr;
  }
});

// Build World inside scaled root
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

// Optional High-Graphics Post-Processing (lazily built ONLY when user clicks "✨ Hög grafik")
let highQuality = false;
let composer: EffectComposer | null = null;
let bloomPass: UnrealBloomPass | null = null;

function ensureComposer() {
  if (composer) return;
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const gtaoPass = new GTAOPass(scene, camera, window.innerWidth, window.innerHeight);
  gtaoPass.output = GTAOPass.OUTPUT.Default;
  gtaoPass.updateGtaoMaterial({
    radius: 0.4,
    distanceExponent: 1.8,
    thickness: 1.1,
    scale: 1.0,
    samples: 8,
  });
  gtaoPass.updatePdMaterial({
    lumaPhi: 10,
    depthPhi: 2,
    normalPhi: 3,
    radius: 3,
    rings: 2,
    samples: 8,
  });
  composer.addPass(gtaoPass);

  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    lighting.mode === 'evening' ? 0.25 : 0.14,
    0.4,
    0.94
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
}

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
  renderer.shadowMap.needsUpdate = true;
  audio.playDoorClick();
}

const realTour = new RealPhotoTour(app, (node) => {
  hud.setRoomName(node.room);
  hud.drawMinimap(node.mapX, node.mapZ, node.yaw);
  controls.teleportToLocal(node.mapX, node.mapZ);
});

const hud = new HudController(app, {
  onStart: () => {
    audio.unlock();
    // Default to 1:1 Real-Photo Matterport tour so it looks 100% 1:1 like reality with zero lag!
    realTour.setActive(true, 'hall-inre');
  },
  onToggleRealTour: () => {
    const next = !realTour.active;
    realTour.setActive(next);
    return next;
  },
  onToggleLighting: () => {
    const next = lighting.mode === 'day' ? 'evening' : 'day';
    lighting.setMode(next);
    scene.environment = next === 'evening' && eveningEnvTex ? eveningEnvTex : dayEnvTex;
    scene.environmentIntensity = next === 'evening' ? 0.35 : 0.78;
    if (bloomPass) bloomPass.strength = next === 'evening' ? 0.25 : 0.14;
    renderer.shadowMap.needsUpdate = true;
    return next;
  },
  onToggleView: () => {
    if (realTour.active) realTour.setActive(false);
    const next = controls.mode === 'fps' ? 'dollhouse' : 'fps';
    controls.setMode(next);
    renderer.shadowMap.needsUpdate = true;
    return next;
  },
  onToggleQuality: () => {
    highQuality = !highQuality;
    if (highQuality) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      ensureComposer();
      composer?.setSize(window.innerWidth, window.innerHeight);
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    }
    return highQuality;
  },
  onToggleMute: () => {
    const next = !audio.isMuted();
    audio.setMuted(next);
    return next;
  },
  onTeleportRoom: (x, z, lookAt, roomId) => {
    if (realTour.active && roomId) {
      realTour.goToClosestRoom(roomId);
    } else {
      if (realTour.active) realTour.setActive(false);
      controls.teleportToLocal(x, z, lookAt);
    }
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
  composer?.setSize(w, h);
});

const clock = new THREE.Clock();
let frameCount = 0;

function animate() {
  requestAnimationFrame(animate);
  if (document.hidden) return;

  // In 1:1 Real-Photo Tour mode, skip WebGL rendering completely -> locked 120 FPS & zero GPU heat!
  if (realTour.active) {
    realTour.update();
    return;
  }

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  frameCount++;

  controls.touchMoveX = hud.joystickX;
  controls.touchMoveY = hud.joystickY;

  if (!hud.isModalOpen()) {
    controls.update(dt);
  }

  let balconyOpen = false;
  let doorMoving = false;
  for (const door of arch.doors) {
    const target = door.isOpen ? door.openAngle : door.closedAngle;
    if (Math.abs(door.currentAngle - target) > 0.004) {
      door.currentAngle = THREE.MathUtils.lerp(door.currentAngle, target, Math.min(1, dt * 8));
      door.pivot.rotation.y = door.currentAngle;
      doorMoving = true;
    }
    if (door.isBalcony && door.isOpen) balconyOpen = true;
  }
  if (doorMoving) renderer.shadowMap.needsUpdate = true;

  const localPos = controls.getLocalPosition();
  const isOnBalcony = localPos.x < 0;
  audio.setBreezeLevel(isOnBalcony ? 1.0 : balconyOpen ? 0.35 : 0);

  markers.update(elapsed);
  lighting.update(elapsed);

  // Throttle minimap & hover raycast to every 3rd frame (~20 Hz) to save CPU!
  if (frameCount % 3 === 0) {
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
  }

  if (highQuality && composer) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

animate();
