import * as THREE from 'three';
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
  // Hemisphere fill
  const hemi = new THREE.HemisphereLight(0xf0f7ff, 0xc2b8a3, 1.1);
  scene.add(hemi);

  // Sun (coming from SW/West according to floorplan compass rose!)
  const sun = new THREE.DirectionalLight(0xfff5e4, 1.8);
  sun.position.set(-14, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 45;
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // Room interior warm point lights
  const roomLights: THREE.PointLight[] = [];
  const lightSpecs: [number, number, number, number, number][] = [
    [2.15, 2.25, 1.85, 0xfff4e0, 8], // Vardagsrum
    [8.75, 2.25, 1.85, 0xfff6e8, 7], // Kök
    [1.95, 2.15, 5.1, 0xffdfb8, 6],  // Sovrum vänster (copper glow)
    [8.55, 2.15, 4.95, 0xfff1d6, 6], // Sovrum höger
    [5.85, 2.3, 4.1, 0xfff5e6, 6],   // Hall
    [6.05, 2.3, 0.95, 0xf0f9ff, 5],  // Badrum
  ];

  for (const [x, y, z, color, dist] of lightSpecs) {
    const l = new THREE.PointLight(color, 0.5, dist, 1.6);
    l.position.set(x, y, z);
    scene.add(l);
    roomLights.push(l);
  }

  // Iconic blue TV-bench LED accent light
  const tvBlueLight = new THREE.PointLight(0x3b82f6, 0.4, 3.2, 1.8);
  tvBlueLight.position.set(1.95, 0.35, 2.95);
  scene.add(tvBlueLight);

  // Warm candle light in kitchen
  const candleLight = new THREE.PointLight(0xffa94d, 0.2, 2.4, 2.0);
  candleLight.position.set(7.35, 1.32, 1.6);
  scene.add(candleLight);

  // Warm amber-red Infrared Sauna glow (always cozy, stronger in evening!)
  const saunaIrLight = new THREE.PointLight(0xff5e1a, 1.2, 2.8, 1.6);
  saunaIrLight.position.set(4.54, 1.35, 5.85);
  scene.add(saunaIrLight);

  let currentMode: LightingMode = 'day';

  function setMode(mode: LightingMode) {
    currentMode = mode;
    const isEvening = mode === 'evening';

    if (isEvening) {
      scene.background = new THREE.Color(0x162033);
      scene.fog = new THREE.FogExp2(0x162033, 0.012);
      exterior.skyMat.color.setHex(0x1a2740);
      hemi.color.setHex(0x3b5178);
      hemi.groundColor.setHex(0x28211b);
      hemi.intensity = 0.45;
      sun.color.setHex(0xff8c42);
      sun.intensity = 0.32;
      sun.position.set(-18, 4, 8);

      roomLights.forEach((l) => (l.intensity = 1.9));
      tvBlueLight.intensity = 2.1;
      candleLight.intensity = 1.3;
      saunaIrLight.intensity = 2.2;

      furniture.eveningEmissives.tvLedMat.emissiveIntensity = 2.2;
      furniture.eveningEmissives.irPanels.emissiveIntensity = 1.8;
      furniture.eveningEmissives.lampBulbs.forEach((b) => (b.emissiveIntensity = 1.6));
    } else {
      scene.background = new THREE.Color(0xcbe3fa);
      scene.fog = new THREE.FogExp2(0xd8e8f8, 0.005);
      exterior.skyMat.color.setHex(0xcbe3fa);
      hemi.color.setHex(0xf2f8ff);
      hemi.groundColor.setHex(0xc8bfb0);
      hemi.intensity = 1.25;
      sun.color.setHex(0xfff6e8);
      sun.intensity = 1.85;
      sun.position.set(-14, 16, 10);

      roomLights.forEach((l) => (l.intensity = 0.45));
      tvBlueLight.intensity = 0.5;
      candleLight.intensity = 0.25;
      saunaIrLight.intensity = 1.1;

      furniture.eveningEmissives.tvLedMat.emissiveIntensity = 0.85;
      furniture.eveningEmissives.irPanels.emissiveIntensity = 0.95;
      furniture.eveningEmissives.lampBulbs.forEach((b) => (b.emissiveIntensity = 0.35));
    }
  }

  function update(time: number) {
    // Subtle candle flicker
    const flicker = 0.88 + Math.sin(time * 11) * 0.07 + Math.sin(time * 19.3) * 0.05;
    candleLight.intensity = (currentMode === 'evening' ? 1.3 : 0.25) * flicker;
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
