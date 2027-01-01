import * as THREE from 'three';
import { APARTMENT_DEPTH, APARTMENT_WIDTH, FLOOR_LEVEL_HEIGHT, WORLD_SCALE_XZ } from '../data/apartmentData';
import { BoxCollider, PlatformSurface, ViewMode } from '../types';
import { AmbientAudio } from './audio';

export class ApartmentControls {
  public mode: ViewMode = 'fps';
  public yaw = 0;
  public pitch = -0.02;

  private readonly S = WORLD_SCALE_XZ;
  private readonly eyeHeight = 1.7; // Verklig ögonhöjd 1.70 m
  private readonly playerRadius = 0.21;
  private readonly moveSpeed = 2.6;
  private readonly gravity = -19.5;
  private readonly jumpSpeed = 5.8;
  private readonly maxStepUp = 0.28;

  public footY = 0;
  private velY = 0;
  private isGrounded = true;

  public playerPos = new THREE.Vector3(5.68 * WORLD_SCALE_XZ, 1.7, 5.25 * WORLD_SCALE_XZ);

  // Dollhouse orbit state
  private orbitTarget = new THREE.Vector3((APARTMENT_WIDTH / 2) * WORLD_SCALE_XZ, 0.5, (APARTMENT_DEPTH / 2) * WORLD_SCALE_XZ);
  private orbitTheta = -0.55;
  private orbitPhi = 0.88;
  private orbitRadius = 15.0;

  private keys = new Set<string>();
  private heldButtons = new Set<number>();
  private lastPointerX = 0;
  private lastPointerY = 0;
  private dragAccum = 0;
  public wasDrag = false;

  public touchMoveX = 0;
  public touchMoveY = 0;

  private surfaces: PlatformSurface[];

  constructor(
    private camera: THREE.PerspectiveCamera,
    private domElement: HTMLElement,
    private colliders: BoxCollider[],
    stairSurfaces: PlatformSurface[],
    private ceilingGroup: THREE.Group,
    private audio: AmbientAudio
  ) {
    // Combine main apartment floor, balcony floor, stairwell steps/landings, and ground floor
    this.surfaces = [
      { minX: 0, maxX: APARTMENT_WIDTH, minZ: 0, maxZ: APARTMENT_DEPTH, y: 0 },
      { minX: -1.4, maxX: 0.05, minZ: 0.8, maxZ: 3.5, y: -0.02 },
      ...stairSurfaces,
      { minX: -80, maxX: 80, minZ: -80, maxZ: 80, y: -FLOOR_LEVEL_HEIGHT },
    ];

    this.bindEvents();
    this.applyCamera();
  }

