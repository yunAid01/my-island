// Standalone look-around for 꾸버랜드. Built by view.mjs into one HTML file.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ambience } from './ambience.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { arrived, bytes, rides, sharpness, trip } from '../../dankook/viewer/cargo.js';
import { contact } from './depth.js';
import { distant } from '../../dankook/viewer/distant.js';
import { dress, halos, looks } from './looks.js';
import { sea } from './sea.js';
import { sky } from './sky.js';
import { owner, place } from '../../dankook/viewer/placement.js';
import { walker } from '../../dankook/viewer/walk.js';
import { together } from '../../explore/crowd.js';
import { explorer } from '../../explore/explore.js';
import { seaStop } from '../../explore/sea-stop.js';
import { boarding } from './boarding/boarding.js';
import { MOVES, movers } from './movers.js';
import { near, REACH } from './near.js';
import { paintbox } from './paintbox.js';
import { PLACES, title } from './places.js';
import { census, zoo } from './zoo.js';

const v3 = ([x, y, z]) => new THREE.Vector3(x, z, -y), $ = (id) => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(sharpness());
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.4, 9000), heavens = sky(scene, renderer);
const picture = contact(renderer, camera, together(renderer, scene, camera, heavens.key)); looks.zenith = heavens.uniforms.zenith; looks.horizon = heavens.uniforms.horizon;
const orbit = new OrbitControls(camera, renderer.domElement);
Object.assign(orbit, { enableDamping: true, maxPolarAngle: 1.54, minDistance: 3, maxDistance: 2400, zoomToCursor: true });

const solid = [], floor = [], lamps = [], riding = [];

const model = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await bytes(), '');
const roots = []; model.scene.traverse((o) => { if (o.userData.name && MOVES.test(o.userData.name)) roots.push(o); });
const wild = census(model.scene);
place(model.scene, { scene, solid, floor, lamps, dress, park: { moves: MOVES, riding } });
model.scene.traverse((o) => { if (o.isMesh && o.material.name === 'letters' && owner(o) === 'campus-pier') { o.position.x += 0.985 * 0.3; o.position.z -= 0.174 * 0.3; } });      // the name stands clear of its board
const water = sea(scene, heavens, floor.filter((m) => owner(m) === 'campus-ground'), model.scene.userData.sea);
const mood = ambience({ scene, renderer, heavens, water, glow: halos(scene, lamps) }), motion = movers(roots, rides(model.scene));
function ride(dt) {
  motion.tick(dt); for (const o of roots) o.updateMatrixWorld(true);
  for (const { mesh, list } of riding) { list.forEach((o, i) => mesh.setMatrixAt(i, o.matrixWorld)); mesh.instanceMatrix.needsUpdate = true; }
}

const shore = model.scene.userData.sea, stop = trip?.party && seaStop({ scene, dress, name: '꾸버랜드', at: [483.02, 243.27], way: [0.985, 0.174], side: 7.8, deck: shore + 1.5, from: -1 });
const walk = explorer({ scene, camera, canvas: renderer.domElement, floor, solid, sea: shore, places: PLACES, stop, first: walker(camera, renderer.domElement, floor, solid) }); let walking = false;
const seats = boarding({ camera, canvas: renderer.domElement, walk, motion, roots, things: [...solid, ...floor] });
function mode(on, arrive) {
  seats?.hide();
  walking = on; orbit.enabled = !on; document.body.classList.toggle('walking', on); $('walk').textContent = on ? '하늘에서 보기' : '걸어보기';
  if (arrive) walk.begin(); else if (on) walk.start(orbit.target); else { walk.stop(); orbit.target.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(40)); camera.position.y += 25; }
}
function go(place) { if (walking) mode(false); camera.position.copy(v3(place[1])); orbit.target.copy(v3(place[2])); orbit.update(); }
for (const p of PLACES) { const b = document.createElement('button'); b.textContent = p[0]; b.onclick = () => go(p); $('places').append(b); }
$('walk').onclick = () => mode(!walking);

const ray = new THREE.Raycaster(); let down = null;
function tap(x, y) {
  ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
  const hit = ray.intersectObjects([...solid, ...floor, ...riding.map((r) => r.mesh)])[0], own = hit && owner(hit.object, hit.instanceId);
  const word = own && title(own, hit.point); $('label').textContent = word || ''; $('label').hidden = !word; return word;
}
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) <= 6) tap(e.clientX, e.clientY); });

function size() { renderer.setSize(innerWidth, innerHeight); picture.size(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 66 : 50; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size(); go(PLACES[0]); ride(0); const thin = distant(scene, camera), trim = near(paintbox(scene, solid, MOVES, dress, Object.keys(REACH)), camera); if (stop) mode(true, true);
const animals = zoo(wild, floor.filter((m) => owner(m) === 'campus-ground')); scene.add(animals.root);      // after thin: the herd looks after its own distance
const clock = new THREE.Clock(); let ready = () => { ready = () => {}; arrived(); };
renderer.setAnimationLoop(() => { const dt = Math.min(clock.getDelta(), 0.05), now = clock.elapsedTime; ride(dt); if (walking) { if (!seats?.step(dt, now)) walk.step(dt, now); } else orbit.update(); heavens.frame(seats?.on ? seats.seat : walking ? walk.focus() : orbit.target, walking ? 45 : camera.position.distanceTo(orbit.target) * 1.5); animals.tick(dt, now, camera.position, walking && walk.me?.at || null); mood.tick(camera, clock.elapsedTime); thin(); trim(); picture.draw(); ready(); });
window.park = { animals, seats, scene, mood, motion, tap, go: (name) => go(PLACES.find((p) => p[0] === name)), mode, camera, walk, orbit, info: renderer.info, renderer, picture, places: PLACES.map((p) => p[0]), ride, look: (a, b) => go(['', a, b]) };
