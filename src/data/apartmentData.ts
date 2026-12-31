import { PhotoViewpoint, RoomDefinition } from '../types';

export const APARTMENT_WIDTH = 10.05;
export const APARTMENT_DEPTH = 6.45;
export const CEILING_HEIGHT = 2.68; // 1950-tals takhöjd
export const WORLD_SCALE_XZ = 1.14; // +14% rymd
export const FLOOR_LEVEL_HEIGHT = 6.4; // Våning 3 (översta våningen!) = 2 våningar (2 × 3.2m) ovan mark

export const ROOMS: RoomDefinition[] = [
  {
    id: 'hall',
    name: 'Hall',
    minX: 5.05,
    maxX: 6.9,
    minZ: 1.9,
    maxZ: 6.45,
    spawn: [5.68, 5.4],
    color: '#cbd5e1',
  },
  {
    id: 'trapphus',
    name: 'Trapphus 22G',
    minX: 4.3,
    maxX: 7.4,
    minZ: 6.45,
    maxZ: 10.8,
    spawn: [5.68, 7.15],
    color: '#d6d3d1',
  },
  {
    id: 'vardagsrum',
    name: 'Vardagsrum',
    minX: 0,
    maxX: 5.2,
    minZ: 0,
    maxZ: 3.75,
    spawn: [3.6, 2.75],
    color: '#e2e8f0',
  },
  {
    id: 'balkong',
    name: 'Balkong (Vån 3)',
    minX: -1.35,
    maxX: 0,
    minZ: 0.85,
    maxZ: 3.45,
    spawn: [-0.65, 2.2],
    color: '#bbf7d0',
  },
  {
    id: 'kok',
    name: 'Kök',
    minX: 6.9,
    maxX: 10.05,
    minZ: 0,
    maxZ: 3.35,
    spawn: [8.45, 2.15],
    color: '#94a3b8',
  },
  {
    id: 'badrum',
    name: 'Badrum',
    minX: 5.2,
    maxX: 6.9,
    minZ: 0,
    maxZ: 1.9,
    spawn: [6.05, 1.3],
    color: '#bae6fd',
  },
  {
    id: 'sovrum-vanster',
    name: 'Sovrum (vänster)',
    minX: 0,
    maxX: 4.0,
    minZ: 3.75,
    maxZ: 6.45,
    spawn: [3.2, 4.9],
    color: '#e0e7ff',
  },
  {
    id: 'bastu',
    name: 'Infraröd bastu',
    minX: 4.0,
    maxX: 5.08,
    minZ: 5.2,
    maxZ: 6.45,
    spawn: [4.54, 5.7],
    color: '#fed7aa',
  },
  {
    id: 'sovrum-hoger',
    name: 'Sovrum (höger)',
    minX: 6.85,
    maxX: 10.05,
    minZ: 3.35,
    maxZ: 6.45,
    spawn: [7.65, 4.9],
    color: '#f1f5f9',
  },
];

export const PHOTO_VIEWPOINTS: PhotoViewpoint[] = [
  {
    id: 'vp-vardagsrum-1',
    room: 'Vardagsrum',
    title: 'Vardagsrum — överblick',
    description: 'Soffan, tavlorna, skrivbordet vid fönstret och utgången till balkongen.',
    photoUrl: './photos/vardagsrum-1.webp',
    position: [4.55, 1.3, 3.1],
    lookAt: [1.5, 1.2, 1.4],
  },
  {
    id: 'vp-vardagsrum-2',
    room: 'Vardagsrum',
    title: 'Vardagsrum — mot balkongen',
    description: 'TV-bänken med blå LED-belysning, soffbordet och ljusinsläppet från balkongen.',
    photoUrl: './photos/vardagsrum-2.webp',
    position: [4.1, 1.3, 2.25],
    lookAt: [0.3, 1.2, 2.0],
  },
  {
    id: 'vp-kok-1',
    room: 'Kök',
    title: 'Kök — bänk, ugn & fönster',
    description: 'Vita köksluckor, marmorbänk, inbyggd ugn/mikro och mörkgrått klinkergolv.',
    photoUrl: './photos/kok-1.webp',
    position: [7.55, 1.3, 2.2],
    lookAt: [9.2, 1.25, 0.9],
  },
  {
    id: 'vp-kok-2',
    room: 'Kök',
    title: 'Kök — spis, fläkt & skylt',
    description: 'Svart vinklad fläkt, spishäll och välkomstskylten för Liljevalchsgatan 22G.',
    photoUrl: './photos/kok-2.webp',
    position: [8.45, 1.3, 1.65],
    lookAt: [7.15, 1.25, 0.85],
  },
  {
    id: 'vp-kok-3',
    room: 'Kök',
    title: 'Kök — matplatsen',
    description: 'Matbordet vid fönstret med ljusgrå strukturtapet och taklampan.',
    photoUrl: './photos/kok-3.webp',
    position: [8.1, 1.3, 1.15],
    lookAt: [9.5, 1.15, 2.35],
  },
  {
    id: 'vp-sovrum-v-1',
    room: 'Sovrum (vänster)',
    title: 'Sovrum (vänster) — 3D-vägg & säng',
    description: 'Den vågiga 3D-fondväggen, grå sänggavel och IKEA PS-lampan i taket.',
    photoUrl: './photos/sovrum-vanster-1.webp',
    position: [3.45, 1.3, 5.2],
    lookAt: [0.5, 1.15, 5.0],
  },
  {
    id: 'vp-sovrum-h-1',
    room: 'Sovrum (höger)',
    title: 'Sovrum (höger) — 3D-knut & fönster',
    description: 'Sängen vid fönstret och den stora 3D-fondväggen till höger.',
    photoUrl: './photos/sovrum-hoger-1.webp',
    position: [7.45, 1.3, 4.35],
    lookAt: [9.5, 1.15, 5.6],
  },
  {
    id: 'vp-sovrum-h-2',
    room: 'Sovrum (höger)',
    title: 'Sovrum (höger) — spegelgarderob',
    description: 'Skjutdörrsgarderoben med spegelglas och öppningen ut mot hallen.',
    photoUrl: './photos/sovrum-hoger-2.webp',
    position: [8.85, 1.3, 4.75],
    lookAt: [7.1, 1.25, 4.7],
  },
  {
    id: 'vp-utomhus',
    room: 'Balkong (Vån 3)',
    title: 'Huset utifrån — Liljevalchsgatan 22G',
    description: 'Brf Källunden (1957) i Mariekäll, Södertälje — översta våningen (vån 3).',
    photoUrl: './photos/utomhus-1.webp',
    position: [-0.8, 1.3, 1.35],
    lookAt: [-2.5, 1.15, 1.35],
  },
];

export function getRoomAt(localX: number, localZ: number, playerFootY = 0): RoomDefinition {
  if (localZ > 6.45 && localX >= 4.2 && localX <= 7.5) {
    const floorNum = playerFootY > -1.2 ? 3 : playerFootY > -4.4 ? 2 : 1;
    return {
      id: 'trapphus',
      name: `Trapphus 22G (Vån ${floorNum})`,
      minX: 4.3,
      maxX: 7.4,
      minZ: 6.45,
      maxZ: 10.8,
      spawn: [5.68, 7.15],
      color: '#d6d3d1',
    };
  }
  for (const r of ROOMS) {
    if (localX >= r.minX && localX <= r.maxX && localZ >= r.minZ && localZ <= r.maxZ) {
      return r;
    }
  }
  return ROOMS[0];
}
