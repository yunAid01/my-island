// Doors, signs and shop windows are baked in 125 m squares; squares too far away to read are not drawn.
// Phones also leave out the small parts of far buildings (pipes, window frames, plinths, wooden doors): less than a dot there, but a draw call each.
const SMALL = /^(steel|frame|timber|solar|hedge|stone-dark|granite-dark|paving-warm|glow-warm|tile-brown|brick-dark|awning-.*|cloth-.*|art-.*)$/;

export function trims(meshes, camera, far) {
  for (const m of meshes) m.geometry.computeBoundingSphere();
  const squares = meshes.map((mesh) => ({ mesh, ball: mesh.isInstancedMesh ? mesh.boundingSphere : mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrixWorld) })); let next = 0;
  return () => {
    const now = performance.now(); if (now < next) return; next = now + 200;
    for (const { mesh, ball } of squares) mesh.layers.set(ball.distanceToPoint(camera.position) < far ? 0 : 1);          // a layer no camera draws: `visible` belongs to distant.js
  };
}
export const smallParts = (scene) => { const list = []; scene.traverse((o) => { if (o.isMesh && SMALL.test(o.material.name) && (o.userData.name === 'bundle' || (o.isInstancedMesh && o.boundingSphere && /^bldg-/.test(o.userData.name)))) list.push(o); }); return list; };
