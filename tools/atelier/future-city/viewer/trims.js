// Doors, signs and shop windows are baked in 80 m squares; squares too far away to read are not drawn.
export function trims(meshes, camera, far) {
  for (const m of meshes) m.geometry.computeBoundingSphere();
  const squares = meshes.map((mesh) => ({ mesh, ball: mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrixWorld) })); let next = 0;
  return () => {
    const now = performance.now(); if (now < next) return; next = now + 200;
    for (const { mesh, ball } of squares) mesh.visible = ball.distanceToPoint(camera.position) < far;
  };
}
