import * as THREE from 'three';

const loader = new THREE.TextureLoader();

function loadTex(url: string, repeatX = 1, repeatY = 1): THREE.Texture {
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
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
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

export interface ApartmentTextures {
  livingFloor: THREE.Texture;
  hallFloor: THREE.Texture;
  kitchenFloor: THREE.Texture;
  kitchenWallpaper: THREE.Texture;
  bedroomFloor: THREE.Texture;
  paintingLeft: THREE.Texture;
  paintingRight: THREE.Texture;
  waveWall: THREE.Texture;
  knotMural: THREE.Texture;
  kitchenLetterboard: THREE.Texture;
  brickExterior: THREE.Texture;
  bathroomWallTile: THREE.Texture;
  saunaWood: THREE.Texture;
  balconyWood: THREE.Texture;
  marble: THREE.Texture;
  curtainPattern: THREE.Texture;
}

export function createApartmentTextures(): ApartmentTextures {
  const bathroomWallTile = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#f6f8fa';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#dde3ea';
      ctx.lineWidth = 3;
      const rows = 4;
      const cols = 2;
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, (r * h) / rows);
        ctx.lineTo(w, (r * h) / rows);
        ctx.stroke();
      }
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        ctx.moveTo((c * w) / cols, 0);
        ctx.lineTo((c * w) / cols, h);
        ctx.stroke();
      }
    },
    4,
    3
  );

  const saunaWood = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#d4a36a';
      ctx.fillRect(0, 0, w, h);
      const planks = 6;
      const ph = h / planks;
      for (let i = 0; i < planks; i++) {
        const shade = 200 + ((i * 13) % 24);
        ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.76)}, ${Math.floor(shade * 0.49)})`;
        ctx.fillRect(0, i * ph + 1, w, ph - 2);
        // Subtle grain lines
        ctx.strokeStyle = 'rgba(110, 68, 28, 0.14)';
        ctx.lineWidth = 1;
        for (let g = 0; g < 5; g++) {
          ctx.beginPath();
          ctx.moveTo(0, i * ph + 4 + g * (ph / 5));
          ctx.bezierCurveTo(w * 0.3, i * ph + 2 + g * 5, w * 0.7, i * ph + 7 + g * 5, w, i * ph + 4 + g * (ph / 5));
          ctx.stroke();
        }
        ctx.fillStyle = '#7c5329';
        ctx.fillRect(0, i * ph, w, 2);
      }
    },
    2,
    2
  );

  const balconyWood = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#6c533c';
      ctx.fillRect(0, 0, w, h);
      const slats = 8;
      const sw = w / slats;
      for (let i = 0; i < slats; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#937150' : '#896848';
        ctx.fillRect(i * sw + 2, 0, sw - 4, h);
      }
    },
    2,
    4
  );

  const marble = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#f8f9fb';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(155, 165, 178, 0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo((i * 37) % w, 0);
        ctx.bezierCurveTo(w * 0.3, h * 0.35, w * 0.7, h * 0.65, ((i * 53) + 60) % w, h);
        ctx.stroke();
      }
    },
    2,
    1
  );

  const curtainPattern = createCanvasTexture(
    128,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#e7ecf0';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#9aa7b4';
      ctx.lineWidth = 1.5;
      for (let y = 16; y < h; y += 36) {
        ctx.beginPath();
        ctx.moveTo(10, y);
        ctx.quadraticCurveTo(w * 0.5, y - 14, w - 10, y + 6);
        ctx.stroke();
      }
    },
    1,
    2
  );

  return {
    livingFloor: loadTex('./textures/living-floor.webp', 3.5, 2.5),
    hallFloor: loadTex('./textures/living-floor.webp', 2, 3),
    kitchenFloor: loadTex('./textures/kitchen-floor.webp', 2.5, 2.5),
    kitchenWallpaper: loadTex('./textures/kitchen-wallpaper.webp', 2, 1.5),
    bedroomFloor: loadTex('./textures/bedroom-floor.webp', 2.5, 2.5),
    paintingLeft: loadTex('./textures/painting-left.webp'),
    paintingRight: loadTex('./textures/painting-right.webp'),
    waveWall: loadTex('./textures/wave-wall.webp'),
    knotMural: loadTex('./textures/knot-mural.webp'),
    kitchenLetterboard: loadTex('./textures/kitchen-letterboard.webp'),
    brickExterior: loadTex('./textures/brick-exterior.webp', 6, 3),
    bathroomWallTile,
    saunaWood,
    balconyWood,
    marble,
    curtainPattern,
  };
}
