import * as THREE from 'three';

const instanceNames = new WeakMap();
const surface = (name, park) => {
  if (park?.moves.test(name)) return 'ride';
  return (park ? /^(campus|road)/ : /^campus|stream|plinth|pier/).test(name) ? 'floor' : 'solid';
};

function squares(list, wide) {
  const cells = new Map();
  for (const o of list) {
    const p = o.getWorldPosition(new THREE.Vector3()), k = `${Math.round(p.x / wide)}/${Math.round(p.z / wide)}`;
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(o);
  }
  return cells;
}
/** Repeated meshes become instanced batches, split into 160 m cells so off-screen trees cost nothing. */
export function place(root, { scene, solid, floor, dress, lamps, park }) {
  const batches = new Map();
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh) return;
    // A repeated material may be shared by walkable ground and obstacles.
    const key = [o.geometry.uuid, o.material.uuid, surface(owner(o), park)].join('/');
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(o);
  });
  for (const list of batches.values()) {
    const { geometry, material } = list[0];
    dress(material); const name = owner(list[0]);
    const kind = surface(name, park);
    const colliders = kind === 'floor' ? floor : solid;
    if (material.name === 'lamp') for (const o of list) {
      const lamp = owner(o);
      if (!lamp.startsWith('lamp')) continue;
      const offset = park ? [4, 0] : lamp === 'lamp' ? [4.9, 0.95] : [8.95, 2.65];
      lamps.push(new THREE.Vector3(0, ...offset).applyMatrix4(o.matrixWorld));
    }
    if (kind === 'ride') {
      const mesh = new THREE.InstancedMesh(geometry, material, list.length);
      mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = /rotor/.test(name);
      instanceNames.set(mesh, list.map(o => owner(o)));
      park.riding.push({ mesh, list }); scene.add(mesh);
      for (const o of list) o.visible = false;
      continue;
    }
    if (list.length === 1) {
      const m = list[0]; m.castShadow = name !== 'campus-ground'; m.receiveShadow = true;
      colliders.push(m);
      continue;
    }
    let cells = squares(list, 160);
    // A tree that is rare would be drawn a handful at a time: wider squares ask the graphics chip far less often.
    if (/^(foliage|leaf-core|bark)/.test(material.name) && list.length / cells.size < 24) cells = squares(list, 240);
    for (const at of cells.values()) {
      const mesh = new THREE.InstancedMesh(geometry, material, at.length);
      at.forEach((o, i) => mesh.setMatrixAt(i, o.matrixWorld));
      instanceNames.set(mesh, at.map(o => owner(o)));
      mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere(); scene.add(mesh);
      colliders.push(mesh);
    }
    for (const o of list) o.removeFromParent();
  }
  scene.add(root);
}
export function owner(o, index = 0) {
  const names = instanceNames.get(o);
  if (names) return names[index] ?? '';
  for (let p = o; p; p = p.parent) if (p.userData.name) return p.userData.name;
  return o.name || '';
}
