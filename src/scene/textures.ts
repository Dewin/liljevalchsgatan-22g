import * as THREE from 'three';

const loader = new THREE.TextureLoader();

function loadTex(url: string, repeatX = 1, repeatY = 1, isLinear = false): THREE.Texture {
  const tex = loader.load(url);
  tex.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

export interface PbrSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

function loadPbr(id: string, repeatX = 1, repeatY = 1): PbrSet {
  return {
    map: loadTex(`./textures/pbr/${id}_diff.webp`, repeatX, repeatY, false),
    normalMap: loadTex(`./textures/pbr/${id}_nor.webp`, repeatX, repeatY, true),
    roughnessMap: loadTex(`./textures/pbr/${id}_rough.webp`, repeatX, repeatY, true),
  };
}

function createCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = repeatX === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = repeatY === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

export interface ApartmentTextures {
  // Real Poly Haven Photoscanned PBR Material Sets (zero MS-Paint canvas fills!)
  pbrPlaster: PbrSet;
  pbrMarble: PbrSet;
  pbrLinen: PbrSet;
  pbrOak: PbrSet;
  pbrWoodPlanks: PbrSet;
  pbrTerrazzo: PbrSet;
  pbrGrass: PbrSet;
  pbrRoofTiles: PbrSet;

  // High-res room photo & AI PBR maps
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
  viewNorth: THREE.Texture;

  // Specific architectural accent patterns (exact match to Google Photos)
  bathroomWallTile: THREE.Texture;
  bathroomFloorBeige: THREE.Texture;
  entranceBlackTile: THREE.Texture;
  balconyCorrugated: THREE.Texture;
  softShadow: THREE.Texture;
  clockFace: THREE.Texture;
  curtainLeaf: THREE.Texture;
  quiltedBedspread: THREE.Texture;
  checkeredBedspread: THREE.Texture;
  coffeeTableWood: THREE.Texture;
}

export function createApartmentTextures(): ApartmentTextures {
  // Real Bathroom White Square Tiles WITH Warm Ochre-Beige Horizontal Accent Stripe (badrum-1.webp)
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
          ctx.fillStyle = isStripe
            ? (c + r) % 2 === 0 ? '#b78a4e' : '#a87d44'
            : (c + r) % 2 === 0 ? '#ffffff' : '#f4f6f8';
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

  const softShadow = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w / 2, h / 2, w * 0.12, w / 2, h / 2, w * 0.5);
    grad.addColorStop(0, 'rgba(10, 15, 25, 0.42)');
    grad.addColorStop(0.55, 'rgba(10, 15, 25, 0.2)');
    grad.addColorStop(1, 'rgba(10, 15, 25, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });

  const clockFace = createCanvasTexture(256, 256, (ctx, w, h) => {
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
  });

  // Quilted grey geometric triangle/diamond bedspread (matches sovrum-vanster-1.webp)
  const quiltedBedspread = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#969fa9';
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          // Subtle shaded triangles for 3D quilted puffiness
          ctx.fillStyle = 'rgba(255,255,255,0.09)';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + step, y);
          ctx.lineTo(x + step / 2, y + step / 2);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = 'rgba(15,23,42,0.10)';
          ctx.beginPath();
          ctx.moveTo(x, y + step);
          ctx.lineTo(x + step, y + step);
          ctx.lineTo(x + step / 2, y + step / 2);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(51,65,85,0.34)';
      ctx.lineWidth = 2;
      for (let i = -h; i < w + h; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + h, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },
    3,
    3
  );

  // White cotton duvet with delicate light-grey grid lines (matches sovrum-hoger-2.webp)
  const checkeredBedspread = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#f2f3f5';
      ctx.fillRect(0, 0, w, h);
      const step = 32;
      ctx.strokeStyle = '#c8cdd4';
      ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },
    4,
    3
  );

  // Weathered light grey-washed wood planks for living room coffee table (matches vardagsrum-1.webp)
  const coffeeTableWood = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#c9c6c1';
      ctx.fillRect(0, 0, w, h);
      const planks = 6;
      const ph = h / planks;
      for (let p = 0; p < planks; p++) {
        const shade = 192 + ((p * 11) % 16) - 8;
        ctx.fillStyle = `rgb(${shade}, ${shade - 2}, ${shade - 5})`;
        ctx.fillRect(0, p * ph + 1, w, ph - 2);
        // Subtle grain streaks
        for (let g = 0; g < 18; g++) {
          ctx.strokeStyle = g % 2 === 0 ? 'rgba(90,85,80,0.12)' : 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 1.5;
          const gy = p * ph + 4 + ((g * 19) % (ph - 8));
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy + ((g % 3) - 1) * 2);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(70,68,65,0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, p * ph);
        ctx.lineTo(w, p * ph);
        ctx.stroke();
      }
    },
    1,
    1
  );

  return {
    pbrPlaster: loadPbr('grey_plaster', 3, 2),
    pbrMarble: loadPbr('marble_01', 2, 1),
    pbrLinen: loadPbr('rough_linen', 4, 4),
    pbrOak: loadPbr('oak_veneer_01', 2, 2),
    pbrWoodPlanks: loadPbr('wood_planks', 2, 3),
    pbrTerrazzo: loadPbr('terrazzo_tiles', 2, 2),
    pbrGrass: loadPbr('grass_ground', 22, 22),
    pbrRoofTiles: loadPbr('clay_roof_tiles', 6, 2),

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
    viewNorth: loadTex('./textures/view-north.webp'),

    bathroomWallTile,
    bathroomFloorBeige,
    entranceBlackTile,
    balconyCorrugated,
    softShadow,
    clockFace,
    curtainLeaf: loadTex('./textures/curtain-leaf.webp', 1.5, 3),
    quiltedBedspread,
    checkeredBedspread,
    coffeeTableWood,
  };
}
