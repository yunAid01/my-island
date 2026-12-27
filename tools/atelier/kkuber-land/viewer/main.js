// Standalone look-around for 꾸버랜드. Built by view.mjs into one HTML file.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ambience } from './ambience.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { arrived, bytes, rides, sharpness } from '../../dankook/viewer/cargo.js';
import { contact } from './depth.js';
import { distant } from '../../dankook/viewer/distant.js';
import { dress, halos, looks } from './looks.js';
import { sea } from './sea.js';
import { sky } from './sky.js';
import { walker } from '../../dankook/viewer/walk.js';
import { MOVES, movers } from './movers.js';
import { PLACES, title } from './places.js';

const v3 = ([x, y, z]) => new THREE.Vector3(x, z, -y), $ = (id) => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(sharpness());
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.4, 9000), heavens = sky(scene, renderer);
const picture = contact(renderer, scene, camera); looks.zenith = heavens.uniforms.zenith; looks.horizon = heavens.uniforms.horizon;
const orbit = new OrbitControls(camera, renderer.domElement);
Object.assign(orbit, { enableDamping: true, maxPolarAngle: 1.54, minDistance: 3, maxDistance: 2400, zoomToCursor: true });

const solid = [], floor = [], lamps = [], riding = [];
const owner = (o) => { for (let p = o; p; p = p.parent) if (p.userData.name) return p.userData.name; return o.name || ''; };


/** Repeated meshes become instanced batches: still ones in 160 m cells, moving ones refreshed every frame. */
function place(root) {
  const batches = new Map();
  root.updateMatrixWorld(true);
  root.traverse((o) => { if (o.isMesh) { const k = `${o.geometry.uuid}/${o.material.uuid}`; batches.set(k, [...(batches.get(k) || []), o]); } });
  for (const list of batches.values()) {
    const { geometry, material } = list[0], name = owner(list[0]);
    dress(material);
    if (material.name === 'lamp' && name.startsWith('lamp')) for (const o of list) lamps.push(new THREE.Vector3(0, 4, 0).applyMatrix4(o.matrixWorld));
    if (MOVES.test(name)) {
      const mesh = new THREE.InstancedMesh(geometry, material, list.length); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = /rotor/.test(name);
      riding.push({ mesh, list }); scene.add(mesh); for (const o of list) o.visible = false; continue;
    }
    if (list.length === 1) { const m = list[0]; m.castShadow = name !== 'campus-ground'; m.receiveShadow = true; (/^(campus|road)/.test(name) ? floor : solid).push(m); continue; }
    const cells = new Map();
    for (const o of list) { const p = o.getWorldPosition(new THREE.Vector3()), k = `${Math.round(p.x / 160)}/${Math.round(p.z / 160)}`; cells.set(k, [...(cells.get(k) || []), o.matrixWorld.clone()]); }
    for (const at of cells.values()) {
      const mesh = new THREE.InstancedMesh(geometry, material, at.length); at.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere(); scene.add(mesh);
    }
    for (const o of list) o.removeFromParent();
  }
  scene.add(root);
}

const model = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await bytes(), '');
const roots = []; model.scene.traverse((o) => { if (o.userData.name && MOVES.test(o.userData.name)) roots.push(o); });
place(model.scene);
const water = sea(scene, heavens, floor.filter((m) => owner(m) === 'campus-ground'), model.scene.userData.sea);
const mood = ambience({ scene, renderer, heavens, water, glow: halos(scene, lamps) }), motion = movers(roots, rides(model.scene));
function ride(dt) {
  motion.tick(dt); for (const o of roots) o.updateMatrixWorld(true);
  for (const { mesh, list } of riding) { list.forEach((o, i) => mesh.setMatrixAt(i, o.matrixWorld)); mesh.instanceMatrix.needsUpdate = true; }
}

const walk = walker(camera, renderer.domElement, floor, solid); let walking = false;
function mode(on) {
  walking = on; orbit.enabled = !on; document.body.classList.toggle('walking', on); $('walk').textContent = on ? '하늘에서 보기' : '걸어보기';
  if (on) walk.start(orbit.target); else { orbit.target.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(40)); camera.position.y += 25; }
}
function go(place) { if (walking) mode(false); camera.position.copy(v3(place[1])); orbit.target.copy(v3(place[2])); orbit.update(); }
for (const p of PLACES) { const b = document.createElement('button'); b.textContent = p[0]; b.onclick = () => go(p); $('places').append(b); }
$('walk').onclick = () => mode(!walking);

const ray = new THREE.Raycaster(); let down = null;
function tap(x, y) {
  ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
  const hit = ray.intersectObjects([...solid, ...floor, ...riding.map((r) => r.mesh)])[0], own = hit && (hit.instanceId === undefined ? owner(hit.object) : owner(riding.find((r) => r.mesh === hit.object).list[hit.instanceId]));
  const word = own && title(own, hit.point); $('label').textContent = word || ''; $('label').hidden = !word; return word;
}
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) <= 6) tap(e.clientX, e.clientY); });

function size() { renderer.setSize(innerWidth, innerHeight); picture.size(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 66 : 50; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size(); go(PLACES[0]); ride(0); const thin = distant(scene, camera); arrived();
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => { const dt = Math.min(clock.getDelta(), 0.05); ride(dt); if (walking) walk.step(dt); else orbit.update(); heavens.frame(walking ? camera.position : orbit.target, walking ? 45 : camera.position.distanceTo(orbit.target) * 1.5); mood.tick(camera, clock.elapsedTime); thin(); picture.draw(); });
window.park = { scene, mood, motion, tap, go: (name) => go(PLACES.find((p) => p[0] === name)), mode, camera, orbit, info: renderer.info, ride, look: (a, b) => go(['', a, b]) };
