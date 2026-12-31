import * as THREE from 'three';

const loader = new THREE.TextureLoader();

function loadTex(url: string, repeatX = 1, repeatY = 1, isLinear = false): THREE.Texture {
  const tex = loader.load(url);
  tex.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

function createCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
  isLinear = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.wrapS = repeatX === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = repeatY === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 16;
  return tex;
}

export interface ApartmentTextures {
  livingFloor: THREE.Texture;
  livingFloorNormal: THREE.Texture;
  livingFloorRough: THREE.Texture;
  hallFloor: THREE.Texture;
  hallFloorNormal: THREE.Texture;
  hallWallpaper: THREE.Texture;
  kitchenFloor: THREE.Texture;
  kitchenFloorNormal: THREE.Texture;
  kitchenFloorRough: THREE.Texture;
  kitchenWallpaper: THREE.Texture;
  kitchenWallpaperNormal: THREE.Texture;
  bedroomFloor: THREE.Texture;
  bedroomFloorNormal: THREE.Texture;
  bedroomFloorRough: THREE.Texture;
  paintingLeft: THREE.Texture;
  paintingRight: THREE.Texture;
  waveWall: THREE.Texture;
  waveWallNormal: THREE.Texture;
  knotMural: THREE.Texture;
  kitchenLetterboard: THREE.Texture;
  brickExterior: THREE.Texture;
  brickExteriorNormal: THREE.Texture;
  viewWest: THREE.Texture;
  viewEast: THREE.Texture;
  viewNorth: THREE.Texture;
  stairwellOchre: THREE.Texture;
  stairwellRed: THREE.Texture;
  bathroomWallTile: THREE.Texture;
  bathroomFloorBeige: THREE.Texture;
  entranceBlackTile: THREE.Texture;
  saunaWood: THREE.Texture;
  balconyWood: THREE.Texture;
  balconyCorrugated: THREE.Texture;
  marble: THREE.Texture;
  curtainPattern: THREE.Texture;
  plasterBump: THREE.Texture;
  fabricBump: THREE.Texture;
  // Photorealism baked textures (zero GPU overhead!)
  wallPlasterAO: THREE.Texture;
  sofaMelange: THREE.Texture;
  quiltedBedspread: THREE.Texture;
  checkeredDuvet: THREE.Texture;
  softShadow: THREE.Texture;
  clockFace: THREE.Texture;
  rugWeave: THREE.Texture;
}

