export interface TourHotspot {
  label: string;
  targetNodeId: string;
  /** Position in % on the photo (0..100) */
  x: number;
  y: number;
  icon?: 'walk' | 'look' | 'door';
}

export interface TourNode {
  id: string;
  room: string;
  title: string;
  subtitle: string;
  photoUrl: string;
  /** Position on floorplan (local apartment meters) for live minimap sync */
  mapX: number;
  mapZ: number;
  yaw: number;
  hotspots: TourHotspot[];
}

export const TOUR_NODES: TourNode[] = [
  {
    id: 'trapphus-upp',
    room: 'Trapphus 22G (Vån 3)',
    title: 'Trapphuset — Våning 3',
    subtitle: 'Den vinröda stänkmålade väggen och er ytterdörr till höger',
    photoUrl: './photos/trapphus-2.webp',
    mapX: 6.4,
    mapZ: 8.6,
    yaw: 1.5,
    hotspots: [
      { label: 'Kliv in i hallen (22G)', targetNodeId: 'hall-entre', x: 46, y: 58, icon: 'door' },
      { label: 'Titta ner mot trapphusfönstret', targetNodeId: 'trapphus-fonster', x: 82, y: 74, icon: 'walk' },
    ],
  },
  {
    id: 'trapphus-fonster',
    room: 'Trapphus 22G',
    title: 'Trapphus — halvplan & sopnedkast',
    subtitle: 'Ockragula väggar, fönster och det klassiska sopnedkastet',
    photoUrl: './photos/trapphus-1.webp',
    mapX: 8.5,
    mapZ: 8.1,
    yaw: -1.5,
    hotspots: [
      { label: 'Gå upp till våning 3 (22G)', targetNodeId: 'trapphus-upp', x: 64, y: 80, icon: 'walk' },
    ],
  },
  {
    id: 'hall-entre',
    room: 'Hall',
    title: 'Hallen — entré & hatthylla',
    subtitle: 'Svart klinker, bladtapet, svart hatthylla och ingång mot bastun',
    photoUrl: './photos/hall-1.webp',
    mapX: 5.65,
    mapZ: 6.0,
    yaw: 0.3,
    hotspots: [
      { label: 'Gå längre in i hallen', targetNodeId: 'hall-inre', x: 78, y: 65, icon: 'walk' },
      { label: 'Titta in i IR-bastun', targetNodeId: 'bastu', x: 62, y: 45, icon: 'door' },
      { label: 'Gå ut i trapphuset', targetNodeId: 'trapphus-upp', x: 25, y: 84, icon: 'door' },
    ],
  },
  {
    id: 'hall-inre',
    room: 'Hall',
    title: 'Hallen — LED-taklist & spegelgarderob',
    subtitle: 'Varm LED-list runt taket, spegelskjutdörrar och mörkt skiffergolv',
    photoUrl: './photos/hall-2.webp',
    mapX: 5.7,
    mapZ: 4.5,
    yaw: 0,
    hotspots: [
      { label: 'In i Badrummet', targetNodeId: 'badrum', x: 43, y: 55, icon: 'door' },
      { label: 'In i Vardagsrummet', targetNodeId: 'vardagsrum-1', x: 24, y: 58, icon: 'walk' },
      { label: 'In i Köket', targetNodeId: 'kok-1', x: 63, y: 54, icon: 'walk' },
      { label: 'In i Sovrum (höger)', targetNodeId: 'sovrum-hoger-1', x: 78, y: 62, icon: 'door' },
      { label: 'In i Sovrum (vänster)', targetNodeId: 'sovrum-vanster', x: 18, y: 78, icon: 'door' },
      { label: 'Till IR-bastun & entrén', targetNodeId: 'hall-entre', x: 48, y: 88, icon: 'walk' },
    ],
  },
  {
    id: 'bastu',
    room: 'Infraröd bastu',
    title: 'Infraröd bastu (1×1 m)',
    subtitle: 'Hemmabyggd IR-bastu med glasdörr, spotlights och träribbor',
    photoUrl: './photos/bastu-1.webp',
    mapX: 4.55,
    mapZ: 5.1,
    yaw: Math.PI,
    hotspots: [
      { label: 'Tillbaka till hallen', targetNodeId: 'hall-inre', x: 76, y: 82, icon: 'walk' },
      { label: 'In i Sovrum (vänster)', targetNodeId: 'sovrum-vanster', x: 24, y: 76, icon: 'door' },
    ],
  },
  {
    id: 'badrum',
    room: 'Badrum',
    title: 'Badrummet',
    subtitle: 'Välvd glasdusch, vitt kakel med ockrabård, beiget klinker & belyst spegel',
    photoUrl: './photos/badrum-1.webp',
    mapX: 6.05,
    mapZ: 1.5,
    yaw: 0,
    hotspots: [
      { label: 'Tillbaka ut i hallen', targetNodeId: 'hall-inre', x: 50, y: 88, icon: 'door' },
    ],
  },
  {
    id: 'vardagsrum-1',
    room: 'Vardagsrum',
    title: 'Vardagsrummet — överblick',
    subtitle: 'Stora grå U-soffan, tavlorna, skrivbordet vid fönstret och balkongdörren',
    photoUrl: './photos/vardagsrum-1.webp',
    mapX: 4.4,
    mapZ: 3.1,
    yaw: 1.0,
    hotspots: [
      { label: 'Närmare soffan & TV-bänken', targetNodeId: 'vardagsrum-2', x: 34, y: 66, icon: 'walk' },
      { label: 'Gå ut på balkongen (Vån 3)', targetNodeId: 'balkong-1', x: 18, y: 52, icon: 'door' },
      { label: 'Tillbaka till hallen', targetNodeId: 'hall-inre', x: 84, y: 84, icon: 'walk' },
    ],
  },
  {
    id: 'vardagsrum-2',
    room: 'Vardagsrum',
    title: 'Vardagsrummet — mot balkongen & TV-bänken',
    subtitle: 'Blå LED-belysning i TV-bänken, marmorbord och eftermiddagsljus',
    photoUrl: './photos/vardagsrum-2.webp',
    mapX: 3.8,
    mapZ: 2.2,
    yaw: 1.5,
    hotspots: [
      { label: 'Öppna & kliv ut på balkongen', targetNodeId: 'balkong-1', x: 42, y: 54, icon: 'door' },
      { label: 'Titta mot skrivbordet & hallen', targetNodeId: 'vardagsrum-1', x: 78, y: 78, icon: 'look' },
    ],
  },
  {
    id: 'balkong-1',
    room: 'Balkong (Vån 3)',
    title: 'Balkongen — grill & caféset',
    subtitle: 'Korrugerat räcke, mörk trätrall, Weber-klotgrill och glasbord',
    photoUrl: './photos/balkong-1.webp',
    mapX: -0.65,
    mapZ: 2.6,
    yaw: 0.4,
    hotspots: [
      { label: 'Titta ut över Mariekäll', targetNodeId: 'balkong-vy', x: 52, y: 34, icon: 'look' },
      { label: 'Se huset utifrån', targetNodeId: 'utomhus', x: 24, y: 34, icon: 'look' },
      { label: 'Gå in i vardagsrummet', targetNodeId: 'vardagsrum-2', x: 50, y: 88, icon: 'door' },
    ],
  },
  {
    id: 'balkong-vy',
    room: 'Balkong (Vån 3)',
    title: 'Utsikten från balkongen (Vån 3)',
    subtitle: 'Mariekäll & Södertälje från översta våningen',
    photoUrl: './photos/balkong-vy.webp',
    mapX: -0.95,
    mapZ: 2.1,
    yaw: 1.57,
    hotspots: [
      { label: 'Tillbaka till balkongmöblerna', targetNodeId: 'balkong-1', x: 50, y: 84, icon: 'look' },
      { label: 'Gå in i vardagsrummet', targetNodeId: 'vardagsrum-2', x: 80, y: 84, icon: 'door' },
    ],
  },
  {
    id: 'utomhus',
    room: 'Utomhus — Brf Källunden',
    title: 'Liljevalchsgatan 22G utifrån',
    subtitle: 'Gult 50-talstegel, er balkong högst upp på våning 3',
    photoUrl: './photos/utomhus-1.webp',
    mapX: -1.1,
    mapZ: 1.2,
    yaw: -1.2,
    hotspots: [
      { label: 'Tillbaka upp på balkongen', targetNodeId: 'balkong-1', x: 44, y: 42, icon: 'walk' },
      { label: 'Till trapphus 22G', targetNodeId: 'trapphus-upp', x: 75, y: 78, icon: 'door' },
    ],
  },
  {
    id: 'kok-1',
    room: 'Kök',
    title: 'Köket — bänk, ugn & utsikt',
    subtitle: 'Vita luckor, marmorbänk, svart ugn/mikro och mörkgrått klinker',
    photoUrl: './photos/kok-1.webp',
    mapX: 7.55,
    mapZ: 2.2,
    yaw: -1.1,
    hotspots: [
      { label: 'Närmare spisen & välkomstskylten', targetNodeId: 'kok-2', x: 22, y: 54, icon: 'look' },
      { label: 'Titta mot matplatsen', targetNodeId: 'kok-3', x: 82, y: 66, icon: 'look' },
      { label: 'Tillbaka till hallen', targetNodeId: 'hall-inre', x: 16, y: 86, icon: 'walk' },
    ],
  },
  {
    id: 'kok-2',
    room: 'Kök',
    title: 'Köket — spis, fläkt & skylt',
    subtitle: '"Liljevalchsgatan 22G — Välkommen på visning", vinklad svart fläkt & ljus',
    photoUrl: './photos/kok-2.webp',
    mapX: 8.45,
    mapZ: 1.65,
    yaw: 1.1,
    hotspots: [
      { label: 'Vänd mot ugnen & fönstret', targetNodeId: 'kok-1', x: 74, y: 56, icon: 'look' },
      { label: 'Till matplatsen', targetNodeId: 'kok-3', x: 84, y: 80, icon: 'walk' },
    ],
  },
  {
    id: 'kok-3',
    room: 'Kök',
    title: 'Köket — matplatsen',
    subtitle: 'Matbordet vid köksfönstret, ljusgrå strukturtapet och taklampa',
    photoUrl: './photos/kok-3.webp',
    mapX: 8.2,
    mapZ: 1.2,
    yaw: -2.0,
    hotspots: [
      { label: 'Vänd mot köksbänken', targetNodeId: 'kok-1', x: 22, y: 58, icon: 'look' },
      { label: 'Tillbaka till hallen', targetNodeId: 'hall-inre', x: 18, y: 84, icon: 'walk' },
    ],
  },
  {
    id: 'sovrum-vanster',
    room: 'Sovrum (vänster)',
    title: 'Sovrum (vänster) — 3D-vågvägg & säng',
    subtitle: 'Vågig 3D-fondvägg, grå knappstoppad sänggavel & IKEA PS-lampa',
    photoUrl: './photos/sovrum-vanster-1.webp',
    mapX: 3.4,
    mapZ: 5.0,
    yaw: 1.57,
    hotspots: [
      { label: 'Ut mot hallen & IR-bastun', targetNodeId: 'bastu', x: 82, y: 82, icon: 'door' },
      { label: 'Till hallen', targetNodeId: 'hall-inre', x: 50, y: 88, icon: 'walk' },
    ],
  },
  {
    id: 'sovrum-hoger-1',
    room: 'Sovrum (höger)',
    title: 'Sovrum (höger) — 3D-knut & fönster',
    subtitle: 'Sängen vid fönstret och den stora 3D-knut-fondväggen till höger',
    photoUrl: './photos/sovrum-hoger-1.webp',
    mapX: 7.45,
    mapZ: 4.35,
    yaw: -1.4,
    hotspots: [
      { label: 'Vänd mot spegelgarderoben & dörren', targetNodeId: 'sovrum-hoger-2', x: 20, y: 66, icon: 'look' },
      { label: 'Ut i hallen', targetNodeId: 'hall-inre', x: 16, y: 86, icon: 'door' },
    ],
  },
  {
    id: 'sovrum-hoger-2',
    room: 'Sovrum (höger)',
    title: 'Sovrum (höger) — spegelgarderob & dörr',
    subtitle: 'Spegelskjutdörrarna precis intill dörren med spegling av 3D-knuten',
    photoUrl: './photos/sovrum-hoger-2.webp',
    mapX: 8.85,
    mapZ: 4.75,
    yaw: 1.57,
    hotspots: [
      { label: 'Gå ut i hallen', targetNodeId: 'hall-inre', x: 14, y: 58, icon: 'door' },
      { label: 'Vänd mot sängen & fönstret', targetNodeId: 'sovrum-hoger-1', x: 82, y: 74, icon: 'look' },
    ],
  },
];

