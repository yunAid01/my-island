// Standalone look-around for the future city island. Built by view.mjs into one HTML file.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ambience } from './ambience.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { arrived, bytes, light, sharpness, trip } from '../../dankook/viewer/cargo.js';
import { contact } from './depth.js';
import { distant } from '../../dankook/viewer/distant.js';
import { dress, halos, looks } from './looks.js';
import { bundle } from './bundle.js';
import { tiles } from './tiles.js';
import { smallParts, trims } from './trims.js';
import { movers } from './movers.js';
import { sea } from './sea.js';
import { sky } from './sky.js';
import { walker } from './walk.js';
import { cityStop } from '../../explore/city-stop.js';
import { together } from '../../explore/crowd.js';
import { explorer } from '../../explore/explore.js';

// name, eye, look-at, where a walk begins and what it faces (x east, y north, z up)
const PLACES = [['섬 전체', [-420, -1290, 640], [420, -130, 0]], ['중앙역 앞 광장', [118, -72, 26], [10, -10, 14], [58, -36, 6.7], [-6, -8]], ['승강장', [-3.5, -76.3, 17.4], [-0.6, 13.7, 16.2], [-2.8, -54.3, 15.5], [-0.6, 13.7]], ['죽전역 안', [-18.5, -31, 9.8], [-6, -4, 8.6], [-10.6, -26, 6.7], [-9.6, 0]], ['꾸익 백화점', [-60, 285, 62], [10, 60, 30], [70, 158, 6.6], [55, 100]], ['초록타워와 문화홀', [-120, 10, 58], [-228, 150, 26], [-176, 96, 6.6], [-240, 170]],
  ['스포츠파크', [-330, 170, 92], [-150, 300, 6], [-148, 280, 6.6], [-200, 280]], ['카페거리', [306, -214, 42], [228, -330, 8], [232, -264, 6.7], [232, -340]], ['열차 차고지', [-150, -560, 64], [0, -340, 14], [-70, -200, 14], [-20, -400]], ['언덕마을', [790, -700, 84], [960, -559, 20], [850, -559, 6.6], [960, -559]], ['보정도서관', [345, -412, 40], [420, -487, 10], [377, -452, 6.7], [418, -480]], ['새에덴교회', [1150, -205, 34], [1060, -268, 24], [1112, -226, 6.7], [1078, -258]], ['꽃메마을', [905, -400, 66], [1050, -250, 14], [985, -290, 6.7], [1090, -215]], ['대지고등학교', [1262, 150, 60], [1345, 45, 8], [1330, 100, 6.7], [1322, 45]],
  ['하천 산책로', [150, -150, 40], [-10, -84, 8], [60.2, -86.8, 1.5], [-12, -90]], ['아파트', [90, 250, 84], [240, 450, 22], [236, 426, 6.7], [240, 480]], ['부두', [-640, -190, 46], [-470, -60, 5], [-450, -34, 6.6], [-540, -86]]];
const v3 = ([x, y, z]) => new THREE.Vector3(x, z, -y), $ = (id) => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(sharpness());
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.autoUpdate = false;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.4, 9000), heavens = sky(scene, renderer), orbit = new OrbitControls(camera, renderer.domElement);
const picture = contact(renderer, camera, together(renderer, scene, camera, heavens.key)); looks.zenith = heavens.uniforms.zenith; looks.horizon = heavens.uniforms.horizon;
Object.assign(orbit, { enableDamping: true, maxPolarAngle: 1.54, minDistance: 3, maxDistance: 2600, zoomToCursor: true });
const solid = [], floor = [], still = [], lamps = [], parts = [], FLOOR = /^(island-|road-|deck-|rail-|viaduct|bldg-901)/, TINY = /^(tree-(flower|tuft|shrub|rock)|road-bench|lamp-garden)/;
const HEAD = { 'lamp-road': [0, 8.8, 1.9], 'lamp-garden': [0, 3.5, 0] };

const info = (o) => { for (let p = o; p; p = p.parent) if (p.userData.name) return p.userData; return {}; };
const owner = (o) => info(o).name || o.name || '';
const RIDER = { seat: { x: 0.1, y: 1.62, z: -0.92 }, front: { x: 3.3, y: 1.9, z: 0 } };     // eyes of a seated and a standing passenger, metres from the middle of the bus: forward, up, right (../omnibus.py)
const BLOCK = light ? 200 : 160;
const LONG = { bus: 11.4, pod: 3.9, quiet: 19.6 };

