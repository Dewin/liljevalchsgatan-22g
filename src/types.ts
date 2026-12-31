import * as THREE from 'three';

export type LightingMode = 'day' | 'evening';
export type ViewMode = 'fps' | 'dollhouse';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY?: number; // optional vertical bounds for multi-floor collisions
  maxY?: number;
  id?: string;
  active?: boolean;
}

export interface PlatformSurface {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  y: number;
}

export interface InteractiveDoor {
  id: string;
  label: string;
  pivot: THREE.Group;
  closedAngle: number;
  openAngle: number;
  isOpen: boolean;
  currentAngle: number;
  collider: BoxCollider;
  mesh: THREE.Object3D;
  isBalcony?: boolean;
}

export interface PhotoViewpoint {
  id: string;
  room: string;
  title: string;
  description: string;
  photoUrl: string;
  position: [number, number, number];
  lookAt: [number, number, number];
}

export interface MemoryNote {
  id: string;
  room: string;
  title: string;
  date?: string;
  text: string;
  position: [number, number, number];
}

export interface RoomDefinition {
  id: string;
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  spawn: [number, number];
  color: string;
}
