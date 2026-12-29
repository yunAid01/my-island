// Phones: a mesh that spans the whole island (ground, kerbs, markings) is drawn in squares, so the part behind the camera costs nothing.
// The whole one stays, unseen, for footing and names; the squares share its corners and only have their own lists of faces.
import * as THREE from 'three';

const SIDE = 350, MANY = 4000;                             // metres; triangles below which it is not worth the extra draw calls

export function tiles(scene, meshes) {
  const p = new THREE.Vector3();
  for (const m of meshes) {
    const g = m.geometry, x = g.index, at = g.attributes.position; if (!x || !m.visible || x.count < MANY * 3) continue;
    const squares = new Map();
    for (let i = 0; i < x.count; i += 3) {
      p.fromBufferAttribute(at, x.getX(i)).applyMatrix4(m.matrixWorld); const k = `${Math.round(p.x / SIDE)}/${Math.round(p.z / SIDE)}`;
      if (!squares.has(k)) squares.set(k, []); squares.get(k).push(x.getX(i), x.getX(i + 1), x.getX(i + 2));
    }
    if (squares.size < 2) continue;
    for (const faces of squares.values()) {
      const part = new THREE.BufferGeometry(), box = new THREE.Box3(); for (const [n, a] of Object.entries(g.attributes)) part.setAttribute(n, a);
      part.setIndex(faces); for (const i of faces) box.expandByPoint(p.fromBufferAttribute(at, i)); part.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const mesh = new THREE.Mesh(part, m.material); mesh.matrixAutoUpdate = false; mesh.matrix.copy(m.matrixWorld); mesh.matrixWorld.copy(m.matrixWorld); mesh.castShadow = m.castShadow; mesh.receiveShadow = m.receiveShadow; mesh.userData = { name: 'tile' }; scene.add(mesh);
    }
    m.visible = false;
  }
}
