// Where a line can be cast: the pond's own outline, or any place where the ground ahead lies under the sea.
const PONDS = [{ spot: 'falls', name: '폭포 연못', level: 90.52, ring: [[218.19, 130.99], [209.45, 134.04], [202.24, 133.5], [201.92, 126.43], [200.82, 120], [206.93, 114.24], [210.76, 115.65], [214.37, 111.09], [220.16, 109.67], [223.1, 111.41], [226.6, 113.37], [226.49, 120.44], [230.97, 123.49], [225.72, 129.36]] }];
const inside = (ring, x, y) => { let hit = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, ay] = ring[i], [bx, by] = ring[j]; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit; } return hit; };

/** What water lies at a point (x, z): which kind and how high it stands. */
export function waterAt(isle, ground, sea, x, z, y) {
  if (isle === 'dankook') { const p = PONDS.find((q) => inside(q.ring, x, -z)); if (p) return { water: 'pond', level: p.level, spot: p.spot, name: p.name }; }
  const floor = ground.height(x, z, y + 1); if (floor !== undefined && floor > sea - 0.25) return null;
  return { water: isle === 'future-city' && x > -430 ? 'pond' : 'sea', level: sea };
}
/** The nearest water in front of you, a rod's length away and not behind a wall. */
export function waterAhead(isle, ground, walls, sea, at, yaw) {
  for (const turn of [0, 0.35, -0.35, 0.75, -0.75]) for (const far of [3.4, 4.4, 5.6, 7]) {
    const a = yaw + turn, dx = Math.sin(a), dz = Math.cos(a), found = waterAt(isle, ground, sea, at.x + dx * far, at.z + dz * far, at.y); if (!found || at.y - found.level > 3.2 || at.y < found.level - 0.2) continue;
    const past = waterAt(isle, ground, sea, at.x + dx * (far + 1.6), at.z + dz * (far + 1.6), at.y); if (past?.level !== found.level || walls.ray({ x: at.x, y: at.y + 1.5, z: at.z }, { x: dx, y: 0, z: dz }, far)) continue;
    return { ...found, yaw: a, far };
  }
  return null;
}
