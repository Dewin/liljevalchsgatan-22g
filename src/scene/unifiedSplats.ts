import * as THREE from 'three';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';

export interface PlacedSplatDef {
  id: string;
  url: string;
  /** Exact camera position in apartment world meters (1:1 scale) where the photo was taken */
  position: [number, number, number];
  /** Camera yaw in radians (0 = looking toward -Z, +PI/2 = looking toward -X, -PI/2 = looking toward +X) */
  yaw: number;
  /** Subtle pitch adjustment in radians if photo was tilted slightly down/up */
  pitch?: number;
  /** Optional uniform scale fine-tuning for Apple SHARP metric depth */
  scale?: number;
  /** Bounding box of the zone where this splat has highest weight [minX, maxX, minZ, maxZ] */
  zone: [number, number, number, number];
  /** Direction vector (x, z) this splat is facing (used to prefer the splat matching where the player is looking!) */
  facing: [number, number];
}

/**
 * Every 3D Gaussian Splat positioned directly in the unified 1:1 apartment coordinate system (10.05 x 6.45 m).
 * As the player walks continuously on the real apartment floor, the 1-2 closest/best-aligned splats
 * smoothly cross-fade via opacity — ZERO clicking, ZERO teleporting, 100% continuous floor walking!
 */
export const PLACED_SPLATS: PlacedSplatDef[] = [
  // VARDAGSRUM
  {
    id: 'vardagsrum-1',
    url: './splats/vardagsrum-1.ply',
    position: [4.65, 1.45, 3.15],
    yaw: 1.02, // looking NW/W across sofa, coffee table, desk & balcony
    scale: 1.0,
    zone: [0.0, 5.25, 0.0, 3.8],
    facing: [-0.85, -0.52],
  },
  {
    id: 'vardagsrum-2',
    url: './splats/vardagsrum-2.ply',
    position: [3.95, 1.42, 2.25],
    yaw: 1.52, // looking straight W toward balcony door & TV bench
    scale: 1.0,
    zone: [0.0, 4.4, 0.4, 3.75],
    facing: [-1.0, -0.05],
  },
  {
    id: 'vardagsrum-reverse',
    url: './splats/vardagsrum-reverse.ply',
    position: [0.85, 1.45, 2.45],
    yaw: -1.45, // looking E back from balcony toward hall opening & TV/sofa
    scale: 1.0,
    zone: [0.0, 4.8, 0.2, 3.75],
    facing: [0.99, -0.12],
  },

  // HALL
  {
    id: 'hall-2',
    url: './splats/hall-2.ply',
    position: [5.68, 1.48, 5.35],
    yaw: 0.0, // looking N (-Z) down hall toward bathroom, living room & kitchen
    scale: 1.0,
    zone: [4.8, 6.95, 1.85, 6.45],
    facing: [0, -1],
  },
  {
    id: 'hall-1',
    url: './splats/hall-1.ply',
    position: [5.85, 1.45, 6.05],
    yaw: 0.55, // entrance area looking toward coat rack & sauna opening
    scale: 1.0,
    zone: [4.8, 6.85, 4.6, 6.45],
    facing: [-0.52, -0.85],
  },
  {
    id: 'hall-reverse',
    url: './splats/hall-reverse.ply',
    position: [5.8, 1.48, 2.55],
    yaw: Math.PI, // looking S (+Z) from upper hall back toward mirror closets & entrance door
    scale: 1.0,
    zone: [4.8, 6.95, 1.9, 6.45],
    facing: [0, 1],
  },

  // KÖK
  {
    id: 'kok-1',
    url: './splats/kok-1.ply',
    position: [7.45, 1.45, 2.35],
    yaw: -1.05, // looking NE toward sink, oven tower & east window
    scale: 1.0,
    zone: [6.85, 10.05, 0.0, 3.35],
    facing: [0.87, -0.5],
  },
  {
    id: 'kok-2',
    url: './splats/kok-2.ply',
    position: [8.55, 1.42, 1.75],
    yaw: 1.05, // looking NW toward black angled hood, cooktop & letterboard
    scale: 1.0,
    zone: [6.9, 9.8, 0.0, 2.8],
    facing: [-0.87, -0.5],
  },
  {
    id: 'kok-3',
    url: './splats/kok-3.ply',
    position: [8.15, 1.42, 1.2],
    yaw: -2.15, // looking SE toward dining table & east window
    scale: 1.0,
    zone: [7.2, 10.05, 0.5, 3.35],
    facing: [0.84, 0.54],
  },

  // BADRUM
  {
    id: 'badrum-1',
    url: './splats/badrum-1.ply',
    position: [6.05, 1.45, 1.85],
    yaw: 0.0, // standing in bathroom doorway looking N (-Z) into curved shower, window, vanity & WC
    scale: 0.92,
    zone: [5.15, 6.9, 0.0, 2.1],
    facing: [0, -1],
  },

  // INFRARÖD BASTU
  {
    id: 'bastu-1',
    url: './splats/bastu-1.ply',
    position: [4.54, 1.42, 4.45],
    yaw: Math.PI, // standing in vestibule looking S (+Z) straight into glass IR sauna
    scale: 0.95,
    zone: [3.95, 5.15, 4.1, 6.45],
    facing: [0, 1],
  },

  // SOVRUM VÄNSTER
  {
    id: 'sovrum-vanster-1',
    url: './splats/sovrum-vanster-1.ply',
    position: [3.65, 1.42, 5.05],
    yaw: Math.PI / 2, // looking W (-X) toward window with 3D wavy wall & bed on left
    scale: 1.0,
    zone: [0.0, 4.15, 3.7, 6.45],
    facing: [-1, 0],
  },

  // SOVRUM HÖGER
  {
    id: 'sovrum-hoger-1',
    url: './splats/sovrum-hoger-1.ply',
    position: [7.35, 1.42, 4.35],
    yaw: -1.35, // looking E (+X) toward window with bed & 3D knot mural on right
    scale: 1.0,
    zone: [6.8, 10.05, 3.3, 6.45],
    facing: [0.97, 0.22],
  },
  {
    id: 'sovrum-hoger-2',
    url: './splats/sovrum-hoger-2.ply',
    position: [8.85, 1.42, 5.15],
    yaw: 1.85, // looking NW back toward mirror sliding doors & doorway
    scale: 1.0,
    zone: [6.8, 10.05, 3.3, 6.45],
    facing: [-0.96, -0.27],
  },

  // BALKONG (VÅN 3)
  {
    id: 'balkong-1',
    url: './splats/balkong-1.ply',
    position: [-0.62, 1.42, 3.05],
    yaw: 0.28, // looking N/NW across glass table, chairs & Weber grill
    scale: 0.92,
    zone: [-1.45, 0.15, 0.8, 3.55],
    facing: [-0.27, -0.96],
  },

  // TRAPPHUS 22G
  {
    id: 'trapphus-2',
    url: './splats/trapphus-2.ply',
    position: [6.85, 1.1, 8.85],
    yaw: Math.PI / 2, // walking up stairs looking W (-X) toward burgundy wall & 3 doors
    scale: 1.0,
    zone: [4.9, 9.5, 6.4, 9.75],
    facing: [-1, 0],
  },
  {
    id: 'trapphus-1',
    url: './splats/trapphus-1.ply',
    position: [7.6, -0.6, 8.15],
    yaw: -Math.PI / 2, // looking E (+X) down toward half-landing window & sopnedkast
    scale: 1.0,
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

/**
 * Seamlessly stitches all room 3D Gaussian Splats directly into the unified 1:1 apartment scene!
 * Uses spatial proximity + view-direction weighting so the 1-2 best splats smoothly cross-fade
 * as you walk continuously on the real apartment floor — zero teleporting, zero GPU overload!
 */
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
    if (slot.def.scale && slot.def.scale !== 1) {
      splat.scale.setScalar(slot.def.scale);
    }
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

  /** Compute distance from point (px, pz) to a room zone rectangle (0 if inside!) */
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

    // Score every splat by: inside/near zone + distance to capture origin + view direction alignment!
    const scored: { slot: LoadedSplatSlot; score: number; zoneDist: number }[] = [];
    for (const slot of slots) {
      if (slot.status === 'missing') continue;
      const zd = distToZone(px, pz, slot.def.zone);
      if (zd > 2.2) {
        scored.push({ slot, score: 0, zoneDist: zd });
        continue;
      }
      // Lazy-load any splat as soon as player gets within 2.2m of its room!
      if (slot.status === 'idle') {
        triggerLoad(slot);
      }

      const dOrigin = Math.hypot(px - slot.def.position[0], pz - slot.def.position[2]);
      const dot = lookX * slot.def.facing[0] + lookZ * slot.def.facing[1]; // -1..1
      const viewBonus = 0.55 + 0.45 * Math.max(0, dot);
      const zoneWeight = Math.max(0, 1 - zd / 1.8);
      const proxWeight = 1 / (1 + dOrigin * 0.22);
      const score = zoneWeight * proxWeight * viewBonus;
      scored.push({ slot, score, zoneDist: zd });
    }

    // Pick top 2 highest-scoring READY splats so GPU only renders 1-2 splats at a time (silky 60 FPS!)
    const readyScored = scored
      .filter((s) => s.slot.status === 'ready' && s.score > 0.04)
      .sort((a, b) => b.score - a.score);

    const winners = new Map<LoadedSplatSlot, number>();
    if (readyScored.length > 0) {
      const top = readyScored[0];
      winners.set(top.slot, 1.0);
      // Smoothly cross-fade with 2nd-closest splat when standing near a room transition or turning!
      if (readyScored.length > 1) {
        const second = readyScored[1];
        const ratio = second.score / Math.max(0.001, top.score);
        if (ratio > 0.55) {
          winners.set(second.slot, Math.min(0.85, (ratio - 0.55) * 2.0));
        }
      }
    }

    const fadeSpeed = Math.min(1, dt * 4.5);
    for (const slot of slots) {
      if (!slot.mesh || slot.status !== 'ready') continue;
      const targetOp = winners.get(slot) ?? 0;
      slot.opacity = THREE.MathUtils.lerp(slot.opacity, targetOp, fadeSpeed);
      if (slot.opacity < 0.015 && targetOp === 0) {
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
