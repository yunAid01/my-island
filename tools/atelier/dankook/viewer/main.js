// Standalone look-around for the Dankook campus model. Built by view.mjs into one HTML file.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ambience } from './ambience.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { arrived, bytes, sharpness, trip } from './cargo.js';
import { contact } from './depth.js';
import { distant } from './distant.js';
import { dress, halos, looks } from './looks.js';
import { owner, place } from './placement.js';
import { sea } from './sea.js';
import { sky } from './sky.js';
import { walker } from './walk.js';
import { together } from '../../explore/crowd.js';
import { explorer } from '../../explore/explore.js';
import { seaStop } from '../../explore/sea-stop.js';

const PLACES = [['섬 전체', [-760, 1010, 430], [-10, 0, 20]], ['부두', [-470, 560, 26], [-200, 300, 30]], ['캠퍼스', [-330, 640, 250], [-20, 60, 30]], ['정문', [-246, 396, 34], [-150, 292, 38]], ['범정관', [-196, 312, 44], [-139, 206, 62]], ['들샘길', [-212, 188, 61], [-100, 76, 70]],
  ['도서관', [40, 170, 105], [-72, 135, 75]], ['혜당관', [-52, 130, 95], [15, 45, 80]], ['곰상', [59, 5, 85], [66.4, -2.6, 86]], ['역사관', [95, -10, 98], [165, -55, 93]], ['인상사', [-60, 330, 84], [80, 250, 78]],
  ['베어토피아', [180, 130, 118], [220, 48, 94]], ['폭포공원', [200, 84, 100], [214, 132, 95]], ['대운동장', [560, 190, 175], [380, 70, 114]], ['공학관', [-330, 100, 115], [-170, 80, 62]]];
const GATE = [-188, 338, 38], GUESS = ['웅비홀', '진리관', '집현재', '어린이집', '휴게실', '충전소', 'annex'];
const v3 = ([x, y, z]) => new THREE.Vector3(x, z, -y);
const $ = (id) => document.getElementById(id);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(sharpness());
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.4, 9000), heavens = sky(scene, renderer);
const picture = contact(renderer, camera, together(renderer, scene, camera, heavens.key));
const orbit = new OrbitControls(camera, renderer.domElement);
Object.assign(orbit, { enableDamping: true, maxPolarAngle: 1.54, minDistance: 3, maxDistance: 2200, zoomToCursor: true });

looks.zenith = heavens.uniforms.zenith; looks.horizon = heavens.uniforms.horizon;
const solid = [], floor = [], lamps = [];

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const model = await loader.parseAsync(await bytes(), '');
place(model.scene, { scene, solid, floor, dress, lamps });
const water = sea(scene, heavens, floor.filter((m) => owner(m) === 'campus-ground'), model.scene.userData.sea);
const mood = ambience({ scene, renderer, heavens, water, glow: halos(scene, lamps) });

const shore = model.scene.userData.sea, stop = trip?.party && seaStop({ scene, dress, name: '단국섬', at: [-315.26, 471.35], way: [-0.68, 0.733], side: 7.6, deck: shore + 1.5, from: 1 });
const walk = explorer({ scene, camera, canvas: renderer.domElement, floor, solid, sea: shore, places: PLACES, stop, first: walker(camera, renderer.domElement, floor, solid) });
let walking = false;
function mode(on, arrive) {
  walking = on; orbit.enabled = !on; document.body.classList.toggle('walking', on);
  $('walk').textContent = on ? '하늘에서 보기' : '걸어보기';
  if (on && camera.position.distanceTo(orbit.target) > 500) orbit.target.copy(v3(GATE));       // from high above, a walk begins before the main gate
  if (arrive) walk.begin(); else if (on) walk.start(orbit.target); else { walk.stop(); orbit.target.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(40)); camera.position.y += 25; }
}
function go(place) { if (walking) mode(false); camera.position.copy(v3(place[1])); orbit.target.copy(v3(place[2])); orbit.update(); }
for (const p of PLACES) { const b = document.createElement('button'); b.textContent = p[0]; b.onclick = () => go(p); $('places').append(b); }
$('walk').onclick = () => mode(!walking);

const ray = new THREE.Raycaster(); let down = null;
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
  const hit = ray.intersectObjects([...solid, ...floor])[0], name = hit && owner(hit.object, hit.instanceId).match(/^bldg-\d+-(.+)$/)?.[1];
  $('label').textContent = name ? (GUESS.some((g) => name.includes(g)) ? `${name === 'annex' ? '이름 없는 부속 건물' : name} · 사진이 없어 추정` : name === 'stand' ? '대운동장 관람석' : name) : '';
  $('label').hidden = !name;
});

function size() { renderer.setSize(innerWidth, innerHeight); picture.size(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 66 : 50; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size();
go(PLACES[0]); const thin = distant(scene, camera); if (stop) mode(true, true);
const clock = new THREE.Clock(); let ready = () => { ready = () => {}; arrived(); };
renderer.setAnimationLoop(() => { const dt = Math.min(clock.getDelta(), 0.05), now = clock.elapsedTime; if (walking) walk.step(dt, now); else orbit.update(); heavens.frame(walking ? walk.focus() : orbit.target, walking ? 70 : camera.position.distanceTo(orbit.target) * 1.5); mood.tick(camera, clock.elapsedTime); thin(); picture.draw(); ready(); });
window.campus = { scene, mood, look: (a, b) => go(['', a, b]), go: (name) => go(PLACES.find((p) => p[0] === name)), mode, camera, walk, info: renderer.info, renderer, picture, places: PLACES.map((p) => p[0]) };
