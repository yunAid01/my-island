// A 160 m square of trees is drawn as two crowds: the few beside you in full, the rest in their simple shape.
import * as THREE from 'three';

/** Returns a function: called with the eye and a distance, it shares the copies out between the two crowds. */
export function crowd(mesh, simple) {
  const n = mesh.count, all = mesh.instanceMatrix.array, places = Array.from({ length: n }, (_, i) => new THREE.Vector3().fromArray(all, i * 16 + 12)), close = new Uint8Array(n);
  const like = (geometry) => { const m = new THREE.InstancedMesh(geometry, mesh.material, n); m.boundingSphere = mesh.boundingSphere; m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.visible = false; mesh.parent.add(m); return m; };
  const full = like(mesh.geometry), rest = like(simple); let fresh = true;
  return {
    hide() { full.visible = rest.visible = false; },
    show(eye, reach) {
      let moved = fresh; fresh = false;
      places.forEach((p, i) => { const is = p.distanceTo(eye) < reach * (close[i] ? 1.1 : 1) ? 1 : 0; if (is !== close[i]) { close[i] = is; moved = true; } });   // a little slack, so a tree on the line does not flicker
      if (moved) {
        full.count = rest.count = 0;
        for (let i = 0; i < n; i++) { const m = close[i] ? full : rest; m.instanceMatrix.array.set(all.subarray(i * 16, i * 16 + 16), m.count++ * 16); }
        full.instanceMatrix.needsUpdate = rest.instanceMatrix.needsUpdate = true;
      }
      full.visible = full.count > 0; rest.visible = rest.count > 0;
    },
  };
}
