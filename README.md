# Liljevalchsgatan 22G — Interaktiv 3D-rundvandring

En interaktiv 3D-rundvandring i webbläsaren av lägenheten på **Liljevalchsgatan 22G (Brf Källunden, Mariekäll, Södertälje)**, byggd med Vite, TypeScript och Three.js.

## Kom igång lokalt

```bash
npm install
npm run dev
```

Öppna länken som visas i terminalen (vanligtvis `http://localhost:5173`).

## Funktioner

- **Förstaperson & Dockskåpsvy**: Gå runt fritt med `WASD`/piltangenter + dra med musen (eller virtuell joystick på mobil), eller växla till 3D-dockskåpsvy uppifrån.
- **Klickbar planritning**: Klicka direkt på valfritt rum i minikartan för att hoppa dit.
- **Riktiga foton & texturer**: Tavlorna i vardagsrummet, 3D-vågväggen i vänstra sovrummet, 3D-knut-fondväggen i högra sovrummet, köksskylten samt golv- och tapettexturer kommer direkt från de optimerade fotona (rensade på EXIF-metadata). Klicka på de blå kamerapunkterna i rummen för att visa originalbilden.
- **Infraröd bastu (1×1 m)**: Den ombyggda klädkammaren med träpanel, sittbänk, glasdörr och infraröda värmepaneler.
- **Dagsljus & Kvällsläge**: Växla mellan eftermiddagssol från sydväst och kvällsbelysning (inkl. blå LED i TV-bänken, tända ljus i köket och varmt IR-sken i bastun).
- **Minneslappar**: Redigera `src/data/memories.ts` för att lägga till eller ändra egna minnen i rummen.
