// Live weather over Jukjeon (Open-Meteo, no key), and the rain and snow that fall round the camera.
import * as THREE from 'three';
import { HERE } from './heaven.js';

const FIELDS = 'temperature_2m,relative_humidity_2m,precipitation,snowfall,snow_depth,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m';
export const PRESETS = {
  맑음: { cloud: 0.12, rain: 0, snow: 0, fog: 0, wind: 8 }, 흐림: { cloud: 0.95, rain: 0, snow: 0, fog: 0.05, wind: 12 }, 비: { cloud: 1, rain: 0.8, snow: 0, fog: 0.16, wind: 20 },
  눈: { cloud: 0.95, rain: 0, snow: 0.7, fog: 0.18, wind: 9, cover: 1 }, 안개: { cloud: 0.7, rain: 0, snow: 0, fog: 0.8, wind: 3 },
};

const word = (code) => (code >= 95 ? '천둥번개' : code >= 85 ? '눈 소나기' : code >= 80 ? '소나기' : code >= 71 ? '눈' : code >= 66 ? '어는 비' : code >= 61 ? '비' : code >= 51 ? '이슬비' : code >= 45 ? '안개' : ['맑음', '대체로 맑음', '구름 조금', '흐림'][code] ?? '흐림');

/** Turns one reading into the scene's terms. */
export function read(now) {
  const code = now.weather_code ?? 0, snowy = (code >= 71 && code < 78) || code === 85 || code === 86, wet = !snowy && code >= 51;
  const fall = Math.min(1, 0.25 + (now.precipitation || 0) / 5);
  return { word: word(code), heat: now.temperature_2m, dir: now.wind_direction_10m || 0, wind: now.wind_speed_10m || 0, cloud: (now.cloud_cover ?? 0) / 100, storm: code >= 95,
    rain: wet ? fall : 0, snow: snowy ? Math.min(1, 0.3 + (now.snowfall || 0) / 2) : 0, cover: Math.min(1, (now.snow_depth || 0) / 0.03),
    fog: Math.max(code === 45 || code === 48 ? 0.75 : 0, 0.5 * (1 - Math.min(1, (now.visibility ?? 20000) / 9000)) ** 2, wet || snowy ? 0.14 : 0) };
}

export async function live() {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${HERE.lat}&longitude=${HERE.lon}&current=${FIELDS}&timezone=Asia%2FSeoul`, { signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error(`weather ${r.status}`);
  return read((await r.json()).current);
}

export function falling(scene) {
  const SPAN = 70, HIGH = 36, u = { time: { value: 0 }, eye: { value: new THREE.Vector3() }, drift: { value: new THREE.Vector2() }, tint: { value: new THREE.Color('#cfdbe6') } };
  const wrap = `uniform float time; uniform vec3 eye; uniform vec2 drift; vec3 at(vec3 p, float v){ p.y -= time * v * (.8 + p.x * .006); p.xz += drift * time; return eye + mod(p - eye, vec3(${SPAN}., ${HIGH}., ${SPAN}.)) - vec3(${SPAN / 2}., ${HIGH / 2}., ${SPAN / 2}.); }`;
  const seed = (n, twice) => { const a = new Float32Array(n * 3 * twice); for (let i = 0; i < n; i++) { const p = [Math.random() * SPAN, Math.random() * HIGH, Math.random() * SPAN]; for (let k = 0; k < twice; k++) a.set(p, (i * twice + k) * 3); } return a; };
  const rainGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(seed(5000, 2), 3)); rainGeo.setAttribute('end', new THREE.BufferAttribute(Float32Array.from({ length: 10000 }, (_, i) => i % 2), 1));
  const make = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, transparent: true, depthWrite: false });
  const rain = new THREE.LineSegments(rainGeo, make(`${wrap} attribute float end; varying float a; void main(){ vec3 p = at(position, 26.); p += vec3(drift.x, -26., drift.y) * .022 * end; a = .5 - end * .4; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, 'uniform vec3 tint; varying float a; void main(){ gl_FragColor = vec4(tint, a * .55); }'));
  const snow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(seed(7000, 1), 3)), make(`${wrap} void main(){ vec3 p = at(position, 1.6); p.x += sin(time * .9 + position.z) * .5; p.z += cos(time * .7 + position.x) * .5; vec4 v = viewMatrix * vec4(p, 1.); gl_PointSize = min(9., 70. / -v.z); gl_Position = projectionMatrix * v; }`, 'uniform vec3 tint; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(tint * 1.12, smoothstep(.5, .15, d) * .9); }'));
  for (const o of [rain, snow]) { o.frustumCulled = false; o.renderOrder = 3; scene.add(o); }
  return {
    set(w, day) { rain.visible = w.rain > 0; snow.visible = w.snow > 0; rainGeo.setDrawRange(0, Math.round(w.rain * 5000) * 2); snow.geometry.setDrawRange(0, Math.round(w.snow * 7000)); const a = (w.dir || 300) * Math.PI / 180; u.drift.value.set(-Math.sin(a), Math.cos(a)).multiplyScalar(w.wind / 9); u.tint.value.set('#6f7f96').lerp(new THREE.Color('#dfe8ef'), day); },
    tick(camera, t) { u.time.value = t; u.eye.value.copy(camera.position); },
  };
}