/** Repeated meshes become instanced batches, split into square cells so off-screen trees cost nothing. */
function place(root) {
  const batches = new Map(); let id = 0; const seen = new Map();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh) return; const d = info(o); dress(o.material);
    if (d.route || d.fly !== undefined) {
      const key = d.unit || d; if (!seen.has(key)) seen.set(key, { id: id++, line: d.line, ...(d.line && RIDER), route: d.route, phase: d.phase, back: d.back, flip: d.flip, fly: d.fly, long: LONG[Object.keys(LONG).find((k) => d.name.includes(k))] || 4.5, matrix: new THREE.Matrix4() });
      parts.push({ geometry: o.geometry, material: o.material, unit: seen.get(key), mesh: o }); return;
    }
    const k = `${o.geometry.uuid}/${o.material.uuid}`; if (!batches.has(k)) batches.set(k, []); batches.get(k).push(o);
  });
  for (const p of parts) p.mesh.removeFromParent();
  for (const list of batches.values()) {
    const { geometry, material } = list[0], name = owner(list[0]), kind = name.split('.')[0];
    if (material.name === 'lamp' && HEAD[kind]) for (const o of list) lamps.push(new THREE.Vector3(...HEAD[kind]).applyMatrix4(o.matrixWorld));
    if (list.length === 1) {
      const m = list[0]; m.castShadow = name !== 'island-ground' && name !== 'marks'; m.receiveShadow = true;
      if (/^(bldg|road|deck|viaduct|rail|gantry|sport|park)/.test(name)) still.push(m); if (FLOOR.test(name)) floor.push(m); if (!FLOOR.test(name) || name.startsWith('bldg')) solid.push(m); continue;
    }
    const cells = new Map();
    for (const o of list) { const p = o.getWorldPosition(new THREE.Vector3()), k = `${Math.round(p.x / BLOCK)}/${Math.round(p.z / BLOCK)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o.matrixWorld.clone()); }
    for (const at of cells.values()) {
      if (at.length < 4 && name.startsWith('bldg-')) {                                   // a few of a kind: cheaper baked with their neighbours than as a batch of their own
        for (const m of at) { const one = new THREE.Mesh(geometry, material); one.matrixAutoUpdate = false; one.matrix.copy(m); one.matrixWorld.copy(m); one.castShadow = one.receiveShadow = true; one.userData = { name }; scene.add(one); still.push(one); solid.push(one); }
        continue;
      }
      const mesh = new THREE.InstancedMesh(geometry, material, at.length); at.forEach((m, i) => mesh.setMatrixAt(i, m)); mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere(); mesh.userData = { name }; scene.add(mesh);
      if (TINY.test(name)) { mesh.castShadow = false; } else if (name.startsWith('bldg-')) solid.push(mesh);
    }
    for (const o of list) o.removeFromParent();
  }
  scene.add(root); bundle(scene, still); if (light) tiles(scene, floor);
}

const model = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await bytes(), '')).scene; place(model);
const facts = model.userData, water = sea(scene, heavens, facts), traffic = movers(scene, JSON.parse(facts.routes), parts, JSON.parse(facts.pads).map(v3));
const mood = ambience({ scene, renderer, heavens, water, glow: halos(scene, lamps) });
let start = Date.now();
const tune = (s) => { start = Date.now() - s * 1000; }, stop = trip?.party && cityStop({ traffic, tune });
const walk = explorer({ scene, camera, canvas: renderer.domElement, floor, solid, sea: 0, places: PLACES, stop, traffic, tune, first: walker(camera, renderer.domElement, floor, solid) });
let walking = false, here = PLACES[0];
function mode(on, arrive) {
  walking = on; orbit.enabled = !on; document.body.classList.toggle('walking', on); $('walk').textContent = on ? '하늘에서 보기' : '걸어보기';
  if (arrive) walk.begin(); else if (on) { const p = here[3] ? here : PLACES[1]; walk.start(v3(p[3]), v3([...p[4], p[3][2]])); } else { walk.stop(); go(here); }
}
function go(p) { here = p; if (walking) { mode(false); return; } camera.position.copy(v3(p[1])); orbit.target.copy(v3(p[2])); orbit.update(); }
for (const p of PLACES) { const b = document.createElement('button'); b.textContent = p[0]; b.onclick = () => go(p); $('places').append(b); }
$('walk').onclick = () => mode(!walking);

const ray = new THREE.Raycaster(); let down = null;
function name(x, y) {
  ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
  const hit = ray.intersectObjects([...solid, ...floor]).find((h) => !owner(h.object).startsWith('trim-')); return hit && owner(hit.object).match(/^bldg-(?:home-)?\d+-(.+?)(?:\.\d+)?$/)?.[1];
}
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const n = name(e.clientX, e.clientY); $('label').textContent = n || ''; $('label').hidden = !n; });
function size() { renderer.setSize(innerWidth, innerHeight); picture.size(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 66 : 50; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size(); go(PLACES[0]); const thin = distant(scene, camera), near = trims(solid.filter((m) => owner(m).startsWith('trim-')), camera, light ? 70 : 420), minor = light ? trims(smallParts(scene), camera, 300) : () => {}; if (stop) mode(true, true);
const clock = new THREE.Clock(); let ready = () => { ready = () => {}; arrived(); };
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05), now = clock.elapsedTime; if (walking) walk.step(dt, now); else orbit.update();
  heavens.frame(walking ? walk.focus() : orbit.target, walking ? 50 : camera.position.distanceTo(orbit.target) * 1.4); traffic.tick((Date.now() - start) / 1000, camera); mood.tick(camera, now); thin(); near(); minor(); picture.draw(); ready();
});
window.city = { scene, mood, look: (a, b) => go(['', a, b]), go: (n) => go(PLACES.find((p) => p[0] === n)), mode, camera, walk, orbit, traffic, name, places: PLACES.map((p) => p[0]), info: renderer.info, renderer, picture };
