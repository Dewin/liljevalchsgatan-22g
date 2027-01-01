import * as THREE from 'three';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';

export interface SplatPortal {
  label: string;
  targetRoomId: string;
  /** 3D position in the splat's local Three.js space (camera starts at 0,0,0 looking down -Z) */
  position: [number, number, number];
}

export interface SplatRoomDef {
  id: string;
  roomId: string; // matches ROOMS[].id for minimap sync
  name: string;
  splatUrl: string;
  mapX: number;
  mapZ: number;
  mapYaw: number;
  /** Comfortable walkable bounds around camera origin [minX, maxX, minZ, maxZ] so you don't clip behind walls/furniture! */
  bounds: [number, number, number, number];
  portals: SplatPortal[];
}

export const SPLAT_ROOMS: SplatRoomDef[] = [
  {
    id: 'vardagsrum-1',
    roomId: 'vardagsrum',
    name: 'Vardagsrum',
    splatUrl: './splats/vardagsrum-1.ply',
    mapX: 4.4,
    mapZ: 3.1,
    mapYaw: 1.0,
    bounds: [-1.1, 0.9, -1.6, 0.45],
    portals: [
      { label: 'Gå ut på Balkongen', targetRoomId: 'balkong-1', position: [-1.8, -0.25, -3.2] },
      { label: 'Tillbaka till Hallen', targetRoomId: 'hall-2', position: [1.35, -0.25, -0.5] },
    ],
  },
  {
    id: 'kok-1',
    roomId: 'kok',
    name: 'Kök',
    splatUrl: './splats/kok-1.ply',
    mapX: 7.55,
    mapZ: 2.2,
    mapYaw: -1.1,
    bounds: [-0.85, 0.85, -1.25, 0.35],
    portals: [
      { label: 'Tillbaka till Hallen', targetRoomId: 'hall-2', position: [-1.15, -0.25, -0.4] },
    ],
  },
  {
    id: 'hall-2',
    roomId: 'hall',
    name: 'Hall',
    splatUrl: './splats/hall-2.ply',
    mapX: 5.7,
    mapZ: 4.6,
    mapYaw: 0,
    bounds: [-0.55, 0.55, -1.35, 0.4],
    portals: [
      { label: 'In i Badrummet', targetRoomId: 'badrum-1', position: [-0.25, -0.1, -2.5] },
      { label: 'In i Vardagsrummet', targetRoomId: 'vardagsrum-1', position: [-1.05, -0.15, -1.9] },
      { label: 'In i Köket', targetRoomId: 'kok-1', position: [0.95, -0.15, -2.1] },
      { label: 'In i Sovrum (höger)', targetRoomId: 'sovrum-hoger-1', position: [0.95, -0.2, -0.9] },
      { label: 'In i Sovrum (vänster)', targetRoomId: 'sovrum-vanster-1', position: [-0.95, -0.2, -0.7] },
      { label: 'Kika in i IR-bastun', targetRoomId: 'bastu-1', position: [-0.65, -0.2, 0.35] },
      { label: 'Ut i Trapphus 22G', targetRoomId: 'trapphus-2', position: [0.0, -0.2, 0.65] },
    ],
  },
  {
    id: 'badrum-1',
    roomId: 'badrum',
    name: 'Badrum',
    splatUrl: './splats/badrum-1.ply',
    mapX: 6.05,
    mapZ: 1.5,
    mapYaw: 0,
    bounds: [-0.4, 0.4, -0.75, 0.25],
    portals: [
      { label: 'Ut i Hallen', targetRoomId: 'hall-2', position: [0, -0.25, 0.7] },
    ],
  },
  {
    id: 'bastu-1',
    roomId: 'bastu',
    name: 'Infraröd bastu',
    splatUrl: './splats/bastu-1.ply',
    mapX: 4.55,
    mapZ: 5.1,
    mapYaw: Math.PI,
    bounds: [-0.4, 0.4, -0.7, 0.3],
    portals: [
      { label: 'Tillbaka till Hallen', targetRoomId: 'hall-2', position: [0.85, -0.25, -0.3] },
      { label: 'In i Sovrum (vänster)', targetRoomId: 'sovrum-vanster-1', position: [-0.85, -0.25, -0.3] },
    ],
  },
  {
    id: 'sovrum-vanster-1',
    roomId: 'sovrum-vanster',
    name: 'Sovrum (vänster)',
    splatUrl: './splats/sovrum-vanster-1.ply',
    mapX: 3.4,
    mapZ: 5.0,
    mapYaw: 1.57,
    bounds: [-0.7, 0.7, -1.2, 0.35],
    portals: [
      { label: 'Ut till Hallen & Bastun', targetRoomId: 'hall-2', position: [0.9, -0.25, 0.5] },
    ],
  },
  {
    id: 'sovrum-hoger-1',
    roomId: 'sovrum-hoger',
    name: 'Sovrum (höger)',
    splatUrl: './splats/sovrum-hoger-1.ply',
    mapX: 7.45,
    mapZ: 4.35,
    mapYaw: -1.4,
    bounds: [-0.75, 0.75, -1.2, 0.35],
    portals: [
      { label: 'Ut i Hallen', targetRoomId: 'hall-2', position: [-0.95, -0.25, 0.45] },
    ],
  },
  {
    id: 'balkong-1',
    roomId: 'balkong',
    name: 'Balkong (Vån 3)',
    splatUrl: './splats/balkong-1.ply',
    mapX: -0.65,
    mapZ: 2.6,
    mapYaw: 0.4,
    bounds: [-0.45, 0.45, -0.8, 0.3],
    portals: [
      { label: 'Gå in i Vardagsrummet', targetRoomId: 'vardagsrum-1', position: [0.7, -0.2, 0.55] },
    ],
  },
  {
    id: 'trapphus-2',
    roomId: 'trapphus',
    name: 'Trapphus 22G',
    splatUrl: './splats/trapphus-2.ply',
    mapX: 6.2,
    mapZ: 8.6,
    mapYaw: 1.5,
    bounds: [-0.5, 0.5, -1.0, 0.4],
    portals: [
      { label: 'Kliv in i Hallen (22G)', targetRoomId: 'hall-2', position: [0.3, -0.15, -1.8] },
    ],
  },
];

