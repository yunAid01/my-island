// Flower beds, pots and pennants are drawn only when someone is close enough to enjoy them; roof figures stay in view much longer.
import * as THREE from 'three';
import { light } from '../../dankook/viewer/cargo.js';
import { owner } from '../../dankook/viewer/placement.js';

const REACH = { 'place-charm': light ? 70 : 170, 'place-sign': light ? 260 : 700 };

export function near(scene, camera) {
  const list = []; let next = 0;
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const reach = REACH[Object.keys(REACH).find((k) => owner(o).startsWith(k))]; if (!reach) return;
    if (light) o.castShadow = false; list.push({ o, reach, box: new THREE.Box3().setFromObject(o) });
  });
  return () => { const now = performance.now(); if (now < next) return; next = now + 200; for (const { o, reach, box } of list) o.visible = box.distanceToPoint(camera.position) < reach; };
}
