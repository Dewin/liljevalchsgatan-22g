import * as THREE from 'three';
import { CEILING_HEIGHT, WORLD_SCALE_XZ } from '../data/apartmentData';
import { LightingMode } from '../types';
import { ExteriorResult } from './exterior';
import { FurnitureResult } from './furniture';

export interface LightingController {
  mode: LightingMode;
  setMode: (mode: LightingMode) => void;
  update: (time: number) => void;
}

export function createLighting(
  scene: THREE.Scene,
  exterior: ExteriorResult,
  furniture: FurnitureResult
): LightingController {
  const S = WORLD_SCALE_XZ;

  const hemi = new THREE.HemisphereLight(0xf0f7ff, 0xc2b8a3, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff5e4, 2.0);
  sun.position.set(-16, 18, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 50;
  sun.shadow.camera.left = -15;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 15;
  sun.shadow.camera.bottom = -15;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const roomLights: THREE.PointLight[] = [];
  const lightSpecs: [number, number, number, number, number][] = [
    [2.15 * S, CEILING_HEIGHT - 0.25, 1.85 * S, 0xfff5e4, 9],
    [8.75 * S, CEILING_HEIGHT - 0.25, 1.85 * S, 0xfff6e8, 8],
    [1.95 * S, CEILING_HEIGHT - 0.35, 5.1 * S, 0xffdfb8, 7],
    [8.55 * S, CEILING_HEIGHT - 0.35, 4.95 * S, 0xfff1d6, 7],
    [5.85 * S, CEILING_HEIGHT - 0.2, 4.1 * S, 0xfff5e6, 7],
    [6.05 * S, CEILING_HEIGHT - 0.2, 0.95 * S, 0xf0f9ff, 6],
  ];

  for (const [x, y, z, color, dist] of lightSpecs) {
    const l = new THREE.PointLight(color, 0.55, dist, 1.5);
    l.position.set(x, y, z);
    scene.add(l);
    roomLights.push(l);
  }

  // Iconic blue TV-bench LED accent light
  const tvBlueLight = new THREE.PointLight(0x3b82f6, 0.5, 3.6, 1.7);
  tvBlueLight.position.set(1.95 * S, 0.35, 2.95 * S);
  scene.add(tvBlueLight);

  // Warm candle light in kitchen
  const candleLight = new THREE.PointLight(0xffa94d, 0.25, 2.8, 1.9);
  candleLight.position.set(7.35 * S, 1.32, 1.6 * S);
  scene.add(candleLight);

  // Warm amber-red Infrared Sauna glow
  const saunaIrLight = new THREE.PointLight(0xff5e1a, 1.25, 3.2, 1.6);
  saunaIrLight.position.set(4.54 * S, 1.35, 5.85 * S);
  scene.add(saunaIrLight);

  let currentMode: LightingMode = 'day';

  function setMode(mode: LightingMode) {
    currentMode = mode;
    const isEvening = mode === 'evening';

    if (isEvening) {
      scene.background = new THREE.Color(0x162033);
      scene.fog = new THREE.FogExp2(0x162033, 0.01);
      exterior.skyMat.color.setHex(0x18253d);
      exterior.backdropMats.forEach((m) => m.color.setHex(0x2c3e5e));

      hemi.color.setHex(0x3b5178);
      hemi.groundColor.setHex(0x28211b);
      hemi.intensity = 0.48;
      sun.color.setHex(0xff8c42);
      sun.intensity = 0.32;
      sun.position.set(-18, 4, 8);

      roomLights.forEach((l) => (l.intensity = 2.0));
      tvBlueLight.intensity = 2.3;
      candleLight.intensity = 1.4;
      saunaIrLight.intensity = 2.4;

      furniture.eveningEmissives.tvLedMat.emissiveIntensity = 2.4;
      furniture.eveningEmissives.irPanels.emissiveIntensity = 1.9;
      furniture.eveningEmissives.lampBulbs.forEach((b) => (b.emissiveIntensity = 1.7));
    } else {
      scene.background = new THREE.Color(0x9bcbf4);
      scene.fog = new THREE.FogExp2(0xcde3f7, 0.004);
      exterior.skyMat.color.setHex(0x8bc3f2);
      exterior.backdropMats.forEach((m) => m.color.setHex(0xffffff));

      hemi.color.setHex(0xf4f9ff);
      hemi.groundColor.setHex(0xc8bfb0);
      hemi.intensity = 1.25;
      sun.color.setHex(0xfff7ea);
      sun.intensity = 1.95;
      sun.position.set(-16, 18, 12);

      roomLights.forEach((l) => (l.intensity = 0.55));
      tvBlueLight.intensity = 0.55;
      candleLight.intensity = 0.25;
      saunaIrLight.intensity = 1.2;

      furniture.eveningEmissives.tvLedMat.emissiveIntensity = 0.9;
      furniture.eveningEmissives.irPanels.emissiveIntensity = 1.0;
      furniture.eveningEmissives.lampBulbs.forEach((b) => (b.emissiveIntensity = 0.35));
    }
  }

  function update(time: number) {
    const flicker = 0.88 + Math.sin(time * 11) * 0.07 + Math.sin(time * 19.3) * 0.05;
    candleLight.intensity = (currentMode === 'evening' ? 1.4 : 0.25) * flicker;
    for (const f of furniture.eveningEmissives.candleFlames) {
      f.scale.set(0.7, 1.45 + Math.sin(time * 14) * 0.15, 0.7);
    }
  }

  setMode('day');

  return {
    get mode() {
      return currentMode;
    },
    setMode,
    update,
  };
}
