import * as THREE from 'three';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';

export interface PlacedSplatDef {
  id: string;
  url: string;
  /** Calibrated camera position in 1:1 apartment meters (posY = floorBelowCam * scale so floor sits at EXACT y = 0!) */
  position: [number, number, number];
  /** Camera yaw in radians (0 = -Z North, +PI/2 = -X West, -PI/2 = +X East, PI = +Z South) */
  yaw: number;
  pitch?: number;
  /** Calibrated uniform scale = 2.50 / (floorBelowCam + ceilAbove) so every splat matches exact 2.50m ceiling height! */
  scale: number;
  /** Room zone [minX, maxX, minZ, maxZ] */
  zone: [number, number, number, number];
  /** Facing direction unit vector (x, z) */
  facing: [number, number];
}

/**
 * All 17 Apple SHARP 3D Gaussian Splats mathematically calibrated from their actual .ply vertex bounds:
 * - Every splat's scale is normalized to exact 2.50m apartment ceiling height.
 * - Every splat's Y position places its floor cleanly at y = 0.00m.
 * - Only the single best matching splat is displayed at full opacity (fast clean cross-fade on room/angle change, zero double-exposure!).
 */
export const PLACED_SPLATS: PlacedSplatDef[] = [
  // VARDAGSRUM (x: 0..5.20, z: 0..3.75)
  {
    id: 'vardagsrum-1',
    url: './splats/vardagsrum-1.ply',
    position: [4.65, 1.03, 3.15],
    yaw: 1.02,
    scale: 0.91,
    zone: [0.0, 5.25, 0.0, 3.8],
    facing: [-0.85, -0.52],
  },
  {
    id: 'vardagsrum-2',
    url: './splats/vardagsrum-2.ply',
    position: [3.95, 1.09, 2.25],
    yaw: 1.52,
    scale: 1.07,
    zone: [0.0, 4.4, 0.4, 3.75],
    facing: [-1.0, -0.05],
  },
  {
    id: 'vardagsrum-reverse',
    url: './splats/vardagsrum-reverse.ply',
    position: [0.85, 1.07, 2.35],
    yaw: -1.45,
    scale: 1.16,
    zone: [0.0, 4.8, 0.2, 3.75],
    facing: [0.99, -0.12],
  },

  // HALL (x: 5.05..6.90, z: 1.90..6.45)
  {
    id: 'hall-2',
    url: './splats/hall-2.ply',
    position: [5.68, 1.01, 5.35],
    yaw: 0.0,
    scale: 0.66, // measured 3.80m tall -> 0.66 normalizes to exact 2.50m!
    zone: [4.8, 6.95, 1.85, 6.45],
    facing: [0, -1],
  },
  {
    id: 'hall-1',
    url: './splats/hall-1.ply',
    position: [5.85, 1.29, 6.05],
    yaw: 0.55,
    scale: 1.09,
    zone: [4.8, 6.85, 4.8, 6.45],
    facing: [-0.52, -0.85],
  },
  {
    id: 'hall-reverse',
    url: './splats/hall-reverse.ply',
    position: [5.75, 1.21, 2.55],
    yaw: Math.PI,
    scale: 1.1,
    zone: [4.8, 6.95, 1.9, 6.45],
    facing: [0, 1],
  },

  // KÖK (x: 6.90..10.05, z: 0..3.35)
  {
    id: 'kok-1',
    url: './splats/kok-1.ply',
    position: [7.45, 1.09, 2.35],
    yaw: -1.05,
    scale: 1.16,
    zone: [6.85, 10.05, 0.0, 3.35],
    facing: [0.87, -0.5],
  },
  {
    id: 'kok-2',
    url: './splats/kok-2.ply',
    position: [8.55, 1.09, 1.75],
    yaw: 1.05,
    scale: 1.2,
    zone: [6.9, 9.8, 0.0, 2.8],
    facing: [-0.87, -0.5],
  },
  {
    id: 'kok-3',
    url: './splats/kok-3.ply',
    position: [8.15, 1.19, 1.2],
    yaw: -2.15,
    scale: 1.25,
    zone: [7.2, 10.05, 0.5, 3.35],
    facing: [0.84, 0.54],
  },

  // BADRUM (x: 5.20..6.90, z: 0..1.90)
  {
    id: 'badrum-1',
    url: './splats/badrum-1.ply',
    position: [6.05, 1.05, 1.82],
    yaw: 0.0,
    scale: 0.82,
    zone: [5.15, 6.9, 0.0, 2.0],
    facing: [0, -1],
  },

  // INFRARÖD BASTU (x: 4.00..5.08, z: 5.20..6.45)
  {
    id: 'bastu-1',
    url: './splats/bastu-1.ply',
    position: [4.54, 1.3, 4.45],
    yaw: Math.PI,
    scale: 0.94,
    zone: [3.95, 5.15, 4.1, 6.45],
    facing: [0, 1],
  },

  // SOVRUM VÄNSTER (x: 0..4.00, z: 3.75..6.45)
  {
    id: 'sovrum-vanster-1',
    url: './splats/sovrum-vanster-1.ply',
    position: [3.65, 0.91, 5.05],
    yaw: Math.PI / 2,
    scale: 1.24,
    zone: [0.0, 4.15, 3.7, 6.45],
    facing: [-1, 0],
  },

  // SOVRUM HÖGER (x: 6.85..10.05, z: 3.35..6.45)
  {
    id: 'sovrum-hoger-1',
    url: './splats/sovrum-hoger-1.ply',
    position: [7.35, 0.91, 4.35],
    yaw: -1.35,
    scale: 1.05,
    zone: [6.8, 10.05, 3.3, 6.45],
    facing: [0.97, 0.22],
  },
  {
    id: 'sovrum-hoger-2',
    url: './splats/sovrum-hoger-2.ply',
    position: [8.85, 1.21, 5.15],
    yaw: 1.85,
    scale: 0.92,
    zone: [6.8, 10.05, 3.3, 6.45],
    facing: [-0.96, -0.27],
  },

  // BALKONG (x: -1.35..0, z: 0.85..3.45)
  {
    id: 'balkong-1',
    url: './splats/balkong-1.ply',
    position: [-0.62, 1.0, 3.05],
    yaw: 0.28,
    scale: 1.08,
    zone: [-1.45, 0.15, 0.8, 3.55],
    facing: [-0.27, -0.96],
  },

  // TRAPPHUS 22G (x: 4.95..9.50, z: 6.45..9.70)
  {
    id: 'trapphus-2',
    url: './splats/trapphus-2.ply',
    position: [6.85, 1.16, 8.85],
    yaw: Math.PI / 2,
    scale: 0.98,
    zone: [4.9, 9.5, 6.4, 9.75],
    facing: [-1, 0],
  },
  {
    id: 'trapphus-1',
    url: './splats/trapphus-1.ply',
    position: [7.6, -0.3, 8.15],
    yaw: -Math.PI / 2,
    scale: 0.68,
    zone: [6.2, 9.5, 6.4, 9.75],
    facing: [1, 0],
  },
];

