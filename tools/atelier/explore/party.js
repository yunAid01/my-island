// The traveller comes over from the game's own window: same figure, same clothes, same pets.
import * as THREE from 'three';
import { shade } from './shade.js';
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
  const root = trip.party.root, spot = shade(); scene.add(spot);
  let heads = 0; const tidy = () => root.traverse((o) => { o.castShadow = false; });
  return { tidy, basics: trip.party.basics, life: trip.life, figure: trip.party.figure, tool: trip.party.tool, home: trip.leave, people: trip.locals?.people ?? [], show(yes) { if (!root.parent) scene.add(root); /* after the island has sorted out its own far-away things */ root.visible = spot.visible = yes; tidy(); }, walk(s) { spot.position.set(s.x, s.y + 0.04, s.z); trip.party.walk(s); if (root.children.length !== heads) { heads = root.children.length; tidy(); } } };
}
