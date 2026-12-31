import * as THREE from 'three';
import { APARTMENT_DEPTH, APARTMENT_WIDTH, WORLD_SCALE_XZ } from '../data/apartmentData';
import { BoxCollider, ViewMode } from '../types';
import { AmbientAudio } from './audio';

export class ApartmentControls {
  public mode: ViewMode = 'fps';
  public yaw = 0;
  public pitch = -0.02;

  private readonly S = WORLD_SCALE_XZ;
  private readonly eyeHeight = 1.46; // Naturlig ögonhöjd i 3D (känns inte för högt upp!)
  private readonly playerRadius = 0.22;
  private readonly moveSpeed = 2.65;

  public playerPos = new THREE.Vector3(5.68 * WORLD_SCALE_XZ, 1.46, 5.25 * WORLD_SCALE_XZ);

  // Dollhouse orbit state
  private orbitTarget = new THREE.Vector3((APARTMENT_WIDTH / 2) * WORLD_SCALE_XZ, 0.5, (APARTMENT_DEPTH / 2) * WORLD_SCALE_XZ);
  private orbitTheta = -0.55;
  private orbitPhi = 0.88;
  private orbitRadius = 14.5;

  private keys = new Set<string>();
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  public wasDrag = false;

  public touchMoveX = 0;
  public touchMoveY = 0;

  constructor(
    private camera: THREE.PerspectiveCamera,
    private domElement: HTMLElement,
    private colliders: BoxCollider[],
    private ceilingGroup: THREE.Group,
    private audio: AmbientAudio
  ) {
    this.bindEvents();
    this.applyCamera();
  }

  private bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    this.domElement.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.audio.unlock();
      this.isDragging = true;
      this.wasDrag = false;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.pointerDownX = e.clientX;
      this.pointerDownY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (document.pointerLockElement === this.domElement && this.mode === 'fps') {
        this.yaw -= e.movementX * 0.0022;
        this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.0022, -1.25, 1.25);
        return;
      }
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      if (Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY) > 6) {
        this.wasDrag = true;
      }

      if (this.mode === 'fps') {
        this.yaw -= dx * 0.0042;
        this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0042, -1.25, 1.25);
      } else {
        this.orbitTheta -= dx * 0.007;
        this.orbitPhi = THREE.MathUtils.clamp(this.orbitPhi - dy * 0.007, 0.25, 1.38);
      }
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    this.domElement.addEventListener(
      'wheel',
      (e) => {
        if (this.mode === 'dollhouse') {
          e.preventDefault();
          this.orbitRadius = THREE.MathUtils.clamp(this.orbitRadius + e.deltaY * 0.01, 7.5, 25);
        }
      },
      { passive: false }
    );
  }

  public setMode(mode: ViewMode) {
    this.mode = mode;
    this.ceilingGroup.visible = mode === 'fps';
    if (mode === 'dollhouse' && document.pointerLockElement) {
      document.exitPointerLock();
    }
    this.applyCamera();
  }

  public teleportToLocal(localX: number, localZ: number, localLookAt?: [number, number, number]) {
    const wx = localX * this.S;
    const wz = localZ * this.S;
    this.playerPos.set(wx, this.eyeHeight, wz);
    if (localLookAt) {
      const dx = localLookAt[0] * this.S - wx;
      const dz = localLookAt[2] * this.S - wz;
      const dy = localLookAt[1] - this.eyeHeight;
      this.yaw = Math.atan2(-dx, -dz);
      const horiz = Math.hypot(dx, dz);
      this.pitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -1.1, 1.1);
    }
    if (this.mode !== 'fps') {
      this.setMode('fps');
    }
    this.applyCamera();
  }

  public getLocalPosition(): { x: number; z: number } {
    return {
      x: this.playerPos.x / this.S,
      z: this.playerPos.z / this.S,
    };
  }

  private collidesAt(worldX: number, worldZ: number): boolean {
    const lx = worldX / this.S;
    const lz = worldZ / this.S;
    const lr = this.playerRadius / this.S;
    for (const c of this.colliders) {
      if (c.active === false) continue;
      if (lx + lr > c.minX && lx - lr < c.maxX && lz + lr > c.minZ && lz - lr < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  public update(dt: number) {
    if (this.mode === 'fps') {
      let forward = 0;
      let strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;

      forward += this.touchMoveY;
      strafe += this.touchMoveX;

      if (Math.abs(forward) > 0.01 || Math.abs(strafe) > 0.01) {
        const len = Math.hypot(forward, strafe);
        if (len > 1) {
          forward /= len;
          strafe /= len;
        }
        const sinY = Math.sin(this.yaw);
        const cosY = Math.cos(this.yaw);

        const dx = (-sinY * forward + cosY * strafe) * this.moveSpeed * dt;
        const dz = (-cosY * forward - sinY * strafe) * this.moveSpeed * dt;

        let moved = false;
        if (!this.collidesAt(this.playerPos.x + dx, this.playerPos.z)) {
          this.playerPos.x += dx;
          moved = true;
        }
        if (!this.collidesAt(this.playerPos.x, this.playerPos.z + dz)) {
          this.playerPos.z += dz;
          moved = true;
        }
        if (moved) {
          this.audio.playFootstep();
        }
      }
    }
    this.applyCamera();
  }

  private applyCamera() {
    if (this.mode === 'fps') {
      this.camera.position.copy(this.playerPos);
      const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(euler);
    } else {
      const x = this.orbitTarget.x + this.orbitRadius * Math.sin(this.orbitPhi) * Math.sin(this.orbitTheta);
      const y = this.orbitTarget.y + this.orbitRadius * Math.cos(this.orbitPhi);
      const z = this.orbitTarget.z + this.orbitRadius * Math.sin(this.orbitPhi) * Math.cos(this.orbitTheta);
      this.camera.position.set(x, y, z);
      this.camera.lookAt(this.orbitTarget);
    }
  }
}
