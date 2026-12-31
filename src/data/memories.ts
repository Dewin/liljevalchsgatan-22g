import { MemoryNote } from '../types';

/**
 * Redigera gärna texterna nedan för att lägga in era egna minnen
 * från Liljevalchsgatan 22G! Nya minneslappar dyker upp automatiskt
 * som gyllene glödande punkter i 3D-lägenheten.
 */
export const MEMORIES: MemoryNote[] = [
  {
    id: 'mem-vardagsrum',
    room: 'Vardagsrum',
    title: 'Nya ljusa vardagsrummet',
    date: 'Efter renoveringen',
    text: 'Från röda väggar och brunt golv till ljust, luftigt och modernt – med blå LED-belysning i TV-bänken och kvällssol från balkongen.',
    position: [2.6, 1.05, 1.85],
  },
  {
    id: 'mem-kok',
    room: 'Kök',
    title: 'Välkommen på visning',
    date: 'Liljevalchsgatan 22G',
    text: 'Morgonljus genom köksfönstret mot hustaken i Mariekäll, tända ljus vid bänken och skylten "Liljevalchsgatan 22G — Välkommen på visning".',
    position: [7.35, 1.25, 1.3],
  },
  {
    id: 'mem-bastu',
    room: 'Bastu',
    title: 'Hemmabyggd IR-bastu',
    date: 'Klädkammaren som blev spa',
    text: 'Den gamla klädkammaren på 1×1 meter fick ett helt nytt liv som vår egen infraröda bastu – perfekt för kalla svenska vinterkvällar.',
    position: [4.55, 1.25, 5.7],
  },
  {
    id: 'mem-balkong',
    room: 'Balkong',
    title: 'Kvällssol över Mariekäll',
    date: 'Sydvästläge',
    text: 'En kopp kaffe ute på balkongen med utsikt över gården och grönskan i Brf Källunden.',
    position: [-0.65, 1.15, 2.05],
  },
  {
    id: 'mem-sovrum-hoger',
    room: 'Sovrum (höger)',
    title: '3D-fondväggen & spegelgarderoben',
    text: 'Den häftiga 3D-knuten på fondväggen som speglade sig i de stora skjutdörrarna.',
    position: [9.2, 1.35, 5.65],
  },
];
