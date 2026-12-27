import * as THREE from 'three';

const isFloor = name => /^campus|stream|plinth|pier/.test(name);

/** Repeated meshes become instanced batches, split into 160 m cells so off-screen trees cost nothing. */
export function place(root, { scene, solid, floor, dress, lamps }) {
  const batches = new Map();
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh) return;
    // A repeated material may be shared by walkable ground and obstacles.
    const key = [o.geometry.uuid, o.material.uuid, isFloor(owner(o))].join('/');
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(o);
  });
  for (const list of batches.values()) {
    const { geometry, material } = list[0];
    dress(material); const name = owner(list[0]);
    const colliders = isFloor(name) ? floor : solid;
    if (material.name === 'lamp' && /^lamp/.test(name)) for (const o of list) lamps.push(new THREE.Vector3(0, ...(name === 'lamp' ? [4.9, 0.95] : [8.95, 2.65])).applyMatrix4(o.matrixWorld));
    if (list.length === 1) {
      const m = list[0]; m.castShadow = name !== 'campus-ground'; m.receiveShadow = true;
      colliders.push(m);
      continue;
    }
    const cells = new Map();
    for (const o of list) {
      const p = o.getWorldPosition(new THREE.Vector3()), k = `${Math.round(p.x / 160)}/${Math.round(p.z / 160)}`;
      cells.set(k, [...(cells.get(k) || []), o.matrixWorld.clone()]);
    }
    for (const at of cells.values()) {
      const mesh = new THREE.InstancedMesh(geometry, material, at.length);
      at.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere(); scene.add(mesh);
      colliders.push(mesh);
    }
    for (const o of list) o.removeFromParent();
  }
  scene.add(root);
}
export const owner = (o) => { for (let p = o; p; p = p.parent) if (p.userData.name) return p.userData.name; return o.name || ''; };
