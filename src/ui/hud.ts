import { APARTMENT_DEPTH, APARTMENT_WIDTH, PHOTO_VIEWPOINTS, ROOMS } from '../data/apartmentData';
import { MEMORIES } from '../data/memories';
import { LightingMode, MemoryNote, PhotoViewpoint, ViewMode } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onToggleRealTour: () => boolean;
  onToggleLighting: () => LightingMode;
  onToggleView: () => ViewMode;
  onToggleQuality: () => boolean;
  onToggleMute: () => boolean;
  onTeleportRoom: (x: number, z: number, lookAt?: [number, number, number], roomId?: string) => void;
}

export class HudController {
  private roomLabelEl!: HTMLElement;
  private promptEl!: HTMLElement;
  private minimapCanvas!: HTMLCanvasElement;
  private minimapCtx!: CanvasRenderingContext2D;
  private minimapWrap!: HTMLElement;
  private photoBackdrop!: HTMLElement;
  private photoImg!: HTMLImageElement;
  private photoTitle!: HTMLElement;
  private photoDesc!: HTMLElement;
  private memBackdrop!: HTMLElement;
  private memTag!: HTMLElement;
  private memTitle!: HTMLElement;
  private memText!: HTMLElement;
  private currentPhotoIdx = 0;

  public joystickX = 0;
  public joystickY = 0;

  constructor(private root: HTMLElement, private cb: HudCallbacks) {
    this.render();
    this.bindJoystick();
  }