export interface SplatRoomController {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  active: boolean;
  currentRoom: SplatRoomDef;
  setActive: (on: boolean, roomId?: string) => void;
  loadRoom: (idOrRoomId: string) => void;
  resetCamera: () => void;
  update: (dt: number) => void;
  render: (renderer: THREE.WebGLRenderer) => void;
  resize: (w: number, h: number) => void;
}

export function createSplatRoom(
  renderer: THREE.WebGLRenderer,
  domElement: HTMLElement,
  onStatus: (text: string | null) => void,
  onRoomChanged: (room: SplatRoomDef) => void
): SplatRoomController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0f17);

  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.05, 100);
  camera.position.set(0, 0, 0);

  const spark = new SparkRenderer({ renderer });
  scene.add(spark);

  const portalGroup = new THREE.Group();
  scene.add(portalGroup);

  const raycaster = new THREE.Raycaster();
  const centerVec = new THREE.Vector2(0, 0);
  const pointerVec = new THREE.Vector2();

  let active = false;
  let currentRoom: SplatRoomDef = SPLAT_ROOMS[0];
  let currentSplat: SplatMesh | null = null;
  const splatCache = new Map<string, SplatMesh>();
  let portalHits: THREE.Object3D[] = [];

  let yaw = 0;
  let pitch = 0;
  let bobPhase = 0;
  let wasDrag = false;
  let dragAccum = 0;

  const keys = new Set<string>();
  const heldButtons = new Set<number>();
  let lastX = 0;
  let lastY = 0;

  const portalRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
  });
  const portalCoreMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.9,
  });

  function rebuildPortals(room: SplatRoomDef) {
    while (portalGroup.children.length > 0) {
      portalGroup.remove(portalGroup.children[0]);
    }
    portalHits = [];
    for (const p of room.portals) {
      const holder = new THREE.Group();
      holder.position.set(p.position[0], p.position[1], p.position[2]);

      const ring = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.16, 24), portalRingMat);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), portalCoreMat);
      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.userData = { targetRoomId: p.targetRoomId, label: p.label };
      ring.userData = hit.userData;
      core.userData = hit.userData;

      holder.add(ring, core, hit);
      portalGroup.add(holder);
      portalHits.push(hit);
    }
  }

  function loadRoom(idOrRoomId: string) {
    const def = SPLAT_ROOMS.find((r) => r.id === idOrRoomId || r.roomId === idOrRoomId) ?? SPLAT_ROOMS[0];
    currentRoom = def;
    resetCamera();
    rebuildPortals(def);
    onRoomChanged(def);

    if (currentSplat) {
      scene.remove(currentSplat);
      currentSplat = null;
    }

    const cached = splatCache.get(def.id);
    if (cached) {
      currentSplat = cached;
      scene.add(cached);
      onStatus(null);
      return;
    }

    onStatus(`Laddar 3D Gaussian Splat: ${def.name}...`);
    const splat = new SplatMesh({ url: def.splatUrl });
    splat.rotation.x = Math.PI; // OpenCV -> OpenGL
    currentSplat = splat;
    scene.add(splat);

    void splat.initialized
      .then(() => {
        splatCache.set(def.id, splat);
        if (currentRoom.id === def.id) {
          onStatus(null);
        }
      })
      .catch(() => {
        if (currentRoom.id === def.id) {
          scene.remove(splat);
          currentSplat = null;
          onStatus(`${def.name}: 3D Splat genereras fortfarande i bakgrunden – prova igen om en stund!`);
        }
      });
  }

  window.addEventListener('keydown', (e) => {
    if (!active) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    keys.add(e.code);
    if (e.code === 'KeyR') resetCamera();
    if (e.code === 'KeyE') {
      raycaster.setFromCamera(centerVec, camera);
      const hits = raycaster.intersectObjects(portalHits, false);
      if (hits.length > 0 && hits[0].object.userData?.targetRoomId) {
        loadRoom(hits[0].object.userData.targetRoomId);
      }
    }
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  domElement.addEventListener('pointerdown', (e) => {
    if (!active) return;
    if (e.button !== 0 && e.button !== 2) return;
    heldButtons.add(e.button);
    wasDrag = false;
    dragAccum = 0;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!active) return;
    const locked = document.pointerLockElement === domElement;
    if (!locked && heldButtons.size === 0) return;
    const dx = locked ? e.movementX : e.clientX - lastX;
    const dy = locked ? e.movementY : e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    dragAccum += Math.hypot(dx, dy);
    if (dragAccum > 6) wasDrag = true;

    const sens = locked ? 0.0022 : 0.0038;
    yaw -= dx * sens;
    pitch = THREE.MathUtils.clamp(pitch - dy * sens, -0.85, 0.85);
  });

  window.addEventListener('pointerup', (e) => {
    heldButtons.delete(e.button);
  });

  domElement.addEventListener('click', (e) => {
    if (!active || wasDrag) return;
    const rect = domElement.getBoundingClientRect();
    pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerVec, camera);
    const hits = raycaster.intersectObjects(portalHits, false);
    if (hits.length > 0 && hits[0].object.userData?.targetRoomId) {
      loadRoom(hits[0].object.userData.targetRoomId);
    }
  });

  function resetCamera() {
    camera.position.set(0, 0, 0);
    yaw = 0;
    pitch = 0;
  }

  function setActive(on: boolean, roomId?: string) {
    active = on;
    if (on) {
      loadRoom(roomId ?? currentRoom.id);
    } else {
      onStatus(null);
    }
  }

  function update(dt: number) {
    if (!active) return;
    const speed = 1.35;
    let fwd = 0;
    let strafe = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) fwd += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) fwd -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) strafe += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) strafe -= 1;

    // Grounded eye-level movement with clean per-room walkable bounds (prevents clipping behind sofas/walls!)
    const [minX, maxX, minZ, maxZ] = currentRoom.bounds;
    if (fwd !== 0 || strafe !== 0) {
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x + (-sinY * fwd + cosY * strafe) * speed * dt, minX, maxX);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z + (-cosY * fwd - sinY * strafe) * speed * dt, minZ, maxZ);
      bobPhase += dt * 7.5;
      camera.position.y = Math.sin(bobPhase) * 0.018;
    } else {
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0, Math.min(1, dt * 8));
    }

    camera.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));

    // Billboard 3D portal rings toward camera + gentle pulse
    for (const child of portalGroup.children) {
      child.lookAt(camera.position);
    }

    // Center hover prompt for 3D portals
    if (currentSplat) {
      raycaster.setFromCamera(centerVec, camera);
      const hits = raycaster.intersectObjects(portalHits, false);
      if (hits.length > 0 && hits[0].object.userData?.label) {
        onStatus(`[Klicka / E] ${hits[0].object.userData.label}`);
      } else if (splatCache.has(currentRoom.id)) {
        onStatus(null);
      }
    }
  }

  function render(r: THREE.WebGLRenderer) {
    if (!active) return;
    r.render(scene, camera);
  }

  function resize(w: number, h: number) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  return {
    scene,
    camera,
    get active() {
      return active;
    },
    get currentRoom() {
      return currentRoom;
    },
    setActive,
    loadRoom,
    resetCamera,
    update,
    render,
    resize,
  };
}
