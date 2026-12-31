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
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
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
  bathroomWallTile: THREE.Texture;
  saunaWood: THREE.Texture;
  balconyWood: THREE.Texture;
  marble: THREE.Texture;
  curtainPattern: THREE.Texture;
  plasterBump: THREE.Texture;
  fabricBump: THREE.Texture;
}

export function createApartmentTextures(): ApartmentTextures {
  // High-res 1024x1024 Bathroom Glossy White Subway/Large Tile
  const bathroomWallTile = createCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      const rows = 4;
      const cols = 2;
      const rh = h / rows;
      const cw = w / cols;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const grad = ctx.createLinearGradient(c * cw, r * rh, (c + 1) * cw, (r + 1) * rh);
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(1, '#f1f5f9');
          ctx.fillStyle = grad;
          ctx.fillRect(c * cw + 4, r * rh + 4, cw - 8, rh - 8);
        }
      }
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 6;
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
    3.5,
    2.5
  );

  // High-res 1024x1024 Aspen Sauna Wood Paneling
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
        // Fine wood grain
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

  // High-res 1024x1024 Balcony Wood Decking
  const balconyWood = createCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#3f3023';
      ctx.fillRect(0, 0, w, h);
      const slats = 8;
      const sw = w / slats;
      for (let i = 0; i < slats; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#967251' : '#8a6747';
        ctx.fillRect(i * sw + 5, 0, sw - 10, h);
        ctx.strokeStyle = 'rgba(55, 36, 18, 0.14)';
        ctx.lineWidth = 2;
        for (let g = 0; g < 8; g++) {
          const gx = i * sw + 12 + g * ((sw - 24) / 8);
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx + Math.sin(g) * 3, h);
          ctx.stroke();
        }
      }
    },
    2,
    3.5
  );

  // High-res 1024x1024 Carrara Marble (countertops, splashback, coffee table)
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
        ctx.bezierCurveTo(
          (startX + 240) % w,
          h * 0.32,
          (startX - 180 + w) % w,
          h * 0.68,
          (startX + 120) % w,
          h
        );
        ctx.stroke();
      }
    },
    2,
    1
  );

  // High-res 512x1024 Scandinavian Leaf/Branch Patterned Curtains
  const curtainPattern = createCanvasTexture(
    512,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#eef2f5';
      ctx.fillRect(0, 0, w, h);
      // Soft vertical curtain fold shading
      for (let x = 0; x < w; x += 64) {
        const g = ctx.createLinearGradient(x, 0, x + 64, 0);
        g.addColorStop(0, 'rgba(100,116,139,0.16)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.12)');
        g.addColorStop(1, 'rgba(100,116,139,0.16)');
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

  // Fine wall plaster bump map (adds tactile realism to painted walls!)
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

  // Woven linen/sofa fabric bump map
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
    hallFloor: loadTex('./textures/living-floor.webp', 2, 3),
    hallFloorNormal: loadTex('./textures/living-floor-normal.webp', 2, 3, true),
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
    bathroomWallTile,
    saunaWood,
    balconyWood,
    marble,
    curtainPattern,
    plasterBump,
    fabricBump,
  };
}