export class RealPhotoTour {
  private container: HTMLElement;
  private stageA: HTMLImageElement;
  private stageB: HTMLImageElement;
  private useA = true;
  private hotspotLayer: HTMLElement;
  private captionTitle: HTMLElement;
  private captionSub: HTMLElement;

  public active = false;
  public currentNode: TourNode = TOUR_NODES[3]; // Start in Hall (LED cove & mirrors)

  private panX = 0;
  private panY = 0;
  private zoom = 1.06;
  private targetPanX = 0;
  private targetPanY = 0;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;

  constructor(
    root: HTMLElement,
    private onNodeChange: (node: TourNode) => void
  ) {
    this.container = document.createElement('div');
    this.container.className = 'real-tour-overlay hidden';
    this.container.innerHTML = `
      <div class="real-tour-viewport" id="rt-viewport">
        <img class="real-tour-img active" id="rt-img-a" alt="Rum" />
        <img class="real-tour-img" id="rt-img-b" alt="Rum" />
        <div class="real-tour-hotspots" id="rt-hotspots"></div>
      </div>
      <div class="real-tour-caption">
        <strong id="rt-title"></strong>
        <span id="rt-sub"></span>
      </div>
    `;
    root.appendChild(this.container);

    this.stageA = this.container.querySelector('#rt-img-a')!;
    this.stageB = this.container.querySelector('#rt-img-b')!;
    this.hotspotLayer = this.container.querySelector('#rt-hotspots')!;
    this.captionTitle = this.container.querySelector('#rt-title')!;
    this.captionSub = this.container.querySelector('#rt-sub')!;

    this.bindInteractions();
  }