  private render() {
    const ui = document.createElement('div');
    ui.innerHTML = `
      <div class="welcome-overlay" id="welcome-overlay">
        <div class="welcome-card">
          <span class="welcome-badge">Mariekäll, Södertälje • Våning 3 • Brf Källunden</span>
          <h1>Liljevalchsgatan 22G</h1>
          <p>En interaktiv 3D-rundvandring av er gamla lägenhet på översta våningen – med infraröd bastu, trapphus i 3 våningar och fysik.</p>
          <div class="controls-grid">
            <div><strong>Gå & Hoppa</strong>WASD + Space</div>
            <div><strong>Titta runt (WoW-stil)</strong>Håll vänster eller höger musknapp</div>
            <div><strong>Dörrar & punkter</strong>Klicka eller tryck E</div>
            <div><strong>Snabbhopp</strong>Klicka på planritningen</div>
          </div>
          <button class="btn-primary" id="btn-start">Kliv in i lägenheten</button>
        </div>
      </div>

      <div class="hud-top">
        <div class="hud-pill">
          <span class="room-dot"></span>
          <strong id="room-name">Hall</strong>
          <span style="opacity:0.6;font-size:12px;">• Liljevalchsgatan 22G</span>
        </div>
        <div class="hud-actions">
          <button class="hud-btn active" id="btn-real-tour" title="1:1 riktig fotovandring (Matterport-stil) vs Fri 3D">📷 1:1 Verklighet</button>
          <button class="hud-btn" id="btn-lighting">☀️ Dagsljus</button>
          <button class="hud-btn" id="btn-view">🏠 Dockskåp</button>
          <button class="hud-btn" id="btn-quality" title="Växla mellan 60 FPS laptop-läge och tung GTAO/Bloom-grafik">⚡ 60 FPS</button>
          <button class="hud-btn" id="btn-photos">📷 Foton (${PHOTO_VIEWPOINTS.length})</button>
          <button class="hud-btn" id="btn-map">🗺️ Karta</button>
          <button class="hud-btn" id="btn-audio">🔊 Ljud</button>
        </div>
      </div>

      <div class="crosshair" id="crosshair"></div>
      <div class="interact-prompt" id="interact-prompt"></div>

      <div class="minimap-wrap" id="minimap-wrap">
        <div class="minimap-title">
          <span>Planritning</span>
          <span>Klicka för att gå</span>
        </div>
        <canvas class="minimap-canvas" id="minimap-canvas" width="240" height="150"></canvas>
      </div>

      <div class="touch-joystick" id="touch-joystick">
        <div class="touch-knob" id="touch-knob"></div>
      </div>

      <div class="modal-backdrop hidden" id="photo-backdrop">
        <div class="photo-modal">
          <img id="photo-img" alt="Originalfoto" />
          <div class="photo-modal-footer">
            <div>
              <h3 id="photo-title"></h3>
              <p id="photo-desc"></p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="hud-btn" id="btn-photo-prev">◀ Föregående</button>
              <button class="hud-btn" id="btn-photo-next">Nästa ▶</button>
              <button class="hud-btn active" id="btn-photo-goto">Gå hit i 3D</button>
              <button class="hud-btn" id="btn-photo-close">Stäng</button>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-backdrop hidden" id="memory-backdrop">
        <div class="memory-modal">
          <div class="memory-tag" id="mem-tag"></div>
          <h3 id="mem-title"></h3>
          <p id="mem-text"></p>
          <button class="hud-btn active" id="btn-mem-close">Stäng</button>
        </div>
      </div>
    `;
    this.root.appendChild(ui);

    this.roomLabelEl = ui.querySelector('#room-name')!;
    this.promptEl = ui.querySelector('#interact-prompt')!;
    this.minimapCanvas = ui.querySelector('#minimap-canvas')!;
    this.minimapCtx = this.minimapCanvas.getContext('2d')!;
    this.minimapWrap = ui.querySelector('#minimap-wrap')!;

    this.photoBackdrop = ui.querySelector('#photo-backdrop')!;
    this.photoImg = ui.querySelector('#photo-img')!;
    this.photoTitle = ui.querySelector('#photo-title')!;
    this.photoDesc = ui.querySelector('#photo-desc')!;

    this.memBackdrop = ui.querySelector('#memory-backdrop')!;
    this.memTag = ui.querySelector('#mem-tag')!;
    this.memTitle = ui.querySelector('#mem-title')!;
    this.memText = ui.querySelector('#mem-text')!;

    const welcome = ui.querySelector('#welcome-overlay')!;
    ui.querySelector('#btn-start')!.addEventListener('click', () => {
      welcome.classList.add('hidden');
      this.cb.onStart();
    });

    const btnRealTour = ui.querySelector('#btn-real-tour')!;
    const crosshair = ui.querySelector('#crosshair') as HTMLElement;
    crosshair.style.display = 'none';
    btnRealTour.addEventListener('click', () => {
      const isReal = this.cb.onToggleRealTour();
      btnRealTour.textContent = isReal ? '📷 1:1 Verklighet' : '🚶 Fri 3D';
      btnRealTour.classList.toggle('active', isReal);
      crosshair.style.display = isReal ? 'none' : 'block';
    });

    const btnLight = ui.querySelector('#btn-lighting')!;
    btnLight.addEventListener('click', () => {
      const m = this.cb.onToggleLighting();
      btnLight.textContent = m === 'evening' ? '🌙 Kvällsläge' : '☀️ Dagsljus';
      btnLight.classList.toggle('active', m === 'evening');
    });

    const btnView = ui.querySelector('#btn-view')!;
    btnView.addEventListener('click', () => {
      const v = this.cb.onToggleView();
      btnView.textContent = v === 'dollhouse' ? '🚶 Förstaperson' : '🏠 Dockskåp';
      btnView.classList.toggle('active', v === 'dollhouse');
      btnRealTour.textContent = '🚶 Fri 3D';
      btnRealTour.classList.remove('active');
      crosshair.style.display = v === 'fps' ? 'block' : 'none';
    });

    const btnQuality = ui.querySelector('#btn-quality')!;
    btnQuality.addEventListener('click', () => {
      const high = this.cb.onToggleQuality();
      btnQuality.textContent = high ? '✨ Hög grafik' : '⚡ 60 FPS';
      btnQuality.classList.toggle('active', high);
    });

    const btnAudio = ui.querySelector('#btn-audio')!;
    btnAudio.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      btnAudio.textContent = muted ? '🔇 Ljud av' : '🔊 Ljud';
    });

    ui.querySelector('#btn-map')!.addEventListener('click', () => {
      this.minimapWrap.classList.toggle('hidden');
    });

    ui.querySelector('#btn-photos')!.addEventListener('click', () => {
      this.showPhotoByIndex(this.currentPhotoIdx);
    });

    ui.querySelector('#btn-photo-prev')!.addEventListener('click', () => {
      this.showPhotoByIndex((this.currentPhotoIdx - 1 + PHOTO_VIEWPOINTS.length) % PHOTO_VIEWPOINTS.length);
    });
    ui.querySelector('#btn-photo-next')!.addEventListener('click', () => {
      this.showPhotoByIndex((this.currentPhotoIdx + 1) % PHOTO_VIEWPOINTS.length);
    });
    ui.querySelector('#btn-photo-goto')!.addEventListener('click', () => {
      const vp = PHOTO_VIEWPOINTS[this.currentPhotoIdx];
      this.photoBackdrop.classList.add('hidden');
      this.cb.onTeleportRoom(vp.position[0], vp.position[2], vp.lookAt);
    });
    ui.querySelector('#btn-photo-close')!.addEventListener('click', () => {
      this.photoBackdrop.classList.add('hidden');
    });
    this.photoBackdrop.addEventListener('click', (e) => {
      if (e.target === this.photoBackdrop) this.photoBackdrop.classList.add('hidden');
    });

    ui.querySelector('#btn-mem-close')!.addEventListener('click', () => {
      this.memBackdrop.classList.add('hidden');
    });
    this.memBackdrop.addEventListener('click', (e) => {
      if (e.target === this.memBackdrop) this.memBackdrop.classList.add('hidden');
    });

    // Click on minimap to teleport to that room!
    this.minimapCanvas.addEventListener('click', (e) => {
      const rect = this.minimapCanvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const worldX = -1.6 + nx * (APARTMENT_WIDTH + 2.0);
      const worldZ = -0.3 + ny * (APARTMENT_DEPTH + 4.8);

      for (const r of ROOMS) {
        if (worldX >= r.minX && worldX <= r.maxX && worldZ >= r.minZ && worldZ <= r.maxZ) {
          this.cb.onTeleportRoom(r.spawn[0], r.spawn[1], undefined, r.id);
          return;
        }
      }
    });
  }

  private bindJoystick() {
    const joy = document.getElementById('touch-joystick');
    const knob = document.getElementById('touch-knob');
    if (!joy || !knob) return;

    let active = false;
    let cx = 0;
    let cy = 0;
    const maxR = 38;

    joy.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      active = true;
      const rect = joy.getBoundingClientRect();
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
      joy.setPointerCapture(e.pointerId);
    });

    joy.addEventListener('pointermove', (e) => {
      if (!active) return;
      e.stopPropagation();
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joystickX = dx / maxR;
      this.joystickY = -dy / maxR;
    });

    const reset = () => {
      active = false;
      knob.style.transform = 'translate(0px, 0px)';
      this.joystickX = 0;
      this.joystickY = 0;
    };
    joy.addEventListener('pointerup', reset);
    joy.addEventListener('pointercancel', reset);
  }

  public setRoomName(name: string) {
    this.roomLabelEl.textContent = name;
  }

  public setPrompt(text: string | null) {
    if (text) {
      this.promptEl.textContent = text;
      this.promptEl.classList.add('visible');
    } else {
      this.promptEl.classList.remove('visible');
    }
  }

  public showPhotoById(id: string) {
    const idx = PHOTO_VIEWPOINTS.findIndex((p) => p.id === id);
    if (idx >= 0) this.showPhotoByIndex(idx);
  }

  private showPhotoByIndex(idx: number) {
    this.currentPhotoIdx = idx;
    const vp: PhotoViewpoint = PHOTO_VIEWPOINTS[idx];
    this.photoImg.src = vp.photoUrl;
    this.photoTitle.textContent = `${vp.title} (${idx + 1}/${PHOTO_VIEWPOINTS.length})`;
    this.photoDesc.textContent = vp.description;
    this.photoBackdrop.classList.remove('hidden');
  }

  public showMemoryById(id: string) {
    const mem: MemoryNote | undefined = MEMORIES.find((m) => m.id === id);
    if (!mem) return;
    this.memTag.textContent = mem.date ? `${mem.room} • ${mem.date}` : mem.room;
    this.memTitle.textContent = mem.title;
    this.memText.textContent = mem.text;
    this.memBackdrop.classList.remove('hidden');
  }

  public isModalOpen(): boolean {
    return !this.photoBackdrop.classList.contains('hidden') || !this.memBackdrop.classList.contains('hidden');
  }

  public drawMinimap(playerX: number, playerZ: number, yaw: number) {
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const sx = (x: number) => ((x + 1.6) / (APARTMENT_WIDTH + 2.0)) * w;
    const sz = (z: number) => ((z + 0.3) / (APARTMENT_DEPTH + 4.8)) * h;

    for (const r of ROOMS) {
      const x1 = sx(r.minX);
      const y1 = sz(r.minZ);
      const rw = sx(r.maxX) - x1;
      const rh = sz(r.maxZ) - y1;
      ctx.fillStyle = r.color;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(x1, y1, rw, rh);
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.strokeRect(x1, y1, rw, rh);

      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(r.name.replace(' (vänster)', ' V').replace(' (höger)', ' H').replace('Infraröd ', ''), x1 + rw / 2, y1 + rh / 2 + 3);
    }
    ctx.globalAlpha = 1;

    // Player cone + dot
    const px = sx(playerX);
    const pz = sz(playerZ);
    const dirX = -Math.sin(yaw);
    const dirZ = -Math.cos(yaw);

    ctx.beginPath();
    ctx.moveTo(px, pz);
    ctx.lineTo(px + dirX * 14 - dirZ * 6, pz + dirZ * 14 + dirX * 6);
    ctx.lineTo(px + dirX * 14 + dirZ * 6, pz + dirZ * 14 - dirX * 6);
    ctx.closePath();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.38)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, pz, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}
