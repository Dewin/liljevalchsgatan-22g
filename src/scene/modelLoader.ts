import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const templateCache = new Map<string, Promise<THREE.Group>>();

function loadTemplate(url: string): Promise<THREE.Group> {
  const existing = templateCache.get(url);
  if (existing) return existing;

  const p = new Promise<THREE.Group>((resolve, reject) => {
    loader.load(
      url,
      (gltf) => {
        resolve(gltf.scene);
      },
      undefined,
      (err) => reject(err)
    );
  });
  templateCache.set(url, p);
  return p;
}

export interface PlaceModelOptions {
  /** Poly Haven model folder id (loads ./models/<id>/<id>.gltf) or full .glb/.gltf URL */
  id: string;
  position: [number, number, number];
  rotationY?: number;
  /** Target height in meters (uniformly scales model to this height) */
  targetHeight?: number;
  /** Optional explicit non-uniform target size [w, h, d] */
  targetSize?: [number, number, number];
  /** Optional color tint to match the apartment's real color palette */
  tintColor?: number;
  /** Override roughness slightly if needed */
  roughnessScale?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * Loads, clones, auto-grounds (y = 0 at base), auto-scales, and places a real glTF/GLB 3D model.
 * Models are cached so multiple instances (e.g. 4 dining chairs, 8 spruce trees) only download once!
 */
export function placeModel(parent: THREE.Object3D, opts: PlaceModelOptions): THREE.Group {
  const holder = new THREE.Group();
  holder.position.set(opts.position[0], opts.position[1], opts.position[2]);
  holder.rotation.y = opts.rotationY ?? 0;
  parent.add(holder);

  const url = opts.id.includes('/') || opts.id.endsWith('.glb') || opts.id.endsWith('.gltf')
    ? opts.id
    : `./models/${opts.id}/${opts.id}.gltf`;

  loadTemplate(url)
    .then((template) => {
      const clone = template.clone(true);

      // Compute native bounding box
      const box = new THREE.Box3().setFromObject(clone);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      // Center X/Z and ground base to y = 0
      clone.position.set(-center.x, -box.min.y, -center.z);

      const wrapper = new THREE.Group();
      wrapper.add(clone);

      if (opts.targetSize) {
        wrapper.scale.set(
          opts.targetSize[0] / Math.max(0.001, size.x),
          opts.targetSize[1] / Math.max(0.001, size.y),
          opts.targetSize[2] / Math.max(0.001, size.z)
        );
      } else if (opts.targetHeight && size.y > 0.001) {
        const s = opts.targetHeight / size.y;
        wrapper.scale.setScalar(s);
      }

      const cast = opts.castShadow ?? true;
      const receive = opts.receiveShadow ?? true;
      const tint = opts.tintColor !== undefined ? new THREE.Color(opts.tintColor) : null;

      clone.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.castShadow = cast;
          obj.receiveShadow = receive;
          if (tint || opts.roughnessScale !== undefined) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            const clonedMats = mats.map((m) => {
              const cm = m.clone();
              if (cm instanceof THREE.MeshStandardMaterial) {
                if (tint) cm.color.lerp(tint, 0.72);
                if (opts.roughnessScale !== undefined) {
                  cm.roughness = THREE.MathUtils.clamp(cm.roughness * opts.roughnessScale, 0.05, 1.0);
                }
              }
              return cm;
            });
            obj.material = Array.isArray(obj.material) ? clonedMats : clonedMats[0];
          }
        }
      });

      holder.add(wrapper);
    })
    .catch((err) => {
      console.warn(`Could not load model ${opts.id}:`, err);
    });

  return holder;
}
