// The traveller comes over from the game's own window: same figure, same clothes, same pets.
import * as THREE from 'three';
import { trip } from '../dankook/viewer/cargo.js';

/** Numbers made in another window are still numbers: let the picture-maker here recognise them. */
function welcome() {
  for (const Kind of [Float32Array, Uint32Array, Int32Array, Uint16Array, Int16Array, Uint8Array, Int8Array, Uint8ClampedArray]) {
    const own = Function.prototype[Symbol.hasInstance];
    Object.defineProperty(Kind, Symbol.hasInstance, { configurable: true, value(v) { return own.call(this, v) || ArrayBuffer.isView(v) && v[Symbol.toStringTag] === this.name; } });
  }
}
export function guests(scene) {
  if (!trip?.party) return null;
  welcome();
  // The island's shadows are drawn once and kept, so moving figures carry a soft round one of their own.
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 6, 32, 32, 32); r.addColorStop(0, '#2a1c12a0'); r.addColorStop(1, '#2a1c1200'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const root = trip.party.root, spot = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); scene.add(spot);
  let heads = 0; const tidy = () => root.traverse((o) => { o.castShadow = false; });
  return { tidy, home: trip.leave, show(yes) { if (!root.parent) scene.add(root); /* after the island has sorted out its own far-away things */ root.visible = spot.visible = yes; tidy(); }, walk(s) { spot.position.set(s.x, s.y + 0.04, s.z); trip.party.walk(s); if (root.children.length !== heads) { heads = root.children.length; tidy(); } } };
}
