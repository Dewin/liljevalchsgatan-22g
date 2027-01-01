import * as THREE from 'three';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';

export interface SplatRoomController {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  active: boolean;
  setActive: (on: boolean) => void;
  resetCamera: () => void;
  update: (dt: number) => void;
  render: (renderer: THREE.WebGLRenderer) => void;
  resize: (w: number, h: number) => void;
}

export function createSplatRoom(
  renderer: THREE.WebGLRenderer,
  domElement: HTMLElement,
  onStatus: (text: string | null) => void
): SplatRoomController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0f17);

  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.05, 100);
  camera.position.set(0, 0, 0);

  const spark = new SparkRenderer({ renderer });
  scene.add(spark);

  let active = false;
  let loaded = false;
  let loading = false;
  let yaw = 0;
  let pitch = 0;

  const keys = new Set<string>();
  const heldButtons = new Set<number>();
  let lastX = 0;
  let lastY = 0;

  window.addEventListener('keydown', (e) => {
    if (!active) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    keys.add(e.code);
    if (e.code === 'KeyR') resetCamera();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  domElement.addEventListener('pointerdown', (e) => {
    if (!active) return;
    if (e.button !== 0 && e.button !== 2) return;
    heldButtons.add(e.button);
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

    const sens = locked ? 0.0024 : 0.004;
    yaw -= dx * sens;
    pitch = THREE.MathUtils.clamp(pitch - dy * sens, -1.2, 1.2);
  });

  window.addEventListener('pointerup', (e) => {
    heldButtons.delete(e.button);
  });

  function ensureLoaded() {
    if (loaded || loading) return;
    loading = true;
    onStatus('Laddar 3D Gaussian Splat (Vardagsrum 1:1)...');

    const splat = new SplatMesh({ url: './splats/vardagsrum-1.ply' });
    // Apple SHARP exports in OpenCV coords (+Y down, +Z forward) -> flip 180° around X for Three.js!
    splat.rotation.x = Math.PI;
    scene.add(splat);

    void splat.initialized
      .then(() => {
        loaded = true;
        loading = false;
        onStatus(null);
      })
      .catch((err) => {
        loading = false;
        console.error('Splat load error:', err);
        onStatus('Kunde inte ladda 3D Splat-filen');
      });
  }

  function resetCamera() {
    camera.position.set(0, 0, 0);
    yaw = 0;
    pitch = 0;
  }

  function setActive(on: boolean) {
    active = on;
    if (on) {
      ensureLoaded();
      resetCamera();
    } else {
      onStatus(null);
    }
  }

  function update(dt: number) {
    if (!active) return;
    const speed = 1.65;
    let fwd = 0;
    let strafe = 0;
    let up = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) fwd += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) fwd -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) strafe += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) strafe -= 1;
    if (keys.has('Space')) up += 1;
    if (keys.has('ShiftLeft') || keys.has('KeyC')) up -= 1;

    if (fwd !== 0 || strafe !== 0 || up !== 0) {
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      camera.position.x += (-sinY * fwd + cosY * strafe) * speed * dt;
      camera.position.z += (-cosY * fwd - sinY * strafe) * speed * dt;
      camera.position.y += up * speed * dt;
      // Gentle bounds so you stay inside the reconstructed living room volume
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -2.5, 2.5);
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, -1.2, 1.2);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -3.5, 2.0);
    }

    camera.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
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
    setActive,
    resetCamera,
    update,
    render,
    resize,
  };
}
