// Arriving in 미래도시: the city's own train runs in over the viaduct and stops at the platform; you walk out on to the station square.
import * as THREE from 'three';

const v3 = ([x, y, z]) => new THREE.Vector3(x, z, -y);
/** traffic: the city's timetable; tune(seconds): sets the city clock, so the train is where the scene needs it. */
export function cityStop({ traffic, tune }) {
  const line = 'rail-0', table = traffic.table[line], unit = [...traffic.units.values()].find((u) => u.route === line), shift = unit.phase * table.total;
  let stand = 0, slow = Infinity;                           // the moment the train has come to rest: it stays put longest from there
  for (let t = 0; t < table.total; t += 0.25) { const s = table.where(t + shift); if (s > 0 && s < table.long && Math.abs(table.where(t + shift + 12) - s) < 0.02 && t < slow) { slow = t; stand = t; } }
  const at = new THREE.Vector3(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), first = 5, second = 7.4, gate = v3([58, -36, 6.7]), from = v3([50, -31, 6.7]);
  const face = Math.atan2(gate.x - from.x, gate.z - from.z); let now = 0;
  return { title: '미래도시역', spot: gate, door: from, face, long: first + second + 2.6,
    act(t) {
      now = t < first ? stand - 21 + t : stand - second + 1.2 + (t - first); tune(now);
      const u = THREE.MathUtils.clamp((t - first - second) / 2.4, 0, 1); return t < first + second ? null : { at: from.clone().lerp(gate, u), face, walking: u < 1 };
    },
    shot(t) {
      if (t < first) { table.pose(Math.max(0, table.where(now + shift)), at); const u = t / first; eye.set(at.x + 46 - 8 * u, at.y + 15 - 5 * u, at.z + 30); aim.copy(at).setY(at.y + 1.5); }
      else if (t < first + second) { const u = (t - first) / second; eye.copy(v3([-4.9, -76.3, 17.4])).lerp(v3([-4.8, -70, 17.2]), u); aim.copy(v3([-4.6, 13.7, 16.2])); }
      else { const u = (t - first - second) / 2.6; eye.copy(v3([68 - u, -42, 9])); aim.copy(from).lerp(gate, u).setY(8); }
      return { eye, aim };
    } };
}