interface LoadedSplatSlot {
  def: PlacedSplatDef;
  mesh: SplatMesh | null;
  status: 'idle' | 'loading' | 'ready' | 'missing';
  opacity: number;
}

export interface UnifiedSplatManager {
  enabled: boolean;
  setEnabled: (on: boolean) => void;
  update: (playerPos: THREE.Vector3, playerYaw: number, dt: number) => void;
}

export function createUnifiedSplats(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  worldRoot: THREE.Group,
  onStatus: (text: string | null) => void
): UnifiedSplatManager {
  const spark = new SparkRenderer({ renderer });
  scene.add(spark);

  const splatGroup = new THREE.Group();
  worldRoot.add(splatGroup);

  const slots: LoadedSplatSlot[] = PLACED_SPLATS.map((def) => ({
    def,
    mesh: null,
    status: 'idle',
    opacity: 0,
  }));

  let enabled = true;
  let activeCount = 0;
  let currentWinner: LoadedSplatSlot | null = null;

  function triggerLoad(slot: LoadedSplatSlot) {
    if (slot.status !== 'idle') return;
    slot.status = 'loading';
    activeCount++;
    if (activeCount === 1) {
      onStatus(`Laddar 3D Splat: ${slot.def.id}...`);
    }

    const holder = new THREE.Group();
    holder.position.set(slot.def.position[0], slot.def.position[1], slot.def.position[2]);
    holder.rotation.set(slot.def.pitch ?? 0, slot.def.yaw, 0, 'YXZ');

    const splat = new SplatMesh({ url: slot.def.url });
    splat.rotation.x = Math.PI; // OpenCV -> OpenGL
    splat.scale.setScalar(slot.def.scale);
    splat.opacity = 0;
    splat.visible = false;

    holder.add(splat);
    splatGroup.add(holder);
    slot.mesh = splat;

    void splat.initialized
      .then(() => {
        slot.status = 'ready';
        activeCount = Math.max(0, activeCount - 1);
        if (activeCount === 0) onStatus(null);
      })
      .catch(() => {
        slot.status = 'missing';
        splatGroup.remove(holder);
        slot.mesh = null;
        activeCount = Math.max(0, activeCount - 1);
        if (activeCount === 0) onStatus(null);
      });
  }

  function setEnabled(on: boolean) {
    enabled = on;
    splatGroup.visible = on;
    if (!on) onStatus(null);
  }

  function distToZone(px: number, pz: number, z: [number, number, number, number]): number {
    const dx = Math.max(z[0] - px, 0, px - z[1]);
    const dz = Math.max(z[2] - pz, 0, pz - z[3]);
    return Math.hypot(dx, dz);
  }

  function update(playerPos: THREE.Vector3, playerYaw: number, dt: number) {
    if (!enabled) return;

    const px = playerPos.x;
    const pz = playerPos.z;
    const lookX = -Math.sin(playerYaw);
    const lookZ = -Math.cos(playerYaw);

    let bestSlot: LoadedSplatSlot | null = null;
    let bestScore = -1;

    for (const slot of slots) {
      if (slot.status === 'missing') continue;
      const zd = distToZone(px, pz, slot.def.zone);
      if (zd > 2.0) continue;

      if (slot.status === 'idle') {
        triggerLoad(slot);
      }
      if (slot.status !== 'ready') continue;

      const dOrigin = Math.hypot(px - slot.def.position[0], pz - slot.def.position[2]);
      const dot = lookX * slot.def.facing[0] + lookZ * slot.def.facing[1];
      // Strong hysteresis bonus for currentWinner prevents flickering back and forth at doorway thresholds!
      const hysteresis = slot === currentWinner ? 1.18 : 1.0;
      const viewBonus = 0.45 + 0.55 * Math.max(0, dot);
      const zoneWeight = Math.max(0.05, 1 - zd / 1.8);
      const proxWeight = 1 / (1 + dOrigin * 0.25);
      const score = zoneWeight * proxWeight * viewBonus * hysteresis;

      if (score > bestScore) {
        bestScore = score;
        bestSlot = slot;
      }
    }

    if (bestSlot) {
      currentWinner = bestSlot;
    }

    // Crisp, fast cross-fade to the SINGLE active splat (zero ghostly double-exposure!)
    const fadeSpeed = Math.min(1, dt * 6.5);
    for (const slot of slots) {
      if (!slot.mesh || slot.status !== 'ready') continue;
      const targetOp = slot === currentWinner ? 1.0 : 0.0;
      slot.opacity = THREE.MathUtils.lerp(slot.opacity, targetOp, fadeSpeed);
      if (slot.opacity < 0.02 && targetOp === 0) {
        slot.opacity = 0;
        slot.mesh.visible = false;
      } else {
        slot.mesh.visible = true;
        slot.mesh.opacity = slot.opacity;
      }
    }
  }

  return {
    get enabled() {
      return enabled;
    },
    setEnabled,
    update,
  };
}
