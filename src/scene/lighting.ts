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

  // Balanced HemisphereLight so shadows & GTAO have rich architectural depth (not washed out!)
  const hemi = new THREE.HemisphereLight(0xf0f6ff, 0x9e9588, 0.72);
  scene.add(hemi);

  // Crisp Swedish afternoon sun streaming from SW (balcony & living room side)
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.35);
  sun.position.set(-16, 17, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 50;
  sun.shadow.camera.left = -15;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 15;
  sun.shadow.camera.bottom = -15;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const roomLights: THREE.PointLight[] = [];
  const lightSpecs: [number, number, number, number, number][] = [
    [2.15 * S, CEILING_HEIGHT - 0.25, 1.85 * S, 0xfff4e0, 9.5],
    [8.75 * S, CEILING_HEIGHT - 0.25, 1.85 * S, 0xfff6e8, 8.5],
    [1.95 * S, CEILING_HEIGHT - 0.35, 5.1 * S, 0xffdfb8, 7.5],
    [8.55 * S, CEILING_HEIGHT - 0.35, 4.95 * S, 0xfff1d6, 7.5],
    [5.85 * S, CEILING_HEIGHT - 0.2, 4.1 * S, 0xfff5e6, 7.5],
    [6.05 * S, CEILING_HEIGHT - 0.2, 0.95 * S, 0xf0f9ff, 6.5],
  ];

  for (const [x, y, z, color, dist] of lightSpecs) {
    const l = new THREE.PointLight(color, 0.65, dist, 1.5);
    l.position.set(x, y, z);
    scene.add(l);
    roomLights.push(l);
  }

  // Iconic blue TV-bench LED accent light
  const tvBlueLight = new THREE.PointLight(0x3b82f6, 0.7, 3.8, 1.6);
  tvBlueLight.position.set(1.95 * S, 0.35, 2.95 * S);
  scene.add(tvBlueLight);

  // Warm candle light in kitchen
  const candleLight = new THREE.PointLight(0xffa94d, 0.35, 3.0, 1.8);
  candleLight.position.set(7.35 * S, 1.32, 1.6 * S);
  scene.add(candleLight);

  // Warm amber-red Infrared Sauna glow
  const saunaIrLight = new THREE.PointLight(0xff5e1a, 1.4, 3.4, 1.5);
  saunaIrLight.position.set(4.54 * S, 1.35, 5.85 * S);
  scene.add(saunaIrLight);

  let currentMode: LightingMode = 'day';

  function setMode(mode: LightingMode) {
    currentMode = mode;
    const isEvening = mode === 'evening';

    if (isEvening) {
      scene.background = new THREE.Color(0x121b2c);
      scene.fog = new THREE.FogExp2(0x121b2c, 0.009);
      exterior.skyMat.color.setHex(0x152238);
      exterior.backdropMats.forEach((m) => m.color.setHex(0x283a5a));

      hemi.color.setHex(0x33486e);
      hemi.groundColor.setHex(0x1f1914);
      hemi.intensity = 0.36;
      sun.color.setHex(0xff8c42);
      sun.intensity = 0.25;
      sun.position.set(-18, 4, 8);

      roomLights.forEach((l) => (l.intensity = 2.15));
      tvBlueLight.intensity = 2.6;
      candleLight.intensity = 1.5;
      saunaIrLight.intensity = 2.6;

      furniture.eveningEmissives.tvLedMat.emissiveIntensity = 2.8;
      furniture.eveningEmissives.irPanels.emissiveIntensity = 2.1;
      furniture.eveningEmissives.lampBulbs.forEach((b) => (b.emissiveIntensity = 2.0));
    } else {
      scene.background = new THREE.Color(0x95c7f2);
      scene.fog = new THREE.FogExp2(0xc8e0f5, 0.0035);
      exterior.skyMat.color.setHex(0x88c0f0);
      exterior.backdropMats.forEach((m) => m.color.setHex(0xffffff));

      hemi.color.setHex(0xf0f7ff);
      hemi.groundColor.setHex(0x9e9588);
      hemi.intensity = 0.72;
      sun.color.setHex(0xfff2de);
      sun.intensity = 2.35;
      sun.position.set(-16, 17, 11);

      roomLights.forEach((l) => (l.intensity = 0.65));
      tvBlueLight.intensity = 0.7;
      candleLight.intensity = 0.35;
      saunaIrLight.intensity = 1.4;

      furniture.eveningEmissives.tvLedMat.emissiveIntensity = 1.1;
      furniture.eveningEmissives.irPanels.emissiveIntensity = 1.1;
      furniture.eveningEmissives.lampBulbs.forEach((b) => (b.emissiveIntensity = 0.45));
    }
  }

  function update(time: number) {
    const flicker = 0.88 + Math.sin(time * 11) * 0.07 + Math.sin(time * 19.3) * 0.05;
    candleLight.intensity = (currentMode === 'evening' ? 1.5 : 0.35) * flicker;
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
