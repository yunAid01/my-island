// Two ways to see a ride: from outside, and out of the rider's own eyes. Dragging looks around in both.
import * as THREE from 'three';

const turn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function rideView(camera, canvas) {
  const eye = new THREE.Vector3(), aim = new THREE.Vector3(), way = new THREE.Vector3(), q = new THREE.Quaternion(), tip = new THREE.Euler(0, 0, 0, 'YXZ'), ray = new THREE.Raycaster();
  let on = false, own = false, drag = null, post = null, yaw = 0, pitch = 0, course = 0, fresh = true, set = true;      // set: the view still has to choose its side
  canvas.addEventListener('pointerdown', (e) => { if (on && !drag) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => {
    if (!on || drag?.id !== e.pointerId) return;
    yaw += (e.clientX - drag.x) * 0.0055; pitch = THREE.MathUtils.clamp(pitch + (e.clientY - drag.y) * 0.004, -0.7, 0.8); if (own) yaw = THREE.MathUtils.clamp(yaw, -2.3, 2.3); drag.x = e.clientX; drag.y = e.clientY;
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, (e) => { if (drag?.id === e.pointerId) drag = null; });
  const level = () => { yaw = pitch = 0; fresh = true; };
  return {
    get own() { return own; },
    start() { on = set = true; post = null; own = false; drag = null; level(); },
    /** Watch from one fixed side: the first of eight that no slope, wall or tree closes off, nearest to the side asked for. */
    pick(centre, wide, { facing, away = 8, from = 0, tilt = 0.2 }, things) {
      way.set(0, 0, 1).applyQuaternion(facing); const first = Math.atan2(way.x, way.z) + from, long = wide + away * 1.25; let best = -Infinity;
      ray.ray.origin.copy(centre); ray.far = long + 1; ray.near = wide + 1.5;
      for (let i = 0; i < 8; i++) {
        const a = first + i * Math.PI / 4;
        let free = long; for (const lean of [0, 0.16, -0.16]) { ray.ray.direction.set(Math.sin(a + lean) * Math.cos(tilt), Math.sin(tilt), Math.cos(a + lean) * Math.cos(tilt)); free = Math.min(free, ray.intersectObjects(things, false)[0]?.distance ?? long); }
        const score = free - Math.abs(turn(first, a)) * 0.4; if (score > best) { best = score; course = a; }
      }
      set = false; post = wide ? { centre: centre.clone(), wide } : null;
    },
    stop() { on = false; post = null; drag = null; },
    swap() { own = !own; level(); },
    /** at: the rider's seat, facing: which way they sit in the world, size: their measure. */
    frame(dt, { at, facing, size, away = 8, chase = false, from = 0, tilt: high = 0.2, peek = [0, 0] }) {
      if (own) {
        camera.position.copy(at).add(way.set(peek[0], 1.62 * size + peek[1], 0.1 * size).applyQuaternion(facing));
        camera.quaternion.copy(facing).multiply(q.setFromEuler(tip.set(pitch * -1, Math.PI + yaw, 0))); fresh = false; return;
      }
      if (chase || set) { way.set(0, 0, 1).applyQuaternion(facing); if (Math.hypot(way.x, way.z) > 0.25) course += turn(course, Math.atan2(way.x, way.z) + from) * (set || fresh ? 1 : 1 - Math.exp(-dt * 2.6)); set = false; }
      const a = course + yaw, tilt = THREE.MathUtils.clamp(high + pitch, -0.5, 1.2), k = fresh ? 1 : 1 - Math.exp(-dt * 12), far = away * (camera.aspect < 1 ? 1.25 : 1);
      way.copy(at); way.y += size; if (post) way.lerp(post.centre, 0.35); if (aim.distanceTo(way) > 12) aim.copy(way); aim.lerp(way, k); eye.set(Math.sin(a) * Math.cos(tilt), Math.sin(tilt), Math.cos(a) * Math.cos(tilt)).multiplyScalar(post ? far + post.wide : far).add(post ? post.centre : aim);
      camera.position.copy(eye); camera.lookAt(aim); fresh = false;
    },
  };
}