  private bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (this.mode === 'fps' && this.isGrounded) {
          this.velY = this.jumpSpeed;
          this.isGrounded = false;
        }
      }
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // Prevent context menu on right-click so WoW-style right-mouse camera drag works smoothly!
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

    // World of Warcraft style: hold Left OR Right mouse button -> lock & hide cursor to center while held!
    this.domElement.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.button !== 2) return;
      this.audio.unlock();
      this.heldButtons.add(e.button);
      this.wasDrag = false;
      this.dragAccum = 0;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      if (e.pointerType === 'mouse' && this.domElement.requestPointerLock) {
        try {
          const p = this.domElement.requestPointerLock() as unknown as Promise<void> | undefined;
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch {
          // Ignore pointer lock rejection
        }
      }
    });

    window.addEventListener('pointermove', (e) => {
      const locked = document.pointerLockElement === this.domElement;
      if (!locked && this.heldButtons.size === 0) return;

      const dx = locked ? e.movementX : e.clientX - this.lastPointerX;
      const dy = locked ? e.movementY : e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      this.dragAccum += Math.hypot(dx, dy);
      if (this.dragAccum > 6) {
        this.wasDrag = true;
      }

      if (this.mode === 'fps') {
        const sens = locked ? 0.0024 : 0.0042;
        this.yaw -= dx * sens;
        this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens, -1.32, 1.32);
      } else {
        const sens = locked ? 0.0045 : 0.007;
        this.orbitTheta -= dx * sens;
        this.orbitPhi = THREE.MathUtils.clamp(this.orbitPhi - dy * sens, 0.25, 1.38);
      }
    });

    const releaseMouse = (e: PointerEvent) => {
      this.heldButtons.delete(e.button);
      if (this.heldButtons.size === 0 && document.pointerLockElement === this.domElement) {
        document.exitPointerLock();
      }
    };
    window.addEventListener('pointerup', releaseMouse);
    window.addEventListener('blur', () => {
      this.heldButtons.clear();
      this.keys.clear();
    });

    this.domElement.addEventListener(
      'wheel',
      (e) => {
        if (this.mode === 'dollhouse') {
          e.preventDefault();
          this.orbitRadius = THREE.MathUtils.clamp(this.orbitRadius + e.deltaY * 0.01, 7.5, 26);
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

  public teleportToLocal(localX: number, localZ: number, localLookAt?: [number, number, number], targetFootY = 0) {
    const wx = localX * this.S;
    const wz = localZ * this.S;
    this.footY = targetFootY;
    this.velY = 0;
    this.isGrounded = true;
    this.playerPos.set(wx, this.footY + this.eyeHeight, wz);
    if (localLookAt) {
      const dx = localLookAt[0] * this.S - wx;
      const dz = localLookAt[2] * this.S - wz;
      const dy = localLookAt[1] - (this.footY + this.eyeHeight);
      this.yaw = Math.atan2(-dx, -dz);
      const horiz = Math.hypot(dx, dz);
      this.pitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -1.1, 1.1);
    }
    if (this.mode !== 'fps') {
      this.setMode('fps');
    }
    this.applyCamera();
  }

  public getLocalPosition(): { x: number; z: number; footY: number } {
    return {
      x: this.playerPos.x / this.S,
      z: this.playerPos.z / this.S,
      footY: this.footY,
    };
  }

  private getFloorHeightAt(worldX: number, worldZ: number, currentFootY: number): number {
    const lx = worldX / this.S;
    const lz = worldZ / this.S;
    let bestY = -FLOOR_LEVEL_HEIGHT;
    for (const s of this.surfaces) {
      if (lx >= s.minX && lx <= s.maxX && lz >= s.minZ && lz <= s.maxZ) {
        if (s.y <= currentFootY + this.maxStepUp && s.y > bestY) {
          bestY = s.y;
        }
      }
    }
    return bestY;
  }

  private collidesAt(worldX: number, worldZ: number, footY: number): boolean {
    const lx = worldX / this.S;
    const lz = worldZ / this.S;
    const lr = this.playerRadius / this.S;
    const playerMinY = footY + 0.25;
    const playerMaxY = footY + 1.65;

    for (const c of this.colliders) {
      if (c.active === false) continue;
      const cMinY = c.minY ?? 0;
      const cMaxY = c.maxY ?? 2.68;
      if (playerMaxY <= cMinY || playerMinY >= cMaxY) continue;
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

      let moved = false;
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

        if (!this.collidesAt(this.playerPos.x + dx, this.playerPos.z, this.footY)) {
          this.playerPos.x += dx;
          moved = true;
        }
        if (!this.collidesAt(this.playerPos.x, this.playerPos.z + dz, this.footY)) {
          this.playerPos.z += dz;
          moved = true;
        }
      }

      // Gravity, jumping, falling & smooth stair climbing!
      const floorY = this.getFloorHeightAt(this.playerPos.x, this.playerPos.z, this.footY);
      this.velY += this.gravity * dt;
      this.footY += this.velY * dt;

      if (this.footY <= floorY) {
        // Smooth step-up when climbing stairs
        if (floorY > this.footY && this.isGrounded) {
          this.footY = THREE.MathUtils.lerp(this.footY, floorY, Math.min(1, dt * 22));
        } else {
          this.footY = floorY;
        }
        this.velY = 0;
        this.isGrounded = true;
      } else {
        // If walking down a stair step (small drop <= 0.28m) and not jumping, stay smoothly grounded
        if (this.isGrounded && this.velY <= 0 && this.footY - floorY <= this.maxStepUp) {
          this.footY = floorY;
          this.velY = 0;
          this.isGrounded = true;
        } else {
          this.isGrounded = false;
        }
      }

      this.playerPos.y = this.footY + this.eyeHeight;

      if (moved && this.isGrounded) {
        this.audio.playFootstep();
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
