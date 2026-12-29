import * as THREE from 'three';

// The island's shadows are drawn once and kept, so moving figures carry a soft round one of their own.
export function shade() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 6, 32, 32, 32); r.addColorStop(0, '#2a1c12a0'); r.addColorStop(1, '#2a1c1200'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
}