  private bindInteractions() {
    const vp = this.container.querySelector('#rt-viewport') as HTMLElement;

    // Gentle 3D parallax on mouse move + drag to pan when zoomed in
    vp.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('.rt-hotspot')) return;
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.active) return;
      if (this.dragging) {
        this.targetPanX = Math.max(-14, Math.min(14, this.targetPanX + (e.clientX - this.lastX) * 0.04));
        this.targetPanY = Math.max(-10, Math.min(10, this.targetPanY + (e.clientY - this.lastY) * 0.04));
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      } else {
        // Subtle head-turn parallax
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        this.targetPanX = -nx * 2.2;
        this.targetPanY = -ny * 1.6;
      }
    });

    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });

    vp.addEventListener(
      'wheel',
      (e) => {
        if (!this.active) return;
        e.preventDefault();
        this.zoom = Math.max(1.02, Math.min(1.85, this.zoom - e.deltaY * 0.0008));
      },
      { passive: false }
    );

    // W / Up arrow steps into the primary hotspot forward!
    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        const first = this.currentNode.hotspots[0];
        if (first) this.goTo(first.targetNodeId, first.x, first.y);
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        const last = this.currentNode.hotspots[this.currentNode.hotspots.length - 1];
        if (last) this.goTo(last.targetNodeId, last.x, last.y);
      }
    });
  }

  public setActive(on: boolean, initialNodeId?: string) {
    this.active = on;
    this.container.classList.toggle('hidden', !on);
    if (on) {
      this.goTo(initialNodeId ?? this.currentNode.id);
    }
  }

  public goToClosestRoom(roomId: string) {
    const map: Record<string, string> = {
      hall: 'hall-inre',
      vardagsrum: 'vardagsrum-1',
      balkong: 'balkong-1',
      kok: 'kok-1',
      badrum: 'badrum',
      'sovrum-vanster': 'sovrum-vanster',
      bastu: 'bastu',
      'sovrum-hoger': 'sovrum-hoger-1',
      trapphus: 'trapphus-upp',
    };
    this.goTo(map[roomId] ?? 'hall-inre');
  }

  public goTo(nodeId: string, originX = 50, originY = 50) {
    const next = TOUR_NODES.find((n) => n.id === nodeId);
    if (!next) return;
    this.currentNode = next;
    this.zoom = 1.06;
    this.panX = 0;
    this.panY = 0;
    this.targetPanX = 0;
    this.targetPanY = 0;

    const outgoing = this.useA ? this.stageA : this.stageB;
    const incoming = this.useA ? this.stageB : this.stageA;
    this.useA = !this.useA;

    // Smooth Matterport-style zoom into the clicked doorway while cross-fading!
    outgoing.style.transformOrigin = `${originX}% ${originY}%`;
    outgoing.classList.add('zooming-out');
    outgoing.classList.remove('active');

    incoming.src = next.photoUrl;
    incoming.style.transformOrigin = '50% 50%';
    incoming.classList.remove('zooming-out');
    incoming.classList.add('active');

    this.captionTitle.textContent = next.title;
    this.captionSub.textContent = next.subtitle;

    // Render interactive spatial hotspots on the real photo
    this.hotspotLayer.innerHTML = '';
    for (const hs of next.hotspots) {
      const btn = document.createElement('button');
      btn.className = 'rt-hotspot';
      btn.style.left = `${hs.x}%`;
      btn.style.top = `${hs.y}%`;
      const glyph = hs.icon === 'door' ? '🚪' : hs.icon === 'look' ? '👁️' : '➜';
      btn.innerHTML = `<span class="rt-ring">${glyph}</span><span class="rt-label">${hs.label}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.goTo(hs.targetNodeId, hs.x, hs.y);
      });
      this.hotspotLayer.appendChild(btn);
    }

    this.onNodeChange(next);
  }

  public update() {
    if (!this.active) return;
    this.panX += (this.targetPanX - this.panX) * 0.1;
    this.panY += (this.targetPanY - this.panY) * 0.1;
    const activeImg = this.useA ? this.stageA : this.stageB;
    activeImg.style.transform = `scale(${this.zoom.toFixed(3)}) translate(${this.panX.toFixed(2)}%, ${this.panY.toFixed(2)}%)`;
  }
}
