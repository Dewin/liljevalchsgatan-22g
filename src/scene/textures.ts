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
  bathroomWallNormal: THREE.Texture;
  bathroomFloorBeige: THREE.Texture;
  bathroomFloorNormal: THREE.Texture;
  balconyDeck: THREE.Texture;
  balconyDeckNormal: THREE.Texture;
  livingRug: THREE.Texture;
  stairwellOchre: THREE.Texture;
  stairwellBurgundy: THREE.Texture;
  entranceBlackTile: THREE.Texture;
  balconyCorrugated: THREE.Texture;
  softShadow: THREE.Texture;
  clockFace: THREE.Texture;
  curtainLeaf: THREE.Texture;
  quiltedBedspread: THREE.Texture;
  checkeredBedspread: THREE.Texture;
  coffeeTableWood: THREE.Texture;
  coffeeTableMarbleTop: THREE.Texture;
  sofaGreyFabric: THREE.Texture;
  carraraMarble: THREE.Texture;
  ovenFrontReal: THREE.Texture;
  tuftedHeadboard: THREE.Texture;
  fluffyPinkPillow: THREE.Texture;
  knittedThrow: THREE.Texture;
  swedishInteriorDoor: THREE.Texture;
  cooktopTop: THREE.Texture;
  kitchenSinkTop: THREE.Texture;
  saunaSlats: THREE.Texture;
  wickerGrey: THREE.Texture;
  polkaPillow: THREE.Texture;
  monitorScreen: THREE.Texture;
  tvScreenTex: THREE.Texture;
  bathVanityTop: THREE.Texture;
  bathVanityFront: THREE.Texture;
  floorDrain: THREE.Texture;
  doormatTex: THREE.Texture;
  tvLondonReal: THREE.Texture;
  monitorLeftReal: THREE.Texture;
  whiteWallpaper: THREE.Texture;
  whiteWallpaperNormal: THREE.Texture;
  botanicalLeaf: THREE.Texture;
}

