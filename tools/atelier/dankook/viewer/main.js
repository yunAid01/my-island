// Standalone look-around for the Dankook campus model. Built by view.mjs into one HTML file.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { walker } from './walk.js';

const PLACES = [['전체', [-330, 640, 250], [-20, 60, 30]], ['정문', [-246, 396, 34], [-150, 292, 38]], ['범정관', [-196, 312, 44], [-139, 206, 62]], ['들샘길', [-212, 188, 61], [-100, 76, 70]],
  ['도서관', [40, 170, 105], [-72, 135, 75]], ['혜당관', [-52, 130, 95], [15, 45, 80]], ['곰상', [59, 5, 85], [66.4, -2.6, 86]], ['역사관', [95, -10, 98], [165, -55, 93]], ['인상사', [-60, 330, 84], [80, 250, 78]],
  ['베어토피아', [180, 130, 118], [220, 48, 94]], ['폭포공원', [200, 84, 100], [214, 132, 95]], ['대운동장', [560, 190, 175], [380, 70, 114]], ['공학관', [-330, 100, 115], [-170, 80, 62]]];
const GUESS = ['웅비홀', '진리관', '집현재', '어린이집', '휴게실', '충전소', 'annex'];
const v3 = ([x, y, z]) => new THREE.Vector3(x, z, -y);
const $ = (id) => document.getElementById(id);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9cbe6'); scene.fog = new THREE.Fog('#b9d3e4', 500, 2200);
const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 4000);
scene.add(new THREE.HemisphereLight('#d5e8fb', '#8f8a70', 1.2));
scene.environment = sky(); scene.environmentIntensity = 0.55;
const sun = new THREE.DirectionalLight('#fff0d8', 3);
sun.position.set(60, 520, 420); sun.target.position.set(60, 60, -90); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -560, right: 560, top: 520, bottom: -520, near: 10, far: 1500 });
sun.shadow.mapSize.setScalar(Math.min(4096, renderer.capabilities.maxTextureSize)); sun.shadow.normalBias = 0.6;
scene.add(sun, sun.target);
const orbit = new OrbitControls(camera, renderer.domElement);
Object.assign(orbit, { enableDamping: true, maxPolarAngle: 1.54, minDistance: 3, maxDistance: 1400, zoomToCursor: true });

/** Soft sky dome, used only for reflections in glass, water and metal. */
function sky() {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float h; void main(){ vec3 c = h > 0. ? mix(vec3(.85, .92, .97), vec3(.3, .52, .8), pow(h, .6)) : vec3(.3, .32, .26); gl_FragColor = vec4(c, 1.); }' }));
  return new THREE.PMREMGenerator(renderer).fromScene(new THREE.Scene().add(dome)).texture;
}

const solid = [], floor = [];

async function bytes() {
  const text = $('model').textContent.trim();
  const raw = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  $('model').remove();
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

/** Repeated meshes become instanced batches, split into 160 m cells so off-screen trees cost nothing. */
function place(root) {
  const batches = new Map();
  root.updateMatrixWorld(true);
  root.traverse((o) => { if (o.isMesh) { const k = `${o.geometry.uuid}/${o.material.uuid}`; batches.set(k, [...(batches.get(k) || []), o]); } });
  for (const list of batches.values()) {
    const { geometry, material } = list[0];
    if (material.map) material.map.anisotropy = 8;
    const name = owner(list[0]);
    if (list.length === 1) {
      const m = list[0]; m.castShadow = name !== 'campus-ground'; m.receiveShadow = true;
      (/^campus|stream|plinth/.test(name) ? floor : solid).push(m);
      continue;
    }
    const cells = new Map();
    for (const o of list) {
      const p = o.getWorldPosition(new THREE.Vector3()), k = `${Math.round(p.x / 160)}/${Math.round(p.z / 160)}`;
      cells.set(k, [...(cells.get(k) || []), o.matrixWorld.clone()]);
    }
    for (const at of cells.values()) {
      const mesh = new THREE.InstancedMesh(geometry, material, at.length);
      at.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere(); scene.add(mesh);
    }
    for (const o of list) o.removeFromParent();
  }
  scene.add(root);
}
const owner = (o) => { for (let p = o; p; p = p.parent) if (p.userData.name) return p.userData.name; return o.name || ''; };

const loader = new GLTFLoader();
const model = await loader.parseAsync(await bytes(), '');
place(model.scene);
renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;

const walk = walker(camera, renderer.domElement, floor, solid);
let walking = false;
function mode(on) {
  walking = on; orbit.enabled = !on; document.body.classList.toggle('walking', on);
  $('walk').textContent = on ? '하늘에서 보기' : '걸어보기';
  if (on) walk.start(orbit.target); else { orbit.target.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(40)); camera.position.y += 25; }
}
function go(place) { if (walking) mode(false); camera.position.copy(v3(place[1])); orbit.target.copy(v3(place[2])); orbit.update(); }
for (const p of PLACES) { const b = document.createElement('button'); b.textContent = p[0]; b.onclick = () => go(p); $('places').append(b); }
$('walk').onclick = () => mode(!walking);

const ray = new THREE.Raycaster(); let down = null;
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
  const hit = ray.intersectObjects([...solid, ...floor])[0], name = hit && owner(hit.object).match(/^bldg-\d+-(.+)$/)?.[1];
  $('label').textContent = name ? (GUESS.some((g) => name.includes(g)) ? `${name === 'annex' ? '이름 없는 부속 건물' : name} · 사진이 없어 추정` : name === 'stand' ? '대운동장 관람석' : name) : '';
  $('label').hidden = !name;
});

function size() { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 66 : 50; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size();
go(PLACES[0]); $('loading').remove();
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => { const dt = Math.min(clock.getDelta(), 0.05); if (walking) walk.step(dt); else orbit.update(); renderer.render(scene, camera); });
window.campus = { go: (name) => go(PLACES.find((p) => p[0] === name)), mode, camera, info: renderer.info };
