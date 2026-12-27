// Eye-level walking: drag to look, stick or WASD to move, feet follow ground and steps.
import * as THREE from 'three';

const EYE = 1.65, SPEED = 4.2;

export function walker(camera, canvas, floor, solid) {
  const ray = new THREE.Raycaster(), keys = new Set(), look = { yaw: 0, pitch: 0 }, stick = { x: 0, y: 0 };
  const pad = document.getElementById('stick'), knob = pad.firstElementChild;
  let active = false, drag = null;
  addEventListener('keydown', (e) => keys.add(e.code)); addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', (e) => { if (active) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => {
    if (!active || drag?.id !== e.pointerId) return;
    look.yaw += (e.clientX - drag.x) * 0.004; look.pitch = Math.max(-1.2, Math.min(1.2, look.pitch + (e.clientY - drag.y) * 0.004));
    drag.x = e.clientX; drag.y = e.clientY;
  });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { drag = null; });
  const move = (e) => {
    const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, d = Math.max(1, Math.hypot(x, y));
    stick.x = x / d; stick.y = y / d; knob.style.transform = `translate(${stick.x * 32}px, ${stick.y * 32}px)`;
  };
  const rest = () => { stick.x = stick.y = 0; knob.style.transform = ''; };
  pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture(e.pointerId); move(e); });
  pad.addEventListener('pointermove', (e) => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
  pad.addEventListener('pointerup', rest); pad.addEventListener('pointercancel', rest);

  const down = new THREE.Vector3(0, -1, 0);
  const height = (x, z, from) => { ray.set(new THREE.Vector3(x, from, z), down); ray.far = 400; return ray.intersectObjects(floor)[0]?.point.y; };
  const blocked = (dir) => { ray.set(camera.position, dir); ray.far = 0.8; return ray.intersectObjects(solid).length > 0; };

  return {
    start(target) {
      active = true;
      const dir = camera.getWorldDirection(new THREE.Vector3()); look.yaw = Math.atan2(-dir.x, -dir.z); look.pitch = 0;
      const p = target.clone().addScaledVector(new THREE.Vector3(dir.x, 0, dir.z).normalize(), -14);
      camera.position.set(p.x, (height(p.x, p.z, 400) ?? target.y) + EYE, p.z);
    },
    step(dt) {
      const on = (...c) => c.some((k) => keys.has(k)) ? 1 : 0;
      const f = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown') - stick.y, s = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + stick.x;
      camera.rotation.set(look.pitch, look.yaw, 0, 'YXZ');
      if (Math.hypot(f, s) < 0.08) return;
      const go = new THREE.Vector3(-Math.sin(look.yaw) * f + Math.cos(look.yaw) * s, 0, -Math.cos(look.yaw) * f - Math.sin(look.yaw) * s);
      const speed = Math.min(1, go.length()) * SPEED * (on('ShiftLeft') ? 3 : 1); go.normalize();
      if (blocked(go)) return;
      const x = camera.position.x + go.x * speed * dt, z = camera.position.z + go.z * speed * dt, y = height(x, z, camera.position.y + 1);
      if (y === undefined) return;
      camera.position.set(x, camera.position.y + (y + EYE - camera.position.y) * Math.min(1, dt * 12), z);
    },
  };
}