export function createApartmentTextures(): ApartmentTextures {
  // 1. Baked Ambient Occlusion Plaster Wall Texture (subtle darkening at ceiling & floor corners -> destroys flat "Paint" look!)
  const wallPlasterAO = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#d8dde3'); // subtle ceiling-corner AO shadow
      grad.addColorStop(0.1, '#f1f3f6');
      grad.addColorStop(0.5, '#f6f7f9');
      grad.addColorStop(0.9, '#eff1f4');
      grad.addColorStop(1.0, '#cfd5dc'); // subtle baseboard AO shadow
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Subtle warm micro-plaster variation
      for (let i = 0; i < 4500; i++) {
        const x = (i * 89) % w;
        const y = (i * 157) % h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(140,150,165,0.05)';
        ctx.fillRect(x, y, 2, 2);
      }
    },
    1,
    1
  );

  // 2. Woven Grey Melange Sofa Fabric (rich tactile threads, not flat grey!)
  const sofaMelange = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#9ca3ad';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        for (let x = 0; x < w; x += 3) {
          const v = ((x * 13 + y * 29) % 34) - 17;
          ctx.fillStyle = `rgb(${156 + v}, ${163 + v}, ${172 + v})`;
          ctx.fillRect(x, y, 2, 2);
        }
      }
      // Subtle woven horizontal/vertical slubs
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let y = 0; y < h; y += 12) ctx.fillRect(0, y, w, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      for (let x = 0; x < w; x += 14) ctx.fillRect(x, 0, 1, h);
    },
    4,
    4
  );

  // 3. Quilted Geometric Diamond Grey Bedspread (exact match to sovrum-vanster-1.webp!)
  const quiltedBedspread = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#9ea6b0';
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          // Diamond shading for 3D quilted puffiness
          const g = ctx.createLinearGradient(x, y, x + step, y + step);
          g.addColorStop(0, '#b0b8c2');
          g.addColorStop(0.5, '#98a0aa');
          g.addColorStop(1, '#8a929c');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x + step / 2, y);
          ctx.lineTo(x + step, y + step / 2);
          ctx.lineTo(x + step / 2, y + step);
          ctx.lineTo(x, y + step / 2);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(60, 68, 78, 0.35)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    },
    3,
    3
  );

  // 4. White-Checkered Linen Duvet (exact match to sovrum-hoger-1.webp!)
  const checkeredDuvet = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#eceef0';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(150, 158, 168, 0.38)';
      ctx.lineWidth = 2;
      for (let i = 0; i < w; i += 28) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
      // Subtle soft cloth wrinkle shading
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, 'rgba(255,255,255,0.12)');
      g.addColorStop(0.5, 'rgba(0,0,0,0.06)');
      g.addColorStop(1, 'rgba(255,255,255,0.1)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    3,
    3
  );

  // 5. Soft Feathered Contact Shadow (baked AO decal under every piece of furniture -> zero FPS cost!)
  const softShadow = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w / 2, h / 2, w * 0.12, w / 2, h / 2, w * 0.5);
      grad.addColorStop(0, 'rgba(10, 15, 25, 0.42)');
      grad.addColorStop(0.55, 'rgba(10, 15, 25, 0.22)');
      grad.addColorStop(1, 'rgba(10, 15, 25, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
    1,
    1
  );

  // 6. Scandinavian Kitchen Wall Clock Face (matches kok-3.webp!)
  const clockFace = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 96, cy + Math.sin(a) * 96, i % 3 === 0 ? 5 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Clock hands (10:10)
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - 48, cy - 32);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 62, cy - 45);
      ctx.stroke();
    },
    1,
    1
  );

  // 7. Textured Scandinavian Woven Rug (matches vardagsrum-1.webp!)
  const rugWeave = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#d8dce0';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 6) {
        for (let x = 0; x < w; x += 12) {
          const v = ((x * 7 + y * 13) % 30) - 15;
          ctx.fillStyle = `rgb(${212 + v}, ${214 + v}, ${218 + v})`;
          ctx.fillRect(x, y, 10, 4);
        }
      }
      // Subtle geometric vintage faded border
      ctx.strokeStyle = 'rgba(130, 140, 152, 0.25)';
      ctx.lineWidth = 14;
      ctx.strokeRect(24, 24, w - 48, h - 48);
    },
    1,
    1
  );

  // Bathroom White Square Tiles WITH Warm Ochre-Beige Horizontal Accent Stripe (badrum-1.webp)
  const bathroomWallTile = createCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      const rows = 10;
      const cols = 10;
      const rh = h / rows;
      const cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const isStripe = r === 3;
        for (let c = 0; c < cols; c++) {
          if (isStripe) {
            ctx.fillStyle = (c + r) % 2 === 0 ? '#b78a4e' : '#a87d44';
          } else {
            ctx.fillStyle = (c + r) % 2 === 0 ? '#ffffff' : '#f4f6f8';
          }
          ctx.fillRect(c * cw + 3, r * rh + 3, cw - 6, rh - 6);
        }
      }
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * rh);
        ctx.lineTo(w, r * rh);
        ctx.stroke();
      }
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cw, 0);
        ctx.lineTo(c * cw, h);
        ctx.stroke();
      }
    },
    1.5,
    1
  );

  const bathroomFloorBeige = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#9c8669';
      ctx.fillRect(0, 0, w, h);
      const n = 8;
      const s = w / n;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const v = ((r * 7 + c * 13) % 14) - 7;
          ctx.fillStyle = `rgb(${182 + v}, ${156 + v}, ${118 + v})`;
          ctx.fillRect(c * s + 3, r * s + 3, s - 6, s - 6);
        }
      }
    },
    2.5,
    2.5
  );

  const entranceBlackTile = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#7b8088';
      ctx.fillRect(0, 0, w, h);
      const n = 4;
      const s = w / n;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const shade = 38 + ((r * 5 + c * 3) % 8);
          ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
          ctx.fillRect(c * s + 3, r * s + 3, s - 6, s - 6);
        }
      }
    },
    2,
    2
  );

  const saunaWood = createCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#c8965d';
      ctx.fillRect(0, 0, w, h);
      const planks = 8;
      const ph = h / planks;
      for (let i = 0; i < planks; i++) {
        const shade = 208 + ((i * 17) % 24);
        ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.77)}, ${Math.floor(shade * 0.51)})`;
        ctx.fillRect(0, i * ph + 3, w, ph - 6);
        for (let g = 0; g < 16; g++) {
          ctx.strokeStyle = `rgba(115, 70, 28, ${0.06 + (g % 3) * 0.03})`;
          ctx.lineWidth = 1.5;
          const gy = i * ph + 8 + (g / 16) * (ph - 16);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(w * 0.33, gy + Math.sin(g + i) * 5, w * 0.66, gy - Math.cos(g + i) * 5, w, gy);
          ctx.stroke();
        }
        ctx.fillStyle = '#6f4822';
        ctx.fillRect(0, i * ph, w, 4);
      }
    },
    2,
    2
  );

  const balconyWood = createCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#241b15';
      ctx.fillRect(0, 0, w, h);
      const tiles = 4;
      const ts = w / tiles;
      for (let r = 0; r < tiles; r++) {
        for (let c = 0; c < tiles; c++) {
          const horiz = (r + c) % 2 === 0;
          const slats = 6;
          for (let s = 0; s < slats; s++) {
            const shade = 78 + ((r * 13 + c * 7 + s * 11) % 26);
            ctx.fillStyle = `rgb(${shade + 12}, ${shade - 4}, ${shade - 16})`;
            if (horiz) {
              ctx.fillRect(c * ts + 4, r * ts + s * (ts / slats) + 3, ts - 8, ts / slats - 6);
            } else {
              ctx.fillRect(c * ts + s * (ts / slats) + 3, r * ts + 4, ts / slats - 6, ts - 8);
            }
          }
        }
      }
    },
    1.5,
    3
  );

  const balconyCorrugated = createCanvasTexture(
    512,
    256,
    (ctx, w, h) => {
      const ribs = 16;
      const rw = w / ribs;
      for (let i = 0; i < ribs; i++) {
        const g = ctx.createLinearGradient(i * rw, 0, (i + 1) * rw, 0);
        g.addColorStop(0, '#c8beae');
        g.addColorStop(0.35, '#ebe5d8');
        g.addColorStop(0.7, '#d9d0c0');
        g.addColorStop(1, '#c8beae');
        ctx.fillStyle = g;
        ctx.fillRect(i * rw, 0, rw, h);
      }
    },
    3,
    1
  );

  const marble = createCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#f9fafb';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        ctx.strokeStyle = `rgba(148, 163, 184, ${0.09 + (i % 4) * 0.05})`;
        ctx.lineWidth = 1.5 + (i % 3) * 1.8;
        ctx.beginPath();
        const startX = (i * 97) % w;
        ctx.moveTo(startX, 0);
        ctx.bezierCurveTo((startX + 240) % w, h * 0.32, (startX - 180 + w) % w, h * 0.68, (startX + 120) % w, h);
        ctx.stroke();
      }
    },
    2,
    1
  );

  const curtainPattern = createCanvasTexture(
    512,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#eef2f5';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 64) {
        const g = ctx.createLinearGradient(x, 0, x + 64, 0);
        g.addColorStop(0, 'rgba(100,116,139,0.18)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.12)');
        g.addColorStop(1, 'rgba(100,116,139,0.18)');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 64, h);
      }
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      for (let y = 32; y < h; y += 84) {
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.quadraticCurveTo(w * 0.5, y - 34, w - 20, y + 18);
        ctx.stroke();
      }
    },
    1,
    2
  );

  const plasterBump = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const imgData = ctx.createImageData(w, h);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = 118 + Math.floor(Math.random() * 20);
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
    },
    6,
    3,
    true
  );

  const fabricBump = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 4) {
          ctx.fillStyle = (x + y) % 8 === 0 ? '#9c9c9c' : '#686868';
          ctx.fillRect(x, y, 2, 2);
        }
      }
    },
    10,
    10,
    true
  );

  return {
    livingFloor: loadTex('./textures/living-floor.webp', 3.5, 2.5),
    livingFloorNormal: loadTex('./textures/living-floor-normal.webp', 3.5, 2.5, true),
    livingFloorRough: loadTex('./textures/living-floor-rough.webp', 3.5, 2.5, true),
    hallFloor: loadTex('./textures/kitchen-floor.webp', 2, 3),
    hallFloorNormal: loadTex('./textures/kitchen-floor-normal.webp', 2, 3, true),
    hallWallpaper: loadTex('./textures/hall-wallpaper.webp', 3, 1.5),
    kitchenFloor: loadTex('./textures/kitchen-floor.webp', 2.5, 2.5),
    kitchenFloorNormal: loadTex('./textures/kitchen-floor-normal.webp', 2.5, 2.5, true),
    kitchenFloorRough: loadTex('./textures/kitchen-floor-rough.webp', 2.5, 2.5, true),
    kitchenWallpaper: loadTex('./textures/kitchen-wallpaper.webp', 2, 1.5),
    kitchenWallpaperNormal: loadTex('./textures/kitchen-wallpaper-normal.webp', 2, 1.5, true),
    bedroomFloor: loadTex('./textures/bedroom-floor.webp', 2.5, 2.5),
    bedroomFloorNormal: loadTex('./textures/bedroom-floor-normal.webp', 2.5, 2.5, true),
    bedroomFloorRough: loadTex('./textures/bedroom-floor-rough.webp', 2.5, 2.5, true),
    paintingLeft: loadTex('./textures/painting-left.webp'),
    paintingRight: loadTex('./textures/painting-right.webp'),
    waveWall: loadTex('./textures/wave-wall.webp'),
    waveWallNormal: loadTex('./textures/wave-wall-normal.webp', 1, 1, true),
    knotMural: loadTex('./textures/knot-mural.webp'),
    kitchenLetterboard: loadTex('./textures/kitchen-letterboard.webp'),
    brickExterior: loadTex('./textures/brick-exterior.webp', 6, 3),
    brickExteriorNormal: loadTex('./textures/brick-exterior-normal.webp', 6, 3, true),
    viewWest: loadTex('./textures/view-west.webp'),
    viewEast: loadTex('./textures/view-east.webp'),
    viewNorth: loadTex('./textures/view-north.webp'),
    stairwellOchre: loadTex('./textures/stairwell-ochre.webp', 3, 2),
    stairwellRed: loadTex('./textures/stairwell-red.webp', 2, 2),
    bathroomWallTile,
    bathroomFloorBeige,
    entranceBlackTile,
    saunaWood,
    balconyWood,
    balconyCorrugated,
    marble,
    curtainPattern,
    plasterBump,
    fabricBump,
    wallPlasterAO,
    sofaMelange,
    quiltedBedspread,
    checkeredDuvet,
    softShadow,
    clockFace,
    rugWeave,
  };
}
