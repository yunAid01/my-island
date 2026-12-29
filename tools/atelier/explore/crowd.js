// The islands draw their many small parts the way 꾸익섬 does: all parts of one kind of surface in one go.
import { crowdBatch } from '../../../src/render/crowd-batch/index.ts';

export function together(renderer, scene, camera, key) {
  const crowd = crowdBatch(renderer, scene), shadow = key.shadow;
  return () => {
    // From high up a court and the ground under it are equally deep, and the later one shows: keep the usual order there.
    if (!document.body.classList.contains('walking')) { renderer.render(scene, camera); return; }
    // Parts that only throw a shadow count as well, and the sun may just have moved on.
    if (renderer.shadowMap.needsUpdate) { key.updateWorldMatrix(true, false); key.target.updateWorldMatrix(true, false); shadow.updateMatrices(key); }
    crowd(camera, shadow.getFrustum(), () => renderer.render(scene, camera));
  };
}