export function createApartmentTextures(): ApartmentTextures {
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

  // White-grey Carrara marble tiled oval coffee tabletop with crisp dark grout grid (matches user photo!)
  const coffeeTableMarbleTop = createCanvasTexture(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e8e9ec';
    ctx.fillRect(0, 0, w, h);
    // Subtle soft grey marble clouds
    for (let i = 0; i < 45; i++) {
      const mx = (i * 173) % w;
      const my = (i * 97) % h;
      const r = 45 + (i % 5) * 28;
      const g = ctx.createRadialGradient(mx, my, 4, mx, my, r);
      g.addColorStop(0, 'rgba(130,136,144,0.16)');
      g.addColorStop(1, 'rgba(130,136,144,0)');
      ctx.fillStyle = g;
      ctx.fillRect(mx - r, my - r, r * 2, r * 2);
    }
    // Delicate diagonal marble veins
    ctx.strokeStyle = 'rgba(110,116,124,0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      const sx = (i * 131) % w;
      ctx.moveTo(sx, 0);
      ctx.quadraticCurveTo(sx + 80, h * 0.5, sx - 60, h);
      ctx.stroke();
    }
    // Crisp dark grout grid (5 columns x 2 rows) matching the real coffee table!
    ctx.strokeStyle = '#4b5058';
    ctx.lineWidth = 4;
    for (let c = 1; c < 5; c++) {
      const x = (w / 5) * c;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
  });

  // Dark charcoal sofa throw pillows with crisp white micro-dot pattern (vardagsrum-1.webp!)
  const polkaPillow = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#2c3138';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d8dde4';
      const step = 16;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const ox = (y / step) % 2 === 0 ? 0 : step / 2;
          ctx.beginPath();
          ctx.arc(x + ox + 4, y + 4, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    2,
    2
  );

  // Subtle modern dark desktop monitor screen
  const monitorScreen = createCanvasTexture(512, 288, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0f172a');
    g.addColorStop(0.5, '#1e293b');
    g.addColorStop(1, '#0b1120');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Subtle dark-mode window + taskbar
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.fillRect(42, 28, 428, 222);
    ctx.fillStyle = '#334155';
    ctx.fillRect(42, 28, 428, 18);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    for (let i = 0; i < 9; i++) {
      ctx.fillRect(62, 62 + i * 18, 90 + ((i * 57) % 210), 7);
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.fillRect(0, h - 18, w, 18);
  });

  // Subtle OLED TV glass reflection
  const tvScreenTex = createCanvasTexture(512, 288, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#141820');
    g.addColorStop(0.45, '#090b10');
    g.addColorStop(0.55, '#12161e');
    g.addColorStop(1, '#06080c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Faint diagonal window reflection across glass
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.beginPath();
    ctx.moveTo(80, 0);
    ctx.lineTo(220, 0);
    ctx.lineTo(130, h);
    ctx.lineTo(-10, h);
    ctx.closePath();
    ctx.fill();
  });

  // Bathroom porcelain sink basin top-down (badrum-1.webp)
  const bathVanityTop = createCanvasTexture(512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d8dee6';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    // Recessed rectangular basin
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.55, 20, w * 0.5, h * 0.55, 210);
    bg.addColorStop(0, '#dde3ea');
    bg.addColorStop(0.7, '#eef2f6');
    bg.addColorStop(1, '#d2d8e0');
    ctx.fillStyle = bg;
    ctx.fillRect(46, 72, w - 92, h - 108);
    ctx.strokeStyle = '#b8c0cc';
    ctx.lineWidth = 4;
    ctx.strokeRect(46, 72, w - 92, h - 108);
    // Chrome drain
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 4;
    ctx.stroke();
  });

  // Bathroom two-drawer white vanity front with recessed chrome handles (badrum-1.webp)
  const bathVanityFront = createCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f6f8fa';
    ctx.fillRect(0, 0, w, h);
    // Drawer seam in middle
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, h / 2 - 3, w, 6);
    ctx.strokeStyle = '#dbe1e8';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    // Recessed brushed silver handles
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(w * 0.36, h * 0.08, w * 0.28, 16);
    ctx.fillRect(w * 0.36, h * 0.56, w * 0.28, 16);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(w * 0.36, h * 0.08, w * 0.28, 5);
    ctx.fillRect(w * 0.36, h * 0.56, w * 0.28, 5);
  });

  // Stainless steel bathroom floor drain (badrum-1.webp)
  const floorDrain = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    for (let y = 58; y < 200; y += 22) {
      ctx.fillRect(46, y, 164, 10);
    }
  });

  // Dark charcoal ribbed coir entrance doormat
  const doormatTex = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#25282e';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        ctx.fillStyle = y % 16 === 0 ? '#32363e' : '#1b1e23';
        ctx.fillRect(0, y, w, 4);
      }
      ctx.strokeStyle = '#14161a';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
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

    bathroomWallTile: loadTex('./textures/bathroom-wall-tile.webp', 1.2, 1),
    bathroomWallNormal: loadTex('./textures/bathroom-wall-normal.webp', 1.2, 1, true),
    bathroomFloorBeige: loadTex('./textures/bathroom-floor-tile.webp', 2, 2),
    bathroomFloorNormal: loadTex('./textures/bathroom-floor-normal.webp', 2, 2, true),
    balconyDeck: loadTex('./textures/balcony-deck.webp', 1.5, 3),
    balconyDeckNormal: loadTex('./textures/balcony-deck-normal.webp', 1.5, 3, true),
    livingRug: loadTex('./textures/living-rug.webp', 1, 1),
    stairwellOchre: loadTex('./textures/stairwell-ochre-plaster.webp', 2.5, 2.5),
    stairwellBurgundy: loadTex('./textures/stairwell-burgundy-plaster.webp', 2.5, 2.5),
    entranceBlackTile,
    balconyCorrugated,
    softShadow,
    clockFace,
    curtainLeaf: loadTex('./textures/curtain-leaf.webp', 1.5, 3),
    quiltedBedspread: loadTex('./textures/quilted-bedspread.webp', 2, 2),
    checkeredBedspread: loadTex('./textures/checkered-bedspread.webp', 2.5, 2),
    coffeeTableWood,
    coffeeTableMarbleTop,
    sofaGreyFabric: loadTex('./textures/sofa-grey-fabric.webp', 4, 4),
    carraraMarble: loadTex('./textures/carrara-marble.webp', 2, 1),
    ovenFrontReal: loadTex('./textures/oven-front-real.webp', 1, 1),
    tuftedHeadboard: loadTex('./textures/tufted-headboard.webp', 1, 1),
    fluffyPinkPillow: loadTex('./textures/fluffy-pink-pillow.webp', 1, 1),
    knittedThrow: loadTex('./textures/knitted-throw.webp', 2, 2),
    swedishInteriorDoor: loadTex('./textures/swedish-interior-door.webp', 1, 1),
    cooktopTop: loadTex('./textures/cooktop-top.webp', 1, 1),
    kitchenSinkTop: loadTex('./textures/kitchen-sink-top.webp', 1, 1),
    saunaSlats: loadTex('./textures/sauna-slats.webp', 1, 1),
    wickerGrey: loadTex('./textures/wicker-grey.webp', 2, 2),
    polkaPillow,
    monitorScreen,
    tvScreenTex,
    bathVanityTop,
    bathVanityFront,
    floorDrain,
    doormatTex,
    tvLondonReal: loadTex('./textures/tv-london-real.webp', 1, 1),
    monitorLeftReal: loadTex('./textures/monitor-left-real.webp', 1, 1),
    whiteWallpaper: loadTex('./textures/white-wallpaper.webp', 3, 2),
    whiteWallpaperNormal: loadTex('./textures/white-wallpaper-normal.webp', 3, 2, true),
    botanicalLeaf: loadTex('./textures/botanical-leaf.webp', 1, 1),
  };
}
