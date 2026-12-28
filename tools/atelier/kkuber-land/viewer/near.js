// Flower beds, pots and pennants are drawn only when someone is close enough to enjoy them; roof figures stay in view much longer.
import * as THREE from 'three';
import { light } from '../../dankook/viewer/cargo.js';

export const REACH = { 'place-charm': light ? 70 : 170, 'place-sign': light ? 260 : 700 };

/** made: the meshes of each kind, as paintbox() returns them. */
export function near(made, camera) {
  const list = []; let next = 0;
  for (const [kind, meshes] of made) for (const o of meshes) { if (light) o.castShadow = false; list.push({ o, reach: REACH[kind], box: new THREE.Box3().setFromObject(o) }); }
  return () => { const now = performance.now(); if (now < next) return; next = now + 200; for (const { o, reach, box } of list) o.visible = box.distanceToPoint(camera.position) < reach; };
}
